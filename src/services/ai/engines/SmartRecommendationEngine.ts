import { aiServiceManager } from '../AIServiceManager';
import { WebsiteAnalysisResult } from '../analyzers/WebsiteAnalyzer';
import { BusinessClassification } from '../analyzers/BusinessClassifier';
import { CompetitorAnalysis } from '../analyzers/CompetitorAnalyzer';
import { BrandVoiceProfile } from '../analyzers/BrandVoiceAnalyzer';
import { logger } from '../../../utils/logger';

export interface CampaignRecommendationRequest {
  websiteUrl: string;
  businessGoals: string[];
  targetAudience?: string[];
  budget?: {
    total: number;
    timeframe: 'daily' | 'weekly' | 'monthly';
    currency: string;
  };
  platforms?: string[];
  campaignType?: 'awareness' | 'conversion' | 'engagement' | 'traffic' | 'leads';
  industry?: string;
  competitorUrls?: string[];
  currentCampaigns?: {
    platform: string;
    performance: {
      impressions: number;
      clicks: number;
      conversions: number;
      cost: number;
    };
  }[];
  preferences?: {
    riskTolerance: 'low' | 'medium' | 'high';
    innovationLevel: 'conservative' | 'moderate' | 'aggressive';
    contentStyle: 'professional' | 'casual' | 'creative' | 'mixed';
  };
}

export interface SmartCampaignRecommendation {
  id: string;
  name: string;
  description: string;
  confidence: number;
  priority: 'high' | 'medium' | 'low';
  
  strategy: {
    objective: string;
    approach: string;
    keyTactics: string[];
    timeline: {
      phase: string;
      duration: string;
      activities: string[];
    }[];
  };
  
  targeting: {
    demographics: {
      ageRange: string;
      gender: string[];
      income: string;
      education: string;
      location: string[];
    };
    psychographics: {
      interests: string[];
      behaviors: string[];
      values: string[];
      lifestyle: string[];
    };
    platforms: {
      platform: string;
      audience_size: number;
      targeting_options: string[];
      recommended_placements: string[];
    }[];
  };
  
  content: {
    messaging: {
      primary_message: string;
      supporting_messages: string[];
      value_propositions: string[];
      emotional_triggers: string[];
    };
    creative: {
      ad_formats: string[];
      visual_style: string;
      copy_variations: {
        headline: string;
        description: string;
        cta: string;
        tone: string;
      }[];
      asset_requirements: {
        type: string;
        specifications: string;
        quantity: number;
      }[];
    };
    landing_pages: {
      url: string;
      optimization_score: number;
      recommendations: string[];
    }[];
  };
  
  budget: {
    allocation: {
      platform: string;
      percentage: number;
      daily_budget: number;
      rationale: string;
    }[];
    bidding: {
      strategy: string;
      target_cpa?: number;
      target_roas?: number;
      max_cpc?: number;
    };
    timeline: {
      ramp_up_period: string;
      optimization_period: string;
      scaling_period: string;
    };
  };
  
  performance: {
    predictions: {
      metric: string;
      predicted_value: number;
      confidence_interval: [number, number];
      timeframe: string;
    }[];
    kpis: {
      primary: string[];
      secondary: string[];
      benchmarks: {
        metric: string;
        industry_average: number;
        target: number;
      }[];
    };
    optimization: {
      testing_plan: {
        element: string;
        variations: string[];
        success_criteria: string;
      }[];
      monitoring_schedule: string;
      adjustment_triggers: string[];
    };
  };
  
  risks: {
    level: 'low' | 'medium' | 'high';
    factors: {
      risk: string;
      probability: number;
      impact: string;
      mitigation: string;
    }[];
    contingency_plans: string[];
  };
  
  alternatives: {
    id: string;
    name: string;
    description: string;
    key_differences: string[];
    trade_offs: {
      pros: string[];
      cons: string[];
    };
  }[];
  
  implementation: {
    setup_steps: {
      step: string;
      platform: string;
      estimated_time: string;
      requirements: string[];
    }[];
    launch_checklist: string[];
    success_metrics: string[];
    review_schedule: string;
  };
}

export interface RecommendationContext {
  websiteAnalysis: WebsiteAnalysisResult;
  businessClassification: BusinessClassification;
  competitorAnalysis: CompetitorAnalysis;
  brandVoice: BrandVoiceProfile;
  marketData?: {
    industry_trends: string[];
    seasonal_factors: string[];
    competitive_landscape: string;
  };
}

export class SmartRecommendationEngine {
  private industryBenchmarks = {
    'E-commerce': {
      ctr: { min: 0.8, avg: 1.2, max: 2.5 },
      cpc: { min: 0.5, avg: 1.2, max: 3.0 },
      conversion_rate: { min: 1.5, avg: 2.8, max: 5.5 },
      roas: { min: 3.0, avg: 4.5, max: 8.0 }
    },
    'SaaS': {
      ctr: { min: 1.0, avg: 1.8, max: 3.5 },
      cpc: { min: 2.0, avg: 4.5, max: 12.0 },
      conversion_rate: { min: 2.0, avg: 3.5, max: 7.0 },
      roas: { min: 4.0, avg: 6.0, max: 12.0 }
    },
    'Healthcare': {
      ctr: { min: 1.2, avg: 2.0, max: 4.0 },
      cpc: { min: 1.5, avg: 3.5, max: 8.0 },
      conversion_rate: { min: 3.0, avg: 5.0, max: 8.5 },
      roas: { min: 3.5, avg: 5.5, max: 10.0 }
    },
    'Financial Services': {
      ctr: { min: 0.9, avg: 1.5, max: 3.0 },
      cpc: { min: 3.0, avg: 6.5, max: 15.0 },
      conversion_rate: { min: 2.5, avg: 4.0, max: 7.5 },
      roas: { min: 4.5, avg: 7.0, max: 15.0 }
    },
    'Education': {
      ctr: { min: 1.1, avg: 1.9, max: 3.8 },
      cpc: { min: 1.0, avg: 2.8, max: 6.5 },
      conversion_rate: { min: 4.0, avg: 6.5, max: 12.0 },
      roas: { min: 3.0, avg: 5.0, max: 9.0 }
    }
  };

  private platformCapabilities = {
    'Facebook': {
      strengths: ['Detailed targeting', 'Visual content', 'Social proof', 'Lookalike audiences'],
      best_for: ['B2C', 'Brand awareness', 'Engagement', 'Local businesses'],
      ad_formats: ['Image', 'Video', 'Carousel', 'Collection', 'Stories'],
      targeting_options: ['Demographics', 'Interests', 'Behaviors', 'Custom audiences', 'Lookalikes']
    },
    'Google Ads': {
      strengths: ['High intent traffic', 'Keyword targeting', 'Shopping ads', 'Local campaigns'],
      best_for: ['B2B', 'B2C', 'E-commerce', 'Lead generation', 'Direct response'],
      ad_formats: ['Search', 'Display', 'Shopping', 'Video', 'App'],
      targeting_options: ['Keywords', 'Demographics', 'Interests', 'Remarketing', 'Similar audiences']
    },
    'LinkedIn': {
      strengths: ['Professional targeting', 'B2B focus', 'Job title targeting', 'Company targeting'],
      best_for: ['B2B', 'Professional services', 'Recruitment', 'Lead generation'],
      ad_formats: ['Sponsored content', 'Message ads', 'Text ads', 'Dynamic ads'],
      targeting_options: ['Job titles', 'Companies', 'Industries', 'Skills', 'Groups']
    },
    'Instagram': {
      strengths: ['Visual storytelling', 'Young demographics', 'Influencer integration', 'Shopping features'],
      best_for: ['B2C', 'Fashion', 'Food', 'Lifestyle', 'E-commerce'],
      ad_formats: ['Photo', 'Video', 'Stories', 'Reels', 'Shopping'],
      targeting_options: ['Demographics', 'Interests', 'Behaviors', 'Custom audiences']
    },
    'TikTok': {
      strengths: ['Gen Z reach', 'Viral potential', 'Creative formats', 'Authentic content'],
      best_for: ['B2C', 'Entertainment', 'Fashion', 'Food', 'Gaming'],
      ad_formats: ['In-feed', 'Branded hashtag', 'Branded effects', 'TopView'],
      targeting_options: ['Demographics', 'Interests', 'Behaviors', 'Custom audiences']
    }
  };

  constructor() {
    logger.info('SmartRecommendationEngine initialized');
  }

  /**
   * Generate comprehensive campaign recommendations
   */
  public async generateRecommendations(
    request: CampaignRecommendationRequest,
    context: RecommendationContext
  ): Promise<SmartCampaignRecommendation[]> {
    const startTime = Date.now();
    
    logger.info('Generating smart campaign recommendations', {
      websiteUrl: request.websiteUrl,
      campaignType: request.campaignType,
      platforms: request.platforms
    });

    try {
      // Analyze request and context
      const analysisResult = await this.analyzeRecommendationContext(request, context);
      
      // Generate base recommendations
      const baseRecommendations = await this.generateBaseRecommendations(request, context, analysisResult);
      
      // Enhance with AI insights
      const enhancedRecommendations = await this.enhanceWithAIInsights(baseRecommendations, context);
      
      // Add performance predictions
      const recommendationsWithPredictions = await this.addPerformancePredictions(
        enhancedRecommendations,
        context,
        request
      );
      
      // Generate alternatives
      const finalRecommendations = await this.generateAlternatives(
        recommendationsWithPredictions,
        context,
        request
      );
      
      // Sort by confidence and priority
      const sortedRecommendations = this.sortRecommendations(finalRecommendations);
      
      const processingTime = Date.now() - startTime;
      logger.info('Smart recommendations generated', {
        count: sortedRecommendations.length,
        processingTime,
        topRecommendation: sortedRecommendations[0]?.name
      });
      
      return sortedRecommendations;
    } catch (error: any) {
      logger.error('Smart recommendation generation failed:', error);
      throw new Error(`Smart recommendation generation failed: ${error.message}`);
    }
  }

  private async analyzeRecommendationContext(
    request: CampaignRecommendationRequest,
    context: RecommendationContext
  ): Promise<{
    primaryObjective: string;
    targetPlatforms: string[];
    budgetStrategy: string;
    riskProfile: string;
    competitiveAdvantages: string[];
    marketOpportunities: string[];
  }> {
    // Determine primary objective
    const primaryObjective = this.determinePrimaryObjective(request, context);
    
    // Select optimal platforms
    const targetPlatforms = this.selectOptimalPlatforms(request, context);
    
    // Determine budget strategy
    const budgetStrategy = this.determineBudgetStrategy(request, context);
    
    // Assess risk profile
    const riskProfile = this.assessRiskProfile(request, context);
    
    // Identify competitive advantages
    const competitiveAdvantages = this.identifyCompetitiveAdvantages(context);
    
    // Find market opportunities
    const marketOpportunities = await this.identifyMarketOpportunities(context);
    
    return {
      primaryObjective,
      targetPlatforms,
      budgetStrategy,
      riskProfile,
      competitiveAdvantages,
      marketOpportunities
    };
  }

  private determinePrimaryObjective(
    request: CampaignRecommendationRequest,
    context: RecommendationContext
  ): string {
    if (request.campaignType) {
      return request.campaignType;
    }
    
    // Infer from business goals and classification
    const goals = request.businessGoals.join(' ').toLowerCase();
    const businessStage = context.businessClassification.businessStage;
    
    if (goals.includes('awareness') || goals.includes('brand') || businessStage === 'startup') {
      return 'awareness';
    }
    
    if (goals.includes('sales') || goals.includes('revenue') || goals.includes('conversion')) {
      return 'conversion';
    }
    
    if (goals.includes('leads') || goals.includes('contact') || goals.includes('signup')) {
      return 'leads';
    }
    
    if (goals.includes('traffic') || goals.includes('visitors')) {
      return 'traffic';
    }
    
    if (goals.includes('engagement') || goals.includes('community')) {
      return 'engagement';
    }
    
    return 'conversion'; // Default
  }

  private selectOptimalPlatforms(
    request: CampaignRecommendationRequest,
    context: RecommendationContext
  ): string[] {
    if (request.platforms && request.platforms.length > 0) {
      return request.platforms;
    }
    
    const platforms: string[] = [];
    const businessType = context.businessClassification.businessType;
    const targetAudience = context.businessClassification.targetAudience;
    const budget = request.budget?.total || 1000;
    
    // Always include Google Ads for most businesses
    if (budget >= 500) {
      platforms.push('Google Ads');
    }
    
    // Add Facebook for B2C and local businesses
    if (businessType.includes('B2C') || businessType.includes('Local') || budget >= 300) {
      platforms.push('Facebook');
    }
    
    // Add LinkedIn for B2B
    if (businessType.includes('B2B') && budget >= 1000) {
      platforms.push('LinkedIn');
    }
    
    // Add Instagram for visual businesses and younger demographics
    if (this.isVisualBusiness(context) || this.hasYoungDemographics(targetAudience)) {
      platforms.push('Instagram');
    }
    
    return platforms.length > 0 ? platforms : ['Google Ads', 'Facebook'];
  }

  private isVisualBusiness(context: RecommendationContext): boolean {
    const industry = context.businessClassification.industry.toLowerCase();
    const visualIndustries = ['fashion', 'food', 'travel', 'beauty', 'art', 'design', 'photography', 'retail'];
    return visualIndustries.some(vi => industry.includes(vi));
  }

  private hasYoungDemographics(targetAudience: string[]): boolean {
    const youngKeywords = ['young', 'millennial', 'gen z', 'student', 'teen', '18-', '20-', '25-'];
    return targetAudience.some(audience => 
      youngKeywords.some(keyword => audience.toLowerCase().includes(keyword))
    );
  }

  private determineBudgetStrategy(
    request: CampaignRecommendationRequest,
    context: RecommendationContext
  ): string {
    const budget = request.budget?.total || 1000;
    const businessStage = context.businessClassification.businessStage;
    const riskTolerance = request.preferences?.riskTolerance || 'medium';
    
    if (budget < 500 || businessStage === 'startup') {
      return 'conservative';
    }
    
    if (budget > 5000 && riskTolerance === 'high') {
      return 'aggressive';
    }
    
    return 'balanced';
  }

  private assessRiskProfile(
    request: CampaignRecommendationRequest,
    context: RecommendationContext
  ): string {
    const riskTolerance = request.preferences?.riskTolerance || 'medium';
    const businessStage = context.businessClassification.businessStage;
    const competitorCount = context.competitorAnalysis.competitors.length;
    
    let riskScore = 0;
    
    // Risk tolerance
    if (riskTolerance === 'high') riskScore += 2;
    else if (riskTolerance === 'medium') riskScore += 1;
    
    // Business stage
    if (businessStage === 'growth' || businessStage === 'mature') riskScore += 1;
    
    // Competition level
    if (competitorCount < 3) riskScore += 1;
    
    if (riskScore >= 3) return 'high';
    if (riskScore >= 1) return 'medium';
    return 'low';
  }

  private identifyCompetitiveAdvantages(context: RecommendationContext): string[] {
    const advantages: string[] = [];
    
    // Brand voice advantages
    if (context.brandVoice.brand_consistency.score > 80) {
      advantages.push('Strong brand consistency');
    }
    
    if (context.brandVoice.competitive_positioning.unique_elements.length > 0) {
      advantages.push(...context.brandVoice.competitive_positioning.unique_elements);
    }
    
    // Business advantages
    if (context.businessClassification.businessStage === 'mature') {
      advantages.push('Established market presence');
    }
    
    if (context.websiteAnalysis.performance.loadTime < 3) {
      advantages.push('Fast website performance');
    }
    
    if (context.websiteAnalysis.performance.mobileOptimized) {
      advantages.push('Mobile-optimized experience');
    }
    
    return advantages.slice(0, 5); // Limit to top 5
  }

  private async identifyMarketOpportunities(context: RecommendationContext): Promise<string[]> {
    const prompt = `Based on this business analysis, identify market opportunities:

Industry: ${context.businessClassification.industry}
Business Type: ${context.businessClassification.businessType}
Target Audience: ${context.businessClassification.targetAudience.join(', ')}
Competitors: ${context.competitorAnalysis.competitors.map(c => c.name).join(', ')}
Brand Personality: ${context.brandVoice.personality.primary}

Identify 3-5 specific market opportunities for digital advertising campaigns.

Provide response as JSON array:
["opportunity1", "opportunity2", "opportunity3"]`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.4,
        maxTokens: 500,
        systemPrompt: 'You are a market research expert identifying digital advertising opportunities.'
      });

      const jsonMatch = response.content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return ['Untapped audience segments', 'Seasonal campaign opportunities', 'Competitor gap exploitation'];
    } catch (error) {
      logger.error('Market opportunity identification failed:', error);
      return ['Market expansion opportunities', 'Digital transformation trends', 'Emerging platform adoption'];
    }
  }

  private async generateBaseRecommendations(
    request: CampaignRecommendationRequest,
    context: RecommendationContext,
    analysis: any
  ): Promise<Partial<SmartCampaignRecommendation>[]> {
    const recommendations: Partial<SmartCampaignRecommendation>[] = [];
    
    // Generate primary recommendation
    const primaryRec = await this.generatePrimaryRecommendation(request, context, analysis);
    recommendations.push(primaryRec);
    
    // Generate alternative approaches
    if (analysis.targetPlatforms.length > 1) {
      const platformSpecificRec = await this.generatePlatformSpecificRecommendation(request, context, analysis);
      recommendations.push(platformSpecificRec);
    }
    
    // Generate budget-optimized recommendation
    if (request.budget && request.budget.total < 2000) {
      const budgetOptimizedRec = await this.generateBudgetOptimizedRecommendation(request, context, analysis);
      recommendations.push(budgetOptimizedRec);
    }
    
    // Generate growth-focused recommendation
    if (context.businessClassification.businessStage === 'growth') {
      const growthRec = await this.generateGrowthFocusedRecommendation(request, context, analysis);
      recommendations.push(growthRec);
    }
    
    return recommendations;
  }

  private async generatePrimaryRecommendation(
    request: CampaignRecommendationRequest,
    context: RecommendationContext,
    analysis: any
  ): Promise<Partial<SmartCampaignRecommendation>> {
    const id = `primary-${Date.now()}`;
    const name = `${analysis.primaryObjective.charAt(0).toUpperCase() + analysis.primaryObjective.slice(1)} Campaign`;
    
    return {
      id,
      name,
      description: `Comprehensive ${analysis.primaryObjective} campaign optimized for ${context.businessClassification.industry} businesses`,
      confidence: 0.85,
      priority: 'high',
      
      strategy: {
        objective: analysis.primaryObjective,
        approach: this.determineApproach(analysis.primaryObjective, context),
        keyTactics: this.generateKeyTactics(analysis.primaryObjective, context),
        timeline: this.generateTimeline(analysis.primaryObjective, request.budget)
      },
      
      targeting: await this.generateTargeting(request, context, analysis.targetPlatforms),
      content: await this.generateContentStrategy(context, analysis.primaryObjective),
      budget: this.generateBudgetAllocation(request, analysis.targetPlatforms, analysis.budgetStrategy)
    };
  }

  private async generatePlatformSpecificRecommendation(
    request: CampaignRecommendationRequest,
    context: RecommendationContext,
    analysis: any
  ): Promise<Partial<SmartCampaignRecommendation>> {
    const primaryPlatform = analysis.targetPlatforms[0];
    const id = `platform-${primaryPlatform.toLowerCase().replace(' ', '-')}-${Date.now()}`;
    const name = `${primaryPlatform}-Focused Campaign`;
    
    return {
      id,
      name,
      description: `Specialized campaign optimized specifically for ${primaryPlatform} audience and features`,
      confidence: 0.75,
      priority: 'medium',
      
      strategy: {
        objective: analysis.primaryObjective,
        approach: `Platform-specific optimization for ${primaryPlatform}`,
        keyTactics: this.generatePlatformSpecificTactics(primaryPlatform, context),
        timeline: this.generateTimeline(analysis.primaryObjective, request.budget)
      }
    };
  }

  private async generateBudgetOptimizedRecommendation(
    request: CampaignRecommendationRequest,
    context: RecommendationContext,
    analysis: any
  ): Promise<Partial<SmartCampaignRecommendation>> {
    const id = `budget-optimized-${Date.now()}`;
    const name = 'Budget-Optimized Campaign';
    
    return {
      id,
      name,
      description: 'Cost-effective campaign designed to maximize ROI with limited budget',
      confidence: 0.70,
      priority: 'medium',
      
      strategy: {
        objective: analysis.primaryObjective,
        approach: 'Budget-conscious approach with focus on high-ROI activities',
        keyTactics: this.generateBudgetOptimizedTactics(context),
        timeline: this.generateTimeline(analysis.primaryObjective, request.budget)
      }
    };
  }

  private async generateGrowthFocusedRecommendation(
    request: CampaignRecommendationRequest,
    context: RecommendationContext,
    analysis: any
  ): Promise<Partial<SmartCampaignRecommendation>> {
    const id = `growth-focused-${Date.now()}`;
    const name = 'Growth Acceleration Campaign';
    
    return {
      id,
      name,
      description: 'Aggressive growth campaign designed to scale business rapidly',
      confidence: 0.80,
      priority: 'high',
      
      strategy: {
        objective: 'conversion',
        approach: 'Aggressive scaling with focus on customer acquisition',
        keyTactics: this.generateGrowthTactics(context),
        timeline: this.generateTimeline('conversion', request.budget)
      }
    };
  }

  private determineApproach(objective: string, context: RecommendationContext): string {
    const approaches = {
      'awareness': 'Multi-channel brand awareness with focus on reach and frequency',
      'conversion': 'Performance-driven approach with focus on ROI and customer acquisition',
      'engagement': 'Community-building approach with focus on interaction and loyalty',
      'traffic': 'SEO and SEM optimization with focus on qualified traffic generation',
      'leads': 'Lead generation funnel with focus on quality lead capture and nurturing'
    };
    
    return approaches[objective as keyof typeof approaches] || approaches['conversion'];
  }

  private generateKeyTactics(objective: string, context: RecommendationContext): string[] {
    const baseTactics = {
      'awareness': [
        'Brand storytelling campaigns',
        'Influencer partnerships',
        'Video content marketing',
        'Social media engagement'
      ],
      'conversion': [
        'Retargeting campaigns',
        'Landing page optimization',
        'A/B testing implementation',
        'Conversion funnel optimization'
      ],
      'engagement': [
        'Community building initiatives',
        'User-generated content campaigns',
        'Interactive content creation',
        'Social listening and response'
      ],
      'traffic': [
        'SEO content optimization',
        'Keyword targeting campaigns',
        'Content marketing strategy',
        'Technical SEO improvements'
      ],
      'leads': [
        'Lead magnet creation',
        'Email marketing automation',
        'Progressive profiling',
        'Lead scoring implementation'
      ]
    };
    
    const tactics = baseTactics[objective as keyof typeof baseTactics] || baseTactics['conversion'];
    
    // Add industry-specific tactics
    const industry = context.businessClassification.industry.toLowerCase();
    if (industry.includes('ecommerce') || industry.includes('retail')) {
      tactics.push('Shopping campaign optimization');
    }
    
    if (industry.includes('saas') || industry.includes('software')) {
      tactics.push('Free trial campaigns');
    }
    
    return tactics;
  }

  private generatePlatformSpecificTactics(platform: string, context: RecommendationContext): string[] {
    const platformTactics = {
      'Facebook': [
        'Lookalike audience creation',
        'Dynamic product ads',
        'Facebook Pixel optimization',
        'Custom audience segmentation'
      ],
      'Google Ads': [
        'Smart bidding implementation',
        'Responsive search ads',
        'Shopping campaign optimization',
        'Local campaign setup'
      ],
      'LinkedIn': [
        'Account-based marketing',
        'Lead generation forms',
        'Sponsored InMail campaigns',
        'Company page optimization'
      ],
      'Instagram': [
        'Stories advertising',
        'Shopping tags implementation',
        'Influencer collaboration',
        'Reels content creation'
      ]
    };
    
    return platformTactics[platform as keyof typeof platformTactics] || [];
  }

  private generateBudgetOptimizedTactics(context: RecommendationContext): string[] {
    return [
      'Long-tail keyword targeting',
      'Organic social media focus',
      'Email marketing automation',
      'Content repurposing strategy',
      'Local SEO optimization',
      'Referral program implementation'
    ];
  }

  private generateGrowthTactics(context: RecommendationContext): string[] {
    return [
      'Aggressive retargeting campaigns',
      'Lookalike audience scaling',
      'Multi-channel attribution',
      'Conversion rate optimization',
      'Customer lifetime value optimization',
      'Rapid A/B testing cycles'
    ];
  }

  private generateTimeline(objective: string, budget?: CampaignRecommendationRequest['budget']): any[] {
    const budgetAmount = budget?.total || 1000;
    
    if (budgetAmount < 1000) {
      return [
        {
          phase: 'Setup & Launch',
          duration: '1-2 weeks',
          activities: ['Campaign setup', 'Initial testing', 'Baseline measurement']
        },
        {
          phase: 'Optimization',
          duration: '2-4 weeks',
          activities: ['Performance monitoring', 'Basic optimizations', 'Budget adjustments']
        },
        {
          phase: 'Scaling',
          duration: '4+ weeks',
          activities: ['Gradual scaling', 'Audience expansion', 'Performance reporting']
        }
      ];
    }
    
    return [
      {
        phase: 'Foundation',
        duration: '1-2 weeks',
        activities: ['Campaign setup', 'Tracking implementation', 'Initial audience testing']
      },
      {
        phase: 'Testing & Learning',
        duration: '2-4 weeks',
        activities: ['A/B testing', 'Audience refinement', 'Creative optimization']
      },
      {
        phase: 'Optimization',
        duration: '4-6 weeks',
        activities: ['Performance optimization', 'Budget reallocation', 'Advanced targeting']
      },
      {
        phase: 'Scaling',
        duration: '6+ weeks',
        activities: ['Audience expansion', 'Budget scaling', 'New platform testing']
      }
    ];
  }

  private async generateTargeting(
    request: CampaignRecommendationRequest,
    context: RecommendationContext,
    platforms: string[]
  ): Promise<SmartCampaignRecommendation['targeting']> {
    // Generate demographics
    const demographics = this.generateDemographics(context);
    
    // Generate psychographics
    const psychographics = this.generatePsychographics(context);
    
    // Generate platform-specific targeting
    const platformTargeting = await this.generatePlatformTargeting(platforms, context);
    
    return {
      demographics,
      psychographics,
      platforms: platformTargeting
    };
  }

  private generateDemographics(context: RecommendationContext): SmartCampaignRecommendation['targeting']['demographics'] {
    const targetAudience = context.businessClassification.targetAudience;
    
    // Extract age range
    let ageRange = '25-54';
    for (const audience of targetAudience) {
      const ageMatch = audience.match(/(\d+)[-–](\d+)/);
      if (ageMatch) {
        ageRange = `${ageMatch[1]}-${ageMatch[2]}`;
        break;
      }
    }
    
    // Determine gender
    const genderKeywords = targetAudience.join(' ').toLowerCase();
    let gender = ['All'];
    if (genderKeywords.includes('women') || genderKeywords.includes('female')) {
      gender = ['Female'];
    } else if (genderKeywords.includes('men') || genderKeywords.includes('male')) {
      gender = ['Male'];
    }
    
    // Determine income level
    let income = 'Middle class';
    if (genderKeywords.includes('high income') || genderKeywords.includes('affluent')) {
      income = 'High income';
    } else if (genderKeywords.includes('budget') || genderKeywords.includes('affordable')) {
      income = 'Lower-middle class';
    }
    
    // Determine education
    let education = 'High school+';
    if (genderKeywords.includes('professional') || genderKeywords.includes('executive')) {
      education = 'College+';
    }
    
    return {
      ageRange,
      gender,
      income,
      education,
      location: ['United States'] // Default, could be enhanced with geo-detection
    };
  }

  private generatePsychographics(context: RecommendationContext): SmartCampaignRecommendation['targeting']['psychographics'] {
    const interests = [...context.businessClassification.interests];
    const behaviors = [...context.businessClassification.behaviors];
    
    // Add brand voice-based interests
    if (context.brandVoice.personality.primary === 'Innovative') {
      interests.push('Technology', 'Innovation', 'Early adopters');
    }
    
    if (context.brandVoice.personality.primary === 'Sophisticated') {
      interests.push('Luxury goods', 'Premium brands', 'Quality products');
    }
    
    // Add industry-specific interests
    const industry = context.businessClassification.industry.toLowerCase();
    if (industry.includes('fitness') || industry.includes('health')) {
      interests.push('Health and wellness', 'Fitness', 'Nutrition');
    }
    
    return {
      interests: interests.slice(0, 10),
      behaviors: behaviors.slice(0, 8),
      values: context.brandVoice.personality.traits.slice(0, 5),
      lifestyle: this.inferLifestyle(context)
    };
  }

  private inferLifestyle(context: RecommendationContext): string[] {
    const lifestyle: string[] = [];
    const industry = context.businessClassification.industry.toLowerCase();
    const personality = context.brandVoice.personality.primary.toLowerCase();
    
    if (industry.includes('tech') || personality.includes('innovative')) {
      lifestyle.push('Tech-savvy', 'Early adopters');
    }
    
    if (industry.includes('luxury') || personality.includes('sophisticated')) {
      lifestyle.push('Affluent', 'Quality-conscious');
    }
    
    if (industry.includes('fitness') || industry.includes('health')) {
      lifestyle.push('Health-conscious', 'Active lifestyle');
    }
    
    return lifestyle;
  }

  private async generatePlatformTargeting(
    platforms: string[],
    context: RecommendationContext
  ): Promise<SmartCampaignRecommendation['targeting']['platforms']> {
    const platformTargeting: SmartCampaignRecommendation['targeting']['platforms'] = [];
    
    for (const platform of platforms) {
      const capabilities = this.platformCapabilities[platform as keyof typeof this.platformCapabilities];
      if (!capabilities) continue;
      
      const audienceSize = this.estimateAudienceSize(platform, context);
      
      platformTargeting.push({
        platform,
        audience_size: audienceSize,
        targeting_options: capabilities.targeting_options,
        recommended_placements: this.getRecommendedPlacements(platform, context)
      });
    }
    
    return platformTargeting;
  }

  private estimateAudienceSize(platform: string, context: RecommendationContext): number {
    // Simplified audience size estimation
    const baseSize = {
      'Facebook': 2000000,
      'Google Ads': 1500000,
      'LinkedIn': 500000,
      'Instagram': 1000000,
      'TikTok': 800000
    };
    
    const base = baseSize[platform as keyof typeof baseSize] || 1000000;
    
    // Adjust based on industry and targeting
    const industry = context.businessClassification.industry.toLowerCase();
    let multiplier = 1;
    
    if (industry.includes('tech') && platform === 'LinkedIn') multiplier = 1.5;
    if (industry.includes('fashion') && platform === 'Instagram') multiplier = 1.3;
    if (industry.includes('b2b') && platform === 'LinkedIn') multiplier = 1.4;
    
    return Math.round(base * multiplier);
  }

  private getRecommendedPlacements(platform: string, context: RecommendationContext): string[] {
    const placements = {
      'Facebook': ['News Feed', 'Right Column', 'Stories', 'Marketplace'],
      'Google Ads': ['Search Results', 'Display Network', 'YouTube', 'Shopping'],
      'LinkedIn': ['Feed', 'Right Rail', 'Message Ads', 'Spotlight'],
      'Instagram': ['Feed', 'Stories', 'Reels', 'Explore'],
      'TikTok': ['For You Page', 'Branded Hashtag', 'TopView']
    };
    
    return placements[platform as keyof typeof placements] || [];
  }

  private async generateContentStrategy(
    context: RecommendationContext,
    objective: string
  ): Promise<SmartCampaignRecommendation['content']> {
    const messaging = {
      primary_message: context.brandVoice.messaging.valueProposition,
      supporting_messages: context.brandVoice.messaging.keyMessages,
      value_propositions: context.brandVoice.messaging.benefits,
      emotional_triggers: context.brandVoice.messaging.emotionalTriggers
    };
    
    const creative = await this.generateCreativeStrategy(context, objective);
    const landingPages = this.generateLandingPageRecommendations(context);
    
    return {
      messaging,
      creative,
      landing_pages: landingPages
    };
  }

  private async generateCreativeStrategy(
    context: RecommendationContext,
    objective: string
  ): Promise<SmartCampaignRecommendation['content']['creative']> {
    const adFormats = this.getRecommendedAdFormats(objective, context);
    const visualStyle = this.determineVisualStyle(context);
    const copyVariations = await this.generateCopyVariations(context, objective);
    const assetRequirements = this.generateAssetRequirements(adFormats);
    
    return {
      ad_formats: adFormats,
      visual_style: visualStyle,
      copy_variations: copyVariations,
      asset_requirements: assetRequirements
    };
  }

  private getRecommendedAdFormats(objective: string, context: RecommendationContext): string[] {
    const formatsByObjective = {
      'awareness': ['Video', 'Image', 'Carousel'],
      'conversion': ['Single Image', 'Video', 'Collection'],
      'engagement': ['Video', 'Carousel', 'Stories'],
      'traffic': ['Single Image', 'Text', 'Responsive'],
      'leads': ['Lead Form', 'Single Image', 'Video']
    };
    
    const baseFormats = formatsByObjective[objective as keyof typeof formatsByObjective] || ['Single Image', 'Video'];
    
    // Add industry-specific formats
    const industry = context.businessClassification.industry.toLowerCase();
    if (industry.includes('ecommerce') || industry.includes('retail')) {
      baseFormats.push('Shopping', 'Dynamic Product');
    }
    
    return baseFormats;
  }

  private determineVisualStyle(context: RecommendationContext): string {
    const personality = context.brandVoice.personality.primary.toLowerCase();
    const industry = context.businessClassification.industry.toLowerCase();
    
    if (personality.includes('sophisticated') || personality.includes('elegant')) {
      return 'Minimalist and elegant';
    }
    
    if (personality.includes('friendly') || personality.includes('approachable')) {
      return 'Warm and inviting';
    }
    
    if (personality.includes('innovative') || personality.includes('bold')) {
      return 'Modern and dynamic';
    }
    
    if (industry.includes('tech') || industry.includes('software')) {
      return 'Clean and professional';
    }
    
    return 'Professional and trustworthy';
  }

  private async generateCopyVariations(
    context: RecommendationContext,
    objective: string
  ): Promise<SmartCampaignRecommendation['content']['creative']['copy_variations']> {
    const variations = [];
    const tone = context.brandVoice.tone.dominant;
    const valueProps = context.brandVoice.messaging.benefits;
    
    // Generate 3 copy variations
    for (let i = 0; i < 3; i++) {
      const variation = {
        headline: this.generateHeadline(valueProps[i] || 'Quality solutions', tone),
        description: this.generateDescription(context, objective),
        cta: this.generateCTA(objective),
        tone: tone
      };
      
      variations.push(variation);
    }
    
    return variations;
  }

  private generateHeadline(valueProp: string, tone: string): string {
    const templates = {
      'professional': [
        `Professional ${valueProp} Solutions`,
        `Expert ${valueProp} Services`,
        `Reliable ${valueProp} You Can Trust`
      ],
      'friendly': [
        `We Make ${valueProp} Easy`,
        `Your ${valueProp} Partner`,
        `${valueProp} Made Simple`
      ],
      'authoritative': [
        `Leading ${valueProp} Provider`,
        `Industry-Leading ${valueProp}`,
        `The ${valueProp} Experts`
      ]
    };
    
    const toneTemplates = templates[tone.toLowerCase() as keyof typeof templates] || templates['professional'];
    return toneTemplates[Math.floor(Math.random() * toneTemplates.length)];
  }

  private generateDescription(context: RecommendationContext, objective: string): string {
    const valueProps = context.brandVoice.messaging.valueProposition;
    const benefits = context.brandVoice.messaging.benefits.slice(0, 2).join(' and ');
    
    return `${valueProps}. Experience ${benefits} with our proven solutions.`;
  }

  private generateCTA(objective: string): string {
    const ctasByObjective = {
      'awareness': 'Learn More',
      'conversion': 'Get Started Today',
      'engagement': 'Join Our Community',
      'traffic': 'Visit Our Website',
      'leads': 'Get Your Free Quote'
    };
    
    return ctasByObjective[objective as keyof typeof ctasByObjective] || 'Learn More';
  }

  private generateAssetRequirements(adFormats: string[]): SmartCampaignRecommendation['content']['creative']['asset_requirements'] {
    const requirements: SmartCampaignRecommendation['content']['creative']['asset_requirements'] = [];
    
    if (adFormats.includes('Image') || adFormats.includes('Single Image')) {
      requirements.push({
        type: 'Image',
        specifications: '1200x628px, JPG/PNG, max 20MB',
        quantity: 3
      });
    }
    
    if (adFormats.includes('Video')) {
      requirements.push({
        type: 'Video',
        specifications: '1920x1080px, MP4, 15-30 seconds, max 4GB',
        quantity: 2
      });
    }
    
    if (adFormats.includes('Carousel')) {
      requirements.push({
        type: 'Carousel Images',
        specifications: '1080x1080px, JPG/PNG, 3-10 cards',
        quantity: 5
      });
    }
    
    return requirements;
  }

  private generateLandingPageRecommendations(context: RecommendationContext): SmartCampaignRecommendation['content']['landing_pages'] {
    return [
      {
        url: context.websiteAnalysis.url,
        optimization_score: context.websiteAnalysis.performance.loadTime < 3 ? 85 : 65,
        recommendations: [
          'Optimize page load speed',
          'Add clear call-to-action above the fold',
          'Implement conversion tracking',
          'A/B test headline variations'
        ]
      }
    ];
  }

  private generateBudgetAllocation(
    request: CampaignRecommendationRequest,
    platforms: string[],
    strategy: string
  ): SmartCampaignRecommendation['budget'] {
    const totalBudget = request.budget?.total || 1000;
    const timeframe = request.budget?.timeframe || 'monthly';
    
    // Calculate daily budget
    const daysInPeriod = timeframe === 'daily' ? 1 : timeframe === 'weekly' ? 7 : 30;
    const dailyBudget = totalBudget / daysInPeriod;
    
    // Allocate budget across platforms
    const allocation = this.allocateBudgetAcrossPlatforms(platforms, totalBudget, strategy);
    
    // Determine bidding strategy
    const bidding = this.determineBiddingStrategy(request, strategy);
    
    // Generate timeline
    const timeline = {
      ramp_up_period: '1-2 weeks',
      optimization_period: '2-4 weeks',
      scaling_period: '4+ weeks'
    };
    
    return {
      allocation,
      bidding,
      timeline
    };
  }

  private allocateBudgetAcrossPlatforms(
    platforms: string[],
    totalBudget: number,
    strategy: string
  ): SmartCampaignRecommendation['budget']['allocation'] {
    const allocation: SmartCampaignRecommendation['budget']['allocation'] = [];
    
    // Default allocation percentages
    const defaultAllocations = {
      'Google Ads': 40,
      'Facebook': 30,
      'LinkedIn': 20,
      'Instagram': 15,
      'TikTok': 10
    };
    
    // Adjust based on strategy
    let allocations = { ...defaultAllocations };
    if (strategy === 'aggressive') {
      allocations['Google Ads'] = 50;
      allocations['Facebook'] = 35;
    } else if (strategy === 'conservative') {
      allocations['Google Ads'] = 60;
      allocations['Facebook'] = 25;
    }
    
    // Calculate actual allocations
    const totalPercentage = platforms.reduce((sum, platform) => {
      return sum + (allocations[platform as keyof typeof allocations] || 0);
    }, 0);
    
    for (const platform of platforms) {
      const percentage = (allocations[platform as keyof typeof allocations] || 0) / totalPercentage * 100;
      const dailyBudget = (totalBudget * percentage / 100) / 30; // Assuming monthly budget
      
      allocation.push({
        platform,
        percentage: Math.round(percentage),
        daily_budget: Math.round(dailyBudget * 100) / 100,
        rationale: this.getBudgetRationale(platform, percentage)
      });
    }
    
    return allocation;
  }

  private getBudgetRationale(platform: string, percentage: number): string {
    const rationales = {
      'Google Ads': 'High-intent traffic with strong conversion potential',
      'Facebook': 'Broad reach with detailed targeting capabilities',
      'LinkedIn': 'Professional audience ideal for B2B targeting',
      'Instagram': 'Visual platform perfect for brand engagement',
      'TikTok': 'Emerging platform with high engagement rates'
    };
    
    return rationales[platform as keyof typeof rationales] || 'Strategic platform for campaign objectives';
  }

  private determineBiddingStrategy(
    request: CampaignRecommendationRequest,
    strategy: string
  ): SmartCampaignRecommendation['budget']['bidding'] {
    const objective = request.campaignType || 'conversion';
    const budget = request.budget?.total || 1000;
    
    if (objective === 'conversion' && budget > 2000) {
      return {
        strategy: 'Target CPA',
        target_cpa: this.estimateTargetCPA(request),
        target_roas: 4.0
      };
    }
    
    if (objective === 'awareness') {
      return {
        strategy: 'Maximize Reach',
        max_cpc: this.estimateMaxCPC(request)
      };
    }
    
    return {
      strategy: 'Maximize Conversions',
      target_roas: 3.5
    };
  }

  private estimateTargetCPA(request: CampaignRecommendationRequest): number {
    const budget = request.budget?.total || 1000;
    const industry = request.industry || 'general';
    
    // Industry-based CPA estimates
    const industryMultipliers = {
      'ecommerce': 25,
      'saas': 150,
      'healthcare': 75,
      'financial': 200,
      'education': 50
    };
    
    const baseMultiplier = industryMultipliers[industry.toLowerCase() as keyof typeof industryMultipliers] || 50;
    return Math.min(budget * 0.1, baseMultiplier);
  }

  private estimateMaxCPC(request: CampaignRecommendationRequest): number {
    const budget = request.budget?.total || 1000;
    return Math.min(budget * 0.05, 5.0);
  }

  private async enhanceWithAIInsights(
    recommendations: Partial<SmartCampaignRecommendation>[],
    context: RecommendationContext
  ): Promise<Partial<SmartCampaignRecommendation>[]> {
    // Add AI-generated insights to each recommendation
    for (const rec of recommendations) {
      if (rec.strategy) {
        // Enhance strategy with AI insights
        const aiInsights = await this.generateAIInsights(rec, context);
        rec.strategy.keyTactics = [...(rec.strategy.keyTactics || []), ...aiInsights.additionalTactics];
      }
    }
    
    return recommendations;
  }

  private async generateAIInsights(
    recommendation: Partial<SmartCampaignRecommendation>,
    context: RecommendationContext
  ): Promise<{ additionalTactics: string[] }> {
    const prompt = `Based on this campaign recommendation and business context, suggest 2-3 additional tactics:

Campaign: ${recommendation.name}
Objective: ${recommendation.strategy?.objective}
Industry: ${context.businessClassification.industry}
Brand Personality: ${context.brandVoice.personality.primary}

Suggest specific, actionable tactics that would enhance this campaign.

Provide response as JSON array:
["tactic1", "tactic2", "tactic3"]`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.4,
        maxTokens: 300,
        systemPrompt: 'You are a digital marketing strategist providing specific, actionable campaign tactics.'
      });

      const jsonMatch = response.content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return { additionalTactics: JSON.parse(jsonMatch[0]) };
      }
      
      return { additionalTactics: [] };
    } catch (error) {
      logger.error('AI insights generation failed:', error);
      return { additionalTactics: [] };
    }
  }

  private async addPerformancePredictions(
    recommendations: Partial<SmartCampaignRecommendation>[],
    context: RecommendationContext,
    request: CampaignRecommendationRequest
  ): Promise<Partial<SmartCampaignRecommendation>[]> {
    for (const rec of recommendations) {
      rec.performance = await this.generatePerformancePredictions(rec, context, request);
    }
    
    return recommendations;
  }

  private async generatePerformancePredictions(
    recommendation: Partial<SmartCampaignRecommendation>,
    context: RecommendationContext,
    request: CampaignRecommendationRequest
  ): Promise<SmartCampaignRecommendation['performance']> {
    const industry = context.businessClassification.industry;
    const budget = request.budget?.total || 1000;
    const benchmarks = this.getIndustryBenchmarks(industry);
    
    // Generate predictions based on industry benchmarks and budget
    const predictions = this.calculatePredictions(benchmarks, budget, recommendation);
    
    // Generate KPIs
    const kpis = this.generateKPIs(recommendation.strategy?.objective || 'conversion', benchmarks);
    
    // Generate optimization plan
    const optimization = this.generateOptimizationPlan(recommendation);
    
    return {
      predictions,
      kpis,
      optimization
    };
  }

  private getIndustryBenchmarks(industry: string): any {
    const industryKey = Object.keys(this.industryBenchmarks).find(key => 
      industry.toLowerCase().includes(key.toLowerCase())
    );
    
    return this.industryBenchmarks[industryKey as keyof typeof this.industryBenchmarks] || this.industryBenchmarks['E-commerce'];
  }

  private calculatePredictions(benchmarks: any, budget: number, recommendation: Partial<SmartCampaignRecommendation>): SmartCampaignRecommendation['performance']['predictions'] {
    const monthlyBudget = budget;
    const avgCPC = benchmarks.cpc.avg;
    const avgCTR = benchmarks.ctr.avg;
    const avgConversionRate = benchmarks.conversion_rate.avg;
    
    // Calculate estimated metrics
    const estimatedClicks = monthlyBudget / avgCPC;
    const estimatedImpressions = estimatedClicks / (avgCTR / 100);
    const estimatedConversions = estimatedClicks * (avgConversionRate / 100);
    const estimatedCPA = monthlyBudget / estimatedConversions;
    
    return [
      {
        metric: 'Impressions',
        predicted_value: Math.round(estimatedImpressions),
        confidence_interval: [Math.round(estimatedImpressions * 0.8), Math.round(estimatedImpressions * 1.2)],
        timeframe: 'monthly'
      },
      {
        metric: 'Clicks',
        predicted_value: Math.round(estimatedClicks),
        confidence_interval: [Math.round(estimatedClicks * 0.8), Math.round(estimatedClicks * 1.2)],
        timeframe: 'monthly'
      },
      {
        metric: 'Conversions',
        predicted_value: Math.round(estimatedConversions),
        confidence_interval: [Math.round(estimatedConversions * 0.7), Math.round(estimatedConversions * 1.3)],
        timeframe: 'monthly'
      },
      {
        metric: 'Cost per Acquisition',
        predicted_value: Math.round(estimatedCPA * 100) / 100,
        confidence_interval: [Math.round(estimatedCPA * 0.8 * 100) / 100, Math.round(estimatedCPA * 1.2 * 100) / 100],
        timeframe: 'monthly'
      }
    ];
  }

  private generateKPIs(objective: string, benchmarks: any): SmartCampaignRecommendation['performance']['kpis'] {
    const primaryKPIs = {
      'awareness': ['Impressions', 'Reach', 'Brand Awareness Lift'],
      'conversion': ['Conversions', 'Cost per Acquisition', 'Return on Ad Spend'],
      'engagement': ['Engagement Rate', 'Comments', 'Shares'],
      'traffic': ['Clicks', 'Click-through Rate', 'Cost per Click'],
      'leads': ['Leads', 'Cost per Lead', 'Lead Quality Score']
    };
    
    const secondaryKPIs = {
      'awareness': ['Click-through Rate', 'Video View Rate'],
      'conversion': ['Click-through Rate', 'Landing Page Conversion Rate'],
      'engagement': ['Click-through Rate', 'Video Completion Rate'],
      'traffic': ['Bounce Rate', 'Pages per Session'],
      'leads': ['Form Completion Rate', 'Email Open Rate']
    };
    
    const primary = primaryKPIs[objective as keyof typeof primaryKPIs] || primaryKPIs['conversion'];
    const secondary = secondaryKPIs[objective as keyof typeof secondaryKPIs] || secondaryKPIs['conversion'];
    
    // Generate benchmarks
    const kpiBenchmarks = [
      {
        metric: 'Click-through Rate',
        industry_average: benchmarks.ctr.avg,
        target: benchmarks.ctr.avg * 1.2
      },
      {
        metric: 'Cost per Click',
        industry_average: benchmarks.cpc.avg,
        target: benchmarks.cpc.avg * 0.9
      },
      {
        metric: 'Conversion Rate',
        industry_average: benchmarks.conversion_rate.avg,
        target: benchmarks.conversion_rate.avg * 1.1
      }
    ];
    
    return {
      primary,
      secondary,
      benchmarks: kpiBenchmarks
    };
  }

  private generateOptimizationPlan(recommendation: Partial<SmartCampaignRecommendation>): SmartCampaignRecommendation['performance']['optimization'] {
    const testingPlan = [
      {
        element: 'Headlines',
        variations: ['Benefit-focused', 'Problem-focused', 'Question-based'],
        success_criteria: 'Higher click-through rate'
      },
      {
        element: 'Call-to-Action',
        variations: ['Get Started', 'Learn More', 'Try Free'],
        success_criteria: 'Higher conversion rate'
      },
      {
        element: 'Audience Targeting',
        variations: ['Broad targeting', 'Narrow targeting', 'Lookalike audiences'],
        success_criteria: 'Lower cost per acquisition'
      }
    ];
    
    return {
      testing_plan: testingPlan,
      monitoring_schedule: 'Weekly performance reviews with bi-weekly optimization cycles',
      adjustment_triggers: [
        'CPA increases by 20% above target',
        'CTR drops below 50% of benchmark',
        'Conversion rate decreases by 15%',
        'Budget utilization below 80%'
      ]
    };
  }

  private async generateAlternatives(
    recommendations: Partial<SmartCampaignRecommendation>[],
    context: RecommendationContext,
    request: CampaignRecommendationRequest
  ): Promise<SmartCampaignRecommendation[]> {
    const finalRecommendations: SmartCampaignRecommendation[] = [];
    
    for (const rec of recommendations) {
      // Add risk assessment
      const risks = this.assessCampaignRisks(rec, context, request);
      
      // Generate alternatives
      const alternatives = await this.generateCampaignAlternatives(rec, context);
      
      // Generate implementation plan
      const implementation = this.generateImplementationPlan(rec, context);
      
      // Complete the recommendation
      const completeRec: SmartCampaignRecommendation = {
        id: rec.id || `rec-${Date.now()}`,
        name: rec.name || 'Campaign Recommendation',
        description: rec.description || 'AI-generated campaign recommendation',
        confidence: rec.confidence || 0.75,
        priority: rec.priority || 'medium',
        strategy: rec.strategy || {
          objective: 'conversion',
          approach: 'Performance-driven approach',
          keyTactics: [],
          timeline: []
        },
        targeting: rec.targeting || {
          demographics: {
            ageRange: '25-54',
            gender: ['All'],
            income: 'Middle class',
            education: 'High school+',
            location: ['United States']
          },
          psychographics: {
            interests: [],
            behaviors: [],
            values: [],
            lifestyle: []
          },
          platforms: []
        },
        content: rec.content || {
          messaging: {
            primary_message: '',
            supporting_messages: [],
            value_propositions: [],
            emotional_triggers: []
          },
          creative: {
            ad_formats: [],
            visual_style: '',
            copy_variations: [],
            asset_requirements: []
          },
          landing_pages: []
        },
        budget: rec.budget || {
          allocation: [],
          bidding: {
            strategy: 'Maximize Conversions'
          },
          timeline: {
            ramp_up_period: '1-2 weeks',
            optimization_period: '2-4 weeks',
            scaling_period: '4+ weeks'
          }
        },
        performance: rec.performance || {
          predictions: [],
          kpis: {
            primary: [],
            secondary: [],
            benchmarks: []
          },
          optimization: {
            testing_plan: [],
            monitoring_schedule: '',
            adjustment_triggers: []
          }
        },
        risks,
        alternatives,
        implementation
      };
      
      finalRecommendations.push(completeRec);
    }
    
    return finalRecommendations;
  }

  private assessCampaignRisks(
    recommendation: Partial<SmartCampaignRecommendation>,
    context: RecommendationContext,
    request: CampaignRecommendationRequest
  ): SmartCampaignRecommendation['risks'] {
    const riskFactors = [];
    let overallRiskLevel: 'low' | 'medium' | 'high' = 'low';
    
    // Budget risk
    const budget = request.budget?.total || 1000;
    if (budget < 500) {
      riskFactors.push({
        risk: 'Limited budget may restrict campaign reach and testing capabilities',
        probability: 0.8,
        impact: 'Medium',
        mitigation: 'Focus on high-ROI activities and gradual scaling'
      });
      overallRiskLevel = 'medium';
    }
    
    // Competition risk
    const competitorCount = context.competitorAnalysis.competitors.length;
    if (competitorCount > 5) {
      riskFactors.push({
        risk: 'High competition may increase costs and reduce visibility',
        probability: 0.7,
        impact: 'High',
        mitigation: 'Focus on unique value propositions and niche targeting'
      });
      overallRiskLevel = 'high';
    }
    
    // Website performance risk
    if (context.websiteAnalysis.performance.loadTime > 5) {
      riskFactors.push({
        risk: 'Slow website may negatively impact conversion rates',
        probability: 0.9,
        impact: 'High',
        mitigation: 'Optimize website performance before launching campaigns'
      });
      overallRiskLevel = 'high';
    }
    
    // Brand consistency risk
    if (context.brandVoice.brand_consistency.score < 60) {
      riskFactors.push({
        risk: 'Inconsistent brand voice may confuse audiences',
        probability: 0.6,
        impact: 'Medium',
        mitigation: 'Develop clear brand guidelines and messaging framework'
      });
    }
    
    const contingencyPlans = [
      'Implement daily budget monitoring and adjustment protocols',
      'Prepare alternative targeting strategies for underperforming segments',
      'Develop backup creative assets for quick deployment',
      'Establish performance thresholds for campaign pausing/optimization'
    ];
    
    return {
      level: overallRiskLevel,
      factors: riskFactors,
      contingency_plans: contingencyPlans
    };
  }

  private async generateCampaignAlternatives(
    recommendation: Partial<SmartCampaignRecommendation>,
    context: RecommendationContext
  ): Promise<SmartCampaignRecommendation['alternatives']> {
    const alternatives = [];
    
    // Conservative alternative
    alternatives.push({
      id: `${recommendation.id}-conservative`,
      name: 'Conservative Approach',
      description: 'Lower-risk strategy with proven tactics and gradual scaling',
      key_differences: [
        'Smaller initial budget allocation',
        'Focus on proven platforms only',
        'Longer testing periods',
        'More conservative targeting'
      ],
      trade_offs: {
        pros: ['Lower risk', 'More predictable results', 'Better for limited budgets'],
        cons: ['Slower growth', 'Limited reach', 'May miss opportunities']
      }
    });
    
    // Aggressive alternative
    alternatives.push({
      id: `${recommendation.id}-aggressive`,
      name: 'Aggressive Growth',
      description: 'High-growth strategy with rapid scaling and experimental tactics',
      key_differences: [
        'Larger budget allocation',
        'Multiple platform testing',
        'Rapid scaling approach',
        'Broader audience targeting'
      ],
      trade_offs: {
        pros: ['Faster growth potential', 'Broader market reach', 'Quick learning cycles'],
        cons: ['Higher risk', 'Requires larger budget', 'More volatile results']
      }
    });
    
    // Platform-specific alternative
    if (recommendation.strategy?.objective !== 'awareness') {
      alternatives.push({
        id: `${recommendation.id}-awareness`,
        name: 'Brand Awareness Focus',
        description: 'Shift focus to building brand awareness before conversion optimization',
        key_differences: [
          'Awareness-focused objectives',
          'Broader targeting approach',
          'Video and display emphasis',
          'Reach and frequency optimization'
        ],
        trade_offs: {
          pros: ['Builds brand recognition', 'Larger audience reach', 'Long-term benefits'],
          cons: ['Longer ROI timeline', 'Harder to measure direct impact', 'Requires patience']
        }
      });
    }
    
    return alternatives;
  }

  private generateImplementationPlan(
    recommendation: Partial<SmartCampaignRecommendation>,
    context: RecommendationContext
  ): SmartCampaignRecommendation['implementation'] {
    const setupSteps = [
      {
        step: 'Account setup and verification',
        platform: 'All platforms',
        estimated_time: '1-2 days',
        requirements: ['Business verification', 'Payment method setup', 'Admin access']
      },
      {
        step: 'Tracking and analytics implementation',
        platform: 'Website',
        estimated_time: '2-3 days',
        requirements: ['Google Analytics', 'Facebook Pixel', 'Conversion tracking']
      },
      {
        step: 'Creative asset development',
        platform: 'All platforms',
        estimated_time: '3-5 days',
        requirements: ['Brand guidelines', 'Asset specifications', 'Design resources']
      },
      {
        step: 'Campaign configuration',
        platform: 'All platforms',
        estimated_time: '2-3 days',
        requirements: ['Targeting parameters', 'Budget allocation', 'Bidding strategy']
      },
      {
        step: 'Testing and quality assurance',
        platform: 'All platforms',
        estimated_time: '1-2 days',
        requirements: ['Test transactions', 'Tracking verification', 'Preview testing']
      }
    ];
    
    const launchChecklist = [
      'All tracking pixels are properly installed and firing',
      'Conversion goals are correctly configured',
      'Budget and bidding strategies are set according to plan',
      'Creative assets meet platform specifications',
      'Targeting parameters are correctly configured',
      'Landing pages are optimized and mobile-friendly',
      'Backup creative assets are prepared',
      'Monitoring and reporting dashboards are set up'
    ];
    
    const successMetrics = [
      'Campaign launch within planned timeline',
      'All tracking systems operational within 24 hours',
      'Initial performance data available within 48 hours',
      'First optimization cycle completed within 1 week',
      'Performance targets met within 30 days'
    ];
    
    return {
      setup_steps: setupSteps,
      launch_checklist: launchChecklist,
      success_metrics: successMetrics,
      review_schedule: 'Daily monitoring for first week, then weekly reviews with monthly strategy assessments'
    };
  }

  private sortRecommendations(recommendations: SmartCampaignRecommendation[]): SmartCampaignRecommendation[] {
    return recommendations.sort((a, b) => {
      // Sort by priority first
      const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      
      if (priorityDiff !== 0) return priorityDiff;
      
      // Then by confidence
      return b.confidence - a.confidence;
    });
  }

  /**
   * Generate quick campaign recommendations for immediate use
   */
  public async generateQuickRecommendations(
    websiteUrl: string,
    objective: string,
    budget: number,
    platforms: string[]
  ): Promise<{
    primary: string;
    targeting: string[];
    budget_allocation: { platform: string; percentage: number }[];
    key_tactics: string[];
  }> {
    try {
      const prompt = `Generate quick campaign recommendations:\n\nWebsite: ${websiteUrl}\nObjective: ${objective}\nBudget: $${budget}\nPlatforms: ${platforms.join(', ')}\n\nProvide:\n1. Primary recommendation (1 sentence)\n2. Top 3 targeting suggestions\n3. Budget allocation across platforms\n4. Top 3 key tactics\n\nJSON format:\n{\n  "primary": "string",\n  "targeting": ["string"],\n  "budget_allocation": [{"platform": "string", "percentage": number}],\n  "key_tactics": ["string"]\n}`;

      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 800,
        systemPrompt: 'You are a digital marketing expert providing quick, actionable campaign recommendations.'
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback response
      return {
        primary: `Focus on ${objective} campaigns with targeted approach across ${platforms.join(' and ')}`,
        targeting: ['Interest-based targeting', 'Demographic targeting', 'Behavioral targeting'],
        budget_allocation: platforms.map((platform, index) => ({
          platform,
          percentage: Math.round(100 / platforms.length)
        })),
        key_tactics: ['A/B testing', 'Conversion optimization', 'Audience refinement']
      };
    } catch (error) {
      logger.error('Quick recommendations generation failed:', error);
      throw new Error(`Quick recommendations generation failed: ${error.message}`);
    }
  }
}

export default SmartRecommendationEngine;