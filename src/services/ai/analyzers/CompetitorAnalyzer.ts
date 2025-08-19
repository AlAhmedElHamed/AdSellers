import { aiServiceManager } from '../AIServiceManager';
import { BusinessClassification } from './BusinessClassifier';
import { WebsiteContent } from './WebsiteAnalyzer';
import { logger } from '../../../utils/logger';

export interface CompetitorProfile {
  name: string;
  website: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
  marketPosition: {
    segment: 'premium' | 'mid-market' | 'budget' | 'luxury' | 'mass-market' | 'niche';
    marketShare: 'dominant' | 'major' | 'moderate' | 'small' | 'emerging' | 'unknown';
    geography: 'local' | 'regional' | 'national' | 'international' | 'global';
  };
  digitalPresence: {
    platforms: string[];
    socialFollowing: {
      platform: string;
      followers: number | 'unknown';
      engagement: 'high' | 'medium' | 'low' | 'unknown';
    }[];
    contentStrategy: string[];
    adSpend: {
      estimated: 'low' | 'medium' | 'high' | 'very-high' | 'unknown';
      platforms: string[];
    };
  };
  pricing: {
    model: 'premium' | 'competitive' | 'budget' | 'value' | 'unknown';
    range: string;
    strategy: string[];
  };
  targetAudience: {
    primary: string[];
    secondary: string[];
    demographics: {
      ageRange: string;
      income: string;
      interests: string[];
    };
  };
  uniqueSellingPoints: string[];
  recentNews: {
    title: string;
    summary: string;
    impact: 'positive' | 'negative' | 'neutral';
    date: string;
  }[];
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
  opportunities: string[];
}

export interface CompetitorAnalysis {
  directCompetitors: CompetitorProfile[];
  indirectCompetitors: CompetitorProfile[];
  marketGaps: {
    description: string;
    opportunity: string;
    difficulty: 'low' | 'medium' | 'high';
    potential: 'low' | 'medium' | 'high';
  }[];
  competitiveAdvantages: {
    current: string[];
    potential: string[];
    recommendations: string[];
  };
  marketTrends: {
    trend: string;
    impact: 'positive' | 'negative' | 'neutral';
    timeframe: 'immediate' | 'short-term' | 'medium-term' | 'long-term';
    actionItems: string[];
  }[];
  benchmarks: {
    metric: string;
    industry_average: string;
    top_performer: string;
    your_position: 'above' | 'at' | 'below' | 'unknown';
    improvement_potential: string;
  }[];
  strategicRecommendations: {
    priority: 'high' | 'medium' | 'low';
    category: 'positioning' | 'pricing' | 'product' | 'marketing' | 'operations';
    recommendation: string;
    rationale: string;
    expectedImpact: string;
    timeToImplement: string;
  }[];
  confidenceScore: number;
}

export interface CompetitorResearchOptions {
  includeIndirect?: boolean;
  maxCompetitors?: number;
  focusAreas?: ('pricing' | 'marketing' | 'product' | 'audience' | 'content')[];
  geographicScope?: 'local' | 'regional' | 'national' | 'global';
  analysisDepth?: 'basic' | 'standard' | 'comprehensive';
}

export class CompetitorAnalyzer {
  private competitorDatabases = {
    // Known competitor patterns by industry
    'E-commerce/Retail': {
      major: ['Amazon', 'eBay', 'Walmart', 'Target', 'Shopify'],
      platforms: ['Google Shopping', 'Facebook Marketplace', 'Instagram Shopping'],
      searchTerms: ['online store', 'shop', 'buy online', 'retail', 'marketplace']
    },
    'SaaS/Technology': {
      major: ['Salesforce', 'Microsoft', 'Google Workspace', 'Slack', 'Zoom', 'HubSpot'],
      platforms: ['Product Hunt', 'G2', 'Capterra', 'Software Advice'],
      searchTerms: ['software', 'platform', 'tool', 'solution', 'app']
    },
    'Healthcare/Medical': {
      major: ['Teladoc', 'Amwell', 'MDLive', 'Doctor on Demand'],
      platforms: ['Healthgrades', 'WebMD', 'Zocdoc'],
      searchTerms: ['medical', 'healthcare', 'clinic', 'doctor', 'health']
    },
    'Financial Services': {
      major: ['Chase', 'Bank of America', 'Wells Fargo', 'Citibank', 'PayPal', 'Square'],
      platforms: ['NerdWallet', 'Credit Karma', 'Mint'],
      searchTerms: ['bank', 'finance', 'loan', 'investment', 'payment']
    },
    'Education/Training': {
      major: ['Coursera', 'Udemy', 'LinkedIn Learning', 'Skillshare', 'MasterClass'],
      platforms: ['edX', 'Khan Academy', 'Pluralsight'],
      searchTerms: ['course', 'training', 'education', 'learn', 'skill']
    },
    'Real Estate': {
      major: ['Zillow', 'Realtor.com', 'Redfin', 'Trulia'],
      platforms: ['MLS', 'LoopNet', 'Apartments.com'],
      searchTerms: ['real estate', 'property', 'home', 'house', 'rent']
    },
    'Food & Beverage': {
      major: ['DoorDash', 'Uber Eats', 'Grubhub', 'Postmates'],
      platforms: ['Yelp', 'OpenTable', 'Zomato'],
      searchTerms: ['restaurant', 'food', 'delivery', 'dining', 'catering']
    }
  };

  constructor() {
    logger.info('CompetitorAnalyzer initialized');
  }

  /**
   * Analyze competitors based on business classification and website content
   */
  public async analyzeCompetitors(
    businessClassification: BusinessClassification,
    websiteContent: WebsiteContent,
    options: CompetitorResearchOptions = {}
  ): Promise<CompetitorAnalysis> {
    const startTime = Date.now();
    
    logger.info('Starting competitor analysis', {
      industry: businessClassification.industry,
      businessType: businessClassification.businessType
    });

    try {
      // Set default options
      const analysisOptions = {
        includeIndirect: options.includeIndirect ?? true,
        maxCompetitors: options.maxCompetitors ?? 10,
        focusAreas: options.focusAreas ?? ['pricing', 'marketing', 'product', 'audience'],
        geographicScope: options.geographicScope ?? 'national',
        analysisDepth: options.analysisDepth ?? 'standard'
      };

      // Identify competitors
      const competitors = await this.identifyCompetitors(businessClassification, websiteContent, analysisOptions);
      
      // Analyze each competitor
      const competitorProfiles = await this.analyzeCompetitorProfiles(competitors, analysisOptions);
      
      // Separate direct and indirect competitors
      const { directCompetitors, indirectCompetitors } = this.categorizeCompetitors(
        competitorProfiles,
        businessClassification
      );
      
      // Identify market gaps and opportunities
      const marketGaps = await this.identifyMarketGaps(directCompetitors, businessClassification);
      
      // Analyze competitive advantages
      const competitiveAdvantages = await this.analyzeCompetitiveAdvantages(
        directCompetitors,
        businessClassification,
        websiteContent
      );
      
      // Identify market trends
      const marketTrends = await this.analyzeMarketTrends(businessClassification, directCompetitors);
      
      // Generate benchmarks
      const benchmarks = this.generateBenchmarks(directCompetitors, businessClassification);
      
      // Generate strategic recommendations
      const strategicRecommendations = await this.generateStrategicRecommendations(
        directCompetitors,
        marketGaps,
        competitiveAdvantages,
        businessClassification
      );
      
      // Calculate confidence score
      const confidenceScore = this.calculateConfidenceScore(
        directCompetitors,
        indirectCompetitors,
        analysisOptions
      );
      
      const analysis: CompetitorAnalysis = {
        directCompetitors,
        indirectCompetitors,
        marketGaps,
        competitiveAdvantages,
        marketTrends,
        benchmarks,
        strategicRecommendations,
        confidenceScore
      };
      
      const processingTime = Date.now() - startTime;
      logger.info('Competitor analysis completed', {
        directCompetitors: directCompetitors.length,
        indirectCompetitors: indirectCompetitors.length,
        confidence: confidenceScore,
        processingTime
      });
      
      return analysis;
    } catch (error: any) {
      logger.error('Competitor analysis failed:', error);
      throw new Error(`Competitor analysis failed: ${error.message}`);
    }
  }

  private async identifyCompetitors(
    businessClassification: BusinessClassification,
    websiteContent: WebsiteContent,
    options: CompetitorResearchOptions
  ): Promise<string[]> {
    const competitors = new Set<string>();
    
    // Add known competitors from business classification
    businessClassification.competitors.forEach(comp => competitors.add(comp));
    
    // Add industry-specific competitors
    const industryData = this.competitorDatabases[businessClassification.industry as keyof typeof this.competitorDatabases];
    if (industryData) {
      industryData.major.forEach(comp => competitors.add(comp));
    }
    
    // Use AI to identify additional competitors
    try {
      const aiCompetitors = await this.getAICompetitorSuggestions(
        businessClassification,
        websiteContent,
        options
      );
      aiCompetitors.forEach(comp => competitors.add(comp));
    } catch (error) {
      logger.warn('AI competitor identification failed, using fallback methods');
    }
    
    return Array.from(competitors).slice(0, options.maxCompetitors || 10);
  }

  private async getAICompetitorSuggestions(
    businessClassification: BusinessClassification,
    websiteContent: WebsiteContent,
    options: CompetitorResearchOptions
  ): Promise<string[]> {
    const prompt = `Identify the top competitors for this business based on the following information:

Business Information:
- Industry: ${businessClassification.industry}
- Business Type: ${businessClassification.businessType}
- Products: ${businessClassification.products.join(', ')}
- Services: ${businessClassification.services.join(', ')}
- Target Audience: ${businessClassification.targetAudience.join(', ')}
- Geographic Scope: ${options.geographicScope}

Website Content Summary:
- Title: ${websiteContent.title}
- Description: ${websiteContent.description}
- Key Content: ${websiteContent.content.substring(0, 500)}

Please identify:
1. Direct competitors (same products/services, same target market)
2. Indirect competitors (different products but same customer needs)
3. Emerging competitors (new players in the space)

Focus on competitors that are:
- Active in digital marketing
- Relevant to the geographic scope: ${options.geographicScope}
- Similar business model and target audience

Provide a JSON array of competitor names only:
["Competitor 1", "Competitor 2", "Competitor 3", ...]`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 1000,
        systemPrompt: 'You are a competitive intelligence expert. Provide accurate, relevant competitor names based on business analysis.'
      });

      // Extract JSON array from response
      const jsonMatch = response.content.match(/\[[\s\S]*?\]/);
      if (jsonMatch) {
        const competitors = JSON.parse(jsonMatch[0]);
        return Array.isArray(competitors) ? competitors : [];
      }
      
      return [];
    } catch (error) {
      logger.error('AI competitor suggestion failed:', error);
      return [];
    }
  }

  private async analyzeCompetitorProfiles(
    competitors: string[],
    options: CompetitorResearchOptions
  ): Promise<CompetitorProfile[]> {
    const profiles: CompetitorProfile[] = [];
    
    for (const competitor of competitors) {
      try {
        const profile = await this.analyzeCompetitorProfile(competitor, options);
        if (profile) {
          profiles.push(profile);
        }
      } catch (error) {
        logger.warn(`Failed to analyze competitor: ${competitor}`, error);
      }
    }
    
    return profiles;
  }

  private async analyzeCompetitorProfile(
    competitorName: string,
    options: CompetitorResearchOptions
  ): Promise<CompetitorProfile | null> {
    const prompt = `Analyze the competitor "${competitorName}" and provide a comprehensive profile. Focus on the following areas: ${options.focusAreas?.join(', ')}.

Provide analysis in JSON format:
{
  "name": "${competitorName}",
  "website": "string",
  "description": "string",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "marketPosition": {
    "segment": "premium|mid-market|budget|luxury|mass-market|niche",
    "marketShare": "dominant|major|moderate|small|emerging|unknown",
    "geography": "local|regional|national|international|global"
  },
  "digitalPresence": {
    "platforms": ["string"],
    "socialFollowing": [
      {
        "platform": "string",
        "followers": "number or 'unknown'",
        "engagement": "high|medium|low|unknown"
      }
    ],
    "contentStrategy": ["string"],
    "adSpend": {
      "estimated": "low|medium|high|very-high|unknown",
      "platforms": ["string"]
    }
  },
  "pricing": {
    "model": "premium|competitive|budget|value|unknown",
    "range": "string",
    "strategy": ["string"]
  },
  "targetAudience": {
    "primary": ["string"],
    "secondary": ["string"],
    "demographics": {
      "ageRange": "string",
      "income": "string",
      "interests": ["string"]
    }
  },
  "uniqueSellingPoints": ["string"],
  "recentNews": [
    {
      "title": "string",
      "summary": "string",
      "impact": "positive|negative|neutral",
      "date": "string"
    }
  ],
  "threatLevel": "low|medium|high|critical",
  "opportunities": ["string"]
}`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 2000,
        systemPrompt: 'You are a competitive intelligence analyst with access to comprehensive market data. Provide detailed, accurate competitor profiles.'
      });

      // Parse the JSON response
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const profile = JSON.parse(jsonMatch[0]);
        return profile as CompetitorProfile;
      }
      
      return null;
    } catch (error) {
      logger.error(`Failed to analyze competitor profile for ${competitorName}:`, error);
      return null;
    }
  }

  private categorizeCompetitors(
    profiles: CompetitorProfile[],
    businessClassification: BusinessClassification
  ): { directCompetitors: CompetitorProfile[]; indirectCompetitors: CompetitorProfile[] } {
    const directCompetitors: CompetitorProfile[] = [];
    const indirectCompetitors: CompetitorProfile[] = [];
    
    for (const profile of profiles) {
      // Determine if competitor is direct or indirect based on various factors
      const isDirectCompetitor = this.isDirectCompetitor(profile, businessClassification);
      
      if (isDirectCompetitor) {
        directCompetitors.push(profile);
      } else {
        indirectCompetitors.push(profile);
      }
    }
    
    return { directCompetitors, indirectCompetitors };
  }

  private isDirectCompetitor(
    profile: CompetitorProfile,
    businessClassification: BusinessClassification
  ): boolean {
    // Check market segment alignment
    const segmentMatch = profile.marketPosition.segment === businessClassification.marketPosition.segment;
    
    // Check target audience overlap
    const audienceOverlap = profile.targetAudience.primary.some(audience => 
      businessClassification.targetAudience.some(bizAudience => 
        audience.toLowerCase().includes(bizAudience.toLowerCase()) ||
        bizAudience.toLowerCase().includes(audience.toLowerCase())
      )
    );
    
    // Check geographic overlap
    const geoOverlap = profile.marketPosition.geography === businessClassification.marketPosition.geography ||
                      profile.marketPosition.geography === 'global' ||
                      businessClassification.marketPosition.geography === 'global';
    
    // Consider direct if 2 out of 3 criteria match
    const matchCount = [segmentMatch, audienceOverlap, geoOverlap].filter(Boolean).length;
    return matchCount >= 2;
  }

  private async identifyMarketGaps(
    competitors: CompetitorProfile[],
    businessClassification: BusinessClassification
  ): Promise<CompetitorAnalysis['marketGaps']> {
    const prompt = `Based on the following competitor analysis and business information, identify market gaps and opportunities:

Business Classification:
- Industry: ${businessClassification.industry}
- Business Type: ${businessClassification.businessType}
- Target Audience: ${businessClassification.targetAudience.join(', ')}
- Products/Services: ${[...businessClassification.products, ...businessClassification.services].join(', ')}

Competitor Summary:
${competitors.map(comp => `- ${comp.name}: ${comp.description} (Strengths: ${comp.strengths.join(', ')}, Weaknesses: ${comp.weaknesses.join(', ')})`).join('\n')}

Identify market gaps where this business could differentiate itself. Provide response in JSON format:
[
  {
    "description": "string",
    "opportunity": "string",
    "difficulty": "low|medium|high",
    "potential": "low|medium|high"
  }
]`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.4,
        maxTokens: 1500,
        systemPrompt: 'You are a strategic business analyst specializing in market gap analysis and competitive positioning.'
      });

      const jsonMatch = response.content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return [];
    } catch (error) {
      logger.error('Market gap analysis failed:', error);
      return [];
    }
  }

  private async analyzeCompetitiveAdvantages(
    competitors: CompetitorProfile[],
    businessClassification: BusinessClassification,
    websiteContent: WebsiteContent
  ): Promise<CompetitorAnalysis['competitiveAdvantages']> {
    const prompt = `Analyze competitive advantages for this business compared to competitors:

Business Information:
- Industry: ${businessClassification.industry}
- Business Type: ${businessClassification.businessType}
- Unique Selling Points: ${businessClassification.marketPosition.competitiveAdvantage.join(', ')}
- Website Title: ${websiteContent.title}
- Website Description: ${websiteContent.description}

Competitor Strengths:
${competitors.map(comp => `- ${comp.name}: ${comp.strengths.join(', ')}`).join('\n')}

Analyze and provide JSON response:
{
  "current": ["string"],
  "potential": ["string"],
  "recommendations": ["string"]
}`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 1000,
        systemPrompt: 'You are a competitive strategy expert. Identify clear, actionable competitive advantages.'
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {
        current: [],
        potential: [],
        recommendations: []
      };
    } catch (error) {
      logger.error('Competitive advantage analysis failed:', error);
      return {
        current: [],
        potential: [],
        recommendations: []
      };
    }
  }

  private async analyzeMarketTrends(
    businessClassification: BusinessClassification,
    competitors: CompetitorProfile[]
  ): Promise<CompetitorAnalysis['marketTrends']> {
    const prompt = `Analyze current market trends for the ${businessClassification.industry} industry. Consider:

1. Technology trends affecting the industry
2. Consumer behavior changes
3. Regulatory changes
4. Economic factors
5. Competitive landscape shifts

Competitor Activities:
${competitors.map(comp => `- ${comp.name}: Recent news and activities`).join('\n')}

Provide JSON response:
[
  {
    "trend": "string",
    "impact": "positive|negative|neutral",
    "timeframe": "immediate|short-term|medium-term|long-term",
    "actionItems": ["string"]
  }
]`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.4,
        maxTokens: 1500,
        systemPrompt: 'You are a market research analyst with expertise in industry trends and competitive intelligence.'
      });

      const jsonMatch = response.content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return [];
    } catch (error) {
      logger.error('Market trend analysis failed:', error);
      return [];
    }
  }

  private generateBenchmarks(
    competitors: CompetitorProfile[],
    businessClassification: BusinessClassification
  ): CompetitorAnalysis['benchmarks'] {
    const benchmarks: CompetitorAnalysis['benchmarks'] = [];
    
    // Digital presence benchmarks
    const avgPlatforms = competitors.reduce((sum, comp) => sum + comp.digitalPresence.platforms.length, 0) / competitors.length;
    benchmarks.push({
      metric: 'Digital Platform Presence',
      industry_average: `${Math.round(avgPlatforms)} platforms`,
      top_performer: `${Math.max(...competitors.map(c => c.digitalPresence.platforms.length))} platforms`,
      your_position: 'unknown',
      improvement_potential: 'Expand to additional relevant platforms'
    });
    
    // Content strategy benchmarks
    const avgContentStrategies = competitors.reduce((sum, comp) => sum + comp.digitalPresence.contentStrategy.length, 0) / competitors.length;
    benchmarks.push({
      metric: 'Content Strategy Diversity',
      industry_average: `${Math.round(avgContentStrategies)} content types`,
      top_performer: `${Math.max(...competitors.map(c => c.digitalPresence.contentStrategy.length))} content types`,
      your_position: 'unknown',
      improvement_potential: 'Diversify content strategy'
    });
    
    // Market position benchmarks
    const premiumCompetitors = competitors.filter(c => c.marketPosition.segment === 'premium').length;
    const marketShareDistribution = competitors.reduce((acc, comp) => {
      acc[comp.marketPosition.marketShare] = (acc[comp.marketPosition.marketShare] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    benchmarks.push({
      metric: 'Market Positioning',
      industry_average: `${Math.round((premiumCompetitors / competitors.length) * 100)}% premium positioning`,
      top_performer: Object.keys(marketShareDistribution).reduce((a, b) => marketShareDistribution[a] > marketShareDistribution[b] ? a : b),
      your_position: 'unknown',
      improvement_potential: 'Optimize market positioning strategy'
    });
    
    return benchmarks;
  }

  private async generateStrategicRecommendations(
    competitors: CompetitorProfile[],
    marketGaps: CompetitorAnalysis['marketGaps'],
    competitiveAdvantages: CompetitorAnalysis['competitiveAdvantages'],
    businessClassification: BusinessClassification
  ): Promise<CompetitorAnalysis['strategicRecommendations']> {
    const prompt = `Generate strategic recommendations based on competitive analysis:

Competitor Weaknesses:
${competitors.map(comp => `- ${comp.name}: ${comp.weaknesses.join(', ')}`).join('\n')}

Market Gaps:
${marketGaps.map(gap => `- ${gap.description}: ${gap.opportunity}`).join('\n')}

Current Competitive Advantages:
${competitiveAdvantages.current.join(', ')}

Potential Advantages:
${competitiveAdvantages.potential.join(', ')}

Business Context:
- Industry: ${businessClassification.industry}
- Business Type: ${businessClassification.businessType}
- Stage: ${businessClassification.businessModel.stage}

Provide strategic recommendations in JSON format:
[
  {
    "priority": "high|medium|low",
    "category": "positioning|pricing|product|marketing|operations",
    "recommendation": "string",
    "rationale": "string",
    "expectedImpact": "string",
    "timeToImplement": "string"
  }
]`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 2000,
        systemPrompt: 'You are a strategic business consultant specializing in competitive strategy and market positioning.'
      });

      const jsonMatch = response.content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return [];
    } catch (error) {
      logger.error('Strategic recommendations generation failed:', error);
      return [];
    }
  }

  private calculateConfidenceScore(
    directCompetitors: CompetitorProfile[],
    indirectCompetitors: CompetitorProfile[],
    options: CompetitorResearchOptions
  ): number {
    let confidence = 0.5; // Base confidence
    
    // Increase confidence based on data completeness
    if (directCompetitors.length >= 3) confidence += 0.2;
    if (indirectCompetitors.length >= 2) confidence += 0.1;
    
    // Increase confidence based on analysis depth
    if (options.analysisDepth === 'comprehensive') confidence += 0.1;
    else if (options.analysisDepth === 'standard') confidence += 0.05;
    
    // Increase confidence based on focus areas coverage
    if (options.focusAreas && options.focusAreas.length >= 3) confidence += 0.1;
    
    // Decrease confidence if limited data
    if (directCompetitors.length < 2) confidence -= 0.2;
    
    return Math.max(0.1, Math.min(1.0, confidence));
  }

  /**
   * Get competitor insights for specific platforms
   */
  public getCompetitorPlatformInsights(
    competitors: CompetitorProfile[],
    platform: string
  ): {
    activeCompetitors: CompetitorProfile[];
    averageAdSpend: string;
    commonStrategies: string[];
    opportunities: string[];
  } {
    const activeCompetitors = competitors.filter(comp => 
      comp.digitalPresence.platforms.includes(platform) ||
      comp.digitalPresence.adSpend.platforms.includes(platform)
    );
    
    const adSpendLevels = activeCompetitors.map(comp => comp.digitalPresence.adSpend.estimated);
    const averageAdSpend = this.calculateAverageAdSpend(adSpendLevels);
    
    const allStrategies = activeCompetitors.flatMap(comp => comp.digitalPresence.contentStrategy);
    const commonStrategies = this.findCommonStrategies(allStrategies);
    
    const opportunities = this.identifyPlatformOpportunities(activeCompetitors, platform);
    
    return {
      activeCompetitors,
      averageAdSpend,
      commonStrategies,
      opportunities
    };
  }

  private calculateAverageAdSpend(adSpendLevels: string[]): string {
    const spendMap = { 'low': 1, 'medium': 2, 'high': 3, 'very-high': 4, 'unknown': 2 };
    const avgScore = adSpendLevels.reduce((sum, level) => sum + (spendMap[level as keyof typeof spendMap] || 2), 0) / adSpendLevels.length;
    
    if (avgScore <= 1.5) return 'low';
    if (avgScore <= 2.5) return 'medium';
    if (avgScore <= 3.5) return 'high';
    return 'very-high';
  }

  private findCommonStrategies(strategies: string[]): string[] {
    const strategyCount = strategies.reduce((acc, strategy) => {
      acc[strategy] = (acc[strategy] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(strategyCount)
      .filter(([_, count]) => count >= 2)
      .sort(([_, a], [__, b]) => b - a)
      .slice(0, 5)
      .map(([strategy, _]) => strategy);
  }

  private identifyPlatformOpportunities(competitors: CompetitorProfile[], platform: string): string[] {
    const opportunities: string[] = [];
    
    // Check for underutilized content types
    const contentTypes = competitors.flatMap(comp => comp.digitalPresence.contentStrategy);
    const contentGaps = ['video content', 'user-generated content', 'live streaming', 'interactive content']
      .filter(type => !contentTypes.includes(type));
    
    if (contentGaps.length > 0) {
      opportunities.push(`Explore underutilized content types: ${contentGaps.join(', ')}`);
    }
    
    // Check for audience gaps
    const targetAudiences = competitors.flatMap(comp => comp.targetAudience.primary);
    if (targetAudiences.length < 3) {
      opportunities.push('Target underserved audience segments');
    }
    
    // Check for geographic opportunities
    const geoScopes = competitors.map(comp => comp.marketPosition.geography);
    if (!geoScopes.includes('international') && !geoScopes.includes('global')) {
      opportunities.push('Consider international expansion');
    }
    
    return opportunities;
  }
}

export default CompetitorAnalyzer;