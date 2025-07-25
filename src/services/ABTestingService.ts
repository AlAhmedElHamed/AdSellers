import { PrismaClient } from '@prisma/client';
import { AIServiceManager } from './ai/AIServiceManager';
import { logger } from '../utils/logger';

interface TestHypothesis {
  id: string;
  name: string;
  description: string;
  metric: string;
  expectedImprovement: number;
  confidence: number;
  testType: 'copy' | 'creative' | 'targeting' | 'budget';
}

interface TestVariant {
  id: string;
  name: string;
  description: string;
  configuration: Record<string, any>;
  weight: number; // Traffic allocation percentage
}

interface ABTest {
  id: string;
  name: string;
  hypothesis: TestHypothesis;
  variants: TestVariant[];
  status: 'draft' | 'running' | 'paused' | 'completed' | 'cancelled';
  startDate: Date;
  endDate?: Date;
  sampleSize: number;
  requiredSampleSize: number;
  statisticalPower: number;
  significanceLevel: number;
  currentSignificance?: number;
  winnerPrediction?: {
    variantId: string;
    probability: number;
    confidence: number;
  };
  results?: TestResults;
}

interface TestResults {
  winner: string;
  improvement: number;
  confidence: number;
  pValue: number;
  insights: string[];
  recommendations: string[];
}

interface TestMetrics {
  variantId: string;
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
}

export class ABTestingService {
  private prisma: PrismaClient;
  private aiService: AIServiceManager;

  constructor() {
    this.prisma = new PrismaClient();
    this.aiService = AIServiceManager.getInstance();
  }

  // Task 8.3.1: Automated test strategy generation
  async generateTestStrategy(campaignId: string, testType: string): Promise<{
    hypotheses: TestHypothesis[];
    recommendedTest: ABTest;
    estimatedDuration: number;
  }> {
    try {
      // Get campaign data for context
      const campaign = await this.prisma.campaign.findUnique({
        where: { id: campaignId },
        include: {
          analysis: true,
          recommendations: true
        }
      });

      if (!campaign) {
        throw new Error('Campaign not found');
      }

      // Generate test hypotheses using AI
      const hypotheses = await this.generateTestHypotheses(campaign, testType);
      
      // Select the best hypothesis
      const bestHypothesis = hypotheses[0];
      
      // Calculate statistical requirements
      const { sampleSize, duration } = await this.calculateStatisticalRequirements(
        bestHypothesis.expectedImprovement,
        0.05, // significance level
        0.8   // statistical power
      );

      // Generate test variants
      const variants = await this.generateTestVariants(bestHypothesis, campaign);

      const recommendedTest: ABTest = {
        id: `test_${Date.now()}`,
        name: `${bestHypothesis.name} Test`,
        hypothesis: bestHypothesis,
        variants,
        status: 'draft',
        startDate: new Date(),
        sampleSize: 0,
        requiredSampleSize: sampleSize,
        statisticalPower: 0.8,
        significanceLevel: 0.05
      };

      return {
        hypotheses,
        recommendedTest,
        estimatedDuration: duration
      };
    } catch (error) {
      logger.error('Error generating test strategy:', error);
      throw error;
    }
  }

  private async generateTestHypotheses(campaign: any, testType: string): Promise<TestHypothesis[]> {
    const prompt = `
      Based on this campaign data, generate 3 A/B test hypotheses for ${testType} testing:
      
      Campaign: ${campaign.name}
      Industry: ${campaign.analysis?.industry || 'Unknown'}
      Current Performance: ${JSON.stringify(campaign.analysis?.performanceMetrics || {})}
      
      Generate hypotheses that:
      1. Are specific and measurable
      2. Have realistic expected improvements
      3. Address potential performance gaps
      4. Are suitable for ${testType} testing
      
      Return as JSON array with: id, name, description, metric, expectedImprovement, confidence, testType
    `;

    const response = await this.aiService.generateContent(prompt, 'hypothesis-generation');
    
    try {
      const hypotheses = JSON.parse(response);
      return hypotheses.map((h: any, index: number) => ({
        ...h,
        id: `hyp_${Date.now()}_${index}`,
        testType
      }));
    } catch (error) {
      // Fallback hypotheses
      return this.getDefaultHypotheses(testType);
    }
  }

  private getDefaultHypotheses(testType: string): TestHypothesis[] {
    const baseHypotheses = {
      copy: [
        {
          id: `hyp_${Date.now()}_1`,
          name: 'Emotional vs Rational Headlines',
          description: 'Testing emotional appeal headlines against rational benefit-focused headlines',
          metric: 'click_through_rate',
          expectedImprovement: 15,
          confidence: 0.7,
          testType: 'copy' as const
        }
      ],
      creative: [
        {
          id: `hyp_${Date.now()}_1`,
          name: 'Product vs Lifestyle Images',
          description: 'Testing product-focused images against lifestyle/contextual images',
          metric: 'conversion_rate',
          expectedImprovement: 20,
          confidence: 0.75,
          testType: 'creative' as const
        }
      ],
      targeting: [
        {
          id: `hyp_${Date.now()}_1`,
          name: 'Broad vs Narrow Targeting',
          description: 'Testing broad audience targeting against narrow, specific targeting',
          metric: 'cost_per_acquisition',
          expectedImprovement: 25,
          confidence: 0.8,
          testType: 'targeting' as const
        }
      ],
      budget: [
        {
          id: `hyp_${Date.now()}_1`,
          name: 'Even vs Performance-Based Budget',
          description: 'Testing even budget distribution against performance-weighted allocation',
          metric: 'return_on_ad_spend',
          expectedImprovement: 18,
          confidence: 0.72,
          testType: 'budget' as const
        }
      ]
    };

    return baseHypotheses[testType as keyof typeof baseHypotheses] || baseHypotheses.copy;
  }

  private async generateTestVariants(hypothesis: TestHypothesis, campaign: any): Promise<TestVariant[]> {
    const prompt = `
      Generate 2-3 test variants for this hypothesis:
      
      Hypothesis: ${hypothesis.description}
      Test Type: ${hypothesis.testType}
      Campaign Context: ${campaign.name}
      
      Create variants that:
      1. Have clear differences
      2. Are implementable
      3. Test the hypothesis effectively
      
      Return as JSON array with: id, name, description, configuration, weight
    `;

    const response = await this.aiService.generateContent(prompt, 'variant-generation');
    
    try {
      const variants = JSON.parse(response);
      return variants.map((v: any, index: number) => ({
        ...v,
        id: `var_${Date.now()}_${index}`,
        weight: 100 / variants.length // Equal distribution
      }));
    } catch (error) {
      // Fallback variants
      return [
        {
          id: `var_${Date.now()}_control`,
          name: 'Control',
          description: 'Current campaign configuration',
          configuration: { type: 'control' },
          weight: 50
        },
        {
          id: `var_${Date.now()}_variant`,
          name: 'Variant A',
          description: 'Test variation',
          configuration: { type: 'variant' },
          weight: 50
        }
      ];
    }
  }

  // Task 8.3.2: Statistical significance monitoring
  async monitorTestSignificance(testId: string): Promise<{
    currentSignificance: number;
    isSignificant: boolean;
    shouldStop: boolean;
    confidence: number;
    sampleSize: number;
    estimatedTimeToSignificance?: number;
  }> {
    try {
      // Get test metrics
      const metrics = await this.getTestMetrics(testId);
      
      if (metrics.length < 2) {
        return {
          currentSignificance: 0,
          isSignificant: false,
          shouldStop: false,
          confidence: 0,
          sampleSize: 0
        };
      }

      // Calculate statistical significance
      const significance = this.calculateStatisticalSignificance(metrics);
      const isSignificant = significance.pValue < 0.05;
      
      // Check early stopping rules
      const shouldStop = this.shouldStopEarly(metrics, significance);
      
      // Estimate time to significance if not yet significant
      const estimatedTime = !isSignificant ? 
        this.estimateTimeToSignificance(metrics) : undefined;

      return {
        currentSignificance: significance.pValue,
        isSignificant,
        shouldStop,
        confidence: significance.confidence,
        sampleSize: metrics.reduce((sum, m) => sum + m.impressions, 0),
        estimatedTimeToSignificance: estimatedTime
      };
    } catch (error) {
      logger.error('Error monitoring test significance:', error);
      throw error;
    }
  }

  private async getTestMetrics(testId: string): Promise<TestMetrics[]> {
    // This would typically fetch from your analytics/tracking system
    // For now, return mock data
    return [
      {
        variantId: 'control',
        impressions: 10000,
        clicks: 300,
        conversions: 30,
        cost: 1500,
        ctr: 3.0,
        cpc: 5.0,
        cpa: 50.0,
        roas: 2.0
      },
      {
        variantId: 'variant_a',
        impressions: 10000,
        clicks: 350,
        conversions: 38,
        cost: 1600,
        ctr: 3.5,
        cpc: 4.57,
        cpa: 42.1,
        roas: 2.4
      }
    ];
  }

  private calculateStatisticalSignificance(metrics: TestMetrics[]): {
    pValue: number;
    confidence: number;
    effect: number;
  } {
    if (metrics.length !== 2) {
      return { pValue: 1, confidence: 0, effect: 0 };
    }

    const [control, variant] = metrics;
    
    // Calculate conversion rates
    const controlRate = control.conversions / control.impressions;
    const variantRate = variant.conversions / variant.impressions;
    
    // Calculate pooled standard error
    const pooledRate = (control.conversions + variant.conversions) / 
                      (control.impressions + variant.impressions);
    const se = Math.sqrt(pooledRate * (1 - pooledRate) * 
                        (1/control.impressions + 1/variant.impressions));
    
    // Calculate z-score
    const zScore = Math.abs(variantRate - controlRate) / se;
    
    // Calculate p-value (two-tailed test)
    const pValue = 2 * (1 - this.normalCDF(zScore));
    
    // Calculate effect size
    const effect = ((variantRate - controlRate) / controlRate) * 100;
    
    return {
      pValue,
      confidence: (1 - pValue) * 100,
      effect
    };
  }

  private normalCDF(x: number): number {
    // Approximation of the cumulative distribution function for standard normal
    return 0.5 * (1 + this.erf(x / Math.sqrt(2)));
  }

  private erf(x: number): number {
    // Approximation of the error function
    const a1 =  0.254829592;
    const a2 = -0.284496736;
    const a3 =  1.421413741;
    const a4 = -1.453152027;
    const a5 =  1.061405429;
    const p  =  0.3275911;

    const sign = x >= 0 ? 1 : -1;
    x = Math.abs(x);

    const t = 1.0 / (1.0 + p * x);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

    return sign * y;
  }

  private shouldStopEarly(metrics: TestMetrics[], significance: any): boolean {
    // Early stopping rules
    const totalSample = metrics.reduce((sum, m) => sum + m.impressions, 0);
    const minSampleSize = 1000; // Minimum sample size before considering early stop
    
    if (totalSample < minSampleSize) {
      return false;
    }

    // Stop if highly significant (p < 0.01) and effect size > 10%
    if (significance.pValue < 0.01 && Math.abs(significance.effect) > 10) {
      return true;
    }

    // Stop if very large sample and no significance
    if (totalSample > 100000 && significance.pValue > 0.2) {
      return true;
    }

    return false;
  }

  private estimateTimeToSignificance(metrics: TestMetrics[]): number {
    const currentSample = metrics.reduce((sum, m) => sum + m.impressions, 0);
    const dailyTraffic = currentSample / 7; // Assume 7 days of data
    const requiredSample = 10000; // Estimated required sample
    
    const remainingSample = Math.max(0, requiredSample - currentSample);
    return Math.ceil(remainingSample / dailyTraffic);
  }

  // Task 8.3.3: Winner prediction algorithms
  async predictWinner(testId: string): Promise<{
    prediction: {
      variantId: string;
      probability: number;
      confidence: number;
    };
    reasoning: string[];
    riskAssessment: {
      level: 'low' | 'medium' | 'high';
      factors: string[];
    };
  }> {
    try {
      const metrics = await this.getTestMetrics(testId);
      
      if (metrics.length < 2) {
        throw new Error('Insufficient data for prediction');
      }

      // Calculate performance scores for each variant
      const scores = metrics.map(metric => ({
        variantId: metric.variantId,
        score: this.calculatePerformanceScore(metric),
        metrics: metric
      }));

      // Find the best performing variant
      const winner = scores.reduce((best, current) => 
        current.score > best.score ? current : best
      );

      // Calculate prediction confidence based on sample size and effect size
      const confidence = this.calculatePredictionConfidence(metrics, winner);
      
      // Calculate probability of being the true winner
      const probability = this.calculateWinProbability(metrics, winner.variantId);

      // Generate reasoning
      const reasoning = this.generatePredictionReasoning(winner, scores);
      
      // Assess risk
      const riskAssessment = this.assessPredictionRisk(metrics, winner);

      return {
        prediction: {
          variantId: winner.variantId,
          probability,
          confidence
        },
        reasoning,
        riskAssessment
      };
    } catch (error) {
      logger.error('Error predicting winner:', error);
      throw error;
    }
  }

  private calculatePerformanceScore(metric: TestMetrics): number {
    // Weighted score based on multiple metrics
    const ctrWeight = 0.3;
    const conversionWeight = 0.4;
    const roasWeight = 0.3;
    
    // Normalize metrics (assuming baseline values)
    const normalizedCTR = metric.ctr / 3.0; // 3% baseline CTR
    const normalizedConversion = (metric.conversions / metric.impressions) / 0.03; // 3% baseline conversion
    const normalizedROAS = metric.roas / 2.0; // 2.0 baseline ROAS
    
    return (normalizedCTR * ctrWeight) + 
           (normalizedConversion * conversionWeight) + 
           (normalizedROAS * roasWeight);
  }

  private calculatePredictionConfidence(metrics: TestMetrics[], winner: any): number {
    const totalSample = metrics.reduce((sum, m) => sum + m.impressions, 0);
    const effectSize = Math.abs(winner.score - 1.0); // Difference from baseline
    
    // Base confidence on sample size and effect size
    let confidence = Math.min(90, (totalSample / 1000) * 10); // Max 90% confidence
    confidence *= Math.min(1.5, effectSize); // Boost for larger effects
    
    return Math.max(10, Math.min(95, confidence));
  }

  private calculateWinProbability(metrics: TestMetrics[], winnerVariantId: string): number {
    // Simplified Bayesian approach
    const winner = metrics.find(m => m.variantId === winnerVariantId);
    const others = metrics.filter(m => m.variantId !== winnerVariantId);
    
    if (!winner || others.length === 0) {
      return 50;
    }

    const winnerRate = winner.conversions / winner.impressions;
    const avgOtherRate = others.reduce((sum, m) => sum + (m.conversions / m.impressions), 0) / others.length;
    
    const improvement = (winnerRate - avgOtherRate) / avgOtherRate;
    
    // Convert improvement to probability (simplified)
    return Math.max(50, Math.min(95, 50 + (improvement * 100)));
  }

  private generatePredictionReasoning(winner: any, scores: any[]): string[] {
    const reasoning = [];
    
    reasoning.push(`${winner.variantId} shows the highest performance score of ${winner.score.toFixed(2)}`);
    
    if (winner.metrics.ctr > 3.5) {
      reasoning.push(`Strong click-through rate of ${winner.metrics.ctr}%`);
    }
    
    if (winner.metrics.roas > 2.5) {
      reasoning.push(`Excellent return on ad spend of ${winner.metrics.roas}x`);
    }
    
    const conversionRate = (winner.metrics.conversions / winner.metrics.impressions) * 100;
    if (conversionRate > 3.5) {
      reasoning.push(`High conversion rate of ${conversionRate.toFixed(2)}%`);
    }
    
    return reasoning;
  }

  private assessPredictionRisk(metrics: TestMetrics[], winner: any): {
    level: 'low' | 'medium' | 'high';
    factors: string[];
  } {
    const factors = [];
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    
    const totalSample = metrics.reduce((sum, m) => sum + m.impressions, 0);
    
    if (totalSample < 5000) {
      factors.push('Small sample size may lead to unreliable results');
      riskLevel = 'high';
    } else if (totalSample < 10000) {
      factors.push('Moderate sample size - consider running longer');
      riskLevel = 'medium';
    }
    
    const performanceDiff = Math.abs(winner.score - 1.0);
    if (performanceDiff < 0.1) {
      factors.push('Small performance difference between variants');
      riskLevel = riskLevel === 'high' ? 'high' : 'medium';
    }
    
    if (factors.length === 0) {
      factors.push('Low risk - sufficient data and clear performance difference');
    }
    
    return { level: riskLevel, factors };
  }

  // Task 8.3.4: Test result interpretation
  async interpretTestResults(testId: string): Promise<TestResults> {
    try {
      const metrics = await this.getTestMetrics(testId);
      const significance = this.calculateStatisticalSignificance(metrics);
      const prediction = await this.predictWinner(testId);
      
      // Generate insights using AI
      const insights = await this.generateTestInsights(metrics, significance, prediction);
      
      // Generate actionable recommendations
      const recommendations = await this.generateActionableRecommendations(metrics, prediction);
      
      return {
        winner: prediction.prediction.variantId,
        improvement: significance.effect,
        confidence: prediction.prediction.confidence,
        pValue: significance.pValue,
        insights,
        recommendations
      };
    } catch (error) {
      logger.error('Error interpreting test results:', error);
      throw error;
    }
  }

  private async generateTestInsights(metrics: TestMetrics[], significance: any, prediction: any): Promise<string[]> {
    const prompt = `
      Analyze these A/B test results and provide key insights:
      
      Metrics: ${JSON.stringify(metrics)}
      Statistical Significance: p-value = ${significance.pValue}, effect = ${significance.effect}%
      Winner Prediction: ${prediction.prediction.variantId} (${prediction.prediction.probability}% probability)
      
      Provide 3-5 key insights about:
      1. Performance differences
      2. Statistical validity
      3. Business implications
      4. Unexpected findings
      
      Return as JSON array of strings.
    `;

    const response = await this.aiService.generateContent(prompt, 'test-insights');
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return [
        `${prediction.prediction.variantId} outperformed other variants`,
        `Statistical significance: ${significance.pValue < 0.05 ? 'Achieved' : 'Not achieved'}`,
        `Effect size: ${significance.effect.toFixed(1)}% improvement`,
        `Sample size: ${metrics.reduce((sum, m) => sum + m.impressions, 0).toLocaleString()} impressions`
      ];
    }
  }

  private async generateActionableRecommendations(metrics: TestMetrics[], prediction: any): Promise<string[]> {
    const prompt = `
      Based on these A/B test results, provide actionable recommendations:
      
      Winner: ${prediction.prediction.variantId}
      Confidence: ${prediction.prediction.confidence}%
      Risk Level: ${prediction.riskAssessment.level}
      
      Provide 3-5 specific, actionable recommendations for:
      1. Implementation decisions
      2. Future testing opportunities
      3. Optimization strategies
      4. Risk mitigation
      
      Return as JSON array of strings.
    `;

    const response = await this.aiService.generateContent(prompt, 'test-recommendations');
    
    try {
      return JSON.parse(response);
    } catch (error) {
      return [
        `Implement ${prediction.prediction.variantId} as the new default`,
        'Monitor performance closely for the first week after implementation',
        'Plan follow-up tests to optimize further',
        'Document learnings for future campaign development'
      ];
    }
  }

  private async calculateStatisticalRequirements(expectedImprovement: number, alpha: number, power: number): Promise<{
    sampleSize: number;
    duration: number;
  }> {
    // Simplified sample size calculation
    const baselineRate = 0.03; // 3% baseline conversion rate
    const effect = expectedImprovement / 100;
    
    // Z-scores for alpha and power
    const zAlpha = 1.96; // 95% confidence
    const zBeta = 0.84;  // 80% power
    
    // Sample size per variant
    const sampleSizePerVariant = Math.ceil(
      (2 * Math.pow(zAlpha + zBeta, 2) * baselineRate * (1 - baselineRate)) / 
      Math.pow(effect * baselineRate, 2)
    );
    
    const totalSampleSize = sampleSizePerVariant * 2; // For 2 variants
    
    // Estimate duration based on typical daily traffic
    const estimatedDailyTraffic = 1000;
    const duration = Math.ceil(totalSampleSize / estimatedDailyTraffic);
    
    return {
      sampleSize: totalSampleSize,
      duration
    };
  }

  // Utility methods for managing tests
  async createTest(testData: Partial<ABTest>): Promise<ABTest> {
    // Implementation for creating a new test
    const test: ABTest = {
      id: `test_${Date.now()}`,
      name: testData.name || 'Untitled Test',
      hypothesis: testData.hypothesis!,
      variants: testData.variants || [],
      status: 'draft',
      startDate: new Date(),
      sampleSize: 0,
      requiredSampleSize: testData.requiredSampleSize || 10000,
      statisticalPower: 0.8,
      significanceLevel: 0.05
    };
    
    // Save to database (implementation depends on your schema)
    return test;
  }

  async startTest(testId: string): Promise<void> {
    // Implementation for starting a test
    logger.info(`Starting test ${testId}`);
  }

  async stopTest(testId: string): Promise<void> {
    // Implementation for stopping a test
    logger.info(`Stopping test ${testId}`);
  }

  async getTestStatus(testId: string): Promise<ABTest | null> {
    // Implementation for getting test status
    return null;
  }
}