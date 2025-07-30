# 🚀 AdSellers Platform - Complete Setup Guide

## 📋 Overview

This guide covers the complete setup process for the AdSellers platform after downloading from GitHub. We've created multiple setup options to work on any platform.

## 🎯 Setup Scripts Available

### **1. Universal Setup (Node.js) - RECOMMENDED ⭐**
- **File**: `setup.js` (in project root)
- **Platform**: Windows, macOS, Linux
- **Features**: Auto-detects platform, colored output, comprehensive checks
- **Usage**: `node setup.js`

### **2. Windows Setup**
- **File**: `setup.bat` (in project root)
- **Platform**: Windows only
- **Features**: Launches the universal Node.js setup
- **Usage**: Double-click or run `setup.bat`

### **3. Platform-Specific Setup**
- **Windows**: `run/setup.bat`
- **macOS/Linux**: `run/setup.sh`
- **Features**: Native platform tools, detailed logging

## 🚀 Quick Start (First Time Users)

### **Step 1: Download AdSellers**
```bash
git clone https://github.com/your-repo/AdSellers.git
cd AdSellers
```

### **Step 2: Navigate to Run Directory**
```bash
cd AdSellers/run
```

### **Step 3: Run Setup (Choose One)**

#### **Option A: Universal Setup (Recommended)**
```bash
# Works on all platforms
node setup-simple.js
```

#### **Option B: Windows Users**
```batch
# Double-click or run:
setup.bat
```

#### **Option C: macOS/Linux Users**
```bash
# Make executable and run:
chmod +x setup.sh
./setup.sh
```

### **Step 4: Start AdSellers**

After setup completes, start the platform:

#### **Windows:**
```batch
cd win
start-adsellers.bat
```

#### **macOS/Linux:**
```bash
cd mac
./start-adsellers.sh
```

## 📁 Complete File Structure

```
AdSellers/
├── run/                            # MAIN SETUP & MANAGEMENT DIRECTORY
│   ├── 🚀 setup-simple.js         # Universal Node.js setup (MAIN)
│   ├── 🚀 setup.js                # Advanced Node.js setup
│   ├── 🚀 setup.bat               # Windows setup
│   ├── 🚀 setup.sh                # macOS/Linux setup
│   ├── win/                       # Windows runtime scripts
│   │   ├── start-adsellers.bat    # Windows startup
│   │   ├── stop-adsellers.bat     # Windows shutdown
│   │   └── view-logs.bat          # Windows log viewer
│   ├── mac/                       # macOS runtime scripts
│   │   ├── start-adsellers.sh     # macOS startup
│   │   ├── stop-adsellers.sh      # macOS shutdown
│   │   ├── view-logs.sh           # macOS log viewer
│   │   └── README.md              # macOS documentation
│   ├── logs/                      # Shared log directory
│   ├── README.md                  # Cross-platform guide
│   ├── CROSS-PLATFORM-GUIDE.md   # Detailed platform guide
│   └── SETUP-GUIDE.md             # This file
├── frontend/                      # Vue.js frontend
├── src/                          # Node.js backend
├── prisma/                       # Database schema
├── package.json                  # Backend dependencies
└── .env.example                  # Environment template
```

## 🎯 What Each Setup Script Does

### **Universal Setup (`setup.js`)**
1. ✅ **Platform Detection**: Automatically detects Windows/macOS/Linux
2. ✅ **Dependency Check**: Verifies Node.js and npm installation
3. ✅ **Backend Setup**: Installs all backend npm packages
4. ✅ **Frontend Setup**: Installs all frontend npm packages
5. ✅ **Database Setup**: Generates Prisma client if schema exists
6. ✅ **Environment Setup**: Creates .env from .env.example
7. ✅ **Script Permissions**: Makes shell scripts executable (Unix)
8. ✅ **Installation Test**: Verifies setup works correctly
9. ✅ **Colored Output**: Beautiful colored terminal output
10. ✅ **Error Handling**: Comprehensive error messages and solutions

### **Platform-Specific Features**

#### **Windows Setup (`setup.bat`)**
- Windows CMD native interface
- Automatic dependency installation
- Windows-specific path handling
- Integration with Windows Explorer
- Batch file error handling

#### **macOS/Linux Setup (`setup.sh`)**
- Bash shell native interface
- Homebrew integration (macOS)
- ANSI colored output
- Unix permissions handling
- Package manager detection

## 🔧 System Requirements

### **All Platforms:**
- **Node.js**: v18.0.0 or higher (LTS recommended)
- **npm**: v8.0.0 or higher
- **RAM**: 4GB minimum (8GB recommended)
- **Disk Space**: 2GB free space for dependencies

### **Windows Specific:**
- **OS**: Windows 10/11
- **Terminal**: Command Prompt or PowerShell
- **Permissions**: Standard user (no admin required)

### **macOS Specific:**
- **OS**: macOS 10.14 (Mojave) or higher
- **Terminal**: Terminal.app or iTerm2
- **Homebrew**: Recommended for dependency management

### **Linux Specific:**
- **OS**: Ubuntu 18.04+, CentOS 7+, or equivalent
- **Terminal**: Bash shell
- **Package Manager**: apt, yum, or equivalent

## 🚦 Setup Process Flow

```
1. Download AdSellers from GitHub
   ↓
2. Run setup script (setup.js recommended)
   ↓
3. Setup script checks system requirements
   ↓
4. Installs backend dependencies (npm install)
   ↓
5. Installs frontend dependencies (npm install)
   ↓
6. Sets up database (Prisma generate)
   ↓
7. Creates environment file (.env)
   ↓
8. Makes scripts executable (Unix only)
   ↓
9. Tests installation
   ↓
10. Provides next steps instructions
    ↓
11. Start AdSellers using platform-specific scripts
```

## 🛠️ Troubleshooting Setup Issues

### **Common Issues:**

#### **1. "Node.js is not installed"**
**Solution**: Install Node.js from https://nodejs.org/
```bash
# Verify installation
node --version
npm --version
```

#### **2. "npm install failed"**
**Solutions**:
- Check internet connection
- Clear npm cache: `npm cache clean --force`
- Delete node_modules: `rm -rf node_modules package-lock.json`
- Try again: `npm install`

#### **3. "Permission denied" (macOS/Linux)**
**Solution**: Make scripts executable
```bash
chmod +x run/setup.sh
chmod +x run/mac/*.sh
```

#### **4. "Cannot find package.json"**
**Solution**: Ensure you're in the correct directory
```bash
# Should be in AdSellers project root
ls -la package.json  # Should exist
```

### **Platform-Specific Issues:**

#### **Windows:**
- **Antivirus blocking**: Add AdSellers folder to antivirus exclusions
- **PowerShell execution policy**: Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`
- **Path issues**: Ensure Node.js is in system PATH

#### **macOS:**
- **Homebrew missing**: Install from https://brew.sh/
- **Xcode tools**: Run `xcode-select --install`
- **Permission issues**: Use `sudo` only if necessary

#### **Linux:**
- **Package manager**: Update package lists first
- **Build tools**: Install `build-essential` (Ubuntu) or `Development Tools` (CentOS)
- **Node.js version**: Use NodeSource repository for latest versions

## 🎉 Success Indicators

After successful setup, you should see:

1. ✅ **All dependencies installed** without errors
2. ✅ **Prisma client generated** (if applicable)
3. ✅ **.env file created** from template
4. ✅ **Scripts executable** (Unix systems)
5. ✅ **Test startup successful** (backend responds on port 5000)
6. ✅ **Clear next steps** provided

## 📞 Support

If you encounter issues during setup:

1. **Check the setup logs** for specific error messages
2. **Verify system requirements** are met
3. **Try the troubleshooting solutions** above
4. **Run setup again** after fixing issues
5. **Check GitHub issues** for known problems
6. **Create a new issue** with your setup logs

## 🚀 Next Steps After Setup

Once setup is complete:

1. **Start AdSellers** using platform-specific scripts
2. **Access the platform** at http://localhost:3000
3. **Configure your settings** in the .env file
4. **Set up your advertising accounts** (Meta, TikTok, Snapchat)
5. **Start creating campaigns** with AI assistance

---

**Created**: July 28, 2025  
**Version**: 1.0.0  
**Platform**: AdSellers AI-Powered Advertising Platform  
**Setup**: Universal Cross-Platform Installation
