import { db as prisma } from '../../config/database';

// Define the attributes interface
export interface CampaignRecommendationAttributes {
  id: string;
  userId: string;
  websiteAnalysisId: string;
  type: 'objective' | 'budget' | 'audience' | 'creative' | 'comprehensive';
  category: 'strategy' | 'optimization' | 'targeting' | 'content';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  reasoning: string;
  expectedImpact: number; // 0-100 scale
  implementationSteps: string[];
  data: any; // JSON data containing specific recommendation details
  status: 'pending' | 'accepted' | 'rejected' | 'implemented' | 'expired';
  confidence: number; // 0-100 scale
  feedback?: string;
  implementedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Define creation attributes (optional fields)
export interface CampaignRecommendationCreationAttributes
  extends Omit<CampaignRecommendationAttributes, 'id' | 'createdAt' | 'updatedAt'> {
  id?: string;
  feedback?: string;
  implementedAt?: Date;
  expiresAt?: Date;
}

// Define the model class
export class CampaignRecommendation {
  public id!: string;
  public userId!: string;
  public websiteAnalysisId!: string;
  public type!: 'objective' | 'budget' | 'audience' | 'creative' | 'comprehensive';
  public category!: 'strategy' | 'optimization' | 'targeting' | 'content';
  public priority!: 'low' | 'medium' | 'high' | 'critical';
  public title!: string;
  public description!: string;
  public reasoning!: string;
  public expectedImpact!: number;
  public implementationSteps!: string[];
  public data!: any;
  public status!: 'pending' | 'accepted' | 'rejected' | 'implemented' | 'expired';
  public confidence!: number;
  public feedback?: string;
  public implementedAt?: Date;
  public expiresAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  constructor(data: CampaignRecommendationAttributes) {
    Object.assign(this, data);
  }

  // Instance methods
  public async markAsAccepted(feedback?: string): Promise<void> {
    await CampaignRecommendation.updateById(this.id, {
      status: 'accepted',
      feedback,
      updatedAt: new Date()
    });
    this.status = 'accepted';
    this.feedback = feedback;
    this.updatedAt = new Date();
  }

  public async markAsImplemented(feedback?: string): Promise<void> {
    const now = new Date();
    await CampaignRecommendation.updateById(this.id, {
      status: 'implemented',
      implementedAt: now,
      feedback,
      updatedAt: now
    });
    this.status = 'implemented';
    this.implementedAt = now;
    this.feedback = feedback;
    this.updatedAt = now;
  }

  public async markAsRejected(feedback: string): Promise<void> {
    await CampaignRecommendation.updateById(this.id, {
      status: 'rejected',
      feedback,
      updatedAt: new Date()
    });
    this.status = 'rejected';
    this.feedback = feedback;
    this.updatedAt = new Date();
  }

  public isExpired(): boolean {
    if (!this.expiresAt) return false;
    return new Date() > this.expiresAt;
  }

  public getImplementationProgress(): {
    totalSteps: number;
    completedSteps: number;
    progressPercentage: number;
  } {
    const totalSteps = this.implementationSteps.length;
    const completedSteps = this.status === 'implemented' ? totalSteps : 0;
    const progressPercentage = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

    return {
      totalSteps,
      completedSteps,
      progressPercentage
    };
  }

  public getTimeToExpiry(): number | null {
    if (!this.expiresAt) return null;
    const now = new Date();
    const expiry = new Date(this.expiresAt);
    return Math.max(0, expiry.getTime() - now.getTime());
  }

  // Static methods
  public static async create(data: CampaignRecommendationCreationAttributes): Promise<CampaignRecommendation> {
    const result = await prisma.campaignRecommendation.create({
      data: {
        ...data,
        id: data.id || crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
    return new CampaignRecommendation(result as CampaignRecommendationAttributes);
  }

  public static async findById(id: string): Promise<CampaignRecommendation | null> {
    const result = await prisma.campaignRecommendation.findUnique({
      where: { id }
    });
    return result ? new CampaignRecommendation(result as CampaignRecommendationAttributes) : null;
  }

  public static async findByUserId(
    userId: string,
    options?: {
      type?: string;
      status?: string;
      limit?: number;
      offset?: number;
      includeExpired?: boolean;
    }
  ): Promise<CampaignRecommendation[]> {
    const where: any = { userId };
    
    if (options?.type) {
      where.type = options.type;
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

    const results = await prisma.campaignRecommendation.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      take: options?.limit || 50,
      skip: options?.offset || 0
    });

    return results.map(result => new CampaignRecommendation(result as CampaignRecommendationAttributes));
  }

  public static async findByWebsiteAnalysis(
    websiteAnalysisId: string,
    includeExpired: boolean = false
  ): Promise<CampaignRecommendation[]> {
    const where: any = { websiteAnalysisId };
    
    if (!includeExpired) {
      where.OR = [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } }
      ];
    }

    const results = await prisma.campaignRecommendation.findMany({
      where,
      orderBy: [
        { confidence: 'desc' },
        { createdAt: 'desc' }
      ]
    });

    return results.map(result => new CampaignRecommendation(result as CampaignRecommendationAttributes));
  }

  public static async getRecommendationStats(userId: string): Promise<{
    total: number;
    pending: number;
    accepted: number;
    implemented: number;
    rejected: number;
    expired: number;
    averageConfidence: number;
    averageImplementationTime: number;
  }> {
    const recommendations = await prisma.campaignRecommendation.findMany({
      where: { userId },
      select: {
        status: true,
        confidence: true,
        createdAt: true,
        implementedAt: true
      }
    });

    const stats = {
      total: recommendations.length,
      pending: 0,
      accepted: 0,
      implemented: 0,
      rejected: 0,
      expired: 0,
      averageConfidence: 0,
      averageImplementationTime: 0
    };

    let totalConfidence = 0;
    let implementationTimes: number[] = [];

    recommendations.forEach(rec => {
      stats[rec.status as keyof typeof stats]++;
      totalConfidence += rec.confidence;
      
      if (rec.status === 'implemented' && rec.implementedAt) {
        const implementationTime = rec.implementedAt.getTime() - rec.createdAt.getTime();
        implementationTimes.push(implementationTime);
      }
    });

    stats.averageConfidence = recommendations.length > 0 ? totalConfidence / recommendations.length : 0;
    stats.averageImplementationTime = implementationTimes.length > 0 
      ? implementationTimes.reduce((a, b) => a + b, 0) / implementationTimes.length 
      : 0;

    return stats;
  }

  public static async updateById(id: string, data: Partial<CampaignRecommendationAttributes>): Promise<CampaignRecommendation | null> {
    const result = await prisma.campaignRecommendation.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date()
      }
    });
    return new CampaignRecommendation(result as CampaignRecommendationAttributes);
  }

  public static async deleteById(id: string): Promise<boolean> {
    try {
      await prisma.campaignRecommendation.delete({
        where: { id }
      });
      return true;
    } catch {
      return false;
    }
  }

  public static async findExpired(): Promise<CampaignRecommendation[]> {
    const results = await prisma.campaignRecommendation.findMany({
      where: {
        expiresAt: {
          lt: new Date()
        },
        status: {
          notIn: ['implemented', 'rejected', 'expired']
        }
      }
    });

    return results.map(result => new CampaignRecommendation(result as CampaignRecommendationAttributes));
  }

  public static async markExpiredRecommendations(): Promise<number> {
    const result = await prisma.campaignRecommendation.updateMany({
      where: {
        expiresAt: {
          lt: new Date()
        },
        status: {
          notIn: ['implemented', 'rejected', 'expired']
        }
      },
      data: {
        status: 'expired',
        updatedAt: new Date()
      }
    });

    return result.count;
  }
}