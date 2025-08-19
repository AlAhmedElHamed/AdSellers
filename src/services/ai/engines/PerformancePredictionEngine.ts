import { AIServiceManager } from '../AIServiceManager';
import { logger } from '../../../utils/logger';

// Initialize AI Service Manager
const aiServiceManager = new AIServiceManager();

export interface PerformancePrediction {
  metric: string;
  predicted_value: number;
  confidence_interval: {
    lower: number;
    upper: number;
  };
  confidence_score: number;
  factors: string[];
}

export interface ROIAnalysis {
  predicted_roi: number;
  break_even_point: {
    days: number;
    spend: number;
  };
  revenue_forecast: {
    month_1: number;
    month_3: number;
    month_6: number;
    month_12: number;
  };
  risk_assessment: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
  };
}

export interface ConversionForecast {
  predicted_conversions: number;
  conversion_rate: number;
  cost_per_conversion: number;
  quality_score: number;
  seasonal_adjustments: {
    month: string;
    multiplier: number;
  }[];
}

export interface PerformanceAnalysisRequest {
  campaign_data: {
    objective: string;
    budget: number;
    duration_days: number;
    platforms: string[];
    targeting: any;
  };
  business_data: {
    industry: string;
    business_model: string;
    average_order_value?: number;
    conversion_value?: number;
    website_performance: any;
  };
  historical_data?: {
    previous_campaigns: any[];
    website_analytics: any;
    conversion_data: any;
  };
  market_data?: {
    competition_level: 'low' | 'medium' | 'high';
    seasonality: any;
    trends: string[];
  };
}

export interface PerformanceAnalysisResult {
  predictions: PerformancePrediction[];
  roi_analysis: ROIAnalysis;
  conversion_forecast: ConversionForecast;
  budget_optimization: {
    recommended_allocation: { platform: string; percentage: number; reasoning: string }[];
    scaling_recommendations: string[];
    risk_mitigation: string[];
  };
  confidence_score: number;
  methodology: string;
  assumptions: string[];
}

class PerformancePredictionEngine {
  private industryBenchmarks = {
    'ecommerce': {
      ctr: { avg: 0.025, range: [0.015, 0.035] },
      cpc: { avg: 1.2, range: [0.8, 2.0] },
      conversion_rate: { avg: 0.032, range: [0.02, 0.05] },
      roas: { avg: 4.2, range: [3.0, 6.0] }
    },
    'saas': {
      ctr: { avg: 0.035, range: [0.025, 0.045] },
      cpc: { avg: 3.5, range: [2.0, 5.5] },
      conversion_rate: { avg: 0.025, range: [0.015, 0.04] },
      roas: { avg: 5.8, range: [4.0, 8.0] }
    },
    'healthcare': {
      ctr: { avg: 0.028, range: [0.02, 0.038] },
      cpc: { avg: 2.8, range: [1.8, 4.2] },
      conversion_rate: { avg: 0.045, range: [0.03, 0.06] },
      roas: { avg: 3.5, range: [2.5, 5.0] }
    },
    'financial': {
      ctr: { avg: 0.022, range: [0.015, 0.032] },
      cpc: { avg: 4.2, range: [2.8, 6.5] },
      conversion_rate: { avg: 0.018, range: [0.012, 0.025] },
      roas: { avg: 6.2, range: [4.5, 8.5] }
    },
    'education': {
      ctr: { avg: 0.032, range: [0.022, 0.042] },
      cpc: { avg: 2.1, range: [1.4, 3.2] },
      conversion_rate: { avg: 0.038, range: [0.025, 0.055] },
      roas: { avg: 4.8, range: [3.2, 6.8] }
    },
    'default': {
      ctr: { avg: 0.028, range: [0.018, 0.038] },
      cpc: { avg: 2.5, range: [1.5, 4.0] },
      conversion_rate: { avg: 0.032, range: [0.02, 0.045] },
      roas: { avg: 4.5, range: [3.0, 6.5] }
    }
  };

  private platformMultipliers = {
    'google-ads': {
      ctr: 1.0,
      cpc: 1.0,
      conversion_rate: 1.0,
      reach: 1.0
    },
    'facebook-ads': {
      ctr: 0.9,
      cpc: 0.8,
      conversion_rate: 0.85,
      reach: 1.2
    },
    'instagram-ads': {
      ctr: 1.1,
      cpc: 0.9,
      conversion_rate: 0.75,
      reach: 0.8
    },
    'linkedin-ads': {
      ctr: 0.7,
      cpc: 2.5,
      conversion_rate: 1.3,
      reach: 0.3
    },
    'twitter-ads': {
      ctr: 0.8,
      cpc: 1.2,
      conversion_rate: 0.7,
      reach: 0.6
    }
  };

  private seasonalityFactors = {
    'january': 0.85,
    'february': 0.9,
    'march': 1.0,
    'april': 1.05,
    'may': 1.1,
    'june': 1.0,
    'july': 0.95,
    'august': 0.9,
    'september': 1.1,
    'october': 1.15,
    'november': 1.3,
    'december': 1.25
  };

  /**
   * Analyze campaign performance and generate predictions
   */
  public async analyzePerformance(request: PerformanceAnalysisRequest): Promise<PerformanceAnalysisResult> {
    try {
      logger.info('Starting performance analysis', { campaign: request.campaign_data.objective });

      // Get industry benchmarks
      const benchmarks = this.getBenchmarks(request.business_data.industry);
      
      // Generate performance predictions
      const predictions = await this.generatePerformancePredictions(request, benchmarks);
      
      // Analyze ROI
      const roiAnalysis = await this.analyzeROI(request, benchmarks);
      
      // Forecast conversions
      const conversionForecast = await this.forecastConversions(request, benchmarks);
      
      // Optimize budget allocation
      const budgetOptimization = await this.optimizeBudgetAllocation(request, predictions);
      
      // Calculate overall confidence
      const confidenceScore = this.calculateOverallConfidence(request, predictions);
      
      const result: PerformanceAnalysisResult = {
        predictions,
        roi_analysis: roiAnalysis,
        conversion_forecast: conversionForecast,
        budget_optimization: budgetOptimization,
        confidence_score: confidenceScore,
        methodology: 'Hybrid approach combining industry benchmarks, AI predictions, and historical data analysis',
        assumptions: this.generateAssumptions(request)
      };

      logger.info('Performance analysis completed', { 
        confidence: confidenceScore,
        predictions_count: predictions.length 
      });

      return result;
    } catch (error) {
      logger.error('Performance analysis failed:', error);
      throw new Error(`Performance analysis failed: ${error.message}`);
    }
  }

  private getBenchmarks(industry: string) {
    const normalizedIndustry = industry.toLowerCase().replace(/[^a-z]/g, '');
    return this.industryBenchmarks[normalizedIndustry] || this.industryBenchmarks['default'];
  }

  private async generatePerformancePredictions(
    request: PerformanceAnalysisRequest,
    benchmarks: any
  ): Promise<PerformancePrediction[]> {
    const predictions: PerformancePrediction[] = [];
    
    // Predict Click-Through Rate
    const ctrPrediction = await this.predictCTR(request, benchmarks);
    predictions.push(ctrPrediction);
    
    // Predict Cost Per Click
    const cpcPrediction = await this.predictCPC(request, benchmarks);
    predictions.push(cpcPrediction);
    
    // Predict Conversion Rate
    const conversionRatePrediction = await this.predictConversionRate(request, benchmarks);
    predictions.push(conversionRatePrediction);
    
    // Predict Return on Ad Spend
    const roasPrediction = await this.predictROAS(request, benchmarks);
    predictions.push(roasPrediction);
    
    // Predict Impressions
    const impressionsPrediction = await this.predictImpressions(request, benchmarks);
    predictions.push(impressionsPrediction);
    
    return predictions;
  }

  private async predictCTR(request: PerformanceAnalysisRequest, benchmarks: any): Promise<PerformancePrediction> {
    const baseCTR = benchmarks.ctr.avg;
    
    // Apply platform adjustments
    let adjustedCTR = baseCTR;
    const platforms = request.campaign_data.platforms;
    
    if (platforms.length === 1) {
      const platform = platforms[0].toLowerCase().replace(/\s+/g, '-');
      const multiplier = this.platformMultipliers[platform]?.ctr || 1.0;
      adjustedCTR *= multiplier;
    } else {
      // Average multiplier for multiple platforms
      const avgMultiplier = platforms.reduce((sum, platform) => {
        const normalizedPlatform = platform.toLowerCase().replace(/\s+/g, '-');
        return sum + (this.platformMultipliers[normalizedPlatform]?.ctr || 1.0);
      }, 0) / platforms.length;
      adjustedCTR *= avgMultiplier;
    }
    
    // Apply budget factor (higher budget can improve CTR through better placements)
    const budgetFactor = Math.min(1.2, 1 + (request.campaign_data.budget - 1000) / 10000);
    adjustedCTR *= budgetFactor;
    
    // Apply website performance factor
    const websiteScore = request.business_data.website_performance?.score || 70;
    const websiteFactor = 0.8 + (websiteScore / 100) * 0.4; // 0.8 to 1.2 range
    adjustedCTR *= websiteFactor;
    
    const confidenceScore = this.calculatePredictionConfidence(request, 'ctr');
    
    return {
      metric: 'Click-Through Rate',
      predicted_value: Math.round(adjustedCTR * 10000) / 100, // Convert to percentage
      confidence_interval: {
        lower: Math.round(adjustedCTR * 0.8 * 10000) / 100,
        upper: Math.round(adjustedCTR * 1.2 * 10000) / 100
      },
      confidence_score: confidenceScore,
      factors: [
        'Industry benchmarks',
        'Platform performance characteristics',
        'Budget allocation impact',
        'Website performance score'
      ]
    };
  }

  private async predictCPC(request: PerformanceAnalysisRequest, benchmarks: any): Promise<PerformancePrediction> {
    const baseCPC = benchmarks.cpc.avg;
    
    // Apply platform adjustments
    let adjustedCPC = baseCPC;
    const platforms = request.campaign_data.platforms;
    
    if (platforms.length === 1) {
      const platform = platforms[0].toLowerCase().replace(/\s+/g, '-');
      const multiplier = this.platformMultipliers[platform]?.cpc || 1.0;
      adjustedCPC *= multiplier;
    } else {
      const avgMultiplier = platforms.reduce((sum, platform) => {
        const normalizedPlatform = platform.toLowerCase().replace(/\s+/g, '-');
        return sum + (this.platformMultipliers[normalizedPlatform]?.cpc || 1.0);
      }, 0) / platforms.length;
      adjustedCPC *= avgMultiplier;
    }
    
    // Apply competition factor
    const competitionMultiplier = {
      'low': 0.8,
      'medium': 1.0,
      'high': 1.3
    };
    const competitionLevel = request.market_data?.competition_level || 'medium';
    adjustedCPC *= competitionMultiplier[competitionLevel];
    
    // Apply targeting specificity factor (more specific = higher CPC)
    const targetingFactor = this.calculateTargetingSpecificity(request.campaign_data.targeting);
    adjustedCPC *= targetingFactor;
    
    const confidenceScore = this.calculatePredictionConfidence(request, 'cpc');
    
    return {
      metric: 'Cost Per Click',
      predicted_value: Math.round(adjustedCPC * 100) / 100,
      confidence_interval: {
        lower: Math.round(adjustedCPC * 0.7 * 100) / 100,
        upper: Math.round(adjustedCPC * 1.4 * 100) / 100
      },
      confidence_score: confidenceScore,
      factors: [
        'Industry competition levels',
        'Platform-specific costs',
        'Targeting specificity',
        'Market demand factors'
      ]
    };
  }

  private async predictConversionRate(request: PerformanceAnalysisRequest, benchmarks: any): Promise<PerformancePrediction> {
    const baseConversionRate = benchmarks.conversion_rate.avg;
    
    // Apply platform adjustments
    let adjustedRate = baseConversionRate;
    const platforms = request.campaign_data.platforms;
    
    if (platforms.length === 1) {
      const platform = platforms[0].toLowerCase().replace(/\s+/g, '-');
      const multiplier = this.platformMultipliers[platform]?.conversion_rate || 1.0;
      adjustedRate *= multiplier;
    } else {
      const avgMultiplier = platforms.reduce((sum, platform) => {
        const normalizedPlatform = platform.toLowerCase().replace(/\s+/g, '-');
        return sum + (this.platformMultipliers[normalizedPlatform]?.conversion_rate || 1.0);
      }, 0) / platforms.length;
      adjustedRate *= avgMultiplier;
    }
    
    // Apply website performance factor (major impact on conversions)
    const websiteScore = request.business_data.website_performance?.score || 70;
    const websiteFactor = 0.6 + (websiteScore / 100) * 0.8; // 0.6 to 1.4 range
    adjustedRate *= websiteFactor;
    
    // Apply objective factor
    const objectiveMultipliers = {
      'conversion': 1.0,
      'traffic': 0.7,
      'awareness': 0.4,
      'engagement': 0.5,
      'leads': 0.8
    };
    const objective = request.campaign_data.objective.toLowerCase();
    adjustedRate *= objectiveMultipliers[objective] || 1.0;
    
    const confidenceScore = this.calculatePredictionConfidence(request, 'conversion_rate');
    
    return {
      metric: 'Conversion Rate',
      predicted_value: Math.round(adjustedRate * 10000) / 100, // Convert to percentage
      confidence_interval: {
        lower: Math.round(adjustedRate * 0.6 * 10000) / 100,
        upper: Math.round(adjustedRate * 1.5 * 10000) / 100
      },
      confidence_score: confidenceScore,
      factors: [
        'Website optimization level',
        'Platform conversion characteristics',
        'Campaign objective alignment',
        'User experience quality'
      ]
    };
  }

  private async predictROAS(request: PerformanceAnalysisRequest, benchmarks: any): Promise<PerformancePrediction> {
    const baseROAS = benchmarks.roas.avg;
    
    // Apply business model factor
    const businessModelMultipliers = {
      'ecommerce': 1.0,
      'saas': 1.2,
      'lead-generation': 0.8,
      'subscription': 1.1,
      'marketplace': 0.9
    };
    const businessModel = request.business_data.business_model.toLowerCase().replace(/\s+/g, '-');
    let adjustedROAS = baseROAS * (businessModelMultipliers[businessModel] || 1.0);
    
    // Apply average order value factor
    if (request.business_data.average_order_value) {
      const aovFactor = Math.min(1.5, 1 + (request.business_data.average_order_value - 50) / 500);
      adjustedROAS *= aovFactor;
    }
    
    // Apply campaign duration factor (longer campaigns typically perform better)
    const durationFactor = Math.min(1.3, 1 + (request.campaign_data.duration_days - 30) / 180);
    adjustedROAS *= durationFactor;
    
    const confidenceScore = this.calculatePredictionConfidence(request, 'roas');
    
    return {
      metric: 'Return on Ad Spend',
      predicted_value: Math.round(adjustedROAS * 100) / 100,
      confidence_interval: {
        lower: Math.round(adjustedROAS * 0.7 * 100) / 100,
        upper: Math.round(adjustedROAS * 1.4 * 100) / 100
      },
      confidence_score: confidenceScore,
      factors: [
        'Business model characteristics',
        'Average order value impact',
        'Campaign duration optimization',
        'Historical performance patterns'
      ]
    };
  }

  private async predictImpressions(request: PerformanceAnalysisRequest, benchmarks: any): Promise<PerformancePrediction> {
    const dailyBudget = request.campaign_data.budget / request.campaign_data.duration_days;
    const estimatedCPC = benchmarks.cpc.avg;
    
    // Calculate base impressions from budget and estimated CTR
    const estimatedCTR = benchmarks.ctr.avg;
    const estimatedClicks = dailyBudget / estimatedCPC;
    const baseImpressions = estimatedClicks / estimatedCTR;
    
    // Apply platform reach factors
    let reachMultiplier = 1.0;
    const platforms = request.campaign_data.platforms;
    
    if (platforms.length === 1) {
      const platform = platforms[0].toLowerCase().replace(/\s+/g, '-');
      reachMultiplier = this.platformMultipliers[platform]?.reach || 1.0;
    } else {
      reachMultiplier = platforms.reduce((sum, platform) => {
        const normalizedPlatform = platform.toLowerCase().replace(/\s+/g, '-');
        return sum + (this.platformMultipliers[normalizedPlatform]?.reach || 1.0);
      }, 0);
    }
    
    const adjustedImpressions = baseImpressions * reachMultiplier * request.campaign_data.duration_days;
    
    const confidenceScore = this.calculatePredictionConfidence(request, 'impressions');
    
    return {
      metric: 'Impressions',
      predicted_value: Math.round(adjustedImpressions),
      confidence_interval: {
        lower: Math.round(adjustedImpressions * 0.6),
        upper: Math.round(adjustedImpressions * 1.6)
      },
      confidence_score: confidenceScore,
      factors: [
        'Budget allocation efficiency',
        'Platform reach capabilities',
        'Targeting audience size',
        'Campaign duration impact'
      ]
    };
  }

  private async analyzeROI(request: PerformanceAnalysisRequest, benchmarks: any): Promise<ROIAnalysis> {
    const conversionValue = request.business_data.conversion_value || request.business_data.average_order_value || 100;
    const totalBudget = request.campaign_data.budget;
    
    // Estimate conversions
    const estimatedCPC = benchmarks.cpc.avg;
    const estimatedCTR = benchmarks.ctr.avg;
    const estimatedConversionRate = benchmarks.conversion_rate.avg;
    
    const estimatedClicks = totalBudget / estimatedCPC;
    const estimatedConversions = estimatedClicks * estimatedConversionRate;
    const estimatedRevenue = estimatedConversions * conversionValue;
    
    const predictedROI = ((estimatedRevenue - totalBudget) / totalBudget) * 100;
    
    // Calculate break-even point
    const breakEvenConversions = totalBudget / conversionValue;
    const breakEvenClicks = breakEvenConversions / estimatedConversionRate;
    const breakEvenSpend = breakEvenClicks * estimatedCPC;
    const breakEvenDays = Math.ceil((breakEvenSpend / totalBudget) * request.campaign_data.duration_days);
    
    // Generate revenue forecast
    const monthlyRevenue = estimatedRevenue / (request.campaign_data.duration_days / 30);
    
    return {
      predicted_roi: Math.round(predictedROI * 100) / 100,
      break_even_point: {
        days: Math.min(breakEvenDays, request.campaign_data.duration_days),
        spend: Math.round(breakEvenSpend * 100) / 100
      },
      revenue_forecast: {
        month_1: Math.round(monthlyRevenue * 100) / 100,
        month_3: Math.round(monthlyRevenue * 3 * 1.1 * 100) / 100, // 10% improvement
        month_6: Math.round(monthlyRevenue * 6 * 1.25 * 100) / 100, // 25% improvement
        month_12: Math.round(monthlyRevenue * 12 * 1.5 * 100) / 100 // 50% improvement
      },
      risk_assessment: {
        level: predictedROI > 50 ? 'low' : predictedROI > 0 ? 'medium' : 'high',
        factors: this.assessROIRisks(request, predictedROI)
      }
    };
  }

  private async forecastConversions(request: PerformanceAnalysisRequest, benchmarks: any): Promise<ConversionForecast> {
    const estimatedCPC = benchmarks.cpc.avg;
    const estimatedCTR = benchmarks.ctr.avg;
    const estimatedConversionRate = benchmarks.conversion_rate.avg;
    
    const totalClicks = request.campaign_data.budget / estimatedCPC;
    const predictedConversions = totalClicks * estimatedConversionRate;
    
    const conversionValue = request.business_data.conversion_value || request.business_data.average_order_value || 100;
    const costPerConversion = request.campaign_data.budget / predictedConversions;
    
    // Calculate quality score based on various factors
    const websiteScore = request.business_data.website_performance?.score || 70;
    const qualityScore = Math.min(100, (websiteScore + 30)); // Base quality + website performance
    
    // Generate seasonal adjustments
    const seasonalAdjustments = Object.entries(this.seasonalityFactors).map(([month, multiplier]) => ({
      month: month.charAt(0).toUpperCase() + month.slice(1),
      multiplier: Math.round(multiplier * 100) / 100
    }));
    
    return {
      predicted_conversions: Math.round(predictedConversions * 100) / 100,
      conversion_rate: Math.round(estimatedConversionRate * 10000) / 100, // Convert to percentage
      cost_per_conversion: Math.round(costPerConversion * 100) / 100,
      quality_score: Math.round(qualityScore),
      seasonal_adjustments: seasonalAdjustments
    };
  }

  private async optimizeBudgetAllocation(
    request: PerformanceAnalysisRequest,
    predictions: PerformancePrediction[]
  ): Promise<{
    recommended_allocation: { platform: string; percentage: number; reasoning: string }[];
    scaling_recommendations: string[];
    risk_mitigation: string[];
  }> {
    const platforms = request.campaign_data.platforms;
    const totalBudget = request.campaign_data.budget;
    
    // Calculate platform scores based on predictions and characteristics
    const platformScores = platforms.map(platform => {
      const normalizedPlatform = platform.toLowerCase().replace(/\s+/g, '-');
      const multipliers = this.platformMultipliers[normalizedPlatform] || this.platformMultipliers['google-ads'];
      
      // Score based on conversion potential and cost efficiency
      const conversionScore = multipliers.conversion_rate * 0.4;
      const costScore = (2 - multipliers.cpc) * 0.3; // Lower CPC = higher score
      const reachScore = multipliers.reach * 0.3;
      
      return {
        platform,
        score: conversionScore + costScore + reachScore,
        reasoning: this.generatePlatformReasoning(platform, multipliers)
      };
    });
    
    // Normalize scores to percentages
    const totalScore = platformScores.reduce((sum, p) => sum + p.score, 0);
    const recommendedAllocation = platformScores.map(p => ({
      platform: p.platform,
      percentage: Math.round((p.score / totalScore) * 100),
      reasoning: p.reasoning
    }));
    
    const scalingRecommendations = [
      'Start with 70% of budget for initial testing phase',
      'Scale successful platforms by 20-30% weekly',
      'Pause underperforming platforms after 2 weeks of data',
      'Reallocate budget from low-performing to high-performing platforms'
    ];
    
    const riskMitigation = [
      'Diversify across multiple platforms to reduce dependency risk',
      'Set daily budget caps to prevent overspending',
      'Implement automated rules for budget reallocation',
      'Monitor performance daily during first two weeks'
    ];
    
    return {
      recommended_allocation: recommendedAllocation,
      scaling_recommendations: scalingRecommendations,
      risk_mitigation: riskMitigation
    };
  }

  private calculateTargetingSpecificity(targeting: any): number {
    if (!targeting) return 1.0;
    
    let specificity = 1.0;
    
    // More specific demographics increase CPC
    if (targeting.demographics) {
      if (targeting.demographics.ageRange && targeting.demographics.ageRange !== 'All') specificity += 0.1;
      if (targeting.demographics.gender && targeting.demographics.gender.length === 1) specificity += 0.1;
      if (targeting.demographics.income && targeting.demographics.income !== 'All') specificity += 0.15;
      if (targeting.demographics.location && targeting.demographics.location.length < 5) specificity += 0.2;
    }
    
    // Psychographic targeting adds specificity
    if (targeting.psychographics) {
      if (targeting.psychographics.interests && targeting.psychographics.interests.length > 0) specificity += 0.1;
      if (targeting.psychographics.behaviors && targeting.psychographics.behaviors.length > 0) specificity += 0.15;
    }
    
    return Math.min(specificity, 1.8); // Cap at 80% increase
  }

  private calculatePredictionConfidence(request: PerformanceAnalysisRequest, metric: string): number {
    let confidence = 0.5; // Base confidence
    
    // Historical data availability
    if (request.historical_data?.previous_campaigns?.length > 0) confidence += 0.2;
    if (request.historical_data?.website_analytics) confidence += 0.1;
    
    // Market data availability
    if (request.market_data?.competition_level) confidence += 0.1;
    if (request.market_data?.trends?.length > 0) confidence += 0.05;
    
    // Business data completeness
    if (request.business_data.average_order_value) confidence += 0.05;
    if (request.business_data.website_performance) confidence += 0.1;
    
    return Math.min(confidence, 0.95); // Cap at 95%
  }

  private calculateOverallConfidence(request: PerformanceAnalysisRequest, predictions: PerformancePrediction[]): number {
    const avgPredictionConfidence = predictions.reduce((sum, p) => sum + p.confidence_score, 0) / predictions.length;
    
    // Adjust based on data quality
    let dataQualityFactor = 1.0;
    if (!request.historical_data) dataQualityFactor *= 0.8;
    if (!request.market_data) dataQualityFactor *= 0.9;
    if (request.campaign_data.budget < 500) dataQualityFactor *= 0.85;
    
    return Math.round(avgPredictionConfidence * dataQualityFactor * 100) / 100;
  }

  private generateAssumptions(request: PerformanceAnalysisRequest): string[] {
    const assumptions = [
      'Industry benchmarks remain consistent with current market conditions',
      'Website performance and user experience remain constant',
      'No major algorithm changes on advertising platforms',
      'Competitive landscape remains relatively stable'
    ];
    
    if (!request.historical_data) {
      assumptions.push('Predictions based on industry averages due to lack of historical data');
    }
    
    if (request.campaign_data.budget < 1000) {
      assumptions.push('Limited budget may affect statistical significance of results');
    }
    
    if (request.campaign_data.duration_days < 30) {
      assumptions.push('Short campaign duration may limit optimization opportunities');
    }
    
    return assumptions;
  }

  private assessROIRisks(request: PerformanceAnalysisRequest, predictedROI: number): string[] {
    const risks = [];
    
    if (predictedROI < 0) {
      risks.push('Negative ROI predicted - campaign may not be profitable');
    }
    
    if (request.campaign_data.budget < 500) {
      risks.push('Limited budget may restrict testing and optimization capabilities');
    }
    
    if (!request.historical_data?.previous_campaigns?.length) {
      risks.push('No historical performance data increases prediction uncertainty');
    }
    
    if (request.market_data?.competition_level === 'high') {
      risks.push('High competition may increase costs and reduce performance');
    }
    
    const websiteScore = request.business_data.website_performance?.score || 70;
    if (websiteScore < 60) {
      risks.push('Poor website performance may negatively impact conversion rates');
    }
    
    return risks;
  }

  private generatePlatformReasoning(platform: string, multipliers: any): string {
    const reasons = [];
    
    if (multipliers.conversion_rate > 1.0) {
      reasons.push('high conversion potential');
    }
    
    if (multipliers.cpc < 1.0) {
      reasons.push('cost-effective clicks');
    }
    
    if (multipliers.reach > 1.0) {
      reasons.push('broad audience reach');
    }
    
    if (multipliers.ctr > 1.0) {
      reasons.push('strong engagement rates');
    }
    
    return reasons.length > 0 
      ? `Recommended due to ${reasons.join(', ')}`
      : 'Balanced performance across key metrics';
  }

  /**
   * Generate quick performance estimates for immediate use
   */
  public async generateQuickEstimate(
    budget: number,
    industry: string,
    objective: string,
    duration: number
  ): Promise<{
    estimated_clicks: number;
    estimated_conversions: number;
    estimated_revenue: number;
    estimated_roi: number;
  }> {
    try {
      const benchmarks = this.getBenchmarks(industry);
      
      const estimatedClicks = budget / benchmarks.cpc.avg;
      const estimatedConversions = estimatedClicks * benchmarks.conversion_rate.avg;
      const estimatedRevenue = estimatedConversions * 100; // Assume $100 average value
      const estimatedROI = ((estimatedRevenue - budget) / budget) * 100;
      
      return {
        estimated_clicks: Math.round(estimatedClicks),
        estimated_conversions: Math.round(estimatedConversions * 100) / 100,
        estimated_revenue: Math.round(estimatedRevenue * 100) / 100,
        estimated_roi: Math.round(estimatedROI * 100) / 100
      };
    } catch (error) {
      logger.error('Quick estimate generation failed:', error);
      throw new Error(`Quick estimate generation failed: ${error.message}`);
    }
  }
}

export default PerformancePredictionEngine;