# AdSellers Platform - Cross-Platform Startup Scripts

This directory contains startup scripts for both Windows and macOS to easily manage the AdSellers platform across different operating systems.

## 🚀 **FIRST TIME SETUP (New Users)**

If you just downloaded AdSellers from GitHub, run the setup script first:

### **Universal Setup (Recommended):**
```bash
# Navigate to run directory and setup:
cd AdSellers/run
node setup-simple.js
```

### **Platform-Specific Setup:**
```batch
# Windows:
cd AdSellers\run
setup.bat

# macOS/Linux:
cd AdSellers/run
./setup.sh
```

**What the setup script does:**
- ✅ Detects your operating system automatically
- ✅ Checks for Node.js and npm installation
- ✅ Installs all backend dependencies
- ✅ Installs all frontend dependencies
- ✅ Sets up Prisma database client (if applicable)
- ✅ Creates .env file from .env.example
- ✅ Makes scripts executable (macOS/Linux)
- ✅ Tests the installation

---

## 📁 Directory Structure

```
run/
├── 🚀 setup-simple.js         # Universal Node.js setup (MAIN)
├── 🚀 setup.js                # Advanced Node.js setup
├── 🚀 setup.bat               # Windows setup (with options)
├── 🚀 setup.sh                # macOS/Linux setup
├── 📖 SETUP-GUIDE.md          # Complete setup documentation
├── win/                       # Windows Scripts
│   ├── start-adsellers.bat    # Main Windows startup script
│   ├── stop-adsellers.bat     # Windows shutdown script
│   └── view-logs.bat          # Windows log viewer
├── mac/                       # macOS Scripts  
│   ├── start-adsellers.sh     # Main macOS startup script
│   ├── stop-adsellers.sh      # macOS shutdown script
│   ├── view-logs.sh           # macOS log viewer
│   └── README.md              # macOS-specific documentation
├── logs/                      # Shared log directory
├── README.md                  # This file
└── CROSS-PLATFORM-GUIDE.md   # Platform comparison guide
```

## 🚀 Quick Start by Platform

### **Windows Users:**
```batch
# Navigate to Windows scripts
cd run\win

# Start AdSellers (double-click or run)
start-adsellers.bat

# Stop AdSellers
stop-adsellers.bat

# View logs
view-logs.bat
```

### **macOS Users:**
```bash
# Navigate to macOS scripts
cd run/mac

# Make scripts executable (first time only)
chmod +x *.sh

# Start AdSellers
./start-adsellers.sh

# Stop AdSellers
./stop-adsellers.sh

# View logs
./view-logs.sh
```

## 📄 Features Comparison

| Feature | Windows | macOS |
|---------|---------|-------|
| **Startup Script** | `start-adsellers.bat` | `start-adsellers.sh` |
| **Colored Output** | ✅ (PowerShell version) | ✅ (Native) |
| **Interactive Menu** | ✅ | ✅ |
| **Auto Dependencies** | ✅ | ✅ |
| **Log Management** | ✅ | ✅ |
| **Browser Opening** | ✅ | ✅ |
| **Port Monitoring** | `netstat` | `lsof` |
| **Process Management** | `taskkill` | `kill` |

## 📁 Log Files Structure

All logs are stored in `run/logs/` with timestamps (shared across platforms):

### Log Types:
- **`backend_YYYY-MM-DD_HH-MM-SS.log`** - Backend server logs
- **`frontend_YYYY-MM-DD_HH-MM-SS.log`** - Frontend server logs  
- **`combined_YYYY-MM-DD_HH-MM-SS.log`** - Combined startup/status logs
- **`errors_YYYY-MM-DD_HH-MM-SS.log`** - Error logs only
- **`shutdown_YYYY-MM-DD_HH-MM-SS.log`** - Shutdown process logs

### Log Content Examples:
```
=========================================
AdSellers Platform Started at Mon 07/28/2025 11:16:05
=========================================
Checking project dependencies...
Installing backend dependencies...
Installing frontend dependencies...
Starting servers...
Backend server confirmed running on port 5000 at 11:16:15
Frontend server confirmed running on port 3000 at 11:16:18
Servers successfully started at 11:16:20
```

## 🎯 What You'll Get

### **Windows Experience:**
- **3 Windows**: Main script + Backend server + Frontend server
- **Double-click simplicity**: Just double-click `start-adsellers.bat`
- **PowerShell option**: Enhanced colors and features
- **Windows integration**: Explorer, Command Prompt, PowerShell

### **macOS Experience:**
- **Multiple Terminals**: Main script + Backend terminal + Frontend terminal
- **Colored output**: Beautiful ANSI colors in Terminal
- **Finder integration**: Open logs directory in Finder
- **Native tools**: Uses `lsof`, `kill`, AppleScript

### **Both Platforms:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Interactive menus**: Control servers without closing
- **Comprehensive logging**: Timestamped logs for debugging
- **Automatic dependencies**: Installs npm packages if missing

## Troubleshooting

### Common Issues:

#### 1. "Node.js is not installed"
**Solution**: Install Node.js from https://nodejs.org/
```cmd
# Verify installation
node --version
npm --version
```

#### 2. "Port already in use"
**Solution**: Run the stop script first, then start again
```cmd
stop-adsellers.bat
start-adsellers.bat
```

#### 3. "Cannot navigate to project root"
**Solution**: Verify the project path in the script matches your installation
- Edit the batch file and update `PROJECT_ROOT` variable if needed

#### 4. Dependencies installation fails
**Solution**: 
- Check internet connection
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and package-lock.json, then restart

### Log Analysis:
- Check `errors_*.log` for specific error messages
- Check `combined_*.log` for startup sequence issues
- Use `view-logs.bat` option A for real-time monitoring

### Manual Process Management:
```cmd
# Check what's running on ports
netstat -ano | findstr ":3000"
netstat -ano | findstr ":5000"

# Kill specific process by PID
taskkill /f /pid <PID_NUMBER>
```

## System Requirements

- **OS**: Windows 10/11
- **Node.js**: v18.0.0 or higher
- **npm**: v8.0.0 or higher
- **RAM**: 4GB minimum (8GB recommended)
- **Disk Space**: 2GB free space for dependencies and logs

## Security Notes

- Scripts run with current user permissions
- No elevated privileges required for normal operation
- All logs are stored locally and contain no sensitive data
- API keys and secrets are loaded from environment files (not logged)

## Performance Tips

1. **SSD Storage**: Install on SSD for faster startup
2. **Antivirus**: Add project directory to antivirus exclusions
3. **Windows Defender**: Exclude Node.js processes if needed
4. **Memory**: Close unnecessary applications before starting
5. **Log Cleanup**: Use `view-logs.bat` option E to clean old logs regularly

## Support

If you encounter issues:
1. Check the error logs first
2. Verify system requirements
3. Try running as Administrator
4. Check Windows Event Viewer for system-level errors
5. Ensure no other applications are using ports 3000/5000

---

**Created**: July 28, 2025  
**Version**: 1.0.0  
**Platform**: AdSellers AI-Powered Advertising Platform  
**Environment**: Windows Development Setup
