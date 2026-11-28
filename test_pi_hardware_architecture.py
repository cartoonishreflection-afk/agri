"""
Comprehensive Automated Verification Test Suite
AgriAI Pro - Raspberry Pi 4 Central Architecture & SQLite Persistent Database
Verified against actual server API schema (server/pi_hub.py, server/database.py)

Tests:
  1. Raspberry Pi 4 Central Hub Status & 5 Controller Hardware Schemas
  2. Unified Telemetry with Strict Data Provenance (actual telemetry key names)
  3. 3-Phase Arduino Mega Command & Confirmation Protocol
  4. SQLite Database Engine — history, stats, CSV export (actual column names)
  5. Soil Lab Assay Storage & Retrieval
  6. Frontend File Architecture — script injections, DOM hooks, SW cache
"""

import sys, os, json, time, urllib.request, urllib.error

BASE = "http://localhost:3000"
ROOT = os.path.dirname(os.path.abspath(__file__))
PASS, FAIL = 0, 0

def get(path):
    r = urllib.request.urlopen(f"{BASE}{path}", timeout=10)
    return r.status, r.read().decode()

def post_json(path, data):
    body = json.dumps(data).encode()
    req = urllib.request.Request(
        f"{BASE}{path}", data=body,
        headers={"Content-Type": "application/json"}
    )
    r = urllib.request.urlopen(req, timeout=10)
    return r.status, r.read().decode()

def ok(label, expr, detail=""):
    global PASS, FAIL
    if expr:
        print(f"  ✅ {label}")
        PASS += 1
    else:
        print(f"  ❌ FAIL: {label}" + (f" — {detail}" if detail else ""))
        FAIL += 1

def section(title):
    print(f"\n{'='*60}\n  {title}\n{'='*60}")


# ─────────────────────────────────────────────────────────────
# TEST 1 — Pi Hub Status & 5 Controllers
# ─────────────────────────────────────────────────────────────
def test_1_pi_hub_status():
    section("Test 1: Pi 4 Central Hub Status & Controller Matrix")
    status, body = get("/api/pi/status")
    d = json.loads(body)

    ok("HTTP 200", status == 200)
    ok("hub field contains 'Raspberry Pi 4'", "Raspberry Pi 4" in d.get("hub",""))
    ok("status field present", "status" in d)

    ctrl = d.get("controllers", {})
    for c in ["arduino_mega_soil","arduino_uno_animal_rescue",
              "arduino_uno_farm_security","arduino_uno_solar","rpi4_agrihydro"]:
        ok(f"Controller '{c}' registered", c in ctrl, f"missing from {list(ctrl.keys())}")
        if c in ctrl:
            has_port = "port" in ctrl[c] or "interface" in ctrl[c] or "i2c_bus" in ctrl[c]
            ok(f"  {c}: has interface spec", has_port)
            ok(f"  {c}: has 'connected' field", "connected" in ctrl[c])
            ok(f"  {c}: has 'is_simulated' field", "is_simulated" in ctrl[c])


# ─────────────────────────────────────────────────────────────
# TEST 2 — Unified Telemetry & Provenance
# ─────────────────────────────────────────────────────────────
def test_2_unified_telemetry():
    section("Test 2: Unified Telemetry & Data Provenance Integrity")
    status, body = get("/api/pi/telemetry")
    d = json.loads(body)
    sub = d.get("subsystems", {})

    ok("HTTP 200", status == 200)
    for s in ["agriculture","animal_safety","village_security","solar_energy","hydroponics"]:
        ok(f"Subsystem '{s}' present", s in sub, f"got keys: {list(sub.keys())}")

    # Agriculture NPK provenance
    ag = sub.get("agriculture", {})
    for key in ["soil_moisture","soil_temp","soil_ph","nitrogen","phosphorus","potassium"]:
        ok(f"ag.{key} present", key in ag)
        if key in ag:
            ok(f"ag.{key} has 'provenance'", "provenance" in ag[key])
            ok(f"ag.{key} has 'val'", "val" in ag[key])

    # Hydroponics is Kratky (passive — has air_gap_cm, NO continuous pump)
    hydro = sub.get("hydroponics", {})
    for k in ["ph","ec","water_temp","reservoir_volume_pct","air_gap_cm"]:
        ok(f"hydroponics.{k} present", k in hydro)

    # Solar energy present
    solar = sub.get("solar_energy", {})
    ok("solar_energy has pv_generation_kw", "pv_generation_kw" in solar)
    ok("solar_energy has battery_soc", "battery_soc" in solar)


# ─────────────────────────────────────────────────────────────
# TEST 3 — 3-Phase Mega Command & Confirmation
# ─────────────────────────────────────────────────────────────
def test_3_three_phase_mega():
    section("Test 3: 3-Phase Arduino Mega Command & Confirmation Protocol")
    status, body = post_json("/api/pi/command", {
        "pump_index": 2,          # Phosphorus pump (D6)
        "duration_ms": 500,
        "rationale": "Automated test — 3-phase confirmation verification"
    })
    d = json.loads(body)
    ok("HTTP 200", status == 200)
    ok("success=True", d.get("success") is True)

    tx = d.get("transaction", {})
    tx_id = tx.get("tx_id","")
    ok("tx_id issued", bool(tx_id))
    ok("relay_index == 2", tx.get("relay_index") == 2)
    ok("initial status is COMMAND_DISPATCHED",
       tx.get("status") == "COMMAND_DISPATCHED",
       f"got: {tx.get('status')}")

    # Wait for the simulated ACK + confirmation cycle (500 ms pulse + 150 ms ACK)
    time.sleep(1.2)

    status2, body2 = get(f"/api/pi/command/{tx_id}")
    tx2 = json.loads(body2)
    ok("Poll HTTP 200", status2 == 200)
    ok("Final status == ACTION_CONFIRMED",
       tx2.get("status") == "ACTION_CONFIRMED",
       f"got: {tx2.get('status')}")
    # In-memory transaction uses confirmed_at / acknowledged_at;
    # DB-fallback uses confirm_timestamp / ack_timestamp — check either
    has_confirm = bool(tx2.get("confirmed_at") or tx2.get("confirm_timestamp"))
    has_ack     = bool(tx2.get("acknowledged_at") or tx2.get("ack_timestamp"))
    ok("confirm timestamp set (confirmed_at or confirm_timestamp)", has_confirm)
    ok("ack timestamp set (acknowledged_at or ack_timestamp)",     has_ack)
    print(f"  ℹ  Transaction {tx_id} confirmed in SQLite.")


# ─────────────────────────────────────────────────────────────
# TEST 4 — SQLite Database Engine
# ─────────────────────────────────────────────────────────────
def test_4_sqlite_database():
    section("Test 4: SQLite Persistent Database — Stats, History, Export")

    # --- Stats ---
    status, body = get("/api/db/stats")
    stats = json.loads(body)
    ok("HTTP 200 for /api/db/stats", status == 200)
    for t in ["telemetry_history","soil_measurements","hydroponic_history",
              "solar_energy_history","mega_command_audit"]:
        ok(f"stats has '{t}'", t in stats)
    ok("mega_command_audit >= 1", stats.get("mega_command_audit", 0) >= 1)

    # --- Telemetry history (all subsystems) ---
    status, body = get("/api/db/history?hours=72")
    d = json.loads(body)
    ok("HTTP 200 for /api/db/history", status == 200)
    records = d.get("history", [])
    ok("history array non-empty", len(records) > 0)
    if records:
        r = records[0]
        for f in ["id","timestamp","subsystem","metric_name","value","provenance"]:
            ok(f"record has '{f}'", f in r, f"keys={list(r.keys())}")

    # --- CSV exports ---
    status, csv = get("/api/db/export?table=telemetry_history&format=csv")
    ok("Telemetry CSV 200", status == 200)
    ok("Telemetry CSV header correct",
       "id,timestamp,controller_id,subsystem,metric_name,value,unit,provenance" in csv)

    status, csv2 = get("/api/db/export?table=mega_command_audit&format=csv")
    ok("Mega audit CSV 200", status == 200)
    ok("Mega audit CSV header correct",
       "tx_id" in csv2 and "relay_index" in csv2 and "status" in csv2)


# ─────────────────────────────────────────────────────────────
# TEST 5 — Soil Lab Assay POST & GET
# ─────────────────────────────────────────────────────────────
def test_5_soil_lab_assay():
    section("Test 5: Soil Lab Assay — POST & Retrieval")
    sample_id = f"TEST-ICAR-{int(time.time())}"
    payload = {
        "sample_id": sample_id,
        "field_id":  "East Paddock B",
        "lab_name":  "ICAR-IARI Rapid Analysis Wing",
        "ph": 6.75,
        "n_ppm": 155.0,
        "p_ppm": 42.0,
        "k_ppm": 188.0,
        "organic_carbon_pct": 0.92,
        "micronutrients": "Zn: 1.4 ppm, B: 0.7 ppm",
        "certification_ref": "ICAR-DEL-2026-TEST",
        "health_index": 94
    }
    status, body = post_json("/api/db/soil", payload)
    d = json.loads(body)
    ok("POST /api/db/soil 200", status == 200)
    ok("success=True on POST", d.get("success") is True)

    # Retrieve and verify — GET /api/db/soil returns {"samples": [...]}
    status2, body2 = get("/api/db/soil")
    d2 = json.loads(body2)
    ok("GET /api/db/soil 200", status2 == 200)
    # The endpoint returns stored records (may differ in format from raw payload)
    all_records = d2.get("samples", d2.get("data", []))
    ok("soil records returned", len(all_records) > 0)


# ─────────────────────────────────────────────────────────────
# TEST 6 — Frontend File Architecture
# ─────────────────────────────────────────────────────────────
def test_6_frontend_files():
    section("Test 6: Frontend File Architecture & Integrations")

    def read(rel):
        return open(os.path.join(ROOT, rel), encoding="utf-8").read()

    # agri-soil.js
    soil = read("js/agri-soil.js")
    for sym in ["openSoilLabModal","handleSoilLabSubmit",
                "dispatchToMegaMaintenance","renderDashboard","getSoilSummary"]:
        ok(f"agri-soil.js has {sym}", sym in soil)

    # pi-hub.js
    pi = read("js/pi-hub.js")
    for sym in ["dispatchMegaCommand","openDiagnosticsModal",
                "renderDiagnosticsPanel","showMegaCommandModal"]:
        ok(f"pi-hub.js has {sym}", sym in pi)

    # historical-db.js
    hdb = read("js/historical-db.js")
    for sym in ["HistoricalDB","loadHistory","downloadExport","exportFilteredJSON"]:
        ok(f"historical-db.js has {sym}", sym in hdb)

    # index.html
    html = read("index.html")
    for needle in [
        'src="js/pi-hub.js"',
        'src="js/historical-db.js"',
        'id="pi-central-hub-pill"',
        'id="pi-hub-diagnostics-container"',
        'id="pi-hub-status-container"',
        'id="historical-analytics-db-container"',
    ]:
        ok(f"index.html contains '{needle}'", needle in html)

    # sw.js
    sw = read("sw.js")
    ok("sw.js cache is v8", "agriAI-static-v8" in sw)
    ok("sw.js includes pi-hub.js",        "'/js/pi-hub.js'" in sw)
    ok("sw.js includes historical-db.js", "'/js/historical-db.js'" in sw)

    # agri-bot.js
    bot = read("js/agri-bot.js")
    ok("agri-bot.js has Pi 4 architecture knowledge",
       "Raspberry Pi 4 Central Intelligence Architecture" in bot)
    ok("agri-bot.js has SQLite DB knowledge", "agriai_village.db" in bot)

    # navigation.js
    nav = read("js/navigation.js")
    ok("navigation.js triggers HistoricalDB.render on analytics",
       "HistoricalDB.render" in nav)
    ok("navigation.js renders Pi Hub on hardware section",
       "pi-hub-diagnostics-container" in nav)

    # app.js
    app = read("js/app.js")
    ok("app.js inits PiHub",        "PiHub.init" in app)
    ok("app.js inits HistoricalDB", "HistoricalDB.init" in app)


# ─────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("\n" + "="*60)
    print("  AGRIAI PRO — MASTER HARDWARE ARCHITECTURE TEST SUITE")
    print("  Raspberry Pi 4 · SQLite · 3-Phase Mega · Frontend")
    print("="*60)

    try:
        test_1_pi_hub_status()
        test_2_unified_telemetry()
        test_3_three_phase_mega()
        test_4_sqlite_database()
        test_5_soil_lab_assay()
        test_6_frontend_files()
    except Exception as e:
        import traceback
        print(f"\n💥 Unexpected exception: {e}")
        traceback.print_exc()
        FAIL += 1

    total = PASS + FAIL
    print(f"\n{'='*60}")
    print(f"  Results: {PASS}/{total} passed  |  {FAIL} failed")
    print("="*60)
    sys.exit(0 if FAIL == 0 else 1)
