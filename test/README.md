# AdSellers Automated Test Suite

A comprehensive automated testing framework for the AdSellers project that performs static code analysis, dependency checking, file validation, and provides actionable recommendations.

## Features

### 🔍 **Static Code Analysis**
- Scans TypeScript, JavaScript, and Vue files
- Detects potential security vulnerabilities
- Identifies code quality issues
- Finds TODO/FIXME comments
- Checks for hardcoded URLs and console.log statements
- Validates error handling patterns

### 📦 **Dependency Management**
- Analyzes package.json files
- Checks for missing essential packages
- Identifies potentially outdated dependencies
- Validates dependency structure

### 📁 **File Structure Validation**
- Ensures required files exist
- Checks for empty directories
- Validates project structure
- Identifies missing configuration files

### 🌐 **API Testing**
- Validates server setup
- Checks route configurations
- Verifies middleware setup
- Tests CORS configuration

### 💡 **Smart Recommendations**
- Security improvements
- Performance optimizations
- Code quality enhancements
- Testing suggestions

### 📊 **Web Dashboard**
- Real-time test execution
- Interactive results viewer
- Test history tracking
- Detailed issue reporting

## Installation

1. Navigate to the test directory:
```bash
cd test
```

2. Install dependencies:
```bash
npm install
```

## Usage

### Command Line Interface

#### Run Tests Once
```bash
npm test
```

#### Watch Mode (Auto-run on file changes)
```bash
npm run test:watch
```

### Web Interface

#### Start Web Dashboard
```bash
npm run test:web
```

Then open your browser to: `http://localhost:3333`

#### Web Dashboard Features
- **Run Tests**: Execute the full test suite with real-time output
- **View Results**: Interactive dashboard with metrics and detailed reports
- **Test History**: Browse previous test runs and results
- **Detailed Analysis**: Drill down into specific issues and recommendations

## Test Results

### Log Files
Test results are automatically saved to `logs/` directory with timestamps:
- `test-results-YYYY-MM-DD-HH-mm-ss.json`

### Result Structure
```json
{
  "timestamp": "2024-01-15 14:30:00",
  "summary": {
    "totalFiles": 45,
    "passedTests": 40,
    "failedTests": 2,
    "warnings": 8,
    "errors": 2
  },
  "details": {
    "staticAnalysis": [...],
    "dependencyCheck": [...],
    "fileValidation": [...],
    "apiTests": [...],
    "recommendations": [...]
  }
}
```

## Configuration

### Test Runner Settings
Modify `test-runner.js` to customize:
- File patterns to analyze
- Analysis rules and severity levels
- Required files and directories
- Recommendation criteria

### Web Interface Settings
Modify `web-interface.js` to customize:
- Port number (default: 3333)
- Socket.io configuration
- API endpoints

## Understanding Results

### Severity Levels
- **Error**: Critical issues that need immediate attention
- **Warning**: Important issues that should be addressed
- **Info**: Informational items for awareness

### Issue Categories

#### Static Analysis Issues
- **Security**: Potential vulnerabilities (eval, innerHTML)
- **Code Quality**: Console.log statements, missing error handling
- **Maintainability**: TODO/FIXME comments
- **Configuration**: Hardcoded URLs, missing environment variables

#### Dependency Issues
- **Missing**: Essential packages not installed
- **Outdated**: Packages that may have newer versions
- **Security**: Known vulnerable packages

#### File Validation Issues
- **Missing Files**: Required configuration or source files
- **Empty Directories**: Directories that should contain files
- **Structure**: Project organization issues

### Recommendations

#### Security Recommendations
- Implement rate limiting
- Add input validation
- Use HTTPS in production
- Secure API endpoints

#### Performance Recommendations
- Implement caching strategies
- Optimize database queries
- Use CDN for static assets
- Enable compression

#### Code Quality Recommendations
- Add comprehensive error handling
- Implement logging strategy
- Add unit tests
- Use TypeScript strictly

## Integration

### CI/CD Integration
Add to your CI/CD pipeline:

```yaml
# GitHub Actions example
- name: Run Test Suite
  run: |
    cd test
    npm install
    npm test
```

### Pre-commit Hooks
Add to package.json:

```json
{
  "husky": {
    "hooks": {
      "pre-commit": "cd test && npm test"
    }
  }
}
```

### IDE Integration
Add VS Code task in `.vscode/tasks.json`:

```json
{
  "label": "Run AdSellers Tests",
  "type": "shell",
  "command": "cd test && npm test",
  "group": "test"
}
```

## Extending the Test Suite

### Adding New Analysis Rules

1. Modify `analyzeFileContent()` in `test-runner.js`
2. Add new issue detection logic
3. Define severity levels and messages

### Adding New Test Categories

1. Create new analysis method in `TestRunner` class
2. Add to the main `run()` method
3. Update result structure and web interface

### Custom Recommendations

1. Modify `generateRecommendations()` method
2. Add category-specific logic
3. Define priority levels and implementation steps

## Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Change port in web-interface.js
this.port = 3334; // or any available port
```

#### Permission Errors
```bash
# Ensure proper file permissions
chmod +x test-runner.js
```

#### Missing Dependencies
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### Debug Mode
Enable detailed logging:

```bash
DEBUG=test:* npm test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Submit a pull request

## License

MIT License - see the main project LICENSE file for details.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review test logs in the `logs/` directory
3. Open an issue in the main project repository

---

**Happy Testing! 🚀**