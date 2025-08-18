/**
 * Test Login Script
 * Generates login credentials for testing different user roles
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function showTestUsers() {
  try {
    console.log('🔍 Available test users for authentication testing:\n');

    const testUsers = [
      { email: 'agency@adsellers.com', expectedRole: 'agency' },
      { email: 'admin@adsellers.com', expectedRole: 'admin' },
      { email: 'superadmin@adsellers.com', expectedRole: 'super_admin' },
      { email: 'mediabuyer@adsellers.com', expectedRole: 'media_buyer' },
      { email: 'user@adsellers.com', expectedRole: 'user' }
    ];

    for (const testUser of testUsers) {
      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        }
      });

      if (user) {
        const roles = [...new Set(user.userRoles.map(ur => ur.role.name))];
        const hasAgencyAccess = roles.some(role => 
          ['agency', 'admin', 'super_admin'].includes(role)
        );

        console.log(`📧 ${user.email}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   ID: ${user.id}`);
        console.log(`   Roles: ${roles.join(', ')}`);
        console.log(`   Agency Access: ${hasAgencyAccess ? '✅ YES' : '❌ NO'}`);
        console.log('');
      }
    }

    console.log('🎯 RECOMMENDED FOR TESTING:');
    console.log('   Use agency@adsellers.com - Has agency role for full agency endpoint access');
    console.log('   Use admin@adsellers.com - Has admin role for full system access');
    console.log('   Use superadmin@adsellers.com - Has super_admin role for full system access');
    console.log('');
    console.log('📝 TO TEST:');
    console.log('   1. Logout from current session');
    console.log('   2. Login with one of the recommended accounts');
    console.log('   3. Test agency endpoints');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

showTestUsers();
