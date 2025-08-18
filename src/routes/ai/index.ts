import { Router } from 'express';
import websiteAnalysisRoutes from './websiteAnalysis';
import adAccountIntegrationRoutes from './adAccountIntegration';
import recommendationsRoutes from './recommendations';
import targetingRoutes from './targeting';
import { authenticate, authorize } from '../../middleware/auth';
import { rateLimit } from 'express-rate-limit';

const router = Router();

// Rate limiting for AI endpoints
const aiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: {
    success: false,
    error: 'Too many AI analysis requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Website analysis routes
router.use('/website-analysis', aiRateLimit, websiteAnalysisRoutes);

// Ad account integration routes
router.use('/ad-accounts', adAccountIntegrationRoutes);

// Smart recommendations routes
router.use('/recommendations', recommendationsRoutes);

// AI targeting routes
router.use('/targeting', targetingRoutes);

// AI Analysis endpoint for dashboard
router.get('/analysis', authenticate as any, aiRateLimit, async (req: any, res: any) => {
  try {
    const { campaign_id, analysis_type = 'general' } = req.query;
    
    // Mock AI analysis data matching frontend AIAnalysis interface
    const analysisData = {
      campaignHealth: {
        score: 87,
        status: 'good' as const,
        factors: {
          performance: 92,
          budget_utilization: 85,
          targeting_efficiency: 88,
          creative_performance: 83
        }
      },
      recommendations: [
        {
          id: '1',
          type: 'optimization' as const,
          title: 'Increase Budget for Top Performing Keywords',
          description: 'Keywords "digital marketing" and "ppc advertising" showing 40% higher ROAS',
          impact: 'high' as const,
          effort: 'low' as const,
          estimatedImprovement: '25% increase in conversions',
          actionable: true
        },
        {
          id: '2',
          type: 'targeting' as const,
          title: 'Expand to Similar Audiences',
          description: 'Lookalike audiences based on top converters show high potential',
          impact: 'medium' as const,
          effort: 'medium' as const,
          estimatedImprovement: '30% increase in reach',
          actionable: true
        },
        {
          id: '3',
          type: 'creative' as const,
          title: 'Refresh Ad Creative',
          description: 'Current creative showing signs of fatigue after 30 days',
          impact: 'medium' as const,
          effort: 'high' as const,
          estimatedImprovement: 'Prevent 15% CTR decline',
          actionable: false
        }
      ],
      insights: [
        {
          id: '1',
          type: 'performance' as const,
          title: 'CTR Performance Improvement',
          description: 'Click-through rate has improved by 15% over the last 7 days, indicating better ad relevance and targeting.',
          data: { change: 15, period: '7d', metric: 'CTR' },
          confidence: 92,
          priority: 'high' as const
        },
        {
          id: '2',
          type: 'trend' as const,
          title: 'Cost Efficiency Gains',
          description: 'Cost per click has decreased by 8% while maintaining conversion quality.',
          data: { change: -8, period: '7d', metric: 'CPC' },
          confidence: 88,
          priority: 'medium' as const
        },
        {
          id: '3',
          type: 'opportunity' as const,
          title: 'ROAS Optimization Potential',
          description: 'Return on ad spend shows 12% improvement with room for further optimization.',
          data: { change: 12, period: '7d', metric: 'ROAS' },
          confidence: 85,
          priority: 'medium' as const
        }
      ],
      quickActions: [
        {
          id: '1',
          title: 'Optimize Budget Allocation',
          description: 'Reallocate budget to top-performing keywords',
          action: 'optimize_budget',
          icon: 'AttachMoney',
          category: 'optimization' as const
        },
        {
          id: '2',
          title: 'Generate Performance Report',
          description: 'Create detailed campaign performance analysis',
          action: 'generate_report',
          icon: 'Assessment',
          category: 'reporting' as const
        },
        {
          id: '3',
          title: 'Analyze Audience Segments',
          description: 'Deep dive into audience performance data',
          action: 'analyze_audience',
          icon: 'Psychology',
          category: 'analysis' as const
        }
      ]
    };

    res.json({
      success: true,
      data: analysisData,
      filters: { campaign_id, analysis_type },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error fetching AI analysis:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch AI analysis data'
    });
  }
});

// Health check for AI services
router.get('/health', async (req, res) => {
  try {
    // Basic health check - could be expanded to check AI service availability
    res.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        websiteAnalysis: 'available',
        adAccountIntegration: 'available',
        smartRecommendations: 'available',
        multiProviderAI: 'available',
        competitorResearch: 'available',
        audienceSegmentation: 'available'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed'
    });
  }
});

// AI Chat endpoint
router.post('/chat', authenticate, authorize('agency', 'admin', 'superadmin'), async (req, res) => {
  try {
    const { message, campaign_id } = req.body;
    
    // Mock AI chat response
    const aiResponse = {
      id: Date.now().toString(),
      type: 'assistant' as const,
      content: `I understand you're asking about "${message}". Based on your campaign data, here are some insights: Your current performance shows strong engagement with room for optimization in targeting efficiency. Would you like me to analyze specific metrics or provide recommendations for improvement?`,
      timestamp: new Date(),
      suggestions: [
        {
          id: '1',
          title: 'Analyze Performance Trends',
          description: 'Deep dive into recent performance patterns',
          impact: 'medium' as const,
          effort: 'low' as const,
          category: 'analysis' as const
        },
        {
          id: '2', 
          title: 'Optimize Targeting',
          description: 'Refine audience targeting based on current data',
          impact: 'high' as const,
          effort: 'medium' as const,
          category: 'optimization' as const
        }
      ]
    };

    res.json({
      success: true,
      data: aiResponse,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to process AI chat request',
        code: 'AI_CHAT_ERROR'
      }
    });
  }
});

// Campaign Suggestions API for Campaign Wizard
router.post('/campaign-suggestions', authenticate as any, aiRateLimit, async (req: any, res: any) => {
  try {
    const { step, currentData, platform, objective } = req.body;
    
    console.log(`🤖 Generating AI suggestions for step ${step}:`, { platform, objective, currentData });
    
    // Generate step-specific AI suggestions based on social media campaign best practices
    let suggestions: any = {};
    
    switch (step) {
      case 1: // Basic Information
        suggestions = {
          name: generateCampaignName(platform, objective, currentData),
          description: generateCampaignDescription(platform, objective, currentData)
        };
        break;
        
      case 2: // Platform Selection (already selected, provide optimization tips)
        suggestions = {
          platformTips: getPlatformOptimizationTips(platform),
          recommendedFeatures: getRecommendedPlatformFeatures(platform, objective)
        };
        break;
        
      case 3: // Campaign Objective (already selected, provide strategy)
        suggestions = {
          strategy: getObjectiveStrategy(objective, platform),
          keyMetrics: getKeyMetricsForObjective(objective),
          bestPractices: getObjectiveBestPractices(objective, platform)
        };
        break;
        
      case 4: // Budget & Schedule
        suggestions = {
          budget: generateBudgetRecommendations(platform, objective, currentData),
          dailyBudget: generateDailyBudgetRecommendations(platform, objective, currentData),
          schedule: generateScheduleRecommendations(platform, objective, currentData),
          startDate: new Date().toISOString().split('T')[0], // Today
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 30 days from now
        };
        break;
        
      case 5: // Audience Targeting
        suggestions = {
          targeting: generateAudienceTargeting(platform, objective, currentData),
          audienceInsights: getAudienceInsights(platform, objective),
          targetingTips: getTargetingTips(platform, objective)
        };
        break;
        
      default:
        suggestions = {
          message: 'AI suggestions not available for this step'
        };
    }
    
    // Add platform-specific and objective-specific enhancements
    if (platform && objective) {
      suggestions.platformSpecific = getPlatformSpecificSuggestions(platform, objective, step);
      suggestions.objectiveSpecific = getObjectiveSpecificSuggestions(objective, platform, step);
    }
    
    res.status(200).json({
      success: true,
      data: {
        step,
        suggestions,
        generatedAt: new Date().toISOString(),
        platform,
        objective
      }
    });
    
  } catch (error) {
    console.error('Error generating campaign suggestions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI campaign suggestions',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Helper functions for AI campaign suggestions
function generateCampaignName(platform: string, objective: string, currentData: any): string {
  const platformNames = {
    'facebook': 'FB',
    'instagram': 'IG', 
    'google': 'Google',
    'linkedin': 'LinkedIn',
    'twitter': 'Twitter',
    'tiktok': 'TikTok',
    'youtube': 'YouTube'
  };
  
  const objectiveNames = {
    'brand_awareness': 'Brand Boost',
    'reach': 'Reach Max',
    'traffic': 'Traffic Drive',
    'engagement': 'Engage Pro',
    'app_installs': 'App Growth',
    'video_views': 'Video Viral',
    'lead_generation': 'Lead Gen',
    'messages': 'Message Connect',
    'conversions': 'Convert Pro',
    'catalog_sales': 'Sales Boost',
    'store_traffic': 'Store Drive'
  };
  
  const platformName = platformNames[platform as keyof typeof platformNames] || platform;
  const objectiveName = objectiveNames[objective as keyof typeof objectiveNames] || objective;
  const month = new Date().toLocaleString('default', { month: 'short' });
  
  return `${platformName} ${objectiveName} - ${month} ${new Date().getFullYear()}`;
}

function generateCampaignDescription(platform: string, objective: string, currentData: any): string {
  const descriptions = {
    'brand_awareness': `Strategic brand awareness campaign designed to increase visibility and recognition across ${platform}. Targeting high-quality audiences to build brand equity and market presence.`,
    'reach': `Maximum reach campaign optimized to expose your brand to the largest relevant audience on ${platform}. Perfect for launching new products or expanding market presence.`,
    'traffic': `Traffic-driving campaign focused on bringing qualified visitors to your website through ${platform}. Optimized for click-through rates and user engagement.`,
    'engagement': `Engagement-focused campaign designed to build community and foster meaningful interactions on ${platform}. Ideal for building brand loyalty and social proof.`,
    'conversions': `Conversion-optimized campaign targeting users most likely to complete desired actions. Leverages ${platform}'s advanced targeting to maximize ROI and drive business results.`,
    'lead_generation': `Lead generation campaign designed to capture high-quality prospects through ${platform}. Optimized for cost-effective lead acquisition and nurturing.`
  };
  
  return descriptions[objective as keyof typeof descriptions] || 
    `Professional ${objective} campaign on ${platform} designed to achieve your marketing objectives with data-driven targeting and optimization.`;
}

function getPlatformOptimizationTips(platform: string): string[] {
  const tips = {
    'facebook': [
      'Use Facebook Pixel for better conversion tracking',
      'Leverage lookalike audiences based on your best customers',
      'Test both feed and stories placements for optimal reach'
    ],
    'instagram': [
      'Focus on high-quality visual content and storytelling',
      'Use Instagram Shopping features for e-commerce',
      'Leverage Instagram Reels for maximum organic reach'
    ],
    'google': [
      'Implement conversion tracking for all key actions',
      'Use responsive search ads for better performance',
      'Leverage audience insights for refined targeting'
    ],
    'linkedin': [
      'Target by job title and company size for B2B campaigns',
      'Use LinkedIn Lead Gen Forms for higher conversion rates',
      'Focus on professional, value-driven content'
    ]
  };
  
  return tips[platform as keyof typeof tips] || ['Optimize for your platform\'s unique features and audience behavior'];
}

function generateBudgetRecommendations(platform: string, objective: string, currentData: any): number {
  const baseBudgets = {
    'facebook': { min: 500, recommended: 1500 },
    'instagram': { min: 400, recommended: 1200 },
    'google': { min: 800, recommended: 2000 },
    'linkedin': { min: 1000, recommended: 2500 },
    'twitter': { min: 300, recommended: 1000 },
    'tiktok': { min: 500, recommended: 1500 },
    'youtube': { min: 600, recommended: 1800 }
  };
  
  const platformBudget = baseBudgets[platform as keyof typeof baseBudgets] || { min: 500, recommended: 1500 };
  
  // Adjust based on objective
  const objectiveMultipliers = {
    'brand_awareness': 1.2,
    'reach': 1.0,
    'traffic': 0.8,
    'engagement': 0.9,
    'conversions': 1.5,
    'lead_generation': 1.3
  };
  
  const multiplier = objectiveMultipliers[objective as keyof typeof objectiveMultipliers] || 1.0;
  
  return Math.round(platformBudget.recommended * multiplier);
}

function generateDailyBudgetRecommendations(platform: string, objective: string, currentData: any): number {
  const totalBudget = generateBudgetRecommendations(platform, objective, currentData);
  return Math.round(totalBudget / 30); // 30-day campaign default
}

function generateAudienceTargeting(platform: string, objective: string, currentData: any): any {
  return {
    ageRange: [25, 54], // Most active social media demographic
    gender: 'all',
    locations: [
      { name: 'United States', type: 'country' },
      { name: 'Canada', type: 'country' },
      { name: 'United Kingdom', type: 'country' }
    ],
    interests: getObjectiveInterests(objective),
    behaviors: getObjectiveBehaviors(objective),
    languages: ['English'],
    deviceTypes: 'all',
    excludeMobile: false,
    estimatedAudienceSize: generateEstimatedAudienceSize(platform, objective),
    audienceSize: generateEstimatedAudienceSize(platform, objective) // Alternative field name
  };
}

function getObjectiveInterests(objective: string): any[] {
  const interestMap = {
    'brand_awareness': [
      { name: 'Digital Marketing', category: 'Business' },
      { name: 'Online Shopping', category: 'Shopping' },
      { name: 'Technology', category: 'Technology' }
    ],
    'conversions': [
      { name: 'Online Shopping', category: 'Shopping' },
      { name: 'E-commerce', category: 'Business' },
      { name: 'Consumer Behavior', category: 'Business' }
    ],
    'traffic': [
      { name: 'Web Development', category: 'Technology' },
      { name: 'Digital Marketing', category: 'Business' },
      { name: 'Content Marketing', category: 'Business' }
    ]
  };
  
  return interestMap[objective as keyof typeof interestMap] || interestMap['brand_awareness'];
}

function getObjectiveBehaviors(objective: string): any[] {
  return [
    { name: 'Frequent Online Shoppers', category: 'Shopping' },
    { name: 'Technology Early Adopters', category: 'Technology' },
    { name: 'Small Business Owners', category: 'Business' }
  ];
}

function getPlatformSpecificSuggestions(platform: string, objective: string, step: number): any {
  return {
    message: `Optimized for ${platform} best practices`,
    features: [`${platform} advanced targeting`, `${platform} conversion optimization`]
  };
}

function getObjectiveSpecificSuggestions(objective: string, platform: string, step: number): any {
  return {
    message: `Tailored for ${objective} success`,
    strategy: `Focus on ${objective} optimization techniques`
  };
}

function getRecommendedPlatformFeatures(platform: string, objective: string): string[] {
  return [`${platform} Pixel`, `Advanced Targeting`, `Conversion Tracking`];
}

function getObjectiveStrategy(objective: string, platform: string): string {
  return `Implement ${objective}-focused strategy on ${platform} with data-driven optimization`;
}

function getKeyMetricsForObjective(objective: string): string[] {
  const metrics = {
    'brand_awareness': ['Reach', 'Impressions', 'Brand Recall'],
    'conversions': ['Conversion Rate', 'CPA', 'ROAS'],
    'traffic': ['CTR', 'CPC', 'Website Sessions'],
    'engagement': ['Engagement Rate', 'Comments', 'Shares']
  };
  
  return metrics[objective as keyof typeof metrics] || ['Impressions', 'Clicks', 'Conversions'];
}

function getObjectiveBestPractices(objective: string, platform: string): string[] {
  return [
    `Optimize for ${objective} on ${platform}`,
    'Use A/B testing for continuous improvement',
    'Monitor performance metrics daily'
  ];
}

function generateScheduleRecommendations(platform: string, objective: string, currentData: any): any {
  return {
    duration: '30 days',
    recommendation: 'Start immediately for optimal market timing',
    bestDays: ['Tuesday', 'Wednesday', 'Thursday'],
    bestTimes: ['9:00 AM', '1:00 PM', '7:00 PM']
  };
}

function getAudienceInsights(platform: string, objective: string): any {
  return {
    recommendedSize: '1M - 5M people',
    competitionLevel: 'Medium',
    estimatedReach: '500K - 1.5M people'
  };
}

function getTargetingTips(platform: string, objective: string): string[] {
  return [
    'Start broad and narrow based on performance data',
    'Use lookalike audiences for better targeting',
    'Exclude converted users to avoid overlap'
  ];
}

function generateEstimatedAudienceSize(platform: string, objective: string): number {
  // Generate realistic audience sizes based on platform and objective
  const baseSizes = {
    'facebook': { min: 50000, max: 5000000 },
    'instagram': { min: 30000, max: 3000000 },
    'google': { min: 100000, max: 10000000 },
    'linkedin': { min: 10000, max: 1000000 },
    'twitter': { min: 25000, max: 2500000 },
    'tiktok': { min: 40000, max: 4000000 },
    'youtube': { min: 60000, max: 6000000 }
  };
  
  const platformSize = baseSizes[platform as keyof typeof baseSizes] || baseSizes['facebook'];
  
  // Adjust based on objective (more specific objectives = smaller audiences)
  const objectiveMultipliers = {
    'brand_awareness': 1.0, // Broad targeting
    'reach': 1.2, // Very broad
    'traffic': 0.8, // Moderately targeted
    'engagement': 0.7, // More targeted
    'conversions': 0.5, // Highly targeted
    'lead_generation': 0.6, // Targeted
    'app_installs': 0.4, // Very targeted
    'video_views': 0.9, // Broad but content-specific
    'messages': 0.3, // Highly specific
    'catalog_sales': 0.5, // E-commerce targeted
    'store_traffic': 0.4 // Location-based, smaller
  };
  
  const multiplier = objectiveMultipliers[objective as keyof typeof objectiveMultipliers] || 0.7;
  
  // Calculate estimated size within realistic range
  const minSize = Math.max(1000, Math.round(platformSize.min * multiplier)); // Ensure minimum 1,000
  const maxSize = Math.round(platformSize.max * multiplier);
  
  // Return a number within the range, weighted toward the middle-lower end for realism
  const estimatedSize = Math.round(minSize + (maxSize - minSize) * 0.3);
  
  return Math.max(estimatedSize, 1000); // Ensure it's always at least 1,000
}

export default router;