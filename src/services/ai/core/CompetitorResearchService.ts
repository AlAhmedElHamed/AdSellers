import { OpenAIService } from './OpenAIService.js';
import { WebsiteAnalyzer, WebsiteContent } from './WebsiteAnalyzer.js';
import { logger } from '../../../utils/logger.js';
import { config } from '../../../config/index.js';

export interface CompetitorInfo {
  name: string;
  website: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
  marketPosition: 'direct' | 'indirect' | 'substitute';
  confidenceScore: number;
}

export interface CompetitiveAnalysis {
  primaryCompetitors: CompetitorInfo[];
  marketGaps: string[];
  competitiveAdvantages: string[];
  threats: string[];
  opportunities: string[];
  marketPosition: {
    category: string;
    subcategory: string;
    targetAudience: string[];
    priceRange: string;
  };
  benchmarkMetrics: {
    averageLoadTime: number;
    commonFeatures: string[];
    contentQuality: number;
    userExperience: number;
  };
}

export interface CompetitorResearchError {
  error: string;
  code: string;
  timestamp: Date;
}

export class CompetitorResearchService {
  private openAIService: OpenAIService;
  private websiteAnalyzer: WebsiteAnalyzer;

  constructor() {
    this.openAIService = new OpenAIService();
    this.websiteAnalyzer = new WebsiteAnalyzer();
  }

  /**
   * Perform comprehensive competitor research
   */
  async analyzeCompetitors(
    websiteContent: WebsiteContent,
    maxCompetitors: number = 5
  ): Promise<CompetitiveAnalysis | CompetitorResearchError> {
    try {
      logger.info('Starting competitor research analysis', {
        url: websiteContent.url,
        maxCompetitors
      });

      // Step 1: Identify business category and keywords
      const businessContext = await this.extractBusinessContext(websiteContent);
      
      // Step 2: Generate competitor search queries
      const searchQueries = await this.generateCompetitorQueries(businessContext);
      
      // Step 3: Identify potential competitors
      const potentialCompetitors = await this.identifyCompetitors(searchQueries, maxCompetitors);
      
      // Step 4: Analyze each competitor
      const competitorAnalyses = await this.analyzeCompetitorWebsites(potentialCompetitors);
      
      // Step 5: Perform competitive positioning analysis
      const competitiveAnalysis = await this.performCompetitiveAnalysis(
        websiteContent,
        competitorAnalyses,
        businessContext
      );

      logger.info('Competitor research completed', {
        url: websiteContent.url,
        competitorsFound: competitiveAnalysis.primaryCompetitors.length
      });

      return competitiveAnalysis;

    } catch (error: any) {
      logger.error('Competitor research failed:', {
        url: websiteContent.url,
        error: error.message
      });

      return {
        error: error.message || 'Competitor research failed',
        code: 'COMPETITOR_RESEARCH_ERROR',
        timestamp: new Date()
      };
    }
  }

  /**
   * Extract business context from website content
   */
  private async extractBusinessContext(content: WebsiteContent): Promise<any> {
    const prompt = `
Analyze this website content and extract the business context:

Title: ${content.title}
Description: ${content.description}
Content: ${content.bodyText.substring(0, 2000)}
Business Indicators: ${JSON.stringify(content.businessIndicators)}

Provide a JSON response with:
{
  "industry": "primary industry category",
  "subIndustry": "specific sub-category",
  "businessModel": "B2B/B2C/marketplace/etc",
  "primaryServices": ["service1", "service2"],
  "targetAudience": ["audience1", "audience2"],
  "keyFeatures": ["feature1", "feature2"],
  "priceRange": "budget/mid-range/premium/enterprise",
  "geographicScope": "local/national/international",
  "competitorKeywords": ["keyword1", "keyword2"]
}`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      // Fallback if JSON parsing fails
      return {
        industry: 'Unknown',
        subIndustry: 'Unknown',
        businessModel: 'Unknown',
        primaryServices: [],
        targetAudience: [],
        keyFeatures: [],
        priceRange: 'Unknown',
        geographicScope: 'Unknown',
        competitorKeywords: []
      };
    }
  }

  /**
   * Generate search queries for competitor identification
   */
  private async generateCompetitorQueries(businessContext: any): Promise<string[]> {
    const prompt = `
Based on this business context, generate 5-7 specific search queries to find direct competitors:

Business Context: ${JSON.stringify(businessContext)}

Generate search queries that would help find:
1. Direct competitors (same services/products)
2. Indirect competitors (alternative solutions)
3. Market leaders in the space

Return as a JSON array of strings: ["query1", "query2", ...]
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      // Fallback queries based on business context
      return [
        `${businessContext.industry} companies`,
        `${businessContext.subIndustry} services`,
        `best ${businessContext.primaryServices?.[0]} providers`,
        `${businessContext.industry} alternatives`,
        `top ${businessContext.businessModel} platforms`
      ];
    }
  }

  /**
   * Identify potential competitors using AI-powered search simulation
   */
  private async identifyCompetitors(
    searchQueries: string[],
    maxCompetitors: number
  ): Promise<string[]> {
    const prompt = `
Based on these search queries, identify potential competitor websites:

Search Queries: ${JSON.stringify(searchQueries)}

For each query, suggest 2-3 realistic competitor websites that would likely appear in search results.
Focus on:
- Well-known companies in the space
- Direct service/product competitors
- Market leaders and established players

Return as a JSON array of website URLs: ["https://competitor1.com", "https://competitor2.com", ...]
Limit to ${maxCompetitors * 2} URLs maximum.
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      const urls = JSON.parse(response.content);
      return urls.slice(0, maxCompetitors * 2); // Get more than needed for filtering
    } catch {
      // Fallback to empty array if parsing fails
      return [];
    }
  }

  /**
   * Analyze competitor websites
   */
  private async analyzeCompetitorWebsites(
    competitorUrls: string[]
  ): Promise<{ url: string; content: WebsiteContent | null; analysis: CompetitorInfo | null }[]> {
    const analyses = [];

    for (const url of competitorUrls) {
      try {
        // Analyze competitor website
        const result = await this.websiteAnalyzer.analyzeWebsite(url);
        
        if ('error' in result) {
          analyses.push({ url, content: null, analysis: null });
          continue;
        }

        // Generate competitor analysis
        const competitorInfo = await this.generateCompetitorInfo(result);
        analyses.push({ url, content: result, analysis: competitorInfo });

        // Add delay to avoid overwhelming servers
        await new Promise(resolve => setTimeout(resolve, 2000));

      } catch (error) {
        logger.warn('Failed to analyze competitor website', { url, error });
        analyses.push({ url, content: null, analysis: null });
      }
    }

    return analyses;
  }

  /**
   * Generate competitor information from website content
   */
  private async generateCompetitorInfo(content: WebsiteContent): Promise<CompetitorInfo> {
    const prompt = `
Analyze this competitor website and provide competitive intelligence:

Website: ${content.url}
Title: ${content.title}
Description: ${content.description}
Content: ${content.bodyText.substring(0, 1500)}
Business Indicators: ${JSON.stringify(content.businessIndicators)}

Provide a JSON response with:
{
  "name": "company name",
  "website": "${content.url}",
  "description": "brief company description",
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "marketPosition": "direct|indirect|substitute",
  "confidenceScore": 0.85
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      // Fallback competitor info
      return {
        name: content.title || 'Unknown Company',
        website: content.url,
        description: content.description || 'No description available',
        strengths: [],
        weaknesses: [],
        marketPosition: 'indirect',
        confidenceScore: 0.5
      };
    }
  }

  /**
   * Perform comprehensive competitive analysis
   */
  private async performCompetitiveAnalysis(
    originalContent: WebsiteContent,
    competitorAnalyses: any[],
    businessContext: any
  ): Promise<CompetitiveAnalysis> {
    // Filter valid competitors
    const validCompetitors = competitorAnalyses
      .filter(comp => comp.analysis && comp.analysis.confidenceScore > 0.6)
      .map(comp => comp.analysis)
      .slice(0, 5);

    const prompt = `
Perform a comprehensive competitive analysis:

Original Business:
Title: ${originalContent.title}
Description: ${originalContent.description}
Context: ${JSON.stringify(businessContext)}

Competitors:
${JSON.stringify(validCompetitors, null, 2)}

Provide a JSON response with:
{
  "marketGaps": ["gap1", "gap2"],
  "competitiveAdvantages": ["advantage1", "advantage2"],
  "threats": ["threat1", "threat2"],
  "opportunities": ["opportunity1", "opportunity2"],
  "marketPosition": {
    "category": "market category",
    "subcategory": "specific niche",
    "targetAudience": ["audience1", "audience2"],
    "priceRange": "budget/mid-range/premium"
  },
  "benchmarkMetrics": {
    "averageLoadTime": 3000,
    "commonFeatures": ["feature1", "feature2"],
    "contentQuality": 7.5,
    "userExperience": 8.0
  }
}
`;

    const response = await this.openAIService.generateCompletion({
      messages: [{ role: 'user', content: prompt }],
      model: 'gpt-4',
      temperature: 0.3,
      maxTokens: 1200
    });

    try {
      const analysis = JSON.parse(response.content);
      return {
        primaryCompetitors: validCompetitors,
        ...analysis
      };
    } catch {
      // Fallback analysis
      return {
        primaryCompetitors: validCompetitors,
        marketGaps: [],
        competitiveAdvantages: [],
        threats: [],
        opportunities: [],
        marketPosition: {
          category: businessContext.industry || 'Unknown',
          subcategory: businessContext.subIndustry || 'Unknown',
          targetAudience: businessContext.targetAudience || [],
          priceRange: businessContext.priceRange || 'Unknown'
        },
        benchmarkMetrics: {
          averageLoadTime: 3000,
          commonFeatures: [],
          contentQuality: 7.0,
          userExperience: 7.0
        }
      };
    }
  }

  /**
   * Clean up resources
   */
  async cleanup(): Promise<void> {
    await this.websiteAnalyzer.closeBrowser();
  }
}