const fetch = require('node-fetch');

async function testAuthFlow() {
  try {
    console.log('Testing authentication flow...');
    
    // Test login
    console.log('\n1. Testing login...');
    const loginResponse = await fetch('http://localhost:5000/api/v1/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'superadmin@adsellers.com',
        password: 'password123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', {
      success: loginData.success,
      hasUser: !!loginData.data?.user,
      hasAccessToken: !!loginData.data?.accessToken,
      hasRefreshToken: !!loginData.data?.refreshToken,
      userRole: loginData.data?.user?.role
    });
    
    if (!loginData.success) {
      console.error('Login failed:', loginData.message);
      return;
    }
    
    const { accessToken, refreshToken } = loginData.data;
    
    // Test refresh token
    console.log('\n2. Testing refresh token...');
    const refreshResponse = await fetch('http://localhost:5000/api/v1/auth/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        refreshToken: refreshToken
      })
    });
    
    const refreshData = await refreshResponse.json();
    console.log('Refresh response:', {
      success: refreshData.success,
      hasUser: !!refreshData.data?.user,
      hasAccessToken: !!refreshData.data?.accessToken,
      hasRefreshToken: !!refreshData.data?.refreshToken,
      userRole: refreshData.data?.user?.role
    });
    
    if (!refreshData.success) {
      console.error('Refresh failed:', refreshData.message);
      return;
    }
    
    // Test protected route with access token
    console.log('\n3. Testing protected route...');
    const protectedResponse = await fetch('http://localhost:5000/api/v1/auth/logout', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    const protectedData = await protectedResponse.json();
    console.log('Protected route response:', {
      success: protectedData.success,
      message: protectedData.message
    });
    
    console.log('\n✅ Authentication flow test completed successfully!');
    
  } catch (error) {
    console.error('❌ Authentication flow test failed:', error.message);
  }
}

testAuthFlow();