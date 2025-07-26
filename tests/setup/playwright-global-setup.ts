import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global setup for E2E tests...');
  
  // Wait for servers to be ready
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  // Optional: Create test data, authenticate users, etc.
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  try {
    // Check if frontend is accessible
    await page.goto('http://localhost:3001', { waitUntil: 'networkidle' });
    console.log('✅ Frontend server is ready');
    
    // Check if backend is accessible
    const response = await page.request.get('http://localhost:5001/health');
    if (response.ok()) {
      console.log('✅ Backend server is ready');
    } else {
      console.log('⚠️ Backend server health check failed, but continuing...');
    }
  } catch (error) {
    console.log('⚠️ Server readiness check failed:', error.message);
  } finally {
    await browser.close();
  }
  
  console.log('✅ Global setup completed');
}

export default globalSetup;