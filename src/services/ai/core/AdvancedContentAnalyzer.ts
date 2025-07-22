import { OpenAIService } from './OpenAIService.js';
import { WebsiteContent } from './WebsiteAnalyzer.js';
import { logger } from '../../../utils/logger.js';

export interface ProductService {
  name: string;
  category: string;
  description: string;
  features: string[];
  benefits: string[];
  targetAudience: string[];
  priceRange?: {
    min?: number;
    max?: number;
    currency: string;
    type: 'one-time' | 'subscription' | 'usage-based' | 'tiered';
  };
  competitiveAdvantages: string[];
}

export interface ValueProposition {
  primary: string;
  secondary: string[];
  uniqueSellingPoints: string[];
  problemsSolved: string[];
  targetPainPoints: string[];
  differentiators: string[];
  credibilityFactors: string[];
}

export interface PricingStrategy {
  model: 'freemium' | 'subscription' | 'one-time' | 'usage-based' | 'tiered' | 'custom' | 'unknown';
  tiers: {
    name: string;
    price?: number;
    currency: string;
    features: string[];
    targetSegment: string;
  }[];
  competitivePricing: {
    position: 'budget' | 'competitive' | 'premium' | 'luxury';
    justification: string[];
  };
  valueMetrics: string[];
  discountStrategies: string[];
}

export interface BrandVoice {
  tone: string[];
  personality: string[];
  communicationStyle: 'formal' | 'casual' | 'professional' | 'friendly' | 'authoritative' | 'conversational';
  keyMessages: string[];
  brandValues: string[];
  emotionalTriggers: string[];
}

export interface ContentThemes {
  primary: string[];
  secondary: string[];
  contentTypes: string[];
  topicClusters: {
    theme: string;
    keywords: string[];
    frequency: number;
  }[];
  contentGaps: string[];
  contentStrengths: string[];
}

export interface AdvancedContentAnalysis {
  url: string;
  productsServices: ProductService[];
  valueProposition: ValueProposition;
  pricingStrategy: PricingStrategy;
  brandVoice: BrandVoice;
  contentThemes: ContentThemes;
  marketingMessages: {
    headlines: string[];
    callsToAction: string[];
    benefitStatements: string[];
    socialProof: string[];
  };
  seoAnalysis: {
    primaryKeywords: string[];
    secondaryKeywords: string[];
    contentOptimization: number; // 0-100 score
    recommendations: string[];
  };
  conversionElements: {
    present: string[];
    missing: string[];
    effectiveness: number; // 0-100 score
  };
  confidenceScore: number;
}

export interface AdvancedContentError {
  error: string;
  code: string;
  timestamp: Date;
}

export class AdvancedContentAnalyzer {
  private openAIService: OpenAIService;

  constructor() {
    this.openAIService = new OpenAIService();
  }

  /**
   * Perform comprehensive advanced content analysis
   */
  async analyzeContent(
    websiteContent: WebsiteContent
  ): Promise<AdvancedContentAnalysis | AdvancedContentError> {
    try {
      logger.info('Starting advanced content analysis', {
        url: websiteContent.url
      });

      // Parallel analysis of different aspects
      const [productsServices, valueProposition, pricingStrategy, brandVoice, contentThemes] = await Promise.all([
        this.extractProductsServices(websiteContent),
        this.analyzeValueProposition(websiteContent),
        this.analyzePricingStrategy(websiteContent),
        this.analyzeBrandVoice(websiteContent),
        this.analyzeContentThemes(websiteContent)
      ]);

      // Additional analyses
      const marketingMessages = await this.extractMarketingMessages(websiteContent);
      const seoAnalysis = await this.performSEOAnalysis(websiteContent);
      const conversionElements = await this.analyzeConversionElements(websiteContent);

      // Calculate overall confidence score
      const confidenceScore = this.calculateConfidenceScore({
        productsServices,
        valueProposition,
        pricingStrategy,
        brandVoice,
        contentThemes,
        marketingMessages,
        seoAnalysis,
        conversionElements
      });

      const analysis: AdvancedContentAnalysis = {
        url: websiteContent.url,
        productsServices,
        valueProposition,
        pricingStrategy,
        brandVoice,
        contentThemes,
        marketingMessages,
        seoAnalysis,
        conversionElements,
        confidenceScore
      };

      logger.info('Advanced content analysis completed', {
        url: websiteContent.url,
        confidenceScore,
        productsFound: productsServices.length
      });

      return analysis;

    } catch (error: any) {
      logger.error('Advanced content analysis failed:', {
        url: websiteContent.url,
        error: error.message
      });

      return {
        error: error.message || 'Advanced content analysis failed',
        code: 'ADVANCED_ANALYSIS_ERROR',
        timestamp: new Date()
      };
    }
  }

  /**
   * Extract products and services information
   */
  private async extractProductsServices(content: WebsiteContent): Promise<ProductService[]> {
    const prompt = `
Analyze this website content and extract detailed information about products/services offered:

Title: ${content.title}
Description: ${content.description}
Content: ${content.bodyText.substring(0, 2500)}
Business Indicators: ${JSON.stringify(content.businessIndicators)}
Headings: ${JSON.stringify(content.headings)}

Extract and structure all products/services mentioned. For each product/service, provide:

Return as JSON array:
[
  {
    "name": "product/service name",
    "category": "category type",
    "description": "detailed description",
    "features": ["feature1", "feature2"],
    "benefits": ["benefit1", "benefit2"],
    "targetAudience": ["audience1", "audience2"],
    "priceRange": {
      "min": 100,
      "max": 500,
      "currency": "USD",
      "type": "one-time|subscription|usage-based|tiered"
    },
    "competitiveAdvantages": ["advantage1", "advantage2"]
  }
]

If no clear products/services are found, return empty array [].
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return [];
    }
  }

  /**
   * Analyze value proposition
   */
  private async analyzeValueProposition(content: WebsiteContent): Promise<ValueProposition> {
    const prompt = `
Analyze this website content to extract the value proposition:

Title: ${content.title}
Description: ${content.description}
Content: ${content.bodyText.substring(0, 2000)}
Headings: ${JSON.stringify(content.headings)}

Extract and analyze:
1. Primary value proposition (main promise/benefit)
2. Secondary value propositions
3. Unique selling points
4. Problems solved
5. Target pain points addressed
6. Key differentiators
7. Credibility factors (testimonials, awards, certifications, etc.)

Return as JSON:
{
  "primary": "main value proposition",
  "secondary": ["secondary proposition 1", "secondary proposition 2"],
  "uniqueSellingPoints": ["USP1", "USP2"],
  "problemsSolved": ["problem1", "problem2"],
  "targetPainPoints": ["pain point 1", "pain point 2"],
  "differentiators": ["differentiator1", "differentiator2"],
  "credibilityFactors": ["factor1", "factor2"]
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        primary: 'Value proposition not clearly identified',
        secondary: [],
        uniqueSellingPoints: [],
        problemsSolved: [],
        targetPainPoints: [],
        differentiators: [],
        credibilityFactors: []
      };
    }
  }

  /**
   * Analyze pricing strategy
   */
  private async analyzePricingStrategy(content: WebsiteContent): Promise<PricingStrategy> {
    const prompt = `
Analyze this website content to understand the pricing strategy:

Title: ${content.title}
Content: ${content.bodyText.substring(0, 2000)}
Has Pricing Indicators: ${content.businessIndicators.hasPricing}

Analyze:
1. Pricing model type
2. Pricing tiers/packages
3. Competitive pricing position
4. Value metrics used
5. Discount strategies mentioned

Return as JSON:
{
  "model": "freemium|subscription|one-time|usage-based|tiered|custom|unknown",
  "tiers": [
    {
      "name": "tier name",
      "price": 99,
      "currency": "USD",
      "features": ["feature1", "feature2"],
      "targetSegment": "target audience"
    }
  ],
  "competitivePricing": {
    "position": "budget|competitive|premium|luxury",
    "justification": ["reason1", "reason2"]
  },
  "valueMetrics": ["metric1", "metric2"],
  "discountStrategies": ["strategy1", "strategy2"]
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        model: 'unknown',
        tiers: [],
        competitivePricing: {
          position: 'competitive',
          justification: []
        },
        valueMetrics: [],
        discountStrategies: []
      };
    }
  }

  /**
   * Analyze brand voice and tone
   */
  private async analyzeBrandVoice(content: WebsiteContent): Promise<BrandVoice> {
    const prompt = `
Analyze the brand voice and communication style from this website content:

Title: ${content.title}
Description: ${content.description}
Content: ${content.bodyText.substring(0, 1500)}
Headings: ${JSON.stringify(content.headings)}

Analyze:
1. Tone characteristics
2. Brand personality traits
3. Communication style
4. Key brand messages
5. Brand values expressed
6. Emotional triggers used

Return as JSON:
{
  "tone": ["professional", "friendly", "authoritative"],
  "personality": ["innovative", "trustworthy", "approachable"],
  "communicationStyle": "formal|casual|professional|friendly|authoritative|conversational",
  "keyMessages": ["message1", "message2"],
  "brandValues": ["value1", "value2"],
  "emotionalTriggers": ["trigger1", "trigger2"]
}
`;

    const response = await this.openAIService.generateCompletion({
      messages: [{ role: 'user', content: prompt }],
      model: 'gpt-4',
      temperature: 0.4,
      maxTokens: 800
    });

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        tone: [],
        personality: [],
        communicationStyle: 'professional',
        keyMessages: [],
        brandValues: [],
        emotionalTriggers: []
      };
    }
  }

  /**
   * Analyze content themes and topics
   */
  private async analyzeContentThemes(content: WebsiteContent): Promise<ContentThemes> {
    const prompt = `
Analyze the content themes and topics from this website:

Title: ${content.title}
Description: ${content.description}
Content: ${content.bodyText.substring(0, 2000)}
Headings: ${JSON.stringify(content.headings)}

Identify:
1. Primary content themes
2. Secondary themes
3. Content types present
4. Topic clusters with keywords
5. Content gaps (missing topics)
6. Content strengths

Return as JSON:
{
  "primary": ["theme1", "theme2"],
  "secondary": ["theme1", "theme2"],
  "contentTypes": ["blog", "product pages", "about"],
  "topicClusters": [
    {
      "theme": "topic theme",
      "keywords": ["keyword1", "keyword2"],
      "frequency": 5
    }
  ],
  "contentGaps": ["missing topic 1", "missing topic 2"],
  "contentStrengths": ["strength1", "strength2"]
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        primary: [],
        secondary: [],
        contentTypes: [],
        topicClusters: [],
        contentGaps: [],
        contentStrengths: []
      };
    }
  }

  /**
   * Extract marketing messages
   */
  private async extractMarketingMessages(content: WebsiteContent): Promise<AdvancedContentAnalysis['marketingMessages']> {
    const prompt = `
Extract marketing messages from this website content:

Title: ${content.title}
Description: ${content.description}
Content: ${content.bodyText.substring(0, 1500)}
Headings: ${JSON.stringify(content.headings)}

Extract:
1. Headlines (main attention-grabbing headlines)
2. Calls to action (CTAs)
3. Benefit statements
4. Social proof elements

Return as JSON:
{
  "headlines": ["headline1", "headline2"],
  "callsToAction": ["CTA1", "CTA2"],
  "benefitStatements": ["benefit1", "benefit2"],
  "socialProof": ["testimonial", "award", "statistic"]
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        headlines: [],
        callsToAction: [],
        benefitStatements: [],
        socialProof: []
      };
    }
  }

  /**
   * Perform SEO analysis
   */
  private async performSEOAnalysis(content: WebsiteContent): Promise<AdvancedContentAnalysis['seoAnalysis']> {
    const prompt = `
Perform SEO analysis on this website content:

Title: ${content.title}
Description: ${content.description}
Keywords: ${content.keywords}
Content: ${content.bodyText.substring(0, 1500)}
Headings: ${JSON.stringify(content.headings)}

Analyze:
1. Primary keywords (most important)
2. Secondary keywords
3. Content optimization score (0-100)
4. SEO recommendations

Return as JSON:
{
  "primaryKeywords": ["keyword1", "keyword2"],
  "secondaryKeywords": ["keyword1", "keyword2"],
  "contentOptimization": 75,
  "recommendations": ["recommendation1", "recommendation2"]
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        primaryKeywords: [],
        secondaryKeywords: [],
        contentOptimization: 50,
        recommendations: []
      };
    }
  }

  /**
   * Analyze conversion elements
   */
  private async analyzeConversionElements(content: WebsiteContent): Promise<AdvancedContentAnalysis['conversionElements']> {
    const prompt = `
Analyze conversion elements on this website:

Business Indicators: ${JSON.stringify(content.businessIndicators)}
Content: ${content.bodyText.substring(0, 1000)}
Headings: ${JSON.stringify(content.headings)}

Identify:
1. Conversion elements present
2. Missing conversion elements
3. Overall conversion effectiveness (0-100)

Return as JSON:
{
  "present": ["contact form", "phone number", "CTA buttons"],
  "missing": ["live chat", "testimonials", "pricing"],
  "effectiveness": 65
}
`;

    const response = await this.openAIService.generateCompletion(prompt);

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        present: [],
        missing: [],
        effectiveness: 50
      };
    }
  }

  /**
   * Calculate overall confidence score
   */
  private calculateConfidenceScore(analysis: any): number {
    let score = 0;
    let factors = 0;

    // Products/Services factor
    if (analysis.productsServices.length > 0) {
      score += 20;
    }
    factors++;

    // Value proposition factor
    if (analysis.valueProposition.primary && analysis.valueProposition.primary !== 'Value proposition not clearly identified') {
      score += 20;
    }
    factors++;

    // Pricing strategy factor
    if (analysis.pricingStrategy.model !== 'unknown') {
      score += 15;
    }
    factors++;

    // Brand voice factor
    if (analysis.brandVoice.tone.length > 0) {
      score += 15;
    }
    factors++;

    // Content themes factor
    if (analysis.contentThemes.primary.length > 0) {
      score += 15;
    }
    factors++;

    // Marketing messages factor
    if (analysis.marketingMessages.headlines.length > 0) {
      score += 10;
    }
    factors++;

    // SEO factor
    score += (analysis.seoAnalysis.contentOptimization / 100) * 5;
    factors++;

    return Math.min(100, score);
  }
}