@echo off
start "ShopKart Backend (8000)" "%~dp0backend\run.bat"
start "ShopKart Frontend (5173)" "%~dp0frontend\run.bat"
timeout /t 4 /nobreak >nul
start http://localhost:5173
