import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Target, 
  Settings, 
  Eye, 
  Rocket,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { BusinessAnalysisStep } from './BusinessAnalysisStep';
import { AIRecommendationsStep } from './AIRecommendationsStep';
import { DecisionStep } from './DecisionStep';
import { SmartReviewStep } from './SmartReviewStep';
import { ProgressTrackingStep } from './ProgressTrackingStep';

import { 
  smartCampaignFormSchema,
  getDefaultFormValues,
  getStepProgress,
  getStepTitle,
  validateBusinessAnalysisStep,
  validateAIRecommendationsStep,
  validateDecisionStep,
  validateReviewStep,
  transformFormDataToCampaign,
  type SmartCampaignFormData
} from './smartCampaignValidation';

import type { WizardStep, WizardStepConfig } from './types';

interface SmartCampaignWizardProps {
  onComplete?: (campaignData: any) => void;
  onCancel?: () => void;
  initialData?: Partial<SmartCampaignFormData>;
}

export const SmartCampaignWizard: React.FC<SmartCampaignWizardProps> = ({
  onComplete,
  onCancel,
  initialData,
}) => {
  const [currentStep, setCurrentStep] = useState<WizardStep>('business-analysis');
  const [completedSteps, setCompletedSteps] = useState<Set<WizardStep>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const form = useForm<SmartCampaignFormData>({
    resolver: zodResolver(smartCampaignFormSchema),
    defaultValues: {
      ...getDefaultFormValues(),
      ...initialData,
    },
    mode: 'onChange',
  });

  const { watch, trigger, getValues } = form;
  const formData = watch();

  const steps: WizardStepConfig[] = [
    {
      id: 'business-analysis',
      title: 'Business Analysis',
      description: 'AI analyzes your website and business',
      isCompleted: completedSteps.has('business-analysis'),
      isActive: currentStep === 'business-analysis',
      canSkip: false,
    },
    {
      id: 'ai-recommendations',
      title: 'AI Recommendations',
      description: 'Smart campaign suggestions generated',
      isCompleted: completedSteps.has('ai-recommendations'),
      isActive: currentStep === 'ai-recommendations',
      canSkip: false,
    },
    {
      id: 'decision',
      title: 'Smart Decision',
      description: 'Apply all, customize, or generate alternatives',
      isCompleted: completedSteps.has('decision'),
      isActive: currentStep === 'decision',
      canSkip: false,
    },
    {
      id: 'review',
      title: 'Review & Launch',
      description: 'Final review and campaign launch',
      isCompleted: completedSteps.has('review'),
      isActive: currentStep === 'review',
      canSkip: false,
    },
    {
      id: 'progress',
      title: 'Progress Tracking',
      description: 'Real-time deployment progress',
      isCompleted: completedSteps.has('progress'),
      isActive: currentStep === 'progress',
      canSkip: false,
    },
  ];

  // Auto-save functionality
  useEffect(() => {
    const autoSaveTimer = setTimeout(() => {
      if (formData && Object.keys(formData).length > 0) {
        autoSave();
      }
    }, 2000);

    return () => clearTimeout(autoSaveTimer);
  }, [formData]);

  const autoSave = async () => {
    try {
      setAutoSaveStatus('saving');
      // Simulate auto-save API call
      await new Promise(resolve => setTimeout(resolve, 500));
      localStorage.setItem('smart-campaign-draft', JSON.stringify(formData));
      setAutoSaveStatus('saved');
      
      setTimeout(() => setAutoSaveStatus('idle'), 2000);
    } catch (err) {
      console.error('Auto-save failed:', err);
      setAutoSaveStatus('error');
    }
  };

  const validateCurrentStep = async (): Promise<boolean> => {
    const values = getValues();
    
    switch (currentStep) {
      case 'business-analysis':
        return validateBusinessAnalysisStep(values);
      case 'ai-recommendations':
        return validateAIRecommendationsStep(values);
      case 'decision':
        return validateDecisionStep(values);
      case 'review':
        return validateReviewStep(values);
      default:
        return true;
    }
  };

  const handleNext = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const isValid = await validateCurrentStep();
      
      if (!isValid) {
        setError('Please complete all required fields before proceeding.');
        setIsLoading(false);
        return;
      }

      // Mark current step as completed
      setCompletedSteps(prev => new Set([...prev, currentStep]));

      // Move to next step
      const currentIndex = steps.findIndex(step => step.id === currentStep);
      if (currentIndex < steps.length - 1) {
        setCurrentStep(steps[currentIndex + 1].id);
      }
    } catch (err) {
      console.error('Step validation failed:', err);
      setError('An error occurred while validating the form. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrevious = () => {
    const currentIndex = steps.findIndex(step => step.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id);
    }
  };

  const handleStepClick = (stepId: WizardStep) => {
    const stepIndex = steps.findIndex(step => step.id === stepId);
    const currentIndex = steps.findIndex(step => step.id === currentStep);
    
    // Allow navigation to previous steps or next step if current is completed
    if (stepIndex <= currentIndex || completedSteps.has(currentStep)) {
      setCurrentStep(stepId);
    }
  };

  const handleComplete = async () => {
    try {
      setIsLoading(true);
      const campaignData = transformFormDataToCampaign(getValues());
      
      // Clear auto-saved draft
      localStorage.removeItem('smart-campaign-draft');
      
      if (onComplete) {
        onComplete(campaignData);
      }
    } catch (err) {
      console.error('Campaign creation failed:', err);
      setError('Failed to create campaign. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStepIcon = (step: WizardStepConfig) => {
    if (step.isCompleted) {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
    
    switch (step.id) {
      case 'business-analysis':
        return <Target className="h-5 w-5" />;
      case 'ai-recommendations':
        return <Sparkles className="h-5 w-5" />;
      case 'decision':
        return <Settings className="h-5 w-5" />;
      case 'review':
        return <Eye className="h-5 w-5" />;
      case 'progress':
        return <Rocket className="h-5 w-5" />;
      default:
        return <div className="h-5 w-5" />;
    }
  };

  const currentStepIndex = steps.findIndex(step => step.id === currentStep);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const renderCurrentStep = () => {
    const stepProps = {
      form,
      onNext: handleNext,
      onPrevious: handlePrevious,
      isLoading,
    };

    switch (currentStep) {
      case 'business-analysis':
        return <BusinessAnalysisStep {...stepProps} />;
      case 'ai-recommendations':
        return <AIRecommendationsStep {...stepProps} />;
      case 'decision':
        return <DecisionStep {...stepProps} />;
      case 'review':
        return <SmartReviewStep {...stepProps} />;
      case 'progress':
        return (
          <ProgressTrackingStep 
            campaignData={getValues()}
            onComplete={handleComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="h-6 w-6 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold">Smart Campaign Wizard</h1>
                <p className="text-sm text-muted-foreground">
                  AI-powered campaign creation in minutes
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Auto-save status */}
              <div className="flex items-center gap-2 text-sm">
                {autoSaveStatus === 'saving' && (
                  <>
                    <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                    <span className="text-muted-foreground">Saving...</span>
                  </>
                )}
                {autoSaveStatus === 'saved' && (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-green-600">Saved</span>
                  </>
                )}
                {autoSaveStatus === 'error' && (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span className="text-red-600">Save failed</span>
                  </>
                )}
              </div>
              
              {onCancel && (
                <Button variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
              )}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                Step {currentStepIndex + 1} of {steps.length}
              </span>
              <span className="text-sm text-muted-foreground">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </div>

      {/* Step Navigation */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => handleStepClick(step.id)}
                  disabled={index > currentStepIndex && !completedSteps.has(currentStep)}
                  className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                    step.isActive
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : step.isCompleted
                      ? 'text-green-700 hover:bg-green-50'
                      : 'text-gray-500 hover:bg-gray-50'
                  } ${
                    index > currentStepIndex && !completedSteps.has(currentStep)
                      ? 'opacity-50 cursor-not-allowed'
                      : 'cursor-pointer'
                  }`}
                >
                  {getStepIcon(step)}
                  <div className="text-left">
                    <div className="font-medium text-sm">{step.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {step.description}
                    </div>
                  </div>
                </button>
                
                {index < steps.length - 1 && (
                  <ChevronRight className="h-4 w-4 text-gray-400 mx-2" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderCurrentStep()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Navigation */}
      {currentStep !== 'progress' && (
        <div className="bg-white border-t border-gray-200 px-6 py-4 mt-8">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStepIndex === 0}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            
            <div className="flex items-center gap-3">
              <Badge variant="outline">
                {getStepTitle(currentStep)}
              </Badge>
              
              <Button
                onClick={handleNext}
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : currentStepIndex === steps.length - 2 ? (
                  <>
                    Launch Campaign
                    <Rocket className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};