#!/bin/bash

# AdSellers Platform Log Viewer Script for macOS
# This script helps you view and monitor log files

# Set colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================"
echo -e "   AdSellers Platform Log Viewer (macOS)"
echo -e "========================================${NC}"
echo ""

# Set project paths
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LOG_DIR="$PROJECT_ROOT/run/logs"

# Check if logs directory exists
if [ ! -d "$LOG_DIR" ]; then
    echo -e "${RED}No logs directory found at: $LOG_DIR${NC}"
    echo -e "${YELLOW}Please run the AdSellers platform first to generate logs.${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi

# List available log files
echo -e "${CYAN}Available log files:${NC}"
echo ""
count=0
declare -a files
for file in "$LOG_DIR"/*.log; do
    if [ -f "$file" ]; then
        count=$((count + 1))
        files[$count]="$file"
        echo -e "${BLUE}$count.${NC} $(basename "$file")"
    fi
done

if [ $count -eq 0 ]; then
    echo -e "${RED}No log files found in: $LOG_DIR${NC}"
    echo -e "${YELLOW}Please run the AdSellers platform first to generate logs.${NC}"
    read -p "Press Enter to exit..."
    exit 1
fi

echo ""
echo -e "${CYAN}Options:${NC}"
echo -e "${BLUE}A.${NC} View all logs in real-time (tail -f)"
echo -e "${BLUE}B.${NC} View latest combined log"
echo -e "${BLUE}C.${NC} View latest error log"
echo -e "${BLUE}D.${NC} Open logs directory in Finder"
echo -e "${BLUE}E.${NC} Clear old log files (keeps last 10)"
echo ""

while true; do
    read -p "Enter your choice (1-$count, A, B, C, D, E, or Q to quit): " choice
    
    case $choice in
        [Qq]* )
            exit 0
            ;;
        [Aa]* )
            echo ""
            echo -e "${CYAN}Monitoring all log files in real-time...${NC}"
            echo -e "${YELLOW}Press Ctrl+C to stop monitoring${NC}"
            echo -e "${GREEN}========================================${NC}"
            tail -f "$LOG_DIR"/*.log 2>/dev/null
            ;;
        [Bb]* )
            echo ""
            echo -e "${CYAN}Finding latest combined log...${NC}"
            LATEST_COMBINED=$(ls -t "$LOG_DIR"/combined_*.log 2>/dev/null | head -n1)
            if [ -f "$LATEST_COMBINED" ]; then
                echo -e "${GREEN}Viewing: $(basename "$LATEST_COMBINED")${NC}"
                echo -e "${GREEN}========================================${NC}"
                cat "$LATEST_COMBINED"
                echo ""
                echo -e "${GREEN}========================================${NC}"
                read -p "Press Enter to continue..."
            else
                echo -e "${RED}No combined log files found.${NC}"
                read -p "Press Enter to continue..."
            fi
            ;;
        [Cc]* )
            echo ""
            echo -e "${CYAN}Finding latest error log...${NC}"
            LATEST_ERROR=$(ls -t "$LOG_DIR"/errors_*.log 2>/dev/null | head -n1)
            if [ -f "$LATEST_ERROR" ]; then
                echo -e "${GREEN}Viewing: $(basename "$LATEST_ERROR")${NC}"
                echo -e "${GREEN}========================================${NC}"
                cat "$LATEST_ERROR"
                echo ""
                echo -e "${GREEN}========================================${NC}"
                read -p "Press Enter to continue..."
            else
                echo -e "${RED}No error log files found.${NC}"
                read -p "Press Enter to continue..."
            fi
            ;;
        [Dd]* )
            echo ""
            echo -e "${CYAN}Opening logs directory in Finder...${NC}"
            open "$LOG_DIR"
            ;;
        [Ee]* )
            echo ""
            echo -e "${CYAN}Cleaning up old log files (keeping last 10 of each type)...${NC}"
            echo ""
            
            # Keep last 10 backend logs
            BACKEND_COUNT=$(ls -1 "$LOG_DIR"/backend_*.log 2>/dev/null | wc -l)
            if [ $BACKEND_COUNT -gt 10 ]; then
                ls -t "$LOG_DIR"/backend_*.log | tail -n +11 | while read file; do
                    echo -e "${YELLOW}Deleting old backend log: $(basename "$file")${NC}"
                    rm "$file"
                done
            fi
            
            # Keep last 10 frontend logs
            FRONTEND_COUNT=$(ls -1 "$LOG_DIR"/frontend_*.log 2>/dev/null | wc -l)
            if [ $FRONTEND_COUNT -gt 10 ]; then
                ls -t "$LOG_DIR"/frontend_*.log | tail -n +11 | while read file; do
                    echo -e "${YELLOW}Deleting old frontend log: $(basename "$file")${NC}"
                    rm "$file"
                done
            fi
            
            # Keep last 10 combined logs
            COMBINED_COUNT=$(ls -1 "$LOG_DIR"/combined_*.log 2>/dev/null | wc -l)
            if [ $COMBINED_COUNT -gt 10 ]; then
                ls -t "$LOG_DIR"/combined_*.log | tail -n +11 | while read file; do
                    echo -e "${YELLOW}Deleting old combined log: $(basename "$file")${NC}"
                    rm "$file"
                done
            fi
            
            # Keep last 10 error logs
            ERROR_COUNT=$(ls -1 "$LOG_DIR"/errors_*.log 2>/dev/null | wc -l)
            if [ $ERROR_COUNT -gt 10 ]; then
                ls -t "$LOG_DIR"/errors_*.log | tail -n +11 | while read file; do
                    echo -e "${YELLOW}Deleting old error log: $(basename "$file")${NC}"
                    rm "$file"
                done
            fi
            
            echo ""
            echo -e "${GREEN}Cleanup completed!${NC}"
            read -p "Press Enter to continue..."
            ;;
        [1-9]* )
            if [ "$choice" -le "$count" ] && [ "$choice" -ge 1 ]; then
                echo ""
                echo -e "${GREEN}Viewing: $(basename "${files[$choice]}")${NC}"
                echo -e "${GREEN}========================================${NC}"
                cat "${files[$choice]}"
                echo ""
                echo -e "${GREEN}========================================${NC}"
                read -p "Press Enter to continue..."
            else
                echo -e "${RED}Invalid choice. Please try again.${NC}"
            fi
            ;;
        * )
            echo -e "${RED}Invalid choice. Please try again.${NC}"
            ;;
    esac
done
