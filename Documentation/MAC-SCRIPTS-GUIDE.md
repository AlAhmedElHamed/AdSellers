# AdSellers Platform - macOS Shell Scripts

This directory contains macOS shell scripts to easily manage the AdSellers platform on macOS systems.

## Scripts Overview

### 🚀 **MAIN: `start-adsellers.sh` - Primary Startup Script**
**Purpose**: Simple, reliable startup script for macOS that just works!

**Features**:
- ✅ Automatic dependency checking and installation
- ✅ Starts both servers in separate Terminal windows
- ✅ Colored output for better readability
- ✅ Interactive menu with browser opening
- ✅ Comprehensive logging with timestamps
- ✅ Port monitoring and health checks

**Usage**: 
```bash
# Make executable and run
chmod +x start-adsellers.sh
./start-adsellers.sh
```

### 2. `stop-adsellers.sh` - Shutdown Script
**Purpose**: Gracefully stops all AdSellers servers and processes.

**Features**:
- ✅ Graceful shutdown with SIGTERM
- ✅ Force kill if needed with SIGKILL
- ✅ Port verification after shutdown
- ✅ Comprehensive shutdown logging
- ✅ Colored status output

**Usage**:
```bash
chmod +x stop-adsellers.sh
./stop-adsellers.sh
```

### 3. `view-logs.sh` - Log Management Script
**Purpose**: Interactive log viewer and management tool for macOS.

**Features**:
- ✅ Lists all available log files
- ✅ Real-time log monitoring with `tail -f`
- ✅ Quick access to latest combined/error logs
- ✅ Opens logs directory in Finder
- ✅ Cleanup old log files (keeps last 10 of each type)

**Usage**:
```bash
chmod +x view-logs.sh
./view-logs.sh
```

## Log Files Structure

All logs are stored in `../logs/` with timestamps:

### Log Types:
- **`backend_YYYY-MM-DD_HH-MM-SS.log`** - Backend server logs
- **`frontend_YYYY-MM-DD_HH-MM-SS.log`** - Frontend server logs  
- **`combined_YYYY-MM-DD_HH-MM-SS.log`** - Combined startup/status logs
- **`errors_YYYY-MM-DD_HH-MM-SS.log`** - Error logs only
- **`shutdown_YYYY-MM-DD_HH-MM-SS.log`** - Shutdown process logs

## 🚀 Quick Start Guide (macOS)

### **First Time Setup:**
1. **Make scripts executable**:
   ```bash
   cd /path/to/AdSellers/run/mac
   chmod +x *.sh
   ```

2. **Start Platform**:
   ```bash
   ./start-adsellers.sh
   ```

### **Daily Usage:**
1. **Start Platform**: `./start-adsellers.sh`
2. **Wait**: You'll see multiple Terminal windows open:
   - Main script terminal (shows status and interactive menu)
   - Backend Server terminal
   - Frontend Server terminal
3. **Access Your Platform**:
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:5000
4. **Stop Platform**: `./stop-adsellers.sh`

### **Interactive Menu Options:**
- **`o`** - Open frontend in browser
- **`l`** - Open logs directory in Finder
- **`s`** - Stop all servers
- **`q`** - Quit (keeps servers running)

## System Requirements

- **OS**: macOS 10.14 (Mojave) or higher
- **Node.js**: v18.0.0 or higher
- **npm**: v8.0.0 or higher
- **Terminal**: Built-in Terminal.app or iTerm2
- **RAM**: 4GB minimum (8GB recommended)
- **Disk Space**: 2GB free space for dependencies and logs

## Installation Requirements

### **Install Node.js and npm:**
```bash
# Option 1: Using Homebrew (recommended)
brew install node

# Option 2: Download from official website
# Visit: https://nodejs.org/

# Verify installation
node --version
npm --version
```

### **Install Homebrew (if not installed):**
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

## Troubleshooting

### Common Issues:

#### 1. "Permission denied" when running scripts
**Solution**: Make scripts executable
```bash
chmod +x *.sh
```

#### 2. "Node.js is not installed"
**Solution**: Install Node.js using Homebrew or from nodejs.org
```bash
brew install node
```

#### 3. "Port already in use"
**Solution**: Run the stop script first, then start again
```bash
./stop-adsellers.sh
./start-adsellers.sh
```

#### 4. Scripts don't start servers
**Solution**: Check if you're in the correct directory
```bash
# Make sure you're in the mac directory
cd /path/to/AdSellers/run/mac
./start-adsellers.sh
```

### Log Analysis:
- Check error logs: `./view-logs.sh` → option C
- Check combined logs: `./view-logs.sh` → option B
- Real-time monitoring: `./view-logs.sh` → option A
- Open logs in Finder: `./view-logs.sh` → option D

### Manual Process Management:
```bash
# Check what's running on ports
lsof -i :3000
lsof -i :5000

# Kill specific process by PID
kill -TERM <PID>
kill -KILL <PID>  # Force kill if needed
```

## macOS-Specific Features

### **Terminal Integration:**
- Scripts open new Terminal windows for each server
- Uses AppleScript (`osascript`) for Terminal automation
- Colored output using ANSI escape codes

### **Finder Integration:**
- `view-logs.sh` can open logs directory in Finder
- Easy access to log files through macOS interface

### **Process Management:**
- Uses `lsof` for port checking (macOS native)
- Proper signal handling (SIGTERM → SIGKILL)
- Process group management for clean shutdown

## Security Notes

- Scripts run with current user permissions
- No elevated privileges required for normal operation
- All logs are stored locally and contain no sensitive data
- API keys and secrets are loaded from environment files (not logged)

## Performance Tips

1. **SSD Storage**: Install on SSD for faster startup
2. **Terminal App**: Use iTerm2 for better performance than Terminal.app
3. **Memory**: Close unnecessary applications before starting
4. **Log Cleanup**: Use `view-logs.sh` option E to clean old logs regularly
5. **Activity Monitor**: Monitor CPU/Memory usage in Activity Monitor

## Support

If you encounter issues:
1. Check the error logs first: `./view-logs.sh`
2. Verify system requirements
3. Try running with verbose output: `bash -x start-adsellers.sh`
4. Check macOS Console app for system-level errors
5. Ensure no other applications are using ports 3000/5000

---

**Created**: July 28, 2025  
**Version**: 1.0.0  
**Platform**: AdSellers AI-Powered Advertising Platform  
**Environment**: macOS Development Setup
