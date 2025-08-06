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

  // Create additional teams for more realistic data
  const teams = []
  const teamNames = [
    { name: 'Digital Marketing Pro', slug: 'digital-marketing-pro', description: 'Professional digital marketing agency' },
    { name: 'Growth Hackers Inc', slug: 'growth-hackers-inc', description: 'Performance marketing specialists' },
    { name: 'Social Media Masters', slug: 'social-media-masters', description: 'Social media advertising experts' },
    { name: 'E-commerce Boost', slug: 'ecommerce-boost', description: 'E-commerce marketing agency' }
  ]

  for (const teamData of teamNames) {
    const team = await prisma.team.upsert({
      where: { slug: teamData.slug },
      update: {},
      create: {
        name: teamData.name,
        slug: teamData.slug,
        description: teamData.description,
        ownerId: agencyUser.id,
        settings: JSON.stringify({
          timezone: 'UTC',
          currency: 'USD',
          notifications: true
        })
      }
    })
    teams.push(team)
  }

  console.log('✅ Additional teams created')

  // Create additional users for more realistic dashboard data
  const additionalUsers = [
    {
      email: 'sarah.manager@adsellers.com',
      name: 'Sarah Manager',
      role: 'agency',
      team: teams[0].id
    },
    {
      email: 'mike.buyer@adsellers.com', 
      name: 'Mike Buyer',
      role: 'media_buyer',
      team: teams[1].id
    },
    {
      email: 'lisa.support@adsellers.com',
      name: 'Lisa Support',
      role: 'tech_support',
      team: null
    },
    {
      email: 'john.admin@adsellers.com',
      name: 'John Admin',
      role: 'admin', 
      team: null
    }
  ]

  const createdUsers = []
  for (const userData of additionalUsers) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        email: userData.email,
        name: userData.name,
        password: hashedPassword,
        emailVerified: new Date(),
        currentTeamId: userData.team,
        status: 'active',
        lastLoginAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 7) // Random login within last week
      }
    })
    
    // Assign role
    const roleMap = {
      'agency': agencyRole.id,
      'media_buyer': mediaBuyerRole.id,
      'tech_support': techSupportRole.id,
      'admin': adminRole.id
    }
    
    try {
      await prisma.userRole.create({
        data: {
          userId: user.id,
          roleId: roleMap[userData.role]
        }
      })
    } catch (e) {
      // Role assignment might already exist
    }
    
    createdUsers.push(user)
  }

  console.log('✅ Additional users created')

  // Create sample campaigns with comprehensive realistic data for all dashboards
  const campaigns = []
  const campaignData = [
    {
      name: 'Summer Sale 2024 - Meta',
      platform: 'meta',
      budget: 5000.00,
      dailyBudget: 166.67,
      totalSpend: 3250.75,
      totalRevenue: 9875.25,
      impressions: 125000,
      clicks: 3750,
      conversions: 187,
      ctr: 3.0,
      roas: 3.04,
      status: 'active',
      startDate: new Date('2024-07-01'),
      endDate: new Date('2024-08-31'),
      teamId: sampleTeam.id,
      userId: agencyUser.id
    },
    {
      name: 'Black Friday Campaign - TikTok',
      platform: 'tiktok',
      budget: 8000.00,
      dailyBudget: 266.67,
      totalSpend: 6420.30,
      totalRevenue: 19260.90,
      impressions: 200000,
      clicks: 6000,
      conversions: 321,
      ctr: 3.0,
      roas: 3.0,
      status: 'active',
      startDate: new Date('2024-11-01'),
      endDate: new Date('2024-11-30'),
      teamId: teams[0].id,
      userId: createdUsers[0].id
    },
    {
      name: 'Product Launch - Snapchat',
      platform: 'snapchat',
      budget: 3000.00,
      dailyBudget: 96.77,
      totalSpend: 2890.45,
      totalRevenue: 11561.80,
      impressions: 95000,
      clicks: 2850,
      conversions: 145,
      ctr: 3.0,
      roas: 4.0,
      status: 'completed',
      startDate: new Date('2024-06-15'),
      endDate: new Date('2024-07-15'),
      teamId: teams[1].id,
      userId: createdUsers[1].id
    },
    {
      name: 'Holiday Promotion - Meta',
      platform: 'meta',
      budget: 12000.00,
      dailyBudget: 387.10,
      totalSpend: 8750.20,
      totalRevenue: 26250.60,
      impressions: 300000,
      clicks: 9000,
      conversions: 525,
      ctr: 3.0,
      roas: 3.0,
      status: 'active',
      startDate: new Date('2024-12-01'),
      endDate: new Date('2024-12-31'),
      teamId: teams[2].id,
      userId: agencyUser.id
    },
    {
      name: 'Brand Awareness - TikTok',
      platform: 'tiktok',
      budget: 4500.00,
      dailyBudget: 145.16,
      totalSpend: 4125.80,
      totalRevenue: 8251.60,
      impressions: 150000,
      clicks: 4500,
      conversions: 206,
      ctr: 3.0,
      roas: 2.0,
      status: 'paused',
      startDate: new Date('2024-10-01'),
      endDate: new Date('2024-10-31'),
      teamId: teams[3].id,
      userId: createdUsers[1].id
    },
    {
      name: 'Q4 Retargeting - Meta',
      platform: 'meta',
      budget: 6000.00,
      dailyBudget: 200.00,
      totalSpend: 5450.30,
      totalRevenue: 21801.20,
      impressions: 180000,
      clicks: 5400,
      conversions: 327,
      ctr: 3.0,
      roas: 4.0,
      status: 'active',
      startDate: new Date('2024-10-15'),
      endDate: new Date('2024-12-15'),
      teamId: sampleTeam.id,
      userId: mediaBuyerUser.id
    },
    {
      name: 'New Year Launch - Snapchat',
      platform: 'snapchat',
      budget: 2500.00,
      dailyBudget: 83.33,
      totalSpend: 1875.50,
      totalRevenue: 5626.50,
      impressions: 75000,
      clicks: 2250,
      conversions: 112,
      ctr: 3.0,
      roas: 3.0,
      status: 'draft',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-01-31'),
      teamId: teams[0].id,
      userId: createdUsers[0].id
    }
  ]

  for (const campData of campaignData) {
    const campaign = await prisma.campaign.create({
      data: {
        name: campData.name,
        description: `${campData.platform} campaign for ${campData.name}`,
        platform: campData.platform,
        budget: campData.budget,
        totalSpend: campData.totalSpend,
        totalRevenue: campData.totalRevenue,
        impressions: campData.impressions,
        clicks: campData.clicks,
        conversions: campData.conversions,
        ctr: campData.ctr,
        roas: campData.roas,
        status: campData.status,
        startDate: campData.startDate,
        endDate: campData.endDate,
        teamId: campData.teamId,
        userId: campData.userId,
        settings: JSON.stringify({
          targetAudience: 'adults_25_54',
          objectives: ['conversions', 'traffic'],
          placements: ['feed', 'stories'],
          optimization: 'conversions',
          bidStrategy: 'lowest_cost_with_bid_cap'
        })
      }
    })
    campaigns.push(campaign)
  }

  console.log('✅ Sample campaigns created')

  // Create comprehensive sample leads for all dashboard types
  const leads = []
  const leadData = [
    {
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1234567890',
      company: 'TechCorp Inc.',
      position: 'Marketing Director',
      status: 'new',
      source: 'meta',
      score: 75,
      campaignId: campaigns[0].id,
      teamId: sampleTeam.id,
      userId: mediaBuyerUser.id
    },
    {
      email: 'jane.smith@example.com',
      firstName: 'Jane',
      lastName: 'Smith',
      phone: '+1234567891',
      company: 'Fashion Brand Co.',
      position: 'CEO',
      status: 'qualified',
      source: 'tiktok',
      score: 85,
      campaignId: campaigns[1].id,
      teamId: teams[0].id,
      userId: createdUsers[0].id
    },
    {
      email: 'mike.johnson@example.com',
      firstName: 'Mike',
      lastName: 'Johnson',
      phone: '+1234567892',
      company: 'E-commerce Plus',
      position: 'Growth Manager',
      status: 'converted',
      source: 'snapchat',
      score: 95,
      campaignId: campaigns[2].id,
      teamId: teams[1].id,
      userId: createdUsers[1].id
    },
    {
      email: 'sarah.wilson@example.com',
      firstName: 'Sarah',
      lastName: 'Wilson',
      phone: '+1234567893',
      company: 'Startup Hub',
      position: 'Founder',
      status: 'qualified',
      source: 'meta',
      score: 80,
      campaignId: campaigns[3].id,
      teamId: teams[2].id,
      userId: agencyUser.id
    },
    {
      email: 'david.brown@example.com',
      firstName: 'David',
      lastName: 'Brown',
      phone: '+1234567894',
      company: 'Digital Agency Pro',
      position: 'Account Manager',
      status: 'new',
      source: 'tiktok',
      score: 65,
      campaignId: campaigns[4].id,
      teamId: teams[3].id,
      userId: createdUsers[1].id
    },
    {
      email: 'lisa.garcia@example.com',
      firstName: 'Lisa',
      lastName: 'Garcia',
      phone: '+1234567895',
      company: 'Retail Solutions',
      position: 'Marketing VP',
      status: 'converted',
      source: 'meta',
      score: 100,
      campaignId: campaigns[5].id,
      teamId: sampleTeam.id,
      userId: mediaBuyerUser.id
    },
    {
      email: 'robert.davis@example.com',
      firstName: 'Robert',
      lastName: 'Davis',
      phone: '+1234567896',
      company: 'Health & Wellness Co.',
      position: 'Digital Director',
      status: 'nurturing',
      source: 'snapchat',
      score: 70,
      campaignId: campaigns[6].id,
      teamId: teams[0].id,
      userId: createdUsers[0].id
    }
  ]

  for (const leadInfo of leadData) {
    const lead = await prisma.lead.create({
      data: {
        email: leadInfo.email,
        firstName: leadInfo.firstName,
        lastName: leadInfo.lastName,
        phone: leadInfo.phone,
        company: leadInfo.company,
        position: leadInfo.position,
        status: leadInfo.status,
        source: leadInfo.source,
        score: leadInfo.score,
        campaignId: leadInfo.campaignId,
        teamId: leadInfo.teamId,
        userId: leadInfo.userId,
        customFields: JSON.stringify({
          interests: ['technology', 'business', 'marketing'],
          location: 'United States',
          ageRange: '25-45',
          leadScore: Math.floor(Math.random() * 100) + 1,
          lastContact: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 30), // Within last 30 days
          notes: `Lead from ${leadInfo.source} campaign - ${leadInfo.status} status`
        })
      }
    })
    leads.push(lead)
  }

  console.log('✅ Sample leads created')

  // Create comprehensive system activities for all dashboard types
  const activities = [
    // Recent user activities
    {
      type: 'user',
      action: 'login',
      resource: 'authentication',
      resourceId: superAdminUser.id,
      metadata: JSON.stringify({ 
        userId: superAdminUser.id,
        userName: 'Super Admin',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        loginMethod: 'email_password',
        description: 'Successful login to Super Admin dashboard'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 30) // 30 minutes ago
    },
    {
      type: 'user',
      action: 'profile_update',
      resource: 'user_profile',
      resourceId: createdUsers[0].id,
      metadata: JSON.stringify({ 
        userId: createdUsers[0].id,
        userName: 'Sarah Manager',
        changes: ['avatar', 'notification_preferences'],
        description: 'Updated profile settings and avatar'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 45) // 45 minutes ago
    },
    // Campaign activities
    {
      type: 'campaign',
      action: 'create',
      resource: 'campaign',
      resourceId: campaigns[0].id,
      metadata: JSON.stringify({ 
        userId: agencyUser.id,
        userName: 'Agency Owner',
        campaignName: campaigns[0].name,
        platform: campaigns[0].platform,
        budget: campaigns[0].budget,
        description: 'New Meta campaign created for summer promotion'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2) // 2 hours ago
    },
    {
      type: 'campaign',
      action: 'optimize',
      resource: 'campaign',
      resourceId: campaigns[1].id,
      metadata: JSON.stringify({ 
        userId: createdUsers[1].id,
        userName: 'Mike Buyer',
        campaignName: campaigns[1].name,
        optimizations: ['audience_expansion', 'bid_adjustment'],
        performance_improvement: '15%',
        description: 'Applied AI-powered campaign optimizations'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3) // 3 hours ago
    },
    {
      type: 'campaign',
      action: 'pause',
      resource: 'campaign',
      resourceId: campaigns[4].id,
      metadata: JSON.stringify({ 
        userId: createdUsers[1].id,
        userName: 'Mike Buyer',
        campaignName: campaigns[4].name,
        reason: 'budget_exhausted',
        description: 'Campaign paused due to budget limits reached'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6) // 6 hours ago
    },
    // Lead activities
    {
      type: 'lead',
      action: 'convert',
      resource: 'lead',
      resourceId: leads[2].id,
      metadata: JSON.stringify({ 
        userId: createdUsers[1].id,
        userName: 'Mike Buyer',
        leadEmail: leads[2].email,
        leadName: `${leads[2].firstName} ${leads[2].lastName}`,
        conversionValue: 7500,
        source: leads[2].source,
        description: 'Lead successfully converted to customer'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4) // 4 hours ago
    },
    {
      type: 'lead',
      action: 'qualify',
      resource: 'lead',
      resourceId: leads[1].id,
      metadata: JSON.stringify({ 
        userId: createdUsers[0].id,
        userName: 'Sarah Manager',
        leadEmail: leads[1].email,
        leadName: `${leads[1].firstName} ${leads[1].lastName}`,
        leadScore: 85,
        description: 'Lead qualified through automated scoring system'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5) // 5 hours ago
    },
    // System activities
    {
      type: 'system',
      action: 'maintenance',
      resource: 'system',
      resourceId: 'health_check',
      metadata: JSON.stringify({ 
        userId: techSupportUser.id,
        userName: 'Tech Support',
        duration: '45 minutes', 
        issues_resolved: 2,
        services_checked: ['database', 'redis', 'ai_services'],
        description: 'Performed system health check and optimization'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8) // 8 hours ago
    },
    {
      type: 'system',
      action: 'backup',
      resource: 'database',
      resourceId: 'daily_backup',
      metadata: JSON.stringify({ 
        userId: 'system',
        userName: 'Automated System',
        backup_size: '2.3GB',
        backup_duration: '12 minutes',
        status: 'completed',
        description: 'Daily automated database backup completed successfully'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12) // 12 hours ago
    },
    // Security activities
    {
      type: 'security',
      action: 'failed_login',
      resource: 'authentication',
      resourceId: 'failed_attempt',
      metadata: JSON.stringify({ 
        ipAddress: '203.0.113.42',
        userAgent: 'curl/7.68.0',
        attempted_email: 'admin@test.com',
        attempts: 3,
        blocked: true,
        description: 'Multiple failed login attempts blocked by security system'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18) // 18 hours ago
    },
    // Payment activities
    {
      type: 'payment',
      action: 'subscription_renewed',
      resource: 'subscription',
      resourceId: agencyUser.id,
      metadata: JSON.stringify({ 
        userId: agencyUser.id,
        userName: 'Agency Owner',
        plan: 'Pro Plan',
        amount: 99.00,
        currency: 'USD',
        next_billing: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
        description: 'Monthly Pro Plan subscription renewed successfully'
      }),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24) // 24 hours ago
    }
  ]

  for (const activity of activities) {
    await prisma.systemActivity.create({
      data: activity
    })
  }

  console.log('✅ System activities created')

  // Create sample payments for revenue tracking
  const payments = [
    {
      userId: agencyUser.id,
      amount: 99.00,
      currency: 'USD',
      status: 'completed',
      stripePaymentIntentId: `pi_test_${Date.now()}_1`,
      description: 'Monthly Pro Plan Subscription',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15) // 15 days ago
    },
    {
      userId: mediaBuyerUser.id,
      amount: 49.00,
      currency: 'USD',
      status: 'completed',
      stripePaymentIntentId: `pi_test_${Date.now()}_2`,
      description: 'Monthly Basic Plan Subscription',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10) // 10 days ago
    },
    {
      userId: agencyUser.id,
      amount: 199.00,
      currency: 'USD',
      status: 'completed',
      stripePaymentIntentId: `pi_test_${Date.now()}_3`,
      description: 'Premium Campaign Analysis Package',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) // 5 days ago
    }
  ]

  for (const payment of payments) {
    await prisma.payment.create({
      data: payment
    })
  }

  console.log('✅ Sample payments created')

  // Create comprehensive support tickets for TechSupport and Admin dashboards
  const tickets = [
    {
      userId: agencyUser.id,
      title: 'Campaign optimization not working',
      subject: 'Campaign optimization not working',
      description: 'Having issues with automatic campaign optimization feature. The AI recommendations are not being applied to my Meta campaigns.',
      status: 'open',
      priority: 'high',
      category: 'technical',
      assignedToId: techSupportUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2)  // 2 hours ago
    },
    {
      userId: mediaBuyerUser.id,
      title: 'Billing question about subscription',
      subject: 'Billing question about subscription',
      description: 'Need clarification on billing cycle and features included in Pro plan vs Basic plan.',
      status: 'resolved',
      priority: 'medium',
      category: 'billing',
      assignedToId: adminUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1)  // 1 day ago
    },
    {
      userId: agencyUser.id,
      title: 'Feature request: Custom reporting',
      subject: 'Feature request: Custom reporting',
      description: 'Would like to request custom reporting dashboard feature with export capabilities for client presentations.',
      status: 'in_progress',
      priority: 'low',
      category: 'feature_request',
      assignedToId: adminUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 7 days ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2)  // 2 days ago
    },
    {
      userId: createdUsers[0].id,
      title: 'Unable to connect TikTok Ads account',
      subject: 'TikTok integration error',
      description: 'Getting authentication error when trying to connect TikTok Ads account. Error code: OAUTH_INVALID_TOKEN',
      status: 'open',
      priority: 'high',
      category: 'integration',
      assignedToId: techSupportUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 1)  // 1 hour ago
    },
    {
      userId: createdUsers[1].id,
      title: 'Dashboard loading slowly',
      subject: 'Performance issue with dashboard',
      description: 'Dashboard takes more than 30 seconds to load campaign data. This started happening yesterday.',
      status: 'investigating',
      priority: 'medium',
      category: 'performance',
      assignedToId: techSupportUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18), // 18 hours ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 8)   // 8 hours ago
    },
    {
      userId: agencyUser.id,
      title: 'Team member permissions issue',
      subject: 'User access and permissions',
      description: 'New team member cannot access campaign creation wizard. Getting "insufficient permissions" error.',
      status: 'resolved',
      priority: 'medium',
      category: 'access_control',
      assignedToId: adminUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12)     // 12 hours ago
    },
    {
      userId: createdUsers[0].id,
      title: 'API rate limit exceeded',
      subject: 'Meta Ads API rate limiting',
      description: 'Receiving rate limit errors when syncing campaign data from Meta Ads. Campaigns not updating in real-time.',
      status: 'escalated',
      priority: 'high',
      category: 'api_integration',
      assignedToId: techSupportUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 3)   // 3 hours ago
    },
    {
      userId: mediaBuyerUser.id,
      title: 'Export functionality not working',
      subject: 'Data export issues',
      description: 'Cannot export campaign performance reports to Excel. Download button shows loading but no file is generated.',
      status: 'open',
      priority: 'low',
      category: 'feature_bug',
      assignedToId: techSupportUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4)  // 4 hours ago
    },
    {
      userId: createdUsers[1].id,
      title: 'Password reset not working',
      subject: 'Authentication system issue',
      description: 'Team member tried to reset password but email is not being received. Checked spam folder as well.',
      status: 'resolved',
      priority: 'medium',
      category: 'authentication',
      assignedToId: adminUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4)  // 4 days ago
    },
    {
      userId: agencyUser.id,
      title: 'AI recommendations accuracy concern',
      subject: 'AI optimization feedback',
      description: 'AI-generated campaign recommendations seem off-target for our B2B clients. Suggesting B2C strategies instead.',
      status: 'investigating',
      priority: 'medium',
      category: 'ai_optimization',
      assignedToId: techSupportUser.id,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 24 hours ago
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 6)   // 6 hours ago
    }
  ]

  for (const ticket of tickets) {
    await prisma.ticket.create({
      data: ticket
    })
  }

  console.log('✅ Sample support tickets created')

  console.log('\n🎉 Enhanced database seeding completed!')
  console.log('\n📋 Test Users Created:')
  console.log('👤 Super Admin: superadmin@adsellers.com / password123')
  console.log('👤 Admin: admin@adsellers.com / password123')
  console.log('👤 Tech Support: support@adsellers.com / password123')
  console.log('👤 Agency Owner: agency@adsellers.com / password123')
  console.log('👤 Media Buyer: mediabuyer@adsellers.com / password123')
  console.log('\n🔐 All users have the password: password123')
  console.log('\n📊 Sample Data Created:')
  console.log(`🏢 ${teams.length + 1} Teams (including demo team)`)
  console.log(`🚀 ${campaigns.length} Campaigns with realistic metrics`)
  console.log(`👥 ${leads.length} Leads from various sources`)
  console.log(`💰 ${payments.length} Payment records for revenue tracking`)
  console.log(`🎫 ${tickets.length} Support tickets for system monitoring`)
  console.log(`📈 ${activities.length} User activities for activity feed`)
  console.log('\n✨ Dashboard widgets now have realistic data to display!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })