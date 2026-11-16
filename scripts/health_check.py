#!/usr/bin/env python3
"""
AgriAI Pro — Multi-Platform Health Check
Usage:
  python scripts/health_check.py                       # check localhost:3000
  python scripts/health_check.py http://192.168.1.37:3000  # check LAN
"""
import urllib.request
import json
import sys
import time

BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://localhost:3000'
print(f'\n🌿 AgriAI Pro Health Check')
print(f'   Target: {BASE}\n')

checks = [
    ('Homepage (index.html)',      f'{BASE}/',                       'text/html',               None),
    ('API status',                 f'{BASE}/api/status',             'application/json',        'status'),
    ('PWA Manifest',               f'{BASE}/manifest.webmanifest',   'application/manifest+json', None),
    ('Service Worker (sw.js)',     f'{BASE}/sw.js',                  'application/javascript',  None),
    ('PWA script (pwa.js)',        f'{BASE}/js/pwa.js',              'application/javascript',  None),
    ('Icon 192px',                 f'{BASE}/icons/icon-192.png',     'image/png',               None),
    ('Icon 512px',                 f'{BASE}/icons/icon-512.png',     'image/png',               None),
    ('Apple Touch Icon',           f'{BASE}/icons/apple-touch-icon.png', 'image/png',           None),
    ('App CSS',                    f'{BASE}/css/style.css',          'text/css',                None),
]

passed = 0
warnings = []

for label, url, expected_ct, json_key in checks:
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'AgriAI-HealthCheck/1.0'})
        with urllib.request.urlopen(req, timeout=10) as r:
            status = r.status
            ct = r.headers.get('Content-Type', '').split(';')[0].strip()
            body = r.read(512)

            ct_ok = expected_ct in ct
            status_ok = status == 200

            # Extra JSON validation for /api/status
            json_ok = True
            if json_key and status_ok:
                try:
                    data = json.loads(body)
                    json_ok = json_key in data
                except Exception:
                    json_ok = False

            ok = status_ok and ct_ok and json_ok
            icon = '✅' if ok else '⚠️ '
            ct_note = f'[{ct}]' if ct_ok else f'[got: {ct} expected: {expected_ct}]'
            print(f'  {icon} {label:<35} HTTP {status} {ct_note}')

            if ok:
                passed += 1
            else:
                warnings.append(f'{label}: status={status}, ct={ct}')

    except Exception as e:
        print(f'  ❌ {label:<35} ERROR: {e}')
        warnings.append(f'{label}: {e}')

# Extra content checks
print('\n  Content checks:')
content_checks = [
    ('manifest.webmanifest has "name" field',       f'{BASE}/manifest.webmanifest', b'"name"'),
    ('manifest.webmanifest has "icons" field',      f'{BASE}/manifest.webmanifest', b'"icons"'),
    ('sw.js bypasses /api/ routes',                 f'{BASE}/sw.js',               b"pathname.startsWith('/api/')"),
    ('index.html has manifest link',                f'{BASE}/',                    b'rel="manifest"'),
    ('index.html has offline banner',               f'{BASE}/',                    b'pwa-offline-banner'),
    ('index.html has install button',               f'{BASE}/',                    b'pwa-install-btn'),
]

content_passed = 0
for label, url, needle in content_checks:
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'AgriAI-HealthCheck/1.0'})
        with urllib.request.urlopen(req, timeout=10) as r:
            body = r.read()
            found = needle in body
            icon = '✅' if found else '❌'
            print(f'    {icon} {label}')
            if found:
                content_passed += 1
            else:
                warnings.append(f'Content check failed: {label}')
    except Exception as e:
        print(f'    ❌ {label} — ERROR: {e}')
        warnings.append(f'Content check error: {label}: {e}')

total = len(checks) + len(content_checks)
total_passed = passed + content_passed

print(f'\n{"─"*55}')
print(f'  Result: {total_passed}/{total} checks passed')
if warnings:
    print(f'\n  Warnings / Failures:')
    for w in warnings:
        print(f'    • {w}')
print()

sys.exit(0 if total_passed == total else 1)
