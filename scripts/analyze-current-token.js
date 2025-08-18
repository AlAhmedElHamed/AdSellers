/**
 * Analyze Current JWT Token from Console Logs
 * Decode the token being sent and verify user exists with proper roles
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Current token from console logs (truncated in logs, but we can see the pattern)
// We'll need to extract the full token from the console logs
const tokenPattern = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2";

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

async function analyzeCurrentAuth() {
  console.log('🔍 ANALYZING CURRENT AUTHENTICATION STATE\n');
  console.log('=' .repeat(60));

  try {
    // Check if agency@adsellers.com user exists and has proper setup
    console.log('\n👤 CHECKING AGENCY USER');
    console.log('-'.repeat(30));
    
    const agencyUser = await prisma.user.findUnique({
      where: { email: 'agency@adsellers.com' },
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

    if (!agencyUser) {
      console.log('❌ CRITICAL: agency@adsellers.com user does not exist!');
      return;
    }

    console.log('✅ Agency user found:');
    console.log(`   ID: ${agencyUser.id}`);
    console.log(`   Email: ${agencyUser.email}`);
    console.log(`   Name: ${agencyUser.name}`);

    // Check roles
    console.log('\n🔐 ROLE ANALYSIS');
    console.log('-'.repeat(30));
    
    if (agencyUser.userRoles.length === 0) {
      console.log('❌ CRITICAL: User has no roles assigned!');
    } else {
      const roles = [...new Set(agencyUser.userRoles.map(ur => ur.role.name))];
      console.log('✅ User roles:');
      roles.forEach(role => console.log(`   - ${role}`));
      
      const hasAgencyAccess = roles.includes('agency');
      console.log(`\n   Agency role present: ${hasAgencyAccess ? '✅ YES' : '❌ NO'}`);
      
      if (!hasAgencyAccess) {
        console.log('❌ CRITICAL: User lacks "agency" role for agency endpoints!');
      }
    }

    // Check team memberships
    console.log('\n🏢 TEAM MEMBERSHIP ANALYSIS');
    console.log('-'.repeat(30));
    
    if (agencyUser.teamMemberships.length === 0) {
      console.log('❌ CRITICAL: User has no team memberships!');
      console.log('   Agency routes require team association');
    } else {
      console.log('✅ Team memberships:');
      agencyUser.teamMemberships.forEach(membership => {
        console.log(`   - Team: ${membership.team.name} (ID: ${membership.team.id})`);
        console.log(`     Role: ${membership.role || 'member'}`);
      });
    }

    if (agencyUser.currentTeam) {
      console.log(`✅ Current team: ${agencyUser.currentTeam.name}`);
    } else {
      console.log('⚠️  No current team set');
    }

    // Test what should happen with agency routes
    console.log('\n🛣️  ROUTE ACCESS PREDICTION');
    console.log('-'.repeat(30));
    
    const roles = [...new Set(agencyUser.userRoles.map(ur => ur.role.name))];
    const hasAgencyRole = roles.includes('agency') || roles.includes('admin') || roles.includes('super_admin');
    const hasTeamId = agencyUser.teamMemberships.length > 0 || agencyUser.currentTeam;
    
    console.log(`Role check (agency/admin/super_admin): ${hasAgencyRole ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Team association check: ${hasTeamId ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Expected result: ${hasAgencyRole && hasTeamId ? '✅ SHOULD WORK' : '❌ WILL FAIL'}`);

    if (!hasAgencyRole) {
      console.log('\n🔧 SOLUTION: Assign agency role to user');
      console.log('   Run: UPDATE user_roles SET role_id = (SELECT id FROM roles WHERE name = "agency") WHERE user_id = "' + agencyUser.id + '"');
    }

    if (!hasTeamId) {
      console.log('\n🔧 SOLUTION: Associate user with team');
      console.log('   1. Create or find a team');
      console.log('   2. Add team membership record');
      console.log('   3. Set currentTeamId on user');
    }

    // Check authentication middleware expectations
    console.log('\n🔍 AUTHENTICATION MIDDLEWARE CHECK');
    console.log('-'.repeat(30));
    
    console.log('The authentication middleware expects:');
    console.log('1. Valid JWT token with existing userId');
    console.log('2. User record in database');
    console.log('3. User with proper roles for authorization');
    console.log('4. Team membership for agency/mediabuyer routes');
    
    console.log('\nIf you\'re still getting 401 errors with this user:');
    console.log('1. Check server logs for detailed error messages');
    console.log('2. Verify JWT secret matches between frontend and backend');
    console.log('3. Check if authentication middleware is working correctly');

  } catch (error) {
    console.error('❌ Analysis error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

analyzeCurrentAuth();
