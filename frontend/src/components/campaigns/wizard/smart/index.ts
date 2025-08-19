// Smart Campaign Wizard Components
export { SmartCampaignWizard } from './SmartCampaignWizard';

// Step Components
export { BusinessAnalysisStep } from './BusinessAnalysisStep';
export { AIRecommendationsStep } from './AIRecommendationsStep';
export { DecisionStep } from './DecisionStep';
export { SmartReviewStep } from './SmartReviewStep';
export { ProgressTrackingStep } from './ProgressTrackingStep';

// Validation and Types
export { 
  smartCampaignFormSchema,
  validateBusinessAnalysisStep,
  validateAIRecommendationsStep,
  validateDecisionStep,
  validateReviewStep,
  getDefaultFormValues,
  transformFormDataToCampaign,
  getStepProgress,
  getStepTitle,
  type SmartCampaignFormData
} from './smartCampaignValidation';

// Re-export types for convenience
export type {
  BusinessAnalysisData,
  AIRecommendationsData,
  DecisionData,
  SmartCampaignData
} from './types';