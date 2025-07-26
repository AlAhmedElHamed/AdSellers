import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Define the attributes interface
export interface AudienceInsightAttributes {
  id: string;
  userId: string;
  websiteAnalysisId: string;
  campaignRecommendationId?: string;
  audienceName: string;
  audienceType: 'primary' | 'secondary' | 'expansion' | 'lookalike' | 'custom';
  platform: string;
  targetingCriteria: any;
  audienceSize: any;
  performance: any;
  insights: any;
  segmentation: any;
  optimization: any;
  competitiveAnalysis: any;
  confidence: number;
  status: 'draft' | 'active' | 'testing' | 'optimized' | 'archived';
  lastAnalyzedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Define creation attributes
export interface AudienceInsightCreationAttributes
  extends Omit<AudienceInsightAttributes, 'id' | 'createdAt' | 'updatedAt'> {
  campaignRecommendationId?: string;
  lastAnalyzedAt?: Date;
  expiresAt?: Date;
}

// Define the model class
export class AudienceInsight {
  // Static methods for database operations
  public static async create(data: AudienceInsightCreationAttributes): Promise<AudienceInsight> {
    const result = await prisma.audienceInsight.create({
      data: {
        ...data,
        id: data.id || crypto.randomUUID()
      }
    });
    return result as AudienceInsight;
  }

  public static async findById(id: string): Promise<AudienceInsight | null> {
    const result = await prisma.audienceInsight.findUnique({
      where: { id }
    });
    return result as AudienceInsight | null;
  }

  public static async findByUserId(
    userId: string,
    options?: {
      audienceType?: string;
      platform?: string;
      status?: string;
      includeExpired?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<AudienceInsight[]> {
    const where: any = { userId };
    
    if (options?.audienceType) {
      where.audienceType = options.audienceType;
    }
    
    if (options?.platform) {
      where.platform = options.platform;
    }
    
    if (options?.status) {
      where.status = options.status;
    }
    
    if (!options?.includeExpired) {
      where.OR = [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } }
      ];
    }

    const results = await prisma.audienceInsight.findMany({
      where,
      orderBy: [
        { confidence: 'desc' },
        { createdAt: 'desc' }
      ],
      take: options?.limit || 50,
      skip: options?.offset || 0
    });
    
    return results as AudienceInsight[];
  }

  public static async findByWebsiteAnalysis(
    websiteAnalysisId: string,
    includeExpired: boolean = false
  ): Promise<AudienceInsight[]> {
    const where: any = { websiteAnalysisId };
    
    if (!includeExpired) {
      where.OR = [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } }
      ];
    }

    const results = await prisma.audienceInsight.findMany({
      where,
      orderBy: [
        { audienceType: 'asc' },
        { confidence: 'desc' }
      ]
    });
    
    return results as AudienceInsight[];
  }

  public static async findHighValueAudiences(
    userId: string,
    minROAS: number = 3.0,
    minConfidence: number = 80
  ): Promise<AudienceInsight[]> {
    const audiences = await prisma.audienceInsight.findMany({
      where: {
        userId,
        status: 'active',
        confidence: {
          gte: minConfidence
        }
      }
    });

    // Filter by ROAS in application logic since it's in JSON field
    return audiences.filter(audience => 
      (audience.performance as any)?.expectedROAS >= minROAS
    ) as AudienceInsight[];
  }

  public static async getAudienceAnalytics(userId: string): Promise<{
    totalAudiences: number;
    activeAudiences: number;
    averageSize: number;
    averageConfidence: number;
    platformDistribution: { platform: string; count: number; percentage: number }[];
    typeDistribution: { type: string; count: number; percentage: number }[];
    performanceMetrics: {
      averageCTR: number;
      averageCPC: number;
      averageConversionRate: number;
      averageROAS: number;
    };
  }> {
    const audiences = await prisma.audienceInsight.findMany({
      where: { userId },
      select: {
        platform: true,
        audienceType: true,
        audienceSize: true,
        confidence: true,
        performance: true,
        status: true
      }
    });

    const analytics = {
      totalAudiences: audiences.length,
      activeAudiences: audiences.filter(a => a.status === 'active').length,
      averageSize: 0,
      averageConfidence: 0,
      platformDistribution: [] as { platform: string; count: number; percentage: number }[],
      typeDistribution: [] as { type: string; count: number; percentage: number }[],
      performanceMetrics: {
        averageCTR: 0,
        averageCPC: 0,
        averageConversionRate: 0,
        averageROAS: 0
      }
    };

    if (audiences.length > 0) {
      // Calculate averages
      analytics.averageSize = audiences.reduce((sum, a) => sum + ((a.audienceSize as any)?.estimated || 0), 0) / audiences.length;
      analytics.averageConfidence = audiences.reduce((sum, a) => sum + a.confidence, 0) / audiences.length;
      
      analytics.performanceMetrics.averageCTR = audiences.reduce((sum, a) => sum + ((a.performance as any)?.expectedCTR || 0), 0) / audiences.length;
      analytics.performanceMetrics.averageCPC = audiences.reduce((sum, a) => sum + ((a.performance as any)?.expectedCPC || 0), 0) / audiences.length;
      analytics.performanceMetrics.averageConversionRate = audiences.reduce((sum, a) => sum + ((a.performance as any)?.expectedConversionRate || 0), 0) / audiences.length;
      analytics.performanceMetrics.averageROAS = audiences.reduce((sum, a) => sum + ((a.performance as any)?.expectedROAS || 0), 0) / audiences.length;

      // Calculate platform distribution
      const platformCounts: { [key: string]: number } = {};
      audiences.forEach(a => {
        platformCounts[a.platform] = (platformCounts[a.platform] || 0) + 1;
      });

      analytics.platformDistribution = Object.entries(platformCounts).map(([platform, count]) => ({
        platform,
        count,
        percentage: (count / audiences.length) * 100
      }));

      // Calculate type distribution
      const typeCounts: { [key: string]: number } = {};
      audiences.forEach(a => {
        typeCounts[a.audienceType] = (typeCounts[a.audienceType] || 0) + 1;
      });

      analytics.typeDistribution = Object.entries(typeCounts).map(([type, count]) => ({
        type,
        count,
        percentage: (count / audiences.length) * 100
      }));
    }

    return analytics;
  }

  public static async findOptimizationOpportunities(userId: string): Promise<AudienceInsight[]> {
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    
    const results = await prisma.audienceInsight.findMany({
      where: {
        userId,
        status: 'active',
        OR: [
          { lastAnalyzedAt: null },
          { lastAnalyzedAt: { lt: fourteenDaysAgo } }
        ]
      },
      orderBy: {
        lastAnalyzedAt: 'asc'
      }
    });
    
    return results as AudienceInsight[];
  }

  public static async findSimilarAudiences(
    audienceId: string,
    similarity: number = 0.7
  ): Promise<AudienceInsight[]> {
    const baseAudience = await prisma.audienceInsight.findUnique({
      where: { id: audienceId }
    });
    
    if (!baseAudience) return [];

    const allAudiences = await prisma.audienceInsight.findMany({
      where: {
        userId: baseAudience.userId,
        id: { not: audienceId },
        status: 'active'
      }
    });

    // Simple similarity calculation based on interests and behaviors overlap
    const similarAudiences = allAudiences.filter(audience => {
      const baseInterests = new Set((baseAudience.targetingCriteria as any)?.psychographic?.interests || []);
      const audienceInterests = new Set((audience.targetingCriteria as any)?.psychographic?.interests || []);
      
      const intersection = new Set([...baseInterests].filter(x => audienceInterests.has(x)));
      const union = new Set([...baseInterests, ...audienceInterests]);
      
      const jaccardSimilarity = union.size > 0 ? intersection.size / union.size : 0;
      return jaccardSimilarity >= similarity;
    });

    return similarAudiences as AudienceInsight[];
  }

  public static async updateById(id: string, data: Partial<AudienceInsightAttributes>): Promise<AudienceInsight | null> {
    const result = await prisma.audienceInsight.update({
      where: { id },
      data
    });
    return result as AudienceInsight;
  }

  public static async deleteById(id: string): Promise<boolean> {
    try {
      await prisma.audienceInsight.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      return false;
    }
  }
}

export default AudienceInsight;