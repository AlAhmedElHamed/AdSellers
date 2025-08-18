const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

async function generateValidToken() {
  const prisma = new PrismaClient();
  
  try {
    // Find the agency user
    const user = await prisma.user.findUnique({
      where: { email: 'agency@adsellers.com' },
      include: {
        teamMemberships: {
          include: { team: true }
        }
      }
    });
    
    if (!user) {
      console.log('❌ Agency user not found');
      return;
    }
    
    console.log('✅ Found user:', {
      id: user.id,
      email: user.email,
      role: user.role,
      teamMemberships: user.teamMemberships.length
    });
    
    // Generate token with correct payload structure
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      teamMemberships: user.teamMemberships.map(tm => ({
        teamId: tm.teamId,
        role: tm.role
      }))
    };
    
    const token = jwt.sign(
      payload,
      'your-super-secret-jwt-key-change-this-in-production',
      {
        expiresIn: '2h',
        issuer: 'AdSellers',
        audience: 'http://localhost:3000'
      }
    );
    
    console.log('🔑 Generated valid token:', token.substring(0, 50) + '...');
    console.log('📋 Full token for testing:');
    console.log(token);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

generateValidToken();
