@echo off
title AdSellers Platform Startup

echo ========================================
echo    AdSellers Platform Startup
echo ========================================
echo.

:: Get the directory where this script is located
set "SCRIPT_DIR=%~dp0"
:: Go up two levels to get to project root (from run/win to project root)
set "PROJECT_ROOT=%SCRIPT_DIR%../.."

echo Starting AdSellers Platform...
echo.

echo Step 1: Starting Backend Server...
cd /d "%PROJECT_ROOT%"
:: Set log file to run/logs directory
set "LOG_FILE=run/logs/app.log"
start "AdSellers Backend" cmd /k "set LOG_FILE=run/logs/app.log && npm run dev"

echo Step 2: Waiting 5 seconds for backend to initialize...
timeout /t 5 /nobreak >nul

echo Step 3: Starting Frontend Server...
cd /d "%PROJECT_ROOT%\frontend"
start "AdSellers Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo Both servers are starting!
echo ========================================
echo Backend: http://localhost:3000 (or check backend terminal)
echo Frontend: http://localhost:5173 (Vite dev server)
echo.
echo Two new windows should have opened:
echo - "AdSellers Backend" 
echo - "AdSellers Frontend"
echo.
echo This window will stay open.
echo Press any key to exit (servers will keep running)...
pause
