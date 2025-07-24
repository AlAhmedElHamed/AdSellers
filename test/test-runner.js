const fs = require('fs-extra');
const path = require('path');
const { exec } = require('child_process');
const chalk = require('chalk');
const glob = require('glob');
const moment = require('moment');

class TestRunner {
  constructor() {
    this.projectRoot = path.resolve(__dirname, '..');
    this.testResults = {
      timestamp: moment().format('YYYY-MM-DD HH:mm:ss'),
      summary: {
        totalFiles: 0,
        passedTests: 0,
        failedTests: 0,
        warnings: 0,
        errors: 0
      },
      details: {
        staticAnalysis: [],
        dependencyCheck: [],
        fileValidation: [],
        apiTests: [],
        recommendations: []
      }
    };
    this.logFile = path.join(__dirname, 'logs', `test-results-${moment().format('YYYY-MM-DD-HH-mm-ss')}.json`);
  }

  async run() {
    console.log(chalk.blue('🚀 Starting AdSellers Automated Test Suite'));
    console.log(chalk.gray(`Project Root: ${this.projectRoot}`));
    console.log(chalk.gray(`Log File: ${this.logFile}`));
    console.log('\n');

    try {
      await this.ensureLogDirectory();
      await this.runStaticAnalysis();
      await this.checkDependencies();
      await this.validateFiles();
      await this.runApiTests();
      await this.generateRecommendations();
      await this.saveResults();
      this.printSummary();
    } catch (error) {
      console.error(chalk.red('❌ Test suite failed:'), error.message);
      this.testResults.summary.errors++;
      await this.saveResults();
    }
  }

  async ensureLogDirectory() {
    const logDir = path.join(__dirname, 'logs');
    await fs.ensureDir(logDir);
  }

  async runStaticAnalysis() {
    console.log(chalk.yellow('📊 Running Static Code Analysis...'));
    
    try {
      // TypeScript files analysis
      const tsFiles = glob.sync('**/*.ts', { cwd: this.projectRoot, ignore: ['node_modules/**', 'dist/**', 'test/**'] });
      const vueFiles = glob.sync('**/*.vue', { cwd: this.projectRoot, ignore: ['node_modules/**', 'dist/**', 'test/**'] });
      const jsFiles = glob.sync('**/*.js', { cwd: this.projectRoot, ignore: ['node_modules/**', 'dist/**', 'test/**'] });
      
      this.testResults.summary.totalFiles = tsFiles.length + vueFiles.length + jsFiles.length;
      
      // Check for common issues
      for (const file of [...tsFiles, ...vueFiles, ...jsFiles]) {
        const filePath = path.join(this.projectRoot, file);
        const content = await fs.readFile(filePath, 'utf8');
        
        const issues = this.analyzeFileContent(content, file);
        if (issues.length > 0) {
          this.testResults.details.staticAnalysis.push({
            file,
            issues
          });
          this.testResults.summary.warnings += issues.filter(i => i.severity === 'warning').length;
          this.testResults.summary.errors += issues.filter(i => i.severity === 'error').length;
        } else {
          this.testResults.summary.passedTests++;
        }
      }
      
      console.log(chalk.green(`✅ Analyzed ${this.testResults.summary.totalFiles} files`));
    } catch (error) {
      console.error(chalk.red('❌ Static analysis failed:'), error.message);
      this.testResults.summary.errors++;
    }
  }

  analyzeFileContent(content, filename) {
    const issues = [];
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
      const lineNum = index + 1;
      
      // Check for console.log statements
      if (line.includes('console.log') && !line.includes('//')) {
        issues.push({
          line: lineNum,
          severity: 'warning',
          message: 'Console.log statement found - consider using proper logging',
          code: line.trim()
        });
      }
      
      // Check for TODO/FIXME comments
      if (line.includes('TODO') || line.includes('FIXME')) {
        issues.push({
          line: lineNum,
          severity: 'info',
          message: 'TODO/FIXME comment found',
          code: line.trim()
        });
      }
      
      // Check for hardcoded URLs
      if (line.match(/https?:\/\/[^\s"']+/) && !line.includes('//')) {
        issues.push({
          line: lineNum,
          severity: 'warning',
          message: 'Hardcoded URL found - consider using environment variables',
          code: line.trim()
        });
      }
      
      // Check for potential security issues
      if (line.includes('eval(') || line.includes('innerHTML =')) {
        issues.push({
          line: lineNum,
          severity: 'error',
          message: 'Potential security vulnerability detected',
          code: line.trim()
        });
      }
      
      // Check for missing error handling
      if (line.includes('await ') && !content.includes('try') && !content.includes('catch')) {
        issues.push({
          line: lineNum,
          severity: 'warning',
          message: 'Async operation without error handling',
          code: line.trim()
        });
      }
    });
    
    return issues;
  }

  async checkDependencies() {
    console.log(chalk.yellow('📦 Checking Dependencies...'));
    
    try {
      const packageJsonPath = path.join(this.projectRoot, 'package.json');
      const frontendPackageJsonPath = path.join(this.projectRoot, 'frontend', 'package.json');
      
      const issues = [];
      
      // Check main package.json
      if (await fs.pathExists(packageJsonPath)) {
        const packageJson = await fs.readJson(packageJsonPath);
        const depIssues = this.analyzeDependencies(packageJson, 'root');
        issues.push(...depIssues);
      }
      
      // Check frontend package.json
      if (await fs.pathExists(frontendPackageJsonPath)) {
        const packageJson = await fs.readJson(frontendPackageJsonPath);
        const depIssues = this.analyzeDependencies(packageJson, 'frontend');
        issues.push(...depIssues);
      }
      
      this.testResults.details.dependencyCheck = issues;
      console.log(chalk.green(`✅ Dependency check completed`));
    } catch (error) {
      console.error(chalk.red('❌ Dependency check failed:'), error.message);
      this.testResults.summary.errors++;
    }
  }

  analyzeDependencies(packageJson, location) {
    const issues = [];
    const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
    
    // Check for outdated or vulnerable packages
    const potentiallyOutdated = ['vue', 'express', 'typescript', 'vite'];
    
    potentiallyOutdated.forEach(pkg => {
      if (dependencies[pkg]) {
        issues.push({
          package: pkg,
          version: dependencies[pkg],
          location,
          severity: 'info',
          message: `Consider checking if ${pkg} has newer versions available`
        });
      }
    });
    
    // Check for missing essential packages
    const essentialPackages = {
      root: ['express', 'cors', 'helmet', 'dotenv'],
      frontend: ['vue', 'vue-router', 'axios']
    };
    
    essentialPackages[location]?.forEach(pkg => {
      if (!dependencies[pkg]) {
        issues.push({
          package: pkg,
          location,
          severity: 'warning',
          message: `Essential package ${pkg} is missing`
        });
      }
    });
    
    return issues;
  }

  async validateFiles() {
    console.log(chalk.yellow('📁 Validating File Structure...'));
    
    try {
      const requiredFiles = [
        '.env.example',
        'package.json',
        'README.md',
        'src/server.ts',
        'frontend/package.json',
        'frontend/src/main.ts'
      ];
      
      const issues = [];
      
      for (const file of requiredFiles) {
        const filePath = path.join(this.projectRoot, file);
        if (!(await fs.pathExists(filePath))) {
          issues.push({
            file,
            severity: 'error',
            message: `Required file ${file} is missing`
          });
          this.testResults.summary.errors++;
        }
      }
      
      // Check for empty directories
      const directories = ['src/controllers', 'src/routes', 'src/services', 'frontend/src/components'];
      
      for (const dir of directories) {
        const dirPath = path.join(this.projectRoot, dir);
        if (await fs.pathExists(dirPath)) {
          const files = await fs.readdir(dirPath);
          if (files.length === 0) {
            issues.push({
              file: dir,
              severity: 'warning',
              message: `Directory ${dir} is empty`
            });
            this.testResults.summary.warnings++;
          }
        }
      }
      
      this.testResults.details.fileValidation = issues;
      console.log(chalk.green(`✅ File validation completed`));
    } catch (error) {
      console.error(chalk.red('❌ File validation failed:'), error.message);
      this.testResults.summary.errors++;
    }
  }

  async runApiTests() {
    console.log(chalk.yellow('🌐 Running API Tests...'));
    
    try {
      // Check if server files exist and have basic structure
      const serverPath = path.join(this.projectRoot, 'src', 'server.ts');
      const routesDir = path.join(this.projectRoot, 'src', 'routes');
      
      const issues = [];
      
      if (await fs.pathExists(serverPath)) {
        const serverContent = await fs.readFile(serverPath, 'utf8');
        
        if (!serverContent.includes('express')) {
          issues.push({
            test: 'Server Setup',
            severity: 'error',
            message: 'Server file does not import Express'
          });
        }
        
        if (!serverContent.includes('cors')) {
          issues.push({
            test: 'CORS Setup',
            severity: 'warning',
            message: 'CORS middleware not found in server setup'
          });
        }
      }
      
      if (await fs.pathExists(routesDir)) {
        const routeFiles = await fs.readdir(routesDir);
        if (routeFiles.length === 0) {
          issues.push({
            test: 'API Routes',
            severity: 'warning',
            message: 'No route files found'
          });
        }
      }
      
      this.testResults.details.apiTests = issues;
      console.log(chalk.green(`✅ API tests completed`));
    } catch (error) {
      console.error(chalk.red('❌ API tests failed:'), error.message);
      this.testResults.summary.errors++;
    }
  }

  async generateRecommendations() {
    console.log(chalk.yellow('💡 Generating Recommendations...'));
    
    const recommendations = [];
    
    // Security recommendations
    recommendations.push({
      category: 'Security',
      priority: 'high',
      title: 'Implement rate limiting',
      description: 'Add rate limiting middleware to prevent abuse',
      implementation: 'Use express-rate-limit package'
    });
    
    recommendations.push({
      category: 'Security',
      priority: 'high',
      title: 'Add input validation',
      description: 'Implement comprehensive input validation for all API endpoints',
      implementation: 'Use joi or express-validator'
    });
    
    // Performance recommendations
    recommendations.push({
      category: 'Performance',
      priority: 'medium',
      title: 'Implement caching',
      description: 'Add Redis caching for frequently accessed data',
      implementation: 'Use Redis with appropriate TTL values'
    });
    
    // Code quality recommendations
    recommendations.push({
      category: 'Code Quality',
      priority: 'medium',
      title: 'Add comprehensive error handling',
      description: 'Implement global error handling middleware',
      implementation: 'Create centralized error handling system'
    });
    
    // Testing recommendations
    recommendations.push({
      category: 'Testing',
      priority: 'high',
      title: 'Add unit tests',
      description: 'Implement unit tests for all services and controllers',
      implementation: 'Use Jest or Mocha testing framework'
    });
    
    this.testResults.details.recommendations = recommendations;
    console.log(chalk.green(`✅ Generated ${recommendations.length} recommendations`));
  }

  async saveResults() {
    try {
      await fs.writeJson(this.logFile, this.testResults, { spaces: 2 });
      console.log(chalk.blue(`📄 Results saved to: ${this.logFile}`));
    } catch (error) {
      console.error(chalk.red('❌ Failed to save results:'), error.message);
    }
  }

  printSummary() {
    console.log('\n' + chalk.blue('📊 TEST SUMMARY'));
    console.log(chalk.blue('='.repeat(50)));
    console.log(`${chalk.gray('Total Files:')} ${this.testResults.summary.totalFiles}`);
    console.log(`${chalk.green('Passed:')} ${this.testResults.summary.passedTests}`);
    console.log(`${chalk.red('Errors:')} ${this.testResults.summary.errors}`);
    console.log(`${chalk.yellow('Warnings:')} ${this.testResults.summary.warnings}`);
    console.log(`${chalk.blue('Recommendations:')} ${this.testResults.details.recommendations.length}`);
    console.log(chalk.blue('='.repeat(50)));
    
    if (this.testResults.summary.errors > 0) {
      console.log(chalk.red('❌ Tests completed with errors'));
    } else if (this.testResults.summary.warnings > 0) {
      console.log(chalk.yellow('⚠️  Tests completed with warnings'));
    } else {
      console.log(chalk.green('✅ All tests passed!'));
    }
  }
}

// Run the test suite
if (require.main === module) {
  const runner = new TestRunner();
  runner.run().catch(console.error);
}

module.exports = TestRunner;