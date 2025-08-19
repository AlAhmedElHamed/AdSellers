import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { motion } from 'framer-motion';
import { 
  Zap, 
  Settings, 
  RefreshCw, 
  CheckCircle, 
  Edit3, 
  Sparkles,
  DollarSign,
  Calendar,
  Target,
  Users,
  TrendingUp,
  AlertTriangle,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { SmartCampaignFormData } from '../validation/smartCampaignValidation';
import { EditPlanWizard } from './EditPlanWizard';
import { GenerateAlternativeWizard } from '../../GenerateAlternativeWizard';

interface DecisionStepProps {
  onNext: () => void;
  recommendations: any;
  onDecisionChange: (decision: string, customizations?: any) => void;
  analysisData?: any;
}

export const DecisionStep: React.FC<DecisionStepProps> = ({
  onNext,
  recommendations,
  onDecisionChange,
  analysisData,
}) => {
  const { register, watch, setValue, formState: { errors } } = useFormContext<SmartCampaignFormData>();
  const [selectedDecision, setSelectedDecision] = useState<string | null>(null);
  const [showCustomization, setShowCustomization] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [showEditPlanWizard, setShowEditPlanWizard] = useState(false);
  const [showGenerateAlternativeWizard, setShowGenerateAlternativeWizard] = useState(false);

  const decision = watch('decision');
  const campaignName = watch('campaignName');
  const customBudget = watch('customBudget');
  const selectedPlatform = watch('selectedPlatform');
  const alternativeFocus = watch('alternativeFocus');

  const handleDecisionSelect = (decisionType: string) => {
    setSelectedDecision(decisionType);
    setValue('decision', decisionType as any);
    
    // Reset customization states
    setShowCustomization(false);
    setShowAlternatives(false);
    
    // Show appropriate customization panel
    if (decisionType === 'customize') {
      setShowEditPlanWizard(true);
      // Pre-fill with recommendation values
      setValue('campaignName', recommendations?.campaign_name);
      setValue('customBudget', recommendations?.recommended_budget);
      setValue('selectedPlatform', recommendations?.primary_platform);
    } else if (decisionType === 'generate-alternative') {
      setShowGenerateAlternativeWizard(true);
    }
    
    onDecisionChange(decisionType);
  };

  const handleCustomizationChange = () => {
    const customizations = {
      campaign_name: campaignName,
      budget: customBudget,
      platform: selectedPlatform,
    };
    onDecisionChange('customize', customizations);
  };

  const handleAlternativeChange = () => {
    const alternativeSettings = {
      focus: alternativeFocus,
    };
    onDecisionChange('generate-alternative', alternativeSettings);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const decisionOptions = [
    {
      id: 'apply-all',
      title: 'Apply All Recommendations',
      description: 'Use all AI suggestions as-is for fastest setup',
      icon: Zap,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      benefits: [
        'Fastest campaign launch',
        'AI-optimized settings',
        'Proven performance patterns',
        'No manual configuration needed'
      ],
      timeToLaunch: '2 minutes',
      complexity: 'Simple',
    },
    {
      id: 'customize',
      title: 'Customize Recommendations',
      description: 'Modify AI suggestions to match your preferences',
      icon: Settings,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      benefits: [
        'Tailored to your needs',
        'Full control over settings',
        'AI guidance with flexibility',
        'Perfect balance of automation and control'
      ],
      timeToLaunch: '5-10 minutes',
      complexity: 'Moderate',
    },
    {
      id: 'generate-alternative',
      title: 'Generate Alternative Strategy',
      description: 'Create different campaign approaches to compare',
      icon: RefreshCw,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      benefits: [
        'Multiple strategy options',
        'Risk level comparison',
        'Performance predictions',
        'Data-driven decision making'
      ],
      timeToLaunch: '3-5 minutes',
      complexity: 'Advanced',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Choose Your Approach</h2>
        <p className="text-muted-foreground">
          How would you like to proceed with your campaign creation?
        </p>
      </div>

      {/* Current Recommendations Summary */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-500" />
            Current AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Budget</span>
              </div>
              <p className="text-lg font-bold">{formatCurrency(recommendations?.recommended_budget || 1000)}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">Platform</span>
              </div>
              <Badge variant="outline">
                {recommendations?.primary_platform?.replace('-', ' ').toUpperCase() || 'Facebook Ads'}
              </Badge>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-purple-500" />
                <span className="text-sm font-medium">Expected ROAS</span>
              </div>
              <p className="text-lg font-bold">{recommendations?.performance_predictions?.estimated_roas || 4.2}x</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium">Est. Reach</span>
              </div>
              <p className="text-lg font-bold">{(recommendations?.performance_predictions?.estimated_reach || 50000).toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Decision Options */}
      <div className="grid gap-4">
        {decisionOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = selectedDecision === option.id;
          
          return (
            <motion.div
              key={option.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card 
                className={`cursor-pointer transition-all duration-200 ${
                  isSelected 
                    ? `${option.borderColor} border-2 ${option.bgColor}` 
                    : 'hover:border-gray-300 border-gray-200'
                }`}
                onClick={() => handleDecisionSelect(option.id)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${option.bgColor}`}>
                        <Icon className={`h-6 w-6 ${option.color}`} />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{option.title}</CardTitle>
                        <CardDescription>{option.description}</CardDescription>
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Benefits</h4>
                      <ul className="space-y-1">
                        {option.benefits.map((benefit, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                            <div className="w-1 h-1 bg-gray-400 rounded-full" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium">Time to Launch:</span>
                        <p className="text-sm text-muted-foreground">{option.timeToLaunch}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Complexity:</span>
                        <Badge variant="outline" className="ml-2">
                          {option.complexity}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Enhanced Edit Plan Wizard */}
      {showEditPlanWizard && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-500" />
                Enhanced Edit Plan Wizard
              </CardTitle>
              <CardDescription>
                AI-powered guided wizard with real-time impact predictions and smart suggestions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EditPlanWizard
                originalPlan={{
                  campaign_name: recommendations?.campaign_name,
                  recommended_budget: recommendations?.recommended_budget,
                  primary_platform: recommendations?.primary_platform,
                  performance_predictions: recommendations?.performance_predictions
                }}
                recommendations={recommendations}
                onSave={(editedPlan) => {
                  // Apply the edited plan to the form
                  if (editedPlan.campaignName) setValue('campaignName', editedPlan.campaignName);
                  if (editedPlan.customBudget) setValue('customBudget', editedPlan.customBudget);
                  if (editedPlan.selectedPlatform) setValue('selectedPlatform', editedPlan.selectedPlatform);
                  if (editedPlan.campaignDescription) setValue('campaignDescription', editedPlan.campaignDescription);
                  
                  // Notify parent component
                  onDecisionChange('customize', editedPlan);
                  
                  // Close the wizard
                  setShowEditPlanWizard(false);
                  setShowCustomization(true);
                }}
                onCancel={() => {
                  setShowEditPlanWizard(false);
                  setSelectedDecision(null);
                  setValue('decision', null as any);
                }}
              />
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Basic Customization Panel (Fallback) */}
      {showCustomization && !showEditPlanWizard && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Edit3 className="h-5 w-5" />
                Quick Customization
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowCustomization(false);
                    setShowEditPlanWizard(true);
                  }}
                  className="ml-auto"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Use Enhanced Wizard
                </Button>
              </CardTitle>
              <CardDescription>
                Basic modifications or use the enhanced wizard for AI-powered guidance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="basic" className="w-full">
                <TabsList>
                  <TabsTrigger value="basic">Basic Settings</TabsTrigger>
                  <TabsTrigger value="targeting">Targeting</TabsTrigger>
                  <TabsTrigger value="creative">Creative</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="campaignName">Campaign Name</Label>
                      <Input
                        id="campaignName"
                        {...register('campaignName')}
                        placeholder="Enter campaign name"
                        onChange={handleCustomizationChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="customBudget">Budget ($)</Label>
                      <Input
                        id="customBudget"
                        type="number"
                        {...register('customBudget', { valueAsNumber: true })}
                        placeholder="1000"
                        onChange={handleCustomizationChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="selectedPlatform">Platform</Label>
                      <Select 
                        value={selectedPlatform} 
                        onValueChange={(value) => {
                          setValue('selectedPlatform', value);
                          handleCustomizationChange();
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select platform" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="facebook-ads">Facebook Ads</SelectItem>
                          <SelectItem value="google-ads">Google Ads</SelectItem>
                          <SelectItem value="instagram-ads">Instagram Ads</SelectItem>
                          <SelectItem value="linkedin-ads">LinkedIn Ads</SelectItem>
                          <SelectItem value="twitter-ads">Twitter Ads</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="campaignDescription">Campaign Description</Label>
                    <Textarea
                      id="campaignDescription"
                      {...register('campaignDescription')}
                      placeholder="Describe your campaign goals and approach"
                      rows={3}
                      onChange={handleCustomizationChange}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="targeting" className="space-y-4">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Advanced targeting options will be available in the next step. Current AI recommendations will be used as a starting point.
                    </AlertDescription>
                  </Alert>
                </TabsContent>

                <TabsContent value="creative" className="space-y-4">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Creative customization options will be available in the next step. AI-generated content will be used as a foundation.
                    </AlertDescription>
                  </Alert>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Generate Alternative Wizard */}
      {showGenerateAlternativeWizard && (
        <GenerateAlternativeWizard
          open={showGenerateAlternativeWizard}
          originalStrategy={recommendations}
          analysisData={analysisData}
          onSelect={(selectedAlternative) => {
            onDecisionChange('generate-alternative', selectedAlternative);
            setShowGenerateAlternativeWizard(false);
          }}
          onCancel={() => {
            setShowGenerateAlternativeWizard(false);
            setSelectedDecision(null);
            setValue('decision', null as any);
          }}
          onClose={() => {
            setShowGenerateAlternativeWizard(false);
          }}
        />
      )}

      {/* Next Button */}
      {selectedDecision && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-end"
        >
          <Button onClick={onNext} size="lg" className="min-w-[120px]">
            <CheckCircle className="h-4 w-4 mr-2" />
            Continue to Review
          </Button>
        </motion.div>
      )}
    </div>
  );
};