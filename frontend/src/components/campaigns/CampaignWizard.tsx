import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Alert,
  Typography,
  IconButton,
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
  campaignFormSchema,
  defaultCampaignFormValues,
  validateStep,
  type CampaignFormData,
} from './validation';

// Step Components
import { NewAISelectionStep } from './wizard/NewAISelectionStep';
import { NewPlatformSelectionStep } from './wizard/NewPlatformSelectionStep';
import { NewObjectiveStep } from './wizard/NewObjectiveStep';
import { NewBudgetStep } from './wizard/NewBudgetStep';
import { ReviewStep } from './wizard/ReviewStep';
import { ThankYouStep } from './wizard/ThankYouStep';

// Smart Campaign Wizard
import { SmartCampaignWizard } from './wizard/smart/SmartCampaignWizard';

const steps = [
  'AI Selection',
  'Platform Selection', 
  'Campaign Objective',
  'Budget & Schedule',
  'Review & Launch',
  'Thank You',
];

interface CampaignWizardProps {
  open: boolean;
  onComplete?: (campaign: any) => void;
  onCancel?: () => void;
  onClose?: () => void;
}

export const CampaignWizard: React.FC<CampaignWizardProps> = ({
  open,
  onComplete,
  onCancel,
  onClose,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepErrors, setStepErrors] = useState<Record<number, string[]>>({});
  const [draftId, setDraftId] = useState<string | null>(null);
  const [isAIMode, setIsAIMode] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [useSmartWizard, setUseSmartWizard] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(campaignFormSchema) as any,
    defaultValues: defaultCampaignFormValues,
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
      navigate(`/campaigns/${campaign.id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create campaign');
    },
  });

  // Auto-save draft functionality
  const saveDraftMutation = useMutation({
    mutationFn: async (data: Partial<CampaignFormData>) => {
      const draftData = {
        ...data,
        status: 'draft',
        id: draftId,
      };
      
      if (draftId) {
        const response = await apiClient.put(`/campaigns/drafts/${draftId}`, draftData);
        return response.data;
      } else {
        const response = await apiClient.post('/campaigns/drafts', draftData);
        return response.data;
      }
    },
    onSuccess: (draft) => {
      if (!draftId) {
        setDraftId(draft.id);
      }
      console.log('Draft saved successfully');
    },
    onError: (error: any) => {
      console.error('Failed to save draft:', error);
    },
  });

  // AI suggestion functionality
  const generateAISuggestionMutation = useMutation({
    mutationFn: async ({ step, currentData }: { step: number; currentData: any }) => {
      const response = await apiClient.post('/ai/campaign-suggestions', {
        step,
        currentData,
        platform: currentData.platform,
        objective: currentData.objective,
        aiMode: currentData.aiMode,
      });
      return response.data;
    },
    onSuccess: (response) => {
      // Apply AI suggestions to form
      console.log('AI suggestions received:', response);
      const suggestions = response.data?.suggestions || {};
      
      // Apply suggestions based on the current step
      Object.entries(suggestions).forEach(([key, value]) => {
        if (typeof value === 'string' || typeof value === 'number') {
          console.log(`Setting ${key} to:`, value);
          form.setValue(key as any, value);
        }
      });
      
      // Special handling for audience targeting data
      if (suggestions.targeting) {
        const targeting = suggestions.targeting;
        console.log('Applying audience targeting:', targeting);
        
        // Set audience size fields
        if (targeting.estimatedAudienceSize) {
          console.log(`Setting estimatedAudienceSize to:`, targeting.estimatedAudienceSize);
          form.setValue('estimatedAudienceSize', targeting.estimatedAudienceSize);
        }
        if (targeting.audienceSize) {
          console.log(`Setting audienceSize to:`, targeting.audienceSize);
          form.setValue('audienceSize', targeting.audienceSize);
        }
        
        // Set other targeting fields
        if (targeting.ageRange) {
          form.setValue('ageRange', targeting.ageRange);
        }
        if (targeting.locations) {
          form.setValue('locations', targeting.locations);
        }
        if (targeting.interests) {
          form.setValue('interests', targeting.interests);
        }
        if (targeting.behaviors) {
          form.setValue('behaviors', targeting.behaviors);
        }
      }
      
      // Trigger form validation after applying suggestions
      form.trigger();
      toast.success('AI suggestions applied!');
    },
    onError: (error: any) => {
      toast.error('Failed to generate AI suggestions');
      console.error('AI suggestion error:', error);
    },
  });

  // Validate current step whenever form data changes
  useEffect(() => {
    const subscription = form.watch((data: any) => {
      const errors = validateStep(activeStep, data);
      setStepErrors(prev => ({ ...prev, [activeStep]: errors }));
    });
    return () => subscription.unsubscribe();
  }, [activeStep, form]);

  // Validate current step when step changes
  useEffect(() => {
    const currentData = form.getValues();
    const errors = validateStep(activeStep, currentData);
    setStepErrors(prev => ({ ...prev, [activeStep]: errors }));
  }, [activeStep, form]);

  // Auto-save draft every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const currentData = form.getValues();
      if (currentData.name || currentData.platform || currentData.objective) {
        saveDraftMutation.mutate(currentData);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [form, saveDraftMutation]);

  // Set AI mode and Smart Wizard mode when aiMode changes
  useEffect(() => {
    const subscription = form.watch((data: any) => {
      if (data.aiMode) {
        setIsAIMode(data.aiMode === 'ai-generate');
        setUseSmartWizard(data.useSmartWizard === true);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const handleNext = async () => {
    const currentData = form.getValues();
    const errors = validateStep(activeStep, currentData);
    
    if (errors.length > 0) {
      setStepErrors(prev => ({ ...prev, [activeStep]: errors }));
      return;
    }
    
    setStepErrors(prev => ({ ...prev, [activeStep]: [] }));
    
    // Save draft before proceeding
    saveDraftMutation.mutate(currentData);
    
    // Generate AI suggestions for next step if in AI mode
    if (isAIMode && activeStep < steps.length - 2) {
      await generateAISuggestionsForNextStep(activeStep + 1, currentData);
    }
    
    if (activeStep < steps.length - 1) {
      setActiveStep(prev => prev + 1);
    }
  };

  const generateAISuggestionsForNextStep = async (nextStep: number, currentData: any) => {
    setIsGeneratingAI(true);
    try {
      console.log('Generating AI suggestions with data:', { nextStep, currentData });
      await generateAISuggestionMutation.mutateAsync({
        step: nextStep,
        currentData: {
          ...currentData,
          platform: currentData.platform || 'facebook', // Default fallback
          objective: currentData.objective || 'brand_awareness', // Default fallback
        },
      });
    } catch (error) {
      console.error('Failed to generate AI suggestions for next step:', error);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };


  const handleSubmit = async (data: CampaignFormData) => {
    setIsSubmitting(true);
    try {
      // Transform form data to API format
      const campaignData: CampaignCreateData = {
        name: data.name,
        description: data.description,
        platform: data.platform,
        objective: data.objective as any,
        budget: data.budget,
        dailyBudget: data.dailyBudget,
        startDate: data.startDate || new Date().toISOString().split('T')[0],
        endDate: data.endDate,
        teamId: data.teamId || undefined,
        assignedTo: data.assignedTo || undefined,
        tags: data.tags,
      };

      await createCampaignMutation.mutateAsync(campaignData);
    } catch (error) {
      console.error('Campaign creation failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return <NewAISelectionStep />;
      case 1:
        return <NewPlatformSelectionStep />;
      case 2:
        return <NewObjectiveStep />;
      case 3:
        return <NewBudgetStep />;
      case 4:
        return <ReviewStep onEditStep={(step) => setActiveStep(step)} />;
      case 5:
        return <ThankYouStep onGoToDashboard={() => {
          onComplete?.(null);
          onCancel?.();
        }} />;
      default:
        return <NewAISelectionStep />;
    }
  };

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;

  if (!open) return null;

  // If Smart Campaign Wizard is selected, render it instead of the traditional wizard
  if (useSmartWizard) {
    return (
      <SmartCampaignWizard
        open={open}
        onComplete={onComplete}
        onCancel={onCancel}
        onClose={onClose}
      />
    );
  }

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
        zIndex: 9999,
        p: 2,
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1200,
          height: '90vh',
          borderRadius: 3,
          overflow: 'hidden',
          display: 'flex',
          bgcolor: 'white',
          boxShadow: 24,
        }}
      >
        {/* Left Panel - Dark with Illustration */}
        <Box
          sx={{
            width: '45%',
            bgcolor: '#2c3e50',
            color: 'white',
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          {/* Logo/Brand */}
          <Box>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
              AdSellers
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              — we are caring about your campaigns
            </Typography>
          </Box>

          {/* Illustration Area */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              py: 4,
            }}
          >
            {/* Placeholder for illustration - you can add SVG or image here */}
            <Box
              sx={{
                width: 200,
                height: 200,
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="h6" sx={{ opacity: 0.6 }}>
                Campaign Wizard
              </Typography>
            </Box>
          </Box>

          {/* Sign in link */}
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              Already have an account?{' '}
              <Typography component="span" sx={{ color: '#ff9500', cursor: 'pointer' }}>
                Sign in here
              </Typography>
            </Typography>
          </Box>
        </Box>

        {/* Right Panel - White with Content */}
        <Box
          sx={{
            width: '55%',
            bgcolor: 'white',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header with Close Button */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3, pb: 1 }}>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
              Create Campaign
            </Typography>
            <IconButton 
              onClick={onClose || onCancel}
              sx={{ 
                color: '#666',
                '&:hover': { 
                  color: '#333',
                  backgroundColor: 'rgba(0,0,0,0.04)' 
                }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Progress Indicators */}
          <Box sx={{ p: 3, pt: 1, pb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              {steps.map((step, index) => (
                <React.Fragment key={step}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: index <= activeStep ? '#ff9500' : '#e0e0e0',
                    }}
                  />
                  {index < steps.length - 1 && (
                    <Box
                      sx={{
                        width: 40,
                        height: 2,
                        bgcolor: index < activeStep ? '#ff9500' : '#e0e0e0',
                        mx: 1,
                      }}
                    />
                  )}
                </React.Fragment>
              ))}
            </Box>
          </Box>

          {/* Content Area */}
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              px: 4,
              py: 2,
            }}
          >
            <FormProvider {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit as any)}>
                {renderStepContent(activeStep)}
                
                {stepErrors[activeStep]?.length > 0 && (
                  <Alert severity="error" sx={{ mt: 3, mb: 2 }}>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {stepErrors[activeStep].map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </Alert>
                )}
              </form>
            </FormProvider>
          </Box>

          {/* Footer Navigation */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              p: 4,
              pt: 2,
            }}
          >
            <Button
              variant="outlined"
              onClick={handleBack}
              disabled={isFirstStep}
              sx={{
                borderColor: '#e0e0e0',
                color: '#666',
                '&:hover': {
                  borderColor: '#ccc',
                },
              }}
            >
              BACK
            </Button>
            
            {isLastStep ? (
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting || stepErrors[activeStep]?.length > 0}
                onClick={form.handleSubmit(handleSubmit as any)}
                sx={{
                  bgcolor: '#2c3e50',
                  color: 'white',
                  px: 4,
                  '&:hover': {
                    bgcolor: '#34495e',
                  },
                }}
              >
                {isSubmitting ? 'CREATING...' : 'LAUNCH CAMPAIGN'}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={stepErrors[activeStep]?.length > 0 || isGeneratingAI}
                sx={{
                  bgcolor: '#f39c12',
                  color: 'white',
                  px: 4,
                  '&:hover': {
                    bgcolor: '#e6850e',
                  },
                }}
              >
                {isGeneratingAI ? 'GENERATING AI...' : 'NEXT STEP'}
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default CampaignWizard;