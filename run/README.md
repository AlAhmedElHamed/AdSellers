# AdSellers Run Scripts

This directory contains all setup and runtime management scripts for the AdSellers platform.

## 🚀 Quick Start

### **First-Time Setup:**
```bash
# Navigate to run directory:
cd AdSellers/run

# Run universal setup:
node setup-simple.js
```

### **Platform-Specific Setup:**
```bash
# Windows:
cd AdSellers/run/win
setup.bat

# macOS/Linux:
cd AdSellers/run/mac
./setup.sh
```

### **Daily Usage:**
```bash
# Windows:
cd AdSellers/run/win
start-adsellers.bat

# macOS/Linux:
cd AdSellers/run/mac
./start-adsellers.sh
```

## 📁 Directory Structure

```
run/
├── setup-simple.js         # Universal Node.js setup (MAIN)
├── setup.js                # Advanced Node.js setup
├── win/                    # Windows scripts
│   ├── setup.bat           # Windows setup
│   ├── start-adsellers.bat # Start platform
│   ├── stop-adsellers.bat  # Stop platform
│   └── view-logs.bat       # View logs
├── mac/                    # macOS/Linux scripts
│   ├── setup.sh            # macOS/Linux setup
│   ├── start-adsellers.sh  # Start platform
│   ├── stop-adsellers.sh   # Stop platform
│   └── view-logs.sh        # View logs
└── logs/                   # Shared log directory
```

## 📖 Documentation

All documentation has been moved to the `Documentation` folder:
- `Documentation/SETUP-GUIDE.md` - Complete setup guide
- `Documentation/RUN-SCRIPTS-GUIDE.md` - Runtime scripts guide
- `Documentation/CROSS-PLATFORM-GUIDE.md` - Platform comparison
- `Documentation/MAC-SCRIPTS-GUIDE.md` - macOS-specific guide

## 🎯 Features

- ✅ Cross-platform compatibility (Windows, macOS, Linux)
- ✅ Automated dependency installation
- ✅ Database setup and migration
- ✅ Environment configuration
- ✅ Comprehensive logging
- ✅ Graceful shutdown handling
- ✅ Interactive log viewing
- ✅ Health checks and monitoring
