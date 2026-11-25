#!/usr/bin/env python3
"""
Test Suite for AgriAI Pro v4.6 - Phase 2 UI/UX Enterprise Refinement
"""
import os
import re
import unittest

WORKSPACE = os.path.dirname(os.path.abspath(__file__))

class TestUIUXv46(unittest.TestCase):
    def test_index_version_badge_v46(self):
        index_path = os.path.join(WORKSPACE, "index.html")
        with open(index_path, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn("v4.6", content, "index.html must display v4.6 badge")
        self.assertIn("AgriAI Pro v4.6 — Enterprise Agronomic OS & Digital Twin", content)

    def test_css_style_tokens(self):
        css_path = os.path.join(WORKSPACE, "css", "style.css")
        with open(css_path, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn("--color-bg-dark: #050d09;", content)
        self.assertIn("--color-primary: #10b981;", content)
        self.assertIn(".glass-card", content)
        self.assertIn("tabular-nums", content)
        self.assertIn(".skeleton-shimmer", content)

    def test_css_components(self):
        css_path = os.path.join(WORKSPACE, "css", "components.css")
        with open(css_path, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn(".modal-card", content)
        self.assertIn(".status-pill-optimal", content)
        self.assertIn(".telemetry-card", content)
        self.assertIn(".btn-primary-agri", content)

    def test_css_dashboard(self):
        css_path = os.path.join(WORKSPACE, "css", "dashboard.css")
        with open(css_path, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn(".sensor-card", content)
        self.assertIn(".relay-indicator", content)
        self.assertIn(".weather-quick-card", content)

    def test_css_3d_farm(self):
        css_path = os.path.join(WORKSPACE, "css", "3d-farm.css")
        with open(css_path, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn(".data-layer-pill", content)
        self.assertIn(".is-fullscreen", content)

if __name__ == "__main__":
    unittest.main()
