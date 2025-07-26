import { logger } from '../../../utils/logger';
import { AIServiceManager } from '../core/AIServiceManager';
import { websiteAnalysisService, WebsiteAnalysisResult } from '../analysis/WebsiteAnalysisService';

export interface AdAccountConnection {
  id: string;
  userId: string;
  platform: 'google' | 'facebook' | 'microsoft' | 'linkedin';
  accountId: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiry: Date;
  permissions: string[];
  status: 'active' | 'expired' | 'revoked' | 'error';
  lastSync: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdAccountData {
  accountId: string;
  platform: string;
  campaigns: CampaignData[];
  audiences: AudienceData[];
  keywords: KeywordData[];
  performance: PerformanceData;
  budget: BudgetData;
}

export interface CampaignData {
  id: string;
  name: string;
  status: string;
  objective: string;
  budget: number;
  startDate: Date;
  endDate?: Date;
  targeting: TargetingData;
  performance: {
    impressions: number;
    clicks: number;
    conversions: number;
    cost: number;
    ctr: number;
    cpc: number;
    cpa: number;
  };
}

export interface AudienceData {
  id: string;
  name: string;
  size: number;
  demographics: {
    ageRanges: string[];
    genders: string[];
    locations: string[];
  };
  interests: string[];
  behaviors: string[];
}

export interface KeywordData {
  keyword: string;
  matchType: string;
  searchVolume: number;
  competition: string;
  cpc: number;
  relevanceScore: number;
}

export interface PerformanceData {
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalCost: number;
  averageCtr: number;
  averageCpc: number;
  averageCpa: number;
  dateRange: {
    start: Date;
    end: Date;
  };
}

export interface BudgetData {
  totalBudget: number;
  spentBudget: number;
  remainingBudget: number;
  dailyBudget: number;
  monthlyBudget: number;
}

export interface TargetingData {
  locations: string[];
  demographics: {
    ageMin: number;
    ageMax: number;
    genders: string[];
  };
  interests: string[];
  behaviors: string[];
  keywords: string[];
  devices: string[];
  placements: string[];
}

export interface AIInsights {
  performanceAnalysis: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  recommendations: {
    budget: {
      suggested: number;
      reasoning: string;
      allocation: Record<string, number>;
    };
    targeting: {
      audiences: string[];
      keywords: string[];
      locations: string[];
      reasoning: string;
    };
    creative: {
      adCopyThemes: string[];
      visualStyles: string[];
      ctaRecommendations: string[];
      reasoning: string;
    };
  };
  predictions: {
    expectedCtr: number;
    expectedCpc: number;
    expectedConversions: number;
    confidence: number;
  };
  competitiveIntelligence: {
    competitorStrategies: string[];
    marketGaps: string[];
    benchmarks: Record<string, number>;
  };
}

export class AdAccountIntegrationService {
  private aiManager: AIServiceManager;
  private connections: Map<string, AdAccountConnection> = new Map();

  constructor() {
    this.aiManager = AIServiceManager.getInstance();
  }

  async connectAdAccount(
    userId: string,
    platform: 'google' | 'facebook' | 'microsoft' | 'linkedin',
    credentials: {
      accessToken: string;
      refreshToken?: string;
      accountId: string;
      accountName: string;
    }
  ): Promise<AdAccountConnection> {
    try {
      logger.info('Connecting ad account', { userId, platform, accountId: credentials.accountId });

      // Validate credentials and get account info
      const accountInfo = await this.validateAndGetAccountInfo(platform, credentials);
      
      const connection: AdAccountConnection = {
        id: `${platform}_${credentials.accountId}_${Date.now()}`,
        userId,
        platform,
        accountId: credentials.accountId,
        accountName: credentials.accountName,
        accessToken: credentials.accessToken,
        refreshToken: credentials.refreshToken,
        tokenExpiry: new Date(Date.now() + 3600000), // 1 hour from now
        permissions: accountInfo.permissions,
        status: 'active',
        lastSync: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Store connection (in production, this would be saved to database)
      this.connections.set(connection.id, connection);

      // Perform initial data sync
      await this.syncAdAccountData(connection.id);

      logger.info('Ad account connected successfully', {
        connectionId: connection.id,
        userId,
        platform
      });

      return connection;
    } catch (error: any) {
      logger.error('Failed to connect ad account', {
        userId,
        platform,
        error: error.message
      });
      throw new Error(`Ad account connection failed: ${error.message}`);
    }
  }

  async syncAdAccountData(connectionId: string): Promise<AdAccountData> {
    try {
      const connection = this.connections.get(connectionId);
      if (!connection) {
        throw new Error('Connection not found');
      }

      logger.info('Syncing ad account data', {
        connectionId,
        platform: connection.platform
      });

      // Fetch data from the ad platform
      const adAccountData = await this.fetchAdAccountData(connection);
      
      // Update last sync time
      connection.lastSync = new Date();
      connection.updatedAt = new Date();
      this.connections.set(connectionId, connection);

      logger.info('Ad account data synced successfully', {
        connectionId,
        campaignsCount: adAccountData.campaigns.length,
        audiencesCount: adAccountData.audiences.length
      });

      return adAccountData;
    } catch (error: any) {
      logger.error('Failed to sync ad account data', {
        connectionId,
        error: error.message
      });
      throw new Error(`Data sync failed: ${error.message}`);
    }
  }

  async generateAIInsights(
    connectionId: string,
    websiteUrl?: string,
    userId?: string
  ): Promise<AIInsights> {
    try {
      logger.info('Generating AI insights', { connectionId, websiteUrl, userId });

      // Get ad account data
      const adAccountData = await this.syncAdAccountData(connectionId);
      
      // Get website analysis if URL provided
      let websiteAnalysis: WebsiteAnalysisResult | null = null;
      if (websiteUrl) {
        websiteAnalysis = await websiteAnalysisService.analyzeWebsite(websiteUrl, userId);
      }

      // Generate AI insights
      const insightsPrompt = this.buildInsightsPrompt(adAccountData, websiteAnalysis);
      
      const aiResponse = await this.aiManager.generateResponse({
        prompt: insightsPrompt,
        userId,
        operationType: 'ad_account_insights',
        complexity: 'high',
        maxTokens: 4000
      });

      // Parse and structure the insights
      const insights = this.parseInsightsResponse(aiResponse.content);
      
      logger.info('AI insights generated successfully', {
        connectionId,
        confidence: insights.predictions.confidence
      });

      return insights;
    } catch (error: any) {
      logger.error('Failed to generate AI insights', {
        connectionId,
        error: error.message
      });
      throw new Error(`AI insights generation failed: ${error.message}`);
    }
  }

  private async validateAndGetAccountInfo(
    platform: string,
    credentials: any
  ): Promise<{ permissions: string[] }> {
    // In a real implementation, this would make API calls to validate credentials
    // For now, we'll simulate validation
    
    switch (platform) {
      case 'google':
        return {
          permissions: ['read_campaigns', 'write_campaigns', 'read_audiences', 'read_keywords']
        };
      case 'facebook':
        return {
          permissions: ['ads_read', 'ads_management', 'pages_read_engagement']
        };
      case 'microsoft':
        return {
          permissions: ['campaign_read', 'campaign_write', 'keyword_read']
        };
      case 'linkedin':
        return {
          permissions: ['r_ads', 'rw_ads', 'r_ads_reporting']
        };
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
  }

  private async fetchAdAccountData(connection: AdAccountConnection): Promise<AdAccountData> {
    // In a real implementation, this would fetch data from the actual ad platform APIs
    // For now, we'll return mock data
    
    return {
      accountId: connection.accountId,
      platform: connection.platform,
      campaigns: [
        {
          id: 'camp_1',
          name: 'Brand Awareness Campaign',
          status: 'active',
          objective: 'brand_awareness',
          budget: 1000,
          startDate: new Date('2024-01-01'),
          targeting: {
            locations: ['United States'],
            demographics: { ageMin: 25, ageMax: 54, genders: ['all'] },
            interests: ['technology', 'business'],
            behaviors: ['online_shoppers'],
            keywords: ['business software', 'productivity tools'],
            devices: ['desktop', 'mobile'],
            placements: ['feed', 'stories']
          },
          performance: {
            impressions: 50000,
            clicks: 1500,
            conversions: 75,
            cost: 800,
            ctr: 3.0,
            cpc: 0.53,
            cpa: 10.67
          }
        }
      ],
      audiences: [
        {
          id: 'aud_1',
          name: 'Business Professionals',
          size: 2500000,
          demographics: {
            ageRanges: ['25-34', '35-44', '45-54'],
            genders: ['male', 'female'],
            locations: ['United States', 'Canada']
          },
          interests: ['business', 'technology', 'entrepreneurship'],
          behaviors: ['business_decision_makers', 'frequent_travelers']
        }
      ],
      keywords: [
        {
          keyword: 'business software',
          matchType: 'broad',
          searchVolume: 12000,
          competition: 'medium',
          cpc: 2.50,
          relevanceScore: 8.5
        }
      ],
      performance: {
        totalImpressions: 50000,
        totalClicks: 1500,
        totalConversions: 75,
        totalCost: 800,
        averageCtr: 3.0,
        averageCpc: 0.53,
        averageCpa: 10.67,
        dateRange: {
          start: new Date('2024-01-01'),
          end: new Date()
        }
      },
      budget: {
        totalBudget: 5000,
        spentBudget: 800,
        remainingBudget: 4200,
        dailyBudget: 50,
        monthlyBudget: 1500
      }
    };
  }

  private buildInsightsPrompt(
    adAccountData: AdAccountData,
    websiteAnalysis: WebsiteAnalysisResult | null
  ): string {
    let prompt = `
Analyze the following ad account data and provide comprehensive AI insights:

Ad Account Platform: ${adAccountData.platform}
Account ID: ${adAccountData.accountId}

Campaign Performance:
${JSON.stringify(adAccountData.performance, null, 2)}

Campaigns:
${JSON.stringify(adAccountData.campaigns, null, 2)}

Audiences:
${JSON.stringify(adAccountData.audiences, null, 2)}

Keywords:
${JSON.stringify(adAccountData.keywords, null, 2)}

Budget Information:
${JSON.stringify(adAccountData.budget, null, 2)}`;

    if (websiteAnalysis) {
      prompt += `

Website Analysis:
Business Type: ${websiteAnalysis.businessType}
Industry: ${websiteAnalysis.industry}
Target Audience: ${JSON.stringify(websiteAnalysis.targetAudience, null, 2)}
Brand Voice: ${JSON.stringify(websiteAnalysis.brandVoice, null, 2)}
Marketing Opportunities: ${JSON.stringify(websiteAnalysis.marketingOpportunities, null, 2)}`;
    }

    prompt += `

Provide a comprehensive analysis in the following JSON format:
{
  "performanceAnalysis": {
    "strengths": ["array of current strengths"],
    "weaknesses": ["array of areas for improvement"],
    "opportunities": ["array of growth opportunities"],
    "threats": ["array of potential threats"]
  },
  "recommendations": {
    "budget": {
      "suggested": number,
      "reasoning": "string explanation",
      "allocation": {"channel1": percentage, "channel2": percentage}
    },
    "targeting": {
      "audiences": ["recommended audience segments"],
      "keywords": ["recommended keywords"],
      "locations": ["recommended locations"],
      "reasoning": "string explanation"
    },
    "creative": {
      "adCopyThemes": ["recommended themes"],
      "visualStyles": ["recommended visual approaches"],
      "ctaRecommendations": ["recommended call-to-actions"],
      "reasoning": "string explanation"
    }
  },
  "predictions": {
    "expectedCtr": number,
    "expectedCpc": number,
    "expectedConversions": number,
    "confidence": number (0-1)
  },
  "competitiveIntelligence": {
    "competitorStrategies": ["observed competitor strategies"],
    "marketGaps": ["identified market opportunities"],
    "benchmarks": {"metric1": value, "metric2": value}
  }
}

Base your analysis on current digital marketing best practices and provide actionable insights.`;

    return prompt;
  }

  private parseInsightsResponse(response: string): AIInsights {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in AI response');
      }

      const parsedData = JSON.parse(jsonMatch[0]);
      
      return {
        performanceAnalysis: {
          strengths: parsedData.performanceAnalysis?.strengths || [],
          weaknesses: parsedData.performanceAnalysis?.weaknesses || [],
          opportunities: parsedData.performanceAnalysis?.opportunities || [],
          threats: parsedData.performanceAnalysis?.threats || []
        },
        recommendations: {
          budget: {
            suggested: parsedData.recommendations?.budget?.suggested || 1000,
            reasoning: parsedData.recommendations?.budget?.reasoning || 'Based on current performance',
            allocation: parsedData.recommendations?.budget?.allocation || { search: 50, social: 30, display: 20 }
          },
          targeting: {
            audiences: parsedData.recommendations?.targeting?.audiences || [],
            keywords: parsedData.recommendations?.targeting?.keywords || [],
            locations: parsedData.recommendations?.targeting?.locations || [],
            reasoning: parsedData.recommendations?.targeting?.reasoning || 'Based on performance data'
          },
          creative: {
            adCopyThemes: parsedData.recommendations?.creative?.adCopyThemes || [],
            visualStyles: parsedData.recommendations?.creative?.visualStyles || [],
            ctaRecommendations: parsedData.recommendations?.creative?.ctaRecommendations || [],
            reasoning: parsedData.recommendations?.creative?.reasoning || 'Based on audience analysis'
          }
        },
        predictions: {
          expectedCtr: parsedData.predictions?.expectedCtr || 2.5,
          expectedCpc: parsedData.predictions?.expectedCpc || 1.0,
          expectedConversions: parsedData.predictions?.expectedConversions || 50,
          confidence: parsedData.predictions?.confidence || 0.7
        },
        competitiveIntelligence: {
          competitorStrategies: parsedData.competitiveIntelligence?.competitorStrategies || [],
          marketGaps: parsedData.competitiveIntelligence?.marketGaps || [],
          benchmarks: parsedData.competitiveIntelligence?.benchmarks || {}
        }
      };
    } catch (error: any) {
      logger.error('Failed to parse insights response', {
        error: error.message,
        response: response.substring(0, 500)
      });
      
      return this.getFallbackInsights();
    }
  }

  private getFallbackInsights(): AIInsights {
    return {
      performanceAnalysis: {
        strengths: ['Active campaigns running'],
        weaknesses: ['Limited data available'],
        opportunities: ['Expand targeting'],
        threats: ['Increased competition']
      },
      recommendations: {
        budget: {
          suggested: 1500,
          reasoning: 'Based on industry standards',
          allocation: { search: 40, social: 35, display: 25 }
        },
        targeting: {
          audiences: ['Lookalike audiences'],
          keywords: ['Long-tail keywords'],
          locations: ['High-performing regions'],
          reasoning: 'Standard optimization approach'
        },
        creative: {
          adCopyThemes: ['Value proposition', 'Social proof'],
          visualStyles: ['Clean and professional'],
          ctaRecommendations: ['Learn More', 'Get Started'],
          reasoning: 'Best practice recommendations'
        }
      },
      predictions: {
        expectedCtr: 2.5,
        expectedCpc: 1.0,
        expectedConversions: 50,
        confidence: 0.5
      },
      competitiveIntelligence: {
        competitorStrategies: ['Standard industry practices'],
        marketGaps: ['Niche targeting opportunities'],
        benchmarks: { ctr: 2.5, cpc: 1.0, cpa: 20 }
      }
    };
  }

  async getConnections(userId: string): Promise<AdAccountConnection[]> {
    const userConnections = Array.from(this.connections.values())
      .filter(conn => conn.userId === userId);
    
    logger.info('Retrieved user connections', {
      userId,
      connectionsCount: userConnections.length
    });
    
    return userConnections;
  }

  async disconnectAdAccount(connectionId: string): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      throw new Error('Connection not found');
    }

    connection.status = 'revoked';
    connection.updatedAt = new Date();
    
    logger.info('Ad account disconnected', {
      connectionId,
      platform: connection.platform
    });
  }

  async refreshConnection(connectionId: string): Promise<AdAccountConnection> {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      throw new Error('Connection not found');
    }

    // In a real implementation, this would refresh the access token
    connection.tokenExpiry = new Date(Date.now() + 3600000);
    connection.status = 'active';
    connection.updatedAt = new Date();
    
    this.connections.set(connectionId, connection);
    
    logger.info('Connection refreshed', {
      connectionId,
      platform: connection.platform
    });
    
    return connection;
  }
}

// Export singleton instance
export const adAccountIntegrationService = new AdAccountIntegrationService();