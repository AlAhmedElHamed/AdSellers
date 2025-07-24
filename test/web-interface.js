const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const fs = require('fs-extra');
const TestRunner = require('./test-runner');
const glob = require('glob');
const moment = require('moment');

class WebTestInterface {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.io = socketIo(this.server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });
    this.port = 3333;
    this.setupRoutes();
    this.setupSocketHandlers();
  }

  setupRoutes() {
    // Serve static files
    this.app.use(express.static(path.join(__dirname, 'public')));
    this.app.use(express.json());

    // Main dashboard
    this.app.get('/', (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });

    // API endpoints
    this.app.get('/api/logs', async (req, res) => {
      try {
        const logsDir = path.join(__dirname, 'logs');
        const logFiles = glob.sync('test-results-*.json', { cwd: logsDir });
        
        const logs = await Promise.all(
          logFiles.map(async (file) => {
            const filePath = path.join(logsDir, file);
            const content = await fs.readJson(filePath);
            return {
              filename: file,
              timestamp: content.timestamp,
              summary: content.summary
            };
          })
        );
        
        logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        res.json(logs);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/logs/:filename', async (req, res) => {
      try {
        const logPath = path.join(__dirname, 'logs', req.params.filename);
        const content = await fs.readJson(logPath);
        res.json(content);
      } catch (error) {
        res.status(404).json({ error: 'Log file not found' });
      }
    });

    this.app.post('/api/run-tests', (req, res) => {
      this.runTestsWithSocket();
      res.json({ message: 'Tests started' });
    });
  }

  setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      console.log('Client connected to test interface');
      
      socket.on('run-tests', () => {
        this.runTestsWithSocket();
      });
      
      socket.on('disconnect', () => {
        console.log('Client disconnected from test interface');
      });
    });
  }

  async runTestsWithSocket() {
    const runner = new TestRunner();
    
    // Override console methods to capture output
    const originalLog = console.log;
    const originalError = console.error;
    
    console.log = (...args) => {
      const message = args.join(' ');
      this.io.emit('test-output', { type: 'log', message, timestamp: moment().format('HH:mm:ss') });
      originalLog(...args);
    };
    
    console.error = (...args) => {
      const message = args.join(' ');
      this.io.emit('test-output', { type: 'error', message, timestamp: moment().format('HH:mm:ss') });
      originalError(...args);
    };
    
    try {
      this.io.emit('test-started');
      await runner.run();
      this.io.emit('test-completed', runner.testResults);
    } catch (error) {
      this.io.emit('test-error', { error: error.message });
    } finally {
      // Restore console methods
      console.log = originalLog;
      console.error = originalError;
    }
  }

  start() {
    this.server.listen(this.port, () => {
      console.log(`\n🌐 Test Web Interface running at: http://localhost:${this.port}`);
      console.log('📊 Access the dashboard to run tests and view results\n');
    });
  }
}

// Start the web interface
if (require.main === module) {
  const webInterface = new WebTestInterface();
  webInterface.start();
}

module.exports = WebTestInterface;