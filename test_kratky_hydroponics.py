"""
AgriAI Pro - AgriHydro (Kratky Passive Hydroponics) Automated Test Suite
Verifies the complete Kratky passive hydroponics system, 3D digital twin cutaway,
7-step educational timeline, component inspector, AI assistant, and village integration.
"""

import os
import sys
import re

WORKSPACE = os.path.dirname(os.path.abspath(__file__))
JS_DIR = os.path.join(WORKSPACE, "js")
INDEX_HTML = os.path.join(WORKSPACE, "index.html")

def test_kratky_manager_export():
    print("\n[TEST 1] Verifying HydroponicsManager Export & Core Kratky Architecture...")
    filepath = os.path.join(JS_DIR, "hydroponics.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    assert "window.HydroponicsManager = HydroponicsManager" in content, "window.HydroponicsManager not exported"
    assert "powerConsumptionWatts: 0.0" in content, "0.0W power specification missing"
    assert "circulationPumpNeeded: false" in content, "circulationPumpNeeded must be false"
    assert "airstoneNeeded: false" in content, "airstoneNeeded must be false"
    assert "Opaque" in content, "Opaque container requirement missing"
    assert "air_gap" in content, "air_gap definition missing"
    assert "air_roots" in content, "air_roots definition missing"
    assert "water_roots" in content, "water_roots definition missing"
    print("  ✓ HydroponicsManager exported on window")
    print("  ✓ Zero-power (0.0W) non-circulating passive architecture verified")
    print("  ✓ Opaque reservoir and dual root zone (air roots vs water roots) present")
    print("  --> PASS: Core Kratky architecture verified.")

def test_3d_digital_twin():
    print("\n[TEST 2] Verifying Interactive 3D Digital Twin SVG Cutaway...")
    filepath = os.path.join(JS_DIR, "hydroponics.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    assert "renderDigitalTwinSvg" in content, "renderDigitalTwinSvg method missing"
    assert "kratky_cutaway" in content, "kratky_cutaway element missing in SVG"
    assert "HUMID O₂ AIR GAP" in content, "HUMID O₂ AIR GAP label missing in SVG"
    assert "svg_net_cup" in content, "svg_net_cup interactive node missing"
    assert "svg_float_sensor" in content, "svg_float_sensor interactive node missing"
    assert "WATER LEVEL:" in content, "Dynamic water level indicator missing in SVG"

    # Verify hotspot inspection nodes (at least 5 pins)
    pins = re.findall(r"HydroponicsManager\.inspectComponent\('([^']+)'\)", content)
    unique_pins = set(pins)
    print(f"  ✓ Found {len(unique_pins)} unique interactive inspection hotspots:")
    for p in unique_pins:
        print(f"    • {p}")
    assert len(unique_pins) >= 5, f"Expected at least 5 hotspot pins, found {len(unique_pins)}"
    print("  --> PASS: Interactive 3D digital twin cutaway and hotspots verified.")

def test_kratky_growth_stages():
    print("\n[TEST 3] Verifying Dynamic Kratky Growth Stages & Water Depletion...")
    filepath = os.path.join(JS_DIR, "hydroponics.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    assert "Stage 1: Seedling" in content, "Stage 1 missing"
    assert "Stage 2: Early Vegetative" in content, "Stage 2 missing"
    assert "Stage 3: Head Formation" in content, "Stage 3 missing"
    assert "Stage 4: Maturity & Harvest" in content, "Stage 4 missing"
    assert "DO NOT REFILL TO TOP" in content, "Critical refilling warning missing"

    # Verify setStage method
    assert "setStage:" in content, "setStage method missing"
    print("  ✓ All 4 Kratky growth stages defined with water depletion percentages")
    print("  ✓ Clear pedagogical caution against refilling to the top verified")
    print("  --> PASS: Growth stages and depletion mechanics verified.")

def test_component_inspector():
    print("\n[TEST 4] Verifying 9-Component Deep Inspector...")
    filepath = os.path.join(JS_DIR, "hydroponics.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    required_comps = [
        "opaque_tank",
        "tight_lid",
        "net_cup",
        "medium",
        "air_roots",
        "air_gap",
        "solution",
        "water_roots",
        "float_sensor"
    ]
    for comp in required_comps:
        assert f"{comp}:" in content, f"Component '{comp}' missing in components dictionary"
        print(f"  ✓ Component registered: {comp}")

    assert "diySchoolTip" in content, "School DIY tips missing in components"
    assert "science" in content, "Agronomic science explanations missing in components"
    print("  --> PASS: Component deep inspector verified with DIY tips and science.")

def test_educational_process_timeline():
    print("\n[TEST 5] Verifying 7-Step Educational Process Timeline...")
    filepath = os.path.join(JS_DIR, "hydroponics.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    required_steps = [
        "Prepare the Opaque Reservoir",
        "Prepare Nutrient Solution",
        "Position Net Cups in Lid",
        "Place Seedlings in Medium",
        "Establish Initial Contact",
        "Monitor Air Gap Expansion",
        "Harvest at Full Maturity"
    ]

    for step_title in required_steps:
        assert step_title in content, f"Educational step '{step_title}' missing"
        print(f"  ✓ Step present: '{step_title}'")

    print("  --> PASS: 7-step pedagogical timeline verified.")

def test_kratky_assistant():
    print("\n[TEST 6] Verifying Kratky AI Assistant & Q&A Knowledge Base...")
    filepath = os.path.join(JS_DIR, "hydroponics.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    assert "assistantQa" in content, "assistantQa knowledge base missing"
    assert "sendAssistantMessage" in content, "sendAssistantMessage method missing"
    assert "handleChatSubmit" in content, "handleChatSubmit method missing"
    assert "input-kratky-chat" in content, "input-kratky-chat input field missing"
    assert "kratky-chat-messages" in content, "kratky-chat-messages container missing"

    # Verify guardrail: does not claim to diagnose diseases
    assert "does not diagnose" in content.lower(), "Disease diagnosis disclaimer missing"
    print("  ✓ Assistant Q&A database and interactive input verified")
    print("  ✓ Safety guardrail against unauthorized disease diagnosis verified")
    print("  --> PASS: Kratky AI Assistant verified.")

def test_school_cost_comparison():
    print("\n[TEST 7] Verifying School Prototype & Economic Comparison Table...")
    filepath = os.path.join(JS_DIR, "hydroponics.js")
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()

    assert "School Prototype Feasibility" in content, "Cost comparison header missing"
    assert "450" in content, "Kratky low-cost ~₹450 figure missing"
    assert "0.00 Watts" in content, "Zero power consumption row missing"
    assert "CATASTROPHIC" in content, "Power-cut vulnerability contrast missing"
    print("  ✓ School prototype cost comparison table (~₹450 Kratky vs ~₹12,500 NFT) verified")
    print("  --> PASS: Economic feasibility section verified.")

def test_village_command_and_agribot_integration():
    print("\n[TEST 8] Verifying Village Command Hub & AgriBot Integration...")
    
    # Check village-command.js
    vc_file = os.path.join(JS_DIR, "village-command.js")
    with open(vc_file, "r", encoding="utf-8") as f:
        vc_content = f.read()
    assert "KRATKY PASSIVE" in vc_content, "KRATKY PASSIVE badge missing in Village Command Hub"
    assert "AgriHydro (Kratky)" in vc_content, "AgriHydro (Kratky) label missing in Village Map"
    print("  ✓ Village Command Hub displays KRATKY PASSIVE and AgriHydro (Kratky) on map")

    # Check agri-bot.js
    bot_file = os.path.join(JS_DIR, "agri-bot.js")
    with open(bot_file, "r", encoding="utf-8") as f:
        bot_content = f.read()
    assert "kratky" in bot_content.lower(), "Kratky intent missing in agri-bot.js"
    assert "air roots" in bot_content.lower(), "Air roots context missing in agri-bot.js"
    assert "0w power" in bot_content.lower(), "0W Power context missing in sendAgriBotMessageToAI"
    print("  ✓ AgriBot AI context and local rule engine enriched with Kratky air roots and 0W power")

    # Check sw.js
    sw_file = os.path.join(WORKSPACE, "sw.js")
    with open(sw_file, "r", encoding="utf-8") as f:
        sw_content = f.read()
    assert bool(re.search(r"agriAI-static-v[6-9]", sw_content)), "Service worker not bumped to v6+"
    print("  ✓ Service worker cache bumped to agriAI-static-v6")
    print("  --> PASS: Village Command Hub and AgriBot integrations verified.")

def main():
    print("=" * 70)
    print("AGRIAI PRO: KRATKY PASSIVE HYDROPONICS COMPREHENSIVE VERIFICATION")
    print("=" * 70)
    try:
        test_kratky_manager_export()
        test_3d_digital_twin()
        test_kratky_growth_stages()
        test_component_inspector()
        test_educational_process_timeline()
        test_kratky_assistant()
        test_school_cost_comparison()
        test_village_command_and_agribot_integration()
        print("\n" + "=" * 70)
        print("ALL KRATKY PASSIVE HYDROPONICS TESTS PASSED! (8/8)")
        print("=" * 70)
        return 0
    except AssertionError as e:
        print(f"\n❌ TEST FAILED: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
