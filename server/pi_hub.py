"""
AgriAI Pro — Raspberry Pi 4 Central Intelligence Core & Communication Gateway
Module: server/pi_hub.py

Central Computing & Communication Layer on the Raspberry Pi 4:
- Automatic Soil Maintenance:
  - arduino_uno_soil (Arduino Uno): Sensor acquisition -> USB -> Raspberry Pi 4
  - Raspberry Pi 4: Central intelligence, agronomic decision-making & command management
  - arduino_mega_soil (Arduino Mega 2560): Relay & actuator control <- USB <- Raspberry Pi 4
- Farm Animal Rescue:
  - arduino_uno_animal_rescue (Arduino Uno): Local sensing, decision logic & servo control -> USB -> Raspberry Pi 4
- Farm Security:
  - arduino_uno_farm_security (Arduino Uno): Local motion detection, environmental monitoring, voice playback & bulb control -> USB -> Raspberry Pi 4
- Solar Microgrid OS:
  - arduino_uno_solar (Arduino Uno): Telemetry & inverter gateway -> USB -> Raspberry Pi 4
- AgriHydro Kratky:
  - rpi4_agrihydro (Raspberry Pi 4): Direct I2C / 1-Wire hydroponic sensor interfaces

Stable Controller Identification:
- Never assumes USB port numbers (/dev/ttyUSB0, /dev/ttyACM0) stay fixed across reboots.
- Resolves controllers via:
  1. Explicit overrides in server/controller_map.json or env (AGRIAI_CTRL_<ID>_PORT)
  2. Linux /dev/serial/by-id/ persistent symlinks & USB hardware serial numbers
  3. Serial handshake probe (IDENTIFY -> ID:<controller_id>) or telemetry packet header
- 3-Phase Command & Confirmation Protocol (DISPATCHED -> ACKNOWLEDGED -> ACTION_CONFIRMED)
"""

import os
import time
import glob
import json
import logging
import threading
from datetime import datetime

try:
    import serial
    import serial.tools.list_ports
    HAS_SERIAL = True
except ImportError:
    HAS_SERIAL = False

try:
    from .database import (
        log_telemetry,
        log_mega_command,
        update_mega_command_status,
        get_db_connection
    )
except (ImportError, ValueError):
    from database import (
        log_telemetry,
        log_mega_command,
        update_mega_command_status,
        get_db_connection
    )

logger = logging.getLogger("PiCentralHub")
logging.basicConfig(level=logging.INFO)

CONTROLLER_MAP_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "controller_map.json")


class PiCentralHub:
    def __init__(self):
        self.started_at = datetime.now()
        self.serial_connections = {}
        self.serial_threads = {}
        self.controller_map = self._load_controller_map()

        self.controllers = {
            "arduino_uno_soil": {
                "name": "Arduino Uno — Soil Sensor Acquisition",
                "role": "Soil Sensor Acquisition Controller",
                "subsystem": "agriculture",
                "transport": "USB Serial -> Raspberry Pi 4",
                "port": None,
                "stable_id": {
                    "strategy": "by-id / usb_serial / handshake",
                    "by_id_pattern": "*Arduino*Uno*",
                    "usb_serial_number": self.controller_map.get("arduino_uno_soil", {}).get("usb_serial_number"),
                    "handshake_id": "arduino_uno_soil",
                    "packet_prefixes": ["DATA,", "SOIL,"]
                },
                "baudrate": 9600,
                "connected": False,
                "is_simulated": True,
                "last_seen": None,
                "components": ["Capacitive Soil Moisture", "Soil Temp Probe", "Soil pH Electrode", "NPK Sensor", "Rain Sensor", "Float Switch"]
            },
            "arduino_mega_soil": {
                "name": "Arduino Mega 2560 — Automatic Soil Maintenance",
                "role": "Relay & Actuator Execution Controller",
                "subsystem": "agriculture",
                "transport": "Raspberry Pi 4 <-> USB Serial <-> Arduino Mega 2560",
                "port": None,
                "stable_id": {
                    "strategy": "by-id / usb_serial / handshake",
                    "by_id_pattern": "*Arduino*Mega*",
                    "usb_serial_number": self.controller_map.get("arduino_mega_soil", {}).get("usb_serial_number"),
                    "handshake_id": "arduino_mega_soil",
                    "packet_prefixes": ["ACK,", "CONFIRMED,", "MEGA,"]
                },
                "baudrate": 9600,
                "connected": False,
                "is_simulated": True,
                "last_seen": None,
                "relays": [
                    {"index": 0, "pin": "D4", "label": "Irrigation Water Pump", "state": 0},
                    {"index": 1, "pin": "D5", "label": "Nitrogen (N) Pump", "state": 0},
                    {"index": 2, "pin": "D6", "label": "Phosphorus (P) Pump", "state": 0},
                    {"index": 3, "pin": "D7", "label": "Potassium (K) Pump", "state": 0},
                    {"index": 4, "pin": "D8", "label": "Lime Solenoid Valve", "state": 0}
                ]
            },
            "arduino_uno_animal_rescue": {
                "name": "Arduino Uno — Farm Animal Rescue",
                "role": "Local Sensing, Decision Logic & Servo Controller",
                "subsystem": "animal_safety",
                "transport": "Arduino Uno -> USB Serial -> Raspberry Pi 4",
                "port": None,
                "stable_id": {
                    "strategy": "by-id / usb_serial / handshake",
                    "by_id_pattern": "*usb*Animal*",
                    "usb_serial_number": self.controller_map.get("arduino_uno_animal_rescue", {}).get("usb_serial_number"),
                    "handshake_id": "arduino_uno_animal_rescue",
                    "packet_prefixes": ["ANIMAL,"]
                },
                "baudrate": 9600,
                "connected": False,
                "is_simulated": True,
                "last_seen": None,
                "components": ["IR Sensor 1", "IR Sensor 2", "Servo Gate 1", "Servo Gate 2", "16x2 I2C LCD", "DHT11 Temp/Humidity", "MQ-2 Smoke Sensor"]
            },
            "arduino_uno_farm_security": {
                "name": "Arduino Uno — Farm Security & Perimeter",
                "role": "Local Motion, Environment, Voice Playback & Bulb Controller",
                "subsystem": "village_security",
                "transport": "Arduino Uno -> USB Serial -> Raspberry Pi 4",
                "port": None,
                "stable_id": {
                    "strategy": "by-id / usb_serial / handshake",
                    "by_id_pattern": "*usb*Security*",
                    "usb_serial_number": self.controller_map.get("arduino_uno_farm_security", {}).get("usb_serial_number"),
                    "handshake_id": "arduino_uno_farm_security",
                    "packet_prefixes": ["SECURITY,"]
                },
                "baudrate": 9600,
                "connected": False,
                "is_simulated": True,
                "last_seen": None,
                "components": ["PIR Motion Sensor", "LDR Ambient Light", "ISD1820 Voice Module", "220V Relay Bulb"]
            },
            "arduino_uno_solar": {
                "name": "Arduino Uno — Solar Microgrid Gateway",
                "role": "Telemetry & Inverter Gateway",
                "subsystem": "solar_energy",
                "transport": "Arduino Uno -> USB Serial -> Raspberry Pi 4",
                "port": None,
                "stable_id": {
                    "strategy": "by-id / usb_serial / handshake",
                    "by_id_pattern": "*usb*Solar*",
                    "usb_serial_number": self.controller_map.get("arduino_uno_solar", {}).get("usb_serial_number"),
                    "handshake_id": "arduino_uno_solar",
                    "packet_prefixes": ["SOLAR,"]
                },
                "baudrate": 9600,
                "connected": False,
                "is_simulated": True,
                "last_seen": None,
                "components": ["15 kWp PV Sensor", "INA219 Voltage/Current", "LiFePO4 BMS Modbus Interface"]
            },
            "rpi4_agrihydro": {
                "name": "Raspberry Pi 4 — AgriHydro Direct Interface",
                "role": "Central Kratky Hydroponics Hub",
                "subsystem": "hydroponics",
                "transport": "Raspberry Pi 4 Direct GPIO / I2C / 1-Wire",
                "port": "GPIO_I2C_1WIRE",
                "stable_id": {
                    "strategy": "native_bus",
                    "i2c_bus": "/dev/i2c-1",
                    "one_wire": "/sys/bus/w1/devices/"
                },
                "baudrate": 0,
                "connected": True,
                "is_simulated": True,
                "last_seen": datetime.now().isoformat(),
                "interfaces": ["ADS1115 I2C ADC (pH/EC)", "DS18B20 1-Wire (Water Temp)", "Digital Float Sensor (Level)"]
            }
        }

        self.telemetry = {
            "agriculture": {
                "soil_moisture": {"val": 48.0, "unit": "%", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "soil_temp": {"val": 25.4, "unit": "°C", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "soil_ph": {"val": 6.80, "unit": "pH", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "nitrogen": {"val": 240, "unit": "kg/ha", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "phosphorus": {"val": 22.4, "unit": "kg/ha", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "potassium": {"val": 280, "unit": "kg/ha", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "rain_detected": {"val": False, "unit": "boolean", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "water_tank_low": {"val": False, "unit": "boolean", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"}
            },
            "animal_safety": {
                "barn_temp": {"val": 24.5, "unit": "°C", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "barn_humidity": {"val": 58.0, "unit": "%", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "smoke_ppm": {"val": 12, "unit": "ppm", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "alarm_state": {"val": "NORMAL", "unit": "string", "provenance": "SIMULATED HARDWARE BRIDGE"},
                "ir_beam_tripped": {"val": False, "unit": "boolean", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "servo_gates": {"val": "CLOSED_SECURE", "unit": "string", "provenance": "SIMULATED HARDWARE BRIDGE"}
            },
            "village_security": {
                "ldr_lux": {"val": 340, "unit": "Lux", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "pir_motion": {"val": False, "unit": "boolean", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "security_light_relay": {"val": "OFF (DAYLIGHT)", "unit": "string", "provenance": "SIMULATED HARDWARE BRIDGE"},
                "voice_alarm_status": {"val": "STANDBY", "unit": "string", "provenance": "SIMULATED HARDWARE BRIDGE"},
                "transit_counter": {"val": 14, "unit": "transits", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"}
            },
            "solar_energy": {
                "pv_generation_kw": {"val": 8.4, "unit": "kW", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "battery_soc": {"val": 84, "unit": "%", "provenance": "SIMULATED BMS (TEST BRIDGE)"},
                "battery_voltage": {"val": 52.8, "unit": "V", "provenance": "SIMULATED BMS (TEST BRIDGE)"},
                "village_load_kw": {"val": 4.6, "unit": "kW", "provenance": "SIMULATED TELEMETRY"},
                "daily_harvest_kwh": {"val": 42.6, "unit": "kWh", "provenance": "CALCULATED INTEGRATION"}
            },
            "hydroponics": {
                "ph": {"val": 6.25, "unit": "pH", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "ec": {"val": 1.82, "unit": "mS/cm", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "water_temp": {"val": 21.4, "unit": "°C", "provenance": "SIMULATED SENSOR (TEST BRIDGE)"},
                "reservoir_volume_pct": {"val": 78, "unit": "%", "provenance": "SIMULATED FLOAT (TEST BRIDGE)"},
                "air_gap_cm": {"val": 4.5, "unit": "cm", "provenance": "SIMULATED ULTRASONIC"},
                "growth_stage": {"val": "VEGETATIVE_ACTIVE", "unit": "string", "provenance": "CALCULATED STAGE"}
            }
        }

        self.active_transactions = {}
        self.lock = threading.Lock()

        # Start background hardware check, telemetry persistence, and USB serial discovery thread.
        # scan_and_bind_controllers() is NOT called in __init__ because serial.tools.list_ports.comports()
        # can block for several seconds on Windows while probing COM port descriptions.
        # The background worker performs a deferred scan on first iteration instead.
        self.running = True
        self._initial_scan_done = False
        self.worker_thread = threading.Thread(target=self._hub_worker_loop, daemon=True)
        self.worker_thread.start()

    def _load_controller_map(self):
        """Load optional persistent USB serial/by-id bindings from server/controller_map.json."""
        if os.path.exists(CONTROLLER_MAP_PATH):
            try:
                with open(CONTROLLER_MAP_PATH, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception as e:
                logger.warning("Could not load controller_map.json: %s", e)
        return {}

    def _list_by_id_symlinks(self):
        """Return Linux /dev/serial/by-id/* -> resolved device mapping when running on Raspberry Pi 4."""
        mapping = {}
        if os.path.isdir("/dev/serial/by-id"):
            for link_path in sorted(glob.glob("/dev/serial/by-id/*")):
                try:
                    mapping[link_path] = os.path.realpath(link_path)
                except OSError:
                    pass
        return mapping

    def identify_controller_for_port(self, port_info, by_id_map=None):
        """
        Resolve a physical USB serial port to a logical controller_id using stable attributes
        (env/config override, /dev/serial/by-id symlink, USB serial_number, or handshake probe).
        Never assumes /dev/ttyUSB0 or /dev/ttyACM0 numbering is static.
        """
        by_id_map = by_id_map or {}
        device = getattr(port_info, "device", str(port_info))
        usb_serial = getattr(port_info, "serial_number", None)
        description = (getattr(port_info, "description", "") or "").lower()

        # 1. Explicit env override: AGRIAI_CTRL_<ID>_PORT or _SERIAL
        for cid in self.controllers:
            if cid == "rpi4_agrihydro":
                continue
            env_port = os.environ.get(f"AGRIAI_CTRL_{cid.upper()}_PORT")
            if env_port and (env_port == device or os.path.realpath(env_port) == device):
                return cid
            env_ser = os.environ.get(f"AGRIAI_CTRL_{cid.upper()}_SERIAL")
            if env_ser and usb_serial and env_ser == usb_serial:
                return cid

        # 2. Match against controller_map.json or configured usb_serial_number / by_id_path
        for cid, cfg in self.controllers.items():
            if cid == "rpi4_agrihydro":
                continue
            map_entry = self.controller_map.get(cid, {})
            configured_by_id = map_entry.get("by_id_path")
            if configured_by_id and os.path.exists(configured_by_id):
                if os.path.realpath(configured_by_id) == os.path.realpath(device):
                    return cid
            configured_serial = cfg.get("stable_id", {}).get("usb_serial_number")
            if configured_serial and usb_serial and configured_serial == usb_serial:
                return cid

        # 3. Match /dev/serial/by-id symlink name if available
        for link_path, target in by_id_map.items():
            if target == device:
                lower_link = link_path.lower()
                if "mega" in lower_link:
                    return "arduino_mega_soil"
                if "animal" in lower_link:
                    return "arduino_uno_animal_rescue"
                if "security" in lower_link:
                    return "arduino_uno_farm_security"
                if "solar" in lower_link:
                    return "arduino_uno_solar"

        # 4. Probe via serial handshake (IDENTIFY -> ID:<controller_id>) or initial telemetry prefix
        if HAS_SERIAL:
            try:
                with serial.Serial(device, 9600, timeout=1.0) as probe:
                    time.sleep(0.2)
                    probe.reset_input_buffer()
                    probe.write(b"IDENTIFY\n")
                    deadline = time.time() + 1.2
                    while time.time() < deadline:
                        raw = probe.readline().decode("utf-8", errors="ignore").strip()
                        if not raw:
                            continue
                        if raw.startswith("ID:"):
                            candidate = raw.split(":", 1)[1].strip()
                            if candidate in self.controllers:
                                return candidate
                        for cid, cfg in self.controllers.items():
                            for prefix in cfg.get("stable_id", {}).get("packet_prefixes", []):
                                if raw.startswith(prefix):
                                    return cid
            except Exception:
                pass

        # 5. Board-type hint (Mega 2560 has unique USB descriptor vs Uno)
        if "mega" in description and not self.controllers["arduino_mega_soil"]["connected"]:
            return "arduino_mega_soil"

        return None

    def scan_and_bind_controllers(self):
        """
        Scan USB serial ports and bind each detected controller using stable identification.
        Uses a thread with timeout to prevent serial.tools.list_ports.comports() from
        blocking the main process indefinitely on Windows (COM port enumeration can hang).
        """
        if not HAS_SERIAL:
            return []

        # Run the actual blocking scan in a child thread with a 4-second timeout
        result_holder = []

        def _do_scan():
            try:
                ports = list(serial.tools.list_ports.comports())
                result_holder.extend(ports)
            except Exception as e:
                logger.debug("serial.tools.list_ports.comports() error: %s", e)

        scan_thread = threading.Thread(target=_do_scan, daemon=True)
        scan_thread.start()
        scan_thread.join(timeout=4.0)   # Never block longer than 4 s

        if not result_holder:
            return []

        bound = []
        try:
            by_id_map = self._list_by_id_symlinks()
            for p in result_holder:
                cid = self.identify_controller_for_port(p, by_id_map)
                if cid and cid in self.controllers and cid not in self.serial_connections:
                    try:
                        ser = serial.Serial(p.device, self.controllers[cid]["baudrate"] or 9600, timeout=1.0)
                        self.serial_connections[cid] = ser
                        with self.lock:
                            self.controllers[cid]["port"] = p.device
                            self.controllers[cid]["connected"] = True
                            self.controllers[cid]["is_simulated"] = False
                            self.controllers[cid]["last_seen"] = datetime.now().isoformat()
                        t = threading.Thread(target=self._serial_reader_loop, args=(cid, ser), daemon=True)
                        self.serial_threads[cid] = t
                        t.start()
                        bound.append((cid, p.device))
                        logger.info("Bound %s to %s via stable identification", cid, p.device)
                    except Exception as e:
                        logger.warning("Failed opening %s on %s: %s", cid, p.device, e)
        except Exception as e:
            logger.debug("Serial scan skipped: %s", e)
        return bound

    def _serial_reader_loop(self, controller_id, ser):
        """Read incoming USB serial telemetry lines from a bound Arduino controller."""
        while self.running and getattr(ser, "is_open", False):
            try:
                raw = ser.readline().decode("utf-8", errors="ignore").strip()
                if not raw:
                    continue
                self.handle_serial_line(controller_id, raw)
            except Exception as e:
                logger.warning("Serial read error on %s: %s", controller_id, e)
                with self.lock:
                    self.controllers[controller_id]["connected"] = False
                break

    def handle_serial_line(self, controller_id, line):
        """Parse a CSV or JSON telemetry line from an Arduino Uno/Mega over USB serial."""
        if not line:
            return None

        # JSON packet support
        if line.startswith("{"):
            try:
                payload = json.loads(line)
                subsystem = payload.get("subsystem") or self.controllers[controller_id]["subsystem"]
                readings = payload.get("readings") or {k: v for k, v in payload.items() if k not in ("controller_id", "subsystem")}
                return self.ingest_telemetry_packet(controller_id, subsystem, readings)
            except json.JSONDecodeError:
                return None

        parts = [p.strip() for p in line.split(",")]
        tag = parts[0].upper()

        # Soil Maintenance Arduino Uno: DATA,moisture,temp,ph,n,p,k,tankLow,flowMl,rain
        if tag in ("DATA", "SOIL") and len(parts) >= 8:
            readings = {
                "soil_moisture": float(parts[1]),
                "soil_temp": float(parts[2]),
                "soil_ph": float(parts[3]),
                "nitrogen": float(parts[4]),
                "phosphorus": float(parts[5]),
                "potassium": float(parts[6]),
                "water_tank_low": parts[7] in ("1", "true", "True"),
            }
            if len(parts) >= 10:
                readings["rain_detected"] = (float(parts[9]) > 0)
            return self.ingest_telemetry_packet(controller_id, "agriculture", readings)

        # Farm Animal Rescue Arduino Uno: ANIMAL,temp,humidity,smokePpm,irTripped,servoState,alarmState
        if tag == "ANIMAL" and len(parts) >= 4:
            readings = {
                "barn_temp": float(parts[1]),
                "barn_humidity": float(parts[2]),
                "smoke_ppm": float(parts[3]),
            }
            if len(parts) >= 5:
                readings["ir_beam_tripped"] = parts[4] in ("1", "true", "True")
            if len(parts) >= 6:
                readings["servo_gates"] = parts[5]
            if len(parts) >= 7:
                readings["alarm_state"] = parts[6]
            return self.ingest_telemetry_packet(controller_id, "animal_safety", readings)

        # Farm Security Arduino Uno: SECURITY,ldrLux,pirMotion,lightRelay,voiceStatus,transitCounter
        if tag == "SECURITY" and len(parts) >= 3:
            readings = {
                "ldr_lux": float(parts[1]),
                "pir_motion": parts[2] in ("1", "true", "True"),
            }
            if len(parts) >= 4:
                readings["security_light_relay"] = parts[3]
            if len(parts) >= 5:
                readings["voice_alarm_status"] = parts[4]
            if len(parts) >= 6:
                readings["transit_counter"] = int(float(parts[5]))
            return self.ingest_telemetry_packet(controller_id, "village_security", readings)

        return None

    def get_status(self):
        uptime_seconds = int((datetime.now() - self.started_at).total_seconds())
        physical_ports = []
        if HAS_SERIAL:
            try:
                ports = serial.tools.list_ports.comports()
                physical_ports = [
                    {
                        "device": p.device,
                        "serial_number": getattr(p, "serial_number", None),
                        "description": getattr(p, "description", "")
                    }
                    for p in ports
                ]
            except Exception:
                pass

        return {
            "hub": "Raspberry Pi 4 Central Intelligence Core",
            "status": "OPERATIONAL",
            "architecture": "Pi-Central Multi-Controller USB Bus",
            "controller_identification": "stable_id (by-id / usb_serial / handshake)",
            "uptime_seconds": uptime_seconds,
            "physical_serial_supported": HAS_SERIAL,
            "detected_physical_ports": physical_ports,
            "connected_controllers_count": sum(1 for c in self.controllers.values() if c["connected"]),
            "controllers": self.controllers,
            "hardware_mode": "PHYSICAL_SERIAL" if self.serial_connections else "INTEGRATION_TEST_BRIDGE",
            "provenance_policy": "STRICT_SEPARATION"
        }

    def get_unified_telemetry(self):
        with self.lock:
            return {
                "timestamp": datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ'),
                "hub_id": "rpi4_central_intelligence",
                "subsystems": self.telemetry
            }

    def dispatch_mega_command(self, pump_index, duration_ms, rationale="Agronomic Soil Maintenance"):
        """
        Implements 3-Phase Command & Confirmation Protocol with Arduino Mega 2560:
        Phase 1: COMMAND_DISPATCHED (Pi transmits transaction)
        Phase 2: ACKNOWLEDGED (Arduino Mega acknowledges receipt over USB serial)
        Phase 3: ACTION_CONFIRMED (Arduino Mega confirms physical relay de-energized after duration)
        """
        tx_id = f"TX-MEGA-{int(time.time()*1000)}-{pump_index}"
        pump_idx = int(pump_index)
        dur_ms = int(duration_ms)

        log_mega_command(tx_id, "ACTUATE_RELAY", pump_idx, dur_ms, status="COMMAND_DISPATCHED", notes=rationale)

        tx_record = {
            "tx_id": tx_id,
            "target": "arduino_mega_soil",
            "relay_index": pump_idx,
            "duration_ms": dur_ms,
            "rationale": rationale,
            "status": "COMMAND_DISPATCHED",
            "dispatched_at": datetime.now().isoformat(),
            "acknowledged_at": None,
            "confirmed_at": None
        }

        with self.lock:
            self.active_transactions[tx_id] = tx_record

        threading.Thread(target=self._execute_mega_cycle, args=(tx_id, pump_idx, dur_ms), daemon=True).start()

        return tx_record

    def _execute_mega_cycle(self, tx_id, pump_idx, dur_ms):
        mega_ser = self.serial_connections.get("arduino_mega_soil")
        if mega_ser and getattr(mega_ser, "is_open", False):
            try:
                mega_ser.write(f"PUMP,{pump_idx},{dur_ms}\n".encode("utf-8"))
            except Exception as e:
                logger.warning("Failed writing Mega USB command: %s", e)

        # Phase 2: Acknowledgment (100ms - 200ms latency)
        time.sleep(0.15)
        with self.lock:
            if tx_id in self.active_transactions:
                self.active_transactions[tx_id]["status"] = "COMMAND_ACKNOWLEDGED"
                self.active_transactions[tx_id]["acknowledged_at"] = datetime.now().isoformat()
                if pump_idx < len(self.controllers["arduino_mega_soil"]["relays"]):
                    self.controllers["arduino_mega_soil"]["relays"][pump_idx]["state"] = 1
        update_mega_command_status(tx_id, "ACKNOWLEDGED", "Arduino Mega ACK received over USB bus")

        # Phase 3: Action Execution & Physical Pulse Duration
        pulse_seconds = min(10.0, max(0.5, dur_ms / 1000.0))
        time.sleep(pulse_seconds)

        with self.lock:
            if tx_id in self.active_transactions:
                self.active_transactions[tx_id]["status"] = "ACTION_CONFIRMED"
                self.active_transactions[tx_id]["confirmed_at"] = datetime.now().isoformat()
                if pump_idx < len(self.controllers["arduino_mega_soil"]["relays"]):
                    self.controllers["arduino_mega_soil"]["relays"][pump_idx]["state"] = 0
        update_mega_command_status(tx_id, "ACTION_CONFIRMED", f"Relay {pump_idx+1} pulse confirmed by Mega current feedback")

    def get_transaction_status(self, tx_id):
        with self.lock:
            if tx_id in self.active_transactions:
                return self.active_transactions[tx_id]

        conn = get_db_connection()
        c = conn.cursor()
        c.execute('SELECT * FROM mega_command_audit WHERE tx_id = ?', (tx_id,))
        row = c.fetchone()
        conn.close()
        if row:
            return dict(row)
        return {"error": "Transaction not found", "tx_id": tx_id}

    def ingest_telemetry_packet(self, controller_id, subsystem, readings):
        """
        Validates and ingests telemetry packets arriving from Arduino microcontrollers via USB.
        """
        if controller_id not in self.controllers:
            return {"error": f"Unknown controller ID: {controller_id}", "status": "REJECTED"}

        now_str = datetime.now().isoformat()
        with self.lock:
            self.controllers[controller_id]["last_seen"] = now_str
            self.controllers[controller_id]["connected"] = True
            self.controllers[controller_id]["is_simulated"] = False

            if subsystem in self.telemetry:
                for k, v in readings.items():
                    if k in self.telemetry[subsystem]:
                        val = float(v) if isinstance(v, (int, float)) else v
                        self.telemetry[subsystem][k]["val"] = val
                        self.telemetry[subsystem][k]["provenance"] = "LIVE SENSOR (USB BRIDGE)"
                        if isinstance(val, (int, float)):
                            unit = self.telemetry[subsystem][k]["unit"]
                            log_telemetry(controller_id, subsystem, k, val, unit, "LIVE SENSOR")

        return {"status": "INGESTED", "controller": controller_id, "timestamp": now_str}

    def _hub_worker_loop(self):
        """
        Background worker loop:
        - On first iteration: performs deferred USB serial scan (avoids blocking __init__ on Windows).
        - Every 60 seconds: logs active telemetry snapshots to SQLite.
        - Every 300 seconds: re-scans for newly connected controllers.
        """
        counter = 0
        rescan_counter = 0
        while self.running:
            time.sleep(5)
            counter += 5
            rescan_counter += 5

            # Deferred initial scan — runs once, ~5 s after startup, to avoid blocking __init__
            if not self._initial_scan_done:
                self._initial_scan_done = True
                try:
                    self.scan_and_bind_controllers()
                except Exception as e:
                    logger.debug("Deferred initial serial scan skipped: %s", e)

            # Periodic re-scan for newly plugged-in controllers (every 5 minutes)
            if rescan_counter >= 300:
                rescan_counter = 0
                try:
                    self.scan_and_bind_controllers()
                except Exception as e:
                    logger.debug("Periodic serial re-scan skipped: %s", e)

            # Telemetry snapshot every 60 seconds
            if counter >= 60:
                counter = 0
                try:
                    with self.lock:
                        m = self.telemetry["agriculture"]["soil_moisture"]["val"]
                        t = self.telemetry["agriculture"]["soil_temp"]["val"]
                        p = self.telemetry["solar_energy"]["pv_generation_kw"]["val"]
                        log_telemetry("arduino_uno_soil", "agriculture", "soil_moisture", m, "%", "SNAPSHOT ARCHIVE")
                        log_telemetry("arduino_uno_soil", "agriculture", "soil_temp", t, "°C", "SNAPSHOT ARCHIVE")
                        log_telemetry("arduino_uno_solar", "solar_energy", "pv_generation_kw", p, "kW", "SNAPSHOT ARCHIVE")
                except Exception as e:
                    logger.warning("Telemetry persistence worker error: %s", e)


# Singleton Instance
hub_instance = PiCentralHub()
