import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create roles first
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
      description: 'Administrator with full access',
      permissions: JSON.stringify([
        'users:read', 'users:write', 'users:delete',
        'campaigns:read', 'campaigns:write', 'campaigns:delete',
        'leads:read', 'leads:write', 'leads:delete',
        'analytics:read', 'settings:write'
      ])
    }
  })

  const userRole = await prisma.role.upsert({
    where: { name: 'user' },
    update: {},
    create: {
      name: 'user',
      description: 'Regular user with limited access',
      permissions: JSON.stringify([
        'campaigns:read', 'campaigns:write',
        'leads:read', 'leads:write',
        'analytics:read'
      ])
    }
  })

  const salesRole = await prisma.role.upsert({
    where: { name: 'sales' },
    update: {},
    create: {
      name: 'sales',
      description: 'Sales representative',
      permissions: JSON.stringify([
        'leads:read', 'leads:write',
        'campaigns:read'
      ])
    }
  })

  console.log('✅ Roles created')

  // Create test users
  const hashedPassword = await bcrypt.hash('password123', 10)

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@adsellers.com' },
    update: {},
    create: {
      email: 'admin@adsellers.com',
      name: 'Admin User',
      password: hashedPassword,
      emailVerified: new Date()
    }
  })

  const testUser = await prisma.user.upsert({
    where: { email: 'user@adsellers.com' },
    update: {},
    create: {
      email: 'user@adsellers.com',
      name: 'Test User',
      password: hashedPassword,
      emailVerified: new Date()
    }
  })

  const salesUser = await prisma.user.upsert({
    where: { email: 'sales@adsellers.com' },
    update: {},
    create: {
      email: 'sales@adsellers.com',
      name: 'Sales Rep',
      password: hashedPassword,
      emailVerified: new Date()
    }
  })

  console.log('✅ Users created')

  // Assign roles to users
  try {
    await prisma.userRole.create({
      data: {
        userId: adminUser.id,
        roleId: adminRole.id
      }
    })
  } catch (e) {
    // Role assignment might already exist
  }

  try {
    await prisma.userRole.create({
      data: {
        userId: testUser.id,
        roleId: userRole.id
      }
    })
  } catch (e) {
    // Role assignment might already exist
  }

  try {
    await prisma.userRole.create({
      data: {
        userId: salesUser.id,
        roleId: salesRole.id
      }
    })
  } catch (e) {
    // Role assignment might already exist
  }

  console.log('✅ User roles assigned')

  // Create a sample team
  const sampleTeam = await prisma.team.upsert({
    where: { slug: 'adsellers-demo-team' },
    update: {},
    create: {
      name: 'AdSellers Demo Team',
      slug: 'adsellers-demo-team',
      description: 'Demo team for testing',
      ownerId: adminUser.id,
      settings: JSON.stringify({
        timezone: 'UTC',
        currency: 'USD',
        notifications: true
      })
    }
  })

  // Add team members
  await prisma.teamMember.upsert({
    where: {
      teamId_userId: {
        teamId: sampleTeam.id,
        userId: testUser.id
      }
    },
    update: {},
    create: {
      teamId: sampleTeam.id,
      userId: testUser.id,
      role: 'member'
    }
  })

  await prisma.teamMember.upsert({
    where: {
      teamId_userId: {
        teamId: sampleTeam.id,
        userId: salesUser.id
      }
    },
    update: {},
    create: {
      teamId: sampleTeam.id,
      userId: salesUser.id,
      role: 'member'
    }
  })

  console.log('✅ Team and members created')

  console.log('\n🎉 Database seeding completed!')
  console.log('\n📋 Test Users Created:')
  console.log('👤 Admin: admin@adsellers.com / password123')
  console.log('👤 User: user@adsellers.com / password123')
  console.log('👤 Sales: sales@adsellers.com / password123')
  console.log('\n🔐 All users have the password: password123')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })