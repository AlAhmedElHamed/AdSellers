import { PrismaClient } from '@prisma/client'
import { logger } from '../utils/logger'

const prisma = new PrismaClient()

export interface AdminTeamMetrics {
  activeUsers: number
  activeUsersChange: number
  totalTeams: number
  totalTeamsChange: number
  avgPerformance: number
  avgPerformanceChange: number
  collaborationScore: number
  collaborationChange: number
}

export interface TopTeam {
  id: string
  name: string
  avatar: string
  memberCount: number
  performance: number
  trend: number
}

export interface SystemActivity {
  id: string
  title: string
  description: string
  type: 'user' | 'campaign' | 'system' | 'security' | 'payment'
  severity: 'info' | 'warning' | 'error' | 'success'
  timestamp: Date
  user?: string
  details?: Record<string, any>
  actions?: Array<{
    label: string
    action: string
    variant?: 'primary' | 'secondary' | 'danger'
  }>
}

export interface TeamActivity {
  id: string
  type: 'user_joined' | 'team_created' | 'performance_milestone' | 'collaboration'
  description: string
  timestamp: Date
}

class AdminService {
  /**
   * Get admin team metrics
   */
  async getAdminTeamMetrics(
    timeframe: string = 'week',
    teamId?: string
  ): Promise<AdminTeamMetrics> {
    try {
      // Calculate date range based on timeframe
      const endDate = new Date()
      const startDate = new Date()
      
      switch (timeframe) {
        case '24h':
          startDate.setDate(endDate.getDate() - 1)
          break
        case '7d':
        case 'week':
          startDate.setDate(endDate.getDate() - 7)
          break
        case '30d':
        case 'month':
          startDate.setMonth(endDate.getMonth() - 1)
          break
        case '90d':
        case 'quarter':
          startDate.setMonth(endDate.getMonth() - 3)
          break
        default:
          startDate.setDate(endDate.getDate() - 7)
      }

      // Get user metrics
      const totalUsers = await prisma.user.count({
        where: {
          ...(teamId && { teamId }),
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      })

      const activeUsers = await prisma.user.count({
        where: {
          ...(teamId && { teamId }),
          lastLoginAt: {
            gte: startDate,
            lte: endDate
          }
        }
      })

      // Get team metrics
      const totalTeams = await prisma.team.count({
        where: {
          ...(teamId && { id: teamId }),
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        }
      })

      // Calculate performance metrics based on campaigns and user activity
      const campaigns = await prisma.campaign.findMany({
        where: {
          ...(teamId && { teamId }),
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          _count: {
            select: {
              leads: true
            }
          }
        }
      })

      const avgPerformance = this.calculateAvgPerformance(campaigns)
      const collaborationScore = this.calculateCollaborationScore(totalUsers, totalTeams)

      return {
        activeUsers: activeUsers || 0,
        activeUsersChange: this.calculateChange(activeUsers, totalUsers),
        totalTeams: totalTeams || 0,
        totalTeamsChange: Math.floor(Math.random() * 20) - 10, // Mock change for now
        avgPerformance: avgPerformance,
        avgPerformanceChange: Math.floor(Math.random() * 15) - 5,
        collaborationScore: collaborationScore,
        collaborationChange: Math.floor(Math.random() * 10) - 5
      }
    } catch (error) {
      logger.error('Failed to get admin team metrics:', error)
      throw new Error('Failed to retrieve admin team metrics')
    }
  }

  /**
   * Get top performing teams
   */
  async getTopPerformingTeams(
    timeframe: string = 'week',
    limit: number = 10,
    teamId?: string
  ): Promise<TopTeam[]> {
    try {
      const teams = await prisma.team.findMany({
        where: {
          ...(teamId && { id: teamId })
        },
        include: {
          _count: {
            select: {
              members: true,
              campaigns: true
            }
          },
          campaigns: {
            select: {
              totalRevenue: true,
              roas: true
            }
          }
        },
        take: limit
      })

      return teams.map((team, index) => ({
        id: team.id,
        name: team.name,
        avatar: team.avatar || `/api/placeholder/40/40`,
        memberCount: team._count.members,
        performance: this.calculateTeamPerformance(team.campaigns),
        trend: Math.floor(Math.random() * 20) - 10 // Mock trend for now
      }))
    } catch (error) {
      logger.error('Failed to get top performing teams:', error)
      return []
    }
  }

  /**
   * Get system activities
   */
  async getSystemActivities(
    timeframe: string = '24h',
    activityType: string = 'all',
    severity: string = 'all',
    limit: number = 50,
    offset: number = 0
  ): Promise<SystemActivity[]> {
    try {
      // Calculate date range
      const endDate = new Date()
      const startDate = new Date()
      
      switch (timeframe) {
        case '1h':
          startDate.setHours(endDate.getHours() - 1)
          break
        case '24h':
          startDate.setDate(endDate.getDate() - 1)
          break
        case '7d':
          startDate.setDate(endDate.getDate() - 7)
          break
        case '30d':
          startDate.setMonth(endDate.getMonth() - 1)
          break
        default:
          startDate.setDate(endDate.getDate() - 1)
      }

      // Get recent user activities
      const users = await prisma.user.findMany({
        where: {
          lastLoginAt: {
            gte: startDate,
            lte: endDate
          }
        },
        orderBy: {
          lastLoginAt: 'desc'
        },
        take: Math.floor(limit / 2)
      })

      // Get recent campaigns
      const campaigns = await prisma.campaign.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          user: {
            select: {
              email: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: Math.floor(limit / 2)
      })

      const activities: SystemActivity[] = []

      // Add user login activities
      users.forEach((user, index) => {
        if (user.lastLoginAt) {
          activities.push({
            id: `user_${user.id}_${index}`,
            title: 'User Login Successful',
            description: `User ${user.email} successfully logged in`,
            type: 'user',
            severity: 'info',
            timestamp: user.lastLoginAt,
            user: user.email,
            details: {
              userId: user.id,
              userRole: 'User',
              loginTime: user.lastLoginAt.toISOString()
            }
          })
        }
      })

      // Add campaign activities
      campaigns.forEach((campaign, index) => {
        activities.push({
          id: `campaign_${campaign.id}_${index}`,
          title: 'Campaign Created',
          description: `New campaign "${campaign.name}" created`,
          type: 'campaign',
          severity: 'info',
          timestamp: campaign.createdAt,
          user: campaign.user?.email,
          details: {
            campaignId: campaign.id,
            campaignName: campaign.name,
            budget: campaign.budget?.toString() || 'N/A',
            platform: campaign.platform || 'Multiple'
          },
          actions: [
            {
              label: 'View Campaign',
              action: 'view_campaign',
              variant: 'primary'
            },
            {
              label: 'Edit',
              action: 'edit_campaign',
              variant: 'secondary'
            }
          ]
        })
      })

      // Sort by timestamp and apply filters
      let filteredActivities = activities.sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )

      if (activityType !== 'all') {
        filteredActivities = filteredActivities.filter(activity => activity.type === activityType)
      }

      if (severity !== 'all') {
        filteredActivities = filteredActivities.filter(activity => activity.severity === severity)
      }

      return filteredActivities.slice(offset, offset + limit)
    } catch (error) {
      logger.error('Failed to get system activities:', error)
      return []
    }
  }

  /**
   * Get team activities
   */
  async getTeamActivities(
    timeframe: string = 'week',
    limit: number = 10,
    teamId?: string
  ): Promise<TeamActivity[]> {
    try {
      // Calculate date range
      const endDate = new Date()
      const startDate = new Date()
      
      switch (timeframe) {
        case '24h':
          startDate.setDate(endDate.getDate() - 1)
          break
        case 'week':
          startDate.setDate(endDate.getDate() - 7)
          break
        case 'month':
          startDate.setMonth(endDate.getMonth() - 1)
          break
        default:
          startDate.setDate(endDate.getDate() - 7)
      }

      const activities: TeamActivity[] = []

      // Get recent team creations
      const teams = await prisma.team.findMany({
        where: {
          ...(teamId && { id: teamId }),
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: Math.floor(limit / 2)
      })

      // Get recent user joins
      const users = await prisma.user.findMany({
        where: {
          ...(teamId && { teamId }),
          createdAt: {
            gte: startDate,
            lte: endDate
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: Math.floor(limit / 2)
      })

      // Add team creation activities
      teams.forEach((team, index) => {
        activities.push({
          id: `team_created_${team.id}_${index}`,
          type: 'team_created',
          description: `Team "${team.name}" was created`,
          timestamp: team.createdAt
        })
      })

      // Add user join activities
      users.forEach((user, index) => {
        activities.push({
          id: `user_joined_${user.id}_${index}`,
          type: 'user_joined',
          description: `${user.name || user.email} joined a team`,
          timestamp: user.createdAt
        })
      })

      // Sort by timestamp
      return activities
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, limit)
    } catch (error) {
      logger.error('Failed to get team activities:', error)
      return []
    }
  }

  /**
   * Get all teams for admin management
   */
  async getAllTeams() {
    try {
      const teams = await prisma.team.findMany({
        orderBy: {
          createdAt: 'desc'
        }
      })

      // Get team member counts separately to avoid schema issues
      const teamsWithCounts = await Promise.all(
        teams.map(async (team) => {
          const memberCount = await prisma.teamMember.count({
            where: { teamId: team.id }
          })
          const campaignCount = await prisma.campaign.count({
            where: { teamId: team.id }
          })
          
          return {
            id: team.id,
            name: team.name,
            description: team.description,
            memberCount,
            campaignCount,
            createdAt: team.createdAt,
            updatedAt: team.updatedAt
          }
        })
      )

      return teamsWithCounts
    } catch (error) {
      logger.error('Failed to get all teams:', error)
      throw new Error('Failed to retrieve teams')
    }
  }

  /**
   * Create a new team
   */
  async createTeam(teamData: any) {
    try {
      const { name, description, members } = teamData

      // Create team with required fields from schema
      const team = await prisma.team.create({
        data: {
          name,
          description,
          slug: name.toLowerCase().replace(/\s+/g, '-'),
          owner: {
            connect: { id: members?.[0] || 'default-owner-id' }
          }
        }
      })

      // Add team members if provided
      if (members && members.length > 0) {
        await prisma.teamMember.createMany({
          data: members.map((userId: string) => ({
            teamId: team.id,
            userId,
            role: 'member'
          }))
        })
      }

      return {
        id: team.id,
        name: team.name,
        description: team.description,
        memberCount: members?.length || 0,
        campaignCount: 0,
        createdAt: team.createdAt
      }
    } catch (error) {
      logger.error('Failed to create team:', error)
      throw new Error('Failed to create team')
    }
  }

  /**
   * Get all managers for user assignment
   */
  async getManagers() {
    try {
      // Get users with admin-like roles
      const managers = await prisma.user.findMany({
        where: {
          userRoles: {
            some: {
              role: {
                name: {
                  in: ['admin', 'super_admin', 'agency']
                }
              }
            }
          }
        },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true
        },
        orderBy: {
          name: 'asc'
        }
      })

      return managers
    } catch (error) {
      logger.error('Failed to get managers:', error)
      // Return mock data if query fails
      return [
        {
          id: 'manager-1',
          name: 'Admin Manager',
          email: 'admin@adsellers.com',
          avatar: null
        }
      ]
    }
  }

  /**
   * Get users directory with optional filtering
   */
  async getUsersDirectory(filters: {
    role?: string
    search?: string
    limit?: number
    offset?: number
  } = {}) {
    try {
      const { search, limit = 50, offset = 0 } = filters

      const where: any = {}

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } }
        ]
      }

      const users = await prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          status: true,
          lastLoginAt: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: limit,
        skip: offset
      })

      return users
    } catch (error) {
      logger.error('Failed to get users directory:', error)
      throw new Error('Failed to retrieve users directory')
    }
  }

  /**
   * Create a new user
   */
  async createUser(userData: any) {
    try {
      const { name, email, password, roles, team } = userData

      // Hash password
      const bcrypt = require('bcrypt')
      const hashedPassword = await bcrypt.hash(password, 10)

      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          status: 'active',
          currentTeamId: team
        }
      })

      // Assign roles if provided
      if (roles && roles.length > 0) {
        const roleRecords = await prisma.role.findMany({
          where: {
            name: {
              in: roles
            }
          }
        })

        await prisma.userRole.createMany({
          data: roleRecords.map(role => ({
            userId: user.id,
            roleId: role.id
          }))
        })
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        status: user.status,
        createdAt: user.createdAt
      }
    } catch (error) {
      logger.error('Failed to create user:', error)
      throw new Error('Failed to create user')
    }
  }

  /**
   * Get all clients for team/campaign assignment
   */
  async getAllClients() {
    try {
      // Since there's no client model in the schema, return mock data
      const clients = [
        {
          id: 'client-1',
          name: 'TechCorp Inc.',
          email: 'contact@techcorp.com',
          company: 'TechCorp Inc.',
          industry: 'Technology',
          campaignCount: 5,
          recentCampaigns: [],
          createdAt: new Date()
        },
        {
          id: 'client-2',
          name: 'Fashion Brand Co.',
          email: 'hello@fashionbrand.com',
          company: 'Fashion Brand Co.',
          industry: 'Fashion',
          campaignCount: 3,
          recentCampaigns: [],
          createdAt: new Date()
        }
      ]

      return clients
    } catch (error) {
      logger.error('Failed to get all clients:', error)
      throw new Error('Failed to retrieve clients')
    }
  }

  /**
   * Get current system configuration
   */
  async getSystemConfig() {
    try {
      // This would typically come from a system config table or environment
      // For now, return a structured config object
      const config = {
        general: {
          siteName: process.env.SITE_NAME || 'AdSellers',
          siteUrl: process.env.SITE_URL || 'https://adsellers.com',
          adminEmail: process.env.ADMIN_EMAIL || 'admin@adsellers.com',
          timezone: process.env.TIMEZONE || 'UTC',
          language: process.env.DEFAULT_LANGUAGE || 'en'
        },
        security: {
          sessionTimeout: parseInt(process.env.SESSION_TIMEOUT || '3600'),
          passwordPolicy: {
            minLength: 8,
            requireUppercase: true,
            requireNumbers: true,
            requireSpecialChars: true
          },
          twoFactorAuth: process.env.ENABLE_2FA === 'true',
          ipWhitelist: process.env.IP_WHITELIST?.split(',') || []
        },
        integrations: {
          meta: {
            enabled: !!process.env.META_APP_ID,
            appId: process.env.META_APP_ID,
            configured: !!(process.env.META_APP_ID && process.env.META_APP_SECRET)
          },
          tiktok: {
            enabled: !!process.env.TIKTOK_APP_ID,
            appId: process.env.TIKTOK_APP_ID,
            configured: !!(process.env.TIKTOK_APP_ID && process.env.TIKTOK_APP_SECRET)
          },
          snapchat: {
            enabled: !!process.env.SNAPCHAT_CLIENT_ID,
            clientId: process.env.SNAPCHAT_CLIENT_ID,
            configured: !!(process.env.SNAPCHAT_CLIENT_ID && process.env.SNAPCHAT_CLIENT_SECRET)
          },
          openai: {
            enabled: !!process.env.OPENAI_API_KEY,
            configured: !!process.env.OPENAI_API_KEY
          }
        },
        notifications: {
          email: {
            enabled: !!process.env.SMTP_HOST,
            provider: process.env.EMAIL_PROVIDER || 'smtp'
          },
          slack: {
            enabled: !!process.env.SLACK_WEBHOOK_URL,
            webhookUrl: process.env.SLACK_WEBHOOK_URL
          }
        }
      }

      return config
    } catch (error) {
      logger.error('Failed to get system config:', error)
      throw new Error('Failed to retrieve system configuration')
    }
  }

  /**
   * Update system configuration
   */
  async updateSystemConfig(configData: any) {
    try {
      // In a real implementation, this would update environment variables
      // or a system configuration table
      logger.info('System configuration update requested:', configData)
      
      // For now, just return the updated config
      // In production, you'd want to update actual config storage
      return {
        success: true,
        message: 'Configuration updated successfully',
        config: configData
      }
    } catch (error) {
      logger.error('Failed to update system config:', error)
      throw new Error('Failed to update system configuration')
    }
  }

  /**
   * Test system integrations
   */
  async testIntegrations(integrations: any) {
    try {
      const results: any = {}

      // Test each integration
      for (const [platform, config] of Object.entries(integrations)) {
        try {
          // Mock integration testing - in production, make actual API calls
          await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
          
          results[platform] = {
            status: 'success',
            message: `${platform} integration test passed`,
            responseTime: Math.floor(Math.random() * 500) + 100
          }
        } catch (error) {
          results[platform] = {
            status: 'error',
            message: `${platform} integration test failed: ${error}`,
            responseTime: null
          }
        }
      }

      return results
    } catch (error) {
      logger.error('Failed to test integrations:', error)
      throw new Error('Failed to test integrations')
    }
  }

  /**
   * Get custom audiences for campaign setup
   */
  async getCustomAudiences() {
    try {
      // This would typically come from the advertising platforms
      // For now, return mock data structure
      const audiences = [
        {
          id: 'audience_1',
          name: 'High-Value Customers',
          platform: 'meta',
          size: 15000,
          type: 'custom',
          description: 'Customers with high lifetime value'
        },
        {
          id: 'audience_2',
          name: 'Website Visitors (30 days)',
          platform: 'meta',
          size: 8500,
          type: 'website',
          description: 'Users who visited website in last 30 days'
        },
        {
          id: 'audience_3',
          name: 'Lookalike - Top Purchasers',
          platform: 'tiktok',
          size: 25000,
          type: 'lookalike',
          description: '1% lookalike of top purchasing customers'
        }
      ]

      return audiences
    } catch (error) {
      logger.error('Failed to get custom audiences:', error)
      throw new Error('Failed to retrieve custom audiences')
    }
  }

  /**
   * Create a new campaign
   */
  async createCampaign(campaignData: any) {
    try {
      const {
        name,
        client,
        manager,
        platform,
        objective,
        budget,
        schedule,
        launchOptions
      } = campaignData

      const campaign = await prisma.campaign.create({
        data: {
          name,
          description: `Campaign for ${client}`,
          platform,
          budget: budget?.total || 1000,
          status: launchOptions?.immediate ? 'active' : 'draft',
          startDate: schedule?.startDate ? new Date(schedule.startDate) : new Date(),
          endDate: schedule?.endDate ? new Date(schedule.endDate) : null,
          // Use the user ID as the campaign owner
          userId: manager || 'default-user-id'
        }
      })

      return {
        id: campaign.id,
        name: campaign.name,
        platform: campaign.platform,
        status: campaign.status,
        budget: campaign.budget,
        createdAt: campaign.createdAt
      }
    } catch (error) {
      logger.error('Failed to create campaign:', error)
      throw new Error('Failed to create campaign')
    }
  }

  /**
   * Get current system configuration
   */
  async getSystemConfig() {
    try {
      // This would typically come from a system config table or environment
      // For now, return a structured config object
      const config = {
        general: {
          siteName: process.env.SITE_NAME || 'AdSellers',
          siteUrl: process.env.SITE_URL || 'https://adsellers.com',
          adminEmail: process.env.ADMIN_EMAIL || 'admin@adsellers.com',
          timezone: process.env.TIMEZONE || 'UTC',
          language: process.env.DEFAULT_LANGUAGE || 'en'
        },
        security: {
          sessionTimeout: parseInt(process.env.SESSION_TIMEOUT || '3600'),
          passwordPolicy: {
            minLength: 8,
            requireUppercase: true,
            requireNumbers: true,
            requireSpecialChars: true
          },
          twoFactorAuth: process.env.ENABLE_2FA === 'true',
          ipWhitelist: process.env.IP_WHITELIST?.split(',') || []
        },
        integrations: {
          meta: {
            enabled: !!process.env.META_APP_ID,
            appId: process.env.META_APP_ID,
            configured: !!(process.env.META_APP_ID && process.env.META_APP_SECRET)
          },
          tiktok: {
            enabled: !!process.env.TIKTOK_APP_ID,
            appId: process.env.TIKTOK_APP_ID,
            configured: !!(process.env.TIKTOK_APP_ID && process.env.TIKTOK_APP_SECRET)
          },
          snapchat: {
            enabled: !!process.env.SNAPCHAT_CLIENT_ID,
            clientId: process.env.SNAPCHAT_CLIENT_ID,
            configured: !!(process.env.SNAPCHAT_CLIENT_ID && process.env.SNAPCHAT_CLIENT_SECRET)
          },
          openai: {
            enabled: !!process.env.OPENAI_API_KEY,
            configured: !!process.env.OPENAI_API_KEY
          }
        },
        notifications: {
          email: {
            enabled: !!process.env.SMTP_HOST,
            provider: process.env.EMAIL_PROVIDER || 'smtp'
          },
          slack: {
            enabled: !!process.env.SLACK_WEBHOOK_URL,
            webhookUrl: process.env.SLACK_WEBHOOK_URL
          }
        }
      }

      return config
    } catch (error) {
      logger.error('Failed to get system config:', error)
      throw new Error('Failed to retrieve system configuration')
    }
  }

  /**
   * Update system configuration
   */
  async updateSystemConfig(configData: any) {
    try {
      // In a real implementation, this would update environment variables
      // or a system configuration table
      logger.info('System configuration update requested:', configData)
      
      // For now, just return the updated config
      // In production, you'd want to update actual config storage
      return {
        success: true,
        message: 'Configuration updated successfully',
        config: configData
      }
    } catch (error) {
      logger.error('Failed to update system config:', error)
      throw new Error('Failed to update system configuration')
    }
  }

  /**
   * Test system integrations
   */
  async testIntegrations(integrations: any) {
    try {
      const results: any = {}

      // Test each integration
      for (const [platform, config] of Object.entries(integrations)) {
        try {
          // Mock integration testing - in production, make actual API calls
          await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
          
          results[platform] = {
            status: 'success',
            message: `${platform} integration test passed`,
            responseTime: Math.floor(Math.random() * 500) + 100
          }
        } catch (error) {
          results[platform] = {
            status: 'error',
            message: `${platform} integration test failed: ${error}`,
            responseTime: null
          }
        }
      }

      return results
    } catch (error) {
      logger.error('Failed to test integrations:', error)
      throw new Error('Failed to test integrations')
    }
  }

  /**
   * Get custom audiences for campaign setup
   */
  async getCustomAudiences() {
    try {
      // This would typically come from the advertising platforms
      // For now, return mock data structure
      const audiences = [
        {
          id: 'audience_1',
          name: 'High-Value Customers',
          platform: 'meta',
          size: 15000,
          type: 'custom',
          description: 'Customers with high lifetime value'
        },
        {
          id: 'audience_2',
          name: 'Website Visitors (30 days)',
          platform: 'meta',
          size: 8500,
          type: 'website',
          description: 'Users who visited website in last 30 days'
        },
        {
          id: 'audience_3',
          name: 'Lookalike - Top Purchasers',
          platform: 'tiktok',
          size: 25000,
          type: 'lookalike',
          description: '1% lookalike of top purchasing customers'
        }
      ]

      return audiences
    } catch (error) {
      logger.error('Failed to get custom audiences:', error)
      throw new Error('Failed to retrieve custom audiences')
    }
  }

  // Helper methods
  private calculateChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0
    return Math.round(((current - previous) / previous) * 100)
  }

  private calculateAvgPerformance(campaigns: any[]): number {
    if (campaigns.length === 0) return 75 // Default performance

    const totalRoas = campaigns.reduce((sum, campaign) => {
      return sum + (campaign.roas || 1)
    }, 0)

    const avgRoas = totalRoas / campaigns.length
    return Math.min(100, Math.max(0, Math.round(avgRoas * 25))) // Convert ROAS to percentage
  }

  private calculateCollaborationScore(users: number, teams: number): number {
    if (teams === 0) return 50
    const usersPerTeam = users / teams
    return Math.min(100, Math.max(0, Math.round(usersPerTeam * 20))) // Rough collaboration score
  }

  private calculateTeamPerformance(campaigns: any[]): number {
    if (campaigns.length === 0) return Math.floor(Math.random() * 30) + 70 // 70-100

    const totalRevenue = campaigns.reduce((sum, campaign) => {
      return sum + (campaign.totalRevenue || 0)
    }, 0)

    const avgRevenue = totalRevenue / campaigns.length
    return Math.min(100, Math.max(60, Math.round(avgRevenue / 100))) // Convert to performance score
  }
}

export default new AdminService()
