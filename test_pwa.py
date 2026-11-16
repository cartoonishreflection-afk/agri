#!/usr/bin/env python3
"""
AgriAI Pro — PWA Test Suite
Tests that PWA assets are served correctly and index.html contains required elements.
Run from any directory:  python test_pwa.py [base_url]
Default base_url: http://localhost:3000
"""
import sys
import json
import unittest
import urllib.request

BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://localhost:3000'


def fetch(path, timeout=10):
    """Return (status, content_type, body_bytes) or raise."""
    url = BASE + path
    req = urllib.request.Request(url, headers={'User-Agent': 'AgriAI-PWA-Test/1.0'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, r.headers.get('Content-Type', ''), r.read()


class TestManifest(unittest.TestCase):
    """manifest.webmanifest is served correctly."""

    @classmethod
    def setUpClass(cls):
        cls.status, cls.ct, cls.body = fetch('/manifest.webmanifest')
        cls.data = json.loads(cls.body)

    def test_manifest_http_200(self):
        self.assertEqual(self.status, 200)

    def test_manifest_mime_type(self):
        self.assertIn('application/manifest+json', self.ct,
                      f'Expected application/manifest+json, got: {self.ct}')

    def test_manifest_has_name(self):
        self.assertIn('name', self.data)
        self.assertTrue(self.data['name'].strip())

    def test_manifest_has_short_name(self):
        self.assertIn('short_name', self.data)

    def test_manifest_has_icons(self):
        self.assertIn('icons', self.data)
        self.assertIsInstance(self.data['icons'], list)
        self.assertGreater(len(self.data['icons']), 0)

    def test_manifest_has_192_icon(self):
        sizes = [i.get('sizes', '') for i in self.data.get('icons', [])]
        self.assertIn('192x192', sizes)

    def test_manifest_has_512_icon(self):
        sizes = [i.get('sizes', '') for i in self.data.get('icons', [])]
        self.assertIn('512x512', sizes)

    def test_manifest_display_standalone(self):
        self.assertEqual(self.data.get('display'), 'standalone')

    def test_manifest_has_start_url(self):
        self.assertIn('start_url', self.data)

    def test_manifest_has_theme_color(self):
        self.assertIn('theme_color', self.data)


class TestServiceWorker(unittest.TestCase):
    """sw.js is served correctly and contains safety rules."""

    @classmethod
    def setUpClass(cls):
        cls.status, cls.ct, cls.body = fetch('/sw.js')
        cls.text = cls.body.decode('utf-8', errors='replace')

    def test_sw_http_200(self):
        self.assertEqual(self.status, 200)

    def test_sw_mime_javascript(self):
        self.assertIn('javascript', self.ct.lower(),
                      f'Expected JS MIME type, got: {self.ct}')

    def test_sw_bypasses_api_routes(self):
        self.assertIn("/api/", self.text,
                      "sw.js must explicitly bypass /api/ routes")
        self.assertIn("pathname.startsWith('/api/')", self.text,
                      "sw.js must check pathname.startsWith('/api/')")

    def test_sw_has_install_event(self):
        self.assertIn("'install'", self.text)

    def test_sw_has_activate_event(self):
        self.assertIn("'activate'", self.text)

    def test_sw_has_fetch_event(self):
        self.assertIn("'fetch'", self.text)

    def test_sw_does_not_cache_ws(self):
        self.assertIn('ws://', self.text,
                      "sw.js must guard against WebSocket interception")

    def test_sw_cache_name_defined(self):
        self.assertIn('CACHE_NAME', self.text)

    def test_sw_has_skip_waiting(self):
        self.assertIn('skipWaiting', self.text)


class TestPWAScript(unittest.TestCase):
    """js/pwa.js is served correctly."""

    @classmethod
    def setUpClass(cls):
        cls.status, cls.ct, cls.body = fetch('/js/pwa.js')
        cls.text = cls.body.decode('utf-8', errors='replace')

    def test_pwa_js_http_200(self):
        self.assertEqual(self.status, 200)

    def test_pwa_js_mime(self):
        self.assertIn('javascript', self.ct.lower())

    def test_pwa_js_registers_sw(self):
        self.assertIn("serviceWorker.register", self.text)

    def test_pwa_js_handles_offline(self):
        self.assertIn("'offline'", self.text)

    def test_pwa_js_handles_online(self):
        self.assertIn("'online'", self.text)

    def test_pwa_js_handles_install_prompt(self):
        self.assertIn('beforeinstallprompt', self.text)


class TestIcons(unittest.TestCase):
    """PWA icons are served correctly."""

    def _check_icon(self, path):
        status, ct, body = fetch(path)
        self.assertEqual(status, 200, f'HTTP {status} for {path}')
        self.assertIn('image/png', ct, f'Expected image/png for {path}, got {ct}')
        self.assertGreater(len(body), 100, f'Icon {path} body is suspiciously small')
        # PNG magic bytes
        self.assertEqual(body[:4], b'\x89PNG', f'{path} does not start with PNG magic bytes')

    def test_icon_192(self):
        self._check_icon('/icons/icon-192.png')

    def test_icon_512(self):
        self._check_icon('/icons/icon-512.png')

    def test_apple_touch_icon(self):
        self._check_icon('/icons/apple-touch-icon.png')


class TestIndexHTMLPWA(unittest.TestCase):
    """index.html contains required PWA markup."""

    @classmethod
    def setUpClass(cls):
        cls.status, cls.ct, cls.body = fetch('/')
        cls.html = cls.body.decode('utf-8', errors='replace')

    def test_index_http_200(self):
        self.assertEqual(self.status, 200)

    def test_index_has_manifest_link(self):
        self.assertIn('rel="manifest"', self.html)

    def test_index_has_theme_color_meta(self):
        self.assertIn('theme-color', self.html)

    def test_index_has_apple_touch_icon(self):
        self.assertIn('apple-touch-icon', self.html)

    def test_index_has_pwa_offline_banner(self):
        self.assertIn('pwa-offline-banner', self.html)

    def test_index_has_pwa_install_btn(self):
        self.assertIn('pwa-install-btn', self.html)

    def test_index_includes_pwa_js(self):
        self.assertIn('pwa.js', self.html)

    def test_index_has_apple_web_app_capable(self):
        self.assertIn('apple-mobile-web-app-capable', self.html)


if __name__ == '__main__':
    # Strip our custom BASE argument so unittest doesn't see it
    if len(sys.argv) > 1 and sys.argv[1].startswith('http'):
        sys.argv.pop(1)
    print(f'Running PWA tests against: {BASE}\n')
    unittest.main(verbosity=2)
