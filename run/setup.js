#!/usr/bin/env node

/**
 * AdSellers Platform Universal Setup Script
 * This Node.js script automatically detects the platform and sets up the project
 * Works on Windows, macOS, and Linux
 */

import fs from 'fs';
import path from 'path';
import { execSync, spawn } from 'child_process';
import os from 'os';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ANSI color codes for cross-platform colored output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m'
};

// Helper function for colored console output
function log(message, color = 'white') {
    const colorCode = colors[color] || colors.white;
    console.log(`${colorCode}${message}${colors.reset}`);
}

function logHeader(message) {
    log('========================================', 'green');
    log(`   ${message}`, 'green');
    log('========================================', 'green');
    console.log('');
}

function logSuccess(message) {
    log(`[SUCCESS] ${message}`, 'green');
}

function logError(message) {
    log(`[ERROR] ${message}`, 'red');
}

function logWarning(message) {
    log(`[WARNING] ${message}`, 'yellow');
}

function logInfo(message) {
    log(`[INFO] ${message}`, 'cyan');
}

function logInstall(message) {
    log(`[INSTALL] ${message}`, 'magenta');
}

// Detect platform
function detectPlatform() {
    const platform = os.platform();
    switch (platform) {
        case 'win32':
            return 'Windows';
        case 'darwin':
            return 'macOS';
        case 'linux':
            return 'Linux';
        default:
            return `Unknown (${platform})`;
    }
}

// Check if command exists
function commandExists(command) {
    try {
        execSync(`${command} --version`, { stdio: 'ignore' });
        return true;
    } catch (error) {
        return false;
    }
}

// Get command version
function getCommandVersion(command) {
    try {
        return execSync(`${command} --version`, { encoding: 'utf8' }).trim().split('\n')[0];
    } catch (error) {
        return 'Unknown';
    }
}

// Run command with error handling
function runCommand(command, cwd = process.cwd()) {
    try {
        execSync(command, { cwd, stdio: 'inherit' });
        return true;
    } catch (error) {
        return false;
    }
}

// Main setup function
async function setupAdSellers() {
    const platform = detectPlatform();
    const projectRoot = path.resolve(__dirname, '..');
    const frontendDir = path.join(projectRoot, 'frontend');
    const runDir = path.join(projectRoot, 'run');
    const logsDir = path.join(runDir, 'logs');

    logHeader(`AdSellers Platform Setup (${platform})`);
    
    logInfo('Welcome to AdSellers Platform Setup!');
    logInfo('This script will prepare your system for development.');
    console.log('');

    logInfo(`Project root: ${projectRoot}`);
    logInfo(`Frontend directory: ${frontendDir}`);
    logInfo(`Run directory: ${runDir}`);
    console.log('');

    // Create logs directory
    if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
        logSuccess('Created logs directory');
    }

    // Validate project structure
    logInfo('Validating project structure...');
    
    if (!fs.existsSync(path.join(projectRoot, 'package.json'))) {
        logError('Cannot find package.json in project root');
        logError('Please run this script from the AdSellers project directory');
        process.exit(1);
    }

    if (!fs.existsSync(path.join(frontendDir, 'package.json'))) {
        logError('Cannot find frontend package.json');
        logError('Please ensure the frontend directory exists');
        process.exit(1);
    }

    logSuccess('Project structure validated');
    console.log('');

    // Check system requirements
    logInfo('Checking system requirements...');
    console.log('');

    log(`[DETECT] Operating System: ${platform}`, 'blue');

    // Check Node.js
    log('[CHECK] Node.js installation...', 'cyan');
    if (!commandExists('node')) {
        logError('Node.js is not installed!');
        console.log('');
        logInstall('Please install Node.js from: https://nodejs.org/');
        logInstall('Recommended version: LTS (Long Term Support)');
        console.log('');
        
        if (os.platform() === 'win32') {
            console.log('   - Windows: cd win && start-adsellers.bat');
        } else {
            console.log('   - macOS/Linux: cd mac && ./start-adsellers.sh');
        }
        
        console.log('');
        logWarning('After installing Node.js, run this setup script again.');
        process.exit(1);
    } else {
        const nodeVersion = getCommandVersion('node');
        logSuccess(`Node.js ${nodeVersion} is installed`);
    }

    // Check npm
    log('[CHECK] npm installation...', 'cyan');
    if (!commandExists('npm')) {
        logError('npm is not installed!');
        logError('npm should come with Node.js installation');
        process.exit(1);
    } else {
        const npmVersion = getCommandVersion('npm');
        logSuccess(`npm ${npmVersion} is installed`);
    }

    console.log('');
    logSuccess('System requirements check completed!');
    console.log('');

    // Install backend dependencies
    logInstall('Installing backend dependencies...');
    logInfo('This may take a few minutes...');
    
    if (!runCommand('npm install', projectRoot)) {
        logError('Failed to install backend dependencies');
        logError('Please check your internet connection and try again');
        process.exit(1);
    }
    logSuccess('Backend dependencies installed');
    console.log('');

    // Install frontend dependencies
    logInstall('Installing frontend dependencies...');
    logInfo('This may take a few minutes...');
    
    if (!runCommand('npm install', frontendDir)) {
        logError('Failed to install frontend dependencies');
        logError('Please check your internet connection and try again');
        process.exit(1);
    }
    logSuccess('Frontend dependencies installed');
    console.log('');

    // Setup Prisma (if exists)
    log('[SETUP] Setting up database...', 'magenta');
    const prismaSchema = path.join(projectRoot, 'prisma', 'schema.prisma');
    
    if (fs.existsSync(prismaSchema)) {
        logInfo('Found Prisma schema, generating client...');
        if (runCommand('npx prisma generate', projectRoot)) {
            logSuccess('Prisma client generated');
        } else {
            logWarning('Prisma client generation failed');
            logWarning('You may need to run "npx prisma generate" manually later');
        }
    } else {
        logInfo('No Prisma schema found, skipping database setup');
    }
    console.log('');

    // Setup environment file
    log('[SETUP] Checking environment configuration...', 'magenta');
    const envFile = path.join(projectRoot, '.env');
    const envExample = path.join(projectRoot, '.env.example');

    if (!fs.existsSync(envFile)) {
        if (fs.existsSync(envExample)) {
            logInfo('Creating .env file from .env.example...');
            fs.copyFileSync(envExample, envFile);
            logSuccess('.env file created');
            logWarning('Please review and update .env file with your configuration');
        } else {
            logWarning('No .env.example found');
            logWarning('You may need to create .env file manually');
        }
    } else {
        logSuccess('.env file already exists');
    }
    console.log('');

    // Make scripts executable on Unix-like systems
    if (platform !== 'Windows') {
        log('[SETUP] Making scripts executable...', 'magenta');
        try {
            const macScriptsDir = path.join(runDir, 'mac');
            if (fs.existsSync(macScriptsDir)) {
                execSync(`chmod +x ${path.join(macScriptsDir, '*.sh')}`, { stdio: 'ignore' });
            }
            execSync(`chmod +x ${path.join(runDir, 'setup.sh')}`, { stdio: 'ignore' });
            logSuccess('Scripts are now executable');
        } catch (error) {
            logWarning('Could not make scripts executable automatically');
            logWarning('You may need to run "chmod +x *.sh" manually');
        }
        console.log('');
    }

    // Setup complete
    logHeader('AdSellers Platform Setup Complete!');
    
    logSuccess('Setup completed successfully!');
    console.log('');

    log('[NEXT STEPS] You can now start AdSellers:', 'cyan');
    console.log('');

    if (platform === 'Windows') {
        log('  Windows Users:', 'blue');
        log(`  1. Navigate to: ${path.join(runDir, 'win')}`, 'blue');
        log('  2. Double-click: start-adsellers.bat', 'blue');
        console.log('');
        log('  Or run from command line:', 'blue');
        log(`  cd "${path.join(runDir, 'win')}"`, 'blue');
        log('  start-adsellers.bat', 'blue');
    } else {
        log(`  ${platform} Users:`, 'blue');
        log(`  1. Navigate to: ${path.join(runDir, 'mac')}`, 'blue');
        log('  2. Run: ./start-adsellers.sh', 'blue');
        console.log('');
        log('  Or run from command line:', 'blue');
        log(`  cd "${path.join(runDir, 'mac')}"`, 'blue');
        log('  ./start-adsellers.sh', 'blue');
    }

    console.log('');
    log('[ACCESS] Once started, access your platform at:', 'cyan');
    log('  - Frontend: http://localhost:3000', 'cyan');
    log('  - Backend:  http://localhost:5000', 'cyan');
    console.log('');

    log('[DOCS] For more information, see:', 'cyan');
    log(`  - ${path.join(runDir, 'README.md')}`, 'cyan');
    log(`  - ${path.join(runDir, 'CROSS-PLATFORM-GUIDE.md')}`, 'cyan');
    console.log('');

    log('[SUPPORT] If you encounter issues:', 'cyan');
    log(`  1. Check the logs in: ${logsDir}`, 'cyan');
    log('  2. Review the troubleshooting guide in README.md', 'cyan');
    log('  3. Ensure all dependencies are properly installed', 'cyan');
    console.log('');

    logSuccess('Happy coding with AdSellers! 🚀');
    console.log('');
}

// Run the setup
setupAdSellers().catch((error) => {
    logError(`Setup failed: ${error.message}`);
    process.exit(1);
});

export { setupAdSellers };
