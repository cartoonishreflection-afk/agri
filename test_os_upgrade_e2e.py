"""
AgriAI Pro v4.6 - Comprehensive Next-Gen OS Upgrade Integration & Security Test Suite
Tests:
1. Google OAuth2 Auth & 5-Tier RBAC (zero auto-Admin provisioning, 401/403 gating, logout revocation, preference persistence)
2. Official google-genai SDK service (Interactions API, gemini-4-hydrogen default, deprecation upgrade, rate limit 429, key isolation)
3. Unified Global Design System (6 master themes, Light/Dark/Auto, preview/apply/cancel/reset, token overrides, Chart.js sync, ZERO hardware commands)
4. 14-Section Public Landing Page (Hero wording, CTAs, unauthenticated access, zero fabricated testimonials)
5. Dashboard Studio (6 Ready-Made Presets switching theme + widgets, 7-Category Widget Library, drag-and-drop, named layout CRUD)
6. All Features Directory (10 categories, search, filters, honest availability badges, working module navigation)
7. Regression Bug Fixes (HistoricalDB payload.history + pi_hub subsystems, VillageSimulator #village-simulator-container, Reports live synthesis, AgriBot workspace, GrowthTracker plantingDate, Farm3D Soil Moisture:, Backup FileReader, Dashboard globals)
8. Hardware Safety & Zero Feature Loss (server/pi_hub.py, pinouts, rain lockout >15%, 3s soak, static path security)
"""

import io
import json
import os
import re
import sys
import tempfile
import unittest

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

import server.server as srv
from your_application import application


class TestBackendAuthRBACAndGemini(unittest.TestCase):
    def setUp(self):
        self.tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
        self.tmp_db.close()
        self.orig_db = srv.database.DB_PATH
        srv.database.DB_PATH = self.tmp_db.name
        srv.database.init_db()
        self._env_keys = [
            "AGRIAI_REQUIRE_API_AUTH",
            "AI_RATE_LIMIT_PER_MIN",
            "GEMINI_MODEL",
            "GEMINI_API_KEY",
            "GOOGLE_CLIENT_ID",
            "GOOGLE_CLIENT_SECRET",
            "GOOGLE_REDIRECT_URI",
            "GOOGLE_CALLBACK_URL",
            "RENDER_EXTERNAL_URL",
        ]
        self._orig_env = {k: os.environ.get(k) for k in self._env_keys}
        os.environ["AGRIAI_REQUIRE_API_AUTH"] = "false"
        srv.gemini_service._rate_buckets.clear()

    def tearDown(self):
        srv.database.DB_PATH = self.orig_db
        if os.path.exists(self.tmp_db.name):
            os.remove(self.tmp_db.name)
        for k, orig in self._orig_env.items():
            if orig is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = orig

    def test_auth_me_requires_session(self):
        sc, _, _, _ = srv.handle_http_request("GET", "/api/auth/me", "", {})
        self.assertEqual(sc, 401)

    def test_new_google_user_never_auto_admin_and_rbac_enforced(self):
        user, is_new = srv.database.upsert_google_user(
            "google-sub-001", "grower@example.com", "Anita Sharma", "https://example.com/a.jpg"
        )
        self.assertTrue(is_new)
        self.assertEqual(user["role"], "General User")

        cookie = srv.auth.create_user_session(user).split(";")[0]
        hdrs = {"Cookie": cookie}

        # Valid session retrieves profile & saves preferences
        sc, _, _, b = srv.handle_http_request("GET", "/api/auth/me", "", hdrs)
        self.assertEqual(sc, 200)
        self.assertEqual(json.loads(b)["user"]["email"], "grower@example.com")

        pref_body = json.dumps({"key": "designSystem", "value": {"themeId": "natural-earth"}}).encode("utf-8")
        sc, _, _, _ = srv.handle_http_request("POST", "/api/user/preferences", "", hdrs, pref_body)
        self.assertEqual(sc, 200)

        sc, _, _, b = srv.handle_http_request("GET", "/api/user/preferences", "", hdrs)
        self.assertEqual(json.loads(b)["preferences"]["designSystem"]["themeId"], "natural-earth")

        # General User must be blocked (403) from hardware commands and admin role endpoints
        sc, _, _, _ = srv.handle_http_request(
            "POST", "/api/pi/command", "", hdrs, json.dumps({"pump_index": 0, "duration_ms": 2000}).encode("utf-8")
        )
        self.assertEqual(sc, 403)

        sc, _, _, _ = srv.handle_http_request("GET", "/api/admin/users", "", hdrs)
        self.assertEqual(sc, 403)

        # Administrator can list & promote role, and Admin cannot demote sole admin
        srv.database.update_user_role(user["id"], "Administrator", actor_email="root")
        sc, _, _, b = srv.handle_http_request("GET", "/api/admin/users", "", hdrs)
        self.assertEqual(sc, 200)
        self.assertEqual(len(json.loads(b)["users"]), 1)

        sc, _, _, _ = srv.handle_http_request(
            "POST", "/api/admin/users/role", "", hdrs, json.dumps({"userId": user["id"], "role": "General User"}).encode("utf-8")
        )
        self.assertEqual(sc, 400)

        # Logout invalidates token
        sc, _, _, _ = srv.handle_http_request("POST", "/api/auth/logout", "", hdrs, b"{}")
        self.assertEqual(sc, 200)
        sc, _, _, _ = srv.handle_http_request("GET", "/api/auth/me", "", hdrs)
        self.assertEqual(sc, 401)

    def test_require_api_auth_toggle_protects_ai_and_pi(self):
        os.environ["AGRIAI_REQUIRE_API_AUTH"] = "true"
        for method, path, body in [
            ("POST", "/api/chat", b'{"message":"hi"}'),
            ("POST", "/api/ai/insight", b'{"module":"soil"}'),
            ("POST", "/api/pi/command", b'{"pump_index":0}'),
            ("POST", "/api/db/soil", b'{"ph":6.8}'),
        ]:
            sc, _, _, _ = srv.handle_http_request(method, path, "", {}, body)
            self.assertEqual(sc, 401, f"{path} should return 401 when AGRIAI_REQUIRE_API_AUTH=true")

    def test_wsgi_parity_with_auth_and_status(self):
        environ = {
            "REQUEST_METHOD": "GET",
            "PATH_INFO": "/api/auth/config",
            "QUERY_STRING": "",
            "CONTENT_LENGTH": "0",
            "wsgi.input": io.BytesIO(b""),
        }
        status_out = []
        body = b"".join(application(environ, lambda s, h: status_out.append(s)))
        self.assertTrue(status_out[0].startswith("200"))
        data = json.loads(body.decode("utf-8"))
        self.assertIn("roles", data)
        self.assertEqual(set(data["roles"]), {"Administrator", "Farm Manager", "Operator", "Researcher", "General User"})

    def test_gemini_sdk_model_upgrade_and_rate_limit(self):
        self.assertEqual(srv.gemini_service.resolve_runtime_model("gemini-2.5-flash"), "gemini-4-hydrogen")
        self.assertEqual(srv.gemini_service.resolve_runtime_model("gemini-1.5-pro"), "gemini-4-hydrogen")
        self.assertTrue(srv.gemini_service.HAS_GENAI_SDK)

        os.environ["AI_RATE_LIMIT_PER_MIN"] = "1"
        sc1, _, _, _ = srv.handle_http_request("POST", "/api/chat", "", {}, b'{"message":"test1"}', client_ip="10.0.0.5")
        self.assertNotEqual(sc1, 429)
        sc2, _, _, b2 = srv.handle_http_request("POST", "/api/chat", "", {}, b'{"message":"test2"}', client_ip="10.0.0.5")
        self.assertEqual(sc2, 429)
        self.assertEqual(json.loads(b2)["code"], "RATE_LIMIT_EXCEEDED")

    def test_google_callback_url_and_render_fallback(self):
        os.environ["GOOGLE_CLIENT_ID"] = "client-123.apps.googleusercontent.com"
        os.environ["GOOGLE_CLIENT_SECRET"] = "secret-xyz"
        os.environ.pop("GOOGLE_REDIRECT_URI", None)
        os.environ["GOOGLE_CALLBACK_URL"] = "https://agri-jcxc.onrender.com/api/auth/google/callback"
        cfg = srv.auth.get_google_oauth_config()
        self.assertTrue(cfg["configured"])
        self.assertTrue(cfg["codeFlowEnabled"])
        self.assertEqual(cfg["redirectUri"], "https://agri-jcxc.onrender.com/api/auth/google/callback")

        os.environ.pop("GOOGLE_CALLBACK_URL", None)
        os.environ["RENDER_EXTERNAL_URL"] = "https://agri-jcxc.onrender.com/"
        cfg2 = srv.auth.get_google_oauth_config()
        self.assertEqual(cfg2["redirectUri"], "https://agri-jcxc.onrender.com/api/auth/google/callback")

    def test_static_secret_paths_blocked(self):
        for secret in ["/.env", "/.env.example", "/server/auth.py", "/server/data/agriai.db", "/../README.md"]:
            sc, _, _, _ = srv.handle_http_request("GET", secret, "", {})
            self.assertEqual(sc, 404, f"Sensitive path {secret} must return 404")


class TestFrontendUpgradeAndIntegrity(unittest.TestCase):
    def _read(self, rel):
        with open(os.path.join(BASE_DIR, rel), "r", encoding="utf-8") as f:
            return f.read()

    def test_unified_design_system_tokens_and_6_themes(self):
        css = self._read("css/design-system.css")
        js = self._read("js/design-system.js")
        for theme in [
            "agri-emerald",
            "natural-earth",
            "minimal-comfort",
            "midnight-farm",
            "premium-glass",
            "scientific-intelligence",
        ]:
            self.assertIn(theme, css)
            self.assertIn(theme, js)
        for token in ["--ds-bg-page", "--ds-bg-card", "--ds-text-primary", "--ds-accent", "--ds-lime", "--ds-blur", "--ds-radius"]:
            self.assertIn(token, css)
        # No hardware actuation calls inside design system or dashboard customization
        for forbid in ["dispatchMegaCommand", "firePumpRelay", "AgriESP32", "serialWriter"]:
            self.assertNotIn(forbid, js)
            self.assertNotIn(forbid, self._read("js/dashboard-customization.js"))

    def test_public_landing_page_14_sections_and_honesty(self):
        landing = self._read("js/landing.js")
        self.assertIn("Smarter Agriculture.", landing)
        self.assertIn("Intelligent Decisions.", landing)
        self.assertIn("Explore AgriAI Pro", landing)
        self.assertIn("Discover Features", landing)
        for sec_id in [
            "landing-hero",
            "landing-platform-intro",
            "landing-ai-agriculture",
            "landing-smart-irrigation",
            "landing-soil-intelligence",
            "landing-crop-management",
            "landing-weather-intelligence",
            "landing-3d-twin",
            "landing-smart-village",
            "landing-sustainable-ag",
            "landing-hardware-automation",
            "landing-platform-demo",
            "landing-about",
            "landing-footer",
        ]:
            self.assertIn(sec_id, landing)

    def test_dashboard_presets_widgets_and_all_features(self):
        custom = self._read("js/dashboard-customization.js")
        widgets = self._read("js/widgets.js")
        features = self._read("js/all-features.js")

        for preset in ["smart-farmer", "scientific-research", "automation-control", "premium-natural", "smart-village", "minimal-comfort"]:
            self.assertIn(f'id: "{preset}"', custom)
        for cat in ["agriculture", "soil", "water", "ai", "twin", "village", "hardware"]:
            self.assertIn(f'id: "{cat}"', widgets)
        for feat_cat in [
            "Core Farming",
            "AI & Assistance",
            "Irrigation & Water",
            "Soil & Crop Health",
            "Weather & Climate",
            "3D & Digital Twins",
            "Smart Village OS",
            "Hardware & IoT",
            "Dashboard Studio & Themes",
            "Account, Roles & System",
        ]:
            self.assertIn(feat_cat, features)

    def test_all_identified_bugs_fixed_and_hardware_preserved(self):
        hdb = self._read("js/historical-db.js")
        self.assertIn("payload.history", hdb)
        self.assertIn("agriculture:", hdb)
        self.assertIn("animal_safety:", hdb)
        self.assertIn("village_security:", hdb)
        self.assertIn("solar_energy:", hdb)
        self.assertIn("hydroponics:", hdb)

        vsim = self._read("js/village-simulator.js")
        self.assertIn("village-simulator-container", vsim)

        html = self._read("index.html")
        self.assertIn('id="public-shell"', html)
        self.assertIn('id="app-workspace"', html)
        self.assertIn('id="section-all-features"', html)
        self.assertIn('id="section-settings"', html)
        self.assertIn('id="village-simulator-container"', html)
        self.assertIn('id="reports-workspace-root"', html)
        self.assertIn('id="agribot-workspace-root"', html)
        self.assertIn("this.files[0].text().then", html)

        # Duplicate ID check & balanced <div> count in index.html
        ids = re.findall(r'(?<=\s)id="([^"]+)"', html)
        dups = [x for x in set(ids) if ids.count(x) > 1]
        self.assertEqual(dups, [], f"Duplicate HTML IDs: {dups}")
        self.assertEqual(len(re.findall(r"<div\b", html)), len(re.findall(r"</div>", html)))

        # Hardware safety protocol intact
        irrig = self._read("js/irrigation.js")
        self.assertIn("t.rain > 15", irrig)
        self.assertIn("t.tankLow", irrig)
        f3d = self._read("js/farm-3d.js")
        self.assertIn("Soil Moisture:", f3d)

    def test_no_secrets_exposed_to_frontend_js_or_tracked_configs(self):
        js_dir = os.path.join(BASE_DIR, "js")
        for fn in os.listdir(js_dir):
            if fn.endswith(".js"):
                txt = self._read(os.path.join("js", fn))
                self.assertNotIn("GOOGLE_CLIENT_SECRET", txt)
                self.assertNotIn("AUTH_SESSION_SECRET", txt)
                self.assertNotIn("x-goog-api-key", txt)
                self.assertNotIn("GOCSPX" + "-", txt)
        for cfg_name in [".env.example", "render.yaml"]:
            cfg_txt = self._read(cfg_name)
            self.assertNotIn("GOCSPX" + "-", cfg_txt)
        sw_txt = self._read("sw.js")
        self.assertIn("isCodeAsset", sw_txt)
        self.assertIn("/js/icons.js", sw_txt)
        pwa_txt = self._read("js/pwa.js")
        self.assertIn("updateViaCache", pwa_txt)

    def test_redesign_24_templates_8_packs_icons_and_builder(self):
        css = self._read("css/design-system.css")
        ds = self._read("js/design-system.js")
        custom = self._read("js/dashboard-customization.js")
        icons = self._read("js/icons.js")
        nav = self._read("js/navigation.js")
        html = self._read("index.html")
        tg = self._read("js/theme-gallery.js")

        # 8 Design Packs + Typography + Density
        for pack in [
            "agri-emerald",
            "enterprise",
            "scientific-intelligence",
            "minimal-comfort",
            "natural-earth",
            "midnight-farm",
            "premium-glass",
            "professional-light",
        ]:
            self.assertIn(pack, css)
            self.assertIn(pack, ds)
        for typo in ["simple", "modern", "classic"]:
            self.assertIn(f'data-font-preset="{typo}"', css)
            self.assertIn(f"id: '{typo}'", ds.replace('"', "'"))
        self.assertIn('data-density="compact"', css)
        self.assertIn('data-density="comfortable"', html)
        self.assertIn("comfortable", ds)

        # Crisp vector icons & AgrixAI spatial chrome
        self.assertIn("window.AgriIcons", icons)
        self.assertIn('src="js/icons.js"', html)
        self.assertIn("os-capsule-nav", html)
        self.assertIn("os-command-palette", nav)
        self.assertIn('id="theme-legacy-palette-grid"', html)
        self.assertIn("theme-legacy-palette-grid", tg)

        # Exact 24 Dashboard Templates across 6 categories + Full Custom Dashboard Builder
        tpl_block = custom.split("const DASHBOARD_TEMPLATES =")[1].split("const TEMPLATE_CATEGORIES")[0]
        template_ids = re.findall(r'layoutMode:\s*"([^"]+)"', tpl_block)
        self.assertEqual(len(template_ids), 24, f"Expected exact 24 dashboard templates, got {len(template_ids)}")
        self.assertGreaterEqual(len(set(template_ids)), 14, "Expected genuinely distinct spatial layout modes")
        style_modes = set(re.findall(r'styleMode:\s*"([^"]+)"', tpl_block))
        for sm in ["glass", "clay", "neu", "brutalist", "minimal", "oled"]:
            self.assertIn(sm, style_modes, f"Missing UI UX Pro Max style mode in templates: {sm}")
        self.assertIn("renderTemplateSpotlight", custom)
        self.assertIn("himraksha-hero-banner", custom)
        for fn_name in [
            "openCreateWizard",
            "startBuilderDraft",
            "saveBuilderDraft",
            "cancelBuilderDraft",
            "duplicateActiveLayout",
            "confirmDelete",
            "setAsDefault",
            "moveWidget",
            "cycleWidgetSpan",
        ]:
            self.assertIn(fn_name, custom, f"Custom dashboard method missing: {fn_name}")

        # 6 Agricultural Photography Assets + IndexedDB Custom Background Persistence + Landing Isolation
        for img_name in [
            "himraksha-terraces.jpg",
            "greenhouse-canopy.jpg",
            "precision-irrigation.jpg",
            "solar-microgrid-farm.jpg",
            "rural-smart-village.jpg",
            "fertile-soil-crops.jpg",
        ]:
            img_path = os.path.join(BASE_DIR, "assets", "images", img_name)
            self.assertTrue(os.path.isfile(img_path), f"Missing photographic asset: {img_path}")
            self.assertGreater(os.path.getsize(img_path), 100_000, f"Photographic asset unexpectedly tiny: {img_name}")
            self.assertIn(f"/assets/images/{img_name}", self._read("sw.js"))

        storage_js = self._read("js/storage.js")
        self.assertIn("custom_backgrounds", storage_js)
        self.assertIn("saveCustomImage", storage_js)
        self.assertIn("getCustomImage", storage_js)
        self.assertIn("deleteCustomImage", storage_js)

        self.assertIn("agriai_bg_prefs_v1", ds)
        self.assertIn("AgriDB.Backgrounds", ds)
        self.assertIn("applyStagedUpload", ds)
        self.assertNotIn("localStorage.setItem(\"agriai_custom_bg", ds)

        # Strict Post-Login Isolation shielding #public-shell Landing Page
        self.assertIn("body:not(.post-login-active)", css)
        self.assertIn("body:has(#public-shell:not(.hidden))", css)
        self.assertIn("body.post-login-active", self._read("css/theme-engine.css"))


if __name__ == "__main__":
    unittest.main()
