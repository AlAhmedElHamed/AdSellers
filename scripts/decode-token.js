/**
 * JWT Token Decoder Script
 * Decodes JWT token to see which user is currently authenticated
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Sample token from console logs (replace with actual token)
const sampleToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbTVqZWNxdXMwMDAxNzFnOGJvNGNkdWl4IiwiaWF0IjoxNzM0Nzg3MjY1LCJleHAiOjE3MzQ3OTA4NjV9.YlVMTrZdvJJcKJOBQzJjqKZGJlWlYCYoELfYhKWVQRs";

function decodeJWT(token) {
  try {
    // Split the token and decode the payload
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format');
    }
    
    // Decode the payload (base64url)
    const payload = parts[1];
    // Add padding if needed
    const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
    const decodedPayload = Buffer.from(paddedPayload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
    
    return JSON.parse(decodedPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error.message);
    return null;
  }
}

async function checkCurrentUser() {
  try {
    console.log('🔍 Decoding JWT token to identify current user...\n');
    
    const decoded = decodeJWT(sampleToken);
    
    if (!decoded) {
      console.log('❌ Failed to decode token');
      return;
    }
    
    console.log('📋 Token payload:');
    console.log(JSON.stringify(decoded, null, 2));
    console.log('');
    
    if (decoded.userId) {
      console.log('👤 Looking up user in database...');
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        }
      });
      
      if (user) {
        console.log(`✅ Found user: ${user.email} (${user.name})`);
        console.log(`   ID: ${user.id}`);
        console.log('   Roles:');
        
        if (user.userRoles.length === 0) {
          console.log('   ❌ No roles assigned');
        } else {
          const uniqueRoles = [...new Set(user.userRoles.map(ur => ur.role.name))];
          uniqueRoles.forEach(roleName => {
            console.log(`   - ${roleName}`);
          });
          
          // Check if user has required agency roles
          const hasAgencyAccess = uniqueRoles.some(role => 
            ['agency', 'admin', 'super_admin'].includes(role)
          );
          
          console.log('');
          if (hasAgencyAccess) {
            console.log('✅ User HAS access to agency endpoints');
          } else {
            console.log('❌ User LACKS access to agency endpoints');
            console.log('   Required roles: agency, admin, or super_admin');
            console.log(`   User roles: ${uniqueRoles.join(', ')}`);
          }
        }
      } else {
        console.log('❌ User not found in database');
      }
    } else {
      console.log('❌ No userId found in token');
    }
    
  } catch (error) {
    console.error('❌ Error checking current user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkCurrentUser();
