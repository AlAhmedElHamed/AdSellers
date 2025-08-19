import React, { useState, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { motion } from 'framer-motion';
import { 
  Globe, 
  Search, 
  TrendingUp, 
  Users, 
  Target, 
  Zap,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AIServiceManager } from '@/services/ai/AIServiceManager';
import { SmartCampaignFormData } from '../validation/smartCampaignValidation';

interface BusinessAnalysisStepProps {
  onNext: () => void;
  onAnalysisComplete: (analysis: any) => void;
}

export const BusinessAnalysisStep: React.FC<BusinessAnalysisStepProps> = ({
  onNext,
  onAnalysisComplete,
}) => {
  const { register, watch, setValue, formState: { errors } } = useFormContext<SmartCampaignFormData>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStage, setAnalysisStage] = useState('');
  const [analysisResults, setAnalysisResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const websiteUrl = watch('websiteUrl');
  const businessAnalysis = watch('businessAnalysis');

  const aiService = new AIServiceManager();

  const analyzeWebsite = async () => {
    if (!websiteUrl) return;

    setIsAnalyzing(true);
    setError(null);
    setAnalysisProgress(0);

    try {
      // Stage 1: Website Analysis
      setAnalysisStage('Analyzing website content...');
      setAnalysisProgress(20);
      
      const websiteAnalysis = await aiService.analyzeWebsite(websiteUrl);
      
      // Stage 2: Business Classification
      setAnalysisStage('Classifying business type...');
      setAnalysisProgress(40);
      
      // Stage 3: Competitor Research
      setAnalysisStage('Researching competitors...');
      setAnalysisProgress(60);
      
      // Stage 4: Brand Voice Analysis
      setAnalysisStage('Analyzing brand voice...');
      setAnalysisProgress(80);
      
      // Stage 5: Complete Analysis
      setAnalysisStage('Finalizing analysis...');
      setAnalysisProgress(100);

      // Simulate comprehensive analysis result
      const completeAnalysis = {
        ...websiteAnalysis,
        business_type: websiteAnalysis.business_classification?.primary_category || 'Unknown',
        industry: websiteAnalysis.business_classification?.industry || 'General',
        target_audience: websiteAnalysis.business_classification?.target_audience || {},
        competitors: websiteAnalysis.competitor_analysis?.direct_competitors || [],
        brand_voice: websiteAnalysis.brand_voice || {},
        website_performance: {
          loading_speed: 'Good',
          mobile_friendly: true,
          seo_score: 85,
          conversion_potential: 'High'
        },
        confidence_score: websiteAnalysis.confidence_score || 0.85,
        analysis_timestamp: new Date().toISOString(),
      };

      setAnalysisResults(completeAnalysis);
      setValue('businessAnalysis', completeAnalysis);
      onAnalysisComplete(completeAnalysis);

    } catch (err) {
      console.error('Website analysis failed:', err);
      setError('Failed to analyze website. Please check the URL and try again.');
    } finally {
      setIsAnalyzing(false);
      setAnalysisStage('');
    }
  };

  const handleNext = () => {
    if (analysisResults) {
      onNext();
    }
  };

  const formatConfidenceScore = (score: number) => {
    return Math.round(score * 100);
  };

  const getConfidenceBadgeVariant = (score: number) => {
    if (score >= 0.8) return 'default';
    if (score >= 0.6) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Business Analysis</h2>
        <p className="text-muted-foreground">
          Let our AI analyze your website to understand your business and create the perfect campaign
        </p>
      </div>

      {/* Website URL Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Website Analysis
          </CardTitle>
          <CardDescription>
            Enter your website URL to begin the AI analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="websiteUrl">Website URL</Label>
            <div className="flex gap-2">
              <Input
                id="websiteUrl"
                placeholder="https://your-website.com"
                {...register('websiteUrl')}
                disabled={isAnalyzing}
                className={errors.websiteUrl ? 'border-destructive' : ''}
              />
              <Button
                onClick={analyzeWebsite}
                disabled={!websiteUrl || isAnalyzing}
                className="min-w-[120px]"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Analyze
                  </>
                )}
              </Button>
            </div>
            {errors.websiteUrl && (
              <p className="text-sm text-destructive">{errors.websiteUrl.message}</p>
            )}
          </div>

          {/* Analysis Progress */}
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm font-medium">{analysisStage}</span>
              </div>
              <Progress value={analysisProgress} className="w-full" />
            </motion.div>
          )}

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisResults && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Analysis Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Analysis Complete
                <Badge variant={getConfidenceBadgeVariant(analysisResults.confidence_score)}>
                  {formatConfidenceScore(analysisResults.confidence_score)}% Confidence
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Business Type */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-blue-500" />
                    <span className="font-medium">Business Type</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {analysisResults.business_type}
                  </p>
                </div>

                {/* Industry */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-green-500" />
                    <span className="font-medium">Industry</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {analysisResults.industry}
                  </p>
                </div>

                {/* Target Audience */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-purple-500" />
                    <span className="font-medium">Target Audience</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {analysisResults.target_audience?.primary_demographic || 'General Audience'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Competitors */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Competitors Found</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analysisResults.competitors?.slice(0, 3).map((competitor: string, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full" />
                      <span className="text-sm">{competitor}</span>
                    </div>
                  ))}
                  {analysisResults.competitors?.length > 3 && (
                    <p className="text-sm text-muted-foreground">
                      +{analysisResults.competitors.length - 3} more competitors identified
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Brand Voice */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Brand Voice</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Tone:</span>
                    <Badge variant="outline">
                      {analysisResults.brand_voice?.tone || 'Professional'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Style:</span>
                    <Badge variant="outline">
                      {analysisResults.brand_voice?.style || 'Informative'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Next Button */}
          <div className="flex justify-end">
            <Button onClick={handleNext} size="lg" className="min-w-[120px]">
              <Zap className="h-4 w-4 mr-2" />
              Generate Recommendations
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
};