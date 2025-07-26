import { aiService } from '../AIService';
import { WebsiteAnalysis } from '../../../models/ai/WebsiteAnalysis';
import { CampaignRecommendation } from '../../../models/ai/CampaignRecommendation';
import { logger } from '../../../utils/logger';
import { v4 as uuidv4 } from 'uuid';

// Interfaces for A/B testing
export interface TestVariant {
  id: string;
  name: string;
  type: string;
  content: any;
  allocation: number; // Percentage of traffic
  expectedPerformance: {
    ctr: number;
    cpc: number;
    conversionRate: number;
    confidence: number;
  };
}

export interface ABTestStrategy {
  id: string;
  websiteAnalysisId: string;
  testType: 'ad_copy' | 'visual' | 'audience' | 'placement' | 'budget';
  testName: string;
  hypothesis: string;
  variants: TestVariant[];
  testDuration: number; // Days
  budget: number;
  successMetric: string;
  targetAudience?: any;
  statisticalSignificance: number;
  minimumSampleSize: number;
  expectedLift: number;
  riskAssessment: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
    mitigation: string[];
  };
  timeline: {
    setupDays: number;
    testDays: number;
    analysisDays: number;
    totalDays: number;
  };
  recommendations: {
    setup: string[];
    monitoring: string[];
    optimization: string[];
  };
  createdAt: Date;
  metadata: {
    platform: string;
    campaignObjective: string;
    testComplexity: 'simple' | 'moderate' | 'complex';
    estimatedCost: number;
  };
}

export interface ABTestResults {
  id: string;
  testId: string;
  status: 'running' | 'completed' | 'stopped' | 'failed';
  duration: number; // Actual days run
  variants: TestVariantResults[];
  winner?: {
    variantId: string;
    improvement: number;
    confidence: number;
    significance: number;
  };
  insights: {
    keyFindings: string[];
    recommendations: string[];
    nextSteps: string[];
  };
  performance: {
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
    totalSpend: number;
    overallCTR: number;
    overallCPC: number;
    overallConversionRate: number;
  };
  statisticalAnalysis: {
    pValue: number;
    confidenceInterval: number;
    sampleSizeAchieved: boolean;
    testPower: number;
  };
  completedAt?: Date;
  analyzedAt: Date;
}

export interface TestVariantResults {
  variantId: string;
  name: string;
  performance: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    ctr: number;
    cpc: number;
    conversionRate: number;
    roas: number;
  };
  improvement: number; // Percentage vs control
  confidence: number;
  isWinner: boolean;
  isStatisticallySignificant: boolean;
}

export class ABTestingService {
  private aiService: AIService;

  constructor() {
    this.aiService = aiService;
  }

  /**
   * Create A/B testing strategy
   */
  async createABTestStrategy(
    websiteAnalysisId: string,
    testType: 'ad_copy' | 'visual' | 'audience' | 'placement' | 'budget',
    variants: any[],
    testDuration: number,
    budget: number,
    successMetric: string,
    targetAudience?: any
  ): Promise<ABTestStrategy> {
    try {
      logger.info('Creating A/B test strategy', {
        websiteAnalysisId,
        testType,
        variantCount: variants.length,
        testDuration
      });

      // Get website analysis data
      const websiteAnalysis = await WebsiteAnalysis.findById(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Build AI prompt for A/B test strategy
      const prompt = this.buildABTestPrompt(
        websiteAnalysis,
        testType,
        variants,
        testDuration,
        budget,
        successMetric,
        targetAudience
      );

      // Generate A/B test strategy using AI
      const aiResponse = await this.aiService.generateContent(prompt, {
        temperature: 0.6,
        maxTokens: 2000,
        model: 'gpt-4'
      });

      // Parse AI response
      const strategyData = this.parseABTestResponse(aiResponse);

      // Create A/B test strategy
      const abTestStrategy: ABTestStrategy = {
        id: uuidv4(),
        websiteAnalysisId,
        testType,
        testName: strategyData.testName,
        hypothesis: strategyData.hypothesis,
        variants: this.processVariants(variants, strategyData.variantAnalysis),
        testDuration,
        budget,
        successMetric,
        targetAudience,
        statisticalSignificance: strategyData.statisticalSignificance || 0.95,
        minimumSampleSize: strategyData.minimumSampleSize,
        expectedLift: strategyData.expectedLift,
        riskAssessment: strategyData.riskAssessment,
        timeline: strategyData.timeline,
        recommendations: strategyData.recommendations,
        createdAt: new Date(),
        metadata: {
          platform: strategyData.platform || 'multi-platform',
          campaignObjective: strategyData.campaignObjective || 'conversions',
          testComplexity: this.assessTestComplexity(testType, variants.length),
          estimatedCost: this.calculateEstimatedCost(budget, testDuration, variants.length)
        }
      };

      // Save to database
      await this.saveABTestStrategy(abTestStrategy);

      logger.info('A/B test strategy created successfully', {
        id: abTestStrategy.id,
        testType: abTestStrategy.testType,
        variantCount: abTestStrategy.variants.length
      });

      return abTestStrategy;
    } catch (error) {
      logger.error('Error creating A/B test strategy', {
        error: error.message,
        websiteAnalysisId,
        testType
      });
      throw error;
    }
  }

  /**
   * Get A/B test results and analysis
   */
  async getTestResults(testId: string): Promise<ABTestResults | null> {
    try {
      logger.info('Getting A/B test results', { testId });

      // Get test strategy from database
      const testStrategy = await this.getABTestStrategy(testId);
      if (!testStrategy) {
        return null;
      }

      // Get performance data (this would come from ad platforms)
      const performanceData = await this.getTestPerformanceData(testId);

      // Analyze results using AI
      const analysisPrompt = this.buildResultsAnalysisPrompt(testStrategy, performanceData);
      const aiResponse = await this.aiService.generateContent(analysisPrompt, {
        temperature: 0.4,
        maxTokens: 1500,
        model: 'gpt-4'
      });

      const analysisData = this.parseResultsAnalysis(aiResponse);

      // Create test results
      const testResults: ABTestResults = {
        id: uuidv4(),
        testId,
        status: performanceData.status,
        duration: performanceData.actualDuration,
        variants: this.processVariantResults(performanceData.variants),
        winner: analysisData.winner,
        insights: analysisData.insights,
        performance: performanceData.overall,
        statisticalAnalysis: analysisData.statisticalAnalysis,
        completedAt: performanceData.completedAt,
        analyzedAt: new Date()
      };

      // Save results to database
      await this.saveTestResults(testResults);

      return testResults;
    } catch (error) {
      logger.error('Error getting A/B test results', {
        error: error.message,
        testId
      });
      throw error;
    }
  }

  /**
   * Generate A/B test recommendations based on historical data
   */
  async generateTestRecommendations(
    websiteAnalysisId: string,
    campaignObjective: string,
    platform: string,
    budget: number
  ): Promise<any[]> {
    try {
      logger.info('Generating A/B test recommendations', {
        websiteAnalysisId,
        campaignObjective,
        platform
      });

      // Get website analysis
      const websiteAnalysis = await WebsiteAnalysis.findById(websiteAnalysisId);
      if (!websiteAnalysis) {
        throw new Error('Website analysis not found');
      }

      // Get historical test data
      const historicalTests = await this.getHistoricalTestData(websiteAnalysisId);

      // Build AI prompt for test recommendations
      const prompt = this.buildTestRecommendationsPrompt(
        websiteAnalysis,
        campaignObjective,
        platform,
        budget,
        historicalTests
      );

      // Generate recommendations using AI
      const aiResponse = await this.aiService.generateContent(prompt, {
        temperature: 0.7,
        maxTokens: 1500,
        model: 'gpt-4'
      });

      const recommendations = this.parseTestRecommendations(aiResponse);

      return recommendations;
    } catch (error) {
      logger.error('Error generating A/B test recommendations', {
        error: error.message,
        websiteAnalysisId
      });
      throw error;
    }
  }

  /**
   * Build AI prompt for A/B test strategy
   */
  private buildABTestPrompt(
    websiteAnalysis: any,
    testType: string,
    variants: any[],
    testDuration: number,
    budget: number,
    successMetric: string,
    targetAudience?: any
  ): string {
    const analysisData = websiteAnalysis.analysis;
    
    return `
Create a comprehensive A/B testing strategy for a ${testType} test.

WEBSITE ANALYSIS:
- Business Type: ${analysisData.businessType}
- Industry: ${analysisData.industry}
- Target Audience: ${analysisData.targetAudience}
- Conversion Goals: ${JSON.stringify(analysisData.conversionGoals)}
- Current Performance: ${JSON.stringify(analysisData.currentPerformance)}

TEST PARAMETERS:
- Test Type: ${testType}
- Variants: ${JSON.stringify(variants)}
- Test Duration: ${testDuration} days
- Budget: $${budget}
- Success Metric: ${successMetric}
- Target Audience: ${targetAudience ? JSON.stringify(targetAudience) : 'Use website analysis data'}

Create a strategy that includes:
1. Clear hypothesis and test objectives
2. Variant analysis with expected performance
3. Statistical requirements and sample size
4. Risk assessment and mitigation
5. Timeline and recommendations
6. Success criteria and measurement plan

Return the response in this JSON format:
{
  "testName": "descriptive test name",
  "hypothesis": "clear hypothesis statement",
  "variantAnalysis": [
    {
      "variantId": "variant_id",
      "expectedCTR": 0.025,
      "expectedCPC": 1.50,
      "expectedConversionRate": 0.03,
      "confidence": 0.75,
      "reasoning": "why this variant might perform well"
    }
  ],
  "statisticalSignificance": 0.95,
  "minimumSampleSize": 1000,
  "expectedLift": 0.15,
  "riskAssessment": {
    "level": "medium",
    "factors": ["factor1", "factor2"],
    "mitigation": ["mitigation1", "mitigation2"]
  },
  "timeline": {
    "setupDays": 2,
    "testDays": ${testDuration},
    "analysisDays": 3,
    "totalDays": ${testDuration + 5}
  },
  "recommendations": {
    "setup": ["setup recommendation 1"],
    "monitoring": ["monitoring recommendation 1"],
    "optimization": ["optimization recommendation 1"]
  },
  "platform": "platform name",
  "campaignObjective": "objective"
}
`;
  }

  /**
   * Build AI prompt for results analysis
   */
  private buildResultsAnalysisPrompt(testStrategy: ABTestStrategy, performanceData: any): string {
    return `
Analyze the A/B test results and provide insights.

TEST STRATEGY:
- Test Name: ${testStrategy.testName}
- Hypothesis: ${testStrategy.hypothesis}
- Test Type: ${testStrategy.testType}
- Success Metric: ${testStrategy.successMetric}
- Expected Lift: ${testStrategy.expectedLift}

PERFORMANCE DATA:
${JSON.stringify(performanceData, null, 2)}

Provide analysis including:
1. Statistical significance assessment
2. Winner identification (if any)
3. Key insights and learnings
4. Recommendations for next steps
5. Performance interpretation

Return the response in this JSON format:
{
  "winner": {
    "variantId": "winning_variant_id",
    "improvement": 0.25,
    "confidence": 0.95,
    "significance": 0.02
  },
  "insights": {
    "keyFindings": ["finding1", "finding2"],
    "recommendations": ["recommendation1", "recommendation2"],
    "nextSteps": ["step1", "step2"]
  },
  "statisticalAnalysis": {
    "pValue": 0.02,
    "confidenceInterval": 0.95,
    "sampleSizeAchieved": true,
    "testPower": 0.80
  }
}
`;
  }

  /**
   * Build AI prompt for test recommendations
   */
  private buildTestRecommendationsPrompt(
    websiteAnalysis: any,
    campaignObjective: string,
    platform: string,
    budget: number,
    historicalTests: any[]
  ): string {
    const analysisData = websiteAnalysis.analysis;
    
    return `
Generate A/B testing recommendations based on website analysis and historical data.

WEBSITE ANALYSIS:
- Business Type: ${analysisData.businessType}
- Industry: ${analysisData.industry}
- Current Performance: ${JSON.stringify(analysisData.currentPerformance)}
- Optimization Opportunities: ${JSON.stringify(analysisData.optimizationOpportunities)}

CAMPAIGN CONTEXT:
- Objective: ${campaignObjective}
- Platform: ${platform}
- Budget: $${budget}

HISTORICAL TEST DATA:
${JSON.stringify(historicalTests, null, 2)}

Recommend 3-5 high-impact A/B tests that:
1. Address key optimization opportunities
2. Are appropriate for the budget and platform
3. Have high potential for meaningful results
4. Build on historical learnings
5. Align with campaign objectives

Return the response in this JSON format:
{
  "recommendations": [
    {
      "testType": "ad_copy",
      "priority": "high",
      "hypothesis": "test hypothesis",
      "expectedImpact": "high",
      "estimatedLift": 0.20,
      "requiredBudget": 1000,
      "duration": 14,
      "complexity": "simple",
      "reasoning": "why this test is recommended",
      "variants": ["variant description 1", "variant description 2"]
    }
  ]
}
`;
  }

  /**
   * Process variants with AI analysis
   */
  private processVariants(variants: any[], variantAnalysis: any[]): TestVariant[] {
    return variants.map((variant, index) => {
      const analysis = variantAnalysis[index] || {};
      
      return {
        id: variant.id || `variant-${index + 1}`,
        name: variant.name || `Variant ${index + 1}`,
        type: variant.type || 'test',
        content: variant.content || variant,
        allocation: variant.allocation || Math.floor(100 / variants.length),
        expectedPerformance: {
          ctr: analysis.expectedCTR || 0.02,
          cpc: analysis.expectedCPC || 1.50,
          conversionRate: analysis.expectedConversionRate || 0.025,
          confidence: analysis.confidence || 0.7
        }
      };
    });
  }

  /**
   * Process variant results
   */
  private processVariantResults(variantData: any[]): TestVariantResults[] {
    return variantData.map(variant => ({
      variantId: variant.id,
      name: variant.name,
      performance: {
        impressions: variant.impressions || 0,
        clicks: variant.clicks || 0,
        conversions: variant.conversions || 0,
        spend: variant.spend || 0,
        ctr: variant.ctr || 0,
        cpc: variant.cpc || 0,
        conversionRate: variant.conversionRate || 0,
        roas: variant.roas || 0
      },
      improvement: variant.improvement || 0,
      confidence: variant.confidence || 0,
      isWinner: variant.isWinner || false,
      isStatisticallySignificant: variant.isStatisticallySignificant || false
    }));
  }

  /**
   * Assess test complexity
   */
  private assessTestComplexity(testType: string, variantCount: number): 'simple' | 'moderate' | 'complex' {
    if (variantCount <= 2 && ['ad_copy', 'visual'].includes(testType)) {
      return 'simple';
    } else if (variantCount <= 4 && ['audience', 'placement'].includes(testType)) {
      return 'moderate';
    } else {
      return 'complex';
    }
  }

  /**
   * Calculate estimated cost
   */
  private calculateEstimatedCost(budget: number, duration: number, variantCount: number): number {
    // Add 20% buffer for setup and analysis costs
    const setupCost = budget * 0.1;
    const analysisCost = budget * 0.1;
    return budget + setupCost + analysisCost;
  }

  /**
   * Parse AI response for A/B test strategy
   */
  private parseABTestResponse(aiResponse: string): any {
    try {
      const parsed = JSON.parse(aiResponse);
      
      // Validate required fields
      if (!parsed.testName || !parsed.hypothesis) {
        throw new Error('Invalid A/B test response format');
      }

      return {
        testName: parsed.testName,
        hypothesis: parsed.hypothesis,
        variantAnalysis: parsed.variantAnalysis || [],
        statisticalSignificance: parsed.statisticalSignificance || 0.95,
        minimumSampleSize: parsed.minimumSampleSize || 1000,
        expectedLift: parsed.expectedLift || 0.15,
        riskAssessment: parsed.riskAssessment || {
          level: 'medium',
          factors: ['Limited historical data'],
          mitigation: ['Monitor closely', 'Start with smaller budget']
        },
        timeline: parsed.timeline || {
          setupDays: 2,
          testDays: 14,
          analysisDays: 3,
          totalDays: 19
        },
        recommendations: parsed.recommendations || {
          setup: ['Set up proper tracking'],
          monitoring: ['Check daily performance'],
          optimization: ['Wait for statistical significance']
        },
        platform: parsed.platform || 'multi-platform',
        campaignObjective: parsed.campaignObjective || 'conversions'
      };
    } catch (error) {
      logger.error('Error parsing A/B test response', { error: error.message });
      throw new Error('Failed to parse AI response for A/B test strategy');
    }
  }

  /**
   * Parse results analysis
   */
  private parseResultsAnalysis(aiResponse: string): any {
    try {
      const parsed = JSON.parse(aiResponse);
      
      return {
        winner: parsed.winner,
        insights: parsed.insights || {
          keyFindings: [],
          recommendations: [],
          nextSteps: []
        },
        statisticalAnalysis: parsed.statisticalAnalysis || {
          pValue: 0.05,
          confidenceInterval: 0.95,
          sampleSizeAchieved: false,
          testPower: 0.80
        }
      };
    } catch (error) {
      logger.error('Error parsing results analysis', { error: error.message });
      throw new Error('Failed to parse AI response for results analysis');
    }
  }

  /**
   * Parse test recommendations
   */
  private parseTestRecommendations(aiResponse: string): any[] {
    try {
      const parsed = JSON.parse(aiResponse);
      return parsed.recommendations || [];
    } catch (error) {
      logger.error('Error parsing test recommendations', { error: error.message });
      return [];
    }
  }

  /**
   * Save A/B test strategy to database
   */
  private async saveABTestStrategy(strategy: ABTestStrategy): Promise<void> {
    try {
      await CampaignRecommendation.create({
        id: strategy.id,
        userId: '', // This should be set from the request context
        websiteAnalysisId: strategy.websiteAnalysisId,
        type: 'ab_test_strategy',
        data: strategy,
        confidence: 0.8,
        status: 'generated',
        createdAt: strategy.createdAt,
        updatedAt: strategy.createdAt
      });
    } catch (error) {
      logger.error('Error saving A/B test strategy', {
        error: error.message,
        id: strategy.id
      });
      throw error;
    }
  }

  /**
   * Save test results to database
   */
  private async saveTestResults(results: ABTestResults): Promise<void> {
    try {
      await CampaignRecommendation.create({
        id: results.id,
        userId: '', // This should be set from the request context
        websiteAnalysisId: '', // Get from test strategy
        type: 'ab_test_results',
        data: results,
        confidence: results.statisticalAnalysis.confidenceInterval,
        status: 'completed',
        createdAt: results.analyzedAt,
        updatedAt: results.analyzedAt
      });
    } catch (error) {
      logger.error('Error saving test results', {
        error: error.message,
        id: results.id
      });
      throw error;
    }
  }

  /**
   * Get A/B test strategy from database
   */
  private async getABTestStrategy(testId: string): Promise<ABTestStrategy | null> {
    try {
      const recommendation = await CampaignRecommendation.findById(testId);
      if (!recommendation || recommendation.type !== 'ab_test_strategy') {
        return null;
      }
      return recommendation.data as ABTestStrategy;
    } catch (error) {
      logger.error('Error getting A/B test strategy', {
        error: error.message,
        testId
      });
      return null;
    }
  }

  /**
   * Get test performance data (mock implementation)
   */
  private async getTestPerformanceData(testId: string): Promise<any> {
    // This would integrate with actual ad platform APIs
    // For now, return mock data
    return {
      status: 'completed',
      actualDuration: 14,
      variants: [
        {
          id: 'variant-1',
          name: 'Control',
          impressions: 10000,
          clicks: 250,
          conversions: 15,
          spend: 375,
          ctr: 0.025,
          cpc: 1.50,
          conversionRate: 0.06,
          roas: 2.4,
          improvement: 0,
          confidence: 1.0,
          isWinner: false,
          isStatisticallySignificant: true
        },
        {
          id: 'variant-2',
          name: 'Test Variant',
          impressions: 10000,
          clicks: 320,
          conversions: 22,
          spend: 384,
          ctr: 0.032,
          cpc: 1.20,
          conversionRate: 0.069,
          roas: 3.1,
          improvement: 0.28,
          confidence: 0.95,
          isWinner: true,
          isStatisticallySignificant: true
        }
      ],
      overall: {
        totalImpressions: 20000,
        totalClicks: 570,
        totalConversions: 37,
        totalSpend: 759,
        overallCTR: 0.0285,
        overallCPC: 1.33,
        overallConversionRate: 0.065
      },
      completedAt: new Date()
    };
  }

  /**
   * Get historical test data
   */
  private async getHistoricalTestData(websiteAnalysisId: string): Promise<any[]> {
    try {
      const historicalTests = await CampaignRecommendation.findByWebsiteAnalysis(websiteAnalysisId);
      const filteredTests = historicalTests
        .filter(test => test.type === 'ab_test_results')
        .slice(0, 10)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      return filteredTests.map(test => test.data);
    } catch (error) {
      logger.error('Error getting historical test data', {
        error: error.message,
        websiteAnalysisId
      });
      return [];
    }
  }
}