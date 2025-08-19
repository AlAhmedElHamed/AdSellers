import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  Edit, 
  DollarSign, 
  Calendar, 
  Target, 
  Users, 
  TrendingUp,
  Rocket,
  Clock,
  AlertCircle,
  Eye,
  Settings,
  Sparkles,
  BarChart3,
  Lightbulb
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { SmartCampaignFormData } from '../validation/smartCampaignValidation';

interface SmartReviewStepProps {
  onNext: () => void;
  onEdit: (step: number) => void;
  recommendations: any;
  businessAnalysis: any;
  decision: string;
  customizations?: any;
}

export const SmartReviewStep: React.FC<SmartReviewStepProps> = ({
  onNext,
  onEdit,
  recommendations,
  businessAnalysis,
  decision,
  customizations,
}) => {
  const { watch, setValue } = useFormContext<SmartCampaignFormData>();
  const [launchImmediately, setLaunchImmediately] = useState(true);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const finalReview = watch('finalReview');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getFinalCampaignData = () => {
    switch (decision) {
      case 'apply-all':
        return {
          name: recommendations?.campaign_name,
          description: recommendations?.campaign_description,
          budget: recommendations?.recommended_budget,
          platform: recommendations?.primary_platform,
          targeting: recommendations?.targeting,
          creative: recommendations?.creative_suggestions,
          performance: recommendations?.performance_predictions,
        };
      case 'customize':
        return {
          name: customizations?.campaign_name || recommendations?.campaign_name,
          description: customizations?.campaign_description || recommendations?.campaign_description,
          budget: customizations?.budget || recommendations?.recommended_budget,
          platform: customizations?.platform || recommendations?.primary_platform,
          targeting: customizations?.targeting || recommendations?.targeting,
          creative: customizations?.creative || recommendations?.creative_suggestions,
          performance: recommendations?.performance_predictions,
        };
      case 'generate-alternative':
        // This would contain alternative strategy data
        return {
          name: `Alternative ${recommendations?.campaign_name}`,
          description: `${customizations?.focus} strategy campaign`,
          budget: recommendations?.recommended_budget,
          platform: recommendations?.primary_platform,
          targeting: recommendations?.targeting,
          creative: recommendations?.creative_suggestions,
          performance: recommendations?.performance_predictions,
        };
      default:
        return recommendations;
    }
  };

  const campaignData = getFinalCampaignData();

  const getDecisionBadge = () => {
    switch (decision) {
      case 'apply-all':
        return <Badge className="bg-green-100 text-green-800">AI Optimized</Badge>;
      case 'customize':
        return <Badge className="bg-blue-100 text-blue-800">Customized</Badge>;
      case 'generate-alternative':
        return <Badge className="bg-purple-100 text-purple-800">Alternative Strategy</Badge>;
      default:
        return null;
    }
  };

  const handleLaunch = () => {
    setValue('finalReview', {
      approved: true,
      launch_immediately: launchImmediately,
      notes: '',
    });
    onNext();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Review & Launch</h2>
        <p className="text-muted-foreground">
          Review your campaign details and launch when ready
        </p>
      </div>

      {/* Campaign Overview */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-500" />
              <div>
                <CardTitle className="text-xl">{campaignData?.name}</CardTitle>
                <CardDescription className="text-base">
                  {campaignData?.description}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getDecisionBadge()}
              <Button variant="outline" size="sm" onClick={() => onEdit(2)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-green-500" />
                <span className="font-medium">Budget</span>
              </div>
              <p className="text-2xl font-bold">{formatCurrency(campaignData?.budget || 1000)}</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-500" />
                <span className="font-medium">Platform</span>
              </div>
              <Badge variant="outline" className="text-sm">
                {campaignData?.platform?.replace('-', ' ').toUpperCase() || 'Facebook Ads'}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-purple-500" />
                <span className="font-medium">Expected ROAS</span>
              </div>
              <p className="text-2xl font-bold">{campaignData?.performance?.estimated_roas || 4.2}x</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-orange-500" />
                <span className="font-medium">Est. Reach</span>
              </div>
              <p className="text-2xl font-bold">{formatNumber(campaignData?.performance?.estimated_reach || 50000)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Review */}
      <Tabs defaultValue="summary" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="targeting">Targeting</TabsTrigger>
          <TabsTrigger value="creative">Creative</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        {/* Summary Tab */}
        <TabsContent value="summary" className="space-y-4">
          <div className="grid gap-4">
            {/* Business Analysis Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Business Analysis
                  <Button variant="ghost" size="sm" onClick={() => onEdit(0)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <span className="text-sm font-medium">Business Type:</span>
                    <p className="text-sm text-muted-foreground">{businessAnalysis?.business_type}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Industry:</span>
                    <p className="text-sm text-muted-foreground">{businessAnalysis?.industry}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Confidence Score:</span>
                    <Badge variant="default">
                      {Math.round((businessAnalysis?.confidence_score || 0.85) * 100)}%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Decision Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Campaign Approach
                  <Button variant="ghost" size="sm" onClick={() => onEdit(2)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Selected Approach:</span>
                    {getDecisionBadge()}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {decision === 'apply-all' && 'Using all AI recommendations for optimal performance'}
                    {decision === 'customize' && 'AI recommendations customized to your preferences'}
                    {decision === 'generate-alternative' && `Alternative ${customizations?.focus} strategy approach`}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Targeting Tab */}
        <TabsContent value="targeting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Targeting Strategy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Demographics</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">
                    Age: {campaignData?.targeting?.demographics?.age_range || '25-54'}
                  </Badge>
                  <Badge variant="outline">
                    Gender: {campaignData?.targeting?.demographics?.gender || 'All'}
                  </Badge>
                  <Badge variant="outline">
                    Income: {campaignData?.targeting?.demographics?.income_level || 'Middle+'}
                  </Badge>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Interests</h4>
                <div className="flex flex-wrap gap-2">
                  {campaignData?.targeting?.interests?.slice(0, 6).map((interest: string, index: number) => (
                    <Badge key={index} variant="secondary">{interest}</Badge>
                  )) || (
                    <Badge variant="secondary">Business & Industry</Badge>
                  )}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Locations</h4>
                <div className="flex flex-wrap gap-2">
                  {campaignData?.targeting?.locations?.map((location: string, index: number) => (
                    <Badge key={index} variant="outline">{location}</Badge>
                  )) || (
                    <Badge variant="outline">United States</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Creative Tab */}
        <TabsContent value="creative" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Creative Assets
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Headlines</h4>
                <div className="space-y-2">
                  {campaignData?.creative?.headlines?.slice(0, 3).map((headline: string, index: number) => (
                    <div key={index} className="p-3 bg-muted rounded-lg">
                      <p className="font-medium">{headline}</p>
                    </div>
                  )) || (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="font-medium">Transform Your Business Today</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Call-to-Actions</h4>
                <div className="flex flex-wrap gap-2">
                  {campaignData?.creative?.ctas?.map((cta: string, index: number) => (
                    <Badge key={index} variant="default">{cta}</Badge>
                  )) || (
                    <>
                      <Badge variant="default">Get Started</Badge>
                      <Badge variant="default">Learn More</Badge>
                      <Badge variant="default">Contact Us</Badge>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Performance Predictions
              </CardTitle>
              <CardDescription>
                Expected campaign performance based on AI analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <span className="text-sm font-medium">Estimated Reach</span>
                  <p className="text-xl font-bold">{formatNumber(campaignData?.performance?.estimated_reach || 50000)}</p>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium">Expected Clicks</span>
                  <p className="text-xl font-bold">{formatNumber(campaignData?.performance?.estimated_clicks || 2500)}</p>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium">Projected Conversions</span>
                  <p className="text-xl font-bold">{formatNumber(campaignData?.performance?.estimated_conversions || 125)}</p>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium">Click-Through Rate</span>
                  <p className="text-xl font-bold">{formatPercentage(campaignData?.performance?.estimated_ctr || 5.0)}</p>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium">Cost Per Click</span>
                  <p className="text-xl font-bold">{formatCurrency(campaignData?.performance?.estimated_cpc || 0.40)}</p>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium">Return on Ad Spend</span>
                  <p className="text-xl font-bold">{campaignData?.performance?.estimated_roas || 4.2}x</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Launch Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5" />
            Launch Options
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="launch-immediately" 
                checked={launchImmediately}
                onCheckedChange={setLaunchImmediately}
              />
              <Label htmlFor="launch-immediately" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Launch campaign immediately after creation
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="agree-terms" 
                checked={agreedToTerms}
                onCheckedChange={setAgreedToTerms}
              />
              <Label htmlFor="agree-terms" className="text-sm">
                I agree to the campaign terms and understand the budget will be charged to my account
              </Label>
            </div>
          </div>

          {!launchImmediately && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Campaign will be created as a draft. You can launch it manually from the campaigns dashboard.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Launch Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleLaunch} 
          size="lg" 
          className="min-w-[160px]"
          disabled={!agreedToTerms}
        >
          <Rocket className="h-4 w-4 mr-2" />
          {launchImmediately ? 'Create & Launch Campaign' : 'Create Campaign'}
        </Button>
      </div>
    </div>
  );
};