import { z } from 'zod';
import type { WizardStep } from './types';

// Business Analysis Schema
const businessAnalysisSchema = z.object({
  websiteUrl: z.string().url('Please enter a valid website URL'),
  businessName: z.string().optional(),
  industry: z.string().optional(),
  targetAudience: z.string().optional(),
  businessGoals: z.string().optional(),
  currentMarketing: z.string().optional(),
  competitorUrls: z.array(z.string().url()).optional(),
  brandVoice: z.enum(['professional', 'casual', 'friendly', 'authoritative', 'playful']).optional(),
  businessType: z.enum(['b2b', 'b2c', 'both']).optional(),
  businessSize: z.enum(['startup', 'small', 'medium', 'large', 'enterprise']).optional(),
});

// AI Recommendations Schema
const aiRecommendationsSchema = z.object({
  campaignName: z.string().min(1, 'Campaign name is required'),
  objective: z.string().min(1, 'Campaign objective is required'),
  platforms: z.array(z.string()).min(1, 'At least one platform must be selected'),
  budget: z.number().min(100, 'Minimum budget is $100'),
  duration: z.number().min(1, 'Campaign duration must be at least 1 day'),
  targeting: z.object({
    demographics: z.object({
      ageRange: z.string(),
      gender: z.string(),
      location: z.array(z.string()),
      interests: z.array(z.string()),
      behaviors: z.array(z.string()),
    }),
    advanced: z.object({
      customAudiences: z.array(z.string()).optional(),
      lookalikeSources: z.array(z.string()).optional(),
      exclusions: z.array(z.string()).optional(),
    }).optional(),
  }),
  creative: z.object({
    headlines: z.array(z.string()),
    descriptions: z.array(z.string()),
    callsToAction: z.array(z.string()),
    imageRecommendations: z.array(z.string()),
    videoRecommendations: z.array(z.string()).optional(),
  }),
  performance: z.object({
    estimatedReach: z.number(),
    estimatedClicks: z.number(),
    estimatedCtr: z.number(),
    estimatedCpc: z.number(),
    estimatedConversions: z.number(),
    estimatedRoas: z.number(),
    confidenceScore: z.number(),
  }),
  alternatives: z.array(z.object({
    name: z.string(),
    focus: z.string(),
    budget: z.number(),
    platforms: z.array(z.string()),
    expectedRoas: z.number(),
    riskLevel: z.enum(['low', 'medium', 'high']),
    description: z.string(),
  })),
  optimizationPlan: z.object({
    kpis: z.array(z.string()),
    milestones: z.array(z.object({
      day: z.number(),
      action: z.string(),
      expectedImprovement: z.string(),
    })),
    abTestSuggestions: z.array(z.string()),
  }),
});

// Decision Schema
const decisionSchema = z.object({
  choice: z.enum(['apply-all', 'customize', 'generate-alternative']),
  customizations: z.object({
    campaignName: z.string().optional(),
    budget: z.number().optional(),
    platforms: z.array(z.string()).optional(),
    description: z.string().optional(),
    targeting: z.any().optional(),
    creative: z.any().optional(),
  }).optional(),
  alternativeStrategy: z.object({
    focus: z.enum(['conservative', 'aggressive', 'awareness', 'conversion']),
    reasoning: z.string().optional(),
    budgetAdjustment: z.number().optional(),
    platformChanges: z.array(z.string()).optional(),
  }).optional(),
});

// Review Schema
const reviewSchema = z.object({
  finalCampaign: z.object({
    name: z.string().min(1, 'Campaign name is required'),
    objective: z.string().min(1, 'Campaign objective is required'),
    platforms: z.array(z.string()).min(1, 'At least one platform must be selected'),
    budget: z.number().min(100, 'Minimum budget is $100'),
    duration: z.number().min(1, 'Campaign duration must be at least 1 day'),
    targeting: z.any(),
    creative: z.any(),
    performance: z.any(),
    schedule: z.object({
      startDate: z.string(),
      endDate: z.string(),
      timezone: z.string(),
    }),
    bidding: z.object({
      strategy: z.string(),
      maxCpc: z.number().optional(),
      targetCpa: z.number().optional(),
      targetRoas: z.number().optional(),
    }),
  }),
});

// Main Form Schema
export const smartCampaignFormSchema = z.object({
  businessAnalysis: businessAnalysisSchema,
  aiRecommendations: aiRecommendationsSchema.optional(),
  decision: decisionSchema.optional(),
  review: reviewSchema.optional(),
});

export type SmartCampaignFormData = z.infer<typeof smartCampaignFormSchema>;

// Step Validation Functions
export const validateBusinessAnalysisStep = (data: Partial<SmartCampaignFormData>): boolean => {
  try {
    businessAnalysisSchema.parse(data.businessAnalysis);
    return true;
  } catch {
    return false;
  }
};

export const validateAIRecommendationsStep = (data: Partial<SmartCampaignFormData>): boolean => {
  try {
    if (!data.aiRecommendations) return false;
    aiRecommendationsSchema.parse(data.aiRecommendations);
    return true;
  } catch {
    return false;
  }
};

export const validateDecisionStep = (data: Partial<SmartCampaignFormData>): boolean => {
  try {
    if (!data.decision) return false;
    decisionSchema.parse(data.decision);
    
    // Additional validation based on choice
    if (data.decision.choice === 'customize' && !data.decision.customizations) {
      return false;
    }
    if (data.decision.choice === 'generate-alternative' && !data.decision.alternativeStrategy) {
      return false;
    }
    
    return true;
  } catch {
    return false;
  }
};

export const validateReviewStep = (data: Partial<SmartCampaignFormData>): boolean => {
  try {
    if (!data.review) return false;
    reviewSchema.parse(data.review);
    return true;
  } catch {
    return false;
  }
};

// Default Form Values
export const getDefaultFormValues = (): Partial<SmartCampaignFormData> => ({
  businessAnalysis: {
    websiteUrl: '',
    businessName: '',
    industry: '',
    targetAudience: '',
    businessGoals: '',
    currentMarketing: '',
    competitorUrls: [],
    brandVoice: 'professional',
    businessType: 'b2c',
    businessSize: 'small',
  },
  aiRecommendations: undefined,
  decision: {
    choice: 'apply-all',
    customizations: {},
    alternativeStrategy: undefined,
  },
  review: undefined,
});

// Helper Functions
export const getStepProgress = (step: WizardStep, completedSteps: Set<WizardStep>): number => {
  const stepOrder: WizardStep[] = ['business-analysis', 'ai-recommendations', 'decision', 'review', 'progress'];
  const currentIndex = stepOrder.indexOf(step);
  const completedCount = stepOrder.slice(0, currentIndex + 1).filter(s => completedSteps.has(s)).length;
  return (completedCount / stepOrder.length) * 100;
};

export const getStepTitle = (step: WizardStep): string => {
  const titles: Record<WizardStep, string> = {
    'business-analysis': 'Business Analysis',
    'ai-recommendations': 'AI Recommendations',
    'decision': 'Smart Decision',
    'review': 'Review & Launch',
    'progress': 'Progress Tracking',
  };
  return titles[step];
};

// Transform form data to campaign creation format
export const transformFormDataToCampaign = (data: SmartCampaignFormData) => {
  const { businessAnalysis, aiRecommendations, decision, review } = data;
  
  // Determine final campaign data based on decision
  let finalCampaign;
  
  if (decision?.choice === 'apply-all' && aiRecommendations) {
    finalCampaign = {
      name: aiRecommendations.campaignName,
      objective: aiRecommendations.objective,
      platforms: aiRecommendations.platforms,
      budget: aiRecommendations.budget,
      duration: aiRecommendations.duration,
      targeting: aiRecommendations.targeting,
      creative: aiRecommendations.creative,
      performance: aiRecommendations.performance,
      schedule: {
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + aiRecommendations.duration * 24 * 60 * 60 * 1000).toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      bidding: {
        strategy: 'maximize_conversions',
        targetCpa: aiRecommendations.performance.estimatedCpc * 2,
        targetRoas: aiRecommendations.performance.estimatedRoas,
      },
    };
  } else if (decision?.choice === 'customize' && aiRecommendations && decision.customizations) {
    finalCampaign = {
      name: decision.customizations.campaignName || aiRecommendations.campaignName,
      objective: aiRecommendations.objective,
      platforms: decision.customizations.platforms || aiRecommendations.platforms,
      budget: decision.customizations.budget || aiRecommendations.budget,
      duration: aiRecommendations.duration,
      targeting: { ...aiRecommendations.targeting, ...decision.customizations.targeting },
      creative: { ...aiRecommendations.creative, ...decision.customizations.creative },
      performance: aiRecommendations.performance,
      schedule: {
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + aiRecommendations.duration * 24 * 60 * 60 * 1000).toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      bidding: {
        strategy: 'maximize_conversions',
        targetCpa: aiRecommendations.performance.estimatedCpc * 2,
        targetRoas: aiRecommendations.performance.estimatedRoas,
      },
    };
  } else if (review?.finalCampaign) {
    finalCampaign = review.finalCampaign;
  }
  
  return {
    businessAnalysis,
    aiRecommendations,
    decision,
    finalCampaign,
    metadata: {
      createdAt: new Date().toISOString(),
      wizardVersion: '2.0',
      source: 'smart-wizard',
    },
  };
};