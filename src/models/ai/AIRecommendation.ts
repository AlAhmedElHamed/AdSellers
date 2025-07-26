import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface AIRecommendationAttributes {
  id: string;
  userId: string;
  adAccountConnectionId?: string;
  websiteAnalysisId?: string;
  type: 'campaign_optimization' | 'budget_allocation' | 'audience_targeting' | 'keyword_strategy' | 'creative_optimization' | 'bidding_strategy' | 'landing_page' | 'general';
  category: 'performance' | 'cost' | 'reach' | 'engagement' | 'conversion' | 'brand_awareness';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  reasoning: string;
  expectedImpact: {
    metric: string;
    currentValue: number;
    projectedValue: number;
    improvementPercentage: number;
    confidence: number;
  };
  implementation: {
    difficulty: 'easy' | 'medium' | 'hard';
    estimatedTime: string;
    steps: string[];
    requirements: string[];
    risks: string[];
  };
  data: {
    currentMetrics: any;
    targetMetrics: any;
    benchmarks: any;
    additionalData: any;
  };
  status: 'pending' | 'reviewing' | 'approved' | 'implemented' | 'rejected' | 'expired';
  implementationDate?: Date;
  implementationNotes?: string;
  results?: {
    actualImpact: any;
    measuredAt: Date;
    success: boolean;
    notes: string;
  };
  aiProvider: string;
  aiModel: string;
  confidence: number;
  tokensUsed: number;
  cost: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AIRecommendationCreationAttributes 
  extends Omit<AIRecommendationAttributes, 'id' | 'createdAt' | 'updatedAt'> {
  id?: string;
}

export class AIRecommendation {
  // Static methods for database operations
  public static async create(data: AIRecommendationCreationAttributes): Promise<AIRecommendation> {
    const result = await prisma.aiRecommendation.create({
      data: {
        ...data,
        id: data.id || crypto.randomUUID()
      }
    });
    return result as AIRecommendation;
  }

  public static async findById(id: string): Promise<AIRecommendation | null> {
    const result = await prisma.aiRecommendation.findUnique({
      where: { id }
    });
    return result as AIRecommendation | null;
  }

  public static async findByUserId(
    userId: string,
    options?: {
      type?: string;
      category?: string;
      priority?: string;
      status?: string;
      includeExpired?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<AIRecommendation[]> {
    const where: any = { userId };
    
    if (options?.type) {
      where.type = options.type;
    }
    
    if (options?.category) {
      where.category = options.category;
    }
    
    if (options?.priority) {
      where.priority = options.priority;
    }
    
    if (options?.status) {
      where.status = options.status;
    }
    
    if (!options?.includeExpired) {
      where.expiresAt = {
        gt: new Date()
      };
    }

    const results = await prisma.aiRecommendation.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { confidence: 'desc' },
        { createdAt: 'desc' }
      ],
      take: options?.limit || 50,
      skip: options?.offset || 0
    });
    
    return results as AIRecommendation[];
  }

  public static async findActiveRecommendations(userId: string): Promise<AIRecommendation[]> {
    const results = await prisma.aiRecommendation.findMany({
      where: {
        userId,
        status: {
          in: ['pending', 'reviewing', 'approved']
        },
        expiresAt: {
          gt: new Date()
        }
      },
      orderBy: [
        { priority: 'desc' },
        { confidence: 'desc' }
      ]
    });
    
    return results as AIRecommendation[];
  }

  public static async findByType(
    userId: string,
    type: string,
    includeExpired: boolean = false
  ): Promise<AIRecommendation[]> {
    const where: any = { userId, type };
    
    if (!includeExpired) {
      where.expiresAt = {
        gt: new Date()
      };
    }

    const results = await prisma.aiRecommendation.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ]
    });
    
    return results as AIRecommendation[];
  }

  public static async getRecommendationStats(userId: string): Promise<{
    total: number;
    pending: number;
    implemented: number;
    rejected: number;
    expired: number;
    averageConfidence: number;
    totalCost: number;
    totalTokensUsed: number;
    typeDistribution: { type: string; count: number }[];
    priorityDistribution: { priority: string; count: number }[];
  }> {
    const recommendations = await prisma.aiRecommendation.findMany({
      where: { userId },
      select: {
        status: true,
        type: true,
        priority: true,
        confidence: true,
        cost: true,
        tokensUsed: true,
        expiresAt: true
      }
    });

    const now = new Date();
    const stats = {
      total: recommendations.length,
      pending: 0,
      implemented: 0,
      rejected: 0,
      expired: 0,
      averageConfidence: 0,
      totalCost: 0,
      totalTokensUsed: 0,
      typeDistribution: [] as { type: string; count: number }[],
      priorityDistribution: [] as { priority: string; count: number }[]
    };

    if (recommendations.length > 0) {
      // Count by status
      recommendations.forEach(rec => {
        if (rec.expiresAt < now) {
          stats.expired++;
        } else {
          switch (rec.status) {
            case 'pending':
            case 'reviewing':
            case 'approved':
              stats.pending++;
              break;
            case 'implemented':
              stats.implemented++;
              break;
            case 'rejected':
              stats.rejected++;
              break;
          }
        }
      });

      // Calculate averages and totals
      stats.averageConfidence = recommendations.reduce((sum, r) => sum + r.confidence, 0) / recommendations.length;
      stats.totalCost = recommendations.reduce((sum, r) => sum + r.cost, 0);
      stats.totalTokensUsed = recommendations.reduce((sum, r) => sum + r.tokensUsed, 0);

      // Type distribution
      const typeCounts: { [key: string]: number } = {};
      recommendations.forEach(r => {
        typeCounts[r.type] = (typeCounts[r.type] || 0) + 1;
      });
      stats.typeDistribution = Object.entries(typeCounts).map(([type, count]) => ({ type, count }));

      // Priority distribution
      const priorityCounts: { [key: string]: number } = {};
      recommendations.forEach(r => {
        priorityCounts[r.priority] = (priorityCounts[r.priority] || 0) + 1;
      });
      stats.priorityDistribution = Object.entries(priorityCounts).map(([priority, count]) => ({ priority, count }));
    }

    return stats;
  }

  public static async updateById(id: string, data: Partial<AIRecommendationAttributes>): Promise<AIRecommendation | null> {
    const result = await prisma.aiRecommendation.update({
      where: { id },
      data
    });
    return result as AIRecommendation;
  }

  public static async markAsImplemented(
    id: string,
    notes?: string,
    results?: any
  ): Promise<AIRecommendation | null> {
    const updateData: any = {
      status: 'implemented',
      implementationDate: new Date()
    };

    if (notes) {
      updateData.implementationNotes = notes;
    }

    if (results) {
      updateData.results = {
        actualImpact: results,
        measuredAt: new Date(),
        success: true,
        notes: notes || ''
      };
    }

    const result = await prisma.aiRecommendation.update({
      where: { id },
      data: updateData
    });
    
    return result as AIRecommendation;
  }

  public static async updateResults(
    id: string,
    actualImpact: any,
    success: boolean,
    notes: string
  ): Promise<AIRecommendation | null> {
    const result = await prisma.aiRecommendation.update({
      where: { id },
      data: {
        results: {
          actualImpact,
          measuredAt: new Date(),
          success,
          notes
        }
      }
    });
    
    return result as AIRecommendation;
  }

  public static async deleteById(id: string): Promise<boolean> {
    try {
      await prisma.aiRecommendation.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  // Utility methods
  public static isExpired(recommendation: AIRecommendationAttributes): boolean {
    return new Date() > recommendation.expiresAt;
  }

  public static canBeImplemented(recommendation: AIRecommendationAttributes): boolean {
    return ['pending', 'reviewing', 'approved'].includes(recommendation.status) && 
           !this.isExpired(recommendation);
  }

  public static getROI(recommendation: AIRecommendationAttributes): number | null {
    if (!recommendation.results || !recommendation.expectedImpact) return null;
    
    const expected = recommendation.expectedImpact.projectedValue - recommendation.expectedImpact.currentValue;
    const actual = recommendation.results.actualImpact.value - recommendation.expectedImpact.currentValue;
    
    return expected > 0 ? (actual / expected) * 100 : null;
  }
}

export default AIRecommendation;