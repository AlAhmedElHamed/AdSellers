#!/usr/bin/env node

/**
 * AdSellers Platform Simple Setup Script
 * Cross-platform setup that works reliably
 */

import { execSync } from 'child_process';
import { existsSync, mkdirSync, copyFileSync } from 'fs';
import { join, resolve } from 'path';
import { platform } from 'os';

// Colors for output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    blue: '\x1b[34m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function runCommand(command, cwd = process.cwd()) {
    try {
        execSync(command, { cwd, stdio: 'inherit' });
        return true;
    } catch (error) {
        return false;
    }
}

function checkCommand(command) {
    try {
        execSync(`${command} --version`, { stdio: 'ignore' });
        return true;
    } catch (error) {
        return false;
    }
}

console.log('');
log('========================================', 'green');
log('   AdSellers Platform Setup', 'green');
log('========================================', 'green');
console.log('');

const platformName = platform() === 'win32' ? 'Windows' : platform() === 'darwin' ? 'macOS' : 'Linux';
log(`[INFO] Detected platform: ${platformName}`, 'cyan');
console.log('');

// Check Node.js
log('[CHECK] Node.js installation...', 'cyan');
if (!checkCommand('node')) {
    log('[ERROR] Node.js is not installed!', 'red');
    log('[INFO] Please install Node.js from: https://nodejs.org/', 'yellow');
    process.exit(1);
}
log('[SUCCESS] Node.js is available', 'green');

// Check npm
log('[CHECK] npm installation...', 'cyan');
if (!checkCommand('npm')) {
    log('[ERROR] npm is not installed!', 'red');
    process.exit(1);
}
log('[SUCCESS] npm is available', 'green');
console.log('');

// Project paths (we're in the run folder, so go up one level)
const projectRoot = resolve('..');
const frontendDir = join(projectRoot, 'frontend');
const runDir = resolve('.');
const logsDir = join(runDir, 'logs');

// Validate project structure
log('[CHECK] Project structure...', 'cyan');
if (!existsSync(join(projectRoot, 'package.json'))) {
    log('[ERROR] Cannot find package.json in project root', 'red');
    process.exit(1);
}
if (!existsSync(join(frontendDir, 'package.json'))) {
    log('[ERROR] Cannot find frontend package.json', 'red');
    process.exit(1);
}
log('[SUCCESS] Project structure validated', 'green');
console.log('');

// Create logs directory
if (!existsSync(logsDir)) {
    mkdirSync(logsDir, { recursive: true });
    log('[SUCCESS] Created logs directory', 'green');
}

// Install backend dependencies
log('[INSTALL] Installing backend dependencies...', 'blue');
log('[INFO] This may take a few minutes...', 'cyan');
if (!runCommand('npm install', projectRoot)) {
    log('[ERROR] Failed to install backend dependencies', 'red');
    process.exit(1);
}
log('[SUCCESS] Backend dependencies installed', 'green');
console.log('');

// Install frontend dependencies
log('[INSTALL] Installing frontend dependencies...', 'blue');
log('[INFO] This may take a few minutes...', 'cyan');
if (!runCommand('npm install', frontendDir)) {
    log('[ERROR] Failed to install frontend dependencies', 'red');
    process.exit(1);
}
log('[SUCCESS] Frontend dependencies installed', 'green');
console.log('');

// Setup Prisma if exists
const prismaSchema = join(projectRoot, 'prisma', 'schema.prisma');
if (existsSync(prismaSchema)) {
    log('[SETUP] Setting up Prisma database client...', 'blue');
    if (runCommand('npx prisma generate', projectRoot)) {
        log('[SUCCESS] Prisma client generated', 'green');
    } else {
        log('[WARNING] Prisma client generation failed', 'yellow');
    }
} else {
    log('[INFO] No Prisma schema found, skipping', 'cyan');
}
console.log('');

// Setup environment file
const envFile = join(projectRoot, '.env');
const envExample = join(projectRoot, '.env.example');

if (!existsSync(envFile) && existsSync(envExample)) {
    log('[SETUP] Creating .env file from template...', 'blue');
    copyFileSync(envExample, envFile);
    log('[SUCCESS] .env file created', 'green');
    log('[WARNING] Please review and update .env file', 'yellow');
} else if (existsSync(envFile)) {
    log('[INFO] .env file already exists', 'cyan');
} else {
    log('[WARNING] No .env.example found', 'yellow');
}
console.log('');

// Make scripts executable on Unix
if (platform() !== 'win32') {
    log('[SETUP] Making scripts executable...', 'blue');
    try {
        runCommand('chmod +x run/mac/*.sh', projectRoot);
        runCommand('chmod +x run/setup.sh', projectRoot);
        log('[SUCCESS] Scripts are now executable', 'green');
    } catch (error) {
        log('[WARNING] Could not make scripts executable', 'yellow');
    }
    console.log('');
}

// Setup complete
log('========================================', 'green');
log('   Setup Complete!', 'green');
log('========================================', 'green');
console.log('\n🚀 Setup completed successfully!');
console.log('\n📖 Next Steps:');
console.log('1. Review the .env file and add your API keys');
console.log('2. Start the platform:');
if (platform() === 'win32') {
    console.log('   - Windows: cd win && start-adsellers.bat');
} else {
    console.log('   - macOS/Linux: cd mac && ./start-adsellers.sh');
}
console.log('');

log('[ACCESS] Once started:', 'cyan');
log('  Frontend: http://localhost:3000', 'blue');
log('  Backend:  http://localhost:5000', 'blue');
console.log('');

log('Happy coding with AdSellers! 🚀', 'green');
console.log('');
