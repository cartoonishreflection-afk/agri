"""
AgriAI Pro v4.6 - Python Backend Server & Unified HTTP/WSGI Router
Provides:
1. Official Google GenAI SDK proxying (/api/chat, /api/diagnose, /api/report, /api/explain, /api/ai/insight)
2. Google Authentication, HttpOnly session management & RBAC (/api/auth/*, /api/user/preferences, /api/admin/*)
3. Raspberry Pi 4 Central Hardware Hub gateway (/api/pi/*) — hardware logic untouched in pi_hub.py
4. SQLite persistence (/api/db/*)
5. Static PWA asset delivery with path-traversal protection
"""

import os
import sys
import json
import mimetypes
import socket
import logging
import traceback
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

# Ensure .webmanifest files are served with the correct MIME type
mimetypes.add_type('application/manifest+json', '.webmanifest')

logger = logging.getLogger("agriai")
if not logger.handlers:
    _h = logging.StreamHandler(sys.stdout)
    _h.setFormatter(logging.Formatter('%(asctime)s [%(levelname)s] %(message)s', datefmt='%Y-%m-%d %H:%M:%S'))
    logger.addHandler(_h)
    logger.setLevel(logging.INFO)

SERVER_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_ROOT = os.path.dirname(SERVER_DIR)
if SERVER_DIR not in sys.path:
    sys.path.insert(0, SERVER_DIR)


def load_env():
    """Load .env variables from repository root without overwriting explicitly set test overrides if absent."""
    env_path = os.path.join(STATIC_ROOT, '.env')
    if os.path.exists(env_path):
        with open(env_path, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    k, v = line.split('=', 1)
                    os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


load_env()

try:
    import pi_hub
    hub_instance = pi_hub.hub_instance
    import database
    import auth
    import gemini_service
    logger.info("[server] Pi Hub, SQLite Database, Auth & Google GenAI services loaded successfully.")
except Exception as e:
    hub_instance = None
    database = None
    auth = None
    gemini_service = None
    logger.warning("[server] Failed to load one or more backend modules: %s", e)

PORT = int(os.environ.get('PORT', 3000))

# Re-export Gemini service symbols cleanly for tests & WSGI compatibility
if gemini_service is not None:
    SYSTEM_INSTRUCTION = gemini_service.SYSTEM_INSTRUCTION
    get_sanitized_gemini_config = gemini_service.get_sanitized_gemini_config
    call_gemini = gemini_service.call_gemini
else:
    SYSTEM_INSTRUCTION = "You are AgriAI, an agricultural intelligence assistant."

    def get_sanitized_gemini_config():
        return "", "gemini-4-hydrogen"

    def call_gemini(contents, system_prompt=None, rate_limit_key=None, max_output_tokens=900, temperature=0.35):
        return {"error": "Gemini service unavailable", "code": "SERVICE_UNAVAILABLE", "statusCode": 503}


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


_STATUS_REASON = {
    200: "OK",
    204: "No Content",
    302: "Found",
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    429: "Too Many Requests",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable",
    504: "Gateway Timeout",
}


class _HeaderLookup:
    """Case-insensitive header wrapper for both BaseHTTPRequestHandler headers and WSGI environ."""

    def __init__(self, headers_dict):
        self._map = {str(k).lower(): v for k, v in (headers_dict or {}).items()}

    def get(self, name, default=None):
        return self._map.get(str(name).lower(), default)


def headers_from_wsgi_environ(environ):
    out = {}
    for k, v in environ.items():
        if k.startswith('HTTP_'):
            h_name = k[5:].replace('_', '-').lower()
            out[h_name] = v
        elif k in ('CONTENT_TYPE', 'CONTENT_LENGTH'):
            out[k.replace('_', '-').lower()] = v
    return _HeaderLookup(out)


def _json_response(status_code, data, extra_headers=None):
    body = json.dumps(data).encode('utf-8')
    headers = [('Content-Type', 'application/json'), ('Content-Length', str(len(body)))]
    if extra_headers:
        headers.extend(extra_headers)
    return status_code, _STATUS_REASON.get(status_code, "Error"), headers, body


def _redirect_response(location, extra_headers=None):
    headers = [('Location', location), ('Cache-Control', 'no-store'), ('Content-Length', '0')]
    if extra_headers:
        headers.extend(extra_headers)
    return 302, "Found", headers, b""


def _build_cors_security_headers(req_headers):
    origin = req_headers.get('Origin', '')
    allow_origin = '*'
    extra = []
    if origin and (
        origin.startswith('http://localhost')
        or origin.startswith('http://127.0.0.1')
        or origin.startswith('https://')
    ):
        allow_origin = origin
        extra = [('Access-Control-Allow-Credentials', 'true'), ('Vary', 'Origin')]

    return [
        ('Access-Control-Allow-Origin', allow_origin),
        ('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'),
        ('Access-Control-Allow-Headers', 'Content-Type, Authorization'),
        ('X-Content-Type-Options', 'nosniff'),
        ('X-Frame-Options', 'SAMEORIGIN'),
        ('Referrer-Policy', 'strict-origin-when-cross-origin'),
    ] + extra


def _authorize_request(headers_obj, permission, always_require=False):
    """
    Check authentication & role permission.
    - When `always_require=True` (account/admin/preference routes) or `AGRIAI_REQUIRE_API_AUTH=true`:
      unauthenticated requests return 401.
    - Whenever a session IS authenticated, role permissions are always strictly enforced (403 on insufficient role).
    """
    user = auth.get_current_user(headers_obj) if auth else None
    require_api = always_require or (
        os.environ.get("AGRIAI_REQUIRE_API_AUTH", "").strip().lower() in ("1", "true", "yes")
    )
    if require_api and not user:
        return None, _json_response(401, {
            "error": "Authentication required. Please sign in with Google.",
            "code": "AUTH_REQUIRED"
        })
    if user and permission and not auth.has_permission(user, permission):
        return user, _json_response(403, {
            "error": f"Role '{user.get('role')}' does not have permission '{permission}'.",
            "code": "FORBIDDEN",
            "requiredPermission": permission
        })
    return user, None


def _is_https_request(headers_obj):
    proto = (headers_obj.get('X-Forwarded-Proto') or '').lower()
    return proto == 'https'


def _sanitize_next_hash(raw_next):
    if not isinstance(raw_next, str):
        return "#section-dashboard"
    val = raw_next.strip()
    if val.startswith("#") and len(val) < 80 and "\n" not in val and "\r" not in val:
        return val
    return "#section-dashboard"


def _ai_http_result(result):
    if 'reply' in result:
        return _json_response(200, result)
    upstream_status = result.get('statusCode', 502)
    http_status = upstream_status if upstream_status in (400, 401, 403, 404, 429, 502, 503, 504) else 502
    logger.error("[AI] Returning HTTP %d: %s", http_status, result.get('error', 'Unknown error'))
    return _json_response(http_status, result)


def _check_ai_rate_limit(user, client_ip):
    if not gemini_service:
        return None
    rate_key = f"user:{user['id']}" if user else f"ip:{client_ip}"
    allowed, retry_after = gemini_service.check_rate_limit(rate_key)
    if not allowed:
        return _json_response(429, {
            "error": f"AI request rate limit exceeded. Please retry in {retry_after} seconds.",
            "code": "RATE_LIMIT_EXCEEDED",
            "retryAfter": retry_after,
            "statusCode": 429,
        }, extra_headers=[('Retry-After', str(retry_after))])
    return None


def _is_safe_static_path(clean_path):
    """Prevent path traversal and block exposure of backend secrets, DBs, or dotfiles."""
    norm = clean_path.replace('\\', '/').lstrip('/')
    parts = [p for p in norm.split('/') if p]
    blocked_roots = {'server', '.git', '.venv', '.impeccable', '.pytest_cache', '__pycache__'}
    blocked_files = {'.env', '.env.example', '.gitignore', 'render.yaml'}
    if any(p.startswith('.') and p != '.well-known' for p in parts):
        return False
    if parts and parts[0] in blocked_roots:
        return False
    if parts and parts[-1] in blocked_files:
        return False
    if norm.endswith('.db') or norm.endswith('.sqlite') or norm.endswith('.py'):
        return False
    return True


def _serve_static_file(path):
    clean_path = path.lstrip('/')
    if clean_path == '' or clean_path == '/':
        file_path = os.path.join(STATIC_ROOT, 'index.html')
        clean_path = 'index.html'
    else:
        if not _is_safe_static_path(clean_path):
            return 404, "Not Found", [('Content-Type', 'text/plain')], b"404 Not Found"
        file_path = os.path.join(STATIC_ROOT, clean_path)

    real_root = os.path.realpath(STATIC_ROOT)
    real_target = os.path.realpath(file_path)
    if not (real_target == real_root or real_target.startswith(real_root + os.sep)):
        return 404, "Not Found", [('Content-Type', 'text/plain')], b"404 Not Found"

    # SPA Fallback for extensionless non-API routes
    if not os.path.isfile(file_path):
        ext = os.path.splitext(clean_path)[1]
        if not path.startswith('/api/') and not ext:
            file_path = os.path.join(STATIC_ROOT, 'index.html')
            clean_path = 'index.html'

    if os.path.isfile(file_path):
        ctype, _ = mimetypes.guess_type(file_path)
        if not ctype:
            ctype = 'application/octet-stream'
        if file_path.endswith('.css'):
            ctype = 'text/css; charset=utf-8'
        elif file_path.endswith('.js'):
            ctype = 'application/javascript; charset=utf-8'
        elif file_path.endswith('.json'):
            ctype = 'application/json; charset=utf-8'
        elif file_path.endswith('.svg'):
            ctype = 'image/svg+xml'
        elif file_path.endswith('.webmanifest'):
            ctype = 'application/manifest+json'

        with open(file_path, 'rb') as f:
            data = f.read()

        cache_policy = (
            'public, max-age=3600'
            if (clean_path.startswith(('js/', 'css/', 'assets/')) and not clean_path.endswith('.html'))
            else 'no-cache, must-revalidate'
        )
        headers = [
            ('Content-Type', ctype),
            ('Content-Length', str(len(data))),
            ('Cache-Control', cache_policy),
        ]
        return 200, "OK", headers, data

    return 404, "Not Found", [('Content-Type', 'text/plain')], b"404 Not Found"


def handle_http_request(method, path, query_string, headers_raw, post_body=b"", client_ip="127.0.0.1"):
    """
    Unified request handler shared by both ThreadingHTTPServer and WSGI (your_application.py).
    Returns: (status_code, status_reason, headers_list, body_bytes)
    """
    req_headers = headers_raw if isinstance(headers_raw, _HeaderLookup) else _HeaderLookup(headers_raw)
    cors_headers = _build_cors_security_headers(req_headers)
    is_https = _is_https_request(req_headers)

    if method == 'OPTIONS':
        return 204, "No Content", cors_headers, b""

    def finalize(resp_tuple):
        sc, sr, hdrs, body = resp_tuple
        return sc, sr, cors_headers + hdrs, body

    # ---- GET ROUTES ----
    if method == 'GET':
        if path in ('/api/status', '/health'):
            clean_key, model_name = get_sanitized_gemini_config()
            runtime_model = gemini_service.resolve_runtime_model(model_name) if gemini_service else model_name
            oauth_cfg = auth.get_google_oauth_config() if auth else {"configured": False}
            return finalize(_json_response(200, {
                "status": "online",
                "geminiConfigured": bool(clean_key and clean_key != 'your_gemini_api_key_here'),
                "model": runtime_model,
                "configuredModel": model_name,
                "googleAuthConfigured": bool(oauth_cfg.get("configured")),
                "version": "4.6.0",
                "mode": "pi4_central_intelligence"
            }))

        # Public OAuth configuration & current session summary
        if path == '/api/auth/config':
            cfg = auth.get_google_oauth_config() if auth else {
                "googleClientId": "", "configured": False, "codeFlowEnabled": False,
                "requireApiAuth": False, "roles": []
            }
            user = auth.get_current_user(req_headers) if auth else None
            return finalize(_json_response(200, {
                **cfg,
                "authenticated": bool(user),
                "user": user
            }, extra_headers=[('Cache-Control', 'no-store')]))

        if path == '/api/auth/me':
            user, err_resp = _authorize_request(req_headers, "view_dashboard", always_require=True)
            if err_resp:
                return finalize(err_resp)
            return finalize(_json_response(200, {"authenticated": True, "user": user}, extra_headers=[('Cache-Control', 'no-store')]))

        if path == '/api/auth/google/login':
            if not auth:
                return finalize(_json_response(503, {"error": "Auth module unavailable"}))
            qs = parse_qs(query_string or "")
            next_hash = _sanitize_next_hash(qs.get('next', ['#section-dashboard'])[0])
            login_url, err = auth.build_google_oauth_login_url(next_hash)
            if err:
                return finalize(_json_response(503, {"error": err, "code": "OAUTH_NOT_CONFIGURED"}))
            return finalize(_redirect_response(login_url))

        if path == '/api/auth/google/callback':
            if not auth:
                return finalize(_redirect_response("/#auth-signin?error=auth_unavailable"))
            qs = parse_qs(query_string or "")
            if qs.get('error'):
                err_code = qs.get('error', ['oauth_denied'])[0]
                return finalize(_redirect_response(f"/#auth-signin?error={err_code}"))
            code = qs.get('code', [None])[0]
            state = qs.get('state', [None])[0]
            user, next_hash, err = auth.handle_google_oauth_callback(code, state)
            if err or not user:
                return finalize(_redirect_response("/#auth-signin?error=oauth_verification_failed"))
            cookie = auth.create_user_session(
                user,
                user_agent=req_headers.get('User-Agent', ''),
                ip_address=client_ip,
                is_https=is_https
            )
            return finalize(_redirect_response(f"/{_sanitize_next_hash(next_hash)}", extra_headers=[('Set-Cookie', cookie)]))

        if path == '/api/user/preferences':
            user, err_resp = _authorize_request(req_headers, "view_dashboard", always_require=True)
            if err_resp:
                return finalize(err_resp)
            prefs = database.get_user_preferences(user["id"]) if database else {}
            return finalize(_json_response(200, {"userId": user["id"], "preferences": prefs}, extra_headers=[('Cache-Control', 'no-store')]))

        if path == '/api/admin/users':
            user, err_resp = _authorize_request(req_headers, "manage_users", always_require=True)
            if err_resp:
                return finalize(err_resp)
            users_list = database.list_users() if database else []
            return finalize(_json_response(200, {
                "users": users_list,
                "roles": list(database.VALID_ROLES) if database else []
            }, extra_headers=[('Cache-Control', 'no-store')]))

        # Raspberry Pi Central Hub Status
        if path == '/api/pi/status':
            if hub_instance:
                return finalize(_json_response(200, hub_instance.get_status()))
            return finalize(_json_response(200, {"status": "STANDALONE_WEB", "hardware_mode": "SIMULATION"}))

        # Unified Multi-Controller Telemetry
        if path == '/api/pi/telemetry':
            if hub_instance:
                return finalize(_json_response(200, hub_instance.get_unified_telemetry()))
            return finalize(_json_response(200, {"error": "Hub not initialized"}))

        # Arduino Mega Command Status Query
        if path.startswith('/api/pi/command/'):
            tx_id = path.replace('/api/pi/command/', '').strip()
            if hub_instance:
                return finalize(_json_response(200, hub_instance.get_transaction_status(tx_id)))
            return finalize(_json_response(404, {"error": "Not found"}))

        # Database History Query
        if path == '/api/db/history':
            if database:
                qs = parse_qs(query_string or "")
                subsystem = qs.get('subsystem', [None])[0]
                metric = qs.get('metric', [None])[0]
                try:
                    limit = max(1, min(1000, int(qs.get('limit', [100])[0])))
                except (TypeError, ValueError):
                    limit = 100
                hours_raw = qs.get('hours', [None])[0]
                hours = None
                if hours_raw is not None:
                    try:
                        hours = max(1, int(hours_raw))
                    except (TypeError, ValueError):
                        hours = None
                start_date = qs.get('start_date', [None])[0]
                end_date = qs.get('end_date', [None])[0]
                data = database.query_history(subsystem, metric, start_date, end_date, limit, hours=hours)
                return finalize(_json_response(200, {"count": len(data), "history": data}))
            return finalize(_json_response(200, {"count": 0, "history": []}))

        # Database Stats
        if path == '/api/db/stats':
            if database:
                return finalize(_json_response(200, database.get_db_stats()))
            return finalize(_json_response(200, {"status": "in_memory"}))

        # Soil Samples List
        if path == '/api/db/soil':
            if database:
                return finalize(_json_response(200, {"samples": database.get_soil_samples()}))
            return finalize(_json_response(200, {"samples": []}))

        # Database Export (CSV)
        if path == '/api/db/export':
            if database:
                qs = parse_qs(query_string or "")
                table = qs.get('table', ['telemetry_history'])[0]
                csv_data = database.export_table_csv(table)
                body = csv_data.encode('utf-8')
                hdrs = [
                    ('Content-Type', 'text/csv; charset=utf-8'),
                    ('Content-Disposition', f'attachment; filename="agriai_{table}_export.csv"'),
                    ('Content-Length', str(len(body))),
                ]
                return finalize((200, "OK", hdrs, body))
            return finalize(_json_response(500, {"error": "Database not available"}))

        return finalize(_serve_static_file(path))

    # ---- POST ROUTES ----
    if method == 'POST':
        try:
            req_data = json.loads(post_body.decode('utf-8')) if post_body else {}
        except Exception as e:
            logger.warning("[POST] Failed to decode JSON payload: %s", type(e).__name__)
            return finalize(_json_response(400, {"error": "Invalid JSON in request body", "code": "BAD_REQUEST"}))

        if not isinstance(req_data, dict):
            return finalize(_json_response(400, {"error": "Request body must be a JSON object", "code": "BAD_REQUEST"}))

        # Google Identity Services Sign-In / Sign-Up (never auto-grants Administrator)
        if path == '/api/auth/google':
            if not auth or not database:
                return finalize(_json_response(503, {"error": "Authentication subsystem unavailable"}))
            credential = req_data.get('credential', '')
            profile, err = auth.verify_google_credential(credential)
            if err:
                msg, code = err
                return finalize(_json_response(code, {"error": msg, "code": "AUTH_INVALID"}))
            user_row, is_new = database.upsert_google_user(
                profile["sub"], profile["email"], profile["name"], profile["picture"]
            )
            cookie = auth.create_user_session(
                user_row,
                user_agent=req_headers.get('User-Agent', ''),
                ip_address=client_ip,
                is_https=is_https
            )
            user_payload = {
                "id": user_row["id"],
                "email": user_row["email"],
                "name": user_row["name"],
                "picture": user_row.get("picture") or "",
                "role": user_row["role"],
                "createdAt": user_row.get("created_at"),
                "lastLoginAt": user_row.get("last_login_at"),
                "permissions": sorted(auth.ROLE_PERMISSIONS.get(user_row["role"], auth.ROLE_PERMISSIONS["General User"])),
            }
            return finalize(_json_response(200, {
                "authenticated": True,
                "isNewUser": is_new,
                "user": user_payload
            }, extra_headers=[('Set-Cookie', cookie), ('Cache-Control', 'no-store')]))

        if path == '/api/auth/logout':
            user = auth.get_current_user(req_headers) if auth else None
            if user and database:
                database.log_auth_event('LOGOUT', user['id'], user['email'], user['role'], 'User signed out')
            clear_cookie = auth.clear_session_cookie(req_headers, is_https=is_https) if auth else ""
            extra = [('Set-Cookie', clear_cookie)] if clear_cookie else []
            return finalize(_json_response(200, {"authenticated": False, "loggedOut": True}, extra_headers=extra))

        if path == '/api/user/preferences':
            user, err_resp = _authorize_request(req_headers, "manage_preferences", always_require=True)
            if err_resp:
                return finalize(err_resp)
            if not database:
                return finalize(_json_response(503, {"error": "Database unavailable"}))
            if 'preferences' in req_data and isinstance(req_data['preferences'], dict):
                for k, v in req_data['preferences'].items():
                    database.set_user_preference(user['id'], k, v)
            elif 'key' in req_data:
                database.set_user_preference(user['id'], req_data['key'], req_data.get('value'))
            else:
                return finalize(_json_response(400, {"error": "Provide 'preferences' object or 'key'/'value'"}))
            return finalize(_json_response(200, {
                "success": True,
                "preferences": database.get_user_preferences(user['id'])
            }))

        if path == '/api/admin/users/role':
            user, err_resp = _authorize_request(req_headers, "manage_users", always_require=True)
            if err_resp:
                return finalize(err_resp)
            target_id = req_data.get('userId')
            new_role = req_data.get('role')
            if not target_id or not new_role:
                return finalize(_json_response(400, {"error": "userId and role are required"}))
            if int(target_id) == int(user['id']) and new_role != 'Administrator':
                admins = [u for u in database.list_users() if u['role'] == 'Administrator']
                if len(admins) <= 1:
                    return finalize(_json_response(400, {"error": "Cannot demote the sole Administrator account."}))
            try:
                updated = database.update_user_role(target_id, new_role, actor_email=user['email'])
            except ValueError as e:
                return finalize(_json_response(400, {"error": str(e)}))
            if not updated:
                return finalize(_json_response(404, {"error": "User not found"}))
            return finalize(_json_response(200, {"success": True, "user": updated}))

        # Raspberry Pi to Arduino Mega Command Dispatch (Strict RBAC check; hardware logic untouched)
        if path == '/api/pi/command':
            user, err_resp = _authorize_request(req_headers, "operate_hardware", always_require=False)
            if err_resp:
                return finalize(err_resp)
            if hub_instance:
                pump_index = req_data.get('pump_index', 0)
                duration_ms = req_data.get('duration_ms', 3000)
                rationale = req_data.get('rationale', 'Agronomic Soil Maintenance Actuation')
                tx = hub_instance.dispatch_mega_command(pump_index, duration_ms, rationale)
                return finalize(_json_response(200, {"success": True, "transaction": tx}))
            return finalize(_json_response(503, {"error": "Pi Hub service unavailable"}))

        # Microcontroller Telemetry Ingestion Gateway
        if path == '/api/pi/ingest':
            if hub_instance:
                cid = req_data.get('controller_id', 'unknown')
                subsystem = req_data.get('subsystem', 'agriculture')
                readings = req_data.get('readings', {})
                res = hub_instance.ingest_telemetry_packet(cid, subsystem, readings)
                return finalize(_json_response(200, res))
            return finalize(_json_response(503, {"error": "Pi Hub service unavailable"}))

        # Soil Lab Sample Persistence
        if path == '/api/db/soil':
            user, err_resp = _authorize_request(req_headers, "edit_soil_lab", always_require=False)
            if err_resp:
                return finalize(err_resp)
            if database:
                database.save_soil_sample(req_data)
                return finalize(_json_response(200, {"success": True, "message": "Soil assay persisted to SQLite"}))
            return finalize(_json_response(200, {"success": True, "message": "Saved to memory"}))

        # Gemini AI Endpoints (RBAC + Rate Limit + Official google-genai SDK)
        if path in ('/api/chat', '/api/diagnose', '/api/report', '/api/explain', '/api/ai/insight'):
            user, err_resp = _authorize_request(req_headers, "use_ai", always_require=False)
            if err_resp:
                return finalize(err_resp)
            rl_resp = _check_ai_rate_limit(user, client_ip)
            if rl_resp:
                return finalize(rl_resp)

            if path == '/api/chat':
                try:
                    user_msg = req_data.get('message', '')
                    history = req_data.get('history', [])
                    farm_ctx = req_data.get('farmContext', '')
                    lang = req_data.get('language', 'en')

                    if not isinstance(user_msg, str) or not user_msg.strip():
                        logger.warning("[/api/chat] Rejected request with empty or missing message")
                        return finalize(_json_response(400, {"error": "Message is required", "code": "INVALID_REQUEST"}))

                    if len(user_msg) > 4000:
                        return finalize(_json_response(400, {"error": "Message exceeds maximum length (4000 chars)", "code": "INVALID_REQUEST"}))

                    prompt_text = f"Verified Application Context:\n{farm_ctx}\n\n"
                    if lang == 'hi':
                        prompt_text += "User preferred language: Hindi / Hinglish. Respond in appropriate Hindi/Hinglish.\n\n"

                    contents = []
                    if isinstance(history, list):
                        for h in history[-8:]:
                            if isinstance(h, dict) and 'content' in h:
                                role = "user" if h.get('role') == 'user' else "model"
                                contents.append({"role": role, "parts": [{"text": str(h.get('content', ''))}]})

                    contents.append({"role": "user", "parts": [{"text": f"{prompt_text}User Request: {user_msg}"}]})
                    result = call_gemini(contents, SYSTEM_INSTRUCTION)
                    return finalize(_ai_http_result(result))
                except Exception as e:
                    logger.error("[/api/chat] Unhandled exception: %s\n%s", type(e).__name__, traceback.format_exc())
                    return finalize(_json_response(500, {"error": "Internal server error processing chat request.", "code": "SERVER_ERROR"}))

            elif path == '/api/diagnose':
                image_b64 = req_data.get('imageBase64', '')
                mime_type = req_data.get('mimeType', 'image/jpeg')
                crop_name = req_data.get('cropName', 'Unknown')
                symptoms_note = req_data.get('symptomsNote', '')

                if not image_b64:
                    return finalize(_json_response(400, {"error": "No image data provided"}))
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
                    "8. Missing Information & Limitations (remind user that field scouting and lab tests may be required).\n"
                    "Note: Strictly distinguish verified visual indicators from uncertain inferences. Never fabricate certainty."
                )
                contents = [{
                    "role": "user",
                    "parts": [
                        {"inlineData": {"mimeType": mime_type, "data": image_b64}},
                        {"text": prompt_text}
                    ]
                }]
                result = call_gemini(contents, SYSTEM_INSTRUCTION)
                return finalize(_ai_http_result(result))

            elif path == '/api/report':
                farm_data = req_data.get('farmData', {})
                date_range = req_data.get('dateRange', 'Recent')
                prompt_text = (
                    f"Generate a comprehensive Field Intelligence Report for date range: {date_range}.\n"
                    f"Measured / Application Context (Source of Truth):\n{json.dumps(farm_data, indent=2)}\n\n"
                    "Structure your output clearly with two sections:\n"
                    "1. VERIFIED METRICS SUMMARY (strictly repeating only supplied numbers/flags).\n"
                    "2. AI-GENERATED AGRONOMIC INTERPRETATION & RECOMMENDATIONS (executive summary, water efficiency, "
                    "nutrient strategy, risk flags, and missing-data notes). Never invent historical readings."
                )
                contents = [{"role": "user", "parts": [{"text": prompt_text}]}]
                result = call_gemini(contents, SYSTEM_INSTRUCTION)
                return finalize(_ai_http_result(result))

            elif path == '/api/explain':
                scenario = req_data.get('scenario', '')
                baseline = req_data.get('baseline', {})
                modified = req_data.get('modified', {})
                prompt_text = (
                    f"Explain the agronomic implications of this What-If Simulation:\n"
                    f"Scenario: {scenario}\n"
                    f"Baseline State: {json.dumps(baseline)}\n"
                    f"Simulated Conditions: {json.dumps(modified)}\n\n"
                    "Explain physiological effect on crops, expected deterministic controller decision (irrigation/dosing), "
                    "risk factors, and management advice. Clearly state that this is a simulated scenario explanation."
                )
                contents = [{"role": "user", "parts": [{"text": prompt_text}]}]
                result = call_gemini(contents, SYSTEM_INSTRUCTION)
                return finalize(_ai_http_result(result))

            elif path == '/api/ai/insight':
                module_name = str(req_data.get('module', 'general'))[:50]
                context_data = req_data.get('context', {})
                question = str(req_data.get('question', 'Provide practical agronomic interpretation of the supplied data.'))[:1200]
                prompt_text = (
                    f"Module: {module_name}\n"
                    f"Supplied Measured/Deterministic Context:\n{json.dumps(context_data, indent=2)[:4500]}\n\n"
                    f"Request: {question}\n\n"
                    "Label measured facts separately from AI-generated interpretation. Never invent values missing from context."
                )
                contents = [{"role": "user", "parts": [{"text": prompt_text}]}]
                result = call_gemini(contents, SYSTEM_INSTRUCTION)
                return finalize(_ai_http_result(result))

        return finalize(_json_response(404, {"error": "Endpoint not found"}))

    return finalize(_json_response(405, {"error": "Method not allowed"}))


class AgriServerHandler(BaseHTTPRequestHandler):
    def address_string(self):
        return str(self.client_address[0])

    def _dispatch(self, method):
        parsed = urlparse(self.path)
        content_len = 0
        if method == 'POST':
            try:
                content_len = int(self.headers.get('Content-Length', 0) or 0)
            except (ValueError, TypeError):
                content_len = 0
        post_body = self.rfile.read(content_len) if content_len > 0 else b""
        req_headers = _HeaderLookup({k: v for k, v in self.headers.items()})

        status_code, _, headers_list, body = handle_http_request(
            method=method,
            path=parsed.path,
            query_string=parsed.query,
            headers_raw=req_headers,
            post_body=post_body,
            client_ip=str(self.client_address[0]),
        )
        try:
            self.send_response(status_code)
            for k, v in headers_list:
                self.send_header(k, v)
            self.end_headers()
            if body:
                self.wfile.write(body)
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError):
            pass

    def do_OPTIONS(self):
        self._dispatch('OPTIONS')

    def do_GET(self):
        self._dispatch('GET')

    def do_POST(self):
        self._dispatch('POST')


class _FastHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def run_server():
    server_address = ('', PORT)
    httpd = _FastHTTPServer(server_address, AgriServerHandler)
    lan_ip = get_lan_ip()
    clean_key, model = get_sanitized_gemini_config()
    runtime_model = gemini_service.resolve_runtime_model(model) if gemini_service else model
    oauth_cfg = auth.get_google_oauth_config() if auth else {}
    key_configured = bool(clean_key and clean_key != 'your_gemini_api_key_here')
    oauth_configured = bool(oauth_cfg.get("configured"))
    print("============================================================")
    print("  AgriAI Pro v4.6 — Autonomous Agronomic OS Server Ready")
    print("------------------------------------------------------------")
    print(f"  Local access:    http://localhost:{PORT}")
    print(f"  LAN Wi-Fi:       http://{lan_ip}:{PORT}")
    print("------------------------------------------------------------")
    print(f"  Gemini Model:    {runtime_model} (SDK: google-genai)")
    print(f"  Gemini Key:      {'configured' if key_configured else 'MISSING — add to .env'}")
    print(f"  Google OAuth:    {'configured' if oauth_configured else 'MISSING — add GOOGLE_CLIENT_ID to .env'}")
    print(f"  Static Root:     {STATIC_ROOT}")
    print("============================================================")
    logger.info("Server started on port %d (model: %s, gemini configured: %s, oauth configured: %s)",
                PORT, runtime_model, key_configured, oauth_configured)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down AgriAI Pro server...")
        httpd.server_close()


if __name__ == '__main__':
    run_server()
