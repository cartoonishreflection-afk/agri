"""
WSGI Application entrypoint for Render and Gunicorn.
Delegates directly to server.server.handle_http_request so WSGI and local dev server
maintain 100% API, Authentication, RBAC, Pi Hub, SQLite & Static Parity.
"""

import os
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from server.server import (
    handle_http_request,
    headers_from_wsgi_environ,
    call_gemini,
    get_sanitized_gemini_config,
    SYSTEM_INSTRUCTION,
    STATIC_ROOT,
    logger,
)


def application(environ, start_response):
    method = environ.get('REQUEST_METHOD', 'GET').upper()
    path = environ.get('PATH_INFO', '/')
    query_string = environ.get('QUERY_STRING', '')
    req_headers = headers_from_wsgi_environ(environ)

    try:
        content_length = int(environ.get('CONTENT_LENGTH', 0) or 0)
    except (ValueError, TypeError):
        content_length = 0

    post_body = environ['wsgi.input'].read(content_length) if content_length > 0 else b""
    client_ip = environ.get('HTTP_X_FORWARDED_FOR', environ.get('REMOTE_ADDR', '127.0.0.1')).split(',')[0].strip()

    status_code, status_reason, headers_list, body = handle_http_request(
        method=method,
        path=path,
        query_string=query_string,
        headers_raw=req_headers,
        post_body=post_body,
        client_ip=client_ip,
    )
    start_response(f"{status_code} {status_reason}", headers_list)
    return [body]


# Aliases so gunicorn finds it regardless of naming
app = application

if __name__ == '__main__':
    from server.server import run_server
    run_server()
