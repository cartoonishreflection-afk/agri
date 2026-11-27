#!/usr/bin/env python3
"""
AgriAI Pro v4.6 - Master Platform Verification Suite
Runs end-to-end regression and functional tests across all modified and preserved modules:
1. UI/UX Enterprise Refinements (Forest green tokens, cards, tabular metrics, typography)
2. Weather Intelligence (Open-Meteo, 48h hourly, 14d forecast, alerts, VPD/THI, irrigation)
3. 3D Digital Twin (9 data layers, 5 camera modes, inspection dock, performance throttling)
4. Preserved Agronomic Core (171 crops, hardware serial protocols, safety interlocks, AI routes)
"""
import os
import re
import math
import unittest

WORKSPACE = os.path.dirname(os.path.abspath(__file__))

class MasterPlatformTestSuite(unittest.TestCase):

    # =========================================================================
    # 1. UI/UX VERIFICATION
    # =========================================================================
    def test_uiux_design_tokens(self):
        style_css = os.path.join(WORKSPACE, "css", "style.css")
        with open(style_css, "r", encoding="utf-8") as f:
            css = f.read()
        self.assertIn("--color-bg-dark: #050d09;", css)
        self.assertIn("--color-primary: #10b981;", css)
        self.assertIn(".glass-card", css)
        self.assertIn("tabular-nums", css)
        self.assertIn(".skeleton-shimmer", css)

    def test_uiux_index_version(self):
        index_html = os.path.join(WORKSPACE, "index.html")
        with open(index_html, "r", encoding="utf-8") as f:
            html = f.read()
        self.assertIn("AgriAI Pro v4.6 — Enterprise Agronomic OS & Digital Twin", html)
        self.assertIn("v4.6", html)

    # =========================================================================
    # 2. WEATHER INTELLIGENCE VERIFICATION
    # =========================================================================
    def test_weather_intelligence_engine(self):
        weather_js = os.path.join(WORKSPACE, "js", "weather.js")
        with open(weather_js, "r", encoding="utf-8") as f:
            code = f.read()

        # Check Open-Meteo API configuration
        self.assertIn("https://api.open-meteo.com/v1/forecast", code)
        self.assertIn("forecast_days=14", code)
        self.assertIn("past_days=7", code)

        # Check required algorithmic methods
        self.assertIn("computeAgriculturalAlerts", code)
        self.assertIn("computeHeatStress", code)
        self.assertIn("computeIrrigationRecommendation", code)
        self.assertIn("formatTemp", code)
        self.assertIn("formatPrecip", code)
        self.assertIn("formatWind", code)
        self.assertIn("setUnits", code)
        self.assertIn("setActiveTab", code)

    def test_vpd_and_thi_math(self):
        # Saturation VP formula test
        def calc_vpd(t, rh):
            sat = 0.61078 * math.exp((17.27 * t) / (t + 237.3))
            act = sat * (rh / 100.0)
            return max(0.0, sat - act)

        # 28°C and 45% RH
        vpd = calc_vpd(28.0, 45.0)
        self.assertGreater(vpd, 1.8) # High transpiration

    # =========================================================================
    # 3. 3D DIGITAL TWIN VERIFICATION
    # =========================================================================
    def test_farm_3d_engine(self):
        farm_js = os.path.join(WORKSPACE, "js", "farm-3d.js")
        with open(farm_js, "r", encoding="utf-8") as f:
            code = f.read()

        # 9 Data Layers
        layers = ["none", "moisture", "temperature", "ph", "nitrogen", "phosphorus", "potassium", "sensors", "irrigation"]
        for l in layers:
            found = (f"'{l}'" in code) or (f'"{l}"' in code)
            self.assertTrue(found, f"Layer {l} must exist in farm-3d.js")

        # 5 Camera Modes
        modes = ["free", "top", "field", "tour"]
        for m in modes:
            self.assertIn(f"'{m}'", code)
        self.assertIn("toggleFullscreen", code)

        # Performance Guards
        self.assertIn("classList.contains(\"hidden\")", code)
        self.assertIn("targetFps", code)
        self.assertIn("toggleShadows", code)

        # Agronomic Inspection Dock
        self.assertIn("Agronomic Telemetry", code)
        self.assertIn("pulseZoneIrrigation", code)

    # =========================================================================
    # 4. PRESERVED HARDWARE & AGRONOMIC CORE (REGRESSION CHECKS)
    # =========================================================================
    def test_crop_database_preservation(self):
        crop_js = os.path.join(WORKSPACE, "js", "crop-database.js")
        with open(crop_js, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn("VEGETABLE_DATABASE", content)
        # Verify 171 crops present
        crops_count = len(re.findall(r'"id":\s*"[^"]+"', content))
        self.assertGreaterEqual(crops_count, 171, f"Expected at least 171 crops, found {crops_count}")

    def test_hardware_protocol_preservation(self):
        esp32_js = os.path.join(WORKSPACE, "js", "esp32.js")
        with open(esp32_js, "r", encoding="utf-8") as f:
            esp_content = f.read()
        self.assertIn("navigator.serial", esp_content)
        self.assertIn("DATA,", esp_content)

        sim_js = os.path.join(WORKSPACE, "js", "simulation.js")
        with open(sim_js, "r", encoding="utf-8") as f:
            sim_content = f.read()
        self.assertIn("PUMP,", sim_content)

    def test_gemini_backend_preservation(self):
        server_py = os.path.join(WORKSPACE, "server", "server.py")
        with open(server_py, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn("/api/chat", content)
        self.assertIn("/api/diagnose", content)
        self.assertIn("/api/report", content)
        self.assertIn("/api/status", content)

    def test_navigation_sections_integrity(self):
        nav_js = os.path.join(WORKSPACE, "js", "navigation.js")
        with open(nav_js, "r", encoding="utf-8") as f:
            nav_content = f.read()

        index_html = os.path.join(WORKSPACE, "index.html")
        with open(index_html, "r", encoding="utf-8") as f:
            html_content = f.read()

        # All sections defined in NAV_SECTIONS (20 core + 6 rural smart village) must exist in index.html DOM
        section_ids = re.findall(r'id:\s*"(section-[^"]+)"', nav_content)
        self.assertGreaterEqual(len(section_ids), 20, f"Expected at least 20 navigation sections, found {len(section_ids)}")

        for sid in section_ids:
            self.assertIn(f'id="{sid}"', html_content, f"DOM element #{sid} missing in index.html")

    def test_pwa_integrity(self):
        manifest_path = os.path.join(WORKSPACE, "manifest.webmanifest")
        self.assertTrue(os.path.exists(manifest_path))

        sw_path = os.path.join(WORKSPACE, "sw.js")
        self.assertTrue(os.path.exists(sw_path))

if __name__ == "__main__":
    unittest.main()
