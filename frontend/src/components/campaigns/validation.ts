import { z } from 'zod';

// Base validation schemas
export const campaignPlatformSchema = z.enum([
  'meta',
  'tiktok',
  'snapchat',
  'google',
  'linkedin',
]);

export const campaignObjectiveSchema = z.enum([
  'brand-awareness',
  'website-traffic',
  'engagement',
  'lead-generation',
  'sales-conversions',
  'app-installs',
]);

export const campaignStatusSchema = z.enum([
  'draft',
  'active',
  'paused',
  'completed',
  'cancelled',
]);

// Location schema
export const locationSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['country', 'state', 'city']),
  population: z.number().optional(),
});

// Interest schema
export const interestSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  audienceSize: z.number().optional(),
});

// Behavior schema
export const behaviorSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.string(),
});

// Targeting schema
export const targetingSchema = z.object({
  ageRange: z.tuple([z.number().min(13).max(65), z.number().min(13).max(65)])
    .refine(([min, max]) => min <= max, {
      message: 'Minimum age must be less than or equal to maximum age',
    }),
  gender: z.enum(['all', 'male', 'female', 'non-binary']).default('all'),
  locations: z.array(locationSchema).default([]),
  interests: z.array(interestSchema).default([]),
  behaviors: z.array(behaviorSchema).default([]),
  languages: z.array(z.string()).default([]),
  customAudiences: z.array(z.string()).default([]),
  deviceTypes: z.enum(['all', 'mobile', 'desktop', 'tablet']).default('all'),
  excludeMobile: z.boolean().default(false),
});

// Main campaign schema
export const campaignFormSchema = z.object({
  // AI Selection fields
  aiMode: z.enum(['smart-wizard', 'ai-generate', 'manual-ai-suggest']).optional(),
  useAIGeneration: z.boolean().optional().default(false),
  useAISuggestions: z.boolean().optional().default(false),
  useSmartWizard: z.boolean().optional().default(false),

  // Basic Information
  name: z.string()
    .min(1, 'Campaign name is required')
    .min(3, 'Campaign name must be at least 3 characters')
    .max(100, 'Campaign name must be less than 100 characters'),
  
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  
  projectId: z.string().optional(),
  
  assignedTo: z.string().optional(),
  
  tags: z.array(z.string()).default([]),
  
  // Platform & Objective
  platform: campaignPlatformSchema,
  
  objective: campaignObjectiveSchema,
  
  // Budget & Schedule
  budget: z.number()
    .min(10, 'Minimum budget is $10')
    .max(1000000, 'Maximum budget is $1,000,000'),
  
  dailyBudget: z.number()
    .min(5, 'Minimum daily budget is $5')
    .max(50000, 'Maximum daily budget is $50,000'),
  
  startDate: z.string()
    .min(1, 'Start date is required')
    .refine((date) => {
      const startDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return startDate >= today;
    }, {
      message: 'Start date cannot be in the past',
    }),
  
  endDate: z.string().optional(),
  
  // Targeting
  targeting: targetingSchema,
  
  // Status
  status: campaignStatusSchema.default('draft'),
  
  // Team ID (for backend submission)
  teamId: z.string().optional(),
}).refine((data) => {
  // Validate end date is after start date
  if (data.endDate) {
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    return endDate > startDate;
  }
  return true;
}, {
  message: 'End date must be after start date',
  path: ['endDate'],
}).refine((data) => {
  // Validate daily budget doesn't exceed total budget for short campaigns
  if (data.endDate) {
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (days > 0 && data.dailyBudget * days > data.budget * 1.1) {
      return false;
    }
  }
  return true;
}, {
  message: 'Daily budget is too high for the campaign duration',
  path: ['dailyBudget'],
}).refine((data) => {
  // Validate audience size is reasonable
  const locations = data.targeting.locations;
  const totalPopulation = locations.reduce((sum, loc) => sum + (loc.population || 0), 0);
  
  // Estimate audience size
  const ageRange = data.targeting.ageRange;
  const ageFactor = (ageRange[1] - ageRange[0]) / 47;
  const interestFactor = data.targeting.interests.length > 0 ? 0.3 : 1;
  const behaviorFactor = data.targeting.behaviors.length > 0 ? 0.5 : 1;
  
  const estimatedAudience = totalPopulation * 0.7 * ageFactor * interestFactor * behaviorFactor;
  
  return estimatedAudience >= 1000;
}, {
  message: 'Estimated audience size is too small (minimum 1,000 people)',
  path: ['targeting'],
});

// Type inference
export type CampaignFormData = z.infer<typeof campaignFormSchema>;
export type CampaignPlatform = z.infer<typeof campaignPlatformSchema>;
export type CampaignObjective = z.infer<typeof campaignObjectiveSchema>;
export type CampaignStatus = z.infer<typeof campaignStatusSchema>;
export type Location = z.infer<typeof locationSchema>;
export type Interest = z.infer<typeof interestSchema>;
export type Behavior = z.infer<typeof behaviorSchema>;
export type Targeting = z.infer<typeof targetingSchema>;

// Default form values
export const defaultCampaignFormValues: Partial<CampaignFormData> = {
  aiMode: undefined,
  useAIGeneration: false,
  useAISuggestions: false,
  name: '',
  description: '',
  projectId: '',
  assignedTo: '',
  tags: [],
  platform: undefined,
  objective: undefined,
  budget: 100,
  dailyBudget: 10,
  startDate: new Date().toISOString().split('T')[0],
  endDate: '',
  targeting: {
    ageRange: [18, 65],
    gender: 'all',
    locations: [],
    interests: [],
    behaviors: [],
    languages: [],
    customAudiences: [],
    deviceTypes: 'all',
    excludeMobile: false,
  },
  status: 'draft',
  teamId: undefined,
};

// Validation helpers
export const validateStep = (step: number, data: Partial<CampaignFormData>) => {
  const errors: string[] = [];
  
  // Debug logging
  console.log(`🔍 Validating step ${step}:`, data);
  
  switch (step) {
    case 0: // AI Selection
      if (!data.aiMode) errors.push('AI mode selection is required');
      break;
      
    case 1: // Basic Information
      if (!data.name?.trim()) errors.push('Campaign name is required');
      if (data.name && data.name.length < 3) errors.push('Campaign name must be at least 3 characters');
      break;
      
    case 2: // Platform Selection
      if (!data.platform) errors.push('Platform selection is required');
      break;
      
    case 3: // Campaign Objective
      if (!data.objective) errors.push('Campaign objective is required');
      break;
      
    case 4: // Budget & Schedule
      if (!data.budget || data.budget < 10) errors.push('Minimum budget is $10');
      if (!data.dailyBudget || data.dailyBudget < 5) errors.push('Minimum daily budget is $5');
      if (!data.startDate) errors.push('Start date is required');
      
      if (data.startDate) {
        const startDate = new Date(data.startDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (startDate < today) errors.push('Start date cannot be in the past');
      }
      
      if (data.endDate && data.startDate) {
        const startDate = new Date(data.startDate);
        const endDate = new Date(data.endDate);
        if (endDate <= startDate) errors.push('End date must be after start date');
      }
      break;
      
    case 5: // Targeting
      console.log('🎯 Targeting validation - data.targeting:', data.targeting);
      console.log('🎯 Targeting locations:', data.targeting?.locations);
      console.log('🎯 Targeting ageRange:', data.targeting?.ageRange);
      
      // Check if we're in AI mode (has targetingMode and campaignDescription)
      const isAIMode = (data as any).targetingMode === 'ai';
      const campaignDescription = (data as any).campaignDescription;
      
      if (isAIMode) {
        // AI mode validation
        if (!campaignDescription?.trim()) {
          errors.push('Campaign description is required for AI targeting');
        } else if (campaignDescription.trim().length < 5) {
          errors.push('Campaign description must be at least 5 characters for AI targeting');
        }
        
        // In AI mode, we don't require manual targeting fields to be filled
        // The AI will generate them
      } else {
        // Manual mode validation (existing logic)
        // Location selection is now optional for better UX
        if (data.targeting?.locations?.length) {
          console.log('✅ Locations found:', data.targeting.locations.length);
        } else {
          console.log('ℹ️ No locations selected (optional)');
        }
        
        if (data.targeting?.ageRange) {
          const [min, max] = data.targeting.ageRange;
          console.log('🎯 Age range validation:', { min, max });
          if (min > max) {
            console.log('❌ Invalid age range: min > max');
            errors.push('Minimum age must be less than or equal to maximum age');
          }
          if (min < 13 || max > 65) {
            console.log('❌ Age range out of bounds');
            errors.push('Age range must be between 13 and 65');
          }
        } else {
          console.log('❌ No age range found');
        }
      }
      break;
  }
  
  console.log(`🔍 Step ${step} validation errors:`, errors);
  return errors;
};

// Platform-specific validation
export const getPlatformRequirements = (platform: CampaignPlatform) => {
  const requirements = {
    meta: {
      minBudget: 5,
      minDailyBudget: 1,
      supportedObjectives: ['brand-awareness', 'website-traffic', 'engagement', 'lead-generation', 'sales-conversions'],
      requiredFields: ['name', 'objective'],
    },
    tiktok: {
      minBudget: 20,
      minDailyBudget: 20,
      supportedObjectives: ['brand-awareness', 'website-traffic', 'engagement', 'app-installs'],
      requiredFields: ['name', 'objective'],
    },
    snapchat: {
      minBudget: 5,
      minDailyBudget: 5,
      supportedObjectives: ['brand-awareness', 'website-traffic', 'engagement', 'app-installs'],
      requiredFields: ['name', 'objective'],
    },
    google: {
      minBudget: 10,
      minDailyBudget: 1,
      supportedObjectives: ['website-traffic', 'lead-generation', 'sales-conversions'],
      requiredFields: ['name', 'objective'],
    },
    linkedin: {
      minBudget: 10,
      minDailyBudget: 10,
      supportedObjectives: ['brand-awareness', 'website-traffic', 'lead-generation'],
      requiredFields: ['name', 'objective'],
    },
  };
  
  return requirements[platform];
};

// Budget validation helpers
export const validateBudgetForPlatform = (platform: CampaignPlatform, budget: number, dailyBudget: number) => {
  const requirements = getPlatformRequirements(platform);
  const errors: string[] = [];
  
  if (budget < requirements.minBudget) {
    errors.push(`Minimum budget for ${platform} is $${requirements.minBudget}`);
  }
  
  if (dailyBudget < requirements.minDailyBudget) {
    errors.push(`Minimum daily budget for ${platform} is $${requirements.minDailyBudget}`);
  }
  
  return errors;
};

// Objective validation
export const validateObjectiveForPlatform = (platform: CampaignPlatform, objective: CampaignObjective) => {
  const requirements = getPlatformRequirements(platform);
  
  if (!requirements.supportedObjectives.includes(objective)) {
    return [`${objective} is not supported on ${platform}`];
  }
  
  return [];
};