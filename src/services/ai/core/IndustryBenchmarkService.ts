import { OpenAIService } from './OpenAIService.js';
import { WebsiteContent } from './WebsiteAnalyzer.js';
import { CompetitiveAnalysis } from './CompetitorResearchService.js';
import { logger } from '../../../utils/logger.js';

export interface IndustryBenchmark {
  industry: string;
  subIndustry: string;
  metrics: {
    averageLoadTime: number;
    averageContentLength: number;
    averageImageCount: number;
    averageLinkCount: number;
    commonFeatures: string[];
    standardPricing: {
      budget: { min: number; max: number };
      midRange: { min: number; max: number };
      premium: { min: number; max: number };
    };
  };
  trends: {
    emerging: string[];
    declining: string[];
    stable: string[];
  };
  bestPractices: {
    design: string[];
    content: string[];
    functionality: string[];
    marketing: string[];
  };
  performanceStandards: {
    loadTimeTarget: number;
    conversionRateAverage: number;
    bounceRateAverage: number;
    mobileOptimizationScore: number;
  };
  competitiveLandscape: {
    marketLeaders: string[];
    emergingPlayers: string[];
    marketConcentration: 'fragmented' | 'consolidated' | 'monopolistic';
    barrierToEntry: 'low' | 'medium' | 'high';
  };
}

export interface BenchmarkComparison {
  websiteUrl: string;
  industryBenchmark: IndustryBenchmark;
  comparison: {
    performance: {
      loadTime: { value: number; benchmark: number; status: 'above' | 'below' | 'average' };
      contentLength: { value: number; benchmark: number; status: 'above' | 'below' | 'average' };
      imageCount: { value: number; benchmark: number; status: 'above' | 'below' | 'average' };
      linkCount: { value: number; benchmark: number; status: 'above' | 'below' | 'average' };
    };
    features: {
      missing: string[];
      present: string[];
      advanced: string[];
    };
    recommendations: {
      priority: 'high' | 'medium' | 'low';
      category: 'performance' | 'content' | 'features' | 'design';
      description: string;
      impact: string;
    }[];
  };
  overallScore: number;
}

export interface IndustryBenchmarkError {
  error: string;
  code: string;
  timestamp: Date;
}

export class IndustryBenchmarkService {
  private openAIService: OpenAIService;
  private benchmarkCache: Map<string, IndustryBenchmark> = new Map();
  private cacheExpiry: Map<string, number> = new Map();
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  constructor() {
    this.openAIService = new OpenAIService();
  }

  /**
   * Get industry benchmark data
   */
  async getIndustryBenchmark(
    industry: string,
    subIndustry?: string
  ): Promise<IndustryBenchmark | IndustryBenchmarkError> {
    try {
      const cacheKey = `${industry}-${subIndustry || 'general'}`;
      
      // Check cache first
      if (this.isCacheValid(cacheKey)) {
        const cached = this.benchmarkCache.get(cacheKey);
        if (cached) {
          logger.info('Retrieved industry benchmark from cache', { industry, subIndustry });
          return cached;
        }
      }

      logger.info('Generating industry benchmark data', { industry, subIndustry });

      // Generate benchmark data using AI
      const benchmark = await this.generateIndustryBenchmark(industry, subIndustry);
      
      // Cache the result
      this.benchmarkCache.set(cacheKey, benchmark);
      this.cacheExpiry.set(cacheKey, Date.now() + this.CACHE_DURATION);

      return benchmark;

    } catch (error: any) {
      logger.error('Failed to get industry benchmark:', {
        industry,
        subIndustry,
        error: error.message
      });

      return {
        error: error.message || 'Failed to get industry benchmark',
        code: 'BENCHMARK_ERROR',
        timestamp: new Date()
      };
    }
  }

  /**
   * Compare website against industry benchmarks
   */
  async compareAgainstBenchmark(
    websiteContent: WebsiteContent,
    competitiveAnalysis?: CompetitiveAnalysis
  ): Promise<BenchmarkComparison | IndustryBenchmarkError> {
    try {
      logger.info('Comparing website against industry benchmark', {
        url: websiteContent.url
      });

      // Determine industry from competitive analysis or content
      const industry = competitiveAnalysis?.marketPosition.category || 
                      await this.detectIndustry(websiteContent);
      const subIndustry = competitiveAnalysis?.marketPosition.subcategory;

      // Get industry benchmark
      const benchmarkResult = await this.getIndustryBenchmark(industry, subIndustry);
      
      if ('error' in benchmarkResult) {
        return benchmarkResult;
      }

      // Perform comparison
      const comparison = await this.performBenchmarkComparison(
        websiteContent,
        benchmarkResult,
        competitiveAnalysis
      );

      return {
        websiteUrl: websiteContent.url,
        industryBenchmark: benchmarkResult,
        comparison,
        overallScore: this.calculateOverallScore(comparison)
      };

    } catch (error: any) {
      logger.error('Failed to compare against benchmark:', {
        url: websiteContent.url,
        error: error.message
      });

      return {
        error: error.message || 'Failed to compare against benchmark',
        code: 'COMPARISON_ERROR',
        timestamp: new Date()
      };
    }
  }

  /**
   * Generate industry benchmark data using AI
   */
  private async generateIndustryBenchmark(
    industry: string,
    subIndustry?: string
  ): Promise<IndustryBenchmark> {
    const prompt = `
Generate comprehensive industry benchmark data for:
Industry: ${industry}
Sub-Industry: ${subIndustry || 'General'}

Provide realistic, data-driven benchmarks based on current industry standards. Include:

1. Performance metrics (load times, content standards)
2. Common features and functionality
3. Pricing standards across different tiers
4. Current trends (emerging, declining, stable)
5. Best practices for design, content, functionality, and marketing
6. Performance standards and targets
7. Competitive landscape overview

Return as JSON:
{
  "industry": "${industry}",
  "subIndustry": "${subIndustry || 'General'}",
  "metrics": {
    "averageLoadTime": 2500,
    "averageContentLength": 1200,
    "averageImageCount": 8,
    "averageLinkCount": 25,
    "commonFeatures": ["feature1", "feature2"],
    "standardPricing": {
      "budget": {"min": 10, "max": 50},
      "midRange": {"min": 50, "max": 200},
      "premium": {"min": 200, "max": 1000}
    }
  },
  "trends": {
    "emerging": ["trend1", "trend2"],
    "declining": ["trend1", "trend2"],
    "stable": ["trend1", "trend2"]
  },
  "bestPractices": {
    "design": ["practice1", "practice2"],
    "content": ["practice1", "practice2"],
    "functionality": ["practice1", "practice2"],
    "marketing": ["practice1", "practice2"]
  },
  "performanceStandards": {
    "loadTimeTarget": 3000,
    "conversionRateAverage": 2.5,
    "bounceRateAverage": 45,
    "mobileOptimizationScore": 85
  },
  "competitiveLandscape": {
    "marketLeaders": ["leader1", "leader2"],
    "emergingPlayers": ["player1", "player2"],
    "marketConcentration": "fragmented",
    "barrierToEntry": "medium"
  }
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      // Fallback benchmark data
      return this.getFallbackBenchmark(industry, subIndustry);
    }
  }

  /**
   * Detect industry from website content
   */
  private async detectIndustry(websiteContent: WebsiteContent): Promise<string> {
    const prompt = `
Analyze this website content and determine the primary industry:

Title: ${websiteContent.title}
Description: ${websiteContent.description}
Content: ${websiteContent.bodyText.substring(0, 1000)}
Business Indicators: ${JSON.stringify(websiteContent.businessIndicators)}

Return only the primary industry name (e.g., "E-commerce", "Healthcare", "Technology", "Finance", etc.)
`;

    const response = await this.openAIService.generateCompletion(prompt);

    return response.content.trim() || 'General Business';
  }

  /**
   * Perform detailed benchmark comparison
   */
  private async performBenchmarkComparison(
    websiteContent: WebsiteContent,
    benchmark: IndustryBenchmark,
    competitiveAnalysis?: CompetitiveAnalysis
  ): Promise<BenchmarkComparison['comparison']> {
    // Performance comparison
    const performance = {
      loadTime: this.compareMetric(
        websiteContent.performance.loadTime,
        benchmark.metrics.averageLoadTime
      ),
      contentLength: this.compareMetric(
        websiteContent.performance.contentLength,
        benchmark.metrics.averageContentLength
      ),
      imageCount: this.compareMetric(
        websiteContent.performance.imageCount,
        benchmark.metrics.averageImageCount
      ),
      linkCount: this.compareMetric(
        websiteContent.performance.linkCount,
        benchmark.metrics.averageLinkCount
      )
    };

    // Feature analysis
    const features = await this.analyzeFeatures(websiteContent, benchmark);

    // Generate recommendations
    const recommendations = await this.generateRecommendations(
      websiteContent,
      benchmark,
      performance,
      features
    );

    return {
      performance,
      features,
      recommendations
    };
  }

  /**
   * Compare a metric against benchmark
   */
  private compareMetric(
    value: number,
    benchmark: number
  ): { value: number; benchmark: number; status: 'above' | 'below' | 'average' } {
    const tolerance = 0.1; // 10% tolerance for "average"
    const ratio = value / benchmark;

    let status: 'above' | 'below' | 'average';
    if (ratio > 1 + tolerance) {
      status = 'above';
    } else if (ratio < 1 - tolerance) {
      status = 'below';
    } else {
      status = 'average';
    }

    return { value, benchmark, status };
  }

  /**
   * Analyze features against benchmark
   */
  private async analyzeFeatures(
    websiteContent: WebsiteContent,
    benchmark: IndustryBenchmark
  ): Promise<{ missing: string[]; present: string[]; advanced: string[] }> {
    const prompt = `
Analyze this website's features against industry standards:

Website Features:
- E-commerce: ${websiteContent.businessIndicators.hasEcommerce}
- Booking: ${websiteContent.businessIndicators.hasBooking}
- Contact Form: ${websiteContent.businessIndicators.hasContactForm}
- Pricing: ${websiteContent.businessIndicators.hasPricing}
- Testimonials: ${websiteContent.businessIndicators.hasTestimonials}
- Social Links: ${websiteContent.socialLinks.length > 0}
- Images: ${websiteContent.images.length}
- Links: ${websiteContent.links.length}

Industry Standard Features: ${JSON.stringify(benchmark.metrics.commonFeatures)}

Return JSON:
{
  "missing": ["features missing from website"],
  "present": ["standard features present"],
  "advanced": ["advanced features beyond standard"]
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return { missing: [], present: [], advanced: [] };
    }
  }

  /**
   * Generate improvement recommendations
   */
  private async generateRecommendations(
    websiteContent: WebsiteContent,
    benchmark: IndustryBenchmark,
    performance: any,
    features: any
  ): Promise<BenchmarkComparison['comparison']['recommendations']> {
    const prompt = `
Generate specific improvement recommendations based on this analysis:

Performance vs Benchmark:
${JSON.stringify(performance, null, 2)}

Feature Analysis:
${JSON.stringify(features, null, 2)}

Industry Best Practices:
${JSON.stringify(benchmark.bestPractices, null, 2)}

Generate 3-5 prioritized recommendations as JSON:
[
  {
    "priority": "high|medium|low",
    "category": "performance|content|features|design",
    "description": "specific recommendation",
    "impact": "expected impact/benefit"
  }
]
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return [];
    }
  }

  /**
   * Calculate overall benchmark score
   */
  private calculateOverallScore(comparison: BenchmarkComparison['comparison']): number {
    let score = 70; // Base score

    // Performance scoring
    Object.values(comparison.performance).forEach(metric => {
      if (metric.status === 'above') score += 5;
      else if (metric.status === 'below') score -= 5;
    });

    // Feature scoring
    score += comparison.features.present.length * 2;
    score += comparison.features.advanced.length * 3;
    score -= comparison.features.missing.length * 3;

    // Ensure score is between 0 and 100
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Check if cache is valid
   */
  private isCacheValid(cacheKey: string): boolean {
    const expiry = this.cacheExpiry.get(cacheKey);
    return expiry ? Date.now() < expiry : false;
  }

  /**
   * Get fallback benchmark data
   */
  private getFallbackBenchmark(industry: string, subIndustry?: string): IndustryBenchmark {
    return {
      industry,
      subIndustry: subIndustry || 'General',
      metrics: {
        averageLoadTime: 3000,
        averageContentLength: 1000,
        averageImageCount: 6,
        averageLinkCount: 20,
        commonFeatures: ['Contact Form', 'Social Media Links', 'Mobile Responsive'],
        standardPricing: {
          budget: { min: 10, max: 50 },
          midRange: { min: 50, max: 200 },
          premium: { min: 200, max: 1000 }
        }
      },
      trends: {
        emerging: ['Mobile-First Design', 'AI Integration'],
        declining: ['Flash Content', 'Pop-up Ads'],
        stable: ['SEO Optimization', 'Social Media Integration']
      },
      bestPractices: {
        design: ['Clean Layout', 'Fast Loading', 'Mobile Responsive'],
        content: ['Clear Value Proposition', 'Regular Updates', 'SEO Optimized'],
        functionality: ['Easy Navigation', 'Contact Forms', 'Search Function'],
        marketing: ['Social Proof', 'Call-to-Actions', 'Analytics Tracking']
      },
      performanceStandards: {
        loadTimeTarget: 3000,
        conversionRateAverage: 2.5,
        bounceRateAverage: 45,
        mobileOptimizationScore: 85
      },
      competitiveLandscape: {
        marketLeaders: [],
        emergingPlayers: [],
        marketConcentration: 'fragmented',
        barrierToEntry: 'medium'
      }
    };
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.benchmarkCache.clear();
    this.cacheExpiry.clear();
  }
}