"""
AgriAI Pro — Official Google GenAI SDK Service
Module: server/gemini_service.py

Integrates Gemini using the official supported `google-genai` Python SDK
(`from google import genai`) and the Interactions API (`client.interactions.create`).

Strict Rules:
- Reads GEMINI_API_KEY exclusively from server-side environment variables.
- Never exposes API keys to clients or logs.
- Enforces anti-hallucination system instruction: AI suggestions are explicitly
  separated from measured sensor telemetry, and missing values are never fabricated.
- Implements sliding-window per-client rate limiting and payload safety validation.
"""

import os
import time
import logging
import threading
import traceback

try:
    from google import genai
    from google.genai import errors as genai_errors
    HAS_GENAI_SDK = True
except ImportError:
    genai = None
    genai_errors = None
    HAS_GENAI_SDK = False

logger = logging.getLogger("agriai.gemini")

DEFAULT_MODEL = "gemini-4-hydrogen"
DEPRECATED_MODELS = ("gemini-2.5-", "gemini-2.0-", "gemini-1.5-")

SYSTEM_INSTRUCTION = (
    "You are AgriAI, an agricultural intelligence assistant inside AgriAI Pro. "
    "Use only the supplied verified dashboard context, crop database attributes, "
    "user-entered laboratory or field information, and explicitly identified external weather data. "
    "Never invent or fabricate sensor readings, soil measurements, weather observations, "
    "crop health measurements, hardware connectivity status, or automation execution history. "
    "If data is unavailable or missing, state that explicitly. Clearly separate measured facts "
    "from deterministic calculations and AI-generated recommendations. Never claim a pump, "
    "relay, or valve fired unless confirmed by controller transaction logs. "
    "Be concise, practical, and grounded in agronomy."
)

# Sliding-window rate limiter
_rate_lock = threading.Lock()
_rate_buckets = {}


def check_rate_limit(client_key="anonymous"):
    limit = int(os.environ.get("AI_RATE_LIMIT_PER_MIN", "30") or "30")
    if limit <= 0:
        return True, 0
    now = time.time()
    window_start = now - 60.0
    with _rate_lock:
        timestamps = _rate_buckets.get(client_key, [])
        timestamps = [t for t in timestamps if t >= window_start]
        if len(timestamps) >= limit:
            retry_after = max(1, int(60 - (now - timestamps[0])))
            _rate_buckets[client_key] = timestamps
            return False, retry_after
        timestamps.append(now)
        _rate_buckets[client_key] = timestamps
        return True, 0


def get_sanitized_gemini_config():
    """
    Safely retrieves and sanitizes Gemini API key and model name.
    Strips surrounding whitespace, quotes, and accidental variable prefixes.
    NEVER logs or exposes the key value.
    """
    raw_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if raw_key.startswith("GEMINI_API_KEY="):
        raw_key = raw_key.split("=", 1)[1].strip()
    clean_key = raw_key.strip('"').strip("'").strip()

    raw_model = os.environ.get("GEMINI_MODEL", "").strip()
    if raw_model.startswith("GEMINI_MODEL="):
        raw_model = raw_model.split("=", 1)[1].strip()
    clean_model = raw_model.strip('"').strip("'").strip() or DEFAULT_MODEL

    return clean_key, clean_model


def resolve_runtime_model(model_name):
    """Upgrade deprecated legacy model identifiers to gemini-4-hydrogen at runtime."""
    m = (model_name or DEFAULT_MODEL).strip()
    if any(m.startswith(prefix) for prefix in DEPRECATED_MODELS):
        logger.warning("[gemini] Upgrading deprecated model '%s' to '%s'", m, DEFAULT_MODEL)
        return DEFAULT_MODEL
    return m


def _convert_contents_to_interaction_input(contents):
    """
    Converts internal contents list ([{role, parts: [{text|inlineData}]}])
    into Interactions API input (str, List[ContentParam], or List[StepParam]).
    """
    if isinstance(contents, str):
        return contents
    if not isinstance(contents, list) or len(contents) == 0:
        return ""

    # Single turn (either text or multimodal) -> pass List[ContentParam] or str directly
    if len(contents) == 1:
        parts = contents[0].get("parts", []) if isinstance(contents[0], dict) else []
        content_items = []
        for p in parts:
            if not isinstance(p, dict):
                continue
            if "text" in p and p["text"] is not None:
                content_items.append({"type": "text", "text": str(p["text"])})
            elif "inlineData" in p and isinstance(p["inlineData"], dict):
                inline = p["inlineData"]
                content_items.append({
                    "type": "image",
                    "data": str(inline.get("data", "")),
                    "mime_type": str(inline.get("mimeType", "image/jpeg")),
                })
        if len(content_items) == 1 and content_items[0]["type"] == "text":
            return content_items[0]["text"]
        return content_items

    # Multi-turn history -> List[StepParam]
    steps = []
    for turn in contents:
        if not isinstance(turn, dict):
            continue
        role = turn.get("role", "user")
        step_type = "model_output" if role in ("model", "assistant") else "user_input"
        content_items = []
        for p in turn.get("parts", []):
            if not isinstance(p, dict):
                continue
            if "text" in p and p["text"] is not None:
                content_items.append({"type": "text", "text": str(p["text"])})
            elif "inlineData" in p and isinstance(p["inlineData"], dict):
                inline = p["inlineData"]
                content_items.append({
                    "type": "image",
                    "data": str(inline.get("data", "")),
                    "mime_type": str(inline.get("mimeType", "image/jpeg")),
                })
        if content_items:
            steps.append({"type": step_type, "content": content_items})

    return steps


def call_gemini(contents, system_prompt=None, rate_limit_key=None, max_output_tokens=900, temperature=0.35):
    """
    Executes a Gemini inference call via the official google-genai Interactions API.
    Returns {"reply": ..., "model": ..., "status": "ok"} or {"error": ..., "code": ..., "statusCode": ...}.
    """
    if rate_limit_key:
        allowed, retry_after = check_rate_limit(rate_limit_key)
        if not allowed:
            return {
                "error": f"AI request rate limit exceeded. Please retry in {retry_after} seconds.",
                "code": "RATE_LIMIT_EXCEEDED",
                "statusCode": 429,
                "retryAfter": retry_after,
            }

    clean_key, configured_model = get_sanitized_gemini_config()
    model = resolve_runtime_model(configured_model)

    if not clean_key or clean_key == "your_gemini_api_key_here":
        logger.warning("[call_gemini] GEMINI_API_KEY is not configured or is placeholder.")
        return {
            "error": "Gemini API key is not configured. Please set GEMINI_API_KEY in your environment.",
            "code": "API_KEY_NOT_CONFIGURED",
            "statusCode": 503,
        }

    if not HAS_GENAI_SDK:
        return {
            "error": "Official google-genai SDK is not installed on this server.",
            "code": "SDK_MISSING",
            "statusCode": 500,
        }

    interaction_input = _convert_contents_to_interaction_input(contents)
    if not interaction_input:
        return {
            "error": "Prompt input cannot be empty.",
            "code": "INVALID_REQUEST",
            "statusCode": 400,
        }

    try:
        client = genai.Client(api_key=clean_key)
        kwargs = {
            "model": model,
            "input": interaction_input,
            "generation_config": {
                "temperature": temperature,
                "max_output_tokens": max_output_tokens,
            },
            "store": False,
        }
        if system_prompt:
            kwargs["system_instruction"] = system_prompt

        interaction = client.interactions.create(**kwargs, timeout=40.0)
        reply_text = getattr(interaction, "output_text", None) or ""
        if reply_text.strip():
            return {
                "reply": reply_text,
                "model": model,
                "interactionId": getattr(interaction, "id", None),
                "status": "ok",
            }

        logger.warning("[call_gemini] Empty output_text returned by Gemini Interactions API for model '%s'", model)
        return {
            "error": "Empty response received from Gemini API.",
            "code": "EMPTY_RESPONSE",
            "statusCode": 502,
        }

    except Exception as e:
        # Handle typed google.genai.errors.APIError cleanly
        status_code = getattr(e, "status_code", None) or getattr(e, "code", None)
        err_name = type(e).__name__
        err_msg = str(e)

        if "timeout" in err_name.lower() or "timed out" in err_msg.lower():
            logger.error("[call_gemini] Timeout calling Gemini (%s)", err_name)
            return {
                "error": "Gemini API request timed out. Please try again.",
                "code": "TIMEOUT",
                "statusCode": 504,
            }

        if isinstance(status_code, int) and 400 <= status_code < 600:
            # Never expose raw API key in any error string
            safe_msg = err_msg.replace(clean_key, "[REDACTED]") if clean_key else err_msg
            logger.error("[call_gemini] Upstream Gemini API error HTTP %d for model '%s': %s", status_code, model, safe_msg[:220])
            return {
                "error": f"Gemini API error ({status_code}): {safe_msg[:240]}",
                "code": "UPSTREAM_API_ERROR",
                "statusCode": status_code,
            }

        # Check httpx / network errors
        if any(k in err_name.lower() for k in ("connect", "network", "transport", "http")):
            logger.error("[call_gemini] Network error contacting Gemini: %s", err_name)
            return {
                "error": f"Network error contacting Gemini API: {err_name}",
                "code": "NETWORK_ERROR",
                "statusCode": 502,
            }

        logger.error("[call_gemini] Unexpected exception: %s\n%s", err_name, traceback.format_exc())
        return {
            "error": "Internal server error while communicating with AI service.",
            "code": "INTERNAL_ERROR",
            "statusCode": 500,
        }
