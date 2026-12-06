"""
AgriAI Pro — Google Authentication, Secure Sessions & Server-Side RBAC
Module: server/auth.py

Supports:
1. Google Identity Services (GIS) ID Token verification via google.oauth2.id_token
2. Standard Google OAuth 2.0 Authorization Code Flow (/api/auth/google/login -> /callback)
3. Cryptographically signed HttpOnly session cookies backed by SQLite user_sessions
4. Server-side Role-Based Access Control (Administrator, Farm Manager, Researcher, Operator, General User)

Security Rules:
- Never accept unverified user identity or email/password forms.
- Never grant Administrator role automatically to new accounts (all new users start as 'General User').
- Keep OAuth client secret and session signing secret strictly server-side.
"""

import os
import hmac
import json
import time
import hashlib
import secrets
import logging
from urllib.parse import urlencode
from datetime import datetime, timedelta
from http.cookies import SimpleCookie
import requests

try:
    from google.oauth2 import id_token as google_id_token
    from google.auth.transport import requests as google_auth_requests
    HAS_GOOGLE_AUTH = True
except ImportError:
    HAS_GOOGLE_AUTH = False

try:
    from . import database
except (ImportError, ValueError):
    import database

logger = logging.getLogger("agriai.auth")

SESSION_COOKIE_NAME = "agriai_session"
SESSION_TTL_DAYS = 7
OAUTH_STATE_TTL_SEC = 600

ROLE_PERMISSIONS = {
    "Administrator": {
        "view_dashboard", "manage_farms", "use_ai", "edit_soil_lab",
        "operate_hardware", "manage_preferences", "manage_users"
    },
    "Farm Manager": {
        "view_dashboard", "manage_farms", "use_ai", "edit_soil_lab",
        "operate_hardware", "manage_preferences"
    },
    "Operator": {
        "view_dashboard", "use_ai", "operate_hardware", "manage_preferences"
    },
    "Researcher": {
        "view_dashboard", "use_ai", "edit_soil_lab", "manage_preferences"
    },
    "General User": {
        "view_dashboard", "use_ai", "manage_preferences"
    },
}

_oauth_states = {}


def _get_session_secret():
    env_secret = (
        os.environ.get("AUTH_SESSION_SECRET", "").strip()
        or os.environ.get("AGRIAI_SESSION_SECRET", "").strip()
    )
    if env_secret and len(env_secret) >= 16:
        return env_secret

    os.makedirs(database.DATA_DIR, exist_ok=True)
    secret_file = os.path.join(database.DATA_DIR, ".session_secret")
    if os.path.exists(secret_file):
        try:
            with open(secret_file, "r", encoding="utf-8") as f:
                val = f.read().strip()
                if len(val) >= 32:
                    return val
        except OSError:
            pass

    generated = secrets.token_hex(32)
    try:
        with open(secret_file, "w", encoding="utf-8") as f:
            f.write(generated)
    except OSError:
        pass
    return generated


def get_google_oauth_config():
    client_id = os.environ.get("GOOGLE_CLIENT_ID", "").strip().strip('"').strip("'")
    client_secret = os.environ.get("GOOGLE_CLIENT_SECRET", "").strip().strip('"').strip("'")
    redirect_uri = (
        os.environ.get("GOOGLE_REDIRECT_URI", "").strip()
        or os.environ.get("GOOGLE_CALLBACK_URL", "").strip()
    ).strip('"').strip("'")
    if not redirect_uri:
        render_url = os.environ.get("RENDER_EXTERNAL_URL", "").strip().rstrip("/")
        if render_url:
            redirect_uri = f"{render_url}/api/auth/google/callback"
        else:
            port = os.environ.get("PORT", "3000").strip() or "3000"
            redirect_uri = f"http://localhost:{port}/api/auth/google/callback"

    configured = bool(client_id and not client_id.startswith("your_"))
    code_flow = bool(configured and client_secret and not client_secret.startswith("your_"))
    require_api_auth = os.environ.get("AGRIAI_REQUIRE_API_AUTH", "").strip().lower() in ("1", "true", "yes")

    return {
        "googleClientId": client_id if configured else "",
        "configured": configured,
        "codeFlowEnabled": code_flow,
        "redirectUri": redirect_uri if code_flow else "",
        "requireApiAuth": require_api_auth,
        "googleAuthSdkAvailable": HAS_GOOGLE_AUTH,
        "roles": list(database.VALID_ROLES),
    }


def _sign_token(raw_token):
    secret = _get_session_secret().encode("utf-8")
    sig = hmac.new(secret, raw_token.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{raw_token}.{sig}"


def _verify_signed_token(cookie_value):
    if not cookie_value or "." not in cookie_value:
        return None
    raw_token, provided_sig = cookie_value.rsplit(".", 1)
    secret = _get_session_secret().encode("utf-8")
    expected_sig = hmac.new(secret, raw_token.encode("utf-8"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(provided_sig, expected_sig):
        return None
    return raw_token


def _hash_token(raw_token):
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def extract_session_cookie(headers):
    cookie_header = headers.get("Cookie") if headers else None
    if not cookie_header:
        return None
    cookie = SimpleCookie()
    try:
        cookie.load(cookie_header)
    except Exception:
        return None
    morsel = cookie.get(SESSION_COOKIE_NAME)
    return morsel.value if morsel else None


def get_current_user(headers):
    signed = extract_session_cookie(headers)
    if not signed:
        return None
    raw_token = _verify_signed_token(signed)
    if not raw_token:
        return None
    token_hash = _hash_token(raw_token)
    session = database.get_session_with_user(token_hash)
    if not session:
        return None
    return {
        "id": session["id"],
        "email": session["email"],
        "name": session["name"],
        "picture": session.get("picture") or "",
        "role": session["role"],
        "createdAt": session.get("created_at"),
        "lastLoginAt": session.get("last_login_at"),
        "permissions": sorted(ROLE_PERMISSIONS.get(session["role"], ROLE_PERMISSIONS["General User"])),
    }


def has_permission(user, permission):
    if not user:
        return False
    role = user.get("role", "General User")
    return permission in ROLE_PERMISSIONS.get(role, ROLE_PERMISSIONS["General User"])


def create_user_session(user, user_agent="", ip_address="", is_https=False):
    raw_token = secrets.token_urlsafe(32)
    token_hash = _hash_token(raw_token)
    expires_dt = datetime.now() + timedelta(days=SESSION_TTL_DAYS)
    expires_iso = expires_dt.strftime("%Y-%m-%dT%H:%M:%SZ")
    database.create_session(token_hash, user["id"], expires_iso, user_agent, ip_address)
    signed = _sign_token(raw_token)
    max_age = SESSION_TTL_DAYS * 86400
    secure_flag = "; Secure" if is_https else ""
    cookie_header = (
        f"{SESSION_COOKIE_NAME}={signed}; Path=/; Max-Age={max_age}; HttpOnly; SameSite=Lax{secure_flag}"
    )
    return cookie_header


def clear_session_cookie(headers, is_https=False):
    signed = extract_session_cookie(headers)
    if signed:
        raw_token = _verify_signed_token(signed)
        if raw_token:
            database.delete_session(_hash_token(raw_token))
    secure_flag = "; Secure" if is_https else ""
    return f"{SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax{secure_flag}"


def verify_google_credential(credential):
    cfg = get_google_oauth_config()
    if not cfg["configured"]:
        return None, ("Google OAuth is not configured on this server (missing GOOGLE_CLIENT_ID).", 503)
    if not HAS_GOOGLE_AUTH:
        return None, ("google-auth package is not installed on this server.", 500)
    if not credential or not isinstance(credential, str):
        return None, ("Missing Google ID token credential.", 400)

    try:
        req = google_auth_requests.Request()
        id_info = google_id_token.verify_oauth2_token(
            credential,
            req,
            cfg["googleClientId"]
        )
        issuer = id_info.get("iss", "")
        if issuer not in ("accounts.google.com", "https://accounts.google.com"):
            return None, ("Invalid Google token issuer.", 401)
        if not id_info.get("email_verified", False):
            return None, ("Google account email is not verified.", 403)

        profile = {
            "sub": id_info["sub"],
            "email": id_info["email"],
            "name": id_info.get("name") or id_info["email"].split("@")[0],
            "picture": id_info.get("picture", ""),
        }
        return profile, None
    except ValueError as e:
        logger.warning("[auth] Google ID token verification rejected: %s", e)
        return None, ("Invalid or expired Google credential.", 401)
    except Exception as e:
        logger.error("[auth] Unexpected error verifying Google token: %s", type(e).__name__)
        return None, ("Authentication verification failed.", 500)


def build_google_oauth_login_url(next_hash="#section-dashboard"):
    cfg = get_google_oauth_config()
    if not cfg["codeFlowEnabled"]:
        return None, "Google OAuth Authorization Code flow requires both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET."

    now = time.time()
    # Prune expired states
    expired = [k for k, v in _oauth_states.items() if now - v["ts"] > OAUTH_STATE_TTL_SEC]
    for k in expired:
        _oauth_states.pop(k, None)

    state = secrets.token_urlsafe(24)
    _oauth_states[state] = {"ts": now, "next": next_hash or "#section-dashboard"}

    params = {
        "client_id": cfg["googleClientId"],
        "redirect_uri": cfg["redirectUri"],
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "online",
        "prompt": "select_account",
        "state": state,
    }
    return f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}", None


def handle_google_oauth_callback(code, state):
    cfg = get_google_oauth_config()
    if not cfg["codeFlowEnabled"]:
        return None, None, "Google OAuth code flow is not configured."

    state_rec = _oauth_states.pop(state, None) if state else None
    if not state_rec or (time.time() - state_rec["ts"] > OAUTH_STATE_TTL_SEC):
        return None, None, "Invalid or expired OAuth state parameter."

    if not code:
        return None, None, "Missing authorization code from Google."

    client_secret = os.environ.get("GOOGLE_CLIENT_SECRET", "").strip().strip('"').strip("'")
    try:
        token_resp = requests.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": cfg["googleClientId"],
                "client_secret": client_secret,
                "redirect_uri": cfg["redirectUri"],
                "grant_type": "authorization_code",
            },
            timeout=15,
        )
        if token_resp.status_code != 200:
            return None, None, f"Google token exchange failed ({token_resp.status_code})."

        token_data = token_resp.json()
        id_tok = token_data.get("id_token")
        if not id_tok:
            return None, None, "Google response did not include an ID token."

        profile, err = verify_google_credential(id_tok)
        if err:
            return None, None, err[0]

        user, _ = database.upsert_google_user(
            profile["sub"], profile["email"], profile["name"], profile["picture"]
        )
        return user, state_rec["next"], None
    except requests.RequestException as e:
        logger.error("[auth] OAuth code exchange network error: %s", type(e).__name__)
        return None, None, "Network error communicating with Google OAuth."
