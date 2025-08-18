// Role-Based Permission Testing Script
// Run this in browser console to test all role endpoints

const API_BASE = 'http://localhost:3000/api/v1';

// Test authentication and role endpoints
class RolePermissionTester {
  constructor() {
    this.results = {};
    this.token = localStorage.getItem('accessToken');
    this.user = JSON.parse(localStorage.getItem('user') || '{}');
  }

  // Helper method to make authenticated requests
  async makeRequest(endpoint, method = 'GET') {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method,
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        status: response.status,
        data: data,
        endpoint: endpoint
      };
    } catch (error) {
      return {
        success: false,
        status: 0,
        error: error.message,
        endpoint: endpoint
      };
    }
  }

  // Test admin endpoints
  async testAdminEndpoints() {
    console.log('🔍 Testing Admin Endpoints...');
    const endpoints = [
      '/admin/dashboard/stats',
      '/admin/dashboard/overview'
    ];
    
    const results = {};
    for (const endpoint of endpoints) {
      const result = await this.makeRequest(endpoint);
      results[endpoint] = result;
      console.log(`${result.success ? '✅' : '❌'} ${endpoint} - Status: ${result.status}`);
    }
    
    this.results.admin = results;
    return results;
  }

  // Test media buyer endpoints
  async testMediaBuyerEndpoints() {
    console.log('🔍 Testing Media Buyer Endpoints...');
    const endpoints = [
      '/mediabuyer/stats',
      '/mediabuyer/campaigns',
      '/mediabuyer/adsets',
      '/mediabuyer/leads',
      '/mediabuyer/performance'
    ];
    
    const results = {};
    for (const endpoint of endpoints) {
      const result = await this.makeRequest(endpoint);
      results[endpoint] = result;
      console.log(`${result.success ? '✅' : '❌'} ${endpoint} - Status: ${result.status}`);
    }
    
    this.results.mediabuyer = results;
    return results;
  }

  // Test tech support endpoints
  async testTechSupportEndpoints() {
    console.log('🔍 Testing Tech Support Endpoints...');
    const endpoints = [
      '/techsupport/stats',
      '/techsupport/tickets',
      '/techsupport/system',
      '/techsupport/users'
    ];
    
    const results = {};
    for (const endpoint of endpoints) {
      const result = await this.makeRequest(endpoint);
      results[endpoint] = result;
      console.log(`${result.success ? '✅' : '❌'} ${endpoint} - Status: ${result.status}`);
    }
    
    this.results.techsupport = results;
    return results;
  }

  // Test agency endpoints
  async testAgencyEndpoints() {
    console.log('🔍 Testing Agency Endpoints...');
    const endpoints = [
      '/agency/dashboard',
      '/agency/campaigns',
      '/agency/leads',
      '/agency/clients'
    ];
    
    const results = {};
    for (const endpoint of endpoints) {
      const result = await this.makeRequest(endpoint);
      results[endpoint] = result;
      console.log(`${result.success ? '✅' : '❌'} ${endpoint} - Status: ${result.status}`);
    }
    
    this.results.agency = results;
    return results;
  }

  // Test authentication status
  async testAuthentication() {
    console.log('🔍 Testing Authentication...');
    
    const authTests = {
      hasToken: !!this.token,
      tokenValid: false,
      userLoaded: !!this.user.id,
      userRole: this.user.role || this.user.primaryRole || 'unknown'
    };

    if (this.token) {
      const result = await this.makeRequest('/auth/me');
      authTests.tokenValid = result.success;
      authTests.meEndpoint = result;
    }

    console.log('🔐 Authentication Status:', authTests);
    this.results.auth = authTests;
    return authTests;
  }

  // Run tests based on user role
  async testCurrentUserRole() {
    const userRole = this.user.role || this.user.primaryRole;
    console.log(`🎯 Testing endpoints for current user role: ${userRole}`);
    
    await this.testAuthentication();
    
    switch (userRole) {
      case 'admin':
      case 'super_admin':
        return await this.testAdminEndpoints();
      case 'media_buyer':
        return await this.testMediaBuyerEndpoints();
      case 'tech_support':
        return await this.testTechSupportEndpoints();
      case 'agency':
        return await this.testAgencyEndpoints();
      default:
        console.warn(`Unknown role: ${userRole}`);
        return {};
    }
  }

  // Test all endpoints (for admin/super_admin)
  async testAllEndpoints() {
    console.log('🧪 Running comprehensive endpoint tests...');
    
    await this.testAuthentication();
    await this.testAdminEndpoints();
    await this.testMediaBuyerEndpoints();
    await this.testTechSupportEndpoints();
    await this.testAgencyEndpoints();
    
    return this.results;
  }

  // Generate test report
  generateReport() {
    console.log('\n📊 TEST REPORT');
    console.log('================');
    
    Object.keys(this.results).forEach(category => {
      console.log(`\n${category.toUpperCase()}:`);
      
      if (category === 'auth') {
        Object.keys(this.results[category]).forEach(key => {
          const value = this.results[category][key];
          console.log(`  ${key}: ${value}`);
        });
      } else {
        Object.keys(this.results[category]).forEach(endpoint => {
          const result = this.results[category][endpoint];
          const status = result.success ? '✅ PASS' : '❌ FAIL';
          console.log(`  ${endpoint}: ${status} (${result.status})`);
        });
      }
    });
    
    return this.results;
  }
}

// Usage instructions
console.log(`
🧪 ROLE PERMISSION TESTING SCRIPT LOADED

Usage:
1. Login to the application first
2. Run tests:

// Test current user's role endpoints
const tester = new RolePermissionTester();
await tester.testCurrentUserRole();

// Test all endpoints (admin only)
await tester.testAllEndpoints();

// Generate report
tester.generateReport();

// Test specific role
await tester.testAdminEndpoints();
await tester.testMediaBuyerEndpoints();
await tester.testTechSupportEndpoints();
await tester.testAgencyEndpoints();
`);

// Export for global use
window.RolePermissionTester = RolePermissionTester;
