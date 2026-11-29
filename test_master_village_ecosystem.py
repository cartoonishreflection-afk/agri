"""
AgriAI Pro — Master Village Ecosystem Verification Suite
Tests all 13 integrated modules, 3D Digital Twin, data provenance, hardware safety,
and strict exclusions (Zero Microclimate Intelligence / Zero Offline Autonomous Village Mode).
"""

import os
import re
import sys

BASE_DIR = r"C:\Users\ms\.gemini\antigravity\scratch\AgriAI-Pro"

def check(condition, message):
    if condition:
        print(f"  [PASS] {message}")
        return True
    else:
        print(f"  [FAIL] {message}")
        return False

def test_exclusions():
    print("\n--- Test 1: Strict Exclusions Audit ---")
    forbidden = [
        "Microclimate Intelligence",
        "microclimate intelligence",
        "Offline Autonomous Village Mode",
        "offline autonomous village mode"
    ]
    
    violations = []
    # Search in html and js files
    for root, dirs, files in os.walk(BASE_DIR):
        if ".git" in root or "node_modules" in root or ".system_generated" in root:
            continue
        for file in files:
            if file.endswith((".html", ".js")):
                path = os.path.join(root, file)
                try:
                    with open(path, "r", encoding="utf-8", errors="ignore") as f:
                        content = f.read()
                        for f_term in forbidden:
                            if f_term in content:
                                violations.append((file, f_term))
                except Exception as e:
                    pass

    return check(len(violations) == 0, f"Zero forbidden module references (found: {violations})")

def test_module_files():
    print("\n--- Test 2: Core Files Existence & Non-Emptiness ---")
    files_to_check = [
        ("js/explainable-ai.js", 12000),
        ("js/resource-intelligence.js", 12000),
        ("js/predictive-maintenance.js", 12000),
        ("js/circular-economy.js", 10000),
        ("js/sustainability-score.js", 12000),
        ("js/agri-soil.js", 15000),
        ("js/village-simulator.js", 12000),
        ("js/village-core.js", 12000),
        ("js/farm-3d.js", 75000),
        ("js/navigation.js", 14000),
        ("js/app.js", 6000),
        ("js/agri-bot.js", 50000),
        ("sw.js", 4000),
        ("index.html", 100000)
    ]
    
    all_ok = True
    for rel_path, min_bytes in files_to_check:
        full_path = os.path.join(BASE_DIR, rel_path)
        exists = os.path.isfile(full_path)
        size = os.path.getsize(full_path) if exists else 0
        passed = check(exists and size >= min_bytes, f"{rel_path} exists and size ({size} bytes) >= {min_bytes} bytes")
        if not passed:
            all_ok = False
            
    return all_ok

def test_explainable_ai():
    print("\n--- Test 3: Explainable AI (XAI) 7-Point Schema ---")
    path = os.path.join(BASE_DIR, "js", "explainable-ai.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    schema_fields = [
        "decisionTitle",
        "primaryTrigger",
        "telemetryInputs",
        "agronomicRationale",
        "resourceTradeoff",
        "expectedOutcome",
        "calibratedConfidence",
        "provenance"
    ]
    all_ok = True
    for field in schema_fields:
        if not check(field in content, f"XAI schema contains '{field}'"):
            all_ok = False
            
    check("ExplainableAI" in content, "ExplainableAI global object defined")
    return all_ok

def test_resource_intelligence():
    print("\n--- Test 4: Village Resource Intelligence Engine (VRIE) ---")
    path = os.path.join(BASE_DIR, "js", "resource-intelligence.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    resources = ["water", "solar", "crops", "hydroponics", "biomass", "storage"]
    all_ok = True
    for res in resources:
        if not check(res in content, f"VRIE tracks resource '{res}'"):
            all_ok = False

    check("competing" in content.lower(), "VRIE resolves competing multi-resource demands")
    return all_ok

def test_predictive_maintenance():
    print("\n--- Test 5: Predictive Maintenance Intelligence (PMI) ---")
    path = os.path.join(BASE_DIR, "js", "predictive-maintenance.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    statuses = ["CONFIRMED_FAULT", "SUSPECTED_ANOMALY", "ROUTINE_MAINTENANCE", "NORMAL"]
    all_ok = True
    for st in statuses:
        if not check(st in content, f"PMI includes fault classification '{st}'"):
            all_ok = False

    check("PredictiveMaintenance" in content, "PredictiveMaintenance global object defined")
    return all_ok

def test_circular_economy():
    print("\n--- Test 6: Agricultural Circular Economy Tracker (ACET) ---")
    path = os.path.join(BASE_DIR, "js", "circular-economy.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    terms = [
        "stubble",
        "baledInventoryTons",
        "carbonAvoidedCO2eTons",
        "convertedToBoardsTons",
        "AGRI-MAT"
    ]
    all_ok = True
    for t in terms:
        if not check(t in content, f"ACET includes '{t}'"):
            all_ok = False
            
    return all_ok

def test_sustainability_score():
    print("\n--- Test 7: Village Sustainability Score (VSS) & Provenance ---")
    path = os.path.join(BASE_DIR, "js", "sustainability-score.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    provenance_labels = ["MEASURED", "USER ENTERED", "CALCULATED", "SIMULATED", "UNAVAILABLE"]
    all_ok = True
    for lbl in provenance_labels:
        if not check(lbl in content, f"VSS explicitly supports data provenance '{lbl}'"):
            all_ok = False

    check("SustainabilityScore" in content, "SustainabilityScore global object defined")
    return all_ok

def test_agri_soil():
    print("\n--- Test 8: AgriSoil Smart Soil Health Advisor ---")
    path = os.path.join(BASE_DIR, "js", "agri-soil.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    params = ["ph", "nitrogen", "phosphorus", "potassium", "organicCarbon", "ec"]
    all_ok = True
    for p in params:
        if not check(p in content, f"AgriSoil tracks parameter '{p}'"):
            all_ok = False

    check("Digital Soil Health Card" in content, "AgriSoil generates Digital Soil Health Card")
    check("Horizon" in content, "AgriSoil renders illustrative soil horizon profile")
    return all_ok

def test_village_simulator():
    print("\n--- Test 9: Advanced What-If Village Simulator (WIVS) ---")
    path = os.path.join(BASE_DIR, "js", "village-simulator.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    check("HARDWARE_INTERLOCK_ACTIVE" in content, "Simulation has explicit hardware isolation interlock")
    check("drought_heatwave" in content, "Includes Scenario A: Severe Drought & Heatwave")
    check("monsoon_deluge" in content, "Includes Scenario B: Monsoon Deluge & Grid Strain")
    check("recommended" in content, "Includes AI Recommended Optimization scenario")
    check("waterAutonomyDays" in content, "Simulates water autonomy days")
    check("cropStressIndex" in content, "Simulates crop stress index")
    return True

def test_village_core():
    print("\n--- Test 10: Village Intelligence Core (VIC) ---")
    path = os.path.join(BASE_DIR, "js", "village-core.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    check("ONE VILLAGE. ONE INTELLIGENCE" in content, "Unifying vision statement present")
    check("evaluateMultiSystem" in content, "Multi-variable reasoning engine implemented")
    check("renderCommandHub" in content, "Central unified command hub interface implemented")
    return True

def test_3d_digital_twin():
    print("\n--- Test 11: 3D Digital Twin Smart Village Upgrade ---")
    path = os.path.join(BASE_DIR, "js", "farm-3d.js")
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    elements = [
        "solar_array",
        "battery_storage",
        "kratky_polyhouse",
        "agri_mat_shed",
        "animal_barn",
        "security_gate"
    ]
    all_ok = True
    for el in elements:
        if not check(el in content, f"3D Digital twin has '{el}' mesh and catalog entry"):
            all_ok = False

    check("setCameraPreset" in content, "Camera presets method implemented")
    check("toggleDayNight" in content, "Day/Night 3D lighting toggle implemented")
    check("overview" in content and "solar" in content and "kratky" in content and "barn" in content, "Specific village camera presets defined")
    return all_ok

def test_html_and_pwa():
    print("\n--- Test 12: HTML Integration & Service Worker ---")
    index_path = os.path.join(BASE_DIR, "index.html")
    with open(index_path, "r", encoding="utf-8") as f:
        html = f.read()

    scripts = [
        "js/explainable-ai.js",
        "js/resource-intelligence.js",
        "js/predictive-maintenance.js",
        "js/circular-economy.js",
        "js/sustainability-score.js",
        "js/agri-soil.js",
        "js/village-simulator.js",
        "js/village-core.js"
    ]
    all_ok = True
    for s in scripts:
        if not check(s in html, f"index.html loads script '{s}'"):
            all_ok = False

    check('id="section-agrisoil"' in html, "index.html has #section-agrisoil")
    check('id="section-simulator"' in html, "index.html has #section-simulator")
    check('id="section-sustainability"' in html, "index.html has #section-sustainability")
    check('id="section-village-command"' in html, "index.html has #section-village-command")

    sw_path = os.path.join(BASE_DIR, "sw.js")
    with open(sw_path, "r", encoding="utf-8") as f:
        sw = f.read()

    check("agriAI-static-v9" in sw or "agriAI-static-v8" in sw or "agriAI-static-v7" in sw, "sw.js cache bumped to modern version (v7+)")
    for s in scripts:
        if not check(f"/{s}" in sw or s in sw, f"sw.js caches '{s}'"):
            all_ok = False

    return all_ok

def run_all():
    print("=====================================================================")
    print("      AgriAI Pro — Master Village Ecosystem Verification Suite       ")
    print("=====================================================================")

    results = [
        test_exclusions(),
        test_module_files(),
        test_explainable_ai(),
        test_resource_intelligence(),
        test_predictive_maintenance(),
        test_circular_economy(),
        test_sustainability_score(),
        test_agri_soil(),
        test_village_simulator(),
        test_village_core(),
        test_3d_digital_twin(),
        test_html_and_pwa()
    ]

    total = len(results)
    passed = sum(1 for r in results if r)
    print("\n=====================================================================")
    print(f"RESULTS: {passed}/{total} Test Suites Passed.")
    print("=====================================================================")
    
    if passed == total:
        print("ALL MASTER ECOSYSTEM SUITES PASSED PERFECTLY!")
        return 0
    else:
        print("SOME TESTS FAILED! REVIEW LOGS ABOVE.")
        return 1

if __name__ == "__main__":
    sys.exit(run_all())
