# AgriAI Pro v4.6 — Product Specification & Architecture

## Overview
**AgriAI Pro** is an Autonomous Agronomic Operating System & Digital Twin combining physical Raspberry Pi 4 and Arduino sensor/actuator gateways, deterministic irrigation and soil-maintenance safety interlocks, agricultural meteorology (Open-Meteo VPD/THI), interactive Three.js 3D spatial field twins, Google OAuth2 authentication with server-side RBAC, and grounded Google Gemini AI assistance.

## Non-Negotiable Architecture Principles
1. **Unified Global Design System (`css/design-system.css`, `js/design-system.js`)**:
   - Six coherent themes (*Agri Emerald*, *Natural Earth*, *Minimal Comfort*, *Midnight Farm OS*, *Premium Glass*, *Scientific Intelligence*) plus 19 gallery templates synchronized across every public and authenticated view.
   - Light, Dark, and Auto color modes, glassmorphism toggle, density scaling, background gallery, custom image uploads, live preview, and per-account preference persistence (`/api/user/preferences`).
2. **Absolute Hardware Safety (`server/pi_hub.py`, `js/irrigation.js`, `js/esp32.js`)**:
   - UI theme switches, layout edits, widget ordering, and presets are strictly presentation-only and never emit hardware actuation commands.
   - Preserved Arduino Mega pin mappings (`D2` float switch lockout, `D4–D8` relays, `A0–A2` sensors), `>15%` precipitation lockout, 3-second soak cycles, and 3-phase confirmation transactions (`COMMAND_DISPATCHED` -> `COMMAND_ACKNOWLEDGED` -> `ACTION_CONFIRMED`).
3. **Zero Feature Loss & Honest Provenance**:
   - Preserves all 27 baseline operational sections plus adds `#section-all-features`, `#section-settings`, unauthenticated `#public-shell` (Landing, About, Features, Google Sign In / Sign Up), modular draggable `#section-dashboard`, grounded `#section-agribot` workspace, and live `#section-reports` generator.
   - Telemetry clearly differentiates `LIVE SENSOR`, `USER ENTERED`, `SIMULATED`, `EXTERNAL API`, and `AI-GENERATED` commentary.

## Authentication & Role Governance (`server/auth.py`, `js/auth.js`)
- Supports Google Identity Services (`POST /api/auth/google`) and Google OAuth 2.0 Authorization Code flow (`/api/auth/google/login` -> `/api/auth/google/callback`) backed by HMAC-SHA256 `HttpOnly` session cookies in SQLite.
- New Google accounts always start with the `General User` role (`Administrator` access is never auto-granted).
- Five RBAC tiers: `Administrator`, `Farm Manager`, `Operator`, `Researcher`, `General User`.

## AI Layer (`server/gemini_service.py`)
- Uses the official supported `google-genai` Python SDK via Interactions API (`DEFAULT_MODEL = "gemini-4-hydrogen"`, configurable via `GEMINI_MODEL`).
- Strictly reads `GEMINI_API_KEY` from server environment variables; includes per-client sliding-window rate limiting (`AI_RATE_LIMIT_PER_MIN`) and anti-hallucination system prompts.
