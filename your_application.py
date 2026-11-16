"""
WSGI Application entrypoint for Render and Gunicorn.
Provides identical API and static delivery as server/server.py.
"""
import os
import sys
import json
import mimetypes

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from server.server import (
    call_gemini,
    SYSTEM_INSTRUCTION,
    GEMINI_MODEL,
    GEMINI_API_KEY,
    STATIC_ROOT
)

mimetypes.add_type('application/manifest+json', '.webmanifest')


def application(environ, start_response):
    method = environ.get('REQUEST_METHOD', 'GET').upper()
    path = environ.get('PATH_INFO', '')

    base_headers = [
        ('Access-Control-Allow-Origin', '*'),
        ('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'),
        ('Access-Control-Allow-Headers', 'Content-Type, Authorization'),
        ('X-Content-Type-Options', 'nosniff'),
        ('X-Frame-Options', 'SAMEORIGIN'),
        ('Referrer-Policy', 'strict-origin-when-cross-origin'),
    ]

    if method == 'OPTIONS':
        start_response('204 No Content', base_headers)
        return [b'']

    # Health / Status check
    if path in ('/api/status', '/health'):
        api_key = os.environ.get('GEMINI_API_KEY', '').strip()
        model_name = os.environ.get('GEMINI_MODEL', 'gemini-3.1-flash-lite').strip()
        status = {
            "status": "online",
            "geminiConfigured": bool(api_key and api_key != 'your_gemini_api_key_here'),
            "model": model_name,
            "version": "4.5.0",
            "mode": "hybrid"
        }
        body = json.dumps(status).encode('utf-8')
        headers = base_headers + [
            ('Content-Type', 'application/json'),
            ('Content-Length', str(len(body))),
            ('Cache-Control', 'no-cache')
        ]
        start_response('200 OK', headers)
        return [body]

    # POST API endpoints
    if method == 'POST':
        try:
            content_length = int(environ.get('CONTENT_LENGTH', 0) or 0)
        except (ValueError, TypeError):
            content_length = 0

        post_body = environ['wsgi.input'].read(content_length) if content_length > 0 else b'{}'
        try:
            req_data = json.loads(post_body.decode('utf-8'))
        except Exception:
            req_data = {}

        if path == '/api/chat':
            user_msg = req_data.get('message', '')
            history = req_data.get('history', [])
            farm_ctx = req_data.get('farmContext', '')
            lang = req_data.get('language', 'en')

            prompt_text = f"Context:\n{farm_ctx}\n\n"
            if lang == 'hi':
                prompt_text += "User preferred language: Hindi / Hinglish. Respond in appropriate Hindi/Hinglish.\n\n"

            contents = []
            for h in history[-8:]:
                role = "user" if h.get('role') == 'user' else "model"
                contents.append({"role": role, "parts": [{"text": h.get('content', '')}]})
            contents.append({"role": "user", "parts": [{"text": f"{prompt_text}User Request: {user_msg}"}]})

            result = call_gemini(contents, SYSTEM_INSTRUCTION)
            status_code = '200 OK' if 'reply' in result else '500 Internal Server Error'
            body = json.dumps(result).encode('utf-8')
            headers = base_headers + [
                ('Content-Type', 'application/json'),
                ('Content-Length', str(len(body)))
            ]
            start_response(status_code, headers)
            return [body]

        elif path == '/api/diagnose':
            image_b64 = req_data.get('imageBase64', '')
            mime_type = req_data.get('mimeType', 'image/jpeg')
            crop_name = req_data.get('cropName', 'Unknown')
            symptoms_note = req_data.get('symptomsNote', '')

            if not image_b64:
                body = json.dumps({"error": "No image data provided"}).encode('utf-8')
                start_response('400 Bad Request', base_headers + [('Content-Type', 'application/json')])
                return [body]

            if ',' in image_b64:
                image_b64 = image_b64.split(',', 1)[1]

            prompt_text = (
                f"Plant Health Diagnosis Request:\n"
                f"Reported Crop: {crop_name}\n"
                f"User Observations: {symptoms_note or 'None provided'}\n\n"
                "Please analyze this plant photograph carefully and provide a structured agronomic assessment:\n"
                "1. Possible Plant Identification (and confidence assessment).\n"
                "2. Visible Symptoms & Affected Area (foliage, stem, roots, fruit).\n"
                "3. Likely Condition / Pathogen / Stress (fungal, bacterial, viral, nutrient deficiency, pest damage).\n"
                "4. Alternative Explanations (differential diagnosis).\n"
                "5. Contributing Environmental Factors (moisture, humidity, soil pH, temperature).\n"
                "6. Suggested Next Steps & Agronomic Interventions.\n"
                "7. Prevention Guidance.\n"
                "8. Missing Information & Limitations.\n"
                "Note: Strictly distinguish verified visual indicators from uncertain inferences."
            )

            contents = [{"parts": [{"inlineData": {"mimeType": mime_type, "data": image_b64}}, {"text": prompt_text}]}]
            result = call_gemini(contents, SYSTEM_INSTRUCTION)
            status_code = '200 OK' if 'reply' in result else '500 Internal Server Error'
            body = json.dumps(result).encode('utf-8')
            start_response(status_code, base_headers + [('Content-Type', 'application/json'), ('Content-Length', str(len(body)))])
            return [body]

        elif path == '/api/report':
            farm_data = req_data.get('farmData', {})
            date_range = req_data.get('dateRange', 'Recent')
            prompt_text = (
                f"Generate a comprehensive Field Intelligence Report for date range: {date_range}.\n"
                f"Farm & Telemetry Summary:\n{json.dumps(farm_data, indent=2)}\n\n"
                "Provide executive summary, agronomic analysis, water efficiency evaluation, and recommendations."
            )
            contents = [{"parts": [{"text": prompt_text}]}]
            result = call_gemini(contents, SYSTEM_INSTRUCTION)
            status_code = '200 OK' if 'reply' in result else '500 Internal Server Error'
            body = json.dumps(result).encode('utf-8')
            start_response(status_code, base_headers + [('Content-Type', 'application/json'), ('Content-Length', str(len(body)))])
            return [body]

        elif path == '/api/explain':
            scenario = req_data.get('scenario', '')
            baseline = req_data.get('baseline', {})
            modified = req_data.get('modified', {})
            prompt_text = (
                f"Explain the agronomic implications of this What-If Simulation:\n"
                f"Scenario: {scenario}\n"
                f"Baseline State: {json.dumps(baseline)}\n"
                f"Simulated Conditions: {json.dumps(modified)}"
            )
            contents = [{"parts": [{"text": prompt_text}]}]
            result = call_gemini(contents, SYSTEM_INSTRUCTION)
            status_code = '200 OK' if 'reply' in result else '500 Internal Server Error'
            body = json.dumps(result).encode('utf-8')
            start_response(status_code, base_headers + [('Content-Type', 'application/json'), ('Content-Length', str(len(body)))])
            return [body]

    # GET Static Files & SPA Fallback
    clean_path = path.lstrip('/')
    if not clean_path:
        file_path = os.path.join(STATIC_ROOT, 'index.html')
    else:
        file_path = os.path.join(STATIC_ROOT, clean_path)

    if not os.path.isfile(file_path):
        ext = os.path.splitext(clean_path)[1]
        if not path.startswith('/api/') and not ext:
            file_path = os.path.join(STATIC_ROOT, 'index.html')

    if os.path.isfile(file_path):
        ctype, _ = mimetypes.guess_type(file_path)
        if not ctype:
            ctype = 'application/octet-stream'
        if file_path.endswith('.css'):
            ctype = 'text/css'
        elif file_path.endswith('.js'):
            ctype = 'application/javascript'
        elif file_path.endswith('.json'):
            ctype = 'application/json'
        elif file_path.endswith('.webmanifest'):
            ctype = 'application/manifest+json'

        with open(file_path, 'rb') as f:
            data = f.read()

        cache_policy = 'public, max-age=3600' if (clean_path.startswith(('js/', 'css/', 'assets/')) and not clean_path.endswith('.html')) else 'no-cache, must-revalidate'
        headers = base_headers + [
            ('Content-Type', ctype),
            ('Content-Length', str(len(data))),
            ('Cache-Control', cache_policy)
        ]
        start_response('200 OK', headers)
        return [data]

    start_response('404 Not Found', [('Content-Type', 'text/plain')])
    return [b'404 Not Found']


# Aliases so gunicorn finds it regardless of naming
app = application

if __name__ == '__main__':
    from server.server import run_server
    run_server()
