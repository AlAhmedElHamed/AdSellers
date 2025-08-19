import { PrismaClient, Campaign } from '@prisma/client';
import { AppError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

interface CampaignCreateInput {
  name: string;
  description?: string;
  platform: string;
  budget?: number;
  startDate?: Date;
  endDate?: Date;
  status?: string;
  settings?: string;
  userId: string;
  teamId?: string;
}

interface CampaignUpdateInput {
  name?: string;
  description?: string;
  platform?: string;
  budget?: number;
  startDate?: Date;
  endDate?: Date;
  status?: string;
  settings?: string;
  teamId?: string;
}

interface CampaignFilters {
  userId?: string;
  teamId?: string;
  platform?: string;
  status?: string;
  startDate?: Date;
  endDate?: Date;
}

interface CampaignPerformanceMetrics {
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  ctr: number;
  cpc: number;
  conversionRate: number;
  costPerConversion: number;
  roas: number;
}

export class CampaignService {
  /**
   * Get all campaigns with optional filtering
   */
  async getAllCampaigns(filters: CampaignFilters, page = 1, limit = 10): Promise<{ campaigns: Campaign[]; total: number; page: number; limit: number }> {
    const skip = (page - 1) * limit;
    
    const where: any = {};
    
    if (filters.userId) where.userId = filters.userId;
    if (filters.teamId) where.teamId = filters.teamId;
    if (filters.platform) where.platform = filters.platform;
    if (filters.status) where.status = filters.status;
    
    if (filters.startDate || filters.endDate) {
      where.startDate = {};
      if (filters.startDate) where.startDate.gte = filters.startDate;
      if (filters.endDate) where.endDate = { lte: filters.endDate };
    }
    
    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true
            }
          },
          team: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          }
        }
      }),
      prisma.campaign.count({ where })
    ]);
    
    return {
      campaigns,
      total,
      page,
      limit
    };
  }
  
  /**
   * Get campaign by ID
   */
  async getCampaignById(id: string, userId: string): Promise<Campaign> {
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        team: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        assets: true,
        adSets: {
          include: {
            creatives: true
          }
        }
      }
    });
    
    if (!campaign) {
      throw new AppError('Campaign not found', 404);
    }
    
    // Check if user has access to this campaign
    if (campaign.userId !== userId && (!campaign.teamId || campaign.teamId !== campaign.team?.id)) {
      throw new AppError('You do not have permission to access this campaign', 403);
    }
    
    return campaign;
  }
  
  /**
   * Create a new campaign
   */
  async createCampaign(data: CampaignCreateInput): Promise<Campaign> {
    // Convert budget from number to Decimal if provided
    const campaignData: any = {
      ...data,
      budget: data.budget ? data.budget.toString() : undefined
    };
    
    return prisma.campaign.create({
      data: campaignData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        team: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });
  }
  
  /**
   * Update an existing campaign
   */
  async updateCampaign(id: string, userId: string, data: CampaignUpdateInput): Promise<Campaign> {
    // Check if campaign exists and user has permission
    const existingCampaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true
          }
        },
        team: {
          select: {
            id: true
          }
        }
      }
    });
    
    if (!existingCampaign) {
      throw new AppError('Campaign not found', 404);
    }
    
    // Check if user has permission to update this campaign
    if (existingCampaign.userId !== userId && (!existingCampaign.teamId || existingCampaign.teamId !== existingCampaign.team?.id)) {
      throw new AppError('You do not have permission to update this campaign', 403);
    }
    
    // Convert budget from number to Decimal if provided
    const updateData: any = {
      ...data,
      budget: data.budget ? data.budget.toString() : undefined
    };
    
    return prisma.campaign.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        team: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });
  }
  
  /**
   * Delete a campaign
   */
  async deleteCampaign(id: string, userId: string): Promise<{ success: boolean; message: string }> {
    // Check if campaign exists and user has permission
    const existingCampaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true
          }
        },
        team: {
          select: {
            id: true
          }
        }
      }
    });
    
    if (!existingCampaign) {
      throw new AppError('Campaign not found', 404);
    }
    
    // Check if user has permission to delete this campaign
    if (existingCampaign.userId !== userId && (!existingCampaign.teamId || existingCampaign.teamId !== existingCampaign.team?.id)) {
      throw new AppError('You do not have permission to delete this campaign', 403);
    }
    
    // Delete campaign
    await prisma.campaign.delete({
      where: { id }
    });
    
    return {
      success: true,
      message: 'Campaign deleted successfully'
    };
  }
  
  /**
   * Get campaign performance metrics
   */
  async getCampaignPerformance(id: string, userId: string, startDate?: Date, endDate?: Date): Promise<CampaignPerformanceMetrics> {
    // Check if campaign exists and user has permission
    const campaign = await this.getCampaignById(id, userId);
    
    // For now, we'll return mock performance data
    // In a real implementation, this would fetch data from Meta, TikTok, or Snapchat APIs
    // based on the campaign.platform value
    
    // Calculate date range for metrics
    const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default to last 30 days
    const end = endDate || new Date();
    
    // Mock performance metrics based on campaign platform
    let impressions = Math.floor(Math.random() * 100000) + 10000;
    let clicks = Math.floor(impressions * (Math.random() * 0.05 + 0.01)); // 1-6% CTR
    let conversions = Math.floor(clicks * (Math.random() * 0.1 + 0.05)); // 5-15% conversion rate
    let spend = parseFloat(campaign.budget?.toString() || '0') * 0.8; // 80% of budget spent
    
    // Adjust metrics based on platform
    if (campaign.platform === 'meta') {
      impressions *= 1.2; // Meta tends to have higher impressions
    } else if (campaign.platform === 'tiktok') {
      clicks *= 1.3; // TikTok tends to have higher CTR
    } else if (campaign.platform === 'snapchat') {
      conversions *= 1.1; // Snapchat might have better conversion rates
    }
    
    // Calculate derived metrics
    const ctr = clicks / impressions;
    const cpc = spend / clicks;
    const conversionRate = conversions / clicks;
    const costPerConversion = spend / conversions;
    const revenue = conversions * (Math.random() * 50 + 30); // Average order value between $30-$80
    const roas = revenue / spend;
    
    return {
      impressions,
      clicks,
      conversions,
      spend,
      ctr,
      cpc,
      conversionRate,
      costPerConversion,
      roas
    };
  }

  /**
   * Get campaign metrics summary for dashboard
   */
  async getCampaignMetricsSummary(userId: string, timeframe: string, teamId?: string): Promise<any> {
    const dateRange = this.getDateRange(timeframe);
    
    const where: any = {
      userId,
      createdAt: {
        gte: dateRange.start,
        lte: dateRange.end
      }
    };
    
    if (teamId) where.teamId = teamId;
    
    const campaigns = await prisma.campaign.findMany({
      where,
      include: {
        _count: {
          select: {
            adSets: true
          }
        }
      }
    });
    
    // Calculate aggregated metrics
    const totalCampaigns = campaigns.length;
    const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
    const totalSpend = campaigns.reduce((sum, c) => sum + parseFloat(c.totalSpend?.toString() || '0'), 0);
    const totalRevenue = campaigns.reduce((sum, c) => sum + parseFloat(c.totalRevenue?.toString() || '0'), 0);
    const totalImpressions = campaigns.reduce((sum, c) => sum + (c.impressions || 0), 0);
    const totalClicks = campaigns.reduce((sum, c) => sum + (c.clicks || 0), 0);
    const totalConversions = campaigns.reduce((sum, c) => sum + (c.conversions || 0), 0);
    
    return {
      totalCampaigns,
      activeCampaigns,
      totalSpend,
      totalRevenue,
      totalImpressions,
      totalClicks,
      totalConversions,
      averageCTR: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
      averageROAS: totalSpend > 0 ? totalRevenue / totalSpend : 0,
      averageCPA: totalConversions > 0 ? totalSpend / totalConversions : 0
    };
  }
  
  /**
   * Get campaign performance trends
   */
  async getCampaignTrends(userId: string, timeframe: string, metric: string, teamId?: string): Promise<any> {
    const dateRange = this.getDateRange(timeframe);
    const days = Math.ceil((dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24));
    
    const where: any = {
      userId,
      createdAt: {
        gte: dateRange.start,
        lte: dateRange.end
      }
    };
    
    if (teamId) where.teamId = teamId;
    
    const campaigns = await prisma.campaign.findMany({ where });
    
    // Generate trend data (in real implementation, this would come from platform APIs)
    const trendData = [];
    for (let i = 0; i < days; i++) {
      const date = new Date(dateRange.start.getTime() + i * 24 * 60 * 60 * 1000);
      let value = 0;
      
      switch (metric) {
        case 'impressions':
          value = Math.floor(Math.random() * 10000) + 5000;
          break;
        case 'clicks':
          value = Math.floor(Math.random() * 500) + 100;
          break;
        case 'conversions':
          value = Math.floor(Math.random() * 50) + 10;
          break;
        case 'spend':
          value = Math.floor(Math.random() * 1000) + 200;
          break;
        default:
          value = Math.floor(Math.random() * 1000);
      }
      
      trendData.push({
        date: date.toISOString().split('T')[0],
        value
      });
    }
    
    return trendData;
  }
  
  /**
   * Get budget utilization data
   */
  async getBudgetUtilization(userId: string, timeframe: string, teamId?: string): Promise<any> {
    const dateRange = this.getDateRange(timeframe);
    
    const where: any = {
      userId,
      createdAt: {
        gte: dateRange.start,
        lte: dateRange.end
      }
    };
    
    if (teamId) where.teamId = teamId;
    
    const campaigns = await prisma.campaign.findMany({ where });
    
    const totalBudget = campaigns.reduce((sum, c) => sum + parseFloat(c.budget?.toString() || '0'), 0);
    const totalSpent = campaigns.reduce((sum, c) => sum + parseFloat(c.totalSpend?.toString() || '0'), 0);
    const utilizationRate = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    
    // Calculate daily spend rate
    const days = Math.ceil((dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24));
    const dailySpendRate = days > 0 ? totalSpent / days : 0;
    
    return {
      totalBudget,
      totalSpent,
      remainingBudget: totalBudget - totalSpent,
      utilizationRate,
      dailySpendRate,
      projectedSpend: dailySpendRate * 30, // 30-day projection
      campaigns: campaigns.map(c => ({
        id: c.id,
        name: c.name,
        budget: parseFloat(c.budget?.toString() || '0'),
        spent: parseFloat(c.totalSpend?.toString() || '0'),
        utilization: parseFloat(c.budget?.toString() || '0') > 0 ? 
          (parseFloat(c.totalSpend?.toString() || '0') / parseFloat(c.budget?.toString() || '0')) * 100 : 0
      }))
    };
  }
  
  /**
   * Get top performing campaigns
   */
  async getTopPerformingCampaigns(userId: string, limit: number, metric: string, timeframe: string, teamId?: string): Promise<any> {
    const dateRange = this.getDateRange(timeframe);
    
    const where: any = {
      userId,
      createdAt: {
        gte: dateRange.start,
        lte: dateRange.end
      }
    };
    
    if (teamId) where.teamId = teamId;
    
    const campaigns = await prisma.campaign.findMany({
      where,
      take: limit * 2, // Get more to sort and filter
      include: {
        user: {
          select: {
            name: true,
            avatar: true
          }
        }
      }
    });
    
    // Sort campaigns by the specified metric
    const sortedCampaigns = campaigns.sort((a, b) => {
      let aValue = 0, bValue = 0;
      
      switch (metric) {
        case 'roas':
          aValue = a.roas || 0;
          bValue = b.roas || 0;
          break;
        case 'impressions':
          aValue = a.impressions || 0;
          bValue = b.impressions || 0;
          break;
        case 'clicks':
          aValue = a.clicks || 0;
          bValue = b.clicks || 0;
          break;
        case 'conversions':
          aValue = a.conversions || 0;
          bValue = b.conversions || 0;
          break;
        case 'ctr':
          aValue = a.ctr || 0;
          bValue = b.ctr || 0;
          break;
        default:
          aValue = parseFloat(a.totalRevenue?.toString() || '0');
          bValue = parseFloat(b.totalRevenue?.toString() || '0');
      }
      
      return bValue - aValue; // Descending order
    }).slice(0, limit);
    
    return sortedCampaigns.map(campaign => ({
      id: campaign.id,
      name: campaign.name,
      platform: campaign.platform,
      status: campaign.status,
      impressions: campaign.impressions || 0,
      clicks: campaign.clicks || 0,
      conversions: campaign.conversions || 0,
      spend: parseFloat(campaign.totalSpend?.toString() || '0'),
      revenue: parseFloat(campaign.totalRevenue?.toString() || '0'),
      roas: campaign.roas || 0,
      ctr: campaign.ctr || 0,
      user: campaign.user
    }));
  }
  
  /**
   * Get campaign insights and recommendations
   */
  async getCampaignInsights(userId: string, campaignId?: string, teamId?: string): Promise<any> {
    const where: any = { userId };
    if (campaignId) where.id = campaignId;
    if (teamId) where.teamId = teamId;
    
    const campaigns = await prisma.campaign.findMany({ where });
    
    // Generate insights based on campaign performance
    const insights = [];
    const recommendations = [];
    
    for (const campaign of campaigns) {
      const roas = campaign.roas || 0;
      const ctr = campaign.ctr || 0;
      const spend = parseFloat(campaign.totalSpend?.toString() || '0');
      
      // Performance insights
      if (roas < 2) {
        insights.push({
          type: 'warning',
          title: 'Low ROAS Alert',
          description: `Campaign "${campaign.name}" has a ROAS of ${roas.toFixed(2)}, which is below the recommended 2.0 threshold.`,
          campaignId: campaign.id,
          metric: 'roas',
          value: roas
        });
        
        recommendations.push({
          type: 'optimization',
          title: 'Optimize Targeting',
          description: `Consider refining audience targeting for "${campaign.name}" to improve ROAS.`,
          campaignId: campaign.id,
          priority: 'high',
          estimatedImpact: 'Potential 15-25% ROAS improvement'
        });
      }
      
      if (ctr < 0.01) {
        insights.push({
          type: 'warning',
          title: 'Low CTR Alert',
          description: `Campaign "${campaign.name}" has a CTR of ${(ctr * 100).toFixed(2)}%, which is below industry average.`,
          campaignId: campaign.id,
          metric: 'ctr',
          value: ctr
        });
        
        recommendations.push({
          type: 'creative',
          title: 'Refresh Creative Assets',
          description: `Update ad creatives for "${campaign.name}" to improve engagement and CTR.`,
          campaignId: campaign.id,
          priority: 'medium',
          estimatedImpact: 'Potential 10-20% CTR improvement'
        });
      }
      
      if (spend > 1000 && roas > 3) {
        insights.push({
          type: 'success',
          title: 'High Performing Campaign',
          description: `Campaign "${campaign.name}" is performing exceptionally well with a ROAS of ${roas.toFixed(2)}.`,
          campaignId: campaign.id,
          metric: 'roas',
          value: roas
        });
        
        recommendations.push({
          type: 'scaling',
          title: 'Scale Budget',
          description: `Consider increasing budget for "${campaign.name}" to maximize returns.`,
          campaignId: campaign.id,
          priority: 'high',
          estimatedImpact: 'Potential 20-40% revenue increase'
        });
      }
    }
    
    return {
      insights,
      recommendations,
      summary: {
        totalCampaigns: campaigns.length,
        highPerformingCampaigns: campaigns.filter(c => (c.roas || 0) > 3).length,
        underperformingCampaigns: campaigns.filter(c => (c.roas || 0) < 2).length,
        averageROAS: campaigns.length > 0 ? 
          campaigns.reduce((sum, c) => sum + (c.roas || 0), 0) / campaigns.length : 0
      }
    };
  }
  
  /**
   * Deploy campaign to advertising platform
   */
  async deployToPlatform(campaignId: string, platform: string): Promise<{ success: boolean; platformCampaignId?: string; message: string }> {
    try {
      // Get campaign data
      const campaign = await prisma.campaign.findUnique({
        where: { id: campaignId },
        include: {
          adSets: {
            include: {
              creatives: true
            }
          },
          assets: true
        }
      });

      if (!campaign) {
        throw new AppError('Campaign not found', 404);
      }

      // Simulate platform deployment based on platform type
      let platformCampaignId: string;
      let deploymentResult: any;

      switch (platform.toLowerCase()) {
        case 'google':
        case 'google-ads':
          // Simulate Google Ads deployment
          platformCampaignId = `gads_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          deploymentResult = await this.deployToGoogleAds(campaign);
          break;
        
        case 'facebook':
        case 'meta':
        case 'meta-ads':
          // Simulate Meta Ads deployment
          platformCampaignId = `meta_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          deploymentResult = await this.deployToMetaAds(campaign);
          break;
        
        case 'linkedin':
        case 'linkedin-ads':
          // Simulate LinkedIn Ads deployment
          platformCampaignId = `li_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          deploymentResult = await this.deployToLinkedInAds(campaign);
          break;
        
        case 'twitter':
        case 'x-ads':
          // Simulate Twitter/X Ads deployment
          platformCampaignId = `x_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          deploymentResult = await this.deployToTwitterAds(campaign);
          break;
        
        default:
          throw new AppError(`Unsupported platform: ${platform}`, 400);
      }

      // Update campaign with platform campaign ID
      await prisma.campaign.update({
        where: { id: campaignId },
        data: {
          status: 'active',
          settings: JSON.stringify({
            ...JSON.parse(campaign.settings || '{}'),
            platformCampaignId,
            deployedAt: new Date().toISOString(),
            platform: platform
          })
        }
      });

      return {
        success: true,
        platformCampaignId,
        message: `Campaign successfully deployed to ${platform}`
      };
    } catch (error) {
      console.error('Campaign deployment error:', error);
      return {
        success: false,
        message: error instanceof AppError ? error.message : 'Failed to deploy campaign to platform'
      };
    }
  }

  /**
   * Deploy to Google Ads platform
   */
  private async deployToGoogleAds(campaign: any): Promise<any> {
    // Simulate Google Ads API call
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
    
    return {
      campaignId: `gads_${Date.now()}`,
      status: 'ENABLED',
      servingStatus: 'SERVING'
    };
  }

  /**
   * Deploy to Meta Ads platform
   */
  private async deployToMetaAds(campaign: any): Promise<any> {
    // Simulate Meta Ads API call
    await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 2500));
    
    return {
      campaignId: `meta_${Date.now()}`,
      status: 'ACTIVE',
      effective_status: 'ACTIVE'
    };
  }

  /**
   * Deploy to LinkedIn Ads platform
   */
  private async deployToLinkedInAds(campaign: any): Promise<any> {
    // Simulate LinkedIn Ads API call
    await new Promise(resolve => setTimeout(resolve, 2500 + Math.random() * 3500));
    
    return {
      campaignId: `li_${Date.now()}`,
      status: 'ACTIVE',
      runSchedule: 'CONTINUOUS'
    };
  }

  /**
   * Deploy to Twitter/X Ads platform
   */
  private async deployToTwitterAds(campaign: any): Promise<any> {
    // Simulate Twitter/X Ads API call
    await new Promise(resolve => setTimeout(resolve, 1800 + Math.random() * 2800));
    
    return {
      campaignId: `x_${Date.now()}`,
      entity_status: 'ACTIVE',
      serving_status: 'RUNNING'
    };
  }

  /**
   * Helper method to get date range based on timeframe
   */
  private getDateRange(timeframe: string): { start: Date; end: Date } {
    const end = new Date();
    let start = new Date();
    
    switch (timeframe) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        break;
      case 'yesterday':
        start.setDate(start.getDate() - 1);
        start.setHours(0, 0, 0, 0);
        end.setDate(end.getDate() - 1);
        end.setHours(23, 59, 59, 999);
        break;
      case 'week':
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start.setDate(start.getDate() - 30);
        break;
      case 'quarter':
        start.setDate(start.getDate() - 90);
        break;
      default:
        start.setDate(start.getDate() - 7);
    }
    
    return { start, end };
  }
}

export default new CampaignService();
