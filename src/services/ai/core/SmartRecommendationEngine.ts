import { MultiProviderAISystem, AIRequest } from './MultiProviderAISystem';
import { AdvancedContentAnalyzer, AdvancedContentAnalysis } from './AdvancedContentAnalyzer';
import { CompetitorResearchService, CompetitiveAnalysis } from './CompetitorResearchService';
import { IndustryBenchmarkService, IndustryBenchmark } from './IndustryBenchmarkService';
import { WebsiteContent } from './WebsiteAnalyzer';
import { logger } from '../../../utils/logger';

export interface CampaignRecommendation {
  id: string;
  type: 'awareness' | 'consideration' | 'conversion' | 'retention' | 'remarketing';
  priority: 'low' | 'medium' | 'high' | 'critical';
  confidence: number; // 0-100
  title: string;
  description: string;
  rationale: string[];
  targetAudience: {
    demographics: {
      ageRange: string;
      gender: string[];
      income: string;
      education: string;
      location: string[];
    };
    interests: string[];
    behaviors: string[];
    customAudiences: string[];
  };
  adCreatives: {
    headlines: string[];
    descriptions: string[];
    callsToAction: string[];
    visualConcepts: string[];
    copyTone: string;
    emotionalTriggers: string[];
  };
  budgetRecommendation: {
    dailyBudget: {
      min: number;
      recommended: number;
      max: number;
    };
    totalBudget: {
      min: number;
      recommended: number;
      max: number;
    };
    bidStrategy: string;
    budgetAllocation: {
      awareness: number;
      consideration: number;
      conversion: number;
    };
  };
  targeting: {
    keywords: {
      primary: string[];
      secondary: string[];
      negative: string[];
    };
    placements: string[];
    devices: string[];
    schedule: {
      days: string[];
      hours: string[];
      timezone: string;
    };
    geographic: {
      include: string[];
      exclude: string[];
      radius?: number;
    };
  };
  expectedPerformance: {
    reach: {
      min: number;
      max: number;
    };
    ctr: {
      min: number;
      max: number;
    };
    cpc: {
      min: number;
      max: number;
    };
    conversions: {
      min: number;
      max: number;
    };
    roas: {
      min: number;
      max: number;
    };
  };
  timeline: {
    setupDays: number;
    optimizationPeriod: number;
    reviewMilestones: string[];
  };
  risks: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
    mitigation: string[];
  };
  alternatives: {
    title: string;
    description: string;
    confidence: number;
  }[];
}

export interface RecommendationContext {
  websiteContent: WebsiteContent;
  contentAnalysis: AdvancedContentAnalysis;
  competitorAnalysis?: CompetitiveAnalysis;
  industryBenchmark?: IndustryBenchmark;
  businessGoals: {
    primary: 'awareness' | 'leads' | 'sales' | 'engagement' | 'traffic';
    secondary: string[];
    timeline: string;
    budget: {
      total: number;
      monthly: number;
      currency: string;
    };
  };
  constraints: {
    geographic?: string[];
    demographic?: any;
    compliance?: string[];
    brandGuidelines?: string[];
  };
  previousCampaigns?: {
    performance: any[];
    learnings: string[];
    successful: string[];
    failed: string[];
  };
}

export interface RecommendationScore {
  overall: number;
  factors: {
    marketFit: number;
    competitiveAdvantage: number;
    audienceAlignment: number;
    budgetEfficiency: number;
    riskLevel: number;
    innovationPotential: number;
  };
  reasoning: string[];
}

export interface SmartRecommendationResult {
  recommendations: CampaignRecommendation[];
  summary: {
    totalRecommendations: number;
    highPriorityCount: number;
    estimatedBudget: {
      min: number;
      max: number;
      currency: string;
    };
    timelineEstimate: string;
    successProbability: number;
  };
  insights: {
    marketOpportunities: string[];
    competitiveGaps: string[];
    audienceInsights: string[];
    contentRecommendations: string[];
    optimizationTips: string[];
  };
  metadata: {
    analysisId: string;
    timestamp: Date;
    processingTime: number;
    dataQuality: number;
    confidenceLevel: number;
  };
}

export class SmartRecommendationEngine {
  private aiSystem: MultiProviderAISystem;
  private contentAnalyzer: AdvancedContentAnalyzer;
  private competitorService: CompetitorResearchService;
  private benchmarkService: IndustryBenchmarkService;
  private recommendationHistory: Map<string, SmartRecommendationResult> = new Map();

  constructor(
    aiSystem?: MultiProviderAISystem,
    contentAnalyzer?: AdvancedContentAnalyzer,
    competitorService?: CompetitorResearchService,
    benchmarkService?: IndustryBenchmarkService
  ) {
    this.aiSystem = aiSystem || new MultiProviderAISystem();
    this.contentAnalyzer = contentAnalyzer || new AdvancedContentAnalyzer();
    this.competitorService = competitorService || new CompetitorResearchService();
    this.benchmarkService = benchmarkService || new IndustryBenchmarkService();
  }

  /**
   * Generate smart campaign recommendations
   */
  async generateRecommendations(
    context: RecommendationContext
  ): Promise<SmartRecommendationResult> {
    const startTime = Date.now();
    const analysisId = this.generateAnalysisId();

    try {
      logger.info('Starting smart recommendation generation', {
        analysisId,
        url: context.websiteContent.url,
        primaryGoal: context.businessGoals.primary
      });

      // Step 1: Analyze current context comprehensively
      const contextAnalysis = await this.analyzeContext(context);
      
      // Step 2: Generate base recommendations
      const baseRecommendations = await this.generateBaseRecommendations(context, contextAnalysis);
      
      // Step 3: Enhance with competitive intelligence
      const enhancedRecommendations = await this.enhanceWithCompetitiveIntelligence(
        baseRecommendations,
        context
      );
      
      // Step 4: Optimize with industry benchmarks
      const optimizedRecommendations = await this.optimizeWithBenchmarks(
        enhancedRecommendations,
        context
      );
      
      // Step 5: Score and rank recommendations
      const scoredRecommendations = await this.scoreAndRankRecommendations(
        optimizedRecommendations,
        context
      );
      
      // Step 6: Generate insights and summary
      const insights = await this.generateInsights(context, scoredRecommendations);
      const summary = this.generateSummary(scoredRecommendations, context);

      const result: SmartRecommendationResult = {
        recommendations: scoredRecommendations,
        summary,
        insights,
        metadata: {
          analysisId,
          timestamp: new Date(),
          processingTime: Date.now() - startTime,
          dataQuality: this.calculateDataQuality(context),
          confidenceLevel: this.calculateOverallConfidence(scoredRecommendations)
        }
      };

      // Store in history
      this.recommendationHistory.set(analysisId, result);

      logger.info('Smart recommendation generation completed', {
        analysisId,
        recommendationCount: scoredRecommendations.length,
        processingTime: result.metadata.processingTime,
        confidenceLevel: result.metadata.confidenceLevel
      });

      return result;

    } catch (error: any) {
      logger.error('Smart recommendation generation failed', {
        analysisId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Analyze context comprehensively
   */
  private async analyzeContext(context: RecommendationContext): Promise<any> {
    const aiRequest: AIRequest = {
      task: 'analysis',
      priority: 'high',
      qualityRequired: 'high',
      messages: [{
        role: 'user',
        content: `
Analyze this business context for campaign recommendations:

Business: ${context.websiteContent.title}
Industry: ${context.contentAnalysis.productsServices.map(p => p.category).join(', ')}
Primary Goal: ${context.businessGoals.primary}
Budget: ${context.businessGoals.budget.monthly} ${context.businessGoals.budget.currency}/month

Value Proposition: ${context.contentAnalysis.valueProposition.primary}
Target Audience: ${context.contentAnalysis.productsServices.map(p => p.targetAudience.join(', ')).join('; ')}
Competitive Advantages: ${context.contentAnalysis.productsServices.map(p => p.competitiveAdvantages.join(', ')).join('; ')}

Analyze:
1. Market positioning opportunities
2. Audience segmentation potential
3. Competitive landscape insights
4. Budget allocation recommendations
5. Risk factors and mitigation strategies

Return detailed analysis as JSON:
{
  "marketPositioning": {
    "currentPosition": "string",
    "opportunities": ["opportunity1", "opportunity2"],
    "threats": ["threat1", "threat2"]
  },
  "audienceSegments": [
    {
      "name": "segment name",
      "size": "large|medium|small",
      "potential": "high|medium|low",
      "characteristics": ["char1", "char2"]
    }
  ],
  "competitiveLandscape": {
    "intensity": "high|medium|low",
    "keyFactors": ["factor1", "factor2"],
    "opportunities": ["opp1", "opp2"]
  },
  "budgetRecommendations": {
    "allocation": {
      "awareness": 40,
      "consideration": 35,
      "conversion": 25
    },
    "priorityChannels": ["channel1", "channel2"]
  },
  "riskFactors": [
    {
      "risk": "risk description",
      "impact": "high|medium|low",
      "mitigation": "mitigation strategy"
    }
  ]
}
`
      }]
    };

    const response = await this.aiSystem.processRequest(aiRequest);
    
    try {
      return JSON.parse(response.content);
    } catch {
      return {
        marketPositioning: { currentPosition: 'Unknown', opportunities: [], threats: [] },
        audienceSegments: [],
        competitiveLandscape: { intensity: 'medium', keyFactors: [], opportunities: [] },
        budgetRecommendations: { allocation: { awareness: 40, consideration: 35, conversion: 25 }, priorityChannels: [] },
        riskFactors: []
      };
    }
  }

  /**
   * Generate base recommendations
   */
  private async generateBaseRecommendations(
    context: RecommendationContext,
    contextAnalysis: any
  ): Promise<CampaignRecommendation[]> {
    const aiRequest: AIRequest = {
      task: 'reasoning',
      priority: 'high',
      qualityRequired: 'premium',
      maxTokens: 3000,
      messages: [{
        role: 'user',
        content: `
Generate 3-5 campaign recommendations based on this analysis:

Business Context:
- Goal: ${context.businessGoals.primary}
- Budget: ${context.businessGoals.budget.monthly} ${context.businessGoals.budget.currency}/month
- Timeline: ${context.businessGoals.timeline}

Products/Services: ${JSON.stringify(context.contentAnalysis.productsServices.slice(0, 3))}
Value Proposition: ${context.contentAnalysis.valueProposition.primary}
Brand Voice: ${context.contentAnalysis.brandVoice.communicationStyle}

Context Analysis: ${JSON.stringify(contextAnalysis)}

Generate campaign recommendations with:
1. Campaign type and priority
2. Target audience details
3. Ad creative concepts
4. Budget recommendations
5. Targeting strategy
6. Expected performance
7. Risk assessment

Return as JSON array of campaign objects with all required fields.
`
      }]
    };

    const response = await this.aiSystem.processRequest(aiRequest);
    
    try {
      const recommendations = JSON.parse(response.content);
      return recommendations.map((rec: any, index: number) => ({
        id: `rec_${Date.now()}_${index}`,
        ...rec,
        confidence: rec.confidence || 75
      }));
    } catch {
      return this.generateFallbackRecommendations(context);
    }
  }

  /**
   * Enhance recommendations with competitive intelligence
   */
  private async enhanceWithCompetitiveIntelligence(
    recommendations: CampaignRecommendation[],
    context: RecommendationContext
  ): Promise<CampaignRecommendation[]> {
    if (!context.competitorAnalysis) {
      return recommendations;
    }

    const aiRequest: AIRequest = {
      task: 'analysis',
      priority: 'medium',
      qualityRequired: 'high',
      messages: [{
        role: 'user',
        content: `
Enhance these campaign recommendations with competitive intelligence:

Current Recommendations: ${JSON.stringify(recommendations.slice(0, 3))}

Competitor Analysis: ${JSON.stringify(context.competitorAnalysis)}

Enhance each recommendation by:
1. Identifying competitive gaps to exploit
2. Adjusting targeting to avoid oversaturated audiences
3. Refining messaging to differentiate from competitors
4. Optimizing budget allocation based on competitive landscape
5. Adding competitive monitoring strategies

Return enhanced recommendations maintaining the same structure.
`
      }]
    };

    const response = await this.aiSystem.processRequest(aiRequest);
    
    try {
      return JSON.parse(response.content);
    } catch {
      return recommendations;
    }
  }

  /**
   * Optimize recommendations with industry benchmarks
   */
  private async optimizeWithBenchmarks(
    recommendations: CampaignRecommendation[],
    context: RecommendationContext
  ): Promise<CampaignRecommendation[]> {
    if (!context.industryBenchmark) {
      return recommendations;
    }

    const aiRequest: AIRequest = {
      task: 'reasoning',
      priority: 'medium',
      qualityRequired: 'high',
      messages: [{
        role: 'user',
        content: `
Optimize these recommendations using industry benchmarks:

Recommendations: ${JSON.stringify(recommendations.slice(0, 3))}

Industry Benchmarks: ${JSON.stringify(context.industryBenchmark)}

Optimize by:
1. Adjusting budget recommendations to industry standards
2. Setting realistic performance expectations
3. Aligning targeting with industry best practices
4. Incorporating proven industry strategies
5. Updating risk assessments based on industry data

Return optimized recommendations with improved accuracy.
`
      }]
    };

    const response = await this.aiSystem.processRequest(aiRequest);
    
    try {
      return JSON.parse(response.content);
    } catch {
      return recommendations;
    }
  }

  /**
   * Score and rank recommendations
   */
  private async scoreAndRankRecommendations(
    recommendations: CampaignRecommendation[],
    context: RecommendationContext
  ): Promise<CampaignRecommendation[]> {
    const scoredRecommendations = await Promise.all(
      recommendations.map(async (rec) => {
        const score = await this.calculateRecommendationScore(rec, context);
        return {
          ...rec,
          confidence: score.overall,
          rationale: [...(rec.rationale || []), ...score.reasoning]
        };
      })
    );

    // Sort by confidence score (descending)
    return scoredRecommendations.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Calculate recommendation score
   */
  private async calculateRecommendationScore(
    recommendation: CampaignRecommendation,
    context: RecommendationContext
  ): Promise<RecommendationScore> {
    // Market fit score (0-100)
    const marketFit = this.calculateMarketFitScore(recommendation, context);
    
    // Competitive advantage score (0-100)
    const competitiveAdvantage = this.calculateCompetitiveAdvantageScore(recommendation, context);
    
    // Audience alignment score (0-100)
    const audienceAlignment = this.calculateAudienceAlignmentScore(recommendation, context);
    
    // Budget efficiency score (0-100)
    const budgetEfficiency = this.calculateBudgetEfficiencyScore(recommendation, context);
    
    // Risk level score (0-100, higher = lower risk)
    const riskLevel = this.calculateRiskScore(recommendation, context);
    
    // Innovation potential score (0-100)
    const innovationPotential = this.calculateInnovationScore(recommendation, context);

    // Weighted overall score
    const overall = Math.round(
      marketFit * 0.25 +
      competitiveAdvantage * 0.20 +
      audienceAlignment * 0.20 +
      budgetEfficiency * 0.15 +
      riskLevel * 0.10 +
      innovationPotential * 0.10
    );

    const reasoning = [
      `Market fit: ${marketFit}/100`,
      `Competitive advantage: ${competitiveAdvantage}/100`,
      `Audience alignment: ${audienceAlignment}/100`,
      `Budget efficiency: ${budgetEfficiency}/100`,
      `Risk assessment: ${riskLevel}/100`,
      `Innovation potential: ${innovationPotential}/100`
    ];

    return {
      overall,
      factors: {
        marketFit,
        competitiveAdvantage,
        audienceAlignment,
        budgetEfficiency,
        riskLevel,
        innovationPotential
      },
      reasoning
    };
  }

  /**
   * Calculate market fit score
   */
  private calculateMarketFitScore(
    recommendation: CampaignRecommendation,
    context: RecommendationContext
  ): number {
    let score = 50; // Base score

    // Goal alignment
    if (recommendation.type === context.businessGoals.primary) {
      score += 20;
    }

    // Budget alignment
    const budgetRatio = recommendation.budgetRecommendation.dailyBudget.recommended / 
                       (context.businessGoals.budget.monthly / 30);
    if (budgetRatio >= 0.8 && budgetRatio <= 1.2) {
      score += 15;
    }

    // Timeline alignment
    if (recommendation.timeline.setupDays <= 7) {
      score += 10;
    }

    // Performance expectations
    if (recommendation.expectedPerformance.roas.min >= 2.0) {
      score += 5;
    }

    return Math.min(100, score);
  }

  /**
   * Calculate competitive advantage score
   */
  private calculateCompetitiveAdvantageScore(
    recommendation: CampaignRecommendation,
    context: RecommendationContext
  ): number {
    let score = 50;

    // Unique value propositions
    const uniqueElements = context.contentAnalysis.valueProposition.uniqueSellingPoints.length;
    score += Math.min(20, uniqueElements * 5);

    // Differentiation in messaging
    if (recommendation.adCreatives.emotionalTriggers.length > 2) {
      score += 15;
    }

    // Competitive positioning
    if (context.competitorAnalysis) {
      score += 15;
    }

    return Math.min(100, score);
  }

  /**
   * Calculate audience alignment score
   */
  private calculateAudienceAlignmentScore(
    recommendation: CampaignRecommendation,
    context: RecommendationContext
  ): number {
    let score = 50;

    // Target audience specificity
    const audienceSpecificity = 
      recommendation.targetAudience.interests.length +
      recommendation.targetAudience.behaviors.length;
    
    score += Math.min(25, audienceSpecificity * 2);

    // Geographic targeting
    if (recommendation.targeting.geographic.include.length > 0) {
      score += 15;
    }

    // Behavioral targeting
    if (recommendation.targetAudience.behaviors.length > 2) {
      score += 10;
    }

    return Math.min(100, score);
  }

  /**
   * Calculate budget efficiency score
   */
  private calculateBudgetEfficiencyScore(
    recommendation: CampaignRecommendation,
    context: RecommendationContext
  ): number {
    let score = 50;

    // Expected ROAS
    const expectedROAS = recommendation.expectedPerformance.roas.min;
    if (expectedROAS >= 3.0) score += 25;
    else if (expectedROAS >= 2.0) score += 15;
    else if (expectedROAS >= 1.5) score += 10;

    // Budget allocation efficiency
    const allocation = recommendation.budgetRecommendation.budgetAllocation;
    const totalAllocation = allocation.awareness + allocation.consideration + allocation.conversion;
    if (Math.abs(totalAllocation - 100) <= 5) {
      score += 15;
    }

    // Cost efficiency indicators
    if (recommendation.expectedPerformance.cpc.max <= 2.0) {
      score += 10;
    }

    return Math.min(100, score);
  }

  /**
   * Calculate risk score
   */
  private calculateRiskScore(
    recommendation: CampaignRecommendation,
    context: RecommendationContext
  ): number {
    let score = 80; // Start with low risk assumption

    // Risk level assessment
    if (recommendation.risks.level === 'high') score -= 30;
    else if (recommendation.risks.level === 'medium') score -= 15;

    // Mitigation strategies
    score += Math.min(20, recommendation.risks.mitigation.length * 5);

    // Market volatility (based on competitive landscape)
    if (context.industryBenchmark?.competitiveLandscape.marketConcentration === 'fragmented') {
      score -= 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate innovation score
   */
  private calculateInnovationScore(
    recommendation: CampaignRecommendation,
    context: RecommendationContext
  ): number {
    let score = 50;

    // Creative innovation
    if (recommendation.adCreatives.visualConcepts.length > 3) {
      score += 20;
    }

    // Targeting innovation
    if (recommendation.targetAudience.customAudiences.length > 0) {
      score += 15;
    }

    // Technology adoption
    if (recommendation.targeting.devices.includes('mobile')) {
      score += 10;
    }

    // Alternative approaches
    score += Math.min(15, recommendation.alternatives.length * 5);

    return Math.min(100, score);
  }

  /**
   * Generate insights
   */
  private async generateInsights(
    context: RecommendationContext,
    recommendations: CampaignRecommendation[]
  ): Promise<SmartRecommendationResult['insights']> {
    const aiRequest: AIRequest = {
      task: 'analysis',
      priority: 'medium',
      qualityRequired: 'high',
      messages: [{
        role: 'user',
        content: `
Generate strategic insights based on this analysis:

Business: ${context.websiteContent.title}
Recommendations: ${JSON.stringify(recommendations.slice(0, 2))}
Content Analysis: ${JSON.stringify(context.contentAnalysis)}

Generate insights for:
1. Market opportunities
2. Competitive gaps
3. Audience insights
4. Content recommendations
5. Optimization tips

Return as JSON:
{
  "marketOpportunities": ["opportunity1", "opportunity2"],
  "competitiveGaps": ["gap1", "gap2"],
  "audienceInsights": ["insight1", "insight2"],
  "contentRecommendations": ["rec1", "rec2"],
  "optimizationTips": ["tip1", "tip2"]
}
`
      }]
    };

    const response = await this.aiSystem.processRequest(aiRequest);
    
    try {
      return JSON.parse(response.content);
    } catch {
      return {
        marketOpportunities: [],
        competitiveGaps: [],
        audienceInsights: [],
        contentRecommendations: [],
        optimizationTips: []
      };
    }
  }

  /**
   * Generate summary
   */
  private generateSummary(
    recommendations: CampaignRecommendation[],
    context: RecommendationContext
  ): SmartRecommendationResult['summary'] {
    const highPriorityCount = recommendations.filter(r => r.priority === 'high' || r.priority === 'critical').length;
    
    const budgetRange = recommendations.reduce(
      (acc, rec) => ({
        min: Math.min(acc.min, rec.budgetRecommendation.totalBudget.min),
        max: Math.max(acc.max, rec.budgetRecommendation.totalBudget.max)
      }),
      { min: Infinity, max: 0 }
    );

    const avgConfidence = recommendations.reduce((sum, rec) => sum + rec.confidence, 0) / recommendations.length;

    return {
      totalRecommendations: recommendations.length,
      highPriorityCount,
      estimatedBudget: {
        min: budgetRange.min === Infinity ? 0 : budgetRange.min,
        max: budgetRange.max,
        currency: context.businessGoals.budget.currency
      },
      timelineEstimate: `${Math.min(...recommendations.map(r => r.timeline.setupDays))}-${Math.max(...recommendations.map(r => r.timeline.setupDays))} days`,
      successProbability: Math.round(avgConfidence)
    };
  }

  /**
   * Generate fallback recommendations
   */
  private generateFallbackRecommendations(context: RecommendationContext): CampaignRecommendation[] {
    const baseRec: CampaignRecommendation = {
      id: `fallback_${Date.now()}`,
      type: 'awareness',
      priority: 'medium',
      confidence: 60,
      title: 'Brand Awareness Campaign',
      description: 'Basic brand awareness campaign to increase visibility',
      rationale: ['Fallback recommendation due to analysis limitations'],
      targetAudience: {
        demographics: {
          ageRange: '25-54',
          gender: ['all'],
          income: 'middle',
          education: 'any',
          location: ['local']
        },
        interests: [],
        behaviors: [],
        customAudiences: []
      },
      adCreatives: {
        headlines: ['Discover Our Services'],
        descriptions: ['Learn more about what we offer'],
        callsToAction: ['Learn More'],
        visualConcepts: ['Professional imagery'],
        copyTone: 'professional',
        emotionalTriggers: []
      },
      budgetRecommendation: {
        dailyBudget: {
          min: 20,
          recommended: 50,
          max: 100
        },
        totalBudget: {
          min: 600,
          recommended: 1500,
          max: 3000
        },
        bidStrategy: 'automatic',
        budgetAllocation: {
          awareness: 60,
          consideration: 25,
          conversion: 15
        }
      },
      targeting: {
        keywords: {
          primary: [],
          secondary: [],
          negative: []
        },
        placements: ['automatic'],
        devices: ['all'],
        schedule: {
          days: ['all'],
          hours: ['business'],
          timezone: 'local'
        },
        geographic: {
          include: ['local'],
          exclude: []
        }
      },
      expectedPerformance: {
        reach: { min: 1000, max: 5000 },
        ctr: { min: 1.0, max: 3.0 },
        cpc: { min: 0.5, max: 2.0 },
        conversions: { min: 10, max: 50 },
        roas: { min: 1.5, max: 3.0 }
      },
      timeline: {
        setupDays: 3,
        optimizationPeriod: 14,
        reviewMilestones: ['Week 1', 'Week 2', 'Month 1']
      },
      risks: {
        level: 'medium',
        factors: ['Limited data'],
        mitigation: ['Monitor closely', 'Adjust based on performance']
      },
      alternatives: []
    };

    return [baseRec];
  }

  /**
   * Calculate data quality score
   */
  private calculateDataQuality(context: RecommendationContext): number {
    let score = 0;
    let factors = 0;

    // Website content quality
    if (context.websiteContent.bodyText.length > 1000) score += 20;
    factors++;

    // Content analysis completeness
    if (context.contentAnalysis.productsServices.length > 0) score += 20;
    factors++;

    // Competitor analysis availability
    if (context.competitorAnalysis) score += 20;
    factors++;

    // Industry benchmark availability
    if (context.industryBenchmark) score += 20;
    factors++;

    // Business goals completeness
    if (context.businessGoals.budget.monthly > 0) score += 20;
    factors++;

    return score;
  }

  /**
   * Calculate overall confidence
   */
  private calculateOverallConfidence(recommendations: CampaignRecommendation[]): number {
    if (recommendations.length === 0) return 0;
    return recommendations.reduce((sum, rec) => sum + rec.confidence, 0) / recommendations.length;
  }

  /**
   * Generate analysis ID
   */
  private generateAnalysisId(): string {
    return `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get recommendation history
   */
  getRecommendationHistory(): SmartRecommendationResult[] {
    return Array.from(this.recommendationHistory.values());
  }

  /**
   * Get recommendation by ID
   */
  getRecommendationById(analysisId: string): SmartRecommendationResult | undefined {
    return this.recommendationHistory.get(analysisId);
  }
}