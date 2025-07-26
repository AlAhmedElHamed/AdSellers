import { FullConfig } from '@playwright/test';

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global teardown for E2E tests...');
  
  // Clean up test data, close connections, etc.
  try {
    // Optional: Clean up test database
    // Optional: Clear test files
    // Optional: Reset application state
    
    console.log('✅ Global teardown completed');
  } catch (error) {
    console.log('⚠️ Global teardown encountered an error:', error.message);
  }
}

export default globalTeardown;