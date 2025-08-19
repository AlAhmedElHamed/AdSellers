import React, { useState, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Target, 
  DollarSign, 
  Calendar, 
  Users, 
  TrendingUp,
  CheckCircle,
  Loader2,
  RefreshCw,
  Eye,
  BarChart3,
  Lightbulb
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AIServiceManager } from '@/services/ai/AIServiceManager';
import { SmartCampaignFormData } from '../validation/smartCampaignValidation';

interface AIRecommendationsStepProps {
  onNext: () => void;
  businessAnalysis: any;
  onRecommendationsGenerated: (recommendations: any) => void;
}

export const AIRecommendationsStep: React.FC<AIRecommendationsStepProps> = ({
  onNext,
  businessAnalysis,
  onRecommendationsGenerated,
}) => {
  const { setValue, watch } = useFormContext<SmartCampaignFormData>();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStage, setGenerationStage] = useState('');
  const [recommendations, setRecommendations] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const aiRecommendations = watch('aiRecommendations');
  const aiService = new AIServiceManager();

  useEffect(() => {
    if (businessAnalysis && !recommendations) {
      generateRecommendations();
    }
  }, [businessAnalysis]);

  const generateRecommendations = async () => {
    if (!businessAnalysis) return;

    setIsGenerating(true);
    setError(null);
    setGenerationProgress(0);

    try {
      // Stage 1: Campaign Strategy
      setGenerationStage('Developing campaign strategy...');
      setGenerationProgress(20);

      // Stage 2: Platform Selection
      setGenerationStage('Selecting optimal platforms...');
      setGenerationProgress(40);

      // Stage 3: Budget Optimization
      setGenerationStage('Optimizing budget allocation...');
      setGenerationProgress(60);

      // Stage 4: Creative Suggestions
      setGenerationStage('Generating creative suggestions...');
      setGenerationProgress(80);

      // Stage 5: Performance Predictions
      setGenerationStage('Calculating performance predictions...');
      setGenerationProgress(100);

      // Generate comprehensive recommendations
      const campaignRecommendations = await aiService.generateCampaignRecommendations({
        websiteUrl: businessAnalysis.website_url,
        businessType: businessAnalysis.business_type,
        industry: businessAnalysis.industry,
        targetAudience: businessAnalysis.target_audience,
        competitors: businessAnalysis.competitors,
        brandVoice: businessAnalysis.brand_voice,
        budget: 1000, // Default budget
        objective: 'conversion',
      });

      const enhancedRecommendations = {
        ...campaignRecommendations,
        campaign_name: `${businessAnalysis.business_type} Growth Campaign`,
        campaign_description: `AI-optimized campaign for ${businessAnalysis.industry} targeting ${businessAnalysis.target_audience?.primary_demographic || 'your ideal customers'}`,
        recommended_budget: campaignRecommendations.budget_recommendation || 1000,
        primary_platform: campaignRecommendations.recommended_platforms?.[0] || 'facebook-ads',
        targeting: {
          demographics: businessAnalysis.target_audience,
          interests: campaignRecommendations.targeting?.interests || [],
          behaviors: campaignRecommendations.targeting?.behaviors || [],
          locations: campaignRecommendations.targeting?.locations || ['United States'],
        },
        creative_suggestions: {
          headlines: campaignRecommendations.content?.headlines || [
            `Transform Your ${businessAnalysis.business_type} Business`,
            `Discover Premium ${businessAnalysis.industry} Solutions`,
            `Join Thousands of Satisfied Customers`
          ],
          descriptions: campaignRecommendations.content?.descriptions || [
            `Experience the difference with our ${businessAnalysis.industry} expertise`,
            `Trusted by businesses like yours for exceptional results`,
            `Get started today and see immediate improvements`
          ],
          ctas: campaignRecommendations.content?.ctas || [
            'Get Started Now',
            'Learn More',
            'Book a Consultation'
          ],
          visual_themes: ['Professional', 'Modern', 'Trustworthy'],
        },
        performance_predictions: {
          estimated_reach: campaignRecommendations.performance_prediction?.reach || 50000,
          estimated_clicks: campaignRecommendations.performance_prediction?.clicks || 2500,
          estimated_conversions: campaignRecommendations.performance_prediction?.conversions || 125,
          estimated_ctr: campaignRecommendations.performance_prediction?.ctr || 5.0,
          estimated_cpc: campaignRecommendations.performance_prediction?.cpc || 0.40,
          estimated_roas: campaignRecommendations.performance_prediction?.roas || 4.2,
          confidence_level: campaignRecommendations.confidence_score || 0.85,
        },
        optimization_plan: {
          testing_strategy: 'A/B test headlines and visuals',
          optimization_frequency: 'Weekly performance reviews',
          scaling_plan: 'Increase budget by 20% for top-performing ads',
          monitoring_metrics: ['CTR', 'CPC', 'ROAS', 'Conversion Rate'],
        },
        alternatives: [
          {
            name: 'Conservative Approach',
            budget_adjustment: -30,
            focus: 'Brand awareness and trust building',
            risk_level: 'low',
          },
          {
            name: 'Aggressive Growth',
            budget_adjustment: 50,
            focus: 'Maximum reach and conversions',
            risk_level: 'high',
          },
          {
            name: 'Awareness Focus',
            budget_adjustment: 0,
            focus: 'Brand visibility and engagement',
            risk_level: 'medium',
          },
        ],
        generation_timestamp: new Date().toISOString(),
        confidence_score: campaignRecommendations.confidence_score || 0.85,
      };

      setRecommendations(enhancedRecommendations);
      setValue('aiRecommendations', enhancedRecommendations);
      onRecommendationsGenerated(enhancedRecommendations);

    } catch (err) {
      console.error('Recommendation generation failed:', err);
      setError('Failed to generate recommendations. Please try again.');
    } finally {
      setIsGenerating(false);
      setGenerationStage('');
    }
  };

  const handleRegenerate = () => {
    setRecommendations(null);
    generateRecommendations();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">AI Campaign Recommendations</h2>
        <p className="text-muted-foreground">
          Our AI has analyzed your business and created optimized campaign suggestions
        </p>
      </div>

      {/* Generation Progress */}
      {isGenerating && (
        <Card>
          <CardContent className="pt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="font-medium">{generationStage}</span>
              </div>
              <Progress value={generationProgress} className="w-full" />
              <p className="text-sm text-muted-foreground text-center">
                This may take a few moments as we analyze your business and market...
              </p>
            </motion.div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations Display */}
      {recommendations && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Campaign Overview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <CardTitle>Campaign Overview</CardTitle>
                  <Badge variant="default">
                    {Math.round(recommendations.confidence_score * 100)}% Confidence
                  </Badge>
                </div>
                <Button variant="outline" size="sm" onClick={handleRegenerate}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Regenerate
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{recommendations.campaign_name}</h3>
                  <p className="text-muted-foreground">{recommendations.campaign_description}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-500" />
                      <span className="font-medium">Recommended Budget</span>
                    </div>
                    <p className="text-2xl font-bold">{formatCurrency(recommendations.recommended_budget)}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-blue-500" />
                      <span className="font-medium">Primary Platform</span>
                    </div>
                    <Badge variant="outline" className="text-sm">
                      {recommendations.primary_platform.replace('-', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-purple-500" />
                      <span className="font-medium">Expected ROAS</span>
                    </div>
                    <p className="text-2xl font-bold">{recommendations.performance_predictions.estimated_roas}x</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Recommendations */}
          <Tabs defaultValue="performance" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="targeting">Targeting</TabsTrigger>
              <TabsTrigger value="creative">Creative</TabsTrigger>
              <TabsTrigger value="alternatives">Alternatives</TabsTrigger>
            </TabsList>

            {/* Performance Predictions */}
            <TabsContent value="performance" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Performance Predictions
                  </CardTitle>
                  <CardDescription>
                    Expected campaign performance based on your industry and business type
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Estimated Reach</span>
                      <p className="text-xl font-bold">{formatNumber(recommendations.performance_predictions.estimated_reach)}</p>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Expected Clicks</span>
                      <p className="text-xl font-bold">{formatNumber(recommendations.performance_predictions.estimated_clicks)}</p>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Projected Conversions</span>
                      <p className="text-xl font-bold">{formatNumber(recommendations.performance_predictions.estimated_conversions)}</p>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Click-Through Rate</span>
                      <p className="text-xl font-bold">{formatPercentage(recommendations.performance_predictions.estimated_ctr)}</p>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Cost Per Click</span>
                      <p className="text-xl font-bold">{formatCurrency(recommendations.performance_predictions.estimated_cpc)}</p>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm font-medium">Return on Ad Spend</span>
                      <p className="text-xl font-bold">{recommendations.performance_predictions.estimated_roas}x</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Targeting Recommendations */}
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
                        Age: {recommendations.targeting.demographics?.age_range || '25-54'}
                      </Badge>
                      <Badge variant="outline">
                        Gender: {recommendations.targeting.demographics?.gender || 'All'}
                      </Badge>
                      <Badge variant="outline">
                        Income: {recommendations.targeting.demographics?.income_level || 'Middle+'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Interests</h4>
                    <div className="flex flex-wrap gap-2">
                      {recommendations.targeting.interests?.slice(0, 6).map((interest: string, index: number) => (
                        <Badge key={index} variant="secondary">{interest}</Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Locations</h4>
                    <div className="flex flex-wrap gap-2">
                      {recommendations.targeting.locations?.map((location: string, index: number) => (
                        <Badge key={index} variant="outline">{location}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Creative Suggestions */}
            <TabsContent value="creative" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5" />
                    Creative Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Headlines</h4>
                    <div className="space-y-2">
                      {recommendations.creative_suggestions.headlines?.map((headline: string, index: number) => (
                        <div key={index} className="p-3 bg-muted rounded-lg">
                          <p className="font-medium">{headline}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Descriptions</h4>
                    <div className="space-y-2">
                      {recommendations.creative_suggestions.descriptions?.map((description: string, index: number) => (
                        <div key={index} className="p-3 bg-muted rounded-lg">
                          <p className="text-sm">{description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Call-to-Actions</h4>
                    <div className="flex flex-wrap gap-2">
                      {recommendations.creative_suggestions.ctas?.map((cta: string, index: number) => (
                        <Badge key={index} variant="default">{cta}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Alternative Strategies */}
            <TabsContent value="alternatives" className="space-y-4">
              <div className="grid gap-4">
                {recommendations.alternatives?.map((alternative: any, index: number) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="text-lg">{alternative.name}</CardTitle>
                      <CardDescription>{alternative.focus}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <span className="text-sm font-medium">Budget Adjustment:</span>
                            <p className="text-lg font-bold">
                              {alternative.budget_adjustment > 0 ? '+' : ''}
                              {alternative.budget_adjustment}%
                            </p>
                          </div>
                          <div>
                            <span className="text-sm font-medium">Risk Level:</span>
                            <Badge 
                              variant={
                                alternative.risk_level === 'low' ? 'default' :
                                alternative.risk_level === 'medium' ? 'secondary' : 'destructive'
                              }
                            >
                              {alternative.risk_level.toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* Next Button */}
          <div className="flex justify-end">
            <Button onClick={onNext} size="lg" className="min-w-[120px]">
              <Eye className="h-4 w-4 mr-2" />
              Review Recommendations
            </Button>
          </div>
        </motion.div>
      )}

      {/* Error Display */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="text-destructive font-medium">{error}</p>
              <Button onClick={generateRecommendations} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};