#!/bin/bash

# AdSellers Platform Shutdown Script for macOS
# This script gracefully stops both frontend and backend servers

# Set colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================"
echo -e "  AdSellers Platform Shutdown (macOS)"
echo -e "========================================${NC}"
echo ""

# Set project paths
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LOG_DIR="$PROJECT_ROOT/run/logs"

echo -e "${CYAN}Shutting down AdSellers Platform at $(date)${NC}"
echo -e "${BLUE}Shutdown will be logged to: $LOG_DIR${NC}"
echo ""

# Generate timestamp for log entry
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
SHUTDOWN_LOG="$LOG_DIR/shutdown_$TIMESTAMP.log"

# Create shutdown log
echo "=========================================" >> "$SHUTDOWN_LOG"
echo "AdSellers Platform Shutdown at $(date)" >> "$SHUTDOWN_LOG"
echo "=========================================" >> "$SHUTDOWN_LOG"

echo -e "${CYAN}[INFO] Checking for running AdSellers processes...${NC}"
echo "Checking for running processes at $(date)" >> "$SHUTDOWN_LOG"

# Find and kill processes on port 3000 (backend)
echo -e "${CYAN}[INFO] Stopping backend server (port 3000)...${NC}"
BACKEND_PIDS=$(lsof -ti:3000)
if [ ! -z "$BACKEND_PIDS" ]; then
    echo "$BACKEND_PIDS" | xargs kill -TERM
    sleep 2
    # Force kill if still running
    BACKEND_PIDS=$(lsof -ti:3000)
    if [ ! -z "$BACKEND_PIDS" ]; then
        echo "$BACKEND_PIDS" | xargs kill -KILL
        echo -e "${YELLOW}[WARNING] Backend server force-killed${NC}"
        echo "Backend server force-killed at $(date)" >> "$SHUTDOWN_LOG"
    else
        echo -e "${GREEN}[SUCCESS] ✓ Backend server stopped gracefully${NC}"
        echo "Backend server stopped gracefully at $(date)" >> "$SHUTDOWN_LOG"
    fi
else
    echo -e "${BLUE}[INFO] No backend server found on port 3000${NC}"
    echo "No backend server found on port 3000" >> "$SHUTDOWN_LOG"
fi

# Find and kill processes on port 5173 (frontend)
echo -e "${CYAN}[INFO] Stopping frontend server (port 5173)...${NC}"
FRONTEND_PIDS=$(lsof -ti:5173)
if [ ! -z "$FRONTEND_PIDS" ]; then
    echo "$FRONTEND_PIDS" | xargs kill -TERM
    sleep 2
    # Force kill if still running
    FRONTEND_PIDS=$(lsof -ti:5173)
    if [ ! -z "$FRONTEND_PIDS" ]; then
        echo "$FRONTEND_PIDS" | xargs kill -KILL
        echo -e "${YELLOW}[WARNING] Frontend server force-killed${NC}"
        echo "Frontend server force-killed at $(date)" >> "$SHUTDOWN_LOG"
    else
        echo -e "${GREEN}[SUCCESS] ✓ Frontend server stopped gracefully${NC}"
        echo "Frontend server stopped gracefully at $(date)" >> "$SHUTDOWN_LOG"
    fi
else
    echo -e "${BLUE}[INFO] No frontend server found on port 5173${NC}"
    echo "No frontend server found on port 5173" >> "$SHUTDOWN_LOG"
fi

# Also kill any node processes that might be related to AdSellers
echo -e "${CYAN}[INFO] Checking for other Node.js processes...${NC}"
NODE_PIDS=$(pgrep -f "npm run dev")
if [ ! -z "$NODE_PIDS" ]; then
    echo -e "${CYAN}[INFO] Found npm dev processes, stopping them...${NC}"
    echo "$NODE_PIDS" | xargs kill -TERM
    sleep 2
    echo "Stopped npm dev processes at $(date)" >> "$SHUTDOWN_LOG"
fi

# Verify ports are free
echo ""
echo -e "${CYAN}[INFO] Verifying shutdown...${NC}"
sleep 2

if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo -e "${YELLOW}[WARNING] Port 3000 may still be in use${NC}"
    echo "WARNING: Port 3000 still in use at $(date)" >> "$SHUTDOWN_LOG"
else
    echo -e "${GREEN}[SUCCESS] ✓ Port 3000 is now free${NC}"
    echo "Port 3000 freed at $(date)" >> "$SHUTDOWN_LOG"
fi

if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null ; then
    echo -e "${YELLOW}[WARNING] Port 5173 may still be in use${NC}"
    echo "WARNING: Port 5173 still in use at $(date)" >> "$SHUTDOWN_LOG"
else
    echo -e "${GREEN}[SUCCESS] ✓ Port 5173 is now free${NC}"
    echo "Port 5173 freed at $(date)" >> "$SHUTDOWN_LOG"
fi

echo ""
echo -e "${GREEN}========================================"
echo -e "  AdSellers Platform Shutdown Complete"
echo -e "========================================${NC}"
echo -e "${GREEN}All servers have been stopped.${NC}"
echo -e "${BLUE}Shutdown log saved to: $SHUTDOWN_LOG${NC}"
echo ""

echo "Shutdown completed at $(date)" >> "$SHUTDOWN_LOG"

read -p "Press Enter to exit..."
exit 0
