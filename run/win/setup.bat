@echo off
setlocal enabledelayedexpansion

:: AdSellers Platform Universal Setup Script (Windows)
:: This script sets up the AdSellers platform after downloading from GitHub

:: Set window title and colors
title AdSellers Platform Setup
color 0A

echo ========================================
echo    AdSellers Platform Setup (Windows)
echo ========================================
echo.
echo [INFO] Welcome to AdSellers Platform Setup!
echo [INFO] This script will prepare your system for development.
echo.
echo [OPTION] Choose setup method:
echo   1. Node.js Universal Setup (Recommended)
echo   2. Windows Native Setup
echo.
set /p "choice=Enter your choice (1 or 2): "
echo.

if "%choice%"=="1" (
    echo [INFO] Launching Node.js Universal Setup...
    node ../setup-simple.js
    if errorlevel 1 (
        echo [ERROR] Node.js setup failed, falling back to Windows setup
        echo.
    ) else (
        echo [SUCCESS] Setup completed successfully!
        pause
        exit /b 0
    )
)

echo [INFO] Using Windows Native Setup...
echo.

:: Set project root directory
set "PROJECT_ROOT=%~dp0..\.."
set "FRONTEND_DIR=%PROJECT_ROOT%\frontend"
set "RUN_DIR=%~dp0.."
set "LOG_DIR=%RUN_DIR%\logs"

echo [INFO] Project root: %PROJECT_ROOT%
echo [INFO] Frontend directory: %FRONTEND_DIR%
echo [INFO] Run directory: %RUN_DIR%
echo.

:: Create logs directory
if not exist "%LOG_DIR%" (
    mkdir "%LOG_DIR%"
    echo [SUCCESS] Created logs directory
)

:: Check if we're in the right directory
if not exist "%PROJECT_ROOT%\package.json" (
    echo [ERROR] Cannot find package.json in project root
    echo [ERROR] Please run this script from the AdSellers/run directory
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%\package.json" (
    echo [ERROR] Cannot find frontend package.json
    echo [ERROR] Please ensure the frontend directory exists
    pause
    exit /b 1
)

echo [SUCCESS] Project structure validated
echo.

:: Check system requirements
echo [INFO] Checking system requirements...
echo.

:: Check if Node.js is installed
echo [CHECK] Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo.
    echo [INSTALL] Please install Node.js from: https://nodejs.org/
    echo [INSTALL] Recommended version: LTS (Long Term Support)
    echo.
    echo After installing Node.js, run this setup script again.
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo [SUCCESS] Node.js !NODE_VERSION! is installed
)

:: Check if npm is installed
echo [CHECK] npm installation...
npm --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed!
    echo [ERROR] npm should come with Node.js installation
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo [SUCCESS] npm !NPM_VERSION! is installed
)

echo.
echo [INFO] System requirements check completed!
echo.

:: Install backend dependencies
echo [INSTALL] Installing backend dependencies...
echo [INFO] This may take a few minutes...
cd /d "%PROJECT_ROOT%"
npm install
if errorlevel 1 (
    echo [ERROR] Failed to install backend dependencies
    echo [ERROR] Please check your internet connection and try again
    pause
    exit /b 1
)
echo [SUCCESS] Backend dependencies installed
echo.

:: Install frontend dependencies
echo [INSTALL] Installing frontend dependencies...
echo [INFO] This may take a few minutes...
cd /d "%FRONTEND_DIR%"
npm install
if errorlevel 1 (
    echo [ERROR] Failed to install frontend dependencies
    echo [ERROR] Please check your internet connection and try again
    pause
    exit /b 1
)
echo [SUCCESS] Frontend dependencies installed
echo.

:: Generate Prisma client (if Prisma is used)
echo [SETUP] Setting up database...
cd /d "%PROJECT_ROOT%"
if exist "prisma\schema.prisma" (
    echo [INFO] Found Prisma schema, generating client...
    npx prisma generate
    if errorlevel 1 (
        echo [WARNING] Prisma client generation failed
        echo [WARNING] You may need to run 'npx prisma generate' manually later
    ) else (
        echo [SUCCESS] Prisma client generated
    )
) else (
    echo [INFO] No Prisma schema found, skipping database setup
)
echo.

:: Create environment file if it doesn't exist
echo [SETUP] Checking environment configuration...
if not exist "%PROJECT_ROOT%\.env" (
    if exist "%PROJECT_ROOT%\.env.example" (
        echo [INFO] Creating .env file from .env.example...
        copy "%PROJECT_ROOT%\.env.example" "%PROJECT_ROOT%\.env" >nul
        echo [SUCCESS] .env file created
        echo [WARNING] Please review and update .env file with your configuration
    ) else (
        echo [WARNING] No .env.example found
        echo [WARNING] You may need to create .env file manually
    )
) else (
    echo [SUCCESS] .env file already exists
)
echo.

:: Test the setup
echo [TEST] Testing the setup...
echo [INFO] Checking if we can start the servers...
echo.

:: Quick test - try to run backend for a few seconds
echo [TEST] Testing backend startup...
cd /d "%PROJECT_ROOT%"
timeout /t 1 /nobreak >nul
start /min "Test Backend" cmd /c "npm run dev > nul 2>&1"
timeout /t 5 /nobreak >nul

:: Check if backend started
netstat -an | findstr ":5000" >nul
if errorlevel 1 (
    echo [WARNING] Backend test startup failed
    echo [WARNING] This might be normal - some configurations need manual setup
) else (
    echo [SUCCESS] Backend test startup successful
    :: Kill the test process
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5000"') do (
        taskkill /f /pid %%a >nul 2>&1
    )
)

echo.
echo ========================================
echo    AdSellers Platform Setup Complete!
echo ========================================
echo.
echo [SUCCESS] Setup completed successfully!
echo.
echo [NEXT STEPS] You can now start AdSellers:
echo.
echo   Windows Users:
echo   1. Navigate to: %RUN_DIR%\win
echo   2. Double-click: start-adsellers.bat
echo.
echo   Or run from command line:
echo   cd "%RUN_DIR%\win"
echo   start-adsellers.bat
echo.
echo [ACCESS] Once started, access your platform at:
echo   - Frontend: http://localhost:3000
echo   - Backend:  http://localhost:5000
echo.
echo [DOCS] For more information, see:
echo   - %RUN_DIR%\README.md
echo   - %RUN_DIR%\CROSS-PLATFORM-GUIDE.md
echo.
echo [SUPPORT] If you encounter issues:
echo   1. Check the logs in: %LOG_DIR%
echo   2. Review the troubleshooting guide in README.md
echo   3. Ensure all dependencies are properly installed
echo.
echo Happy coding with AdSellers! 🚀
echo.
pause
exit /b 0
