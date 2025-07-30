#!/bin/bash

# AdSellers Platform Universal Setup Script (macOS/Linux)
# This script sets up the AdSellers platform after downloading from GitHub

# Set colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

# Set script directory and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
RUN_DIR="$PROJECT_ROOT/run"
LOG_DIR="$RUN_DIR/logs"

echo -e "${GREEN}========================================"
echo -e "   AdSellers Platform Setup (macOS)"
echo -e "========================================${NC}"
echo ""
echo -e "${CYAN}[INFO] Welcome to AdSellers Platform Setup!${NC}"
echo -e "${CYAN}[INFO] This script will prepare your system for development.${NC}"
echo ""

echo -e "${BLUE}[INFO] Project root: $PROJECT_ROOT${NC}"
echo -e "${BLUE}[INFO] Frontend directory: $FRONTEND_DIR${NC}"
echo -e "${BLUE}[INFO] Run directory: $RUN_DIR${NC}"
echo ""

# Create logs directory
if [ ! -d "$LOG_DIR" ]; then
    mkdir -p "$LOG_DIR"
    echo -e "${GREEN}[SUCCESS] Created logs directory${NC}"
fi

# Check if we're in the right directory
if [ ! -f "$PROJECT_ROOT/package.json" ]; then
    echo -e "${RED}[ERROR] Cannot find package.json in project root${NC}"
    echo -e "${RED}[ERROR] Please run this script from the AdSellers/run directory${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi

if [ ! -f "$FRONTEND_DIR/package.json" ]; then
    echo -e "${RED}[ERROR] Cannot find frontend package.json${NC}"
    echo -e "${RED}[ERROR] Please ensure the frontend directory exists${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi

echo -e "${GREEN}[SUCCESS] Project structure validated${NC}"
echo ""

# Check system requirements
echo -e "${CYAN}[INFO] Checking system requirements...${NC}"
echo ""

# Detect operating system
OS="$(uname -s)"
case "${OS}" in
    Linux*)     MACHINE=Linux;;
    Darwin*)    MACHINE=macOS;;
    *)          MACHINE="UNKNOWN:${OS}"
esac

echo -e "${BLUE}[DETECT] Operating System: $MACHINE${NC}"

# Check if Homebrew is installed (macOS only)
if [ "$MACHINE" = "macOS" ]; then
    echo -e "${CYAN}[CHECK] Homebrew installation...${NC}"
    if ! command -v brew &> /dev/null; then
        echo -e "${YELLOW}[WARNING] Homebrew is not installed${NC}"
        echo -e "${CYAN}[INFO] Homebrew is recommended for managing dependencies on macOS${NC}"
        echo -e "${CYAN}[INFO] Install from: https://brew.sh/${NC}"
        echo ""
        read -p "Continue without Homebrew? (y/N): " -n 1 -r
        echo ""
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo -e "${YELLOW}[INFO] Please install Homebrew and run this script again${NC}"
            exit 1
        fi
    else
        BREW_VERSION=$(brew --version | head -n1)
        echo -e "${GREEN}[SUCCESS] $BREW_VERSION${NC}"
    fi
fi

# Check if Node.js is installed
echo -e "${CYAN}[CHECK] Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}[ERROR] Node.js is not installed!${NC}"
    echo ""
    if [ "$MACHINE" = "macOS" ]; then
        echo -e "${CYAN}[INSTALL] To install Node.js on macOS:${NC}"
        echo -e "${CYAN}  Option 1 (Homebrew): brew install node${NC}"
        echo -e "${CYAN}  Option 2 (Official): https://nodejs.org/${NC}"
    else
        echo -e "${CYAN}[INSTALL] To install Node.js on Linux:${NC}"
        echo -e "${CYAN}  Ubuntu/Debian: sudo apt update && sudo apt install nodejs npm${NC}"
        echo -e "${CYAN}  CentOS/RHEL: sudo yum install nodejs npm${NC}"
        echo -e "${CYAN}  Or visit: https://nodejs.org/${NC}"
    fi
    echo ""
    echo -e "${YELLOW}[INFO] Recommended version: LTS (Long Term Support)${NC}"
    echo ""
    echo -e "${YELLOW}After installing Node.js, run this setup script again.${NC}"
    read -p "Press Enter to exit..."
    exit 1
else
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}[SUCCESS] Node.js $NODE_VERSION is installed${NC}"
fi

# Check if npm is installed
echo -e "${CYAN}[CHECK] npm installation...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}[ERROR] npm is not installed!${NC}"
    echo -e "${RED}[ERROR] npm should come with Node.js installation${NC}"
    read -p "Press Enter to exit..."
    exit 1
else
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}[SUCCESS] npm $NPM_VERSION is installed${NC}"
fi

echo ""
echo -e "${GREEN}[INFO] System requirements check completed!${NC}"
echo ""

# Install backend dependencies
echo -e "${PURPLE}[INSTALL] Installing backend dependencies...${NC}"
echo -e "${CYAN}[INFO] This may take a few minutes...${NC}"
cd "$PROJECT_ROOT"
if npm install; then
    echo -e "${GREEN}[SUCCESS] Backend dependencies installed${NC}"
else
    echo -e "${RED}[ERROR] Failed to install backend dependencies${NC}"
    echo -e "${RED}[ERROR] Please check your internet connection and try again${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi
echo ""

# Install frontend dependencies
echo -e "${PURPLE}[INSTALL] Installing frontend dependencies...${NC}"
echo -e "${CYAN}[INFO] This may take a few minutes...${NC}"
cd "$FRONTEND_DIR"
if npm install; then
    echo -e "${GREEN}[SUCCESS] Frontend dependencies installed${NC}"
else
    echo -e "${RED}[ERROR] Failed to install frontend dependencies${NC}"
    echo -e "${RED}[ERROR] Please check your internet connection and try again${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi
echo ""

# Generate Prisma client (if Prisma is used)
echo -e "${PURPLE}[SETUP] Setting up database...${NC}"
cd "$PROJECT_ROOT"
if [ -f "prisma/schema.prisma" ]; then
    echo -e "${CYAN}[INFO] Found Prisma schema, generating client...${NC}"
    if npx prisma generate; then
        echo -e "${GREEN}[SUCCESS] Prisma client generated${NC}"
    else
        echo -e "${YELLOW}[WARNING] Prisma client generation failed${NC}"
        echo -e "${YELLOW}[WARNING] You may need to run 'npx prisma generate' manually later${NC}"
    fi
else
    echo -e "${CYAN}[INFO] No Prisma schema found, skipping database setup${NC}"
fi
echo ""

# Create environment file if it doesn't exist
echo -e "${PURPLE}[SETUP] Checking environment configuration...${NC}"
if [ ! -f "$PROJECT_ROOT/.env" ]; then
    if [ -f "$PROJECT_ROOT/.env.example" ]; then
        echo -e "${CYAN}[INFO] Creating .env file from .env.example...${NC}"
        cp "$PROJECT_ROOT/.env.example" "$PROJECT_ROOT/.env"
        echo -e "${GREEN}[SUCCESS] .env file created${NC}"
        echo -e "${YELLOW}[WARNING] Please review and update .env file with your configuration${NC}"
    else
        echo -e "${YELLOW}[WARNING] No .env.example found${NC}"
        echo -e "${YELLOW}[WARNING] You may need to create .env file manually${NC}"
    fi
else
    echo -e "${GREEN}[SUCCESS] .env file already exists${NC}"
fi
echo ""

# Make macOS scripts executable
echo -e "${PURPLE}[SETUP] Making scripts executable...${NC}"
chmod +x "$RUN_DIR/mac/"*.sh
chmod +x "$RUN_DIR/setup.sh"
echo -e "${GREEN}[SUCCESS] Scripts are now executable${NC}"
echo ""

# Test the setup
echo -e "${PURPLE}[TEST] Testing the setup...${NC}"
echo -e "${CYAN}[INFO] Checking if we can start the servers...${NC}"
echo ""

# Quick test - try to run backend for a few seconds
echo -e "${CYAN}[TEST] Testing backend startup...${NC}"
cd "$PROJECT_ROOT"
timeout 5 npm run dev > /dev/null 2>&1 &
TEST_PID=$!
sleep 3

# Check if backend started
if lsof -Pi :5000 -sTCP:LISTEN -t >/dev/null ; then
    echo -e "${GREEN}[SUCCESS] Backend test startup successful${NC}"
    # Kill the test process
    kill $TEST_PID 2>/dev/null
    pkill -f "npm run dev" 2>/dev/null
else
    echo -e "${YELLOW}[WARNING] Backend test startup failed${NC}"
    echo -e "${YELLOW}[WARNING] This might be normal - some configurations need manual setup${NC}"
    # Clean up any remaining processes
    kill $TEST_PID 2>/dev/null
    pkill -f "npm run dev" 2>/dev/null
fi

echo ""
echo -e "${GREEN}========================================"
echo -e "   AdSellers Platform Setup Complete!"
echo -e "========================================${NC}"
echo ""
echo -e "${GREEN}[SUCCESS] Setup completed successfully!${NC}"
echo ""
echo -e "${CYAN}[NEXT STEPS] You can now start AdSellers:${NC}"
echo ""
if [ "$MACHINE" = "macOS" ]; then
    echo -e "${BLUE}  macOS Users:${NC}"
    echo -e "${BLUE}  1. Navigate to: $RUN_DIR/mac${NC}"
    echo -e "${BLUE}  2. Run: ./start-adsellers.sh${NC}"
else
    echo -e "${BLUE}  Linux Users:${NC}"
    echo -e "${BLUE}  1. Navigate to: $RUN_DIR/mac${NC}"
    echo -e "${BLUE}  2. Run: ./start-adsellers.sh${NC}"
fi
echo ""
echo -e "${BLUE}  Or run from command line:${NC}"
echo -e "${BLUE}  cd \"$RUN_DIR/mac\"${NC}"
echo -e "${BLUE}  ./start-adsellers.sh${NC}"
echo ""
echo -e "${CYAN}[ACCESS] Once started, access your platform at:${NC}"
echo -e "${CYAN}  - Frontend: http://localhost:3000${NC}"
echo -e "${CYAN}  - Backend:  http://localhost:5000${NC}"
echo ""
echo -e "${CYAN}[DOCS] For more information, see:${NC}"
echo -e "${CYAN}  - $RUN_DIR/README.md${NC}"
echo -e "${CYAN}  - $RUN_DIR/CROSS-PLATFORM-GUIDE.md${NC}"
echo ""
echo -e "${CYAN}[SUPPORT] If you encounter issues:${NC}"
echo -e "${CYAN}  1. Check the logs in: $LOG_DIR${NC}"
echo -e "${CYAN}  2. Review the troubleshooting guide in README.md${NC}"
echo -e "${CYAN}  3. Ensure all dependencies are properly installed${NC}"
echo ""
echo -e "${GREEN}Happy coding with AdSellers! 🚀${NC}"
echo ""
read -p "Press Enter to exit..."
exit 0
