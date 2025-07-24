#!/usr/bin/env node

const { exec, spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

class TestSuiteStarter {
  constructor() {
    this.testDir = __dirname;
    this.packageJsonPath = path.join(this.testDir, 'package.json');
  }

  async start() {
    console.log(chalk.blue('🚀 AdSellers Test Suite Starter'));
    console.log(chalk.blue('='.repeat(40)));
    
    try {
      await this.checkDependencies();
      await this.showMenu();
    } catch (error) {
      console.error(chalk.red('❌ Startup failed:'), error.message);
      process.exit(1);
    }
  }

  async checkDependencies() {
    console.log(chalk.yellow('📦 Checking dependencies...'));
    
    const nodeModulesPath = path.join(this.testDir, 'node_modules');
    
    if (!(await fs.pathExists(nodeModulesPath))) {
      console.log(chalk.yellow('📥 Installing dependencies...'));
      await this.installDependencies();
    } else {
      console.log(chalk.green('✅ Dependencies are installed'));
    }
  }

  installDependencies() {
    return new Promise((resolve, reject) => {
      const npm = spawn('npm', ['install'], {
        cwd: this.testDir,
        stdio: 'inherit',
        shell: true
      });
      
      npm.on('close', (code) => {
        if (code === 0) {
          console.log(chalk.green('✅ Dependencies installed successfully'));
          resolve();
        } else {
          reject(new Error(`npm install failed with code ${code}`));
        }
      });
      
      npm.on('error', (error) => {
        reject(new Error(`Failed to start npm install: ${error.message}`));
      });
    });
  }

  async showMenu() {
    console.log('\n' + chalk.blue('📋 Available Options:'));
    console.log('1. Run tests once (CLI)');
    console.log('2. Run tests in watch mode');
    console.log('3. Start web dashboard');
    console.log('4. View latest test results');
    console.log('5. Clean logs directory');
    console.log('6. Exit');
    
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    rl.question('\nSelect an option (1-6): ', async (answer) => {
      rl.close();
      
      switch (answer.trim()) {
        case '1':
          await this.runTests();
          break;
        case '2':
          await this.runTestsWatch();
          break;
        case '3':
          await this.startWebDashboard();
          break;
        case '4':
          await this.viewLatestResults();
          break;
        case '5':
          await this.cleanLogs();
          break;
        case '6':
          console.log(chalk.blue('👋 Goodbye!'));
          process.exit(0);
          break;
        default:
          console.log(chalk.red('❌ Invalid option. Please try again.'));
          await this.showMenu();
      }
    });
  }

  runTests() {
    console.log(chalk.yellow('🧪 Running tests...'));
    return this.executeCommand('npm', ['test']);
  }

  runTestsWatch() {
    console.log(chalk.yellow('👀 Starting watch mode...'));
    console.log(chalk.gray('Press Ctrl+C to stop'));
    return this.executeCommand('npm', ['run', 'test:watch']);
  }

  startWebDashboard() {
    console.log(chalk.yellow('🌐 Starting web dashboard...'));
    console.log(chalk.blue('Dashboard will be available at: http://localhost:3333'));
    console.log(chalk.gray('Press Ctrl+C to stop'));
    return this.executeCommand('npm', ['run', 'test:web']);
  }

  async viewLatestResults() {
    try {
      const logsDir = path.join(this.testDir, 'logs');
      
      if (!(await fs.pathExists(logsDir))) {
        console.log(chalk.yellow('📄 No test results found. Run tests first.'));
        await this.showMenu();
        return;
      }
      
      const logFiles = (await fs.readdir(logsDir))
        .filter(file => file.startsWith('test-results-') && file.endsWith('.json'))
        .sort()
        .reverse();
      
      if (logFiles.length === 0) {
        console.log(chalk.yellow('📄 No test results found. Run tests first.'));
        await this.showMenu();
        return;
      }
      
      const latestLog = logFiles[0];
      const logPath = path.join(logsDir, latestLog);
      const results = await fs.readJson(logPath);
      
      console.log('\n' + chalk.blue('📊 Latest Test Results'));
      console.log(chalk.blue('='.repeat(30)));
      console.log(`${chalk.gray('Timestamp:')} ${results.timestamp}`);
      console.log(`${chalk.gray('Total Files:')} ${results.summary.totalFiles}`);
      console.log(`${chalk.green('Passed:')} ${results.summary.passedTests}`);
      console.log(`${chalk.yellow('Warnings:')} ${results.summary.warnings}`);
      console.log(`${chalk.red('Errors:')} ${results.summary.errors}`);
      console.log(`${chalk.blue('Recommendations:')} ${results.details.recommendations.length}`);
      
      if (results.summary.errors > 0) {
        console.log('\n' + chalk.red('❌ Issues found - check the web dashboard for details'));
      } else if (results.summary.warnings > 0) {
        console.log('\n' + chalk.yellow('⚠️  Warnings found - consider reviewing them'));
      } else {
        console.log('\n' + chalk.green('✅ All tests passed!'));
      }
      
      console.log('\n' + chalk.gray('💡 Tip: Use option 3 to start the web dashboard for detailed analysis'));
      
    } catch (error) {
      console.error(chalk.red('❌ Failed to read test results:'), error.message);
    }
    
    await this.showMenu();
  }

  async cleanLogs() {
    try {
      const logsDir = path.join(this.testDir, 'logs');
      
      if (await fs.pathExists(logsDir)) {
        await fs.emptyDir(logsDir);
        console.log(chalk.green('✅ Logs directory cleaned'));
      } else {
        console.log(chalk.yellow('📁 Logs directory doesn\'t exist'));
      }
    } catch (error) {
      console.error(chalk.red('❌ Failed to clean logs:'), error.message);
    }
    
    await this.showMenu();
  }

  executeCommand(command, args) {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd: this.testDir,
        stdio: 'inherit',
        shell: true
      });
      
      child.on('close', (code) => {
        if (code === 0) {
          console.log(chalk.green('\n✅ Command completed successfully'));
        } else {
          console.log(chalk.red(`\n❌ Command failed with code ${code}`));
        }
        this.showMenu().then(resolve).catch(reject);
      });
      
      child.on('error', (error) => {
        console.error(chalk.red('❌ Command failed:'), error.message);
        this.showMenu().then(resolve).catch(reject);
      });
    });
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n' + chalk.blue('👋 Goodbye!'));
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n' + chalk.blue('👋 Goodbye!'));
  process.exit(0);
});

// Start the application
if (require.main === module) {
  const starter = new TestSuiteStarter();
  starter.start().catch(console.error);
}

module.exports = TestSuiteStarter;