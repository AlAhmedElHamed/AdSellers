import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api/v1';

// Agency user credentials (from seed data)
const AGENCY_USER = {
  email: 'agency@adsellers.com',
  password: 'password123'
};

async function testAgencyEndpoints() {
  try {
    console.log('🔐 Testing agency user login...');
    
    // Step 1: Login as agency user
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, AGENCY_USER);
    
    if (loginResponse.status !== 200) {
      throw new Error(`Login failed: ${loginResponse.status}`);
    }
    
    const { accessToken } = loginResponse.data.data;
    console.log('✅ Agency user login successful');
    
    // Set up headers with auth token
    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    };
    
    console.log('\n📊 Testing agency endpoints...');
    
    // Step 2: Test agency stats endpoint
    console.log('Testing /agency/stats...');
    try {
      const statsResponse = await axios.get(`${BASE_URL}/agency/stats`, { headers });
      console.log('✅ /agency/stats - SUCCESS:', statsResponse.status);
      console.log('   Data keys:', Object.keys(statsResponse.data.data));
    } catch (error) {
      console.log('❌ /agency/stats - FAILED:', error.response?.status, error.response?.data?.message || error.message);
    }
    
    // Step 3: Test agency campaigns endpoint
    console.log('Testing /agency/campaigns...');
    try {
      const campaignsResponse = await axios.get(`${BASE_URL}/agency/campaigns`, { headers });
      console.log('✅ /agency/campaigns - SUCCESS:', campaignsResponse.status);
      console.log('   Campaigns count:', campaignsResponse.data.data.campaigns?.length || 0);
    } catch (error) {
      console.log('❌ /agency/campaigns - FAILED:', error.response?.status, error.response?.data?.message || error.message);
    }
    
    // Step 4: Test agency team endpoint
    console.log('Testing /agency/team...');
    try {
      const teamResponse = await axios.get(`${BASE_URL}/agency/team`, { headers });
      console.log('✅ /agency/team - SUCCESS:', teamResponse.status);
      console.log('   Team members count:', teamResponse.data.data.teamMembers?.length || 0);
    } catch (error) {
      console.log('❌ /agency/team - FAILED:', error.response?.status, error.response?.data?.message || error.message);
    }
    
    // Step 5: Test agency clients endpoint
    console.log('Testing /agency/clients...');
    try {
      const clientsResponse = await axios.get(`${BASE_URL}/agency/clients`, { headers });
      console.log('✅ /agency/clients - SUCCESS:', clientsResponse.status);
      console.log('   Clients count:', clientsResponse.data.data.clients?.length || 0);
    } catch (error) {
      console.log('❌ /agency/clients - FAILED:', error.response?.status, error.response?.data?.message || error.message);
    }
    
    console.log('\n🎉 Agency endpoint testing completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testAgencyEndpoints();
