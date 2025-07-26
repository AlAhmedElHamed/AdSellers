import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Define the attributes interface
export interface BudgetOptimizationAttributes {
  id: string;
  userId: string;
  websiteAnalysisId: string;
  campaignRecommendationId?: string;
  totalBudget: number;
  timeframe: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  currency: string;
  allocations: {
    platform: string;
    percentage: number;
    amount: number;
    reasoning: string;
    expectedROI: number;
    riskLevel: 'low' | 'medium' | 'high';
    priority: number;
  }[];
  optimizationStrategy: {
    approach: 'conservative' | 'balanced' | 'aggressive';
    focusAreas: string[];
    scalingPlan: {
      phase: string;
      duration: string;
      budgetIncrease: number;
      conditions: string[];
    }[];
    contingencyPlan: {
      trigger: string;
      action: string;
      budgetAdjustment: number;
    }[];
  };
  performanceTargets: {
    metric: string;
    target: number;
    threshold: number;
    timeframe: string;
  }[];
  riskAssessment: {
    overallRisk: 'low' | 'medium' | 'high';
    factors: {
      factor: string;
      risk: 'low' | 'medium' | 'high';
      impact: number;
      mitigation: string;
    }[];
    recommendations: string[];
  };
  seasonalAdjustments: {
    period: string;
    adjustment: number;
    reasoning: string;
  }[];
  competitiveAnalysis: {
    averageIndustryCPC: number;
    competitionLevel: 'low' | 'medium' | 'high';
    marketShare: number;
    recommendations: string[];
  };
  optimizationHistory: {
    date: Date;
    change: string;
    reason: string;
    impact: number;
  }[];
  confidence: number;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
  lastOptimizedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Define creation attributes (optional fields)
export interface BudgetOptimizationCreationAttributes
  extends Omit<BudgetOptimizationAttributes, 'id' | 'createdAt' | 'updatedAt'> {
  campaignRecommendationId?: string;
  lastOptimizedAt?: Date;
  expiresAt?: Date;
}

// Define the model class
export class BudgetOptimization implements BudgetOptimizationAttributes {
  public id!: string;
  public userId!: string;
  public websiteAnalysisId!: string;
  public campaignRecommendationId?: string;
  public totalBudget!: number;
  public timeframe!: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  public currency!: string;
  public allocations!: {
    platform: string;
    percentage: number;
    amount: number;
    reasoning: string;
    expectedROI: number;
    riskLevel: 'low' | 'medium' | 'high';
    priority: number;
  }[];
  public optimizationStrategy!: {
    approach: 'conservative' | 'balanced' | 'aggressive';
    focusAreas: string[];
    scalingPlan: {
      phase: string;
      duration: string;
      budgetIncrease: number;
      conditions: string[];
    }[];
    contingencyPlan: {
      trigger: string;
      action: string;
      budgetAdjustment: number;
    }[];
  };
  public performanceTargets!: {
    metric: string;
    target: number;
    threshold: number;
    timeframe: string;
  }[];
  public riskAssessment!: {
    overallRisk: 'low' | 'medium' | 'high';
    factors: {
      factor: string;
      risk: 'low' | 'medium' | 'high';
      impact: number;
      mitigation: string;
    }[];
    recommendations: string[];
  };
  public seasonalAdjustments!: {
    period: string;
    adjustment: number;
    reasoning: string;
  }[];
  public competitiveAnalysis!: {
    averageIndustryCPC: number;
    competitionLevel: 'low' | 'medium' | 'high';
    marketShare: number;
    recommendations: string[];
  };
  public optimizationHistory!: {
    date: Date;
    change: string;
    reason: string;
    impact: number;
  }[];
  public confidence!: number;
  public status!: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
  public lastOptimizedAt?: Date;
  public expiresAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Instance methods
  public getDailyBudget(): number {
    switch (this.timeframe) {
      case 'daily':
        return this.totalBudget;
      case 'weekly':
        return this.totalBudget / 7;
      case 'monthly':
        return this.totalBudget / 30;
      case 'quarterly':
        return this.totalBudget / 90;
      case 'yearly':
        return this.totalBudget / 365;
      default:
        return this.totalBudget / 30;
    }
  }

  public getWeeklyBudget(): number {
    return this.getDailyBudget() * 7;
  }

  public getMonthlyBudget(): number {
    return this.getDailyBudget() * 30;
  }

  public getPlatformAllocation(platform: string): any {
    return this.allocations.find(allocation => 
      allocation.platform.toLowerCase() === platform.toLowerCase()
    );
  }

  public getTotalExpectedROI(): number {
    return this.allocations.reduce((total, allocation) => {
      return total + (allocation.expectedROI * allocation.percentage / 100);
    }, 0);
  }

  public getHighestROIPlatform(): any {
    return this.allocations.reduce((highest, current) => 
      current.expectedROI > highest.expectedROI ? current : highest
    );
  }

  public getLowestRiskAllocation(): any {
    const lowRiskAllocations = this.allocations.filter(a => a.riskLevel === 'low');
    return lowRiskAllocations.reduce((highest, current) => 
      current.percentage > highest.percentage ? current : highest
    );
  }

  public async addOptimizationEntry(
    change: string,
    reason: string,
    impact: number
  ): Promise<void> {
    const newEntry = {
      date: new Date(),
      change,
      reason,
      impact
    };

    const updatedHistory = [...this.optimizationHistory, newEntry];
    
    await BudgetOptimization.updateById(this.id, {
      optimizationHistory: updatedHistory,
      lastOptimizedAt: new Date()
    });
  }

  public async rebalanceAllocations(
    newAllocations: {
      platform: string;
      percentage: number;
      reasoning: string;
    }[]
  ): Promise<void> {
    // Validate that percentages sum to 100
    const totalPercentage = newAllocations.reduce((sum, allocation) => sum + allocation.percentage, 0);
    if (Math.abs(totalPercentage - 100) > 0.01) {
      throw new Error('Allocation percentages must sum to 100%');
    }

    // Update allocations while preserving other properties
    const updatedAllocations = this.allocations.map(existing => {
      const newAllocation = newAllocations.find(n => n.platform === existing.platform);
      if (newAllocation) {
        return {
          ...existing,
          percentage: newAllocation.percentage,
          amount: (newAllocation.percentage / 100) * this.totalBudget,
          reasoning: newAllocation.reasoning
        };
      }
      return existing;
    });

    await BudgetOptimization.updateById(this.id, {
      allocations: updatedAllocations,
      lastOptimizedAt: new Date()
    });

    await this.addOptimizationEntry(
      'Budget rebalancing',
      'Manual allocation adjustment',
      0 // Impact to be measured over time
    );
  }

  public async updateBudget(newBudget: number, reason: string): Promise<void> {
    const previousBudget = this.totalBudget;
    const percentageChange = ((newBudget - previousBudget) / previousBudget) * 100;

    // Update allocations to reflect new budget
    const updatedAllocations = this.allocations.map(allocation => ({
      ...allocation,
      amount: (allocation.percentage / 100) * newBudget
    }));

    await BudgetOptimization.updateById(this.id, {
      totalBudget: newBudget,
      allocations: updatedAllocations,
      lastOptimizedAt: new Date()
    });

    await this.addOptimizationEntry(
      `Budget ${percentageChange > 0 ? 'increase' : 'decrease'} of ${Math.abs(percentageChange).toFixed(1)}%`,
      reason,
      percentageChange
    );
  }

  public isExpired(): boolean {
    if (!this.expiresAt) return false;
    return new Date() > this.expiresAt;
  }

  public needsOptimization(): boolean {
    if (!this.lastOptimizedAt) return true;
    
    const daysSinceOptimization = (Date.now() - this.lastOptimizedAt.getTime()) / (1000 * 60 * 60 * 24);
    
    // Suggest optimization if it's been more than 7 days
    return daysSinceOptimization > 7;
  }

  // Static methods
  public static async create(data: BudgetOptimizationCreationAttributes): Promise<BudgetOptimization> {
    const budgetOptimization = await prisma.budgetOptimization.create({
      data: {
        ...data,
        allocations: data.allocations as any,
        optimizationStrategy: data.optimizationStrategy as any,
        performanceTargets: data.performanceTargets as any,
        riskAssessment: data.riskAssessment as any,
        seasonalAdjustments: data.seasonalAdjustments as any,
        competitiveAnalysis: data.competitiveAnalysis as any,
        optimizationHistory: data.optimizationHistory as any
      }
    });
    return new BudgetOptimization(budgetOptimization as BudgetOptimizationAttributes);
  }

  public static async findById(id: string): Promise<BudgetOptimization | null> {
    const budgetOptimization = await prisma.budgetOptimization.findUnique({
      where: { id }
    });
    return budgetOptimization ? new BudgetOptimization(budgetOptimization as BudgetOptimizationAttributes) : null;
  }

  public static async findByUserId(
    userId: string,
    options?: {
      status?: string;
      limit?: number;
      offset?: number;
      includeExpired?: boolean;
    }
  ): Promise<BudgetOptimization[]> {
    const whereClause: any = { userId };
    
    if (options?.status) {
      whereClause.status = options.status;
    }
    
    if (!options?.includeExpired) {
      whereClause.OR = [
        { expiresAt: null },
        { expiresAt: { gt: new Date() } }
      ];
    }

    const budgetOptimizations = await prisma.budgetOptimization.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      take: options?.limit || 50,
      skip: options?.offset || 0
    });
    
    return budgetOptimizations.map(bo => new BudgetOptimization(bo as BudgetOptimizationAttributes));
  }

  public static async findActiveByWebsiteAnalysis(
    websiteAnalysisId: string
  ): Promise<BudgetOptimization | null> {
    const budgetOptimization = await prisma.budgetOptimization.findFirst({
      where: {
        websiteAnalysisId,
        status: 'active',
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });
    
    return budgetOptimization ? new BudgetOptimization(budgetOptimization as BudgetOptimizationAttributes) : null;
  }

  public static async getBudgetSummary(userId: string): Promise<{
    totalBudgets: number;
    activeBudgets: number;
    totalSpend: number;
    averageROI: number;
    platformDistribution: { platform: string; percentage: number; amount: number }[];
    riskDistribution: { risk: string; percentage: number };
  }> {
    const budgetData = await prisma.budgetOptimization.findMany({
      where: {
        userId,
        status: 'active'
      }
    });
    
    const budgets = budgetData.map(bo => new BudgetOptimization(bo as BudgetOptimizationAttributes));

    const summary = {
      totalBudgets: budgets.length,
      activeBudgets: budgets.filter(b => b.status === 'active').length,
      totalSpend: budgets.reduce((sum, b) => sum + b.totalBudget, 0),
      averageROI: 0,
      platformDistribution: [] as { platform: string; percentage: number; amount: number }[],
      riskDistribution: { low: 0, medium: 0, high: 0 }
    };

    if (budgets.length > 0) {
      // Calculate average ROI
      summary.averageROI = budgets.reduce((sum, b) => sum + b.getTotalExpectedROI(), 0) / budgets.length;

      // Calculate platform distribution
      const platformTotals: { [key: string]: { percentage: number; amount: number; count: number } } = {};
      
      budgets.forEach(budget => {
        budget.allocations.forEach(allocation => {
          if (!platformTotals[allocation.platform]) {
            platformTotals[allocation.platform] = { percentage: 0, amount: 0, count: 0 };
          }
          platformTotals[allocation.platform].percentage += allocation.percentage;
          platformTotals[allocation.platform].amount += allocation.amount;
          platformTotals[allocation.platform].count += 1;
        });
      });

      summary.platformDistribution = Object.entries(platformTotals).map(([platform, data]) => ({
        platform,
        percentage: data.percentage / data.count,
        amount: data.amount
      }));

      // Calculate risk distribution
      const riskCounts = { low: 0, medium: 0, high: 0 };
      let totalAllocations = 0;

      budgets.forEach(budget => {
        budget.allocations.forEach(allocation => {
          riskCounts[allocation.riskLevel]++;
          totalAllocations++;
        });
      });

      if (totalAllocations > 0) {
        summary.riskDistribution = {
          low: (riskCounts.low / totalAllocations) * 100,
          medium: (riskCounts.medium / totalAllocations) * 100,
          high: (riskCounts.high / totalAllocations) * 100
        };
      }
    }

    return summary;
  }

  public static async findOptimizationOpportunities(userId: string): Promise<BudgetOptimization[]> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const budgetOptimizations = await prisma.budgetOptimization.findMany({
      where: {
        userId,
        status: 'active',
        OR: [
          { lastOptimizedAt: null },
          { lastOptimizedAt: { lt: sevenDaysAgo } }
        ]
      },
      orderBy: { lastOptimizedAt: 'asc' }
    });
    
    return budgetOptimizations.map(bo => new BudgetOptimization(bo as BudgetOptimizationAttributes));
  }

  public static async updateById(id: string, data: Partial<BudgetOptimizationAttributes>): Promise<BudgetOptimization | null> {
    const budgetOptimization = await prisma.budgetOptimization.update({
      where: { id },
      data: {
        ...data,
        allocations: data.allocations as any,
        optimizationStrategy: data.optimizationStrategy as any,
        performanceTargets: data.performanceTargets as any,
        riskAssessment: data.riskAssessment as any,
        seasonalAdjustments: data.seasonalAdjustments as any,
        competitiveAnalysis: data.competitiveAnalysis as any,
        optimizationHistory: data.optimizationHistory as any
      }
    });
    return new BudgetOptimization(budgetOptimization as BudgetOptimizationAttributes);
  }

  public static async deleteById(id: string): Promise<boolean> {
    try {
      await prisma.budgetOptimization.delete({
        where: { id }
      });
      return true;
    } catch {
      return false;
    }
  }

  constructor(data: BudgetOptimizationAttributes) {
    Object.assign(this, data);
  }
}

export default BudgetOptimization;