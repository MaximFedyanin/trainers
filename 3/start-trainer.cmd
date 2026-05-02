@echo off
cd /d "%~dp0"
start "History trainer server" /min node serve.js 8173
timeout /t 1 /nobreak >nul
start "" "http://127.0.0.1:8173/"
