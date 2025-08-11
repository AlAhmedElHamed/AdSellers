#!/bin/bash

# AdSellers Platform Startup Script for macOS
# This script starts both frontend and backend servers

# Set colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Set script title
echo -e "${GREEN}========================================"
echo -e "   AdSellers Platform Startup (macOS)"
echo -e "========================================${NC}"
echo ""

echo -e "${CYAN}[INFO] Starting AdSellers Platform...${NC}"
echo -e "${CYAN}[INFO] This terminal will remain open for monitoring${NC}"
echo ""

# Set project paths
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
LOG_DIR="$PROJECT_ROOT/run/logs"

echo -e "${BLUE}[DEBUG] Project root: $PROJECT_ROOT${NC}"
echo -e "${BLUE}[DEBUG] Frontend dir: $FRONTEND_DIR${NC}"
echo -e "${BLUE}[DEBUG] Log dir: $LOG_DIR${NC}"
echo ""

# Create logs directory if it doesn't exist
if [ ! -d "$LOG_DIR" ]; then
    mkdir -p "$LOG_DIR"
    echo -e "${YELLOW}Created logs directory: $LOG_DIR${NC}"
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}[ERROR] Node.js is not installed or not in PATH${NC}"
    echo -e "${YELLOW}[INFO] Please install Node.js from https://nodejs.org/${NC}"
    echo ""
    read -p "Press Enter to exit..."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}[ERROR] npm is not installed or not in PATH${NC}"
    echo -e "${YELLOW}[INFO] Please install npm${NC}"
    echo ""
    read -p "Press Enter to exit..."
    exit 1
fi

echo -e "${GREEN}[SUCCESS] Node.js version: $(node --version)${NC}"
echo -e "${GREEN}[SUCCESS] npm version: $(npm --version)${NC}"
echo ""

# Navigate to project root
if [ ! -d "$PROJECT_ROOT" ]; then
    echo -e "${RED}[ERROR] Cannot find project root: $PROJECT_ROOT${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi

cd "$PROJECT_ROOT"

echo -e "${CYAN}[INFO] Checking project dependencies...${NC}"

# Check if backend node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}[INFO] Installing backend dependencies...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}[ERROR] Failed to install backend dependencies${NC}"
        read -p "Press Enter to exit..."
        exit 1
    fi
    echo -e "${GREEN}[SUCCESS] Backend dependencies installed${NC}"
fi

# Check if frontend node_modules exists
if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    echo -e "${YELLOW}[INFO] Installing frontend dependencies...${NC}"
    cd "$FRONTEND_DIR"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}[ERROR] Failed to install frontend dependencies${NC}"
        read -p "Press Enter to exit..."
        exit 1
    fi
    echo -e "${GREEN}[SUCCESS] Frontend dependencies installed${NC}"
    cd "$PROJECT_ROOT"
fi

echo ""
echo -e "${CYAN}[INFO] Starting servers...${NC}"

# Generate timestamp for log files
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
BACKEND_LOG="$LOG_DIR/backend_$TIMESTAMP.log"
FRONTEND_LOG="$LOG_DIR/frontend_$TIMESTAMP.log"

echo -e "${BLUE}Backend Log: $BACKEND_LOG${NC}"
echo -e "${BLUE}Frontend Log: $FRONTEND_LOG${NC}"
echo ""

# Start backend server in new terminal
echo -e "${CYAN}[INFO] Starting backend server (Node.js/Express)...${NC}"
osascript -e "tell application \"Terminal\" to do script \"cd '$PROJECT_ROOT' && echo 'Starting AdSellers Backend Server...' && npm run dev 2>&1 | tee '$BACKEND_LOG'\""

# Wait for backend to start
echo -e "${CYAN}[INFO] Waiting for backend to initialize...${NC}"
sleep 5

# Start frontend server in new terminal
echo -e "${CYAN}[INFO] Starting frontend server (React/Vite)...${NC}"
osascript -e "tell application \"Terminal\" to do script \"cd '$FRONTEND_DIR' && echo 'Starting AdSellers Frontend Server...' && npm run dev 2>&1 | tee '$FRONTEND_LOG'\""

# Wait for servers to initialize
echo ""
echo -e "${CYAN}[INFO] Waiting for servers to initialize...${NC}"
echo -e "${CYAN}[INFO] This may take 10-15 seconds...${NC}"
sleep 12

# Check if backend is running (port 3000)
echo -e "${CYAN}[INFO] Checking backend server status...${NC}"
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo -e "${GREEN}[SUCCESS] ✓ Backend server is running on port 3000${NC}"
else
    echo -e "${YELLOW}[WARNING] Backend server may not be running on port 3000${NC}"
    echo -e "${YELLOW}[WARNING] Check backend terminal for details${NC}"
fi

# Check if frontend is running (port 5173)
echo -e "${CYAN}[INFO] Checking frontend server status...${NC}"
if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null ; then
    echo -e "${GREEN}[SUCCESS] ✓ Frontend server is running on port 5173${NC}"
else
    echo -e "${YELLOW}[WARNING] Frontend server may not be running on port 5173${NC}"
    echo -e "${YELLOW}[WARNING] Check frontend terminal for details${NC}"
fi

echo ""
echo -e "${GREEN}========================================"
echo -e "   AdSellers Platform Status"
echo -e "========================================${NC}"
echo -e "${BLUE}[ACCESS] Backend Server: http://localhost:3000${NC}"
echo -e "${BLUE}[ACCESS] Frontend Server: http://localhost:5173${NC}"
echo -e "${BLUE}[LOGS] Logs Directory: $LOG_DIR${NC}"
echo ""
echo -e "${CYAN}[CONTROLS] Available Commands:${NC}"
echo -e "  - Press 'o' + Enter to open frontend in browser"
echo -e "  - Press 'l' + Enter to view logs directory"
echo -e "  - Press 's' + Enter to stop servers"
echo -e "  - Press 'q' + Enter to quit (keeps servers running)"
echo -e "  - Press Ctrl+C to force quit"
echo -e "${GREEN}========================================${NC}"
echo ""

# Interactive menu loop
while true; do
    read -p "[o]pen browser, [l]ogs, [s]top, [q]uit: " choice
    case $choice in
        [Oo]* )
            echo ""
            echo -e "${CYAN}[INFO] Opening frontend in browser...${NC}"
            open "http://localhost:5173"
            ;;
        [Ll]* )
            echo ""
            echo -e "${CYAN}[INFO] Opening logs directory...${NC}"
            open "$LOG_DIR"
            ;;
        [Ss]* )
            echo ""
            echo -e "${YELLOW}[INFO] Stopping all servers...${NC}"
            "$PROJECT_ROOT/run/mac/stop-adsellers.sh"
            echo -e "${GREEN}[INFO] Servers stopped. Exiting...${NC}"
            exit 0
            ;;
        [Qq]* )
            echo ""
            echo -e "${GREEN}[INFO] Keeping servers running in background.${NC}"
            echo -e "${GREEN}[INFO] Use stop-adsellers.sh to stop them later.${NC}"
            echo -e "${BLUE}[INFO] Frontend: http://localhost:5173${NC}"
            echo -e "${BLUE}[INFO] Backend: http://localhost:3000${NC}"
            echo ""
            read -p "Press Enter to exit..."
            exit 0
            ;;
        * )
            echo -e "${RED}[ERROR] Invalid choice. Please enter o, l, s, or q.${NC}"
            ;;
    esac
done
