import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create roles first - Updated to match new role taxonomy
  const superAdminRole = await prisma.role.upsert({
    where: { name: 'super_admin' },
    update: {},
    create: {
      name: 'super_admin',
      description: 'Super Administrator with full system access',
      permissions: JSON.stringify([
        'users:read', 'users:write', 'users:delete',
        'campaigns:read', 'campaigns:write', 'campaigns:delete',
        'leads:read', 'leads:write', 'leads:delete',
        'analytics:read', 'analytics:write',
        'settings:read', 'settings:write',
        'system:read', 'system:write',
        'billing:read', 'billing:write',
        'support:read', 'support:write',
        'ai:read', 'ai:write'
      ])
    }
  })

  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
      description: 'Platform Administrator',
      permissions: JSON.stringify([
        'users:read', 'users:write',
        'campaigns:read', 'campaigns:write',
        'leads:read', 'leads:write',
        'analytics:read',
        'settings:read',
        'support:read', 'support:write',
        'ai:read'
      ])
    }
  })

  const techSupportRole = await prisma.role.upsert({
    where: { name: 'tech_support' },
    update: {},
    create: {
      name: 'tech_support',
      description: 'Technical Support Representative',
      permissions: JSON.stringify([
        'campaigns:read',
        'leads:read',
        'support:read', 'support:write',
        'system:read'
      ])
    }
  })

  const agencyRole = await prisma.role.upsert({
    where: { name: 'agency' },
    update: {},
    create: {
      name: 'agency',
      description: 'Agency Owner with team management capabilities',
      permissions: JSON.stringify([
        'campaigns:read', 'campaigns:write', 'campaigns:delete',
        'leads:read', 'leads:write', 'leads:delete',
        'analytics:read',
        'team:read', 'team:write',
        'billing:read', 'billing:write',
        'ai:read'
      ])
    }
  })

  const mediaBuyerRole = await prisma.role.upsert({
    where: { name: 'media_buyer' },
    update: {},
    create: {
      name: 'media_buyer',
      description: 'Media Buyer with campaign management access',
      permissions: JSON.stringify([
        'campaigns:read', 'campaigns:write',
        'leads:read', 'leads:write',
        'analytics:read',
        'ai:read'
      ])
    }
  })

  console.log('✅ Roles created')

  // Create test users for each role
  const hashedPassword = await bcrypt.hash('password123', 10)

  const superAdminUser = await prisma.user.upsert({
    where: { email: 'superadmin@adsellers.com' },
    update: {},
    create: {
      email: 'superadmin@adsellers.com',
      name: 'Super Admin',
      password: hashedPassword,
      emailVerified: new Date()
    }
  })

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@adsellers.com' },
    update: {},
    create: {
      email: 'admin@adsellers.com',
      name: 'Platform Admin',
      password: hashedPassword,
      emailVerified: new Date()
    }
  })

  const techSupportUser = await prisma.user.upsert({
    where: { email: 'support@adsellers.com' },
    update: {},
    create: {
      email: 'support@adsellers.com',
      name: 'Tech Support',
      password: hashedPassword,
      emailVerified: new Date()
    }
  })

  const agencyUser = await prisma.user.upsert({
    where: { email: 'agency@adsellers.com' },
    update: {},
    create: {
      email: 'agency@adsellers.com',
      name: 'Agency Owner',
      password: hashedPassword,
      emailVerified: new Date()
    }
  })

  const mediaBuyerUser = await prisma.user.upsert({
    where: { email: 'mediabuyer@adsellers.com' },
    update: {},
    create: {
      email: 'mediabuyer@adsellers.com',
      name: 'Media Buyer',
      password: hashedPassword,
      emailVerified: new Date()
    }
  })

  console.log('✅ Users created')

  // Assign roles to users
  try {
    await prisma.userRole.create({
      data: {
        userId: superAdminUser.id,
        roleId: superAdminRole.id
      }
    })
  } catch (e) {
    // Role assignment might already exist
  }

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
        userId: techSupportUser.id,
        roleId: techSupportRole.id
      }
    })
  } catch (e) {
    // Role assignment might already exist
  }

  try {
    await prisma.userRole.create({
      data: {
        userId: agencyUser.id,
        roleId: agencyRole.id
      }
    })
  } catch (e) {
    // Role assignment might already exist
  }

  try {
    await prisma.userRole.create({
      data: {
        userId: mediaBuyerUser.id,
        roleId: mediaBuyerRole.id
      }
    })
  } catch (e) {
    // Role assignment might already exist
  }

  console.log('✅ User roles assigned')

  // Create a sample team with agency owner
  const sampleTeam = await prisma.team.upsert({
    where: { slug: 'demo-agency-team' },
    update: {},
    create: {
      name: 'Demo Agency Team',
      slug: 'demo-agency-team',
      description: 'Demo agency team for testing',
      ownerId: agencyUser.id,
      settings: JSON.stringify({
        timezone: 'UTC',
        currency: 'USD',
        notifications: true
      })
    }
  })

  // Add media buyer as team member
  await prisma.teamMember.upsert({
    where: {
      teamId_userId: {
        teamId: sampleTeam.id,
        userId: mediaBuyerUser.id
      }
    },
    update: {},
    create: {
      teamId: sampleTeam.id,
      userId: mediaBuyerUser.id,
      role: 'member'
    }
  })

  // Set current team for agency owner
  await prisma.user.update({
    where: { id: agencyUser.id },
    data: { currentTeamId: sampleTeam.id }
  })

  // Set current team for media buyer
  await prisma.user.update({
    where: { id: mediaBuyerUser.id },
    data: { currentTeamId: sampleTeam.id }
  })

  console.log('✅ Team and members created')

  console.log('\n🎉 Database seeding completed!')
  console.log('\n📋 Test Users Created:')
  console.log('👤 Super Admin: superadmin@adsellers.com / password123')
  console.log('👤 Admin: admin@adsellers.com / password123')
  console.log('👤 Tech Support: support@adsellers.com / password123')
  console.log('👤 Agency Owner: agency@adsellers.com / password123')
  console.log('👤 Media Buyer: mediabuyer@adsellers.com / password123')
  console.log('\n🔐 All users have the password: password123')
  console.log('\n🏢 Demo Agency Team created with agency owner and media buyer')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })