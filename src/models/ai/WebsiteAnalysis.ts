import { db as prisma } from '../../config/database';

export interface WebsiteAnalysisAttributes {
  id: string;
  url: string;
  status: string; // 'completed', 'failed', 'partial'
  websiteContent?: string; // JSON string of WebsiteContent object
  businessClassification?: string; // JSON string of BusinessClassification object
  brandVoice?: string; // JSON string of BrandVoiceAnalysis object
  competitorAnalysis?: string; // JSON string of CompetitorAnalysis object
  campaignRecommendations?: string; // JSON string of CampaignRecommendations object
  advancedContentAnalysis?: string; // JSON string of AdvancedContentAnalysis object
  industryBenchmark?: string; // JSON string of IndustryBenchmark object
  smartRecommendations?: string; // JSON string of SmartRecommendationResult object
  errors: string; // JSON array of errors
  processingTime: number; // Processing time in milliseconds
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WebsiteAnalysisCreationAttributes 
  extends Omit<WebsiteAnalysisAttributes, 'id' | 'createdAt' | 'updatedAt'> {
  id?: string;
}

export class WebsiteAnalysis {
  public id!: string;
  public url!: string;
  public status!: string;
  public websiteContent?: string;
  public businessClassification?: string;
  public brandVoice?: string;
  public competitorAnalysis?: string;
  public campaignRecommendations?: string;
  public advancedContentAnalysis?: string;
  public industryBenchmark?: string;
  public smartRecommendations?: string;
  public errors!: string;
  public processingTime!: number;
  public userId?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  constructor(data: WebsiteAnalysisAttributes) {
    Object.assign(this, data);
  }

  // Static methods
  public static async create(data: WebsiteAnalysisCreationAttributes): Promise<WebsiteAnalysis> {
    const result = await prisma.aiWebsiteAnalysis.create({
      data: {
        ...data,
        id: data.id || crypto.randomUUID(),
        errors: data.errors || '[]',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
    return new WebsiteAnalysis(result as WebsiteAnalysisAttributes);
  }

  public static async findById(id: string): Promise<WebsiteAnalysis | null> {
    const result = await prisma.aiWebsiteAnalysis.findUnique({
      where: { id }
    });
    return result ? new WebsiteAnalysis(result as WebsiteAnalysisAttributes) : null;
  }



  public static async findByUserId(
    userId: string,
    options?: {
      limit?: number;
      offset?: number;
      status?: string;
    }
  ): Promise<WebsiteAnalysis[]> {
    const where: any = { userId };
    
    if (options?.status) {
      where.status = options.status;
    }

    const results = await prisma.aiWebsiteAnalysis.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      take: options?.limit || 50,
      skip: options?.offset || 0
    });

    return results.map(result => new WebsiteAnalysis(result as WebsiteAnalysisAttributes));
  }

  public static async findByUrl(
    url: string,
    userId?: string
  ): Promise<WebsiteAnalysis[]> {
    const where: any = { url };
    
    if (userId) {
      where.userId = userId;
    }

    const results = await prisma.aiWebsiteAnalysis.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }]
    });

    return results.map(result => new WebsiteAnalysis(result as WebsiteAnalysisAttributes));
  }

  public static async findCompleted(
    userId?: string,
    options?: {
      limit?: number;
      offset?: number;
    }
  ): Promise<WebsiteAnalysis[]> {
    const where: any = { status: 'completed' };
    
    if (userId) {
      where.userId = userId;
    }

    const results = await prisma.aiWebsiteAnalysis.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      take: options?.limit || 50,
      skip: options?.offset || 0
    });

    return results.map(result => new WebsiteAnalysis(result as WebsiteAnalysisAttributes));
  }

  public static async getAnalysisStats(userId?: string): Promise<{
    total: number;
    completed: number;
    pending: number;
    failed: number;
    partial: number;
    averageProcessingTime: number;
  }> {
    const where: any = {};
    
    if (userId) {
      where.userId = userId;
    }

    const analyses = await prisma.aiWebsiteAnalysis.findMany({
      where,
      select: {
        status: true,
        processingTime: true
      }
    });

    const stats = {
      total: analyses.length,
      completed: 0,
      pending: 0,
      failed: 0,
      partial: 0,
      averageProcessingTime: 0
    };

    let totalProcessingTime = 0;

    analyses.forEach(analysis => {
      stats[analysis.status as keyof typeof stats]++;
      totalProcessingTime += analysis.processingTime;
    });

    stats.averageProcessingTime = analyses.length > 0 ? totalProcessingTime / analyses.length : 0;

    return stats;
  }

  public static async updateById(id: string, data: Partial<WebsiteAnalysisAttributes>): Promise<WebsiteAnalysis | null> {
    const result = await prisma.aiWebsiteAnalysis.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date()
      }
    });
    return new WebsiteAnalysis(result as WebsiteAnalysisAttributes);
  }

  public static async deleteById(id: string): Promise<boolean> {
    try {
      await prisma.aiWebsiteAnalysis.delete({
        where: { id }
      });
      return true;
    } catch {
      return false;
    }
  }





  // Instance methods
  public async update(data: Partial<WebsiteAnalysisAttributes>): Promise<void> {
    const updated = await WebsiteAnalysis.updateById(this.id, data);
    if (updated) {
      Object.assign(this, updated);
    }
  }

  public async markAsCompleted(
    websiteContent?: string,
    businessClassification?: string,
    brandVoice?: string,
    competitorAnalysis?: string,
    campaignRecommendations?: string,
    advancedContentAnalysis?: string,
    industryBenchmark?: string,
    smartRecommendations?: string,
    processingTime?: number
  ): Promise<void> {
    await this.update({
      status: 'completed',
      websiteContent,
      businessClassification,
      brandVoice,
      competitorAnalysis,
      campaignRecommendations,
      advancedContentAnalysis,
      industryBenchmark,
      smartRecommendations,
      processingTime: processingTime || this.processingTime,
      updatedAt: new Date()
    });
  }

  public async markAsFailed(errors: string[]): Promise<void> {
    await this.update({
      status: 'failed',
      errors: JSON.stringify(errors),
      updatedAt: new Date()
    });
  }

  public isCompleted(): boolean {
    return this.status === 'completed';
  }

  public isFailed(): boolean {
    return this.status === 'failed';
  }

  public isPending(): boolean {
    return this.status === 'pending';
  }

  public getProcessingTimeInSeconds(): number {
    return this.processingTime / 1000;
  }


}

export default WebsiteAnalysis;