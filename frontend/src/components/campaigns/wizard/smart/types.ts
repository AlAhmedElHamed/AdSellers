// Business Analysis Types
export interface BusinessAnalysisData {
  websiteUrl: string;
  businessName?: string;
  industry?: string;
  targetAudience?: string;
  businessGoals?: string;
  currentMarketing?: string;
  competitorUrls?: string[];
  brandVoice?: 'professional' | 'casual' | 'friendly' | 'authoritative' | 'playful';
  businessType?: 'b2b' | 'b2c' | 'both';
  businessSize?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise';
}

// AI Recommendations Types
export interface AIRecommendationsData {
  campaignName: string;
  objective: string;
  platforms: string[];
  budget: number;
  duration: number;
  targeting: {
    demographics: {
      ageRange: string;
      gender: string;
      location: string[];
      interests: string[];
      behaviors: string[];
    };
    advanced: {
      customAudiences?: string[];
      lookalikeSources?: string[];
      exclusions?: string[];
    };
  };
  creative: {
    headlines: string[];
    descriptions: string[];
    callsToAction: string[];
    imageRecommendations: string[];
    videoRecommendations?: string[];
  };
  performance: {
    estimatedReach: number;
    estimatedClicks: number;
    estimatedCtr: number;
    estimatedCpc: number;
    estimatedConversions: number;
    estimatedRoas: number;
    confidenceScore: number;
  };
  alternatives: Array<{
    name: string;
    focus: string;
    budget: number;
    platforms: string[];
    expectedRoas: number;
    riskLevel: 'low' | 'medium' | 'high';
    description: string;
  }>;
  optimizationPlan: {
    kpis: string[];
    milestones: Array<{
      day: number;
      action: string;
      expectedImprovement: string;
    }>;
    abTestSuggestions: string[];
  };
}

// Decision Types
export interface DecisionData {
  choice: 'apply-all' | 'customize' | 'generate-alternative';
  customizations?: {
    campaignName?: string;
    budget?: number;
    platforms?: string[];
    description?: string;
    targeting?: Partial<AIRecommendationsData['targeting']>;
    creative?: Partial<AIRecommendationsData['creative']>;
  };
  alternativeStrategy?: {
    focus: 'conservative' | 'aggressive' | 'awareness' | 'conversion';
    reasoning?: string;
    budgetAdjustment?: number;
    platformChanges?: string[];
  };
}

// Smart Campaign Data (Combined)
export interface SmartCampaignData {
  businessAnalysis: BusinessAnalysisData;
  aiRecommendations: AIRecommendationsData;
  decision: DecisionData;
  finalCampaign: {
    name: string;
    objective: string;
    platforms: string[];
    budget: number;
    duration: number;
    targeting: AIRecommendationsData['targeting'];
    creative: AIRecommendationsData['creative'];
    performance: AIRecommendationsData['performance'];
    schedule: {
      startDate: string;
      endDate: string;
      timezone: string;
    };
    bidding: {
      strategy: string;
      maxCpc?: number;
      targetCpa?: number;
      targetRoas?: number;
    };
  };
}

// Wizard Step Types
export type WizardStep = 
  | 'business-analysis'
  | 'ai-recommendations' 
  | 'decision'
  | 'review'
  | 'progress';

export interface WizardStepConfig {
  id: WizardStep;
  title: string;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
  canSkip: boolean;
}

// API Response Types
export interface WebsiteAnalysisResponse {
  businessInfo: {
    name: string;
    industry: string;
    description: string;
    targetAudience: string;
    businessType: 'b2b' | 'b2c' | 'both';
    businessSize: string;
  };
  brandAnalysis: {
    voice: string;
    tone: string;
    values: string[];
    uniqueSellingPoints: string[];
  };
  competitorAnalysis: {
    competitors: Array<{
      name: string;
      url: string;
      strengths: string[];
      weaknesses: string[];
    }>;
    marketPosition: string;
    opportunities: string[];
  };
  technicalAnalysis: {
    performance: {
      loadTime: number;
      mobileOptimized: boolean;
      seoScore: number;
    };
    tracking: {
      hasAnalytics: boolean;
      hasPixels: boolean;
      conversionTracking: boolean;
    };
  };
  recommendations: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
}

export interface CampaignRecommendationsResponse {
  campaign: AIRecommendationsData;
  alternatives: AIRecommendationsData['alternatives'];
  insights: {
    marketTrends: string[];
    seasonalFactors: string[];
    competitiveLandscape: string;
    riskAssessment: {
      level: 'low' | 'medium' | 'high';
      factors: string[];
      mitigations: string[];
    };
  };
}

// Form Validation Types
export interface ValidationError {
  field: string;
  message: string;
}

export interface StepValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings?: string[];
}

// Progress Tracking Types
export interface DeploymentProgress {
  currentStep: number;
  totalSteps: number;
  overallProgress: number;
  steps: Array<{
    id: string;
    title: string;
    status: 'pending' | 'in-progress' | 'completed' | 'error';
    progress: number;
    estimatedTime: string;
  }>;
  campaignId?: string;
  error?: string;
}