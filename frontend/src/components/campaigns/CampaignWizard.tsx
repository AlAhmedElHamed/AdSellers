import React, { useState } from 'react';
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  Paper,
  Container,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { CampaignCreateData, CampaignPlatform, CampaignObjective } from '../../types/campaign';
import { apiClient } from '../../services/api';
import { queryKeys } from '../../hooks/useDashboardData';
import {
  campaignFormSchema,
  defaultCampaignFormValues,
  validateStep,
  type CampaignFormData,
} from './validation';

// Step Components
import { BasicInfoStep } from './wizard/BasicInfoStep';
import { PlatformSelectionStep } from './wizard/PlatformSelectionStep';
import { BudgetingStep } from './wizard/BudgetingStep';
import { TargetingStep } from './wizard/TargetingStep';
import { CreativeStep } from './wizard/CreativeStep';
import { ReviewStep } from './wizard/ReviewStep';

const steps = [
  'Basic Information',
  'Platform & Objective',
  'Budget & Schedule',
  'Audience Targeting',
  'Creative Assets',
  'Review & Launch',
];

interface CampaignWizardProps {
  onComplete?: (campaign: any) => void;
  onCancel?: () => void;
  initialData?: Partial<CampaignFormData>;
}

export const CampaignWizard: React.FC<CampaignWizardProps> = ({
  onComplete,
  onCancel,
  initialData,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepErrors, setStepErrors] = useState<Record<number, string[]>>({});
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const methods = useForm<CampaignFormData>({
    resolver: zodResolver(campaignFormSchema),
    mode: 'onChange',
    defaultValues: {
      ...defaultCampaignFormValues,
      ...initialData,
    },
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

  const handleNext = async () => {
    const currentData = methods.getValues();
    const errors = validateStep(activeStep, currentData);
    
    if (errors.length > 0) {
      setStepErrors({ ...stepErrors, [activeStep]: errors });
      return;
    }
    
    setStepErrors({ ...stepErrors, [activeStep]: [] });
    
    if (activeStep === steps.length - 1) {
      const isValid = await methods.trigger();
      if (isValid) {
        methods.handleSubmit(handleSubmit)();
      }
    } else {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleEditStep = (step: number) => {
    setActiveStep(step);
  };

  const handleSubmit = async (data: CampaignFormData) => {
    setIsSubmitting(true);
    try {
      // Transform form data to API format
      const campaignData: CampaignCreateData = {
        name: data.name,
        description: data.description,
        platform: data.platform,
        objective: data.objective,
        budget: data.budget,
        dailyBudget: data.dailyBudget,
        startDate: data.startDate,
        endDate: data.endDate,
        teamId: data.teamId,
        assignedTo: data.assignedTo,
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
        return <BasicInfoStep />;
      case 1:
        return <PlatformSelectionStep />;
      case 2:
        return <BudgetingStep />;
      case 3:
        return <TargetingStep />;
      case 4:
        return <CreativeStep />;
      case 5:
        return <ReviewStep onEditStep={handleEditStep} />;
      default:
        return <div>Unknown step</div>;
    }
  };

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={2} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Create New Campaign
        </Typography>
        
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel error={stepErrors[index]?.length > 0}>
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(handleSubmit)}>
            <Box sx={{ minHeight: 400, mb: 4 }}>
              {renderStepContent(activeStep)}
            </Box>

            {stepErrors[activeStep]?.length > 0 && (
              <Alert severity="error" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Please fix the following issues:
                </Typography>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {stepErrors[activeStep].map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </Alert>
            )}

            {methods.formState.errors.root && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {methods.formState.errors.root.message}
              </Alert>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Box>
                {onCancel && (
                  <Button onClick={onCancel} sx={{ mr: 1 }}>
                    Cancel
                  </Button>
                )}
                <Button
                  disabled={isFirstStep}
                  onClick={handleBack}
                  sx={{ mr: 1 }}
                >
                  Back
                </Button>
              </Box>
              
              <Box>
                {isLastStep ? (
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting || !methods.formState.isValid}
                    startIcon={isSubmitting ? <CircularProgress size={20} /> : null}
                  >
                    {isSubmitting ? 'Creating...' : 'Create Campaign'}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    disabled={!methods.formState.isValid}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </Box>
          </form>
        </FormProvider>
      </Paper>
    </Container>
  );
};

export default CampaignWizard;