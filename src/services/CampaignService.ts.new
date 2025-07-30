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
}

export default new CampaignService();
