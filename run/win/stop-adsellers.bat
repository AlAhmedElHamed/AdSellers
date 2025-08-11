@echo off
setlocal enabledelayedexpansion

:: AdSellers Platform Shutdown Script
:: This script gracefully stops both frontend and backend servers

echo ========================================
echo   AdSellers Platform Shutdown Script
echo ========================================
echo.

:: Get the directory where this script is located
set "SCRIPT_DIR=%~dp0"
:: Go up two levels to get to project root (from run/win to project root)
set "PROJECT_ROOT=%SCRIPT_DIR%../.."
set "LOG_DIR=%PROJECT_ROOT%\run\logs"

:: Generate timestamp for log entry
for /f "tokens=2 delims==" %%a in ('wmic OS Get localdatetime /value') do set "dt=%%a"
set "YY=%dt:~2,2%" & set "YYYY=%dt:~0,4%" & set "MM=%dt:~4,2%" & set "DD=%dt:~6,2%"
set "HH=%dt:~8,2%" & set "Min=%dt:~10,2%" & set "Sec=%dt:~12,2%"
set "timestamp=%YYYY%-%MM%-%DD%_%HH%-%Min%-%Sec%"

set "SHUTDOWN_LOG=%LOG_DIR%\shutdown_%timestamp%.log"

echo Shutting down AdSellers Platform at %date% %time%
echo Shutdown Log: %SHUTDOWN_LOG%
echo.

:: Create shutdown log
echo ========================================= >> "%SHUTDOWN_LOG%"
echo AdSellers Platform Shutdown at %date% %time% >> "%SHUTDOWN_LOG%"
echo ========================================= >> "%SHUTDOWN_LOG%"

:: Check for running processes
echo Checking for running AdSellers processes...
echo Checking for running processes at %time% >> "%SHUTDOWN_LOG%"

:: Kill processes by window title
echo Stopping backend server...
taskkill /f /fi "WindowTitle eq AdSellers Backend*" >nul 2>&1
if errorlevel 1 (
    echo No backend server window found
    echo No backend server window found >> "%SHUTDOWN_LOG%"
) else (
    echo ✓ Backend server stopped
    echo Backend server stopped at %time% >> "%SHUTDOWN_LOG%"
)

echo Stopping frontend server...
taskkill /f /fi "WindowTitle eq AdSellers Frontend*" >nul 2>&1
if errorlevel 1 (
    echo No frontend server window found
    echo No frontend server window found >> "%SHUTDOWN_LOG%"
) else (
    echo ✓ Frontend server stopped
    echo Frontend server stopped at %time% >> "%SHUTDOWN_LOG%"
)

:: Also kill any Node.js processes running on ports 3000 and 5173
echo Checking for processes on ports 3000 and 5173...
echo Checking for port processes at %time% >> "%SHUTDOWN_LOG%"

:: Find and kill processes on port 3000 (backend)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000"') do (
    if not "%%a"=="" (
        echo Killing process %%a on port 3000
        echo Killing process %%a on port 3000 at %time% >> "%SHUTDOWN_LOG%"
        taskkill /f /pid %%a >nul 2>&1
    )
)

:: Find and kill processes on port 5173 (frontend Vite dev server)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173"') do (
    if not "%%a"=="" (
        echo Killing process %%a on port 5173
        echo Killing process %%a on port 5173 at %time% >> "%SHUTDOWN_LOG%"
        taskkill /f /pid %%a >nul 2>&1
    )
)

:: Verify ports are free
timeout /t 2 /nobreak >nul

echo.
echo Verifying shutdown...
netstat -an | findstr ":3000" >nul
if errorlevel 1 (
    echo ✓ Port 3000 is now free
    echo Port 3000 freed at %time% >> "%SHUTDOWN_LOG%"
) else (
    echo WARNING: Port 3000 may still be in use
    echo WARNING: Port 3000 still in use at %time% >> "%SHUTDOWN_LOG%"
)

netstat -an | findstr ":5173" >nul
if errorlevel 1 (
    echo ✓ Port 5173 is now free
    echo Port 5173 freed at %time% >> "%SHUTDOWN_LOG%"
) else (
    echo WARNING: Port 5173 may still be in use
    echo WARNING: Port 5173 still in use at %time% >> "%SHUTDOWN_LOG%"
)

echo.
echo ========================================
echo   AdSellers Platform Shutdown Complete
echo ========================================
echo All servers have been stopped.
echo Shutdown log saved to: %SHUTDOWN_LOG%
echo.

echo Shutdown completed at %time% >> "%SHUTDOWN_LOG%"

pause
exit /b 0
