@echo off
title AdSellers Simple Startup

echo ========================================
echo    AdSellers Simple Startup
echo ========================================
echo.

echo Starting AdSellers Platform...
echo.

echo Step 1: Starting Backend Server...
cd /d "C:\Users\alahm\Desktop\AdSellers"
start "Backend Server" cmd /k "npm run dev"

echo Step 2: Waiting 5 seconds...
timeout /t 5 /nobreak >nul

echo Step 3: Starting Frontend Server...
cd /d "C:\Users\alahm\Desktop\AdSellers\frontend"  
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo Both servers are starting!
echo ========================================
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Two new windows should have opened:
echo - "Backend Server" 
echo - "Frontend Server"
echo.
echo This window will stay open.
echo Press any key to exit (servers will keep running)...
pause
