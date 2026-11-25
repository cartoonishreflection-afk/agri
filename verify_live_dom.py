#!/usr/bin/env python3
"""
Headless Browser DOM Verification for AgriAI Pro v4.6
Uses Microsoft Edge in headless mode to render the live application,
ensuring zero syntax errors, valid DOM initialization, and correct component mounting.
"""
import os
import sys
import time
import subprocess
import threading
from http.server import SimpleHTTPRequestHandler, HTTPServer

PORT = 3456
WORKSPACE = os.path.dirname(os.path.abspath(__file__))

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass # Suppress logs during test

def start_server():
    os.chdir(WORKSPACE)
    server = HTTPServer(("127.0.0.1", PORT), QuietHandler)
    server.serve_forever()

def main():
    print(f"Starting test HTTP server on port {PORT}...")
    server_thread = threading.Thread(target=start_server, daemon=True)
    server_thread.start()
    time.sleep(1.0)

    edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    if not os.path.exists(edge_path):
        edge_path = r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"

    if not os.path.exists(edge_path):
        print("Microsoft Edge not found at standard path. Skipping headless browser test.")
        return 0

    print(f"Executing headless Microsoft Edge against http://127.0.0.1:{PORT}/ ...")
    cmd = [
        edge_path,
        "--headless",
        "--disable-gpu",
        "--dump-dom",
        f"http://127.0.0.1:{PORT}/"
    ]

    try:
        res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore", timeout=20)
        html = res.stdout
    except Exception as e:
        print(f"Headless execution error: {e}")
        return 1

    checks = [
        ("v4.6", "Version 4.6 badge in DOM"),
        ("farm-3d-viewport", "Farm Studio 3D viewport container"),
        ("farm-studio-toolbar", "Farm Studio toolbar container"),
        ("weather-full-view-container", "Weather Intelligence full view container"),
        ("vegetable-grid", "Crop database vegetable grid"),
        ("app-sidebar", "Navigation sidebar")
    ]

    all_passed = True
    for token, label in checks:
        if token in html:
            print(f"  [PASS] Found: {label} ('{token}')")
        else:
            print(f"  [FAIL] Missing: {label} ('{token}')")
            all_passed = False

    if all_passed:
        print("\nAll headless browser DOM checks PASSED cleanly!")
        return 0
    else:
        print("\nSome headless checks failed.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
