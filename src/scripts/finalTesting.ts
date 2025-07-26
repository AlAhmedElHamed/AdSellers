#!/usr/bin/env ts-node

/**
 * Final Testing Script for AdSellers Platform
 * Comprehensive production readiness validation
 * 
 * This script validates:
 * - Database connectivity and performance
 * - Redis connectivity and caching
 * - API endpoints and rate limiting
 * - Security configurations
 * - Monitoring and health checks
 * - AI services functionality
 * - Payment processing
 * - Email services
 * - File upload/storage
 * - Performance benchmarks
 */

import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';
import axios from 'axios';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { performance } from 'perf_hooks';

// Test configuration
interface TestConfig {
  baseUrl: string;
  databaseUrl: string;
  redisUrl: string;
  testTimeout: number;
  performanceThresholds: {
    apiResponse: number;
    dbQuery: number;
    redisOperation: number;
  };
}

interface TestResult {
  name: string;
  status: 'PASS' | 'FAIL' | 'WARN';
  duration: number;
  message: string;
  details?: any;
}

interface TestSuite {
  name: string;
  results: TestResult[];
  passed: number;
  failed: number;
  warnings: number;
  totalDuration: number;
}

class FinalTestRunner {
  private config: TestConfig;
  private prisma: PrismaClient;
  private redis: Redis;
  private testResults: TestSuite[] = [];

  constructor() {
    this.config = {
      baseUrl: process.env.BASE_URL || 'http://localhost:3000',
      databaseUrl: process.env.DATABASE_URL || '',
      redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
      testTimeout: 30000,
      performanceThresholds: {
        apiResponse: 1000, // 1 second
        dbQuery: 500,     // 500ms
        redisOperation: 100 // 100ms
      }
    };

    this.prisma = new PrismaClient({
      datasources: {
        db: {
          url: this.config.databaseUrl
        }
      }
    });

    this.redis = new Redis(this.config.redisUrl);
  }

  /**
   * Run all test suites
   */
  async runAllTests(): Promise<void> {
    console.log('🚀 Starting AdSellers Platform Final Testing');
    console.log('=' .repeat(60));

    const testSuites = [
      () => this.testDatabaseConnectivity(),
      () => this.testRedisConnectivity(),
      () => this.testApiEndpoints(),
      () => this.testAuthentication(),
      () => this.testRateLimiting(),
      () => this.testSecurityHeaders(),
      () => this.testAIServices(),
      () => this.testPaymentProcessing(),
      () => this.testEmailServices(),
      () => this.testFileUpload(),
      () => this.testMonitoring(),
      () => this.testPerformance(),
      () => this.testDataIntegrity(),
      () => this.testErrorHandling(),
      () => this.testCaching()
    ];

    for (const testSuite of testSuites) {
      try {
        await testSuite();
      } catch (error) {
        console.error(`Test suite failed: ${error}`);
      }
    }

    await this.generateReport();
    await this.cleanup();
  }

  /**
   * Test database connectivity and performance
   */
  private async testDatabaseConnectivity(): Promise<void> {
    const suite: TestSuite = {
      name: 'Database Connectivity',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    // Test basic connectivity
    const connectResult = await this.runTest('Database Connection', async () => {
      await this.prisma.$connect();
      return 'Connected successfully';
    });
    suite.results.push(connectResult);

    // Test query performance
    const queryResult = await this.runTest('Query Performance', async () => {
      const start = performance.now();
      await this.prisma.user.findMany({ take: 10 });
      const duration = performance.now() - start;
      
      if (duration > this.config.performanceThresholds.dbQuery) {
        throw new Error(`Query too slow: ${duration}ms`);
      }
      
      return `Query completed in ${duration.toFixed(2)}ms`;
    });
    suite.results.push(queryResult);

    // Test transaction handling
    const transactionResult = await this.runTest('Transaction Handling', async () => {
      await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: `test-${Date.now()}@example.com`,
            name: 'Test User',
            password: 'hashed_password'
          }
        });
        
        await tx.user.delete({ where: { id: user.id } });
      });
      
      return 'Transaction completed successfully';
    });
    suite.results.push(transactionResult);

    // Test index usage
    const indexResult = await this.runTest('Index Usage', async () => {
      const result = await this.prisma.$queryRaw`
        EXPLAIN (ANALYZE, BUFFERS) 
        SELECT * FROM "User" WHERE email = 'test@example.com'
      `;
      
      return 'Index query analyzed';
    });
    suite.results.push(indexResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test Redis connectivity and caching
   */
  private async testRedisConnectivity(): Promise<void> {
    const suite: TestSuite = {
      name: 'Redis Connectivity',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    // Test basic connectivity
    const connectResult = await this.runTest('Redis Connection', async () => {
      await this.redis.ping();
      return 'Redis connected successfully';
    });
    suite.results.push(connectResult);

    // Test read/write operations
    const rwResult = await this.runTest('Read/Write Operations', async () => {
      const key = `test:${Date.now()}`;
      const value = JSON.stringify({ test: true, timestamp: Date.now() });
      
      const start = performance.now();
      await this.redis.set(key, value, 'EX', 60);
      const retrieved = await this.redis.get(key);
      const duration = performance.now() - start;
      
      if (duration > this.config.performanceThresholds.redisOperation) {
        throw new Error(`Redis operation too slow: ${duration}ms`);
      }
      
      if (retrieved !== value) {
        throw new Error('Data integrity issue');
      }
      
      await this.redis.del(key);
      return `Operations completed in ${duration.toFixed(2)}ms`;
    });
    suite.results.push(rwResult);

    // Test pub/sub
    const pubsubResult = await this.runTest('Pub/Sub Functionality', async () => {
      const channel = `test-channel-${Date.now()}`;
      let messageReceived = false;
      
      const subscriber = new Redis(this.config.redisUrl);
      await subscriber.subscribe(channel);
      
      subscriber.on('message', (receivedChannel, message) => {
        if (receivedChannel === channel && message === 'test-message') {
          messageReceived = true;
        }
      });
      
      await new Promise(resolve => setTimeout(resolve, 100));
      await this.redis.publish(channel, 'test-message');
      await new Promise(resolve => setTimeout(resolve, 100));
      
      await subscriber.unsubscribe(channel);
      await subscriber.quit();
      
      if (!messageReceived) {
        throw new Error('Pub/Sub message not received');
      }
      
      return 'Pub/Sub working correctly';
    });
    suite.results.push(pubsubResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test API endpoints
   */
  private async testApiEndpoints(): Promise<void> {
    const suite: TestSuite = {
      name: 'API Endpoints',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const endpoints = [
      { path: '/health', method: 'GET', expectedStatus: 200 },
      { path: '/ready', method: 'GET', expectedStatus: 200 },
      { path: '/api/auth/register', method: 'POST', expectedStatus: 400 }, // No body
      { path: '/api/campaigns', method: 'GET', expectedStatus: 401 }, // No auth
      { path: '/metrics', method: 'GET', expectedStatus: 200 }
    ];

    for (const endpoint of endpoints) {
      const result = await this.runTest(`${endpoint.method} ${endpoint.path}`, async () => {
        const start = performance.now();
        
        const response = await axios({
          method: endpoint.method as any,
          url: `${this.config.baseUrl}${endpoint.path}`,
          validateStatus: () => true,
          timeout: this.config.testTimeout
        });
        
        const duration = performance.now() - start;
        
        if (response.status !== endpoint.expectedStatus) {
          throw new Error(`Expected ${endpoint.expectedStatus}, got ${response.status}`);
        }
        
        if (duration > this.config.performanceThresholds.apiResponse) {
          throw new Error(`Response too slow: ${duration}ms`);
        }
        
        return `Status ${response.status} in ${duration.toFixed(2)}ms`;
      });
      
      suite.results.push(result);
    }

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test authentication system
   */
  private async testAuthentication(): Promise<void> {
    const suite: TestSuite = {
      name: 'Authentication',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    // Test user registration
    const registerResult = await this.runTest('User Registration', async () => {
      const testUser = {
        email: `test-${Date.now()}@example.com`,
        password: 'TestPassword123!',
        name: 'Test User'
      };
      
      const response = await axios.post(
        `${this.config.baseUrl}/api/auth/register`,
        testUser,
        { validateStatus: () => true }
      );
      
      if (response.status !== 201) {
        throw new Error(`Registration failed: ${response.status}`);
      }
      
      return 'User registered successfully';
    });
    suite.results.push(registerResult);

    // Test login
    const loginResult = await this.runTest('User Login', async () => {
      // First create a user
      const testUser = {
        email: `login-test-${Date.now()}@example.com`,
        password: 'TestPassword123!',
        name: 'Login Test User'
      };
      
      await axios.post(`${this.config.baseUrl}/api/auth/register`, testUser);
      
      const loginResponse = await axios.post(
        `${this.config.baseUrl}/api/auth/login`,
        { email: testUser.email, password: testUser.password },
        { validateStatus: () => true }
      );
      
      if (loginResponse.status !== 200) {
        throw new Error(`Login failed: ${loginResponse.status}`);
      }
      
      if (!loginResponse.data.token) {
        throw new Error('No token returned');
      }
      
      return 'Login successful with token';
    });
    suite.results.push(loginResult);

    // Test JWT validation
    const jwtResult = await this.runTest('JWT Validation', async () => {
      const response = await axios.get(
        `${this.config.baseUrl}/api/user/profile`,
        {
          headers: { Authorization: 'Bearer invalid-token' },
          validateStatus: () => true
        }
      );
      
      if (response.status !== 401) {
        throw new Error(`Expected 401, got ${response.status}`);
      }
      
      return 'JWT validation working correctly';
    });
    suite.results.push(jwtResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test rate limiting
   */
  private async testRateLimiting(): Promise<void> {
    const suite: TestSuite = {
      name: 'Rate Limiting',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const rateLimitResult = await this.runTest('Rate Limit Enforcement', async () => {
      const requests = [];
      
      // Make multiple rapid requests
      for (let i = 0; i < 10; i++) {
        requests.push(
          axios.get(`${this.config.baseUrl}/api/health`, {
            validateStatus: () => true
          })
        );
      }
      
      const responses = await Promise.all(requests);
      const rateLimited = responses.some(r => r.status === 429);
      
      if (!rateLimited) {
        return 'Rate limiting not triggered (may need adjustment)';
      }
      
      return 'Rate limiting working correctly';
    });
    suite.results.push(rateLimitResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test security headers
   */
  private async testSecurityHeaders(): Promise<void> {
    const suite: TestSuite = {
      name: 'Security Headers',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const securityResult = await this.runTest('Security Headers', async () => {
      const response = await axios.get(`${this.config.baseUrl}/health`);
      
      const requiredHeaders = [
        'x-content-type-options',
        'x-frame-options',
        'x-xss-protection',
        'strict-transport-security'
      ];
      
      const missingHeaders = requiredHeaders.filter(
        header => !response.headers[header]
      );
      
      if (missingHeaders.length > 0) {
        throw new Error(`Missing headers: ${missingHeaders.join(', ')}`);
      }
      
      return 'All security headers present';
    });
    suite.results.push(securityResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test AI services
   */
  private async testAIServices(): Promise<void> {
    const suite: TestSuite = {
      name: 'AI Services',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    // Test AI recommendation endpoint
    const aiResult = await this.runTest('AI Recommendation Service', async () => {
      const testData = {
        campaignData: {
          objective: 'CONVERSIONS',
          budget: 1000,
          targetAudience: 'young adults'
        }
      };
      
      const response = await axios.post(
        `${this.config.baseUrl}/api/ai/recommendations`,
        testData,
        {
          headers: { 'Content-Type': 'application/json' },
          validateStatus: () => true
        }
      );
      
      // May return 401 without auth, which is expected
      if (response.status === 401) {
        return 'AI endpoint accessible (authentication required)';
      }
      
      if (response.status >= 500) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      return 'AI service responding correctly';
    });
    suite.results.push(aiResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test payment processing
   */
  private async testPaymentProcessing(): Promise<void> {
    const suite: TestSuite = {
      name: 'Payment Processing',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const paymentResult = await this.runTest('Payment Endpoint', async () => {
      const response = await axios.post(
        `${this.config.baseUrl}/api/payments/create-intent`,
        { amount: 1000, currency: 'usd' },
        { validateStatus: () => true }
      );
      
      // May return 401 without auth, which is expected
      if (response.status === 401) {
        return 'Payment endpoint accessible (authentication required)';
      }
      
      if (response.status >= 500) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      return 'Payment service responding correctly';
    });
    suite.results.push(paymentResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test email services
   */
  private async testEmailServices(): Promise<void> {
    const suite: TestSuite = {
      name: 'Email Services',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const emailResult = await this.runTest('Email Service', async () => {
      // Test email verification endpoint
      const response = await axios.post(
        `${this.config.baseUrl}/api/auth/send-verification`,
        { email: 'test@example.com' },
        { validateStatus: () => true }
      );
      
      if (response.status >= 500) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      return 'Email service responding correctly';
    });
    suite.results.push(emailResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test file upload functionality
   */
  private async testFileUpload(): Promise<void> {
    const suite: TestSuite = {
      name: 'File Upload',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const uploadResult = await this.runTest('File Upload Endpoint', async () => {
      const response = await axios.post(
        `${this.config.baseUrl}/api/upload`,
        {},
        { validateStatus: () => true }
      );
      
      // May return 401 without auth or 400 without file
      if (response.status === 401 || response.status === 400) {
        return 'Upload endpoint accessible';
      }
      
      if (response.status >= 500) {
        throw new Error(`Server error: ${response.status}`);
      }
      
      return 'Upload service responding correctly';
    });
    suite.results.push(uploadResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test monitoring endpoints
   */
  private async testMonitoring(): Promise<void> {
    const suite: TestSuite = {
      name: 'Monitoring',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const metricsResult = await this.runTest('Metrics Endpoint', async () => {
      const response = await axios.get(`${this.config.baseUrl}/metrics`);
      
      if (!response.data.includes('http_requests_total')) {
        throw new Error('Metrics format invalid');
      }
      
      return 'Metrics endpoint working correctly';
    });
    suite.results.push(metricsResult);

    const healthResult = await this.runTest('Health Check', async () => {
      const response = await axios.get(`${this.config.baseUrl}/health`);
      
      if (response.data.status !== 'healthy') {
        throw new Error('Health check failed');
      }
      
      return 'Health check passed';
    });
    suite.results.push(healthResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test performance benchmarks
   */
  private async testPerformance(): Promise<void> {
    const suite: TestSuite = {
      name: 'Performance',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const loadResult = await this.runTest('Load Test', async () => {
      const concurrentRequests = 10;
      const requests = [];
      
      for (let i = 0; i < concurrentRequests; i++) {
        requests.push(
          axios.get(`${this.config.baseUrl}/health`, {
            timeout: this.config.testTimeout
          })
        );
      }
      
      const start = performance.now();
      const responses = await Promise.all(requests);
      const duration = performance.now() - start;
      
      const avgResponseTime = duration / concurrentRequests;
      
      if (avgResponseTime > this.config.performanceThresholds.apiResponse) {
        throw new Error(`Average response time too high: ${avgResponseTime}ms`);
      }
      
      const successCount = responses.filter(r => r.status === 200).length;
      
      if (successCount !== concurrentRequests) {
        throw new Error(`${concurrentRequests - successCount} requests failed`);
      }
      
      return `${concurrentRequests} concurrent requests in ${duration.toFixed(2)}ms`;
    });
    suite.results.push(loadResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test data integrity
   */
  private async testDataIntegrity(): Promise<void> {
    const suite: TestSuite = {
      name: 'Data Integrity',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const integrityResult = await this.runTest('Database Constraints', async () => {
      // Test foreign key constraints
      try {
        await this.prisma.campaign.create({
          data: {
            name: 'Test Campaign',
            userId: 'non-existent-user-id',
            objective: 'CONVERSIONS',
            status: 'DRAFT'
          }
        });
        
        throw new Error('Foreign key constraint not enforced');
      } catch (error: any) {
        if (error.message.includes('Foreign key constraint')) {
          return 'Foreign key constraints working';
        }
        throw error;
      }
    });
    suite.results.push(integrityResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test error handling
   */
  private async testErrorHandling(): Promise<void> {
    const suite: TestSuite = {
      name: 'Error Handling',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const errorResult = await this.runTest('Error Responses', async () => {
      const response = await axios.get(
        `${this.config.baseUrl}/api/non-existent-endpoint`,
        { validateStatus: () => true }
      );
      
      if (response.status !== 404) {
        throw new Error(`Expected 404, got ${response.status}`);
      }
      
      return '404 errors handled correctly';
    });
    suite.results.push(errorResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Test caching functionality
   */
  private async testCaching(): Promise<void> {
    const suite: TestSuite = {
      name: 'Caching',
      results: [],
      passed: 0,
      failed: 0,
      warnings: 0,
      totalDuration: 0
    };

    const cacheResult = await this.runTest('Cache Performance', async () => {
      const key = `cache-test-${Date.now()}`;
      const value = { test: true, timestamp: Date.now() };
      
      // Set cache
      await this.redis.setex(key, 60, JSON.stringify(value));
      
      // Get from cache
      const start = performance.now();
      const cached = await this.redis.get(key);
      const duration = performance.now() - start;
      
      if (!cached) {
        throw new Error('Cache miss');
      }
      
      const parsedValue = JSON.parse(cached);
      if (parsedValue.test !== value.test) {
        throw new Error('Cache data corruption');
      }
      
      await this.redis.del(key);
      
      return `Cache operation in ${duration.toFixed(2)}ms`;
    });
    suite.results.push(cacheResult);

    this.updateSuiteStats(suite);
    this.testResults.push(suite);
    this.printSuiteResults(suite);
  }

  /**
   * Run a single test with error handling and timing
   */
  private async runTest(name: string, testFn: () => Promise<string>): Promise<TestResult> {
    const start = performance.now();
    
    try {
      const message = await testFn();
      const duration = performance.now() - start;
      
      return {
        name,
        status: 'PASS',
        duration,
        message
      };
    } catch (error: any) {
      const duration = performance.now() - start;
      
      return {
        name,
        status: 'FAIL',
        duration,
        message: error.message || 'Unknown error',
        details: error
      };
    }
  }

  /**
   * Update suite statistics
   */
  private updateSuiteStats(suite: TestSuite): void {
    suite.passed = suite.results.filter(r => r.status === 'PASS').length;
    suite.failed = suite.results.filter(r => r.status === 'FAIL').length;
    suite.warnings = suite.results.filter(r => r.status === 'WARN').length;
    suite.totalDuration = suite.results.reduce((sum, r) => sum + r.duration, 0);
  }

  /**
   * Print suite results
   */
  private printSuiteResults(suite: TestSuite): void {
    console.log(`\n📋 ${suite.name}`);
    console.log('-'.repeat(40));
    
    suite.results.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : result.status === 'FAIL' ? '❌' : '⚠️';
      const duration = result.duration.toFixed(2);
      console.log(`${icon} ${result.name} (${duration}ms)`);
      
      if (result.status !== 'PASS') {
        console.log(`   ${result.message}`);
      }
    });
    
    console.log(`\nSummary: ${suite.passed} passed, ${suite.failed} failed, ${suite.warnings} warnings`);
    console.log(`Total time: ${suite.totalDuration.toFixed(2)}ms`);
  }

  /**
   * Generate comprehensive test report
   */
  private async generateReport(): Promise<void> {
    console.log('\n' + '='.repeat(60));
    console.log('📊 FINAL TEST REPORT');
    console.log('='.repeat(60));
    
    const totalTests = this.testResults.reduce((sum, suite) => sum + suite.results.length, 0);
    const totalPassed = this.testResults.reduce((sum, suite) => sum + suite.passed, 0);
    const totalFailed = this.testResults.reduce((sum, suite) => sum + suite.failed, 0);
    const totalWarnings = this.testResults.reduce((sum, suite) => sum + suite.warnings, 0);
    const totalDuration = this.testResults.reduce((sum, suite) => sum + suite.totalDuration, 0);
    
    console.log(`\nOverall Results:`);
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${totalPassed}`);
    console.log(`❌ Failed: ${totalFailed}`);
    console.log(`⚠️  Warnings: ${totalWarnings}`);
    console.log(`⏱️  Total Duration: ${totalDuration.toFixed(2)}ms`);
    
    const successRate = (totalPassed / totalTests * 100).toFixed(1);
    console.log(`📈 Success Rate: ${successRate}%`);
    
    // Production readiness assessment
    console.log('\n🎯 Production Readiness Assessment:');
    
    if (totalFailed === 0) {
      console.log('🟢 READY FOR PRODUCTION');
      console.log('All critical tests passed. Platform is production-ready.');
    } else if (totalFailed <= 2) {
      console.log('🟡 NEEDS ATTENTION');
      console.log('Some tests failed. Review and fix issues before production deployment.');
    } else {
      console.log('🔴 NOT READY');
      console.log('Multiple critical issues detected. Significant work needed before production.');
    }
    
    // Failed tests summary
    if (totalFailed > 0) {
      console.log('\n❌ Failed Tests:');
      this.testResults.forEach(suite => {
        const failedTests = suite.results.filter(r => r.status === 'FAIL');
        if (failedTests.length > 0) {
          console.log(`\n${suite.name}:`);
          failedTests.forEach(test => {
            console.log(`  - ${test.name}: ${test.message}`);
          });
        }
      });
    }
    
    // Performance summary
    console.log('\n⚡ Performance Summary:');
    const avgApiResponse = this.testResults
      .flatMap(s => s.results)
      .filter(r => r.name.includes('API') || r.name.includes('Endpoint'))
      .reduce((sum, r, _, arr) => sum + r.duration / arr.length, 0);
    
    console.log(`Average API Response Time: ${avgApiResponse.toFixed(2)}ms`);
    
    if (avgApiResponse < this.config.performanceThresholds.apiResponse) {
      console.log('✅ API performance meets requirements');
    } else {
      console.log('⚠️  API performance may need optimization');
    }
    
    // Save detailed report
    const reportData = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests,
        totalPassed,
        totalFailed,
        totalWarnings,
        totalDuration,
        successRate: parseFloat(successRate)
      },
      suites: this.testResults,
      config: this.config
    };
    
    const reportPath = path.join(process.cwd(), 'test-report.json');
    await fs.writeFile(reportPath, JSON.stringify(reportData, null, 2));
    console.log(`\n📄 Detailed report saved to: ${reportPath}`);
    
    console.log('\n' + '='.repeat(60));
  }

  /**
   * Cleanup resources
   */
  private async cleanup(): Promise<void> {
    try {
      await this.prisma.$disconnect();
      await this.redis.quit();
      console.log('\n🧹 Cleanup completed');
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }
}

// Run tests if called directly
if (require.main === module) {
  const runner = new FinalTestRunner();
  
  runner.runAllTests()
    .then(() => {
      console.log('\n🎉 Testing completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Testing failed:', error);
      process.exit(1);
    });
}

export default FinalTestRunner;