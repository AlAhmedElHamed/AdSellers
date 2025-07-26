import { createHash, randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { execSync } from 'child_process';

// Security test configuration
interface SecurityConfig {
  RATE_LIMIT_THRESHOLD: number;
  PASSWORD_MIN_LENGTH: number;
  JWT_EXPIRY: string;
  BCRYPT_ROUNDS: number;
  MAX_FILE_SIZE: number;
  ALLOWED_FILE_TYPES: string[];
  CORS_ORIGINS: string[];
  CSP_DIRECTIVES: Record<string, string[]>;
}

const SECURITY_CONFIG: SecurityConfig = {
  RATE_LIMIT_THRESHOLD: 100,
  PASSWORD_MIN_LENGTH: 8,
  JWT_EXPIRY: '1h',
  BCRYPT_ROUNDS: 12,
  MAX_FILE_SIZE: 10485760, // 10MB
  ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'text/csv'],
  CORS_ORIGINS: ['http://localhost:3000', 'http://localhost:3001'],
  CSP_DIRECTIVES: {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:', 'https:'],
    'connect-src': ["'self'", 'https://api.openai.com']
  }
};

// Security test data
interface SecurityTestData {
  validPasswords: string[];
  invalidPasswords: string[];
  sqlInjectionPayloads: string[];
  xssPayloads: string[];
  nosqlInjectionPayloads: any[];
  maliciousFiles: { name: string; type: string; content: Buffer }[];
  validJWTs: string[];
  invalidJWTs: string[];
  rateLimitTestData: { ip: string; requests: number }[];
}

let securityTestData: SecurityTestData;

// Setup security testing environment
beforeAll(async () => {
  console.log('Setting up security testing environment...');
  
  // Initialize security test data
  await initializeSecurityTestData();
  
  // Setup security monitoring
  setupSecurityMonitoring();
  
  // Verify security dependencies
  await verifySecurityDependencies();
  
  console.log('Security testing environment setup completed');
}, 30000);

// Cleanup after all tests
afterAll(async () => {
  console.log('Generating security test report...');
  
  // Generate security report
  await generateSecurityReport();
  
  console.log('Security testing cleanup completed');
}, 10000);

// Reset security state before each test
beforeEach(() => {
  // Clear any security-related state
  // This ensures tests don't interfere with each other
});

async function initializeSecurityTestData(): Promise<void> {
  try {
    // Generate test JWT secret
    const testJwtSecret = 'test-jwt-secret-key-for-security-testing';
    process.env.JWT_SECRET = testJwtSecret;
    
    securityTestData = {
      validPasswords: [
        'SecurePass123!',
        'MyStr0ngP@ssw0rd',
        'C0mpl3x!P@ssw0rd',
        'V3ryS3cur3P@ss!'
      ],
      
      invalidPasswords: [
        '123', // Too short
        'password', // Too simple
        '12345678', // No special chars
        'PASSWORD', // No lowercase
        'password123', // No special chars
        '', // Empty
        ' '.repeat(100) // Too long
      ],
      
      sqlInjectionPayloads: [
        "'; DROP TABLE users; --",
        "' OR '1'='1",
        "' UNION SELECT * FROM users --",
        "'; INSERT INTO users (email) VALUES ('hacker@evil.com'); --",
        "' OR 1=1 --",
        "admin'--",
        "admin'/*",
        "' OR 'x'='x",
        "'; EXEC xp_cmdshell('dir'); --",
        "1' AND (SELECT COUNT(*) FROM users) > 0 --"
      ],
      
      xssPayloads: [
        '<script>alert("XSS")</script>',
        '<img src="x" onerror="alert(1)">',
        '<svg onload="alert(1)">',
        'javascript:alert("XSS")',
        '<iframe src="javascript:alert(1)"></iframe>',
        '<body onload="alert(1)">',
        '<input type="text" value="" onfocus="alert(1)" autofocus>',
        '<marquee onstart="alert(1)">',
        '<video><source onerror="alert(1)">',
        '<audio src="x" onerror="alert(1)">'
      ],
      
      nosqlInjectionPayloads: [
        { $ne: null },
        { $gt: '' },
        { $regex: '.*' },
        { $where: 'function() { return true; }' },
        { $or: [{ email: { $exists: true } }, { username: { $exists: true } }] },
        { email: { $in: ['admin@test.com', 'user@test.com'] } },
        { $expr: { $gt: [{ $strLenCP: '$password' }, 0] } }
      ],
      
      maliciousFiles: [
        {
          name: 'malicious.exe',
          type: 'application/x-msdownload',
          content: Buffer.from('MZ\x90\x00\x03\x00\x00\x00', 'binary') // PE header
        },
        {
          name: 'script.php',
          type: 'application/x-php',
          content: Buffer.from('<?php system($_GET["cmd"]); ?>')
        },
        {
          name: 'large-file.txt',
          type: 'text/plain',
          content: Buffer.alloc(SECURITY_CONFIG.MAX_FILE_SIZE + 1, 'A') // Exceeds size limit
        },
        {
          name: 'fake-image.jpg',
          type: 'image/jpeg',
          content: Buffer.from('<script>alert("XSS")</script>') // Not actually an image
        }
      ],
      
      validJWTs: [],
      invalidJWTs: [
        'invalid.jwt.token',
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature',
        '', // Empty token
        'Bearer invalid-token',
        jwt.sign({ userId: 'test' }, 'wrong-secret'), // Wrong secret
        jwt.sign({ userId: 'test' }, testJwtSecret, { expiresIn: '-1h' }) // Expired
      ],
      
      rateLimitTestData: Array.from({ length: 150 }, (_, i) => ({
        ip: `192.168.1.${(i % 254) + 1}`,
        requests: Math.floor(Math.random() * 200) + 1
      }))
    };
    
    // Generate valid JWTs
    securityTestData.validJWTs = [
      jwt.sign({ userId: 'test-user-1', role: 'user' }, testJwtSecret, { expiresIn: '1h' }),
      jwt.sign({ userId: 'test-user-2', role: 'admin' }, testJwtSecret, { expiresIn: '1h' }),
      jwt.sign({ userId: 'test-user-3', role: 'user' }, testJwtSecret, { expiresIn: '24h' })
    ];
    
    console.log('Security test data initialized');
  } catch (error) {
    console.error('Failed to initialize security test data:', error);
    throw error;
  }
}

function setupSecurityMonitoring(): void {
  // Mock security event logging
  const originalConsoleWarn = console.warn;
  const originalConsoleError = console.error;
  
  const securityEvents: Array<{ type: string; message: string; timestamp: Date }> = [];
  
  // Intercept security-related logs
  console.warn = (...args: any[]) => {
    const message = args.join(' ');
    if (message.includes('security') || message.includes('attack') || message.includes('violation')) {
      securityEvents.push({
        type: 'warning',
        message,
        timestamp: new Date()
      });
    }
    originalConsoleWarn.apply(console, args);
  };
  
  console.error = (...args: any[]) => {
    const message = args.join(' ');
    if (message.includes('security') || message.includes('attack') || message.includes('violation')) {
      securityEvents.push({
        type: 'error',
        message,
        timestamp: new Date()
      });
    }
    originalConsoleError.apply(console, args);
  };
  
  // Store security events globally for reporting
  (global as any).securityEvents = securityEvents;
}

async function verifySecurityDependencies(): Promise<void> {
  try {
    // Check if security-related packages are installed
    const requiredPackages = [
      'bcrypt',
      'jsonwebtoken',
      'helmet',
      'express-rate-limit',
      'express-validator'
    ];
    
    for (const pkg of requiredPackages) {
      try {
        require.resolve(pkg);
      } catch (error) {
        console.warn(`Security package '${pkg}' not found. Some security tests may be skipped.`);
      }
    }
    
    console.log('Security dependencies verified');
  } catch (error) {
    console.error('Failed to verify security dependencies:', error);
  }
}

async function generateSecurityReport(): Promise<void> {
  try {
    const securityEvents = (global as any).securityEvents || [];
    
    const report = {
      timestamp: new Date().toISOString(),
      configuration: SECURITY_CONFIG,
      testResults: {
        totalSecurityEvents: securityEvents.length,
        securityWarnings: securityEvents.filter(e => e.type === 'warning').length,
        securityErrors: securityEvents.filter(e => e.type === 'error').length
      },
      securityEvents: securityEvents.slice(-50), // Last 50 events
      recommendations: generateSecurityRecommendations(securityEvents)
    };
    
    // Save security report
    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(__dirname, '../reports/security-report.json');
    
    // Ensure reports directory exists
    const reportsDir = path.dirname(reportPath);
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
    
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('Security report saved to:', reportPath);
    
    // Log summary to console
    console.log('\n=== SECURITY SUMMARY ===');
    console.log(`Security Events: ${report.testResults.totalSecurityEvents}`);
    console.log(`Security Warnings: ${report.testResults.securityWarnings}`);
    console.log(`Security Errors: ${report.testResults.securityErrors}`);
    
    if (report.recommendations.length > 0) {
      console.log('\n=== SECURITY RECOMMENDATIONS ===');
      report.recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec}`);
      });
    }
    
  } catch (error) {
    console.error('Failed to generate security report:', error);
  }
}

function generateSecurityRecommendations(securityEvents: any[]): string[] {
  const recommendations: string[] = [];
  
  if (securityEvents.length === 0) {
    recommendations.push('No security events detected during testing');
    recommendations.push('Continue monitoring for security threats in production');
  } else {
    if (securityEvents.some(e => e.message.includes('injection'))) {
      recommendations.push('Implement input validation and parameterized queries to prevent injection attacks');
    }
    
    if (securityEvents.some(e => e.message.includes('xss'))) {
      recommendations.push('Implement output encoding and Content Security Policy to prevent XSS attacks');
    }
    
    if (securityEvents.some(e => e.message.includes('rate limit'))) {
      recommendations.push('Review and adjust rate limiting configuration');
    }
    
    if (securityEvents.some(e => e.message.includes('authentication'))) {
      recommendations.push('Strengthen authentication mechanisms and session management');
    }
    
    if (securityEvents.some(e => e.message.includes('file upload'))) {
      recommendations.push('Implement strict file upload validation and scanning');
    }
  }
  
  // General recommendations
  recommendations.push('Regularly update dependencies to patch security vulnerabilities');
  recommendations.push('Implement comprehensive logging and monitoring for security events');
  recommendations.push('Conduct regular security audits and penetration testing');
  
  return recommendations;
}

// Export security utilities for tests
export const securityTestUtils = {
  // Get security configuration
  getConfig: () => ({ ...SECURITY_CONFIG }),
  
  // Get security test data
  getTestData: () => ({ ...securityTestData }),
  
  // Password testing utilities
  password: {
    isValid: (password: string): boolean => {
      return password.length >= SECURITY_CONFIG.PASSWORD_MIN_LENGTH &&
             /[a-z]/.test(password) &&
             /[A-Z]/.test(password) &&
             /\d/.test(password) &&
             /[!@#$%^&*(),.?":{}|<>]/.test(password);
    },
    
    hash: async (password: string): Promise<string> => {
      return await bcrypt.hash(password, SECURITY_CONFIG.BCRYPT_ROUNDS);
    },
    
    verify: async (password: string, hash: string): Promise<boolean> => {
      return await bcrypt.compare(password, hash);
    }
  },
  
  // JWT testing utilities
  jwt: {
    generate: (payload: any, expiresIn: string = SECURITY_CONFIG.JWT_EXPIRY): string => {
      return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn });
    },
    
    verify: (token: string): any => {
      return jwt.verify(token, process.env.JWT_SECRET!);
    },
    
    decode: (token: string): any => {
      return jwt.decode(token);
    }
  },
  
  // Input validation utilities
  validation: {
    isSqlInjection: (input: string): boolean => {
      return securityTestData.sqlInjectionPayloads.some(payload => 
        input.toLowerCase().includes(payload.toLowerCase())
      );
    },
    
    isXss: (input: string): boolean => {
      return securityTestData.xssPayloads.some(payload => 
        input.toLowerCase().includes(payload.toLowerCase())
      );
    },
    
    sanitizeInput: (input: string): string => {
      return input
        .replace(/[<>"'&]/g, (match) => {
          const entities: Record<string, string> = {
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            '&': '&amp;'
          };
          return entities[match] || match;
        });
    }
  },
  
  // File upload testing utilities
  fileUpload: {
    isAllowedType: (mimeType: string): boolean => {
      return SECURITY_CONFIG.ALLOWED_FILE_TYPES.includes(mimeType);
    },
    
    isWithinSizeLimit: (size: number): boolean => {
      return size <= SECURITY_CONFIG.MAX_FILE_SIZE;
    },
    
    generateTestFile: (type: 'valid' | 'malicious' | 'oversized'): { name: string; type: string; content: Buffer } => {
      switch (type) {
        case 'valid':
          return {
            name: 'test-image.jpg',
            type: 'image/jpeg',
            content: Buffer.from('valid image content')
          };
        case 'malicious':
          return securityTestData.maliciousFiles[0];
        case 'oversized':
          return securityTestData.maliciousFiles[2];
        default:
          throw new Error('Invalid file type');
      }
    }
  },
  
  // Rate limiting utilities
  rateLimit: {
    simulateRequests: (ip: string, count: number): Array<{ ip: string; timestamp: Date }> => {
      return Array.from({ length: count }, () => ({
        ip,
        timestamp: new Date()
      }));
    },
    
    isRateLimited: (requests: Array<{ timestamp: Date }>, windowMs: number = 60000): boolean => {
      const now = new Date();
      const windowStart = new Date(now.getTime() - windowMs);
      const recentRequests = requests.filter(req => req.timestamp >= windowStart);
      return recentRequests.length > SECURITY_CONFIG.RATE_LIMIT_THRESHOLD;
    }
  },
  
  // CORS testing utilities
  cors: {
    isAllowedOrigin: (origin: string): boolean => {
      return SECURITY_CONFIG.CORS_ORIGINS.includes(origin);
    },
    
    generateCorsHeaders: (origin: string) => {
      if (securityTestUtils.cors.isAllowedOrigin(origin)) {
        return {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization'
        };
      }
      return {};
    }
  },
  
  // CSP testing utilities
  csp: {
    generateCSPHeader: (): string => {
      return Object.entries(SECURITY_CONFIG.CSP_DIRECTIVES)
        .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
        .join('; ');
    },
    
    validateCSP: (cspHeader: string): boolean => {
      return cspHeader.includes("default-src 'self'") &&
             cspHeader.includes("script-src") &&
             cspHeader.includes("style-src");
    }
  },
  
  // Generate random test data
  random: {
    email: () => `test-${randomBytes(8).toString('hex')}@example.com`,
    password: () => {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
      return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    },
    token: () => randomBytes(32).toString('hex'),
    ip: () => `${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`
  }
};

// Make utilities available globally
(global as any).securityTestUtils = securityTestUtils;

// Extend Jest matchers for security testing
expect.extend({
  toBeSecurePassword(received: string) {
    const isValid = securityTestUtils.password.isValid(received);
    
    if (isValid) {
      return {
        message: () => `expected ${received} not to be a secure password`,
        pass: true
      };
    } else {
      return {
        message: () => `expected ${received} to be a secure password (min ${SECURITY_CONFIG.PASSWORD_MIN_LENGTH} chars, with uppercase, lowercase, number, and special character)`,
        pass: false
      };
    }
  },
  
  toBeValidJWT(received: string) {
    try {
      securityTestUtils.jwt.verify(received);
      return {
        message: () => `expected ${received} not to be a valid JWT`,
        pass: true
      };
    } catch {
      return {
        message: () => `expected ${received} to be a valid JWT`,
        pass: false
      };
    }
  },
  
  toContainSecurityVulnerability(received: string) {
    const hasVulnerability = securityTestUtils.validation.isSqlInjection(received) ||
                           securityTestUtils.validation.isXss(received);
    
    if (hasVulnerability) {
      return {
        message: () => `expected ${received} not to contain security vulnerability`,
        pass: true
      };
    } else {
      return {
        message: () => `expected ${received} to contain security vulnerability`,
        pass: false
      };
    }
  }
});

// Declare global types for TypeScript
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeSecurePassword(): R;
      toBeValidJWT(): R;
      toContainSecurityVulnerability(): R;
    }
  }
  
  var securityTestUtils: typeof securityTestUtils;
  var securityEvents: Array<{ type: string; message: string; timestamp: Date }>;
}