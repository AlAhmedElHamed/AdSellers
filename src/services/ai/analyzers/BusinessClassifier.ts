import { aiServiceManager } from '../AIServiceManager';
import { WebsiteContent } from './WebsiteAnalyzer';
import { logger } from '../../../utils/logger';

export interface BusinessClassification {
  industry: string;
  businessType: string;
  targetAudience: string[];
  products: string[];
  services: string[];
  competitors: string[];
  confidenceScore: number;
  businessModel: {
    type: 'B2B' | 'B2C' | 'B2B2C' | 'C2C' | 'marketplace' | 'saas' | 'ecommerce' | 'service' | 'nonprofit' | 'government';
    revenue: 'subscription' | 'one-time' | 'freemium' | 'advertising' | 'commission' | 'donation' | 'mixed' | 'unknown';
    stage: 'startup' | 'growth' | 'established' | 'enterprise' | 'unknown';
  };
  marketPosition: {
    segment: 'premium' | 'mid-market' | 'budget' | 'luxury' | 'mass-market' | 'niche' | 'unknown';
    geography: 'local' | 'regional' | 'national' | 'international' | 'global' | 'unknown';
    competitiveAdvantage: string[];
  };
  keyMetrics: {
    estimatedSize: 'micro' | 'small' | 'medium' | 'large' | 'enterprise' | 'unknown';
    techSavviness: 'low' | 'medium' | 'high' | 'unknown';
    digitalMaturity: 'basic' | 'intermediate' | 'advanced' | 'cutting-edge' | 'unknown';
  };
  painPoints: string[];
  opportunities: string[];
  seasonality: {
    hasSeasonality: boolean;
    peakSeasons: string[];
    lowSeasons: string[];
  };
}

export interface IndustryTemplate {
  name: string;
  keywords: string[];
  commonBusinessTypes: string[];
  typicalAudiences: string[];
  commonProducts: string[];
  commonServices: string[];
  knownCompetitors: string[];
  businessModelPatterns: string[];
  seasonalityPatterns: {
    hasSeasonality: boolean;
    patterns: string[];
  };
}

export class BusinessClassifier {
  private industryTemplates: IndustryTemplate[] = [
    {
      name: 'E-commerce/Retail',
      keywords: ['shop', 'store', 'buy', 'cart', 'checkout', 'product', 'sale', 'discount', 'shipping', 'return'],
      commonBusinessTypes: ['online store', 'marketplace', 'dropshipping', 'retail chain', 'boutique'],
      typicalAudiences: ['consumers', 'shoppers', 'bargain hunters', 'brand enthusiasts'],
      commonProducts: ['clothing', 'electronics', 'home goods', 'beauty products', 'accessories'],
      commonServices: ['shipping', 'returns', 'customer support', 'product recommendations'],
      knownCompetitors: ['Amazon', 'eBay', 'Shopify stores', 'Etsy', 'Walmart'],
      businessModelPatterns: ['B2C', 'marketplace', 'subscription boxes'],
      seasonalityPatterns: {
        hasSeasonality: true,
        patterns: ['holiday shopping', 'back-to-school', 'summer sales', 'Black Friday']
      }
    },
    {
      name: 'SaaS/Technology',
      keywords: ['software', 'app', 'platform', 'api', 'cloud', 'dashboard', 'analytics', 'automation', 'integration'],
      commonBusinessTypes: ['SaaS platform', 'mobile app', 'web application', 'API service', 'tech startup'],
      typicalAudiences: ['businesses', 'developers', 'IT professionals', 'entrepreneurs', 'enterprises'],
      commonProducts: ['software licenses', 'mobile apps', 'web platforms', 'APIs', 'integrations'],
      commonServices: ['implementation', 'support', 'training', 'consulting', 'maintenance'],
      knownCompetitors: ['Salesforce', 'Microsoft', 'Google Workspace', 'Slack', 'Zoom'],
      businessModelPatterns: ['subscription', 'freemium', 'usage-based', 'enterprise licensing'],
      seasonalityPatterns: {
        hasSeasonality: false,
        patterns: ['Q4 budget cycles', 'new year implementations']
      }
    },
    {
      name: 'Healthcare/Medical',
      keywords: ['health', 'medical', 'doctor', 'clinic', 'hospital', 'treatment', 'patient', 'care', 'wellness'],
      commonBusinessTypes: ['medical practice', 'clinic', 'hospital', 'telehealth', 'medical device'],
      typicalAudiences: ['patients', 'healthcare providers', 'medical professionals', 'caregivers'],
      commonProducts: ['medical devices', 'pharmaceuticals', 'health supplements', 'medical equipment'],
      commonServices: ['consultations', 'treatments', 'diagnostics', 'surgery', 'therapy'],
      knownCompetitors: ['local hospitals', 'medical groups', 'telehealth platforms'],
      businessModelPatterns: ['fee-for-service', 'subscription', 'insurance-based'],
      seasonalityPatterns: {
        hasSeasonality: true,
        patterns: ['flu season', 'allergy season', 'holiday stress']
      }
    },
    {
      name: 'Financial Services',
      keywords: ['finance', 'bank', 'loan', 'investment', 'insurance', 'credit', 'mortgage', 'financial', 'money'],
      commonBusinessTypes: ['bank', 'credit union', 'investment firm', 'insurance company', 'fintech'],
      typicalAudiences: ['individuals', 'businesses', 'investors', 'borrowers', 'savers'],
      commonProducts: ['loans', 'credit cards', 'investment products', 'insurance policies', 'banking services'],
      commonServices: ['financial planning', 'investment advice', 'loan processing', 'insurance claims'],
      knownCompetitors: ['major banks', 'credit unions', 'online lenders', 'robo-advisors'],
      businessModelPatterns: ['interest-based', 'fee-based', 'commission-based'],
      seasonalityPatterns: {
        hasSeasonality: true,
        patterns: ['tax season', 'year-end planning', 'back-to-school loans']
      }
    },
    {
      name: 'Education/Training',
      keywords: ['education', 'course', 'training', 'learn', 'school', 'university', 'certification', 'skill'],
      commonBusinessTypes: ['online course platform', 'training company', 'educational institution', 'tutoring service'],
      typicalAudiences: ['students', 'professionals', 'career changers', 'lifelong learners'],
      commonProducts: ['courses', 'certifications', 'educational materials', 'learning platforms'],
      commonServices: ['instruction', 'tutoring', 'career counseling', 'certification programs'],
      knownCompetitors: ['Coursera', 'Udemy', 'LinkedIn Learning', 'local colleges'],
      businessModelPatterns: ['course fees', 'subscription', 'certification fees'],
      seasonalityPatterns: {
        hasSeasonality: true,
        patterns: ['back-to-school', 'new year resolutions', 'summer programs']
      }
    },
    {
      name: 'Real Estate',
      keywords: ['real estate', 'property', 'home', 'house', 'apartment', 'rent', 'buy', 'sell', 'mortgage'],
      commonBusinessTypes: ['real estate agency', 'property management', 'real estate investment', 'mortgage broker'],
      typicalAudiences: ['home buyers', 'sellers', 'renters', 'investors', 'property owners'],
      commonProducts: ['residential properties', 'commercial properties', 'rental properties'],
      commonServices: ['buying assistance', 'selling assistance', 'property management', 'mortgage services'],
      knownCompetitors: ['Zillow', 'Realtor.com', 'local real estate agencies'],
      businessModelPatterns: ['commission-based', 'fee-based', 'rental income'],
      seasonalityPatterns: {
        hasSeasonality: true,
        patterns: ['spring buying season', 'summer moves', 'holiday slowdown']
      }
    },
    {
      name: 'Food & Beverage',
      keywords: ['restaurant', 'food', 'dining', 'menu', 'delivery', 'catering', 'bar', 'cafe', 'kitchen'],
      commonBusinessTypes: ['restaurant', 'food delivery', 'catering', 'food truck', 'bar/pub'],
      typicalAudiences: ['diners', 'food lovers', 'families', 'business professionals', 'event planners'],
      commonProducts: ['meals', 'beverages', 'catering packages', 'food products'],
      commonServices: ['dining', 'delivery', 'catering', 'event hosting', 'takeout'],
      knownCompetitors: ['local restaurants', 'chain restaurants', 'delivery platforms'],
      businessModelPatterns: ['direct sales', 'delivery fees', 'catering contracts'],
      seasonalityPatterns: {
        hasSeasonality: true,
        patterns: ['holiday catering', 'summer outdoor dining', 'new year health trends']
      }
    }
  ];

  constructor() {
    logger.info('BusinessClassifier initialized');
  }

  /**
   * Classify business based on website content
   */
  public async classify(websiteContent: WebsiteContent): Promise<BusinessClassification> {
    const startTime = Date.now();
    
    logger.info('Starting business classification');

    try {
      // Prepare content for analysis
      const analysisContent = this.prepareContentForAnalysis(websiteContent);
      
      // Get AI-powered classification
      const aiClassification = await this.getAIClassification(analysisContent);
      
      // Apply industry template matching
      const templateMatch = this.matchIndustryTemplate(analysisContent);
      
      // Combine AI and template-based results
      const classification = this.combineClassificationResults(aiClassification, templateMatch, websiteContent);
      
      // Calculate confidence score
      classification.confidenceScore = this.calculateConfidenceScore(classification, analysisContent);
      
      const processingTime = Date.now() - startTime;
      logger.info('Business classification completed', {
        industry: classification.industry,
        businessType: classification.businessType,
        confidence: classification.confidenceScore,
        processingTime
      });
      
      return classification;
    } catch (error: any) {
      logger.error('Business classification failed:', error);
      throw new Error(`Business classification failed: ${error.message}`);
    }
  }

  private prepareContentForAnalysis(websiteContent: WebsiteContent): string {
    const parts = [
      `Title: ${websiteContent.title}`,
      `Description: ${websiteContent.description}`,
      `Content: ${websiteContent.content.substring(0, 3000)}`, // Limit content length
      `Navigation: ${websiteContent.metadata.navigation.join(', ')}`,
      `Buttons: ${websiteContent.metadata.buttons.join(', ')}`,
      `Headings: ${Object.values(websiteContent.metadata.headings).flat().join(', ')}`,
      `Forms: ${websiteContent.metadata.forms.map(f => f.fields.join(', ')).join('; ')}`
    ];
    
    return parts.filter(part => part.length > 10).join('\n\n');
  }

  private async getAIClassification(content: string): Promise<Partial<BusinessClassification>> {
    const prompt = `Analyze the following website content and classify the business. Provide a detailed analysis in JSON format.

Website Content:
${content}

Please analyze and provide:
1. Industry classification
2. Business type
3. Target audience segments
4. Products/services offered
5. Potential competitors
6. Business model type (B2B, B2C, etc.)
7. Revenue model
8. Business stage
9. Market position
10. Geographic scope
11. Key pain points this business solves
12. Growth opportunities
13. Seasonality patterns

Respond with a JSON object matching this structure:
{
  "industry": "string",
  "businessType": "string",
  "targetAudience": ["string"],
  "products": ["string"],
  "services": ["string"],
  "competitors": ["string"],
  "businessModel": {
    "type": "B2B|B2C|B2B2C|C2C|marketplace|saas|ecommerce|service|nonprofit|government",
    "revenue": "subscription|one-time|freemium|advertising|commission|donation|mixed|unknown",
    "stage": "startup|growth|established|enterprise|unknown"
  },
  "marketPosition": {
    "segment": "premium|mid-market|budget|luxury|mass-market|niche|unknown",
    "geography": "local|regional|national|international|global|unknown",
    "competitiveAdvantage": ["string"]
  },
  "keyMetrics": {
    "estimatedSize": "micro|small|medium|large|enterprise|unknown",
    "techSavviness": "low|medium|high|unknown",
    "digitalMaturity": "basic|intermediate|advanced|cutting-edge|unknown"
  },
  "painPoints": ["string"],
  "opportunities": ["string"],
  "seasonality": {
    "hasSeasonality": boolean,
    "peakSeasons": ["string"],
    "lowSeasons": ["string"]
  }
}`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 2000,
        systemPrompt: 'You are an expert business analyst with deep knowledge of industries, business models, and market dynamics. Provide accurate, detailed business classifications based on website content analysis.'
      });

      // Parse the JSON response
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Invalid JSON response from AI');
    } catch (error: any) {
      logger.error('AI classification failed:', error);
      return {}; // Return empty object to fall back to template matching
    }
  }

  private matchIndustryTemplate(content: string): Partial<BusinessClassification> {
    const contentLower = content.toLowerCase();
    const templateScores: Array<{ template: IndustryTemplate; score: number }> = [];
    
    // Score each template based on keyword matches
    for (const template of this.industryTemplates) {
      let score = 0;
      
      for (const keyword of template.keywords) {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        const matches = contentLower.match(regex);
        if (matches) {
          score += matches.length;
        }
      }
      
      templateScores.push({ template, score });
    }
    
    // Sort by score and get the best match
    templateScores.sort((a, b) => b.score - a.score);
    const bestMatch = templateScores[0];
    
    if (bestMatch.score > 0) {
      const template = bestMatch.template;
      return {
        industry: template.name,
        businessType: template.commonBusinessTypes[0],
        targetAudience: template.typicalAudiences,
        products: template.commonProducts,
        services: template.commonServices,
        competitors: template.knownCompetitors,
        seasonality: {
          hasSeasonality: template.seasonalityPatterns.hasSeasonality,
          peakSeasons: template.seasonalityPatterns.patterns,
          lowSeasons: []
        }
      };
    }
    
    return {
      industry: 'General Business',
      businessType: 'Unknown',
      targetAudience: ['General Public'],
      products: [],
      services: [],
      competitors: []
    };
  }

  private combineClassificationResults(
    aiResult: Partial<BusinessClassification>,
    templateResult: Partial<BusinessClassification>,
    websiteContent: WebsiteContent
  ): BusinessClassification {
    // Prefer AI results when available, fall back to template results
    const combined: BusinessClassification = {
      industry: aiResult.industry || templateResult.industry || 'General Business',
      businessType: aiResult.businessType || templateResult.businessType || 'Unknown',
      targetAudience: aiResult.targetAudience || templateResult.targetAudience || ['General Public'],
      products: aiResult.products || templateResult.products || [],
      services: aiResult.services || templateResult.services || [],
      competitors: aiResult.competitors || templateResult.competitors || [],
      confidenceScore: 0, // Will be calculated separately
      businessModel: aiResult.businessModel || {
        type: this.inferBusinessModelType(websiteContent),
        revenue: this.inferRevenueModel(websiteContent),
        stage: this.inferBusinessStage(websiteContent)
      },
      marketPosition: aiResult.marketPosition || {
        segment: this.inferMarketSegment(websiteContent),
        geography: this.inferGeography(websiteContent),
        competitiveAdvantage: []
      },
      keyMetrics: aiResult.keyMetrics || {
        estimatedSize: this.inferBusinessSize(websiteContent),
        techSavviness: this.inferTechSavviness(websiteContent),
        digitalMaturity: this.inferDigitalMaturity(websiteContent)
      },
      painPoints: aiResult.painPoints || [],
      opportunities: aiResult.opportunities || [],
      seasonality: aiResult.seasonality || templateResult.seasonality || {
        hasSeasonality: false,
        peakSeasons: [],
        lowSeasons: []
      }
    };
    
    return combined;
  }

  private calculateConfidenceScore(
    classification: BusinessClassification,
    content: string
  ): number {
    let confidence = 0.5; // Base confidence
    
    // Increase confidence based on data completeness
    if (classification.industry !== 'General Business') confidence += 0.2;
    if (classification.businessType !== 'Unknown') confidence += 0.1;
    if (classification.targetAudience.length > 1) confidence += 0.1;
    if (classification.products.length > 0) confidence += 0.05;
    if (classification.services.length > 0) confidence += 0.05;
    if (classification.competitors.length > 0) confidence += 0.05;
    
    // Increase confidence based on content quality
    if (content.length > 1000) confidence += 0.05;
    if (content.includes('about') || content.includes('services') || content.includes('products')) {
      confidence += 0.1;
    }
    
    return Math.min(1.0, confidence);
  }

  // Helper methods for inferring business characteristics
  private inferBusinessModelType(websiteContent: WebsiteContent): BusinessClassification['businessModel']['type'] {
    const content = websiteContent.content.toLowerCase();
    const title = websiteContent.title.toLowerCase();
    
    if (content.includes('saas') || content.includes('software as a service')) return 'saas';
    if (content.includes('shop') || content.includes('store') || content.includes('buy')) return 'ecommerce';
    if (content.includes('marketplace') || content.includes('platform')) return 'marketplace';
    if (content.includes('business') && content.includes('solution')) return 'B2B';
    if (content.includes('nonprofit') || content.includes('charity')) return 'nonprofit';
    if (content.includes('government') || content.includes('municipal')) return 'government';
    if (content.includes('service')) return 'service';
    
    return 'B2C'; // Default assumption
  }

  private inferRevenueModel(websiteContent: WebsiteContent): BusinessClassification['businessModel']['revenue'] {
    const content = websiteContent.content.toLowerCase();
    
    if (content.includes('subscription') || content.includes('monthly') || content.includes('annual')) return 'subscription';
    if (content.includes('free') && content.includes('premium')) return 'freemium';
    if (content.includes('commission') || content.includes('percentage')) return 'commission';
    if (content.includes('advertising') || content.includes('ads')) return 'advertising';
    if (content.includes('donation') || content.includes('donate')) return 'donation';
    
    return 'one-time'; // Default assumption
  }

  private inferBusinessStage(websiteContent: WebsiteContent): BusinessClassification['businessModel']['stage'] {
    const content = websiteContent.content.toLowerCase();
    
    if (content.includes('startup') || content.includes('new') || content.includes('launching')) return 'startup';
    if (content.includes('enterprise') || content.includes('corporation') || content.includes('fortune')) return 'enterprise';
    if (content.includes('established') || content.includes('since') || content.includes('years')) return 'established';
    if (content.includes('growing') || content.includes('expanding')) return 'growth';
    
    return 'unknown';
  }

  private inferMarketSegment(websiteContent: WebsiteContent): BusinessClassification['marketPosition']['segment'] {
    const content = websiteContent.content.toLowerCase();
    
    if (content.includes('luxury') || content.includes('premium') || content.includes('exclusive')) return 'luxury';
    if (content.includes('affordable') || content.includes('budget') || content.includes('cheap')) return 'budget';
    if (content.includes('enterprise') || content.includes('professional')) return 'premium';
    if (content.includes('niche') || content.includes('specialized')) return 'niche';
    
    return 'mid-market'; // Default assumption
  }

  private inferGeography(websiteContent: WebsiteContent): BusinessClassification['marketPosition']['geography'] {
    const content = websiteContent.content.toLowerCase();
    
    if (content.includes('global') || content.includes('worldwide') || content.includes('international')) return 'global';
    if (content.includes('national') || content.includes('nationwide')) return 'national';
    if (content.includes('regional') || content.includes('state')) return 'regional';
    if (content.includes('local') || content.includes('city') || content.includes('neighborhood')) return 'local';
    
    return 'unknown';
  }

  private inferBusinessSize(websiteContent: WebsiteContent): BusinessClassification['keyMetrics']['estimatedSize'] {
    const content = websiteContent.content.toLowerCase();
    
    if (content.includes('enterprise') || content.includes('corporation') || content.includes('fortune')) return 'enterprise';
    if (content.includes('small business') || content.includes('startup')) return 'small';
    if (content.includes('medium') || content.includes('growing')) return 'medium';
    if (content.includes('micro') || content.includes('freelance')) return 'micro';
    
    return 'unknown';
  }

  private inferTechSavviness(websiteContent: WebsiteContent): BusinessClassification['keyMetrics']['techSavviness'] {
    const content = websiteContent.content.toLowerCase();
    const hasModernTech = content.includes('api') || content.includes('cloud') || content.includes('ai') || content.includes('automation');
    const hasBasicTech = content.includes('website') || content.includes('email') || content.includes('phone');
    
    if (hasModernTech) return 'high';
    if (hasBasicTech) return 'medium';
    
    return 'low';
  }

  private inferDigitalMaturity(websiteContent: WebsiteContent): BusinessClassification['keyMetrics']['digitalMaturity'] {
    const hasAdvancedFeatures = websiteContent.metadata.schema.length > 0 || 
                              websiteContent.metadata.forms.length > 2 ||
                              websiteContent.content.includes('analytics') ||
                              websiteContent.content.includes('automation');
    
    const hasBasicFeatures = websiteContent.metadata.forms.length > 0 ||
                           websiteContent.metadata.buttons.length > 3;
    
    if (hasAdvancedFeatures) return 'advanced';
    if (hasBasicFeatures) return 'intermediate';
    
    return 'basic';
  }

  /**
   * Get industry-specific insights and recommendations
   */
  public getIndustryInsights(classification: BusinessClassification): {
    marketTrends: string[];
    recommendedPlatforms: string[];
    targetingTips: string[];
    contentSuggestions: string[];
    budgetGuidelines: {
      minDaily: number;
      recommended: number;
      competitive: number;
    };
  } {
    const industry = classification.industry.toLowerCase();
    
    // Industry-specific insights
    const insights = {
      'e-commerce/retail': {
        marketTrends: ['Mobile commerce growth', 'Social commerce', 'Personalization', 'Sustainability focus'],
        recommendedPlatforms: ['Facebook', 'Instagram', 'Google Ads', 'Pinterest', 'TikTok'],
        targetingTips: ['Use lookalike audiences', 'Target shopping behaviors', 'Retarget cart abandoners'],
        contentSuggestions: ['Product showcases', 'Customer reviews', 'Behind-the-scenes', 'Seasonal promotions'],
        budgetGuidelines: { minDaily: 20, recommended: 100, competitive: 500 }
      },
      'saas/technology': {
        marketTrends: ['AI integration', 'Remote work tools', 'API-first approach', 'Security focus'],
        recommendedPlatforms: ['LinkedIn', 'Google Ads', 'Twitter', 'YouTube', 'Reddit'],
        targetingTips: ['Target job titles', 'Use company size filters', 'Focus on pain points'],
        contentSuggestions: ['Product demos', 'Case studies', 'Webinars', 'Technical content'],
        budgetGuidelines: { minDaily: 50, recommended: 200, competitive: 1000 }
      },
      'healthcare/medical': {
        marketTrends: ['Telehealth adoption', 'Patient experience focus', 'Preventive care', 'Mental health awareness'],
        recommendedPlatforms: ['Google Ads', 'Facebook', 'YouTube', 'LinkedIn'],
        targetingTips: ['Geographic targeting', 'Age-based targeting', 'Health interest targeting'],
        contentSuggestions: ['Educational content', 'Patient testimonials', 'Health tips', 'Service explanations'],
        budgetGuidelines: { minDaily: 30, recommended: 150, competitive: 800 }
      }
    };
    
    return insights[industry] || {
      marketTrends: ['Digital transformation', 'Customer experience focus', 'Data-driven decisions'],
      recommendedPlatforms: ['Google Ads', 'Facebook', 'LinkedIn'],
      targetingTips: ['Define clear personas', 'Use demographic targeting', 'Test different audiences'],
      contentSuggestions: ['Value propositions', 'Customer stories', 'Educational content'],
      budgetGuidelines: { minDaily: 25, recommended: 100, competitive: 500 }
    };
  }
}

export default BusinessClassifier;