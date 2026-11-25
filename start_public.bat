@echo off
title AgriAI Pro - Public Web Launcher
echo ========================================================
echo   Starting AgriAI Pro v4.5 with Global Public Access
echo ========================================================

start /b python server\server.py
timeout /t 2 /nobreak >nul

echo Starting Cloudflare Secure Public Tunnel...
"C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --url http://localhost:3000

pause
