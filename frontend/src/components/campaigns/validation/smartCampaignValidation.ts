import { z } from 'zod';

// Smart Campaign Form Schema
export const smartCampaignFormSchema = z.object({
  // Step 1: Business Analysis
  websiteUrl: z.string()
    .min(1, 'Website URL is required')
    .url('Please enter a valid URL')
    .refine((url) => {
      try {
        const parsedUrl = new URL(url);
        return ['http:', 'https:'].includes(parsedUrl.protocol);
      } catch {
        return false;
      }
    }, 'URL must use HTTP or HTTPS protocol'),
  
  businessAnalysis: z.object({
    business_type: z.string().optional(),
    industry: z.string().optional(),
    target_audience: z.any().optional(),
    competitors: z.array(z.string()).optional(),
    brand_voice: z.any().optional(),
    website_performance: z.any().optional(),
  }).optional(),

  // Step 2: AI Recommendations
  aiRecommendations: z.object({
    campaign_name: z.string().optional(),
    campaign_description: z.string().optional(),
    recommended_budget: z.number().optional(),
    primary_platform: z.string().optional(),
    targeting: z.any().optional(),
    creative_suggestions: z.any().optional(),
    performance_predictions: z.any().optional(),
    optimization_plan: z.any().optional(),
    alternatives: z.array(z.any()).optional(),
  }).optional(),

  // Step 3: Decision & Customization
  decision: z.enum(['apply-all', 'customize', 'generate-alternative']).optional(),
  
  // Customization options (for 'customize' decision)
  campaignName: z.string().optional(),
  campaignDescription: z.string().optional(),
  selectedPlatform: z.string().optional(),
  customBudget: z.number().min(1, 'Budget must be at least $1').optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  customTargeting: z.any().optional(),
  customCreatives: z.any().optional(),
  customizations: z.object({
    budget_adjustment: z.number().optional(),
    platform_changes: z.array(z.string()).optional(),
    targeting_modifications: z.any().optional(),
    creative_preferences: z.any().optional(),
    timeline_adjustments: z.any().optional(),
  }).optional(),

  // Alternative generation options (for 'generate-alternative' decision)
  alternativeFocus: z.enum(['conservative', 'aggressive', 'awareness', 'conversion']).optional(),
  budgetAdjustment: z.number().optional(),
  platformPreference: z.string().optional(),
  alternativeStrategy: z.object({
    risk_level: z.enum(['low', 'medium', 'high']).optional(),
    focus_area: z.string().optional(),
    budget_distribution: z.any().optional(),
    timeline_preference: z.string().optional(),
  }).optional(),

  // Step 4: Review & Launch
  finalReview: z.object({
    approved: z.boolean().optional(),
    notes: z.string().optional(),
    launch_immediately: z.boolean().optional(),
    scheduled_launch: z.date().optional(),
  }).optional(),

  // General campaign settings
  objective: z.string().optional(),
  budget: z.number().min(1, 'Budget must be at least $1').optional(),
  duration: z.number().min(1, 'Duration must be at least 1 day').optional(),
  platforms: z.array(z.string()).optional(),
  
  // AI settings
  useAIOptimization: z.boolean().default(true),
  aiConfidenceThreshold: z.number().min(0).max(1).default(0.7),
  enableAutoAdjustments: z.boolean().default(true),
});

export type SmartCampaignFormData = z.infer<typeof smartCampaignFormSchema>;

// Default values for the smart campaign form
export const defaultSmartCampaignFormValues: SmartCampaignFormData = {
  websiteUrl: '',
  decision: undefined,
  objective: 'conversion',
  budget: 1000,
  duration: 30,
  platforms: ['facebook-ads', 'google-ads'],
  useAIOptimization: true,
  aiConfidenceThreshold: 0.7,
  enableAutoAdjustments: true,
};

// Validation functions for each step
export const validateBusinessAnalysisStep = (data: Partial<SmartCampaignFormData>) => {
  const errors: string[] = [];
  
  if (!data.websiteUrl) {
    errors.push('Website URL is required');
  } else {
    try {
      const url = new URL(data.websiteUrl);
      if (!['http:', 'https:'].includes(url.protocol)) {
        errors.push('URL must use HTTP or HTTPS protocol');
      }
    } catch {
      errors.push('Please enter a valid URL');
    }
  }
  
  return errors;
};

export const validateAIRecommendationsStep = (data: Partial<SmartCampaignFormData>) => {
  const errors: string[] = [];
  
  if (!data.businessAnalysis) {
    errors.push('Business analysis must be completed first');
  }
  
  if (!data.aiRecommendations) {
    errors.push('AI recommendations must be generated');
  }
  
  return errors;
};

export const validateDecisionStep = (data: Partial<SmartCampaignFormData>) => {
  const errors: string[] = [];
  
  if (!data.decision) {
    errors.push('Please select how you want to proceed');
  }
  
  // Validate customization fields if 'customize' is selected
  if (data.decision === 'customize') {
    if (data.customBudget && data.customBudget < 1) {
      errors.push('Custom budget must be at least $1');
    }
    
    if (data.startDate && data.endDate && data.startDate >= data.endDate) {
      errors.push('End date must be after start date');
    }
  }
  
  // Validate alternative options if 'generate-alternative' is selected
  if (data.decision === 'generate-alternative') {
    if (!data.alternativeFocus) {
      errors.push('Please select an alternative strategy focus');
    }
  }
  
  return errors;
};

export const validateReviewLaunchStep = (data: Partial<SmartCampaignFormData>) => {
  const errors: string[] = [];
  
  if (!data.aiRecommendations) {
    errors.push('Campaign recommendations are required');
  }
  
  if (!data.decision) {
    errors.push('Decision selection is required');
  }
  
  // Validate final campaign data based on decision
  switch (data.decision) {
    case 'apply-all':
      if (!data.aiRecommendations?.campaign_name) {
        errors.push('Campaign name is required');
      }
      break;
      
    case 'customize':
      if (!data.campaignName && !data.aiRecommendations?.campaign_name) {
        errors.push('Campaign name is required');
      }
      if (data.customBudget && data.customBudget < 1) {
        errors.push('Budget must be at least $1');
      }
      break;
      
    case 'generate-alternative':
      if (!data.alternativeFocus) {
        errors.push('Alternative strategy focus is required');
      }
      break;
  }
  
  return errors;
};

// Helper function to get step validation function
export const getStepValidator = (step: number) => {
  switch (step) {
    case 0:
      return validateBusinessAnalysisStep;
    case 1:
      return validateAIRecommendationsStep;
    case 2:
      return validateDecisionStep;
    case 3:
      return validateReviewLaunchStep;
    default:
      return () => [];
  }
};

// Campaign data transformation helpers
export const transformToCreateData = (
  formData: SmartCampaignFormData,
  recommendations: any,
  decision: string
) => {
  const baseData = {
    name: formData.campaignName || recommendations?.campaign_name || `Smart Campaign - ${new Date().toLocaleDateString()}`,
    description: formData.campaignDescription || recommendations?.campaign_description || 'AI-generated smart campaign',
    platform: formData.selectedPlatform || recommendations?.primary_platform || 'facebook-ads',
    budget: formData.customBudget || recommendations?.recommended_budget || formData.budget || 1000,
    startDate: formData.startDate || new Date(),
    endDate: formData.endDate || new Date(Date.now() + (formData.duration || 30) * 24 * 60 * 60 * 1000),
    status: 'draft' as const,
  };

  const settings = {
    ai_generated: true,
    decision_type: decision,
    recommendations: recommendations,
    form_data: formData,
    created_with: 'smart_wizard',
    ai_confidence: recommendations?.confidence_score || 0.8,
    optimization_enabled: formData.useAIOptimization,
    auto_adjustments: formData.enableAutoAdjustments,
  };

  // Add decision-specific settings
  switch (decision) {
    case 'apply-all':
      settings.targeting = recommendations?.targeting;
      settings.creative_assets = recommendations?.creative_suggestions;
      settings.optimization_plan = recommendations?.optimization_plan;
      break;
      
    case 'customize':
      settings.customized = true;
      settings.user_customizations = formData.customizations;
      settings.targeting = formData.customTargeting || recommendations?.targeting;
      settings.creative_assets = formData.customCreatives || recommendations?.creative_suggestions;
      break;
      
    case 'generate-alternative':
      settings.alternative_strategy = true;
      settings.alternative_focus = formData.alternativeFocus;
      settings.budget_adjustment = formData.budgetAdjustment;
      settings.platform_preference = formData.platformPreference;
      break;
  }

  return {
    ...baseData,
    settings: JSON.stringify(settings),
  };
};

// Progress tracking helpers
export const getStepProgress = (currentStep: number, totalSteps: number = 5) => {
  return Math.round((currentStep / (totalSteps - 1)) * 100);
};

export const getStepTitle = (step: number) => {
  const titles = [
    'Business Analysis',
    'AI Recommendations',
    'Decision Selection',
    'Review & Launch',
    'Progress Tracking'
  ];
  return titles[step] || 'Unknown Step';
};

export const getStepDescription = (step: number) => {
  const descriptions = [
    'AI analyzes your website and business to understand your needs',
    'Smart campaign suggestions are generated based on your business',
    'Choose how to proceed: Apply All, Customize, or Generate Alternative',
    'Review your campaign details and launch when ready',
    'Track real-time deployment progress and campaign setup'
  ];
  return descriptions[step] || 'Step description not available';
};