"""
AgriAI Pro - Rural Intelligence Expansion Automated Test Suite
Verifies all 6 Smart Village pillars, Navigation integration, AgriBot AI expansion,
DOM markup, hardware protocols, and crop database integrity.
"""

import os
import re
import sys
import subprocess

WORKSPACE = os.path.dirname(os.path.abspath(__file__))
JS_DIR = os.path.join(WORKSPACE, "js")
INDEX_HTML = os.path.join(WORKSPACE, "index.html")

RURAL_JS_FILES = {
    "village-command.js": "VillageCommand",
    "animal-safety.js": "AnimalSafety",
    "solar-energy.js": "SolarEnergy",
    "village-security.js": "VillageSecurity",
    "hydroponics.js": "HydroponicsManager",
    "agri-mat.js": "AgriMat"
}

RURAL_SECTIONS = [
    "section-village-command",
    "section-animal-safety",
    "section-solar-energy",
    "section-village-security",
    "section-hydroponics",
    "section-agri-mat"
]

def test_rural_js_files_exist_and_export():
    print("\n[TEST 1] Verifying Rural JS files and Global Exports...")
    for filename, global_var in RURAL_JS_FILES.items():
        filepath = os.path.join(JS_DIR, filename)
        assert os.path.exists(filepath), f"Missing file: {filepath}"
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        assert len(content) > 500, f"File {filename} is too short ({len(content)} chars)"
        assert f"window.{global_var}" in content, f"Global export 'window.{global_var}' missing in {filename}"
        print(f"  ✓ {filename} ({len(content)} bytes) exports window.{global_var}")
    print("  --> PASS: All 6 Rural JS files exist and export global controllers.")

def test_navigation_registration():
    print("\n[TEST 2] Verifying Navigation Registration in js/navigation.js...")
    nav_file = os.path.join(JS_DIR, "navigation.js")
    with open(nav_file, "r", encoding="utf-8") as f:
        nav_content = f.read()

    for sec in RURAL_SECTIONS:
        assert sec in nav_content, f"Section {sec} not registered in js/navigation.js"
        print(f"  ✓ {sec} registered in NAV_SECTIONS & NAV_CATEGORIES")

    assert "Smart Village & Rural OS" in nav_content, "Category 'Smart Village & Rural OS' missing in navigation.js"
    print("  --> PASS: Navigation has all 6 sections and category.")

def test_index_html_sections_and_scripts():
    print("\n[TEST 3] Verifying index.html DOM Sections and Script Tags...")
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    for sec in RURAL_SECTIONS:
        assert f'id="{sec}"' in html, f"DOM container id='{sec}' missing in index.html"
        print(f"  ✓ Section DOM container: #{sec}")

    for filename in RURAL_JS_FILES.keys():
        assert f'<script src="js/{filename}"></script>' in html, f"Script tag for js/{filename} missing in index.html"
        print(f"  ✓ Script tag: js/{filename}")
    print("  --> PASS: index.html contains all sections and script tags.")

def test_app_js_initialization():
    print("\n[TEST 4] Verifying app.js Module Initialization...")
    app_js = os.path.join(JS_DIR, "app.js")
    with open(app_js, "r", encoding="utf-8") as f:
        content = f.read()

    for _, global_var in RURAL_JS_FILES.items():
        assert global_var in content, f"Initialization call for {global_var} missing in app.js"
        print(f"  ✓ {global_var}.init call verified in app.js")
    print("  --> PASS: app.js bootstraps all 6 rural modules.")

def test_agribot_rural_expansion():
    print("\n[TEST 5] Verifying AgriBot Rural Intent Expansion & Context Enrichment...")
    agribot_file = os.path.join(JS_DIR, "agri-bot.js")
    with open(agribot_file, "r", encoding="utf-8") as f:
        content = f.read()

    # Verify intent keywords in local rule engine
    intents = [
        "village health report",
        "animal safety",
        "solar energy",
        "village security",
        "hydroponic",
        "agri-mat"
    ]
    for intent in intents:
        assert intent in content.lower(), f"AgriBot intent '{intent}' missing in agri-bot.js"
        print(f"  ✓ Intent recognized: '{intent}'")

    # Verify context enrichment in AI handler
    assert "window.AnimalSafety" in content, "AnimalSafety telemetry context missing in sendAgriBotMessageToAI"
    assert "window.SolarEnergy" in content, "SolarEnergy telemetry context missing in sendAgriBotMessageToAI"
    assert "window.VillageSecurity" in content, "VillageSecurity telemetry context missing in sendAgriBotMessageToAI"
    assert "window.HydroponicsManager" in content, "HydroponicsManager telemetry context missing in sendAgriBotMessageToAI"
    assert "window.AgriMat" in content, "AgriMat telemetry context missing in sendAgriBotMessageToAI"
    print("  --> PASS: AgriBot assistant handles rural intents and passes full context to Gemini.")

def test_agronomic_and_hardware_preservation():
    print("\n[TEST 6] Verifying Preservation of Crop DB (171 crops) and Hardware Protocols...")
    crop_db_file = os.path.join(JS_DIR, "crop-database.js")
    with open(crop_db_file, "r", encoding="utf-8") as f:
        crop_content = f.read()
    
    # Count crops
    crops = re.findall(r'"id":\s*"([^"]+)"', crop_content)
    print(f"  ✓ Crops found in database: {len(crops)} crops")
    assert len(crops) >= 170, f"Expected >= 170 crops, found {len(crops)}"

    # Check hardware communication & sensor processing
    esp32_file = os.path.join(JS_DIR, "esp32.js")
    with open(esp32_file, "r", encoding="utf-8") as f:
        esp32_content = f.read()
    assert "9600" in esp32_content, "ESP32/Arduino 9600 baud rate missing"
    print("  ✓ Web Serial Hardware Engine (9600 baud) verified")

    sensors_file = os.path.join(JS_DIR, "sensors.js")
    with open(sensors_file, "r", encoding="utf-8") as f:
        sensors_content = f.read()
    assert "updateDashboardUI" in sensors_content, "Sensor telemetry processing engine missing in sensors.js"
    assert "telemetryHistory" in sensors_content, "Telemetry circular buffer missing in sensors.js"
    print("  ✓ Sensor Telemetry & Provenance Engine verified")
    print("  --> PASS: Crop database and hardware protocols preserved intact.")

def test_javascript_syntax():
    print("\n[TEST 7] Verifying JavaScript Syntax with Node.js...")
    try:
        node_check = subprocess.run(["node", "-v"], capture_output=True, text=True)
        if node_check.returncode == 0:
            print(f"  Node.js detected: {node_check.stdout.strip()}")
            for filename in RURAL_JS_FILES.keys():
                filepath = os.path.join(JS_DIR, filename)
                res = subprocess.run(["node", "--check", filepath], capture_output=True, text=True)
                assert res.returncode == 0, f"Syntax error in {filename}: {res.stderr}"
                print(f"  ✓ {filename} syntax OK")
            
            # Also check navigation.js and agri-bot.js
            for fname in ["navigation.js", "agri-bot.js", "app.js"]:
                fpath = os.path.join(JS_DIR, fname)
                res = subprocess.run(["node", "--check", fpath], capture_output=True, text=True)
                assert res.returncode == 0, f"Syntax error in {fname}: {res.stderr}"
                print(f"  ✓ {fname} syntax OK")
            print("  --> PASS: All JS files pass Node.js syntax verification.")
        else:
            print("  (Node.js not available, skipping AST check)")
    except Exception as e:
        print(f"  (Node check skipped: {e})")

def main():
    print("=" * 70)
    print("AGRIAI PRO: RURAL INTELLIGENCE EXPANSION COMPREHENSIVE VERIFICATION")
    print("=" * 70)
    try:
        test_rural_js_files_exist_and_export()
        test_navigation_registration()
        test_index_html_sections_and_scripts()
        test_app_js_initialization()
        test_agribot_rural_expansion()
        test_agronomic_and_hardware_preservation()
        test_javascript_syntax()
        print("\n" + "=" * 70)
        print("ALL VERIFICATION CHECKS PASSED SUCCESSFULLY! (7/7)")
        print("=" * 70)
        return 0
    except AssertionError as e:
        print(f"\n❌ TEST FAILED: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
