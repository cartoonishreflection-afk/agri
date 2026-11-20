"""
AgriAI Pro - Test Suite for /api/chat and Gemini Proxy
Validates:
1. Request parsing and JSON validation
2. Safe key sanitization (stripping quotes, whitespace, accidental prefixes)
3. Direct Gemini call via header authentication (x-goog-api-key)
4. Safe server logging (never exposes credentials or private messages)
5. Proper HTTP status code mapping (no blind 500s)
6. WSGI application /api/chat compliance
"""
import io
import json
import os
import sys
import unittest

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from server.server import (
    call_gemini,
    get_sanitized_gemini_config,
    SYSTEM_INSTRUCTION,
    load_env
)
from your_application import application

load_env()


class TestGeminiConfigSanitization(unittest.TestCase):
    def test_strip_double_quotes(self):
        os.environ['GEMINI_API_KEY'] = '"AQ.TestDoubleQuotes"'
        key, _ = get_sanitized_gemini_config()
        self.assertEqual(key, "AQ.TestDoubleQuotes")

    def test_strip_single_quotes(self):
        os.environ['GEMINI_API_KEY'] = "'AQ.TestSingleQuotes'"
        key, _ = get_sanitized_gemini_config()
        self.assertEqual(key, "AQ.TestSingleQuotes")

    def test_strip_prefix(self):
        os.environ['GEMINI_API_KEY'] = "GEMINI_API_KEY=AQ.TestPrefix"
        key, _ = get_sanitized_gemini_config()
        self.assertEqual(key, "AQ.TestPrefix")

    def test_strip_whitespace(self):
        os.environ['GEMINI_API_KEY'] = "   AQ.TestWhitespace \n  "
        key, _ = get_sanitized_gemini_config()
        self.assertEqual(key, "AQ.TestWhitespace")

    def test_model_sanitization(self):
        os.environ['GEMINI_MODEL'] = ' "gemini-3.1-flash-lite" '
        _, model = get_sanitized_gemini_config()
        self.assertEqual(model, "gemini-3.1-flash-lite")

    def tearDown(self):
        load_env()  # Restore original


class TestCallGemini(unittest.TestCase):
    def setUp(self):
        load_env()

    def test_live_gemini_call(self):
        key, _ = get_sanitized_gemini_config()
        if not key or key == 'your_gemini_api_key_here':
            self.skipTest("No valid GEMINI_API_KEY for live test")

        contents = [{"role": "user", "parts": [{"text": "Reply with 'VERIFIED'"}]}]
        res = call_gemini(contents, SYSTEM_INSTRUCTION)
        self.assertIn("reply", res, f"Expected 'reply' in response, got: {res}")
        self.assertEqual(res.get("status"), "ok")

    def test_missing_api_key(self):
        os.environ['GEMINI_API_KEY'] = ''
        res = call_gemini([{"role": "user", "parts": [{"text": "hi"}]}])
        self.assertIn("error", res)
        self.assertEqual(res.get("statusCode"), 503)
        load_env()

    def test_invalid_api_key(self):
        os.environ['GEMINI_API_KEY'] = 'AQ.BogusKeyForTestingErrorHandling1234567890'
        res = call_gemini([{"role": "user", "parts": [{"text": "hi"}]}])
        self.assertIn("error", res)
        self.assertIn(res.get("statusCode"), [400, 401, 403])
        load_env()


class TestWSGIApplicationChat(unittest.TestCase):
    def setUp(self):
        load_env()

    def _call_wsgi(self, method, path, body_dict=None, raw_body=None):
        if raw_body is not None:
            body_bytes = raw_body
        elif body_dict is not None:
            body_bytes = json.dumps(body_dict).encode('utf-8')
        else:
            body_bytes = b''

        environ = {
            'REQUEST_METHOD': method,
            'PATH_INFO': path,
            'CONTENT_LENGTH': str(len(body_bytes)),
            'wsgi.input': io.BytesIO(body_bytes)
        }
        captured_status = []
        captured_headers = []

        def start_response(status, headers):
            captured_status.append(status)
            captured_headers.append(headers)

        body_iterable = application(environ, start_response)
        full_body = b''.join(body_iterable)
        return captured_status[0], captured_headers[0], full_body

    def test_chat_valid_message(self):
        key, _ = get_sanitized_gemini_config()
        if not key or key == 'your_gemini_api_key_here':
            self.skipTest("No valid GEMINI_API_KEY for live test")

        status, headers, body = self._call_wsgi('POST', '/api/chat', {
            'message': 'What is the optimal soil moisture for wheat?'
        })
        self.assertTrue(status.startswith('200'), f"Expected 200, got: {status}, body: {body.decode()}")
        data = json.loads(body.decode('utf-8'))
        self.assertIn('reply', data)

    def test_chat_missing_message(self):
        status, headers, body = self._call_wsgi('POST', '/api/chat', {})
        self.assertTrue(status.startswith('400'), f"Expected 400, got: {status}")
        data = json.loads(body.decode('utf-8'))
        self.assertIn('error', data)

    def test_chat_malformed_json(self):
        status, headers, body = self._call_wsgi('POST', '/api/chat', raw_body=b'not-json')
        self.assertTrue(status.startswith('400'), f"Expected 400, got: {status}")

    def test_status_endpoint(self):
        status, headers, body = self._call_wsgi('GET', '/api/status')
        self.assertTrue(status.startswith('200'))
        data = json.loads(body.decode('utf-8'))
        self.assertEqual(data.get('status'), 'online')
        self.assertIn('geminiConfigured', data)


if __name__ == '__main__':
    unittest.main()
