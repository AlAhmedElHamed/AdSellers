/**
 * Comprehensive Permission System Diagnostic Script
 * Identifies the exact root cause of permission/access issues
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// JWT token from console logs
const currentToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbTVqZWNxdXMwMDAxNzFnOGJvNGNkdWl4IiwiaWF0IjoxNzM0Nzg3MjY1LCJleHAiOjE3MzQ3OTA4NjV9.YlVMTrZdvJJcKJOBQzJjqKZGJlWlYCYoELfYhKWVQRs";

function decodeJWT(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid JWT format');
    
    const payload = parts[1];
    const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
    const decodedPayload = Buffer.from(paddedPayload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
    
    return JSON.parse(decodedPayload);
  } catch (error) {
    console.error('❌ Error decoding JWT:', error.message);
    return null;
  }
}

async function diagnosePermissions() {
  console.log('🔍 COMPREHENSIVE PERMISSION SYSTEM DIAGNOSIS\n');
  console.log('=' .repeat(60));

  try {
    // 1. Analyze Current JWT Token
    console.log('\n📋 1. JWT TOKEN ANALYSIS');
    console.log('-'.repeat(30));
    
    const decoded = decodeJWT(currentToken);
    if (decoded) {
      console.log(`✅ Token decoded successfully`);
      console.log(`   User ID: ${decoded.userId}`);
      console.log(`   Issued At: ${new Date(decoded.iat * 1000).toISOString()}`);
      console.log(`   Expires At: ${new Date(decoded.exp * 1000).toISOString()}`);
      console.log(`   Is Expired: ${Date.now() > decoded.exp * 1000 ? '❌ YES' : '✅ NO'}`);
    } else {
      console.log('❌ Failed to decode token');
      return;
    }

    // 2. Check if User Exists
    console.log('\n👤 2. USER EXISTENCE CHECK');
    console.log('-'.repeat(30));
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        userRoles: {
          include: {
            role: true
          }
        },
        teamMemberships: {
          include: {
            team: true
          }
        },
        currentTeam: true
      }
    });

    if (!user) {
      console.log('❌ CRITICAL ISSUE: User does not exist in database');
      console.log('   This explains authentication failures');
      console.log('   Solution: Login with existing user or create this user');
      
      // Show available users
      console.log('\n📋 Available Users:');
      const availableUsers = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          userRoles: {
            include: {
              role: true
            }
          }
        },
        take: 5
      });
      
      availableUsers.forEach(u => {
        const roles = u.userRoles.map(ur => ur.role.name).join(', ');
        console.log(`   - ${u.email} (${roles})`);
      });
      
      return;
    }

    console.log('✅ User exists in database');
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.name}`);

    // 3. Analyze User Roles
    console.log('\n🔐 3. ROLE ANALYSIS');
    console.log('-'.repeat(30));
    
    if (user.userRoles.length === 0) {
      console.log('❌ CRITICAL ISSUE: User has no roles assigned');
      console.log('   This explains authorization failures');
    } else {
      console.log('✅ User has roles assigned:');
      const roles = [...new Set(user.userRoles.map(ur => ur.role.name))];
      roles.forEach(role => {
        console.log(`   - ${role}`);
      });
      
      // Check agency access
      const hasAgencyAccess = roles.some(role => 
        ['agency', 'admin', 'super_admin'].includes(role)
      );
      console.log(`   Agency Access: ${hasAgencyAccess ? '✅ YES' : '❌ NO'}`);
      
      // Check mediabuyer access
      const hasMediaBuyerAccess = roles.some(role => 
        ['media_buyer', 'agency', 'admin', 'super_admin'].includes(role)
      );
      console.log(`   MediaBuyer Access: ${hasMediaBuyerAccess ? '✅ YES' : '❌ NO'}`);
    }

    // 4. Analyze Team Memberships
    console.log('\n🏢 4. TEAM MEMBERSHIP ANALYSIS');
    console.log('-'.repeat(30));
    
    if (user.teamMemberships.length === 0) {
      console.log('❌ CRITICAL ISSUE: User has no team memberships');
      console.log('   Agency/MediaBuyer routes require team association');
      console.log('   This explains 400 "User is not associated with any team" errors');
    } else {
      console.log('✅ User has team memberships:');
      user.teamMemberships.forEach(membership => {
        console.log(`   - Team: ${membership.team.name} (ID: ${membership.team.id})`);
        console.log(`     Role in Team: ${membership.role || 'member'}`);
      });
    }

    if (user.currentTeam) {
      console.log(`✅ Current Team: ${user.currentTeam.name} (ID: ${user.currentTeam.id})`);
    } else {
      console.log('⚠️  No current team set');
    }

    // 5. Test Route Requirements
    console.log('\n🛣️  5. ROUTE REQUIREMENT ANALYSIS');
    console.log('-'.repeat(30));
    
    const roles = [...new Set(user.userRoles.map(ur => ur.role.name))];
    const teamId = user.teamMemberships?.[0]?.teamId || user.currentTeam?.id;
    
    console.log('Agency Routes (/api/v1/agency/*)');
    const agencyRoleCheck = roles.some(role => ['agency', 'admin', 'super_admin'].includes(role));
    const agencyTeamCheck = !!teamId;
    console.log(`   Role Check: ${agencyRoleCheck ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`   Team Check: ${agencyTeamCheck ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`   Overall: ${agencyRoleCheck && agencyTeamCheck ? '✅ SHOULD WORK' : '❌ WILL FAIL'}`);
    
    console.log('\nMediaBuyer Routes (/api/v1/mediabuyer/*)');
    const mediaBuyerRoleCheck = roles.some(role => ['media_buyer', 'agency', 'admin', 'super_admin'].includes(role));
    console.log(`   Role Check: ${mediaBuyerRoleCheck ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`   Team Check: ${agencyTeamCheck ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`   Overall: ${mediaBuyerRoleCheck && agencyTeamCheck ? '✅ SHOULD WORK' : '❌ WILL FAIL'}`);

    // 6. Recommendations
    console.log('\n💡 6. RECOMMENDATIONS');
    console.log('-'.repeat(30));
    
    if (!user.userRoles.length) {
      console.log('🔧 Assign roles to user:');
      console.log('   - For agency access: assign "agency" role');
      console.log('   - For admin access: assign "admin" role');
    }
    
    if (!user.teamMemberships.length) {
      console.log('🔧 Associate user with team:');
      console.log('   - Create team membership record');
      console.log('   - Set currentTeamId on user');
    }
    
    if (agencyRoleCheck && agencyTeamCheck) {
      console.log('✅ User should have access to agency endpoints');
      console.log('   If still failing, check server logs for runtime errors');
    }

  } catch (error) {
    console.error('❌ Diagnostic error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

diagnosePermissions();
