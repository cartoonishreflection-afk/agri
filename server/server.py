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
import logging
import traceback
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse
import requests
from urllib.parse import parse_qs

# Ensure .webmanifest files are served with the correct MIME type
mimetypes.add_type('application/manifest+json', '.webmanifest')

# Safe structured logger
logger = logging.getLogger("agriai")
if not logger.handlers:
    _h = logging.StreamHandler(sys.stdout)
    _h.setFormatter(logging.Formatter('%(asctime)s [%(levelname)s] %(message)s', datefmt='%Y-%m-%d %H:%M:%S'))
    logger.addHandler(_h)
    logger.setLevel(logging.INFO)

SERVER_DIR = os.path.dirname(os.path.abspath(__file__))
if SERVER_DIR not in sys.path:
    sys.path.insert(0, SERVER_DIR)

try:
    import pi_hub
    hub_instance = pi_hub.hub_instance
    import database
    logger.info("[server] Raspberry Pi Central Hub & SQLite Database modules loaded successfully.")
except Exception as e:
    hub_instance = None
    database = None
    logger.warning("[server] Failed to load pi_hub or database: %s", e)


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

def get_sanitized_gemini_config():
    """
    Safely retrieves and sanitizes Gemini API key and model name.
    Strips surrounding whitespace, quotes, and accidental variable prefixes.
    NEVER logs or exposes the key value.
    """
    if 'GEMINI_API_KEY' in os.environ:
        raw_key = os.environ.get('GEMINI_API_KEY', '').strip()
    else:
        raw_key = GEMINI_API_KEY.strip() if GEMINI_API_KEY else ''
    
    # Strip variable assignment prefix if user pasted 'GEMINI_API_KEY=...'
    if raw_key.startswith('GEMINI_API_KEY='):
        raw_key = raw_key.split('=', 1)[1].strip()
    
    clean_key = raw_key.strip('"').strip("'").strip()

    if 'GEMINI_MODEL' in os.environ:
        raw_model = os.environ.get('GEMINI_MODEL', '').strip()
    else:
        raw_model = GEMINI_MODEL.strip() if GEMINI_MODEL else 'gemini-3.1-flash-lite'

    if raw_model.startswith('GEMINI_MODEL='):
        raw_model = raw_model.split('=', 1)[1].strip()
    clean_model = raw_model.strip('"').strip("'").strip() or 'gemini-3.1-flash-lite'

    return clean_key, clean_model


def call_gemini(contents, system_prompt=None):
    clean_key, model = get_sanitized_gemini_config()
    
    if not clean_key or clean_key == 'your_gemini_api_key_here':
        logger.warning("[call_gemini] GEMINI_API_KEY is not configured or is placeholder.")
        return {
            "error": "Gemini API key is not configured. Please add your key to environment variables.",
            "code": "API_KEY_NOT_CONFIGURED",
            "statusCode": 503
        }

    # Pass key in header (x-goog-api-key) so key NEVER appears in URLs, query strings, or tracebacks
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": clean_key
    }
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
        r = requests.post(url, headers=headers, json=payload, timeout=40)
        if r.status_code == 200:
            res_data = r.json()
            candidates = res_data.get('candidates', [])
            if candidates and 'content' in candidates[0]:
                parts = candidates[0]['content'].get('parts', [])
                reply_text = "".join(p.get('text', '') for p in parts)
                return {"reply": reply_text, "model": model, "status": "ok"}
            
            logger.warning("[call_gemini] 200 OK received but candidate content is empty. FinishReason: %s",
                           candidates[0].get('finishReason', 'UNKNOWN') if candidates else 'NO_CANDIDATES')
            return {
                "error": "Empty response received from Gemini API.",
                "code": "EMPTY_RESPONSE",
                "statusCode": 502
            }
        else:
            err_detail = "Unknown upstream error"
            try:
                err_detail = r.json().get('error', {}).get('message', r.text[:200])
            except Exception:
                err_detail = r.text[:200]
            
            logger.error("[call_gemini] Upstream Gemini error HTTP %d for model '%s': %s",
                         r.status_code, model, err_detail)
            
            return {
                "error": f"Gemini API error ({r.status_code}): {err_detail}",
                "code": "UPSTREAM_API_ERROR",
                "statusCode": r.status_code
            }
    except requests.exceptions.Timeout:
        logger.error("[call_gemini] Request timed out after 40 seconds for model '%s'", model)
        return {
            "error": "Gemini API request timed out after 40 seconds. Please try again.",
            "code": "TIMEOUT",
            "statusCode": 504
        }
    except requests.exceptions.RequestException as e:
        logger.error("[call_gemini] Network/HTTP exception contacting Gemini: %s: %s",
                     type(e).__name__, str(e))
        return {
            "error": f"Network error contacting Gemini API: {type(e).__name__}",
            "code": "NETWORK_ERROR",
            "statusCode": 502
        }
    except Exception as e:
        logger.error("[call_gemini] Unexpected internal exception: %s\n%s",
                     type(e).__name__, traceback.format_exc())
        return {
            "error": "Internal server error while communicating with AI service.",
            "code": "INTERNAL_ERROR",
            "statusCode": 500
        }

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
            clean_key, model_name = get_sanitized_gemini_config()
            status = {
                "status": "online",
                "geminiConfigured": bool(clean_key and clean_key != 'your_gemini_api_key_here'),
                "model": model_name,
                "version": "4.6.0",
                "mode": "pi4_central_intelligence"
            }
            self.send_json(200, status)
            return

        # Raspberry Pi Central Hub Status
        if path == '/api/pi/status':
            if hub_instance:
                self.send_json(200, hub_instance.get_status())
            else:
                self.send_json(200, {"status": "STANDALONE_WEB", "hardware_mode": "SIMULATION"})
            return

        # Unified Multi-Controller Telemetry
        if path == '/api/pi/telemetry':
            if hub_instance:
                self.send_json(200, hub_instance.get_unified_telemetry())
            else:
                self.send_json(200, {"error": "Hub not initialized"})
            return

        # Arduino Mega Command Status Query
        if path.startswith('/api/pi/command/'):
            tx_id = path.replace('/api/pi/command/', '').strip()
            if hub_instance:
                self.send_json(200, hub_instance.get_transaction_status(tx_id))
            else:
                self.send_json(404, {"error": "Not found"})
            return

        # Database History Query
        if path == '/api/db/history':
            if database:
                qs = parse_qs(parsed.query)
                subsystem = qs.get('subsystem', [None])[0]
                metric = qs.get('metric', [None])[0]
                limit = int(qs.get('limit', [100])[0])
                start_date = qs.get('start_date', [None])[0]
                end_date = qs.get('end_date', [None])[0]
                data = database.query_history(subsystem, metric, start_date, end_date, limit)
                self.send_json(200, {"count": len(data), "history": data})
            else:
                self.send_json(200, {"count": 0, "history": []})
            return

        # Database Stats
        if path == '/api/db/stats':
            if database:
                self.send_json(200, database.get_db_stats())
            else:
                self.send_json(200, {"status": "in_memory"})
            return

        # Soil Samples List
        if path == '/api/db/soil':
            if database:
                samples = database.get_soil_samples()
                self.send_json(200, {"samples": samples})
            else:
                self.send_json(200, {"samples": []})
            return

        # Database Export (CSV)
        if path == '/api/db/export':
            if database:
                qs = parse_qs(parsed.query)
                table = qs.get('table', ['telemetry_history'])[0]
                csv_data = database.export_table_csv(table)
                body = csv_data.encode('utf-8')
                self.send_response(200)
                self.send_header('Content-Type', 'text/csv')
                self.send_header('Content-Disposition', f'attachment; filename="agriai_{table}_export.csv"')
                self.send_header('Content-Length', str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            else:
                self.send_json(500, {"error": "Database not available"})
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
        except Exception as e:
            logger.warning("[do_POST] Failed to decode JSON payload: %s", type(e).__name__)
            self.send_json(400, {"error": "Invalid JSON in request body", "code": "BAD_REQUEST"})
            return

        if not isinstance(req_data, dict):
            self.send_json(400, {"error": "Request body must be a JSON object", "code": "BAD_REQUEST"})
            return

        # Raspberry Pi to Arduino Mega Command Dispatch
        if path == '/api/pi/command':
            if hub_instance:
                pump_index = req_data.get('pump_index', 0)
                duration_ms = req_data.get('duration_ms', 3000)
                rationale = req_data.get('rationale', 'Agronomic Soil Maintenance Actuation')
                tx = hub_instance.dispatch_mega_command(pump_index, duration_ms, rationale)
                self.send_json(200, {"success": True, "transaction": tx})
            else:
                self.send_json(503, {"error": "Pi Hub service unavailable"})
            return

        # Microcontroller Telemetry Ingestion Gateway
        if path == '/api/pi/ingest':
            if hub_instance:
                cid = req_data.get('controller_id', 'unknown')
                subsystem = req_data.get('subsystem', 'agriculture')
                readings = req_data.get('readings', {})
                res = hub_instance.ingest_telemetry_packet(cid, subsystem, readings)
                self.send_json(200, res)
            else:
                self.send_json(503, {"error": "Pi Hub service unavailable"})
            return

        # Soil Lab Sample Persistence
        if path == '/api/db/soil':
            if database:
                database.save_soil_sample(req_data)
                self.send_json(200, {"success": True, "message": "Soil assay persisted to SQLite"})
            else:
                self.send_json(200, {"success": True, "message": "Saved to memory"})
            return

        if path == '/api/chat':
            try:
                user_msg = req_data.get('message', '')
                history = req_data.get('history', [])
                farm_ctx = req_data.get('farmContext', '')
                lang = req_data.get('language', 'en')

                if not isinstance(user_msg, str) or not user_msg.strip():
                    logger.warning("[/api/chat] Rejected request with empty or missing message")
                    self.send_json(400, {"error": "Message is required", "code": "INVALID_REQUEST"})
                    return

                prompt_text = f"Context:\n{farm_ctx}\n\n"
                if lang == 'hi':
                    prompt_text += "User preferred language: Hindi / Hinglish. Respond in appropriate Hindi/Hinglish.\n\n"
                
                # Format contents safely
                contents = []
                if isinstance(history, list):
                    for h in history[-8:]:
                        if isinstance(h, dict) and 'content' in h:
                            role = "user" if h.get('role') == 'user' else "model"
                            contents.append({"role": role, "parts": [{"text": str(h.get('content', ''))}]})
                
                contents.append({"role": "user", "parts": [{"text": f"{prompt_text}User Request: {user_msg}"}]})

                result = call_gemini(contents, SYSTEM_INSTRUCTION)
                if 'reply' in result:
                    self.send_json(200, result)
                else:
                    upstream_status = result.get('statusCode', 502)
                    http_status = upstream_status if upstream_status in (400, 401, 403, 404, 429, 502, 503, 504) else 502
                    logger.error("[/api/chat] Returning HTTP %d: %s", http_status, result.get('error', 'Unknown error'))
                    self.send_json(http_status, result)
            except Exception as e:
                logger.error("[/api/chat] Unhandled exception processing chat request: %s\n%s",
                             type(e).__name__, traceback.format_exc())
                self.send_json(500, {"error": "Internal server error processing chat request.", "code": "SERVER_ERROR"})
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
            self.send_json(200 if 'reply' in result else result.get('statusCode', 502), result)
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
            self.send_json(200 if 'reply' in result else result.get('statusCode', 502), result)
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
            self.send_json(200 if 'reply' in result else result.get('statusCode', 502), result)
            return

        else:
            self.send_json(404, {"error": "Endpoint not found"})

def run_server():
    server_address = ('', PORT)
    httpd = ThreadingHTTPServer(server_address, AgriServerHandler)
    lan_ip = get_lan_ip()
    clean_key, model = get_sanitized_gemini_config()
    key_configured = bool(clean_key and clean_key != 'your_gemini_api_key_here')
    print(f"============================================================")
    print(f"  AgriAI Pro v4.5 — Server Ready")
    print(f"------------------------------------------------------------")
    print(f"  Local access:    http://localhost:{PORT}")
    print(f"  LAN Wi-Fi:       http://{lan_ip}:{PORT}")
    print(f"  (open on phone on the same Wi-Fi network)")
    print(f"------------------------------------------------------------")
    print(f"  Gemini Model:    {model}")
    print(f"  Gemini Key:      {'✓ configured' if key_configured else '✗ MISSING — add to .env'}")
    print(f"  Static Root:     {STATIC_ROOT}")
    print(f"------------------------------------------------------------")
    print(f"  ⚠  Web Serial API: localhost only (requires HTTPS on LAN)")
    print(f"  ⚠  PWA install:    requires HTTPS in production")
    print(f"============================================================")
    logger.info("Server started on port %d (model: %s, gemini configured: %s)", PORT, model, key_configured)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down AgriAI Pro server...")
        httpd.server_close()

if __name__ == '__main__':
    run_server()
