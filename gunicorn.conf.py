import os

# Render automatically provides $PORT (typically 10000).
# Gunicorn MUST bind to 0.0.0.0:$PORT so Render's public router can connect.
port = os.environ.get("PORT", "10000")
bind = f"0.0.0.0:{port}"
workers = 2
timeout = 120
accesslog = "-"
errorlog = "-"
