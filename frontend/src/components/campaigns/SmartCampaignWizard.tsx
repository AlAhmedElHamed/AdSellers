import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Alert,
  Typography,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  LinearProgress,
  Fade,
  Slide,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { CampaignCreateData } from '../../types/campaign';
import { apiClient } from '../../services/api';
import { queryKeys } from '../../services/queryClient';
import {
  smartCampaignFormSchema,
  defaultSmartCampaignFormValues,
  type SmartCampaignFormData,
} from './validation/smartCampaignValidation';

// Smart Decision Flow Steps
import { BusinessAnalysisStep } from './wizard/smart/BusinessAnalysisStep';
import { AIRecommendationsStep } from './wizard/smart/AIRecommendationsStep';
import { DecisionStep } from './wizard/smart/DecisionStep';
import { ReviewLaunchStep } from './wizard/smart/ReviewLaunchStep';
import { ProgressTrackingStep } from './wizard/smart/ProgressTrackingStep';

// AI Service Integration
import { AIServiceManager } from '../../services/ai/AIServiceManager';

const smartSteps = [
  {
    label: 'Business Analysis',
    description: 'AI analyzes your website and business',
    icon: '🔍'
  },
  {
    label: 'AI Recommendations',
    description: 'Smart campaign suggestions generated',
    icon: '🤖'
  },
  {
    label: 'Decision',
    description: 'Apply All / Customize / Generate Alternative',
    icon: '⚡'
  },
  {
    label: 'Review & Launch',
    description: 'Final review and campaign deployment',
    icon: '🚀'
  },
  {
    label: 'Progress Tracking',
    description: 'Real-time deployment progress',
    icon: '📊'
  }
];

interface SmartCampaignWizardProps {
  open: boolean;
  onComplete?: (campaign: any) => void;
  onCancel?: () => void;
  onClose?: () => void;
  initialWebsiteUrl?: string;
}

export const SmartCampaignWizard: React.FC<SmartCampaignWizardProps> = ({
  open,
  onComplete,
  onCancel,
  onClose,
  initialWebsiteUrl,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepErrors, setStepErrors] = useState<Record<number, string[]>>({});
  const [aiAnalysisData, setAiAnalysisData] = useState<any>(null);
  const [aiRecommendations, setAiRecommendations] = useState<any>(null);
  const [selectedDecision, setSelectedDecision] = useState<'apply-all' | 'customize' | 'generate-alternative' | null>(null);
  const [deploymentProgress, setDeploymentProgress] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingRecommendations, setIsGeneratingRecommendations] = useState(false);
  
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const aiServiceManager = new AIServiceManager();

  const form = useForm({
    resolver: zodResolver(smartCampaignFormSchema) as any,
    defaultValues: {
      ...defaultSmartCampaignFormValues,
      websiteUrl: initialWebsiteUrl || '',
    },
    mode: 'onChange',
  });

  const createCampaignMutation = useMutation({
    mutationFn: async (data: CampaignCreateData) => {
      const response = await apiClient.post('/campaigns', data);
      return response.data;
    },
    onSuccess: (campaign) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns });
      toast.success('Campaign created successfully!');
      onComplete?.(campaign);
      setActiveStep(4); // Move to progress tracking
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create campaign');
    },
  });

  // Auto-save functionality
  useEffect(() => {
    if (open) {
      const savedData = localStorage.getItem('smart-campaign-draft');
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          form.reset(parsedData);
        } catch (error) {
          console.error('Failed to load saved draft:', error);
        }
      }
    }
  }, [open, form]);

  // Save draft on form changes
  useEffect(() => {
    const subscription = form.watch((data) => {
      if (open) {
        localStorage.setItem('smart-campaign-draft', JSON.stringify(data));
      }
    });
    return () => subscription.unsubscribe();
  }, [form, open]);

  const handleNext = async () => {
    const currentStepData = form.getValues();
    
    try {
      // Validate current step
      await validateCurrentStep(activeStep, currentStepData);
      
      // Execute step-specific logic
      switch (activeStep) {
        case 0: // Business Analysis
          await performBusinessAnalysis(currentStepData.websiteUrl);
          break;
        case 1: // AI Recommendations
          await generateAIRecommendations();
          break;
        case 2: // Decision
          if (!selectedDecision) {
            throw new Error('Please select a decision option');
          }
          break;
        case 3: // Review & Launch
          await handleCampaignLaunch();
          return; // Don't increment step, mutation will handle it
      }
      
      setActiveStep((prev) => Math.min(prev + 1, smartSteps.length - 1));
      setStepErrors((prev) => ({ ...prev, [activeStep]: [] }));
    } catch (error: any) {
      setStepErrors((prev) => ({
        ...prev,
        [activeStep]: [error.message || 'An error occurred']
      }));
      toast.error(error.message || 'Please fix the errors before continuing');
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => Math.max(prev - 1, 0));
    setStepErrors((prev) => ({ ...prev, [activeStep]: [] }));
  };

  const handleClose = () => {
    if (activeStep > 0) {
      // Save progress before closing
      const currentData = form.getValues();
      localStorage.setItem('smart-campaign-draft', JSON.stringify(currentData));
    }
    onClose?.();
  };

  const validateCurrentStep = async (step: number, data: any) => {
    switch (step) {
      case 0: // Business Analysis
        if (!data.websiteUrl) {
          throw new Error('Website URL is required');
        }
        if (!isValidUrl(data.websiteUrl)) {
          throw new Error('Please enter a valid website URL');
        }
        break;
      case 1: // AI Recommendations
        if (!aiAnalysisData) {
          throw new Error('Business analysis must be completed first');
        }
        break;
      case 2: // Decision
        if (!selectedDecision) {
          throw new Error('Please select how you want to proceed');
        }
        break;
      case 3: // Review & Launch
        if (!aiRecommendations) {
          throw new Error('Campaign recommendations are required');
        }
        break;
    }
  };

  const performBusinessAnalysis = async (websiteUrl: string) => {
    setIsAnalyzing(true);
    try {
      const analysisResult = await aiServiceManager.analyzeWebsite(websiteUrl);
      setAiAnalysisData(analysisResult);
      
      // Update form with analysis data
      form.setValue('businessAnalysis', analysisResult);
      
      toast.success('Business analysis completed successfully!');
    } catch (error: any) {
      throw new Error(`Business analysis failed: ${error.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateAIRecommendations = async () => {
    setIsGeneratingRecommendations(true);
    try {
      const formData = form.getValues();
      const recommendationRequest = {
        website_url: formData.websiteUrl,
        business_analysis: aiAnalysisData,
        campaign_objective: formData.objective || 'conversion',
        budget_range: formData.budget || 1000,
        target_platforms: formData.platforms || ['facebook-ads', 'google-ads'],
        duration_days: formData.duration || 30,
      };

      const recommendations = await aiServiceManager.generateCampaignRecommendations(recommendationRequest);
      setAiRecommendations(recommendations);
      
      // Update form with recommendations
      form.setValue('aiRecommendations', recommendations);
      
      toast.success('AI recommendations generated successfully!');
    } catch (error: any) {
      throw new Error(`Failed to generate recommendations: ${error.message}`);
    } finally {
      setIsGeneratingRecommendations(false);
    }
  };

  const handleCampaignLaunch = async () => {
    setIsSubmitting(true);
    try {
      const formData = form.getValues();
      
      // Prepare campaign data based on selected decision
      let campaignData: CampaignCreateData;
      
      switch (selectedDecision) {
        case 'apply-all':
          campaignData = await prepareApplyAllCampaign(formData, aiRecommendations);
          break;
        case 'customize':
          campaignData = await prepareCustomizedCampaign(formData, aiRecommendations);
          break;
        case 'generate-alternative':
          campaignData = await prepareAlternativeCampaign(formData, aiRecommendations);
          break;
        default:
          throw new Error('Invalid decision selection');
      }
      
      await createCampaignMutation.mutateAsync(campaignData);
    } catch (error: any) {
      throw new Error(`Campaign launch failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const prepareApplyAllCampaign = async (formData: any, recommendations: any): Promise<CampaignCreateData> => {
    // Use AI recommendations as-is with minimal user input
    return {
      name: recommendations.campaign_name || `Smart Campaign - ${new Date().toLocaleDateString()}`,
      description: recommendations.campaign_description || 'AI-generated smart campaign',
      platform: recommendations.primary_platform || 'facebook-ads',
      budget: recommendations.recommended_budget || formData.budget,
      startDate: new Date(),
      endDate: new Date(Date.now() + (recommendations.duration_days || 30) * 24 * 60 * 60 * 1000),
      settings: JSON.stringify({
        ai_generated: true,
        recommendations: recommendations,
        targeting: recommendations.targeting,
        creative_assets: recommendations.creative_suggestions,
        optimization_settings: recommendations.optimization_plan,
      }),
      status: 'draft',
    };
  };

  const prepareCustomizedCampaign = async (formData: any, recommendations: any): Promise<CampaignCreateData> => {
    // Merge user customizations with AI recommendations
    return {
      name: formData.campaignName || recommendations.campaign_name,
      description: formData.campaignDescription || recommendations.campaign_description,
      platform: formData.selectedPlatform || recommendations.primary_platform,
      budget: formData.customBudget || recommendations.recommended_budget,
      startDate: formData.startDate || new Date(),
      endDate: formData.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      settings: JSON.stringify({
        ai_generated: true,
        customized: true,
        recommendations: recommendations,
        user_customizations: formData.customizations,
        targeting: formData.customTargeting || recommendations.targeting,
        creative_assets: formData.customCreatives || recommendations.creative_suggestions,
      }),
      status: 'draft',
    };
  };

  const prepareAlternativeCampaign = async (formData: any, recommendations: any): Promise<CampaignCreateData> => {
    // Generate alternative strategy
    const alternativeRecommendations = await aiServiceManager.generateAlternativeStrategy({
      original_recommendations: recommendations,
      alternative_focus: formData.alternativeFocus || 'conservative',
      budget_adjustment: formData.budgetAdjustment || 0,
      platform_preference: formData.platformPreference,
    });

    return {
      name: `Alternative Strategy - ${alternativeRecommendations.campaign_name}`,
      description: alternativeRecommendations.campaign_description,
      platform: alternativeRecommendations.primary_platform,
      budget: alternativeRecommendations.recommended_budget,
      startDate: new Date(),
      endDate: new Date(Date.now() + (alternativeRecommendations.duration_days || 30) * 24 * 60 * 60 * 1000),
      settings: JSON.stringify({
        ai_generated: true,
        alternative_strategy: true,
        original_recommendations: recommendations,
        alternative_recommendations: alternativeRecommendations,
        targeting: alternativeRecommendations.targeting,
        creative_assets: alternativeRecommendations.creative_suggestions,
      }),
      status: 'draft',
    };
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <BusinessAnalysisStep
            isAnalyzing={isAnalyzing}
            analysisData={aiAnalysisData}
            onAnalysisComplete={setAiAnalysisData}
          />
        );
      case 1:
        return (
          <AIRecommendationsStep
            isGenerating={isGeneratingRecommendations}
            recommendations={aiRecommendations}
            analysisData={aiAnalysisData}
            onRecommendationsGenerated={setAiRecommendations}
          />
        );
      case 2:
        return (
          <DecisionStep
            recommendations={aiRecommendations}
            selectedDecision={selectedDecision}
            onDecisionChange={setSelectedDecision}
            analysisData={aiAnalysisData}
          />
        );
      case 3:
        return (
          <ReviewLaunchStep
            formData={form.getValues()}
            recommendations={aiRecommendations}
            selectedDecision={selectedDecision}
            analysisData={aiAnalysisData}
            isSubmitting={isSubmitting}
          />
        );
      case 4:
        return (
          <ProgressTrackingStep
            deploymentProgress={deploymentProgress}
            onComplete={() => {
              localStorage.removeItem('smart-campaign-draft');
              onComplete?.(deploymentProgress?.campaign);
            }}
          />
        );
      default:
        return null;
    }
  };

  if (!open) return null;

  const isFirstStep = activeStep === 0;
  const isLastStep = activeStep === smartSteps.length - 1;
  const currentStepErrors = stepErrors[activeStep] || [];

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        bgcolor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1300,
      }}
    >
      <Slide direction="up" in={open} mountOnEnter unmountOnExit>
        <Paper
          sx={{
            width: '90vw',
            maxWidth: 1200,
            height: '90vh',
            maxHeight: 800,
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 3,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              p: 3,
              borderBottom: '1px solid #e0e0e0',
              bgcolor: '#f8f9fa',
            }}
          >
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
                Smart Campaign Wizard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                AI-powered campaign creation in minutes
              </Typography>
            </Box>
            <IconButton onClick={handleClose} size="large">
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Progress Stepper */}
          <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
            <Stepper activeStep={activeStep} orientation="horizontal">
              {smartSteps.map((step, index) => (
                <Step key={step.label}>
                  <StepLabel
                    icon={
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: index <= activeStep ? '#ff9500' : '#e0e0e0',
                          color: index <= activeStep ? 'white' : '#666',
                          fontSize: '1.2rem',
                        }}
                      >
                        {step.icon}
                      </Box>
                    }
                  >
                    <Box>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {step.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {step.description}
                      </Typography>
                    </Box>
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          {/* Content Area */}
          <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
            <FormProvider {...form}>
              {/* Step Errors */}
              {currentStepErrors.length > 0 && (
                <Fade in={true}>
                  <Alert severity="error" sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Please fix the following errors:
                    </Typography>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {currentStepErrors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </Alert>
                </Fade>
              )}

              {/* Step Content */}
              <Fade in={true} key={activeStep}>
                <Box>{renderStepContent(activeStep)}</Box>
              </Fade>
            </FormProvider>
          </Box>

          {/* Footer Actions */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              p: 3,
              borderTop: '1px solid #e0e0e0',
              bgcolor: '#f8f9fa',
            }}
          >
            <Button
              variant="outlined"
              onClick={handleBack}
              disabled={isFirstStep || isAnalyzing || isGeneratingRecommendations}
              sx={{
                borderColor: '#e0e0e0',
                color: '#666',
                '&:hover': {
                  borderColor: '#ccc',
                },
              }}
            >
              Back
            </Button>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {(isAnalyzing || isGeneratingRecommendations || isSubmitting) && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LinearProgress sx={{ width: 100 }} />
                  <Typography variant="body2" color="text.secondary">
                    {isAnalyzing && 'Analyzing website...'}
                    {isGeneratingRecommendations && 'Generating recommendations...'}
                    {isSubmitting && 'Launching campaign...'}
                  </Typography>
                </Box>
              )}

              {!isLastStep ? (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={
                    currentStepErrors.length > 0 ||
                    isAnalyzing ||
                    isGeneratingRecommendations ||
                    isSubmitting
                  }
                  sx={{
                    bgcolor: '#ff9500',
                    color: 'white',
                    px: 4,
                    '&:hover': {
                      bgcolor: '#e6850e',
                    },
                  }}
                >
                  {activeStep === 3 ? 'Launch Campaign' : 'Continue'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={() => {
                    localStorage.removeItem('smart-campaign-draft');
                    onComplete?.(deploymentProgress?.campaign);
                  }}
                  sx={{
                    bgcolor: '#28a745',
                    color: 'white',
                    px: 4,
                    '&:hover': {
                      bgcolor: '#218838',
                    },
                  }}
                >
                  Complete
                </Button>
              )}
            </Box>
          </Box>
        </Paper>
      </Slide>
    </Box>
  );
};

export default SmartCampaignWizard;