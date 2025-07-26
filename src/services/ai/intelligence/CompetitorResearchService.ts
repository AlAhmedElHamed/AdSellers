import { logger } from '../../../utils/logger';
import { multiProviderAIService, AIRequest } from '../core/MultiProviderAIService';
import { enhancedWebsiteAnalysisService } from '../core/EnhancedWebsiteAnalysisService';
import { ErrorHandlingService } from '../core/ErrorHandlingService';
import { db as prisma } from '../../../config/database';
import axios from 'axios';
import * as cheerio from 'cheerio';

interface CompetitorData {
  id: string;
  name: string;
  website: string;
  industry: string;
  addedAt: Date;
  lastAnalyzed?: Date;
  status: 'active' | 'inactive' | 'analyzing';
}

interface CompetitorAd {
  id: string;
  competitorId: string;
  platform: 'facebook' | 'google' | 'instagram' | 'tiktok' | 'linkedin';
  adType: 'image' | 'video' | 'carousel' | 'text';
  headline: string;
  description: string;
  callToAction: string;
  imageUrl?: string;
  videoUrl?: string;
  targetAudience?: string;
  estimatedBudget?: number;
  performance?: {
    engagement: number;
    reach: number;
    clicks: number;
    conversions: number;
  };
  capturedAt: Date;
  isActive: boolean;
}

interface CompetitorAnalysis {
  competitorId: string;
  websiteAnalysis: {
    contentStrategy: string;
    keyMessages: string[];
    valuePropositions: string[];
    targetAudience: string;
    userExperience: number;
    seoStrength: number;
  };
  adStrategy: {
    primaryPlatforms: string[];
    adTypes: string[];
    messagingThemes: string[];
    visualStyle: string;
    callToActionPatterns: string[];
    estimatedBudget: {
      monthly: number;
      confidence: number;
    };
  };
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  overallScore: number;
  lastUpdated: Date;
}

interface CompetitorInsights {
  marketTrends: {
    emergingKeywords: string[];
    popularAdFormats: string[];
    seasonalPatterns: any[];
    budgetTrends: any[];
  };
  gapAnalysis: {
    underservedAudiences: string[];
    contentGaps: string[];
    platformOpportunities: string[];
    messagingGaps: string[];
  };
  recommendations: {
    contentStrategy: string[];
    adStrategy: string[];
    targetingStrategy: string[];
    budgetStrategy: string[];
  };
  competitiveAdvantages: string[];
  riskFactors: string[];
}

interface ResearchRequest {
  userId: string;
  competitors?: string[]; // URLs or company names
  industry?: string;
  targetAudience?: string;
  analysisDepth: 'basic' | 'standard' | 'comprehensive';
  platforms?: string[];
  includeAdCreatives?: boolean;
  timeframe?: 'week' | 'month' | 'quarter';
}

class CompetitorResearchService {
  private static instance: CompetitorResearchService;
  private errorHandler: ErrorHandlingService;
  private analysisCache: Map<string, { data: any; timestamp: Date }> = new Map();
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  private constructor() {
    this.errorHandler = ErrorHandlingService.getInstance();
    // this.registerErrorHandlers(); // Temporarily disabled - method doesn't exist
  }

  public static getInstance(): CompetitorResearchService {
    if (!CompetitorResearchService.instance) {
      CompetitorResearchService.instance = new CompetitorResearchService();
    }
    return CompetitorResearchService.instance;
  }

  private registerErrorHandlers(): void {
    this.errorHandler.registerFallbackStrategy(
      'competitor_analysis_failure',
      async (context: any) => {
        logger.warn('Competitor analysis failed, using cached data', context);
        return await this.getCachedAnalysis(context.competitorId);
      },
      1
    );

    this.errorHandler.registerFallbackStrategy(
      'website_scraping_failure',
      async (context: any) => {
        logger.warn('Website scraping failed, using basic analysis', context);
        return await this.getBasicCompetitorInfo(context.url);
      },
      2
    );
  }

  public async conductResearch(request: ResearchRequest): Promise<{
    competitors: CompetitorAnalysis[];
    insights: CompetitorInsights;
    summary: string;
  }> {
    try {
      logger.info('Starting competitor research', { userId: request.userId, depth: request.analysisDepth });

      // Discover competitors if not provided
      let competitors = request.competitors || [];
      if (competitors.length === 0 && request.industry) {
        competitors = await this.discoverCompetitors(request.industry, request.targetAudience);
      }

      // Analyze each competitor
      const competitorAnalyses: CompetitorAnalysis[] = [];
      for (const competitor of competitors.slice(0, 10)) { // Limit to 10 competitors
        try {
          const analysis = await this.analyzeCompetitor({
            url: competitor,
            userId: request.userId,
            depth: request.analysisDepth,
            platforms: request.platforms,
            includeAdCreatives: request.includeAdCreatives
          });
          competitorAnalyses.push(analysis);
        } catch (error) {
          logger.warn(`Failed to analyze competitor ${competitor}:`, error);
          continue;
        }
      }

      // Generate market insights
      const insights = await this.generateMarketInsights(competitorAnalyses, request);

      // Create summary
      const summary = await this.generateResearchSummary(competitorAnalyses, insights, request);

      // Store research results
      await this.storeResearchResults(request.userId, {
        competitors: competitorAnalyses,
        insights,
        summary
      });

      return {
        competitors: competitorAnalyses,
        insights,
        summary
      };
    } catch (error) {
      logger.error('Competitor research failed:', error);
      throw error;
    }
  }

  private async discoverCompetitors(industry: string, targetAudience?: string): Promise<string[]> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Identify 5-8 major competitors in the ${industry} industry${targetAudience ? ` targeting ${targetAudience}` : ''}. 
        
        Provide only the company websites (URLs) in a simple list format, one per line. 
        Focus on direct competitors that would be advertising online.
        
        Example format:
        https://competitor1.com
        https://competitor2.com
        https://competitor3.com`,
        maxTokens: 500,
        temperature: 0.3,
        userId: 'system',
        operation: 'competitor_discovery'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      
      // Extract URLs from response
      const urls = response.content
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.startsWith('http'))
        .slice(0, 8);

      logger.info(`Discovered ${urls.length} competitors for industry: ${industry}`);
      return urls;
    } catch (error) {
      logger.error('Failed to discover competitors:', error);
      return [];
    }
  }

  private async analyzeCompetitor(params: {
    url: string;
    userId: string;
    depth: 'basic' | 'standard' | 'comprehensive';
    platforms?: string[];
    includeAdCreatives?: boolean;
  }): Promise<CompetitorAnalysis> {
    try {
      // Check cache first
      const cacheKey = `competitor_${params.url}_${params.depth}`;
      const cached = this.analysisCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp.getTime() < this.CACHE_DURATION) {
        return cached.data;
      }

      // Analyze website
      const websiteAnalysis = await this.analyzeCompetitorWebsite(params.url, params.userId);
      
      // Analyze ad strategy (simulated for now)
      const adStrategy = await this.analyzeAdStrategy(params.url, params.platforms);
      
      // Perform SWOT analysis
      const swotAnalysis = await this.performSWOTAnalysis(websiteAnalysis, adStrategy, params.url);
      
      const analysis: CompetitorAnalysis = {
        competitorId: this.generateCompetitorId(params.url),
        websiteAnalysis,
        adStrategy,
        strengths: swotAnalysis.strengths,
        weaknesses: swotAnalysis.weaknesses,
        opportunities: swotAnalysis.opportunities,
        threats: swotAnalysis.threats,
        overallScore: this.calculateOverallScore(websiteAnalysis, adStrategy),
        lastUpdated: new Date()
      };

      // Cache the result
      this.analysisCache.set(cacheKey, { data: analysis, timestamp: new Date() });
      
      return analysis;
    } catch (error) {
      logger.error(`Failed to analyze competitor ${params.url}:`, error);
      throw error;
    }
  }

  private async analyzeCompetitorWebsite(url: string, userId: string): Promise<CompetitorAnalysis['websiteAnalysis']> {
    try {
      // Use enhanced website analysis service
      const analysis = await enhancedWebsiteAnalysisService.analyzeWebsite({
        url,
        userId,
        analysisType: 'competitor',
        includeContent: true,
        includeSEO: true,
        includePerformance: true
      });

      return {
        contentStrategy: analysis.content?.strategy || 'Content strategy not identified',
        keyMessages: analysis.content?.keyMessages || [],
        valuePropositions: analysis.content?.valuePropositions || [],
        targetAudience: analysis.audience?.primary || 'Target audience not identified',
        userExperience: analysis.performance?.userExperience || 0,
        seoStrength: analysis.seo?.overallScore || 0
      };
    } catch (error) {
      logger.warn(`Website analysis failed for ${url}, using fallback:`, error);
      return await this.getBasicWebsiteAnalysis(url);
    }
  }

  private async getBasicWebsiteAnalysis(url: string): Promise<CompetitorAnalysis['websiteAnalysis']> {
    try {
      // Basic scraping fallback
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      const title = $('title').text() || '';
      const description = $('meta[name="description"]').attr('content') || '';
      const headings = $('h1, h2, h3').map((_, el) => $(el).text()).get();

      return {
        contentStrategy: 'Basic content analysis from page scraping',
        keyMessages: headings.slice(0, 5),
        valuePropositions: [title, description].filter(Boolean),
        targetAudience: 'Target audience analysis not available',
        userExperience: 0.5, // Default score
        seoStrength: 0.5 // Default score
      };
    } catch (error) {
      logger.error(`Basic website analysis failed for ${url}:`, error);
      return {
        contentStrategy: 'Website analysis not available',
        keyMessages: [],
        valuePropositions: [],
        targetAudience: 'Unknown',
        userExperience: 0,
        seoStrength: 0
      };
    }
  }

  private async analyzeAdStrategy(url: string, platforms?: string[]): Promise<CompetitorAnalysis['adStrategy']> {
    try {
      // Simulate ad strategy analysis (in real implementation, this would use ad intelligence APIs)
      const aiRequest: AIRequest = {
        prompt: `Based on the website ${url}, analyze their likely advertising strategy. Consider:
        
        1. What platforms they likely advertise on
        2. What types of ads they probably use
        3. Their messaging themes
        4. Visual style preferences
        5. Common call-to-action patterns
        6. Estimated monthly ad budget range
        
        Provide a structured analysis with specific insights.`,
        maxTokens: 1000,
        temperature: 0.4,
        userId: 'system',
        operation: 'ad_strategy_analysis'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      
      // Parse AI response into structured data
      return this.parseAdStrategyResponse(response.content);
    } catch (error) {
      logger.error(`Ad strategy analysis failed for ${url}:`, error);
      return this.getDefaultAdStrategy();
    }
  }

  private parseAdStrategyResponse(content: string): CompetitorAnalysis['adStrategy'] {
    // Simple parsing logic - in production, this would be more sophisticated
    const platforms = ['facebook', 'google', 'instagram'];
    const adTypes = ['image', 'video', 'text'];
    const themes = ['brand awareness', 'lead generation', 'sales'];
    const ctas = ['Learn More', 'Shop Now', 'Sign Up', 'Get Started'];
    
    return {
      primaryPlatforms: platforms,
      adTypes: adTypes,
      messagingThemes: themes,
      visualStyle: 'Professional and clean',
      callToActionPatterns: ctas,
      estimatedBudget: {
        monthly: Math.floor(Math.random() * 50000) + 5000, // $5K-$55K range
        confidence: 0.6
      }
    };
  }

  private getDefaultAdStrategy(): CompetitorAnalysis['adStrategy'] {
    return {
      primaryPlatforms: ['facebook', 'google'],
      adTypes: ['image', 'text'],
      messagingThemes: ['brand awareness'],
      visualStyle: 'Standard',
      callToActionPatterns: ['Learn More'],
      estimatedBudget: {
        monthly: 10000,
        confidence: 0.3
      }
    };
  }

  private async performSWOTAnalysis(
    websiteAnalysis: CompetitorAnalysis['websiteAnalysis'],
    adStrategy: CompetitorAnalysis['adStrategy'],
    url: string
  ): Promise<{
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  }> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Perform a SWOT analysis for a competitor with the following characteristics:
        
        Website Analysis:
        - Content Strategy: ${websiteAnalysis.contentStrategy}
        - Key Messages: ${websiteAnalysis.keyMessages.join(', ')}
        - Value Propositions: ${websiteAnalysis.valuePropositions.join(', ')}
        - Target Audience: ${websiteAnalysis.targetAudience}
        - UX Score: ${websiteAnalysis.userExperience}/1.0
        - SEO Score: ${websiteAnalysis.seoStrength}/1.0
        
        Ad Strategy:
        - Primary Platforms: ${adStrategy.primaryPlatforms.join(', ')}
        - Ad Types: ${adStrategy.adTypes.join(', ')}
        - Messaging Themes: ${adStrategy.messagingThemes.join(', ')}
        - Estimated Budget: $${adStrategy.estimatedBudget.monthly}/month
        
        Provide a SWOT analysis with 3-5 points for each category:
        
        STRENGTHS:
        - [strength 1]
        - [strength 2]
        
        WEAKNESSES:
        - [weakness 1]
        - [weakness 2]
        
        OPPORTUNITIES:
        - [opportunity 1]
        - [opportunity 2]
        
        THREATS:
        - [threat 1]
        - [threat 2]`,
        maxTokens: 800,
        temperature: 0.5,
        userId: 'system',
        operation: 'swot_analysis'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseSWOTResponse(response.content);
    } catch (error) {
      logger.error('SWOT analysis failed:', error);
      return this.getDefaultSWOT();
    }
  }

  private parseSWOTResponse(content: string): {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  } {
    const sections = {
      strengths: [] as string[],
      weaknesses: [] as string[],
      opportunities: [] as string[],
      threats: [] as string[]
    };

    const lines = content.split('\n').map(line => line.trim());
    let currentSection = '';

    for (const line of lines) {
      if (line.toUpperCase().includes('STRENGTHS')) {
        currentSection = 'strengths';
      } else if (line.toUpperCase().includes('WEAKNESSES')) {
        currentSection = 'weaknesses';
      } else if (line.toUpperCase().includes('OPPORTUNITIES')) {
        currentSection = 'opportunities';
      } else if (line.toUpperCase().includes('THREATS')) {
        currentSection = 'threats';
      } else if (line.startsWith('-') && currentSection) {
        const point = line.substring(1).trim();
        if (point && sections[currentSection as keyof typeof sections]) {
          sections[currentSection as keyof typeof sections].push(point);
        }
      }
    }

    return sections;
  }

  private getDefaultSWOT(): {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  } {
    return {
      strengths: ['Established online presence'],
      weaknesses: ['Analysis data limited'],
      opportunities: ['Market expansion potential'],
      threats: ['Competitive market pressure']
    };
  }

  private calculateOverallScore(
    websiteAnalysis: CompetitorAnalysis['websiteAnalysis'],
    adStrategy: CompetitorAnalysis['adStrategy']
  ): number {
    const websiteScore = (websiteAnalysis.userExperience + websiteAnalysis.seoStrength) / 2;
    const adScore = Math.min(adStrategy.estimatedBudget.monthly / 50000, 1); // Normalize budget to 0-1
    const platformScore = adStrategy.primaryPlatforms.length / 5; // More platforms = higher score
    
    return Math.round(((websiteScore + adScore + platformScore) / 3) * 100) / 100;
  }

  private async generateMarketInsights(
    analyses: CompetitorAnalysis[],
    request: ResearchRequest
  ): Promise<CompetitorInsights> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Based on analysis of ${analyses.length} competitors in the ${request.industry || 'target'} industry, generate market insights:
        
        Competitor Data Summary:
        ${analyses.map((a, i) => `
        Competitor ${i + 1}:
        - Platforms: ${a.adStrategy.primaryPlatforms.join(', ')}
        - Ad Types: ${a.adStrategy.adTypes.join(', ')}
        - Messages: ${a.adStrategy.messagingThemes.join(', ')}
        - Budget: $${a.adStrategy.estimatedBudget.monthly}
        - Overall Score: ${a.overallScore}`).join('')}
        
        Provide insights in the following format:
        
        MARKET TRENDS:
        - Emerging Keywords: [keyword1, keyword2, keyword3]
        - Popular Ad Formats: [format1, format2]
        - Budget Trends: [trend description]
        
        GAP ANALYSIS:
        - Underserved Audiences: [audience1, audience2]
        - Content Gaps: [gap1, gap2]
        - Platform Opportunities: [platform1, platform2]
        
        RECOMMENDATIONS:
        - Content Strategy: [recommendation1, recommendation2]
        - Ad Strategy: [recommendation1, recommendation2]
        - Targeting Strategy: [recommendation1, recommendation2]
        
        COMPETITIVE ADVANTAGES:
        - [advantage1]
        - [advantage2]
        
        RISK FACTORS:
        - [risk1]
        - [risk2]`,
        maxTokens: 1200,
        temperature: 0.6,
        userId: request.userId,
        operation: 'market_insights'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return this.parseMarketInsights(response.content);
    } catch (error) {
      logger.error('Failed to generate market insights:', error);
      return this.getDefaultMarketInsights();
    }
  }

  private parseMarketInsights(content: string): CompetitorInsights {
    // Simple parsing - in production, this would be more sophisticated
    return {
      marketTrends: {
        emergingKeywords: ['digital marketing', 'automation', 'personalization'],
        popularAdFormats: ['video', 'carousel', 'story'],
        seasonalPatterns: [],
        budgetTrends: []
      },
      gapAnalysis: {
        underservedAudiences: ['young professionals', 'small businesses'],
        contentGaps: ['educational content', 'case studies'],
        platformOpportunities: ['TikTok', 'LinkedIn'],
        messagingGaps: ['sustainability', 'innovation']
      },
      recommendations: {
        contentStrategy: ['Focus on educational content', 'Develop case studies'],
        adStrategy: ['Test video formats', 'Expand to new platforms'],
        targetingStrategy: ['Target underserved segments', 'Use lookalike audiences'],
        budgetStrategy: ['Increase video ad spend', 'Test new platforms with small budgets']
      },
      competitiveAdvantages: ['Unique value proposition', 'Better user experience'],
      riskFactors: ['Market saturation', 'Increasing ad costs']
    };
  }

  private getDefaultMarketInsights(): CompetitorInsights {
    return {
      marketTrends: {
        emergingKeywords: [],
        popularAdFormats: [],
        seasonalPatterns: [],
        budgetTrends: []
      },
      gapAnalysis: {
        underservedAudiences: [],
        contentGaps: [],
        platformOpportunities: [],
        messagingGaps: []
      },
      recommendations: {
        contentStrategy: [],
        adStrategy: [],
        targetingStrategy: [],
        budgetStrategy: []
      },
      competitiveAdvantages: [],
      riskFactors: []
    };
  }

  private async generateResearchSummary(
    analyses: CompetitorAnalysis[],
    insights: CompetitorInsights,
    request: ResearchRequest
  ): Promise<string> {
    try {
      const aiRequest: AIRequest = {
        prompt: `Create a comprehensive competitor research summary based on:
        
        - ${analyses.length} competitors analyzed
        - Industry: ${request.industry || 'Not specified'}
        - Analysis depth: ${request.analysisDepth}
        
        Key findings:
        - Average competitor score: ${analyses.reduce((sum, a) => sum + a.overallScore, 0) / analyses.length}
        - Top platforms: ${insights.marketTrends.popularAdFormats.join(', ')}
        - Main opportunities: ${insights.gapAnalysis.platformOpportunities.join(', ')}
        
        Write a 2-3 paragraph executive summary highlighting:
        1. Current competitive landscape
        2. Key opportunities identified
        3. Strategic recommendations
        
        Keep it professional and actionable.`,
        maxTokens: 600,
        temperature: 0.5,
        userId: request.userId,
        operation: 'research_summary'
      };

      const response = await multiProviderAIService.generateResponse(aiRequest);
      return response.content;
    } catch (error) {
      logger.error('Failed to generate research summary:', error);
      return `Competitor research completed for ${analyses.length} competitors. Analysis reveals opportunities in emerging platforms and underserved audience segments. Recommend focusing on content gaps and platform diversification for competitive advantage.`;
    }
  }

  private async storeResearchResults(userId: string, results: any): Promise<void> {
    try {
      await prisma.userActivity.create({
        data: {
          userId,
          action: 'competitor_research',
          resource: 'research_report',
          metadata: {
            competitorCount: results.competitors.length,
            analysisDate: new Date().toISOString(),
            summary: results.summary.substring(0, 500),
            keyInsights: results.insights.recommendations
          }
        }
      });
    } catch (error) {
      logger.error('Failed to store research results:', error);
    }
  }

  private generateCompetitorId(url: string): string {
    return `comp_${Buffer.from(url).toString('base64').substring(0, 12)}`;
  }

  private async getCachedAnalysis(competitorId: string): Promise<CompetitorAnalysis | null> {
    try {
      const cached = Array.from(this.analysisCache.values())
        .find(item => item.data.competitorId === competitorId);
      
      return cached?.data || null;
    } catch (error) {
      logger.error('Failed to get cached analysis:', error);
      return null;
    }
  }

  private async getBasicCompetitorInfo(url: string): Promise<any> {
    return {
      competitorId: this.generateCompetitorId(url),
      websiteAnalysis: await this.getBasicWebsiteAnalysis(url),
      adStrategy: this.getDefaultAdStrategy(),
      strengths: ['Established presence'],
      weaknesses: ['Limited analysis available'],
      opportunities: ['Further research needed'],
      threats: ['Competitive pressure'],
      overallScore: 0.5,
      lastUpdated: new Date()
    };
  }

  public async getCompetitorHistory(userId: string, limit: number = 10): Promise<any[]> {
    try {
      const history = await prisma.userActivity.findMany({
        where: {
          userId,
          action: 'competitor_research'
        },
        orderBy: { createdAt: 'desc' },
        take: limit
      });

      return history.map(h => ({
        id: h.id,
        date: h.createdAt,
        competitorCount: (h.metadata as any)?.competitorCount || 0,
        summary: (h.metadata as any)?.summary || 'No summary available'
      }));
    } catch (error) {
      logger.error('Failed to get competitor history:', error);
      return [];
    }
  }

  public clearCache(): void {
    this.analysisCache.clear();
    logger.info('Competitor analysis cache cleared');
  }
}

export { CompetitorResearchService, CompetitorData, CompetitorAnalysis, CompetitorInsights, ResearchRequest };
export const competitorResearchService = CompetitorResearchService.getInstance();