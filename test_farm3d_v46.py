#!/usr/bin/env python3
"""
Test Suite for AgriAI Pro v4.6 - Phase 4 3D Digital Twin Upgrade
Verifies 9 data layers, 5 camera modes, inspection dock, performance guards,
and catalog integrity in js/farm-3d.js and index.html.
"""
import os
import unittest

WORKSPACE = os.path.dirname(os.path.abspath(__file__))

class TestFarmStudio3Dv46(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        js_path = os.path.join(WORKSPACE, "js", "farm-3d.js")
        with open(js_path, "r", encoding="utf-8") as f:
            cls.js_content = f.read()

        html_path = os.path.join(WORKSPACE, "index.html")
        with open(html_path, "r", encoding="utf-8") as f:
            cls.html_content = f.read()

    def test_nine_data_layers(self):
        expected_layers = ["none", "moisture", "temperature", "ph", "nitrogen", "phosphorus", "potassium", "sensors", "irrigation"]
        for layer in expected_layers:
            found = (f"'{layer}'" in self.js_content) or (f'"{layer}"' in self.js_content)
            self.assertTrue(found, f"Data layer '{layer}' missing in js/farm-3d.js")

    def test_five_camera_modes(self):
        expected_modes = ["free", "top", "field", "tour"]
        for mode in expected_modes:
            self.assertIn(f"'{mode}'", self.js_content, f"Camera mode '{mode}' missing in js/farm-3d.js")
        self.assertIn("toggleFullscreen", self.js_content)
        self.assertIn("is-fullscreen", self.js_content)

    def test_performance_guards(self):
        # 1. Visibility check in animate()
        self.assertIn("classList.contains(\"hidden\")", self.js_content, "Visibility throttle check missing in animate()")
        # 2. Frame limiter delta check
        self.assertIn("targetFps", self.js_content, "targetFps property missing")
        self.assertIn("lastFrameTime", self.js_content, "lastFrameTime property missing")
        # 3. Shadows toggle method
        self.assertIn("toggleShadows", self.js_content, "toggleShadows method missing")

    def test_telemetry_inspection_dock(self):
        self.assertIn("Agronomic Telemetry", self.js_content)
        self.assertIn("Soil Moisture:", self.js_content)
        self.assertIn("pulseZoneIrrigation", self.js_content)
        self.assertIn("REAL SENSOR", self.js_content)

    def test_catalog_integrity(self):
        # Verify 21 catalog items
        items = [
            "soil_voxel", "grass_voxel", "furrow_bed", "raised_bed", "water_canal", "pathway", "fence",
            "wheat_plot", "corn_row", "tomato_trellis", "rice_paddy", "potato_mound", "fruit_tree", "shrub",
            "water_tank", "pump_station", "drip_pipe", "solenoid_valve", "sprinkler",
            "polyhouse", "tool_shed", "shade_net", "iot_pole", "soil_probe", "anemometer"
        ]
        for item in items:
            self.assertIn(f"{item}:", self.js_content, f"Catalog item '{item}' missing in js/farm-3d.js")

    def test_index_html_camera_buttons(self):
        self.assertIn("FarmStudio.setCameraMode('free')", self.html_content)
        self.assertIn("FarmStudio.setCameraMode('top')", self.html_content)
        self.assertIn("FarmStudio.setCameraMode('field')", self.html_content)
        self.assertIn("FarmStudio.setCameraMode('tour')", self.html_content)
        self.assertIn("FarmStudio.toggleFullscreen()", self.html_content)

if __name__ == "__main__":
    unittest.main()
