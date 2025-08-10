import { logger } from '../../utils/logger';
import { prisma } from '../../config/database';
import { dataAnonymizer } from '../ai/privacy/anonymizer';

interface ABTestConfig {
  id: string;
  name: string;
  description: string;
  hypothesis: string;
  variants: ABTestVariant[];
  trafficAllocation: number; // Percentage of traffic to include in test
  startDate: Date;
  endDate?: Date;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
  targetMetrics: string[];
  minimumSampleSize: number;
  confidenceLevel: number; // e.g., 0.95 for 95%
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ABTestVariant {
  id: string;
  name: string;
  description: string;
  trafficPercentage: number;
  config: any; // Variant-specific configuration
  isControl: boolean;
}

interface ABTestResult {
  testId: string;
  variantId: string;
  userId: string;
  sessionId?: string;
  metrics: Record<string, number>;
  timestamp: Date;
  metadata?: any;
}

interface ABTestAnalysis {
  testId: string;
  status: 'running' | 'completed' | 'inconclusive';
  results: {
    [variantId: string]: {
      sampleSize: number;
      conversionRate: number;
      averageValue: number;
      confidenceInterval: [number, number];
      metrics: Record<string, number>;
    };
  };
  statisticalSignificance: boolean;
  pValue: number;
  confidenceLevel: number;
  winner?: string;
  liftPercentage?: number;
  recommendations: string[];
  generatedAt: Date;
}

/**
 * A/B Testing Framework for Campaign Optimization
 */
export class ABTestingFramework {
  private static instance: ABTestingFramework;
  private activeTests: Map<string, ABTestConfig> = new Map();
  private testResults: Map<string, ABTestResult[]> = new Map();

  private constructor() {
    this.loadActiveTests();
  }

  static getInstance(): ABTestingFramework {
    if (!ABTestingFramework.instance) {
      ABTestingFramework.instance = new ABTestingFramework();
    }
    return ABTestingFramework.instance;
  }

  /**
   * Create a new A/B test
   */
  async createTest(config: Omit<ABTestConfig, 'id' | 'createdAt' | 'updatedAt'>): Promise<ABTestConfig> {
    // Validate configuration
    this.validateTestConfig(config);

    const testConfig: ABTestConfig = {
      ...config,
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Save to database
    await prisma.systemActivity.create({
      data: {
        type: 'AB_TESTING',
        action: 'TEST_CREATED',
        resource: 'ab_test',
        metadata: {
          testId: testConfig.id,
          testName: testConfig.name,
          variants: testConfig.variants.length,
          trafficAllocation: testConfig.trafficAllocation,
          config: dataAnonymizer.anonymizePII(testConfig)
        },
        severity: 'low'
      }
    });

    this.activeTests.set(testConfig.id, testConfig);
    logger.info(`Created A/B test: ${testConfig.name} (${testConfig.id})`);
    
    return testConfig;
  }

  /**
   * Validate test configuration
   */
  private validateTestConfig(config: Omit<ABTestConfig, 'id' | 'createdAt' | 'updatedAt'>): void {
    if (!config.name || config.name.trim().length === 0) {
      throw new Error('Test name is required');
    }

    if (!config.variants || config.variants.length < 2) {
      throw new Error('At least 2 variants are required');
    }

    const totalTraffic = config.variants.reduce((sum, variant) => sum + variant.trafficPercentage, 0);
    if (Math.abs(totalTraffic - 100) > 0.01) {
      throw new Error('Variant traffic percentages must sum to 100%');
    }

    const controlVariants = config.variants.filter(v => v.isControl);
    if (controlVariants.length !== 1) {
      throw new Error('Exactly one variant must be marked as control');
    }

    if (config.trafficAllocation <= 0 || config.trafficAllocation > 100) {
      throw new Error('Traffic allocation must be between 0 and 100');
    }

    if (config.confidenceLevel <= 0 || config.confidenceLevel >= 1) {
      throw new Error('Confidence level must be between 0 and 1');
    }
  }

  /**
   * Assign user to test variant
   */
  assignUserToVariant(testId: string, userId: string): ABTestVariant | null {
    const test = this.activeTests.get(testId);
    if (!test || test.status !== 'active') {
      return null;
    }

    // Check if user should be included in test
    if (!this.shouldIncludeUser(userId, test.trafficAllocation)) {
      return null;
    }

    // Deterministic assignment based on user ID
    const hash = this.hashUserId(userId, testId);
    const percentage = hash % 100;

    let cumulativePercentage = 0;
    for (const variant of test.variants) {
      cumulativePercentage += variant.trafficPercentage;
      if (percentage < cumulativePercentage) {
        logger.debug(`Assigned user ${userId} to variant ${variant.name} in test ${test.name}`);
        return variant;
      }
    }

    // Fallback to control variant
    return test.variants.find(v => v.isControl) || test.variants[0];
  }

  /**
   * Check if user should be included in test
   */
  private shouldIncludeUser(userId: string, trafficAllocation: number): boolean {
    const hash = this.hashUserId(userId, 'traffic_allocation');
    return (hash % 100) < trafficAllocation;
  }

  /**
   * Hash user ID for consistent assignment
   */
  private hashUserId(userId: string, salt: string): number {
    let hash = 0;
    const str = userId + salt;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Record test result
   */
  async recordResult(result: ABTestResult): Promise<void> {
    const test = this.activeTests.get(result.testId);
    if (!test || test.status !== 'active') {
      logger.warn(`Attempted to record result for inactive test: ${result.testId}`);
      return;
    }

    // Store result in memory
    if (!this.testResults.has(result.testId)) {
      this.testResults.set(result.testId, []);
    }
    this.testResults.get(result.testId)!.push(result);

    // Save to database
    await prisma.systemActivity.create({
      data: {
        type: 'AB_TESTING',
        action: 'RESULT_RECORDED',
        resource: 'ab_test_result',
        metadata: {
          testId: result.testId,
          variantId: result.variantId,
          userId: dataAnonymizer.anonymizePII({ userId: result.userId }).userId,
          metrics: result.metrics,
          timestamp: result.timestamp
        },
        severity: 'low'
      }
    });

    logger.debug(`Recorded result for test ${result.testId}, variant ${result.variantId}`);
  }

  /**
   * Analyze test results
   */
  async analyzeTest(testId: string): Promise<ABTestAnalysis> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    const results = this.testResults.get(testId) || [];
    if (results.length === 0) {
      throw new Error(`No results found for test ${testId}`);
    }

    const analysis: ABTestAnalysis = {
      testId,
      status: 'running',
      results: {},
      statisticalSignificance: false,
      pValue: 1,
      confidenceLevel: test.confidenceLevel,
      recommendations: [],
      generatedAt: new Date()
    };

    // Group results by variant
    const variantResults = this.groupResultsByVariant(results);

    // Calculate metrics for each variant
    for (const variant of test.variants) {
      const variantData = variantResults.get(variant.id) || [];
      analysis.results[variant.id] = this.calculateVariantMetrics(variantData, test.targetMetrics);
    }

    // Perform statistical analysis
    const controlVariant = test.variants.find(v => v.isControl);
    if (controlVariant) {
      const controlResults = analysis.results[controlVariant.id];
      
      for (const variant of test.variants) {
        if (variant.isControl) continue;
        
        const variantResults = analysis.results[variant.id];
        const significance = this.calculateStatisticalSignificance(
          controlResults,
          variantResults,
          test.confidenceLevel
        );
        
        if (significance.isSignificant) {
          analysis.statisticalSignificance = true;
          analysis.pValue = Math.min(analysis.pValue, significance.pValue);
          
          if (variantResults.conversionRate > controlResults.conversionRate) {
            analysis.winner = variant.id;
            analysis.liftPercentage = ((variantResults.conversionRate - controlResults.conversionRate) / controlResults.conversionRate) * 100;
          }
        }
      }
    }

    // Generate recommendations
    analysis.recommendations = this.generateRecommendations(analysis, test);

    // Determine test status
    if (this.hasMinimumSampleSize(analysis, test.minimumSampleSize)) {
      if (analysis.statisticalSignificance) {
        analysis.status = 'completed';
      } else {
        analysis.status = 'inconclusive';
      }
    }

    // Save analysis to database
    await this.saveAnalysis(analysis);

    logger.info(`Analyzed test ${testId}: ${analysis.status}, significant: ${analysis.statisticalSignificance}`);
    return analysis;
  }

  /**
   * Group results by variant
   */
  private groupResultsByVariant(results: ABTestResult[]): Map<string, ABTestResult[]> {
    const grouped = new Map<string, ABTestResult[]>();
    
    for (const result of results) {
      if (!grouped.has(result.variantId)) {
        grouped.set(result.variantId, []);
      }
      grouped.get(result.variantId)!.push(result);
    }
    
    return grouped;
  }

  /**
   * Calculate metrics for a variant
   */
  private calculateVariantMetrics(results: ABTestResult[], targetMetrics: string[]): {
    sampleSize: number;
    conversionRate: number;
    averageValue: number;
    confidenceInterval: [number, number];
    metrics: Record<string, number>;
  } {
    const sampleSize = results.length;
    
    if (sampleSize === 0) {
      return {
        sampleSize: 0,
        conversionRate: 0,
        averageValue: 0,
        confidenceInterval: [0, 0],
        metrics: {}
      };
    }

    // Calculate conversion rate (assuming 'conversion' metric exists)
    const conversions = results.filter(r => r.metrics.conversion > 0).length;
    const conversionRate = conversions / sampleSize;

    // Calculate average value
    const totalValue = results.reduce((sum, r) => sum + (r.metrics.value || 0), 0);
    const averageValue = totalValue / sampleSize;

    // Calculate confidence interval for conversion rate
    const confidenceInterval = this.calculateConfidenceInterval(conversionRate, sampleSize, 0.95);

    // Calculate other metrics
    const metrics: Record<string, number> = {};
    for (const metric of targetMetrics) {
      const values = results.map(r => r.metrics[metric] || 0);
      metrics[metric] = values.reduce((sum, val) => sum + val, 0) / values.length;
    }

    return {
      sampleSize,
      conversionRate,
      averageValue,
      confidenceInterval,
      metrics
    };
  }

  /**
   * Calculate statistical significance
   */
  private calculateStatisticalSignificance(
    control: any,
    variant: any,
    confidenceLevel: number
  ): { isSignificant: boolean; pValue: number } {
    // Simple z-test for proportions
    const p1 = control.conversionRate;
    const n1 = control.sampleSize;
    const p2 = variant.conversionRate;
    const n2 = variant.sampleSize;

    if (n1 === 0 || n2 === 0) {
      return { isSignificant: false, pValue: 1 };
    }

    const pooledP = (p1 * n1 + p2 * n2) / (n1 + n2);
    const standardError = Math.sqrt(pooledP * (1 - pooledP) * (1/n1 + 1/n2));
    
    if (standardError === 0) {
      return { isSignificant: false, pValue: 1 };
    }

    const zScore = (p2 - p1) / standardError;
    const pValue = 2 * (1 - this.normalCDF(Math.abs(zScore)));
    
    const isSignificant = pValue < (1 - confidenceLevel);
    
    return { isSignificant, pValue };
  }

  /**
   * Calculate confidence interval
   */
  private calculateConfidenceInterval(
    proportion: number,
    sampleSize: number,
    confidenceLevel: number
  ): [number, number] {
    if (sampleSize === 0) return [0, 0];
    
    const zScore = this.getZScore(confidenceLevel);
    const standardError = Math.sqrt((proportion * (1 - proportion)) / sampleSize);
    const margin = zScore * standardError;
    
    return [
      Math.max(0, proportion - margin),
      Math.min(1, proportion + margin)
    ];
  }

  /**
   * Get z-score for confidence level
   */
  private getZScore(confidenceLevel: number): number {
    // Common z-scores
    const zScores: Record<number, number> = {
      0.90: 1.645,
      0.95: 1.96,
      0.99: 2.576
    };
    
    return zScores[confidenceLevel] || 1.96;
  }

  /**
   * Normal cumulative distribution function approximation
   */
  private normalCDF(x: number): number {
    // Abramowitz and Stegun approximation
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    
    return x > 0 ? 1 - prob : prob;
  }

  /**
   * Check if test has minimum sample size
   */
  private hasMinimumSampleSize(analysis: ABTestAnalysis, minimumSampleSize: number): boolean {
    for (const variantId in analysis.results) {
      if (analysis.results[variantId].sampleSize < minimumSampleSize) {
        return false;
      }
    }
    return true;
  }

  /**
   * Generate recommendations based on analysis
   */
  private generateRecommendations(analysis: ABTestAnalysis, test: ABTestConfig): string[] {
    const recommendations: string[] = [];

    if (analysis.status === 'running') {
      const minSampleSize = Math.max(...Object.values(analysis.results).map(r => r.sampleSize));
      if (minSampleSize < test.minimumSampleSize) {
        recommendations.push(`Continue test until minimum sample size of ${test.minimumSampleSize} is reached.`);
      }
    }

    if (analysis.statisticalSignificance && analysis.winner) {
      const winnerVariant = test.variants.find(v => v.id === analysis.winner);
      recommendations.push(`Implement ${winnerVariant?.name} variant as it shows significant improvement.`);
      
      if (analysis.liftPercentage) {
        recommendations.push(`Expected lift: ${analysis.liftPercentage.toFixed(2)}%`);
      }
    } else if (analysis.status === 'inconclusive') {
      recommendations.push('No significant difference found. Consider running test longer or with larger sample size.');
    }

    // Check for low conversion rates
    const avgConversionRate = Object.values(analysis.results)
      .reduce((sum, r) => sum + r.conversionRate, 0) / Object.keys(analysis.results).length;
    
    if (avgConversionRate < 0.01) {
      recommendations.push('Low conversion rates detected. Review test setup and conversion tracking.');
    }

    return recommendations;
  }

  /**
   * Save analysis to database
   */
  private async saveAnalysis(analysis: ABTestAnalysis): Promise<void> {
    try {
      await prisma.systemActivity.create({
        data: {
          type: 'AB_TESTING',
          action: 'ANALYSIS_COMPLETED',
          resource: 'ab_test_analysis',
          metadata: {
            testId: analysis.testId,
            status: analysis.status,
            statisticalSignificance: analysis.statisticalSignificance,
            pValue: analysis.pValue,
            winner: analysis.winner,
            liftPercentage: analysis.liftPercentage,
            recommendations: analysis.recommendations,
            results: dataAnonymizer.anonymizePII(analysis.results)
          },
          severity: analysis.statisticalSignificance ? 'low' : 'medium'
        }
      });
    } catch (error) {
      logger.error('Failed to save analysis:', error);
    }
  }

  /**
   * Load active tests from database
   */
  private async loadActiveTests(): Promise<void> {
    try {
      // In a real implementation, you would load from a dedicated AB test table
      // For now, we'll start with an empty map
      logger.info('A/B testing framework initialized');
    } catch (error) {
      logger.error('Failed to load active tests:', error);
    }
  }

  /**
   * Start a test
   */
  async startTest(testId: string): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    test.status = 'active';
    test.startDate = new Date();
    test.updatedAt = new Date();

    await prisma.systemActivity.create({
      data: {
        type: 'AB_TESTING',
        action: 'TEST_STARTED',
        resource: 'ab_test',
        metadata: {
          testId: test.id,
          testName: test.name,
          startDate: test.startDate
        },
        severity: 'low'
      }
    });

    logger.info(`Started A/B test: ${test.name} (${testId})`);
  }

  /**
   * Stop a test
   */
  async stopTest(testId: string, reason: string = 'Manual stop'): Promise<void> {
    const test = this.activeTests.get(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    test.status = 'completed';
    test.endDate = new Date();
    test.updatedAt = new Date();

    await prisma.systemActivity.create({
      data: {
        type: 'AB_TESTING',
        action: 'TEST_STOPPED',
        resource: 'ab_test',
        metadata: {
          testId: test.id,
          testName: test.name,
          endDate: test.endDate,
          reason
        },
        severity: 'low'
      }
    });

    logger.info(`Stopped A/B test: ${test.name} (${testId}). Reason: ${reason}`);
  }

  /**
   * Get all tests
   */
  getTests(): ABTestConfig[] {
    return Array.from(this.activeTests.values());
  }

  /**
   * Get test by ID
   */
  getTest(testId: string): ABTestConfig | undefined {
    return this.activeTests.get(testId);
  }

  /**
   * Get test results
   */
  getTestResults(testId: string): ABTestResult[] {
    return this.testResults.get(testId) || [];
  }
}

export const abTestingFramework = ABTestingFramework.getInstance();