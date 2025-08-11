@echo off
setlocal enabledelayedexpansion

:: AdSellers Platform Log Viewer Script
:: This script helps you view and monitor log files

echo ========================================
echo    AdSellers Platform Log Viewer
echo ========================================
echo.

:: Get the directory where this script is located
set "SCRIPT_DIR=%~dp0"
:: Go up two levels to get to project root (from run/win to project root)
set "PROJECT_ROOT=%SCRIPT_DIR%../.."
set "LOG_DIR=%PROJECT_ROOT%\logs"

:: Check if logs directory exists
if not exist "%LOG_DIR%" (
    echo No logs directory found at: %LOG_DIR%
    echo Please run the AdSellers platform first to generate logs.
    pause
    exit /b 1
)

:: List available log files
echo Available log files:
echo.
set /a count=0
for %%f in ("%LOG_DIR%\*.log") do (
    set /a count+=1
    echo !count!. %%~nxf
    set "file!count!=%%f"
)

if %count%==0 (
    echo No log files found in: %LOG_DIR%
    echo Please run the AdSellers platform first to generate logs.
    pause
    exit /b 1
)

echo.
echo Options:
echo A. View all logs in real-time (tail -f equivalent)
echo B. View latest combined log
echo C. View latest error log
echo D. Open logs directory in Explorer
echo E. Clear old log files (keeps last 10)
echo.

:menu
set /p choice="Enter your choice (1-%count%, A, B, C, D, E, or Q to quit): "

if /i "%choice%"=="Q" goto :eof
if /i "%choice%"=="A" goto :tail_all
if /i "%choice%"=="B" goto :latest_combined
if /i "%choice%"=="C" goto :latest_error
if /i "%choice%"=="D" goto :open_explorer
if /i "%choice%"=="E" goto :cleanup_logs

:: Check if choice is a number
set /a num=%choice% 2>nul
if %num% gtr 0 if %num% leq %count% (
    echo.
    echo Viewing: !file%num%!
    echo ========================================
    type "!file%num%!"
    echo.
    echo ========================================
    pause
    goto :menu
)

echo Invalid choice. Please try again.
goto :menu

:tail_all
echo.
echo Monitoring all log files in real-time...
echo Press Ctrl+C to stop monitoring
echo ========================================
powershell -Command "Get-ChildItem '%LOG_DIR%\*.log' | ForEach-Object { Get-Content $_.FullName -Wait -Tail 10 }"
goto :menu

:latest_combined
echo.
echo Finding latest combined log...
for /f "delims=" %%f in ('dir "%LOG_DIR%\combined_*.log" /b /o-d 2^>nul') do (
    echo Viewing: %%f
    echo ========================================
    type "%LOG_DIR%\%%f"
    echo.
    echo ========================================
    pause
    goto :menu
)
echo No combined log files found.
pause
goto :menu

:latest_error
echo.
echo Finding latest error log...
for /f "delims=" %%f in ('dir "%LOG_DIR%\errors_*.log" /b /o-d 2^>nul') do (
    echo Viewing: %%f
    echo ========================================
    type "%LOG_DIR%\%%f"
    echo.
    echo ========================================
    pause
    goto :menu
)
echo No error log files found.
pause
goto :menu

:open_explorer
echo Opening logs directory in Explorer...
explorer "%LOG_DIR%"
goto :menu

:cleanup_logs
echo.
echo Cleaning up old log files (keeping last 10 of each type)...
echo.

:: Keep last 10 backend logs
set /a count=0
for /f "delims=" %%f in ('dir "%LOG_DIR%\backend_*.log" /b /o-d 2^>nul') do (
    set /a count+=1
    if !count! gtr 10 (
        echo Deleting old backend log: %%f
        del "%LOG_DIR%\%%f"
    )
)

:: Keep last 10 frontend logs
set /a count=0
for /f "delims=" %%f in ('dir "%LOG_DIR%\frontend_*.log" /b /o-d 2^>nul') do (
    set /a count+=1
    if !count! gtr 10 (
        echo Deleting old frontend log: %%f
        del "%LOG_DIR%\%%f"
    )
)

:: Keep last 10 combined logs
set /a count=0
for /f "delims=" %%f in ('dir "%LOG_DIR%\combined_*.log" /b /o-d 2^>nul') do (
    set /a count+=1
    if !count! gtr 10 (
        echo Deleting old combined log: %%f
        del "%LOG_DIR%\%%f"
    )
)

:: Keep last 10 error logs
set /a count=0
for /f "delims=" %%f in ('dir "%LOG_DIR%\errors_*.log" /b /o-d 2^>nul') do (
    set /a count+=1
    if !count! gtr 10 (
        echo Deleting old error log: %%f
        del "%LOG_DIR%\%%f"
    )
)

echo.
echo Cleanup completed!
pause
goto :menu
