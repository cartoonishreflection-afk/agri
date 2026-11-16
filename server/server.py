"""
AgriAI Pro v4.5 - Python Backend Server
Provides secure Gemini API proxying and static asset delivery.
Zero external backend framework dependency; uses Python stdlib + requests.
"""

import os
import sys
import json
import mimetypes
import socket
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse
import requests

# Ensure .webmanifest files are served with the correct MIME type
mimetypes.add_type('application/manifest+json', '.webmanifest')


def get_lan_ip():
    """Return the machine's LAN IP address, or 127.0.0.1 on failure."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return '127.0.0.1'

# Load .env file
def load_env():
    env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env')
    if os.path.exists(env_path):
        with open(env_path, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    k, v = line.split('=', 1)
                    os.environ[k.strip()] = v.strip().strip('"').strip("'")

load_env()

PORT = int(os.environ.get('PORT', 3000))
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '').strip()
GEMINI_MODEL = os.environ.get('GEMINI_MODEL', 'gemini-3.1-flash-lite').strip()

STATIC_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SYSTEM_INSTRUCTION = (
    "You are AgriAI, an agricultural intelligence assistant. Use only supplied verified dashboard "
    "context, the provided crop database, user-entered information and properly identified external information. "
    "Never invent measurements, sensor readings, weather information, crop requirements, diagnoses or historical data. "
    "If information is missing, explicitly say it is unavailable. Distinguish facts from estimates and suggestions. "
    "Never present uncertainty as confirmation. Never claim an action was executed unless the controller confirmed it. "
    "Never operate physical hardware or bypass safety systems. Be concise, practical, and agronomy-focused."
)

def call_gemini(contents, system_prompt=None):
    api_key = os.environ.get('GEMINI_API_KEY', GEMINI_API_KEY).strip()
    model = os.environ.get('GEMINI_MODEL', GEMINI_MODEL).strip()
    if not api_key or api_key == 'your_gemini_api_key_here':
        return {"error": "Gemini API key is not configured. Please add your key to .env file or environment variables."}
    
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": contents,
        "generationConfig": {
            "maxOutputTokens": 800,
            "temperature": 0.35
        }
    }
    if system_prompt:
        payload["systemInstruction"] = {"parts": [{"text": system_prompt}]}
    
    try:
        r = requests.post(url, json=payload, timeout=40)
        if r.status_code == 200:
            res_data = r.json()
            candidates = res_data.get('candidates', [])
            if candidates and 'content' in candidates[0]:
                parts = candidates[0]['content'].get('parts', [])
                reply_text = "".join(p.get('text', '') for p in parts)
                return {"reply": reply_text, "model": GEMINI_MODEL, "status": "ok"}
            return {"error": "Empty response received from Gemini API."}
        else:
            err_msg = f"Gemini API error ({r.status_code})"
            try:
                err_detail = r.json().get('error', {}).get('message', r.text[:200])
                err_msg += f": {err_detail}"
            except Exception:
                err_msg += f": {r.text[:200]}"
            return {"error": err_msg, "statusCode": r.status_code}
    except requests.exceptions.Timeout:
        return {"error": "Gemini API request timed out after 40 seconds. Please try again."}
    except Exception as e:
        return {"error": f"Network error contacting Gemini API: {str(e)}"}

class AgriServerHandler(BaseHTTPRequestHandler):
    def address_string(self):
        return str(self.client_address[0])

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        self.send_header('Referrer-Policy', 'strict-origin-when-cross-origin')
        super().end_headers()

    def send_json(self, status_code, data):
        try:
            body = json.dumps(data).encode('utf-8')
            self.send_response(status_code)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError):
            pass

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == '/api/status' or path == '/health':
            status = {
                "status": "online",
                "geminiConfigured": bool(GEMINI_API_KEY and GEMINI_API_KEY != 'your_gemini_api_key_here'),
                "model": GEMINI_MODEL,
                "version": "4.5.0",
                "mode": "hybrid"
            }
            body = json.dumps(status).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            self.wfile.write(body)
            return

        # Serve static file with SPA Fallback
        clean_path = path.lstrip('/')
        if clean_path == '' or clean_path == '/':
            file_path = os.path.join(STATIC_ROOT, 'index.html')
        else:
            file_path = os.path.join(STATIC_ROOT, clean_path)

        # SPA Fallback: If target doesn't exist and is not an API call or file with extension, serve index.html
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

            self.send_response(200)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Cache-Control', cache_policy)
            self.end_headers()
            self.wfile.write(data)
        else:
            self.send_response(404)
            self.send_header('Content-Type', 'text/plain')
            self.end_headers()
            self.wfile.write(b"404 Not Found")

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        content_len = int(self.headers.get('Content-Length', 0))
        post_body = self.rfile.read(content_len)
        try:
            req_data = json.loads(post_body.decode('utf-8')) if post_body else {}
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
            
            # Format contents
            contents = []
            for h in history[-8:]:
                role = "user" if h.get('role') == 'user' else "model"
                contents.append({"role": role, "parts": [{"text": h.get('content', '')}]})
            
            contents.append({"role": "user", "parts": [{"text": f"{prompt_text}User Request: {user_msg}"}]})

            result = call_gemini(contents, SYSTEM_INSTRUCTION)
            self.send_json(200 if 'reply' in result else 500, result)
            return

        elif path == '/api/diagnose':
            image_b64 = req_data.get('imageBase64', '')
            mime_type = req_data.get('mimeType', 'image/jpeg')
            crop_name = req_data.get('cropName', 'Unknown')
            symptoms_note = req_data.get('symptomsNote', '')

            if not image_b64:
                self.send_json(400, {"error": "No image data provided"})
                return

            # Clean base64 if it has data URL prefix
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
                "8. Missing Information & Limitations (remind user that field scouting and lab tests may be required for confirmation).\n"
                "Note: Strictly distinguish verified visual indicators from uncertain inferences. Never fabricate certainty."
            )

            contents = [{
                "parts": [
                    {"inlineData": {"mimeType": mime_type, "data": image_b64}},
                    {"text": prompt_text}
                ]
            }]

            result = call_gemini(contents, SYSTEM_INSTRUCTION)
            self.send_json(200 if 'reply' in result else 500, result)
            return

        elif path == '/api/report':
            farm_data = req_data.get('farmData', {})
            date_range = req_data.get('dateRange', 'Recent')
            
            prompt_text = (
                f"Generate a comprehensive Field Intelligence Report for date range: {date_range}.\n"
                f"Farm & Telemetry Summary:\n{json.dumps(farm_data, indent=2)}\n\n"
                "Provide an executive summary, agronomic health analysis, water efficiency evaluation, "
                "nutrient management assessment, anomaly detection report, and prioritized action recommendations. "
                "Explicitly highlight data limitations or missing readings. Never invent historical points."
            )

            contents = [{"parts": [{"text": prompt_text}]}]
            result = call_gemini(contents, SYSTEM_INSTRUCTION)
            self.send_json(200 if 'reply' in result else 500, result)
            return

        elif path == '/api/explain':
            scenario = req_data.get('scenario', '')
            baseline = req_data.get('baseline', {})
            modified = req_data.get('modified', {})
            
            prompt_text = (
                f"Explain the agronomic implications of this What-If Simulation:\n"
                f"Scenario: {scenario}\n"
                f"Baseline State: {json.dumps(baseline)}\n"
                f"Simulated Conditions: {json.dumps(modified)}\n\n"
                "Explain the physiological effect on crops, expected controller decision (irrigation/dosing), "
                "risk factors, and management advice. Clearly state that this is a simulated calculation."
            )

            contents = [{"parts": [{"text": prompt_text}]}]
            result = call_gemini(contents, SYSTEM_INSTRUCTION)
            self.send_json(200 if 'reply' in result else 500, result)
            return

        else:
            self.send_json(404, {"error": "Endpoint not found"})

def run_server():
    server_address = ('', PORT)
    httpd = ThreadingHTTPServer(server_address, AgriServerHandler)
    lan_ip = get_lan_ip()
    print(f"============================================================")
    print(f"  AgriAI Pro v4.5 — Server Ready")
    print(f"------------------------------------------------------------")
    print(f"  Local access:    http://localhost:{PORT}")
    print(f"  LAN Wi-Fi:       http://{lan_ip}:{PORT}")
    print(f"  (open on phone on the same Wi-Fi network)")
    print(f"------------------------------------------------------------")
    print(f"  Gemini Model:    {GEMINI_MODEL}")
    print(f"  Gemini Key:      {'✓ configured' if (GEMINI_API_KEY and GEMINI_API_KEY != 'your_gemini_api_key_here') else '✗ MISSING — add to .env'}")
    print(f"  Static Root:     {STATIC_ROOT}")
    print(f"------------------------------------------------------------")
    print(f"  ⚠  Web Serial API: localhost only (requires HTTPS on LAN)")
    print(f"  ⚠  PWA install:    requires HTTPS in production")
    print(f"============================================================")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down AgriAI Pro server...")
        httpd.server_close()

if __name__ == '__main__':
    run_server()
