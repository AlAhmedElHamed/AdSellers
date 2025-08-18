/**
 * Database Role Checker Script
 * Checks existing roles and user role assignments
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkRoles() {
  try {
    console.log('🔍 Checking database roles and user assignments...\n');

    // Check existing roles
    console.log('📋 Available Roles:');
    const roles = await prisma.role.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        isSystem: true,
        _count: {
          select: {
            users: true
          }
        }
      }
    });

    if (roles.length === 0) {
      console.log('❌ No roles found in database');
    } else {
      roles.forEach(role => {
        console.log(`  - ${role.name} (${role.id})`);
        console.log(`    Description: ${role.description || 'No description'}`);
        console.log(`    System Role: ${role.isSystem}`);
        console.log(`    Users Assigned: ${role._count.users}`);
        console.log('');
      });
    }

    // Check users and their roles
    console.log('👥 Users and their roles:');
    const users = await prisma.user.findMany({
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
      take: 10 // Limit to first 10 users
    });

    if (users.length === 0) {
      console.log('❌ No users found in database');
    } else {
      users.forEach(user => {
        console.log(`  📧 ${user.email} (${user.name})`);
        console.log(`     ID: ${user.id}`);
        if (user.userRoles.length === 0) {
          console.log('     Roles: ❌ No roles assigned');
        } else {
          console.log('     Roles:');
          user.userRoles.forEach(userRole => {
            console.log(`       - ${userRole.role.name}`);
          });
        }
        console.log('');
      });
    }

    // Check for required agency roles
    console.log('🏢 Checking for required agency roles:');
    const requiredRoles = ['agency', 'admin', 'super_admin'];
    
    for (const roleName of requiredRoles) {
      const role = await prisma.role.findUnique({
        where: { name: roleName },
        include: {
          _count: {
            select: {
              users: true
            }
          }
        }
      });
      
      if (role) {
        console.log(`  ✅ ${roleName}: Found (${role._count.users} users assigned)`);
      } else {
        console.log(`  ❌ ${roleName}: Missing - needs to be created`);
      }
    }

  } catch (error) {
    console.error('❌ Error checking roles:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkRoles();
