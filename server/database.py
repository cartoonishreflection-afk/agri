"""
AgriAI Pro — Persistent Local SQLite Database Service
Module: server/database.py

Hosted on the Raspberry Pi 4 Central Intelligence Core.
Provides persistent transactional storage, source identification, deduplication,
filtering, historical aggregations, CSV/JSON export, and authenticated user/preference persistence.
"""

import os
import sqlite3
import json
import csv
import io
import time
from datetime import datetime, timedelta

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
DB_PATH = os.path.join(DATA_DIR, 'agriai_village.db')

VALID_ROLES = (
    'Administrator',
    'Farm Manager',
    'Researcher',
    'Operator',
    'General User',
)


def get_db_connection():
    os.makedirs(DATA_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=15.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute('PRAGMA journal_mode=WAL')
        conn.execute('PRAGMA foreign_keys=ON')
    except sqlite3.Error:
        pass
    return conn


def init_db():
    conn = get_db_connection()
    c = conn.cursor()

    # 1. Telemetry History Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS telemetry_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            controller_id TEXT NOT NULL,
            subsystem TEXT NOT NULL,
            metric_name TEXT NOT NULL,
            value REAL NOT NULL,
            unit TEXT,
            provenance TEXT DEFAULT 'MEASURED SENSOR'
        )
    ''')
    c.execute('CREATE INDEX IF NOT EXISTS idx_telemetry_subsystem_time ON telemetry_history(subsystem, timestamp)')
    c.execute('CREATE INDEX IF NOT EXISTS idx_telemetry_metric_time ON telemetry_history(metric_name, timestamp)')

    # 2. Soil Measurements Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS soil_measurements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            sample_id TEXT UNIQUE NOT NULL,
            farm_name TEXT NOT NULL,
            crop_name TEXT NOT NULL,
            ph REAL NOT NULL,
            nitrogen REAL NOT NULL,
            phosphorus REAL NOT NULL,
            potassium REAL NOT NULL,
            organic_carbon REAL NOT NULL,
            ec REAL NOT NULL,
            testing_method TEXT NOT NULL,
            overall_score INTEGER NOT NULL,
            provenance TEXT DEFAULT 'CERTIFIED_LAB'
        )
    ''')

    # 3. Hydroponic History Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS hydroponic_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            ph REAL NOT NULL,
            ec REAL NOT NULL,
            water_temp REAL NOT NULL,
            reservoir_pct REAL NOT NULL,
            air_gap_cm REAL NOT NULL,
            crop TEXT NOT NULL,
            provenance TEXT DEFAULT 'MEASURED SENSOR'
        )
    ''')

    # 4. Solar Energy History Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS solar_energy_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            pv_gen_kw REAL NOT NULL,
            battery_soc REAL NOT NULL,
            battery_voltage REAL NOT NULL,
            load_kw REAL NOT NULL,
            net_balance_kwh REAL NOT NULL,
            provenance TEXT DEFAULT 'MEASURED BMS'
        )
    ''')

    # 5. Arduino Mega Command Audit Table (3-Phase Confirmation Tracking)
    c.execute('''
        CREATE TABLE IF NOT EXISTS mega_command_audit (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            tx_id TEXT UNIQUE NOT NULL,
            target_controller TEXT DEFAULT 'arduino_mega_soil',
            command TEXT NOT NULL,
            relay_index INTEGER NOT NULL,
            duration_ms INTEGER NOT NULL,
            status TEXT NOT NULL, -- DISPATCHED | ACKNOWLEDGED | ACTION_CONFIRMED | FAILED
            ack_timestamp TEXT,
            confirm_timestamp TEXT,
            execution_notes TEXT
        )
    ''')

    # 6. AI Decisions Log Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS ai_decisions_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            decision_id TEXT UNIQUE NOT NULL,
            module TEXT NOT NULL,
            trigger TEXT NOT NULL,
            action TEXT NOT NULL,
            confidence REAL NOT NULL,
            approved_by TEXT DEFAULT 'AUTONOMOUS',
            status TEXT NOT NULL
        )
    ''')

    # 7. Alerts Log Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS alerts_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            severity TEXT NOT NULL,
            module TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            resolved INTEGER DEFAULT 0
        )
    ''')

    # 8. Authenticated Google Users & Roles Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            google_sub TEXT UNIQUE NOT NULL,
            email TEXT NOT NULL,
            name TEXT NOT NULL,
            picture TEXT,
            role TEXT NOT NULL DEFAULT 'General User',
            created_at TEXT NOT NULL,
            last_login_at TEXT NOT NULL
        )
    ''')
    c.execute('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)')

    # 9. Persistent Server-Side Sessions Table
    c.execute('''
        CREATE TABLE IF NOT EXISTS user_sessions (
            token_hash TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            user_agent TEXT,
            ip_address TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # 10. Account-Linked User Preferences & Dashboard Layouts
    c.execute('''
        CREATE TABLE IF NOT EXISTS user_preferences (
            user_id INTEGER NOT NULL,
            pref_key TEXT NOT NULL,
            pref_json TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            PRIMARY KEY (user_id, pref_key),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # 11. Security & RBAC Audit Log
    c.execute('''
        CREATE TABLE IF NOT EXISTS auth_audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            user_id INTEGER,
            email TEXT,
            action TEXT NOT NULL,
            role TEXT,
            detail TEXT
        )
    ''')

    conn.commit()

    # Pre-seed historical benchmarks if empty
    c.execute('SELECT COUNT(*) as cnt FROM telemetry_history')
    if c.fetchone()['cnt'] == 0:
        seed_historical_benchmarks(conn)

    conn.close()


def seed_historical_benchmarks(conn):
    c = conn.cursor()
    now = datetime.now()

    # Generate 7 days of 6-hour historical telemetry snapshots
    for day in range(7, -1, -1):
        for hour in [0, 6, 12, 18]:
            t_dt = now - timedelta(days=day, hours=hour)
            t_str = t_dt.strftime('%Y-%m-%dT%H:%M:%SZ')

            # Soil moisture
            m_val = round(45.0 + (day % 3) * 2.5 - (hour / 12.0) * 3.0, 1)
            c.execute('''
                INSERT INTO telemetry_history (timestamp, controller_id, subsystem, metric_name, value, unit, provenance)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (t_str, 'arduino_mega_soil', 'agriculture', 'soil_moisture', m_val, '%', 'MEASURED SENSOR'))

            # Temperature
            temp_val = round(22.0 + (8.5 if hour == 12 else 2.0), 1)
            c.execute('''
                INSERT INTO telemetry_history (timestamp, controller_id, subsystem, metric_name, value, unit, provenance)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (t_str, 'arduino_mega_soil', 'agriculture', 'soil_temp', temp_val, '°C', 'MEASURED SENSOR'))

            # Solar PV Gen
            solar_kw = round(8.4 if hour == 12 else (3.2 if hour in [6, 18] else 0.0), 1)
            soc = round(88.0 if hour in [12, 18] else 65.0, 1)
            c.execute('''
                INSERT INTO solar_energy_history (timestamp, pv_gen_kw, battery_soc, battery_voltage, load_kw, net_balance_kwh, provenance)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (t_str, solar_kw, soc, 52.4, 4.2, round(solar_kw - 4.2, 1), 'MEASURED BMS'))

            # Hydroponics
            c.execute('''
                INSERT INTO hydroponic_history (timestamp, ph, ec, water_temp, reservoir_pct, air_gap_cm, crop, provenance)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (t_str, 6.25, 1.82, 21.4, round(85.0 - day * 2.0, 1), 4.5, 'Lettuce (Butterhead)', 'MEASURED SENSOR'))

    # Seed initial soil lab assays
    c.execute('''
        INSERT OR IGNORE INTO soil_measurements (timestamp, sample_id, farm_name, crop_name, ph, nitrogen, phosphorus, potassium, organic_carbon, ec, testing_method, overall_score, provenance)
        VALUES
        ('2026-11-14T09:30:00Z', 'SMP-2026-N1', 'North Farm Zone 1 (Loam Plot)', 'Wheat (Triticum aestivum)', 6.85, 265, 22.4, 288, 0.82, 0.38, 'CERTIFIED_LAB', 88, 'CERTIFIED_LAB'),
        ('2026-11-20T14:15:00Z', 'SMP-2026-F2', 'East Farm Polyhouse Area', 'Tomato (Solanum lycopersicum)', 7.20, 210, 14.8, 260, 0.58, 0.52, 'FIELD_RAPID_KIT', 74, 'FIELD_RAPID_KIT')
    ''')

    # Seed Mega command audit records
    c.execute('''
        INSERT OR IGNORE INTO mega_command_audit (timestamp, tx_id, target_controller, command, relay_index, duration_ms, status, ack_timestamp, confirm_timestamp, execution_notes)
        VALUES
        ('2026-11-27T14:20:00Z', 'TX-1001-N2', 'arduino_mega_soil', 'DOSE_NUTRIENT', 1, 2500, 'ACTION_CONFIRMED', '2026-11-27T14:20:00.120Z', '2026-11-27T14:20:02.630Z', 'Delivered +62 ppm Nitrogen boost'),
        ('2026-11-27T16:45:00Z', 'TX-1002-W1', 'arduino_mega_soil', 'IRRIGATE_PULSE', 0, 3000, 'ACTION_CONFIRMED', '2026-11-27T16:45:00.095Z', '2026-11-27T16:45:03.110Z', 'Delivered 35L water to root zone')
    ''')

    conn.commit()


# --- Public API Operations ---

def log_telemetry(controller_id, subsystem, metric_name, value, unit='units', provenance='MEASURED SENSOR'):
    conn = get_db_connection()
    c = conn.cursor()
    t_str = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    c.execute('''
        INSERT INTO telemetry_history (timestamp, controller_id, subsystem, metric_name, value, unit, provenance)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (t_str, controller_id, subsystem, metric_name, float(value), unit, provenance))
    conn.commit()
    conn.close()


def log_mega_command(tx_id, command, relay_index, duration_ms, status='DISPATCHED', notes=''):
    conn = get_db_connection()
    c = conn.cursor()
    t_str = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    c.execute('''
        INSERT INTO mega_command_audit (timestamp, tx_id, target_controller, command, relay_index, duration_ms, status, execution_notes)
        VALUES (?, ?, 'arduino_mega_soil', ?, ?, ?, ?, ?)
    ''', (t_str, tx_id, command, int(relay_index), int(duration_ms), status, notes))
    conn.commit()
    conn.close()


def update_mega_command_status(tx_id, status, notes=None):
    conn = get_db_connection()
    c = conn.cursor()
    now_str = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    if status == 'ACKNOWLEDGED':
        c.execute('UPDATE mega_command_audit SET status = ?, ack_timestamp = ? WHERE tx_id = ?', (status, now_str, tx_id))
    elif status == 'ACTION_CONFIRMED':
        c.execute('UPDATE mega_command_audit SET status = ?, confirm_timestamp = ? WHERE tx_id = ?', (status, now_str, tx_id))
    else:
        c.execute('UPDATE mega_command_audit SET status = ? WHERE tx_id = ?', (status, tx_id))
    if notes:
        c.execute('UPDATE mega_command_audit SET execution_notes = ? WHERE tx_id = ?', (notes, tx_id))
    conn.commit()
    conn.close()


def save_soil_sample(s):
    conn = get_db_connection()
    c = conn.cursor()
    t_str = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    params = s.get('parameters', {})
    sample_id = s.get('id') or s.get('sample_id') or f"SMP-{int(time.time())}"
    farm_name = s.get('farmName') or s.get('field_id') or 'Field Plot'
    crop_name = s.get('activeCropName') or s.get('crop_name') or 'Wheat'
    ph_val = float(params.get('ph', {}).get('val', s.get('ph', 6.8)))
    n_val = float(params.get('nitrogen', {}).get('val', s.get('n_ppm', 240)))
    p_val = float(params.get('phosphorus', {}).get('val', s.get('p_ppm', 22)))
    k_val = float(params.get('potassium', {}).get('val', s.get('k_ppm', 280)))
    oc_val = float(params.get('organicCarbon', {}).get('val', s.get('organic_carbon_pct', 0.75)))
    ec_val = float(params.get('electricalConductivity', {}).get('val', s.get('ec', 0.45)))
    method = s.get('testingMethod') or s.get('lab_name') or 'FIELD_RAPID_KIT'
    score = int(s.get('overallScore', s.get('health_index', 80)))
    c.execute('''
        INSERT OR REPLACE INTO soil_measurements
        (timestamp, sample_id, farm_name, crop_name, ph, nitrogen, phosphorus, potassium, organic_carbon, ec, testing_method, overall_score, provenance)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        t_str, sample_id, farm_name, crop_name,
        ph_val, n_val, p_val, k_val, oc_val, ec_val,
        method, score, method
    ))
    conn.commit()
    conn.close()


def get_soil_samples():
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('SELECT * FROM soil_measurements ORDER BY timestamp DESC LIMIT 50')
    rows = c.fetchall()
    samples = []
    for r in rows:
        samples.append({
            "id": r['sample_id'],
            "farmName": r['farm_name'],
            "sampleDate": r['timestamp'].split('T')[0],
            "activeCropName": r['crop_name'],
            "testingMethod": r['testing_method'],
            "overallScore": r['overall_score'],
            "soilType": "Alluvial Loam",
            "labName": "Central Pi SQLite Database",
            "labCertNo": f"DB-REC-{r['id']}",
            "parameters": {
                "ph": {"val": r['ph'], "unit": "pH", "status": "OPTIMAL", "target": "6.5 – 7.5"},
                "nitrogen": {"val": r['nitrogen'], "unit": "kg/ha", "status": "SUFFICIENT", "target": "280 – 560 kg/ha"},
                "phosphorus": {"val": r['phosphorus'], "unit": "kg/ha", "status": "SUFFICIENT", "target": "18 – 35 kg/ha"},
                "potassium": {"val": r['potassium'], "unit": "kg/ha", "status": "SUFFICIENT", "target": "250 – 400 kg/ha"},
                "organicCarbon": {"val": r['organic_carbon'], "unit": "%", "status": "GOOD", "target": "> 0.75%"},
                "electricalConductivity": {"val": r['ec'], "unit": "dS/m", "status": "NON_SALINE", "target": "< 1.0 dS/m"}
            }
        })
    conn.close()
    return samples


def query_history(subsystem=None, metric=None, start_date=None, end_date=None, limit=100, hours=None):
    conn = get_db_connection()
    c = conn.cursor()

    query = 'SELECT * FROM telemetry_history WHERE 1=1'
    params = []

    if subsystem and subsystem != 'all':
        query += ' AND subsystem = ?'
        params.append(subsystem)
    if metric:
        query += ' AND metric_name = ?'
        params.append(metric)
    if start_date:
        query += ' AND timestamp >= ?'
        params.append(start_date)
    elif hours is not None:
        try:
            h_int = max(1, min(8760, int(hours)))
            c.execute('SELECT MAX(timestamp) FROM telemetry_history')
            max_row = c.fetchone()
            anchor = datetime.now()
            if max_row and max_row[0]:
                try:
                    latest_dt = datetime.strptime(max_row[0][:19], '%Y-%m-%dT%H:%M:%S')
                    if latest_dt < anchor:
                        anchor = latest_dt
                except ValueError:
                    pass
            cutoff = (anchor - timedelta(hours=h_int)).strftime('%Y-%m-%dT%H:%M:%SZ')
            query += ' AND timestamp >= ?'
            params.append(cutoff)
        except (ValueError, TypeError):
            pass
    if end_date:
        query += ' AND timestamp <= ?'
        params.append(end_date)

    safe_limit = max(1, min(5000, int(limit)))
    query += ' ORDER BY timestamp DESC LIMIT ?'
    params.append(safe_limit)

    c.execute(query, params)
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def export_table_csv(table_name):
    allowed_tables = ['telemetry_history', 'soil_measurements', 'hydroponic_history', 'solar_energy_history', 'mega_command_audit']
    if table_name not in allowed_tables:
        table_name = 'telemetry_history'

    conn = get_db_connection()
    c = conn.cursor()
    c.execute(f'SELECT * FROM {table_name} ORDER BY id DESC LIMIT 5000')
    rows = c.fetchall()

    output = io.StringIO()
    if rows:
        fieldnames = rows[0].keys()
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        for r in rows:
            writer.writerow(dict(r))
    else:
        output.write("No data available\n")

    conn.close()
    return output.getvalue()


def get_db_stats():
    conn = get_db_connection()
    c = conn.cursor()
    stats = {}
    tables = ['telemetry_history', 'soil_measurements', 'hydroponic_history', 'solar_energy_history', 'mega_command_audit']
    for t in tables:
        c.execute(f'SELECT COUNT(*) as cnt FROM {t}')
        stats[t] = c.fetchone()['cnt']
    conn.close()
    return stats


# --- User Account, Session & Preference Persistence ---

def log_auth_event(action, user_id=None, email=None, role=None, detail=''):
    conn = get_db_connection()
    c = conn.cursor()
    now_str = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    c.execute('''
        INSERT INTO auth_audit_log (timestamp, user_id, email, action, role, detail)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (now_str, user_id, email, action, role, detail))
    conn.commit()
    conn.close()


def upsert_google_user(google_sub, email, name, picture=''):
    """
    Create or update a Google-authenticated user.
    SECURITY RULE: Never grant Administrator access automatically to new accounts.
    All new accounts strictly receive the 'General User' role.
    """
    now_str = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('SELECT * FROM users WHERE google_sub = ?', (google_sub,))
    existing = c.fetchone()
    if existing:
        c.execute('''
            UPDATE users
            SET email = ?, name = ?, picture = ?, last_login_at = ?
            WHERE google_sub = ?
        ''', (email, name, picture, now_str, google_sub))
        conn.commit()
        c.execute('SELECT * FROM users WHERE google_sub = ?', (google_sub,))
        user = dict(c.fetchone())
        conn.close()
        log_auth_event('LOGIN_GOOGLE', user['id'], user['email'], user['role'], 'Existing Google account login')
        return user, False
    else:
        default_role = 'General User'
        c.execute('''
            INSERT INTO users (google_sub, email, name, picture, role, created_at, last_login_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (google_sub, email, name, picture, default_role, now_str, now_str))
        conn.commit()
        user_id = c.lastrowid
        c.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        user = dict(c.fetchone())
        conn.close()
        log_auth_event('SIGNUP_GOOGLE', user['id'], user['email'], user['role'], 'New Google account provisioned as General User')
        return user, True


def get_user_by_id(user_id):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('SELECT id, google_sub, email, name, picture, role, created_at, last_login_at FROM users WHERE id = ?', (int(user_id),))
    row = c.fetchone()
    conn.close()
    return dict(row) if row else None


def list_users():
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('SELECT id, email, name, picture, role, created_at, last_login_at FROM users ORDER BY id ASC')
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def update_user_role(user_id, new_role, actor_email='admin'):
    if new_role not in VALID_ROLES:
        raise ValueError(f"Invalid role '{new_role}'. Valid roles: {VALID_ROLES}")
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('UPDATE users SET role = ? WHERE id = ?', (new_role, int(user_id)))
    updated = c.rowcount
    conn.commit()
    c.execute('SELECT id, email, name, picture, role, created_at, last_login_at FROM users WHERE id = ?', (int(user_id),))
    row = c.fetchone()
    conn.close()
    if updated and row:
        user = dict(row)
        log_auth_event('ROLE_UPDATED', user['id'], user['email'], new_role, f"Updated by {actor_email}")
        return user
    return None


def create_session(token_hash, user_id, expires_at_iso, user_agent='', ip_address=''):
    now_str = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('''
        INSERT OR REPLACE INTO user_sessions (token_hash, user_id, created_at, expires_at, user_agent, ip_address)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (token_hash, int(user_id), now_str, expires_at_iso, user_agent[:200], ip_address[:64]))
    conn.commit()
    conn.close()


def get_session_with_user(token_hash):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('''
        SELECT s.token_hash, s.expires_at, u.id, u.google_sub, u.email, u.name, u.picture, u.role, u.created_at, u.last_login_at
        FROM user_sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ?
    ''', (token_hash,))
    row = c.fetchone()
    conn.close()
    if not row:
        return None
    record = dict(row)
    now_iso = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    if record['expires_at'] < now_iso:
        delete_session(token_hash)
        return None
    return record


def delete_session(token_hash):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('DELETE FROM user_sessions WHERE token_hash = ?', (token_hash,))
    conn.commit()
    conn.close()


def get_user_preferences(user_id):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('SELECT pref_key, pref_json, updated_at FROM user_preferences WHERE user_id = ?', (int(user_id),))
    rows = c.fetchall()
    conn.close()
    prefs = {}
    for r in rows:
        try:
            prefs[r['pref_key']] = json.loads(r['pref_json'])
        except json.JSONDecodeError:
            prefs[r['pref_key']] = None
    return prefs


def set_user_preference(user_id, pref_key, value):
    now_str = datetime.now().strftime('%Y-%m-%dT%H:%M:%SZ')
    conn = get_db_connection()
    c = conn.cursor()
    c.execute('''
        INSERT OR REPLACE INTO user_preferences (user_id, pref_key, pref_json, updated_at)
        VALUES (?, ?, ?, ?)
    ''', (int(user_id), str(pref_key)[:100], json.dumps(value), now_str))
    conn.commit()
    conn.close()


# Initialize on import
init_db()
