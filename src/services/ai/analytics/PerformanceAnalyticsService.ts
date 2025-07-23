import { logger } from '../../../utils/logger';
import { openAIService } from '../core/OpenAIService';
import { claudeService } from '../core/ClaudeService';

// Performance Analytics Interfaces
export interface CampaignPerformanceData {
  campaignId: string;
  campaignName: string;
  platform: 'facebook' | 'instagram' | 'google' | 'linkedin' | 'twitter';
  metrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    ctr: number;
    cpc: number;
    cpm: number;
    roas: number;
    conversionRate: number;
  };
  timeRange: {
    startDate: string;
    endDate: string;
  };
  audienceData?: {
    demographics: any;
    interests: string[];
    behaviors: string[];
  };
  creativeData?: {
    adFormat: string;
    headline: string;
    description: string;
    imageUrl?: string;
    videoUrl?: string;
  };
}

export interface PerformanceAnalysisResult {
  overallScore: number; // 0-100
  performanceGrade: 'A' | 'B' | 'C' | 'D' | 'F';
  keyInsights: string[];
  strengths: string[];
  weaknesses: string[];
  trendAnalysis: {
    direction: 'improving' | 'declining' | 'stable';
    confidence: number;
    keyMetrics: {
      metric: string;
      trend: 'up' | 'down' | 'stable';
      changePercent: number;
    }[];
  };
  anomalies: {
    metric: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
    detectedAt: string;
  }[];
  benchmarkComparison: {
    industryAverage: any;
    performanceVsIndustry: 'above' | 'below' | 'average';
    percentilRank: number;
  };
}

export interface PredictiveModelResult {
  predictions: {
    metric: string;
    currentValue: number;
    predictedValue: number;
    confidenceInterval: {
      lower: number;
      upper: number;
    };
    confidence: number; // 0-1
    timeframe: string; // e.g., "next_7_days", "next_30_days"
  }[];
  scenarios: {
    name: string;
    description: string;
    assumptions: string[];
    predictedOutcomes: {
      metric: string;
      value: number;
      impact: 'positive' | 'negative' | 'neutral';
    }[];
  }[];
  riskFactors: {
    factor: string;
    probability: number;
    impact: 'low' | 'medium' | 'high';
    mitigation: string;
  }[];
}

export interface OptimizationRecommendation {
  id: string;
  category: 'targeting' | 'creative' | 'budget' | 'bidding' | 'timing';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  expectedImpact: {
    metric: string;
    estimatedImprovement: number;
    confidence: number;
  }[];
  implementation: {
    difficulty: 'easy' | 'medium' | 'hard';
    timeRequired: string;
    steps: string[];
    resources: string[];
  };
  reasoning: string;
  dataSupport: {
    evidence: string[];
    statisticalSignificance: number;
  };
}

export interface ROIPrediction {
  currentROI: number;
  predictedROI: {
    timeframe: string;
    value: number;
    confidence: number;
  }[];
  costPerAcquisition: {
    current: number;
    predicted: number;
    optimized: number;
  };
  lifetimeValue: {
    estimated: number;
    confidence: number;
    factors: string[];
  };
  profitabilityForecast: {
    breakEvenPoint: string;
    profitMargin: number;
    revenueProjection: {
      timeframe: string;
      amount: number;
      confidence: number;
    }[];
  };
  budgetRecommendations: {
    currentBudget: number;
    recommendedBudget: number;
    reasoning: string;
    expectedOutcome: string;
  };
}

export class PerformanceAnalyticsService {
  private static instance: PerformanceAnalyticsService;

  public static getInstance(): PerformanceAnalyticsService {
    if (!PerformanceAnalyticsService.instance) {
      PerformanceAnalyticsService.instance = new PerformanceAnalyticsService();
    }
    return PerformanceAnalyticsService.instance;
  }

  /**
   * 8.1.1: AI-powered performance analysis
   */
  async analyzePerformance(campaignData: CampaignPerformanceData[]): Promise<PerformanceAnalysisResult> {
    try {
      logger.info('Starting AI-powered performance analysis', {
        campaignCount: campaignData.length
      });

      // Prepare analysis prompt
      const analysisPrompt = this.buildPerformanceAnalysisPrompt(campaignData);

      // Get AI analysis
      const aiResponse = await openAIService.generateCompletion({
        messages: [{
          role: 'system',
          content: `You are an expert digital marketing analyst specializing in campaign performance analysis. 
          Analyze the provided campaign data and provide comprehensive insights including:
          - Overall performance scoring (0-100)
          - Performance grade (A-F)
          - Key insights and trends
          - Strengths and weaknesses
          - Anomaly detection
          - Benchmark comparisons
          
          Respond with a detailed JSON analysis.`
        }, {
          role: 'user',
          content: analysisPrompt
        }],
        model: 'gpt-4',
        temperature: 0.3
      });

      // Parse and structure the response
      const analysis = this.parsePerformanceAnalysis(aiResponse.content, campaignData);
      
      logger.info('Performance analysis completed', {
        overallScore: analysis.overallScore,
        grade: analysis.performanceGrade
      });

      return analysis;

    } catch (error: any) {
      logger.error('Performance analysis failed:', {
        error: error.message,
        stack: error.stack
      });
      throw new Error(`Performance analysis failed: ${error.message}`);
    }
  }

  /**
   * 8.1.2: Predictive performance modeling
   */
  async generatePredictiveModel(campaignData: CampaignPerformanceData[]): Promise<PredictiveModelResult> {
    try {
      logger.info('Generating predictive performance model');

      const modelPrompt = this.buildPredictiveModelPrompt(campaignData);

      const aiResponse = await claudeService.generateCompletion({
        messages: [{
          role: 'user',
          content: `As an expert data scientist specializing in marketing analytics, create a predictive model for campaign performance.
          
          Analyze the historical data and provide:
          - Performance predictions with confidence intervals
          - Multiple scenario modeling
          - Risk factor analysis
          - Statistical confidence measures
          
          ${modelPrompt}`
        }],
        model: 'claude-3-sonnet-20240229',
        temperature: 0.2
      });

      const predictions = this.parsePredictiveModel(aiResponse.content);
      
      logger.info('Predictive model generated successfully');
      return predictions;

    } catch (error: any) {
      logger.error('Predictive modeling failed:', {
        error: error.message,
        stack: error.stack
      });
      throw new Error(`Predictive modeling failed: ${error.message}`);
    }
  }

  /**
   * 8.1.3: Generate optimization recommendations
   */
  async generateOptimizationRecommendations(campaignData: CampaignPerformanceData[]): Promise<OptimizationRecommendation[]> {
    try {
      logger.info('Generating optimization recommendations');

      const optimizationPrompt = this.buildOptimizationPrompt(campaignData);

      const aiResponse = await openAIService.generateCompletion({
        messages: [{
          role: 'system',
          content: `You are a senior digital marketing strategist with expertise in campaign optimization.
          Analyze the campaign performance data and generate specific, actionable optimization recommendations.
          
          Focus on:
          - Targeting improvements
          - Creative optimizations
          - Budget reallocations
          - Bidding strategy adjustments
          - Timing optimizations
          
          Provide detailed implementation steps and expected impact for each recommendation.`
        }, {
          role: 'user',
          content: optimizationPrompt
        }],
        model: 'gpt-4',
        temperature: 0.4
      });

      const recommendations = this.parseOptimizationRecommendations(aiResponse.content);
      
      logger.info('Optimization recommendations generated', {
        recommendationCount: recommendations.length
      });

      return recommendations;

    } catch (error: any) {
      logger.error('Optimization recommendation generation failed:', {
        error: error.message,
        stack: error.stack
      });
      throw new Error(`Optimization recommendation generation failed: ${error.message}`);
    }
  }

  /**
   * 8.1.4: ROI prediction algorithms
   */
  async predictROI(campaignData: CampaignPerformanceData[], budgetScenarios: number[]): Promise<ROIPrediction> {
    try {
      logger.info('Generating ROI predictions');

      const roiPrompt = this.buildROIPredictionPrompt(campaignData, budgetScenarios);

      const aiResponse = await claudeService.generateCompletion({
        messages: [{
          role: 'user',
          content: `As a financial analyst specializing in marketing ROI, analyze the campaign data and predict future ROI.
          
          Provide:
          - ROI predictions with confidence intervals
          - Cost-per-acquisition forecasts
          - Lifetime value estimates
          - Profitability forecasting
          - Budget optimization recommendations
          
          ${roiPrompt}`
        }],
        model: 'claude-3-sonnet-20240229',
        temperature: 0.2
      });

      const roiPrediction = this.parseROIPrediction(aiResponse.content);
      
      logger.info('ROI prediction completed');
      return roiPrediction;

    } catch (error: any) {
      logger.error('ROI prediction failed:', {
        error: error.message,
        stack: error.stack
      });
      throw new Error(`ROI prediction failed: ${error.message}`);
    }
  }

  // Helper methods for building prompts
  private buildPerformanceAnalysisPrompt(campaignData: CampaignPerformanceData[]): string {
    const summary = campaignData.map(campaign => ({
      name: campaign.campaignName,
      platform: campaign.platform,
      metrics: campaign.metrics,
      timeRange: campaign.timeRange
    }));

    return `Campaign Performance Data:\n${JSON.stringify(summary, null, 2)}\n\nPlease analyze this data and provide comprehensive performance insights.`;
  }

  private buildPredictiveModelPrompt(campaignData: CampaignPerformanceData[]): string {
    return `Historical Campaign Data:\n${JSON.stringify(campaignData, null, 2)}\n\nCreate predictive models for future performance.`;
  }

  private buildOptimizationPrompt(campaignData: CampaignPerformanceData[]): string {
    return `Campaign Performance Analysis:\n${JSON.stringify(campaignData, null, 2)}\n\nGenerate specific optimization recommendations.`;
  }

  private buildROIPredictionPrompt(campaignData: CampaignPerformanceData[], budgetScenarios: number[]): string {
    return `Campaign Data:\n${JSON.stringify(campaignData, null, 2)}\n\nBudget Scenarios: ${budgetScenarios.join(', ')}\n\nPredict ROI for different scenarios.`;
  }

  // Helper methods for parsing AI responses
  private parsePerformanceAnalysis(aiResponse: string, campaignData: CampaignPerformanceData[]): PerformanceAnalysisResult {
    try {
      // Try to parse JSON response
      const parsed = JSON.parse(aiResponse);
      return parsed;
    } catch {
      // Fallback to structured parsing
      return this.createFallbackPerformanceAnalysis(campaignData);
    }
  }

  private parsePredictiveModel(aiResponse: string): PredictiveModelResult {
    try {
      const parsed = JSON.parse(aiResponse);
      return parsed;
    } catch {
      return this.createFallbackPredictiveModel();
    }
  }

  private parseOptimizationRecommendations(aiResponse: string): OptimizationRecommendation[] {
    try {
      const parsed = JSON.parse(aiResponse);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return this.createFallbackOptimizationRecommendations();
    }
  }

  private parseROIPrediction(aiResponse: string): ROIPrediction {
    try {
      const parsed = JSON.parse(aiResponse);
      return parsed;
    } catch {
      return this.createFallbackROIPrediction();
    }
  }

  // Fallback methods for when AI parsing fails
  private createFallbackPerformanceAnalysis(campaignData: CampaignPerformanceData[]): PerformanceAnalysisResult {
    const avgCTR = campaignData.reduce((sum, c) => sum + c.metrics.ctr, 0) / campaignData.length;
    const avgROAS = campaignData.reduce((sum, c) => sum + c.metrics.roas, 0) / campaignData.length;
    
    return {
      overallScore: Math.min(100, Math.max(0, (avgCTR * 10 + avgROAS * 20))),
      performanceGrade: avgROAS > 4 ? 'A' : avgROAS > 3 ? 'B' : avgROAS > 2 ? 'C' : 'D',
      keyInsights: ['Performance analysis completed with basic metrics'],
      strengths: avgROAS > 2 ? ['Positive ROAS performance'] : [],
      weaknesses: avgROAS < 2 ? ['Low ROAS needs improvement'] : [],
      trendAnalysis: {
        direction: 'stable',
        confidence: 0.7,
        keyMetrics: []
      },
      anomalies: [],
      benchmarkComparison: {
        industryAverage: {},
        performanceVsIndustry: 'average',
        percentilRank: 50
      }
    };
  }

  private createFallbackPredictiveModel(): PredictiveModelResult {
    return {
      predictions: [],
      scenarios: [],
      riskFactors: []
    };
  }

  private createFallbackOptimizationRecommendations(): OptimizationRecommendation[] {
    return [{
      id: 'fallback-1',
      category: 'targeting',
      priority: 'medium',
      title: 'Review targeting parameters',
      description: 'Analyze and optimize audience targeting based on performance data',
      expectedImpact: [],
      implementation: {
        difficulty: 'medium',
        timeRequired: '1-2 hours',
        steps: ['Review current targeting', 'Analyze performance by segment', 'Adjust targeting parameters'],
        resources: ['Campaign manager access', 'Performance data']
      },
      reasoning: 'Standard optimization recommendation',
      dataSupport: {
        evidence: [],
        statisticalSignificance: 0.5
      }
    }];
  }

  private createFallbackROIPrediction(): ROIPrediction {
    return {
      currentROI: 0,
      predictedROI: [],
      costPerAcquisition: {
        current: 0,
        predicted: 0,
        optimized: 0
      },
      lifetimeValue: {
        estimated: 0,
        confidence: 0.5,
        factors: []
      },
      profitabilityForecast: {
        breakEvenPoint: 'Unknown',
        profitMargin: 0,
        revenueProjection: []
      },
      budgetRecommendations: {
        currentBudget: 0,
        recommendedBudget: 0,
        reasoning: 'Insufficient data for recommendation',
        expectedOutcome: 'Maintain current budget'
      }
    };
  }
}

export const performanceAnalyticsService = PerformanceAnalyticsService.getInstance();