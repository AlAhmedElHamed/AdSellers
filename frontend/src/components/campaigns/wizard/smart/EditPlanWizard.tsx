import React, { useState, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Edit3,
  Sparkles,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Users,
  Calendar,
  Zap,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  Info,
  Lightbulb,
  BarChart3,
  PieChart,
  Activity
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
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { SmartCampaignFormData } from '../validation/smartCampaignValidation';
import { editPlanAIService, EditPlanAnalysis, ImpactPrediction, SmartSuggestion } from '../../../../services/ai/EditPlanAIService';

interface EditPlanWizardProps {
  originalPlan: any;
  onSave: (editedPlan: any) => void;
  onCancel: () => void;
  recommendations: any;
}

interface AIFeedback {
  suggestion: string;
  reasoning: string[];
  impact: ImpactPrediction[];
  alternatives: string[];
  confidence: number;
}

export const EditPlanWizard: React.FC<EditPlanWizardProps> = ({
  originalPlan,
  onSave,
  onCancel,
  recommendations
}) => {
  const { register, watch, setValue, formState: { errors } } = useFormContext<SmartCampaignFormData>();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAdjustment, setSelectedAdjustment] = useState<string | null>(null);
  const [modifications, setModifications] = useState<any>({});
  const [aiFeedback, setAiFeedback] = useState<AIFeedback | null>(null);
  const [impactPredictions, setImpactPredictions] = useState<ImpactPrediction[]>([]);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [smartSuggestions, setSmartSuggestions] = useState<SmartSuggestion[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<EditPlanAnalysis | null>(null);
  const [isLoadingPredictions, setIsLoadingPredictions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Watch form values for real-time updates
  const campaignName = watch('campaignName');
  const customBudget = watch('customBudget');
  const selectedPlatform = watch('selectedPlatform');
  const campaignDescription = watch('campaignDescription');

  const adjustmentCategories = [
    {
      id: 'campaign-structure',
      title: 'Campaign Structure',
      description: 'Adjust audiences, budgets, and objectives',
      icon: Target,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      items: ['Audience targeting', 'Campaign objectives', 'Budget allocation', 'Platform selection']
    },
    {
      id: 'creative-direction',
      title: 'Creative Direction',
      description: 'Modify messaging, visuals, and CTAs',
      icon: Edit3,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      items: ['Ad copy and headlines', 'Call-to-action buttons', 'Visual style', 'Brand messaging']
    },
    {
      id: 'budget-allocation',
      title: 'Budget Allocation',
      description: 'Optimize platform distribution and daily limits',
      icon: DollarSign,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      items: ['Platform budget split', 'Daily spending limits', 'Bid strategies', 'Cost optimization']
    },
    {
      id: 'timeline-schedule',
      title: 'Timeline & Schedule',
      description: 'Adjust launch dates and optimization phases',
      icon: Calendar,
      color: 'text-orange-500',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      items: ['Launch timeline', 'Optimization schedule', 'Seasonal adjustments', 'Performance reviews']
    }
  ];

  // Generate AI feedback based on modifications
  const generateAIFeedback = async (adjustmentType: string, changes: any) => {
    setIsGeneratingFeedback(true);
    setError(null);
    
    try {
      const formData = watch();
      const analysisData = {
        originalPlan,
        modifications: { ...modifications, ...changes },
        adjustmentType,
        formData
      };
      
      const analysis = await editPlanAIService.analyzeEditPlan(analysisData);
      setAiAnalysis(analysis);
      
      // Convert analysis to feedback format
      const feedback: AIFeedback = {
        suggestion: analysis.suggestions[0]?.description || 'No suggestions available',
        reasoning: analysis.suggestions[0]?.reasoning || [],
        impact: analysis.impactPredictions,
        alternatives: analysis.suggestions.slice(1).map(s => s.description),
        confidence: analysis.confidence
      };
      
      setAiFeedback(feedback);
      setImpactPredictions(analysis.impactPredictions);
      setSmartSuggestions(analysis.suggestions);
    } catch (err) {
      console.error('Error generating AI feedback:', err);
      setError('Failed to generate AI feedback. Please try again.');
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  // Mock data functions removed - now using real AI service

  const generateImpactPredictions = async (type: string, changes: any): Promise<void> => {
    setIsLoadingPredictions(true);
    setError(null);
    
    try {
      const formData = watch();
      const predictionData = {
        originalPlan,
        modifications: { ...modifications, ...changes },
        adjustmentType: type,
        formData
      };
      
      const predictions = await editPlanAIService.generateImpactPredictions(predictionData);
      setImpactPredictions(predictions);
    } catch (err) {
      console.error('Error generating impact predictions:', err);
      setError('Failed to generate impact predictions. Please try again.');
    } finally {
      setIsLoadingPredictions(false);
    }
  };

  const applySuggestion = async (suggestion: SmartSuggestion) => {
    try {
      // Apply the suggestion to the form
      if (suggestion.changes) {
        Object.entries(suggestion.changes).forEach(([field, value]) => {
          setValue(field as any, value);
          handleModificationChange(field, value);
        });
      }
      
      // Generate new AI feedback after applying suggestion
      if (selectedAdjustment) {
        await generateAIFeedback(selectedAdjustment, suggestion.changes || {});
      }
    } catch (err) {
      console.error('Error applying suggestion:', err);
      setError('Failed to apply suggestion. Please try again.');
    }
  };

  const onCancel = () => {
    // Reset modifications and go back
    setModifications({});
    setCurrentStep(0);
    onBack();
  };

  const onSave = (finalPlan: any) => {
    // Apply all modifications to the form
    Object.entries(finalPlan).forEach(([field, value]) => {
      setValue(field as any, value);
    });
    
    // Complete the wizard
    onComplete(finalPlan);
  };

  const handleAdjustmentSelect = (categoryId: string) => {
    setSelectedAdjustment(categoryId);
    setCurrentStep(2);
    generateAIFeedback(categoryId, {});
  };

  const handleModificationChange = (field: string, value: any) => {
    const newModifications = { ...modifications, [field]: value };
    setModifications(newModifications);
    
    if (selectedAdjustment) {
      // Debounce AI feedback generation
      const timeoutId = setTimeout(() => {
        generateAIFeedback(selectedAdjustment, { [field]: value });
      }, 500);
      
      return () => clearTimeout(timeoutId);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getChangeIcon = (change: number) => {
    return change >= 0 ? TrendingUp : TrendingDown;
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-6">
      <div className="flex items-center space-x-4">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep >= step 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>
              {currentStep > step ? <CheckCircle className="h-4 w-4" /> : step}
            </div>
            {step < 3 && (
              <div className={`w-12 h-0.5 mx-2 ${
                currentStep > step ? 'bg-blue-500' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">What would you like to adjust?</h2>
        <p className="text-muted-foreground">
          Select the area you'd like to modify and I'll provide smart suggestions
        </p>
      </div>

      <div className="grid gap-4">
        {adjustmentCategories.map((category) => {
          const Icon = category.icon;
          
          return (
            <motion.div
              key={category.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card 
                className={`cursor-pointer transition-all duration-200 hover:border-gray-300 border-gray-200`}
                onClick={() => handleAdjustmentSelect(category.id)}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${category.bgColor}`}>
                      <Icon className={`h-6 w-6 ${category.color}`} />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{category.title}</CardTitle>
                      <CardDescription>{category.description}</CardDescription>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {category.items.map((item, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );

  const renderStep2 = () => {
    const selectedCategory = adjustmentCategories.find(cat => cat.id === selectedAdjustment);
    if (!selectedCategory) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentStep(1)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <selectedCategory.icon className={`h-5 w-5 ${selectedCategory.color}`} />
            <h2 className="text-xl font-bold">{selectedCategory.title}</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Customization Options */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Edit3 className="h-5 w-5" />
                  Customize Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedAdjustment === 'campaign-structure' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="campaignName">Campaign Name</Label>
                      <Input
                        id="campaignName"
                        value={campaignName || ''}
                        onChange={(e) => {
                          setValue('campaignName', e.target.value);
                          handleModificationChange('campaignName', e.target.value);
                        }}
                        placeholder="Enter campaign name"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="selectedPlatform">Primary Platform</Label>
                      <Select 
                        value={selectedPlatform || ''} 
                        onValueChange={(value) => {
                          setValue('selectedPlatform', value);
                          handleModificationChange('selectedPlatform', value);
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

                    <div className="space-y-2">
                      <Label>Audience Split</Label>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Prospecting</span>
                          <span className="text-sm font-medium">60%</span>
                        </div>
                        <Slider
                          value={[60]}
                          onValueChange={(value) => handleModificationChange('audienceSplit', value[0])}
                          max={100}
                          step={5}
                          className="w-full"
                        />
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Retargeting</span>
                          <span className="text-sm font-medium">40%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedAdjustment === 'budget-allocation' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="customBudget">Total Budget ($)</Label>
                      <Input
                        id="customBudget"
                        type="number"
                        value={customBudget || ''}
                        onChange={(e) => {
                          setValue('customBudget', Number(e.target.value));
                          handleModificationChange('customBudget', Number(e.target.value));
                        }}
                        placeholder="1000"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Platform Budget Distribution</Label>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Meta Ads</span>
                          <span className="text-sm font-medium">60%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Google Ads</span>
                          <span className="text-sm font-medium">40%</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Daily Spending Limit</Label>
                      <div className="flex items-center space-x-2">
                        <Switch />
                        <span className="text-sm">Enable daily limit</span>
                      </div>
                    </div>
                  </div>
                )}

                {selectedAdjustment === 'creative-direction' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="campaignDescription">Campaign Message</Label>
                      <Textarea
                        id="campaignDescription"
                        value={campaignDescription || ''}
                        onChange={(e) => {
                          setValue('campaignDescription', e.target.value);
                          handleModificationChange('campaignDescription', e.target.value);
                        }}
                        placeholder="Describe your campaign message and tone"
                        rows={3}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Call-to-Action Style</Label>
                      <Select onValueChange={(value) => handleModificationChange('ctaStyle', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select CTA style" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="urgent">Urgent ("Limited Time")</SelectItem>
                          <SelectItem value="direct">Direct ("Shop Now")</SelectItem>
                          <SelectItem value="soft">Soft ("Learn More")</SelectItem>
                          <SelectItem value="social">Social Proof ("Join Thousands")</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Creative Focus</Label>
                      <Select onValueChange={(value) => handleModificationChange('creativeFocus', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select creative focus" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="product">Product Features</SelectItem>
                          <SelectItem value="lifestyle">Lifestyle & Benefits</SelectItem>
                          <SelectItem value="testimonial">Customer Testimonials</SelectItem>
                          <SelectItem value="demo">Product Demonstration</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {selectedAdjustment === 'timeline-schedule' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Launch Schedule</Label>
                      <Select onValueChange={(value) => handleModificationChange('launchSchedule', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select launch timing" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="immediate">Launch Immediately</SelectItem>
                          <SelectItem value="weekday">Next Weekday</SelectItem>
                          <SelectItem value="weekend">Next Weekend</SelectItem>
                          <SelectItem value="custom">Custom Date</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Optimization Schedule</Label>
                      <Select onValueChange={(value) => handleModificationChange('optimizationSchedule', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select optimization frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily Reviews</SelectItem>
                          <SelectItem value="weekly">Weekly Optimization</SelectItem>
                          <SelectItem value="biweekly">Bi-weekly Analysis</SelectItem>
                          <SelectItem value="monthly">Monthly Deep Dive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Performance Milestones</Label>
                      <div className="flex items-center space-x-2">
                        <Switch />
                        <span className="text-sm">Enable automated milestone tracking</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - AI Feedback & Impact Predictions */}
          <div className="space-y-4">
            {/* AI Feedback */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-500" />
                  AI Feedback
                  {isGeneratingFeedback && (
                    <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {error && (
                  <Alert className="mb-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                {aiFeedback ? (
                  <div className="space-y-4">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-start gap-2">
                        <Lightbulb className="h-5 w-5 text-blue-500 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-blue-900">AI Suggestion</p>
                          <p className="text-sm text-blue-800 mt-1">{aiFeedback.suggestion}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium mb-2">Reasoning</h4>
                      <ul className="space-y-1">
                        {aiFeedback.reasoning.map((reason, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                            <div className="w-1 h-1 bg-gray-400 rounded-full mt-2" />
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium mb-2">Alternative Approaches</h4>
                      <div className="space-y-1">
                        {aiFeedback.alternatives.map((alt, index) => (
                          <Badge key={index} variant="outline" className="text-xs mr-2 mb-1">
                            {alt}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Confidence:</span>
                      <Progress value={aiFeedback.confidence * 100} className="flex-1 h-2" />
                      <span className="text-sm text-muted-foreground">
                        {Math.round(aiFeedback.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <RefreshCw className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Generating AI feedback...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Impact Predictions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-green-500" />
                  Impact Predictions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingPredictions ? (
                  <div className="text-center py-4">
                    <RefreshCw className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Generating impact predictions...</p>
                  </div>
                ) : impactPredictions.length > 0 ? (
                  <div className="space-y-3">
                    {impactPredictions.map((prediction, index) => {
                      const ChangeIcon = getChangeIcon(prediction.change);
                      
                      return (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="text-sm font-medium">{prediction.metric}</div>
                            <div className="flex items-center gap-1">
                              <ChangeIcon className={`h-4 w-4 ${getChangeColor(prediction.change)}`} />
                              <span className={`text-sm font-medium ${getChangeColor(prediction.change)}`}>
                                {formatPercentage(prediction.changePercent)}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium">
                              {prediction.metric === 'ROAS' ? `${prediction.predictedValue.toFixed(1)}x` :
                               prediction.metric === 'CTR' ? `${prediction.predictedValue.toFixed(1)}%` :
                               prediction.metric === 'CPC' ? formatCurrency(prediction.predictedValue) :
                               Math.round(prediction.predictedValue)}
                            </div>
                            <div className={`text-xs ${getRiskColor(prediction.risk)}`}>
                              {prediction.confidence > 0.8 ? 'High' : prediction.confidence > 0.6 ? 'Medium' : 'Low'} confidence
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Activity className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Impact predictions will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => setCurrentStep(3)} size="lg">
            Review Changes
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </motion.div>
    );
  };

  const renderStep3 = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCurrentStep(2)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h2 className="text-xl font-bold">Review & Apply Changes</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Changes Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Changes Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.keys(modifications).length > 0 ? (
                Object.entries(modifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="text-sm font-medium capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <span className="text-sm text-blue-700">
                      {typeof value === 'string' ? value : JSON.stringify(value)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No changes made yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Final Impact Prediction */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Expected Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Based on your modifications, here's what we predict:
                </AlertDescription>
              </Alert>
              
              {impactPredictions.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {impactPredictions.slice(0, 4).map((prediction, index) => {
                    const isPositive = prediction.change > 0;
                    const colors = [
                      { bg: 'bg-green-50', text: 'text-green-600', label: 'text-green-700' },
                      { bg: 'bg-blue-50', text: 'text-blue-600', label: 'text-blue-700' },
                      { bg: 'bg-purple-50', text: 'text-purple-600', label: 'text-purple-700' },
                      { bg: 'bg-orange-50', text: 'text-orange-600', label: 'text-orange-700' }
                    ];
                    const color = colors[index % colors.length];
                    
                    return (
                      <div key={prediction.metric} className={`text-center p-3 ${color.bg} rounded-lg`}>
                        <div className={`text-2xl font-bold ${color.text}`}>
                          {isPositive ? '+' : ''}{prediction.changePercent.toFixed(1)}%
                        </div>
                        <div className={`text-sm ${color.label}`}>
                          {prediction.metric} {isPositive ? 'Improvement' : 'Reduction'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-400">--</div>
                    <div className="text-sm text-gray-500">No predictions yet</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-400">--</div>
                    <div className="text-sm text-gray-500">Make changes to see</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-400">--</div>
                    <div className="text-sm text-gray-500">impact predictions</div>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-400">--</div>
                    <div className="text-sm text-gray-500">here</div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onCancel}>
          Cancel Changes
        </Button>
        <div className="space-x-2">
          <Button variant="outline" onClick={() => setCurrentStep(2)}>
            Refine Further
          </Button>
          <Button onClick={() => onSave({ ...originalPlan, ...modifications })} size="lg">
            <CheckCircle className="h-4 w-4 mr-2" />
            Apply Changes
          </Button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      {renderStepIndicator()}
      
      <AnimatePresence mode="wait">
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
      </AnimatePresence>
    </div>
  );
};