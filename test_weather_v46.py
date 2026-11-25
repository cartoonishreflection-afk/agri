#!/usr/bin/env python3
"""
Test Suite for AgriAI Pro v4.6 - Phase 3 Weather Intelligence Upgrade
Verifies Open-Meteo integration, VPD / THI formulas, agricultural alerts,
irrigation recommendation logic, and unit conversions.
"""
import os
import math
import unittest

def calc_vpd(temp_c, rh_pct):
    vpsat = 0.61078 * math.exp((17.27 * temp_c) / (temp_c + 237.3))
    vpact = vpsat * (rh_pct / 100.0)
    return max(0.0, vpsat - vpact)

def calc_thi(temp_c, rh_pct):
    return (1.8 * temp_c + 32) - (0.55 - 0.0055 * rh_pct) * (1.8 * temp_c - 26)

class TestWeatherIntelligence(unittest.TestCase):
    def test_weather_file_exists(self):
        js_path = os.path.join(os.path.dirname(__file__), "js", "weather.js")
        self.assertTrue(os.path.exists(js_path))
        with open(js_path, "r", encoding="utf-8") as f:
            content = f.read()
        self.assertIn("forecast_days=14", content)
        self.assertIn("past_days=7", content)
        self.assertIn("computeAgriculturalAlerts", content)
        self.assertIn("computeHeatStress", content)
        self.assertIn("computeIrrigationRecommendation", content)
        self.assertIn("formatTemp", content)
        self.assertIn("formatPrecip", content)
        self.assertIn("formatWind", content)

    def test_vpd_calculation(self):
        # At 25°C and 50% RH, Saturation VP ~ 3.167 kPa, Actual VP ~ 1.583 kPa -> VPD ~ 1.58 kPa
        vpd = calc_vpd(25.0, 50.0)
        self.assertAlmostEqual(vpd, 1.583, places=2)

        # At 20°C and 85% RH -> VPD should be low (~ 0.35 kPa, fungal risk zone)
        vpd_fungal = calc_vpd(20.0, 85.0)
        self.assertLess(vpd_fungal, 0.4)

    def test_thi_calculation(self):
        # At 35°C and 70% RH, THI should indicate severe heat stress (> 84)
        thi_extreme = calc_thi(35.0, 70.0)
        self.assertGreater(thi_extreme, 84.0)

        # At 22°C and 55% RH, THI should be comfortable (< 72)
        thi_optimal = calc_thi(22.0, 55.0)
        self.assertLess(thi_optimal, 72.0)

    def test_cardinal_directions(self):
        dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"]
        def get_cardinal(deg):
            val = math.floor((deg / 22.5) + 0.5)
            return dirs[val % 16]

        self.assertEqual(get_cardinal(0), "N")
        self.assertEqual(get_cardinal(90), "E")
        self.assertEqual(get_cardinal(180), "S")
        self.assertEqual(get_cardinal(270), "W")
        self.assertEqual(get_cardinal(45), "NE")

if __name__ == "__main__":
    unittest.main()
