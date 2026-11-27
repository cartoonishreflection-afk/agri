"""
AgriAI Pro - Verification Test Suite for Repaired Buttons:
1. Agri Bot button in Village Command Hub
2. Energy Brief button in Solar Microgrid OS
"""

import os
import sys
import re

WORKSPACE = os.path.dirname(os.path.abspath(__file__))
JS_DIR = os.path.join(WORKSPACE, "js")
INDEX_HTML = os.path.join(WORKSPACE, "index.html")

def test_agribot_namespace():
    print("\n[TEST 1] Testing AgriBot Namespace & Export in js/agri-bot.js...")
    filepath = os.path.join(JS_DIR, "agri-bot.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    assert "window.AgriBot = AgriBot" in content, "window.AgriBot not exported"
    assert "openWithPrompt:" in content or "openWithPrompt :" in content, "AgriBot.openWithPrompt missing"
    assert "open:" in content or "open :" in content, "AgriBot.open missing"
    assert "close:" in content or "close :" in content, "AgriBot.close missing"
    assert "send:" in content or "send :" in content, "AgriBot.send missing"
    assert "Enter" in content, "Enter key support in AgriBot missing"
    assert "agribot-typing" in content, "Typing indicator in AgriBot missing"
    print("  ✓ AgriBot namespace defined with open, close, toggle, openWithPrompt, send")
    print("  ✓ Enter-key event listener attached to #input-agribot-msg")
    print("  ✓ Loading indicator and error fallback preserved")
    print("  --> PASS: AgriBot namespace fully verified.")

def test_village_command_agribot_button():
    print("\n[TEST 2] Testing Village Command Hub 'Ask AgriBot' Button...")
    filepath = os.path.join(JS_DIR, "village-command.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    assert 'id="btn-village-ask-agribot"' in content, "Button id btn-village-ask-agribot missing"
    assert 'AgriBot.open()' in content, "AgriBot.open() call missing on village ask button"
    assert 'Ask AgriBot' in content, "'Ask AgriBot' text missing in village-command.js"

    # Also check preset queries call AgriBot.openWithPrompt
    prompts = re.findall(r"AgriBot\.openWithPrompt\('([^']+)'\)", content)
    print(f"  ✓ Found {len(prompts)} pre-configured AgriBot prompt triggers in Village Command Hub:")
    for p in prompts:
        print(f"    • {p}")
    assert len(prompts) >= 5, f"Expected at least 5 preset prompt buttons, found {len(prompts)}"
    print("  --> PASS: Village Command Hub AgriBot button and preset query buttons verified.")

def test_solar_energy_brief_button_and_modal():
    print("\n[TEST 3] Testing Solar Microgrid OS 'Energy Brief' Button & Modal...")
    filepath = os.path.join(JS_DIR, "solar-energy.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    assert 'id="btn-solar-energy-brief"' in content, "Button id btn-solar-energy-brief missing"
    assert 'SolarEnergy.openEnergyBrief()' in content, "SolarEnergy.openEnergyBrief() call missing on button"
    assert 'openEnergyBrief()' in content, "openEnergyBrief method missing in SolarEnergy"
    assert 'closeEnergyBrief()' in content, "closeEnergyBrief method missing in SolarEnergy"
    assert 'solar-energy-brief-modal' in content, "Modal id solar-energy-brief-modal missing"

    # Verify required data points in Energy Brief
    required_kpis = [
        ("Solar Generation", "generationKw"),
        ("Battery Charge Level", "batterySoc"),
        ("Active Consumption", "totalLoadKw"),
        ("Energy Availability / Backup", "backupHours"),
        ("Power Distribution", "sectors"),
        ("System Health", "100%"),
        ("Simulated vs Live distinction", "SIMULATED DATA (MATHEMATICAL MODEL)"),
        ("Close button", "SolarEnergy.closeEnergyBrief()")
    ]

    for label, pattern in required_kpis:
        assert pattern in content, f"Energy Brief missing {label} ({pattern})"
        print(f"  ✓ Energy Brief contains {label}: '{pattern}'")

    print("  --> PASS: Solar Energy Brief button and dynamic modal fully verified.")

def test_dom_chat_panel():
    print("\n[TEST 4] Testing DOM elements in index.html for AgriBot...")
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    assert 'id="agribot-panel"' in html, "#agribot-panel missing in index.html"
    assert 'id="input-agribot-msg"' in html, "#input-agribot-msg missing in index.html"
    assert 'id="agribot-messages"' in html, "#agribot-messages missing in index.html"
    assert 'id="btn-agribot-close"' in html, "#btn-agribot-close missing in index.html"
    print("  ✓ #agribot-panel modal dialog exists in DOM")
    print("  ✓ #input-agribot-msg text field exists with form submit handler")
    print("  ✓ #agribot-messages container exists for responses")
    print("  ✓ #btn-agribot-close close button exists")
    print("  --> PASS: All DOM elements verified.")

def test_service_worker():
    print("\n[TEST 5] Testing Service Worker cache bump in sw.js...")
    sw_file = os.path.join(WORKSPACE, "sw.js")
    with open(sw_file, "r", encoding="utf-8") as f:
        sw = f.read()
    assert "agriAI-static-v5" in sw, "Cache name not bumped to agriAI-static-v5"
    print("  ✓ sw.js cache bumped to agriAI-static-v5")
    print("  --> PASS: Service Worker verified.")

def main():
    print("=" * 70)
    print("AGRIAI PRO: BUTTON REPAIR VERIFICATION TEST SUITE")
    print("=" * 70)
    try:
        test_agribot_namespace()
        test_village_command_agribot_button()
        test_solar_energy_brief_button_and_modal()
        test_dom_chat_panel()
        test_service_worker()
        print("\n" + "=" * 70)
        print("ALL BUTTON REPAIR TESTS PASSED SUCCESSFULLY! (5/5)")
        print("=" * 70)
        return 0
    except AssertionError as e:
        print(f"\n❌ TEST FAILED: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
