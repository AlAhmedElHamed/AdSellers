import { logger } from '../../../utils/logger';
import { prisma } from '../../../config/database';
import { AIWebsiteAnalyzer } from '../core/AIWebsiteAnalyzer';
import { SmartRecommendationEngine } from '../core/SmartRecommendationEngine';
import { dataAnonymizer } from '../privacy/anonymizer';

interface TestCase {
  id: string;
  name: string;
  description: string;
  input: any;
  expectedOutput: any;
  actualOutput?: any;
  score?: number;
  passed?: boolean;
  executionTime?: number;
  createdAt: Date;
}

interface TestSuite {
  id: string;
  name: string;
  description: string;
  testCases: TestCase[];
  overallScore?: number;
  passRate?: number;
  totalExecutionTime?: number;
  createdAt: Date;
}

interface AccuracyMetrics {
  precision: number;
  recall: number;
  f1Score: number;
  accuracy: number;
  meanAbsoluteError?: number;
  rootMeanSquareError?: number;
}

/**
 * AI Recommendation Accuracy Testing Service
 */
export class AIAccuracyTester {
  private static instance: AIAccuracyTester;
  private websiteAnalyzer: AIWebsiteAnalyzer;
  private recommendationEngine: SmartRecommendationEngine;
  private testSuites: Map<string, TestSuite> = new Map();

  private constructor() {
    this.websiteAnalyzer = AIWebsiteAnalyzer.getInstance();
    this.recommendationEngine = SmartRecommendationEngine.getInstance();
  }

  static getInstance(): AIAccuracyTester {
    if (!AIAccuracyTester.instance) {
      AIAccuracyTester.instance = new AIAccuracyTester();
    }
    return AIAccuracyTester.instance;
  }

  /**
   * Create a new test suite
   */
  createTestSuite(name: string, description: string): TestSuite {
    const testSuite: TestSuite = {
      id: `suite_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      testCases: [],
      createdAt: new Date()
    };

    this.testSuites.set(testSuite.id, testSuite);
    logger.info(`Created test suite: ${name}`);
    return testSuite;
  }

  /**
   * Add test case to a suite
   */
  addTestCase(suiteId: string, testCase: Omit<TestCase, 'id' | 'createdAt'>): TestCase {
    const suite = this.testSuites.get(suiteId);
    if (!suite) {
      throw new Error(`Test suite ${suiteId} not found`);
    }

    const newTestCase: TestCase = {
      ...testCase,
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };

    suite.testCases.push(newTestCase);
    logger.info(`Added test case: ${testCase.name} to suite: ${suite.name}`);
    return newTestCase;
  }

  /**
   * Run website analysis accuracy tests
   */
  async testWebsiteAnalysisAccuracy(suiteId: string): Promise<TestSuite> {
    const suite = this.testSuites.get(suiteId);
    if (!suite) {
      throw new Error(`Test suite ${suiteId} not found`);
    }

    logger.info(`Running website analysis accuracy tests for suite: ${suite.name}`);
    const startTime = Date.now();

    for (const testCase of suite.testCases) {
      const testStartTime = Date.now();
      
      try {
        // Run website analysis
        const analysis = await this.websiteAnalyzer.analyzeWebsite(
          testCase.input.url,
          testCase.input.userId || 'test-user'
        );

        testCase.actualOutput = analysis;
        testCase.score = this.calculateWebsiteAnalysisScore(testCase.expectedOutput, analysis);
        testCase.passed = testCase.score >= 0.7; // 70% threshold
        testCase.executionTime = Date.now() - testStartTime;

        logger.info(`Test case ${testCase.name}: Score ${testCase.score}, Passed: ${testCase.passed}`);
      } catch (error) {
        logger.error(`Test case ${testCase.name} failed:`, error);
        testCase.actualOutput = { error: error.message };
        testCase.score = 0;
        testCase.passed = false;
        testCase.executionTime = Date.now() - testStartTime;
      }
    }

    // Calculate suite metrics
    suite.overallScore = this.calculateAverageScore(suite.testCases);
    suite.passRate = this.calculatePassRate(suite.testCases);
    suite.totalExecutionTime = Date.now() - startTime;

    await this.saveTestResults(suite);
    return suite;
  }

  /**
   * Test recommendation engine accuracy
   */
  async testRecommendationAccuracy(suiteId: string): Promise<TestSuite> {
    const suite = this.testSuites.get(suiteId);
    if (!suite) {
      throw new Error(`Test suite ${suiteId} not found`);
    }

    logger.info(`Running recommendation accuracy tests for suite: ${suite.name}`);
    const startTime = Date.now();

    for (const testCase of suite.testCases) {
      const testStartTime = Date.now();
      
      try {
        // Generate recommendations
        const recommendations = await this.recommendationEngine.generateRecommendations(
          testCase.input.analysisData,
          testCase.input.userId || 'test-user',
          testCase.input.options || {}
        );

        testCase.actualOutput = recommendations;
        testCase.score = this.calculateRecommendationScore(testCase.expectedOutput, recommendations);
        testCase.passed = testCase.score >= 0.75; // 75% threshold for recommendations
        testCase.executionTime = Date.now() - testStartTime;

        logger.info(`Test case ${testCase.name}: Score ${testCase.score}, Passed: ${testCase.passed}`);
      } catch (error) {
        logger.error(`Test case ${testCase.name} failed:`, error);
        testCase.actualOutput = { error: error.message };
        testCase.score = 0;
        testCase.passed = false;
        testCase.executionTime = Date.now() - testStartTime;
      }
    }

    // Calculate suite metrics
    suite.overallScore = this.calculateAverageScore(suite.testCases);
    suite.passRate = this.calculatePassRate(suite.testCases);
    suite.totalExecutionTime = Date.now() - startTime;

    await this.saveTestResults(suite);
    return suite;
  }

  /**
   * Calculate website analysis accuracy score
   */
  private calculateWebsiteAnalysisScore(expected: any, actual: any): number {
    if (!expected || !actual) return 0;

    let score = 0;
    let totalChecks = 0;

    // Check business classification accuracy
    if (expected.businessClassification && actual.businessClassification) {
      totalChecks++;
      if (expected.businessClassification.industry === actual.businessClassification.industry) {
        score += 0.3;
      }
      if (expected.businessClassification.businessType === actual.businessClassification.businessType) {
        score += 0.2;
      }
    }

    // Check brand voice accuracy
    if (expected.brandVoice && actual.brandVoice) {
      totalChecks++;
      const voiceMatch = this.calculateTextSimilarity(
        expected.brandVoice.tone,
        actual.brandVoice.tone
      );
      score += voiceMatch * 0.2;
    }

    // Check campaign recommendations relevance
    if (expected.campaignRecommendations && actual.campaignRecommendations) {
      totalChecks++;
      const recScore = this.calculateRecommendationRelevance(
        expected.campaignRecommendations,
        actual.campaignRecommendations
      );
      score += recScore * 0.3;
    }

    return totalChecks > 0 ? score : 0;
  }

  /**
   * Calculate recommendation accuracy score
   */
  private calculateRecommendationScore(expected: any, actual: any): number {
    if (!expected || !actual) return 0;

    let score = 0;
    let totalChecks = 0;

    // Check campaign strategy accuracy
    if (expected.campaignStrategy && actual.campaignStrategy) {
      totalChecks++;
      const strategyMatch = this.calculateObjectSimilarity(
        expected.campaignStrategy,
        actual.campaignStrategy
      );
      score += strategyMatch * 0.4;
    }

    // Check targeting recommendations
    if (expected.targetingRecommendations && actual.targetingRecommendations) {
      totalChecks++;
      const targetingMatch = this.calculateArraySimilarity(
        expected.targetingRecommendations,
        actual.targetingRecommendations
      );
      score += targetingMatch * 0.3;
    }

    // Check budget recommendations
    if (expected.budgetRecommendations && actual.budgetRecommendations) {
      totalChecks++;
      const budgetAccuracy = this.calculateBudgetAccuracy(
        expected.budgetRecommendations,
        actual.budgetRecommendations
      );
      score += budgetAccuracy * 0.3;
    }

    return totalChecks > 0 ? score : 0;
  }

  /**
   * Calculate text similarity using simple word overlap
   */
  private calculateTextSimilarity(text1: string, text2: string): number {
    if (!text1 || !text2) return 0;

    const words1 = text1.toLowerCase().split(/\s+/);
    const words2 = text2.toLowerCase().split(/\s+/);
    
    const intersection = words1.filter(word => words2.includes(word));
    const union = [...new Set([...words1, ...words2])];
    
    return intersection.length / union.length;
  }

  /**
   * Calculate object similarity
   */
  private calculateObjectSimilarity(obj1: any, obj2: any): number {
    if (!obj1 || !obj2) return 0;

    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    const allKeys = [...new Set([...keys1, ...keys2])];
    
    let matches = 0;
    for (const key of allKeys) {
      if (obj1[key] === obj2[key]) {
        matches++;
      } else if (typeof obj1[key] === 'string' && typeof obj2[key] === 'string') {
        matches += this.calculateTextSimilarity(obj1[key], obj2[key]);
      }
    }
    
    return matches / allKeys.length;
  }

  /**
   * Calculate array similarity
   */
  private calculateArraySimilarity(arr1: any[], arr2: any[]): number {
    if (!arr1 || !arr2) return 0;
    if (arr1.length === 0 && arr2.length === 0) return 1;
    
    const intersection = arr1.filter(item => 
      arr2.some(item2 => JSON.stringify(item) === JSON.stringify(item2))
    );
    
    return intersection.length / Math.max(arr1.length, arr2.length);
  }

  /**
   * Calculate budget accuracy
   */
  private calculateBudgetAccuracy(expected: any, actual: any): number {
    if (!expected.dailyBudget || !actual.dailyBudget) return 0;
    
    const expectedBudget = parseFloat(expected.dailyBudget);
    const actualBudget = parseFloat(actual.dailyBudget);
    
    if (isNaN(expectedBudget) || isNaN(actualBudget)) return 0;
    
    const difference = Math.abs(expectedBudget - actualBudget);
    const maxBudget = Math.max(expectedBudget, actualBudget);
    
    return Math.max(0, 1 - (difference / maxBudget));
  }

  /**
   * Calculate recommendation relevance
   */
  private calculateRecommendationRelevance(expected: any[], actual: any[]): number {
    if (!expected || !actual) return 0;
    
    let relevanceScore = 0;
    let totalRecommendations = Math.max(expected.length, actual.length);
    
    for (let i = 0; i < Math.min(expected.length, actual.length); i++) {
      const expectedRec = expected[i];
      const actualRec = actual[i];
      
      if (expectedRec.type === actualRec.type) {
        relevanceScore += 0.5;
      }
      
      if (expectedRec.priority === actualRec.priority) {
        relevanceScore += 0.3;
      }
      
      const descriptionSimilarity = this.calculateTextSimilarity(
        expectedRec.description || '',
        actualRec.description || ''
      );
      relevanceScore += descriptionSimilarity * 0.2;
    }
    
    return totalRecommendations > 0 ? relevanceScore / totalRecommendations : 0;
  }

  /**
   * Calculate average score across test cases
   */
  private calculateAverageScore(testCases: TestCase[]): number {
    if (testCases.length === 0) return 0;
    
    const totalScore = testCases.reduce((sum, testCase) => sum + (testCase.score || 0), 0);
    return totalScore / testCases.length;
  }

  /**
   * Calculate pass rate
   */
  private calculatePassRate(testCases: TestCase[]): number {
    if (testCases.length === 0) return 0;
    
    const passedTests = testCases.filter(testCase => testCase.passed).length;
    return passedTests / testCases.length;
  }

  /**
   * Generate accuracy metrics
   */
  calculateAccuracyMetrics(testCases: TestCase[]): AccuracyMetrics {
    let truePositives = 0;
    let falsePositives = 0;
    let trueNegatives = 0;
    let falseNegatives = 0;
    let totalError = 0;
    let squaredError = 0;
    
    for (const testCase of testCases) {
      const expected = testCase.expectedOutput;
      const actual = testCase.actualOutput;
      const score = testCase.score || 0;
      
      if (testCase.passed && score >= 0.7) {
        truePositives++;
      } else if (testCase.passed && score < 0.7) {
        falsePositives++;
      } else if (!testCase.passed && score < 0.7) {
        trueNegatives++;
      } else {
        falseNegatives++;
      }
      
      const error = 1 - score;
      totalError += error;
      squaredError += error * error;
    }
    
    const precision = truePositives / (truePositives + falsePositives) || 0;
    const recall = truePositives / (truePositives + falseNegatives) || 0;
    const f1Score = 2 * (precision * recall) / (precision + recall) || 0;
    const accuracy = (truePositives + trueNegatives) / testCases.length || 0;
    const meanAbsoluteError = totalError / testCases.length;
    const rootMeanSquareError = Math.sqrt(squaredError / testCases.length);
    
    return {
      precision,
      recall,
      f1Score,
      accuracy,
      meanAbsoluteError,
      rootMeanSquareError
    };
  }

  /**
   * Save test results to database
   */
  private async saveTestResults(suite: TestSuite): Promise<void> {
    try {
      // Anonymize test data before saving
      const anonymizedSuite = dataAnonymizer.anonymizePII(suite);
      
      await prisma.systemActivity.create({
        data: {
          type: 'AI_TESTING',
          action: 'TEST_SUITE_COMPLETED',
          resource: 'accuracy_test',
          metadata: {
            suiteId: suite.id,
            suiteName: suite.name,
            testCaseCount: suite.testCases.length,
            overallScore: suite.overallScore,
            passRate: suite.passRate,
            totalExecutionTime: suite.totalExecutionTime,
            results: anonymizedSuite
          },
          severity: suite.passRate >= 0.8 ? 'low' : suite.passRate >= 0.6 ? 'medium' : 'high'
        }
      });
      
      logger.info(`Saved test results for suite: ${suite.name}`);
    } catch (error) {
      logger.error('Failed to save test results:', error);
    }
  }

  /**
   * Load test cases from historical data
   */
  async loadHistoricalTestCases(options: {
    limit?: number;
    dateRange?: { start: Date; end: Date };
    includeSuccessful?: boolean;
  } = {}): Promise<TestCase[]> {
    try {
      // Get successful website analyses as test cases
      const analyses = await prisma.aiWebsiteAnalysis.findMany({
        where: {
          ...(options.dateRange && {
            createdAt: {
              gte: options.dateRange.start,
              lte: options.dateRange.end
            }
          }),
          ...(options.includeSuccessful && {
            processingTime: { lt: 30000 } // Less than 30 seconds
          })
        },
        take: options.limit || 50,
        orderBy: { createdAt: 'desc' }
      });

      const testCases: TestCase[] = analyses.map((analysis, index) => ({
        id: `historical_${analysis.id}`,
        name: `Historical Test ${index + 1}`,
        description: `Test case from historical analysis of ${analysis.url}`,
        input: {
          url: analysis.url,
          userId: analysis.userId
        },
        expectedOutput: {
          businessClassification: analysis.businessClassification,
          brandVoice: analysis.brandVoice,
          campaignRecommendations: analysis.campaignRecommendations
        },
        createdAt: analysis.createdAt
      }));

      logger.info(`Loaded ${testCases.length} historical test cases`);
      return testCases;
    } catch (error) {
      logger.error('Failed to load historical test cases:', error);
      return [];
    }
  }

  /**
   * Generate test report
   */
  generateTestReport(suite: TestSuite): {
    summary: any;
    detailedResults: any;
    recommendations: string[];
  } {
    const metrics = this.calculateAccuracyMetrics(suite.testCases);
    const recommendations: string[] = [];

    // Generate recommendations based on results
    if (metrics.accuracy < 0.7) {
      recommendations.push('Overall accuracy is below 70%. Consider retraining AI models.');
    }
    
    if (metrics.precision < 0.8) {
      recommendations.push('Precision is low. Review false positive cases and adjust thresholds.');
    }
    
    if (metrics.recall < 0.8) {
      recommendations.push('Recall is low. Review false negative cases and improve model sensitivity.');
    }
    
    if (suite.totalExecutionTime && suite.totalExecutionTime > 60000) {
      recommendations.push('Execution time is high. Consider optimizing AI processing pipeline.');
    }

    return {
      summary: {
        suiteName: suite.name,
        totalTests: suite.testCases.length,
        passedTests: suite.testCases.filter(tc => tc.passed).length,
        overallScore: suite.overallScore,
        passRate: suite.passRate,
        executionTime: suite.totalExecutionTime,
        metrics
      },
      detailedResults: suite.testCases.map(tc => ({
        name: tc.name,
        passed: tc.passed,
        score: tc.score,
        executionTime: tc.executionTime,
        issues: tc.score < 0.7 ? ['Low accuracy score'] : []
      })),
      recommendations
    };
  }

  /**
   * Get all test suites
   */
  getTestSuites(): TestSuite[] {
    return Array.from(this.testSuites.values());
  }

  /**
   * Get test suite by ID
   */
  getTestSuite(suiteId: string): TestSuite | undefined {
    return this.testSuites.get(suiteId);
  }
}

export const aiAccuracyTester = AIAccuracyTester.getInstance();