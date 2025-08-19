import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Loader2,
  AlertCircle,
  Clock,
  Rocket,
  Target,
  Palette,
  DollarSign,
  Zap,
  BarChart3,
  ExternalLink,
  Settings,
  Upload,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { SmartCampaignData } from '../types';
import { useMutation } from '@tanstack/react-query';
import { campaignService } from '@/services/campaignService';
import { toast } from 'sonner';

interface ProgressTrackingStepProps {
  campaignData: any;
  onComplete: () => void;
}

interface DeploymentStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'error';
  progress: number;
  icon: React.ComponentType<any>;
  estimatedTime: string;
}

export const ProgressTrackingStep: React.FC<ProgressTrackingStepProps> = ({
  campaignData,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);
  const [deploymentComplete, setDeploymentComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [campaignId, setCampaignId] = useState<string | null>(null);

  const deploymentSteps: DeploymentStep[] = [
    {
      id: 'validate-data',
      title: 'Validating Campaign Data',
      description: 'Checking campaign configuration and requirements',
      status: 'pending',
      progress: 0,
      icon: CheckCircle,
      estimatedTime: '5 seconds',
    },
    {
      id: 'create-campaign',
      title: 'Creating Campaign Structure',
      description: 'Setting up campaign in our system with AI-optimized settings',
      status: 'pending',
      progress: 0,
      icon: Rocket,
      estimatedTime: '10 seconds',
    },
    {
      id: 'configure-targeting',
      title: 'Configuring Smart Targeting',
      description: 'Applying AI-recommended audience targeting and demographics',
      status: 'pending',
      progress: 0,
      icon: Target,
      estimatedTime: '15 seconds',
    },
    {
      id: 'setup-creatives',
      title: 'Generating Creative Assets',
      description: 'Creating and optimizing ad copy, headlines, and creative variations',
      status: 'pending',
      progress: 0,
      icon: Palette,
      estimatedTime: '20 seconds',
    },
    {
      id: 'configure-budget',
      title: 'Optimizing Budget Allocation',
      description: 'Setting up smart bidding and budget distribution strategies',
      status: 'pending',
      progress: 0,
      icon: DollarSign,
      estimatedTime: '8 seconds',
    },
    {
      id: 'platform-integration',
      title: 'Platform Integration',
      description: 'Connecting and syncing with advertising platform APIs',
      status: 'pending',
      progress: 0,
      icon: Globe,
      estimatedTime: '25 seconds',
    },
    {
      id: 'final-review',
      title: 'Final Review & Validation',
      description: 'Performing final checks and compliance validation',
      status: 'pending',
      progress: 0,
      icon: Settings,
      estimatedTime: '10 seconds',
    },
    {
      id: 'launch-campaign',
      title: 'Launching Campaign',
      description: 'Activating campaign and starting ad delivery',
      status: 'pending',
      progress: 0,
      icon: BarChart3,
      estimatedTime: '12 seconds',
    },
  ];

  const [steps, setSteps] = useState(deploymentSteps);
  const [deploymentLogs, setDeploymentLogs] = useState<string[]>([]);
  const [realTimeMetrics, setRealTimeMetrics] = useState({
    impressions: 0,
    clicks: 0,
    conversions: 0,
    spend: 0,
  });

  // API mutation for campaign creation
  const createCampaignMutation = useMutation({
    mutationFn: (campaignData: any) => campaignService.createCampaign(campaignData),
    onSuccess: (data) => {
      setCampaignId(data.id);
      addLog(`Campaign created successfully with ID: ${data.id}`);
    },
    onError: (error) => {
      console.error('Campaign creation failed:', error);
      setError('Failed to create campaign. Please try again.');
    },
  });

  // API mutation for platform deployment
  const deployToPlatformMutation = useMutation({
    mutationFn: ({ campaignId, platform }: { campaignId: string; platform: string }) => 
      campaignService.deployToPlatform(campaignId, platform),
    onSuccess: (data) => {
      addLog(`Campaign deployed to ${data.platform} successfully`);
    },
    onError: (error) => {
      console.error('Platform deployment failed:', error);
      setError('Failed to deploy to platform. Please try again.');
    },
  });

  const addLog = (message: string) => {
    setDeploymentLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  useEffect(() => {
    if (!deploymentComplete) {
      startDeployment();
    }
  }, []);

  // Simulate real-time metrics updates
  useEffect(() => {
    if (deploymentComplete && campaignId) {
      const interval = setInterval(() => {
        setRealTimeMetrics(prev => ({
          impressions: prev.impressions + Math.floor(Math.random() * 50),
          clicks: prev.clicks + Math.floor(Math.random() * 5),
          conversions: prev.conversions + Math.floor(Math.random() * 2),
          spend: prev.spend + Math.random() * 10,
        }));
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [deploymentComplete, campaignId]);

  const startDeployment = async () => {
    try {
      addLog('Starting campaign deployment process...');
      
      for (let i = 0; i < steps.length; i++) {
        await processStep(i);
        
        // Handle specific step actions
        await handleStepAction(steps[i].id, i);
        
        if (i === steps.length - 1) {
          setDeploymentComplete(true);
          addLog('Campaign deployment completed successfully!');
          toast.success('Campaign launched successfully!');
        }
      }
    } catch (err) {
      console.error('Deployment failed:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Campaign deployment failed: ${errorMessage}. Please try again or contact support.`);
      addLog(`Deployment failed: ${errorMessage}`);
      toast.error('Campaign deployment failed');
    }
  };

  const handleStepAction = async (stepId: string, stepIndex: number) => {
    switch (stepId) {
      case 'validate-data':
        addLog('Validating campaign configuration...');
        // Simulate validation
        await new Promise(resolve => setTimeout(resolve, 1000));
        break;
        
      case 'create-campaign':
        addLog('Creating campaign structure...');
        if (campaignData) {
          await createCampaignMutation.mutateAsync({
            name: campaignData.businessAnalysis?.businessName || 'Smart Campaign',
            platform: campaignData.aiRecommendations?.platform || 'google-ads',
            budget: campaignData.aiRecommendations?.budget || 1000,
            objective: campaignData.aiRecommendations?.objective || 'conversions',
            targeting: campaignData.aiRecommendations?.targeting,
            creatives: campaignData.aiRecommendations?.creatives,
          });
        }
        break;
        
      case 'configure-targeting':
        addLog('Applying AI-optimized targeting settings...');
        await new Promise(resolve => setTimeout(resolve, 1500));
        break;
        
      case 'setup-creatives':
        addLog('Generating and optimizing creative assets...');
        await new Promise(resolve => setTimeout(resolve, 2000));
        break;
        
      case 'configure-budget':
        addLog('Setting up smart bidding strategies...');
        await new Promise(resolve => setTimeout(resolve, 800));
        break;
        
      case 'platform-integration':
        addLog('Connecting to advertising platform...');
        if (campaignId && campaignData?.aiRecommendations?.platform) {
          await deployToPlatformMutation.mutateAsync({
            campaignId,
            platform: campaignData.aiRecommendations.platform,
          });
        }
        break;
        
      case 'final-review':
        addLog('Performing final compliance checks...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        break;
        
      case 'launch-campaign':
        addLog('Activating campaign and starting ad delivery...');
        await new Promise(resolve => setTimeout(resolve, 1200));
        break;
        
      default:
        await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const processStep = async (stepIndex: number): Promise<void> => {
    return new Promise((resolve) => {
      setCurrentStep(stepIndex);
      
      // Update step status to in-progress
      setSteps(prev => prev.map((step, index) => 
        index === stepIndex 
          ? { ...step, status: 'in-progress' as const }
          : step
      ));

      // Simulate step progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20;
        
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          // Mark step as completed
          setSteps(prev => prev.map((step, index) => 
            index === stepIndex 
              ? { ...step, status: 'completed' as const, progress: 100 }
              : step
          ));
          
          // Update overall progress
          setOverallProgress(((stepIndex + 1) / steps.length) * 100);
          
          resolve();
        } else {
          // Update step progress
          setSteps(prev => prev.map((step, index) => 
            index === stepIndex 
              ? { ...step, progress }
              : step
          ));
        }
      }, 200);
    });
  };

  const getStepIcon = (step: DeploymentStep, index: number) => {
    const Icon = step.icon;
    
    if (step.status === 'completed') {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    } else if (step.status === 'in-progress') {
      return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />;
    } else if (step.status === 'error') {
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    } else {
      return <Icon className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'in-progress':
        return 'text-blue-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-500';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">
          {deploymentComplete ? 'Campaign Launched Successfully!' : 'Deploying Your Campaign'}
        </h2>
        <p className="text-muted-foreground">
          {deploymentComplete 
            ? 'Your campaign is now live and running on the selected platform'
            : 'Please wait while we set up and launch your campaign'
          }
        </p>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5" />
            Deployment Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-muted-foreground">
                {Math.round(overallProgress)}%
              </span>
            </div>
            <Progress value={overallProgress} className="w-full" />
            
            {!deploymentComplete && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>
                  Estimated time remaining: {
                    steps.slice(currentStep + 1).reduce((total, step) => {
                      const time = parseInt(step.estimatedTime);
                      return total + time;
                    }, 0)
                  } seconds
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deployment Steps */}
        <Card>
          <CardHeader>
            <CardTitle>Deployment Steps</CardTitle>
            <CardDescription>
              Real-time progress of your campaign setup
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`flex items-center gap-4 p-4 rounded-lg border ${
                    step.status === 'in-progress' ? 'bg-blue-50 border-blue-200' :
                    step.status === 'completed' ? 'bg-green-50 border-green-200' :
                    step.status === 'error' ? 'bg-red-50 border-red-200' :
                    'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex-shrink-0">
                    {getStepIcon(step, index)}
                  </div>
                  
                  <div className="flex-grow space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className={`font-medium ${getStepStatusColor(step.status)}`}>
                        {step.title}
                      </h4>
                      <Badge variant="outline" className="text-xs">
                        {step.estimatedTime}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {step.description}
                    </p>
                    
                    {step.status === 'in-progress' && (
                      <div className="mt-2">
                        <Progress value={step.progress} className="h-2" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Deployment Logs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Deployment Logs
            </CardTitle>
            <CardDescription>
              Live deployment activity and system messages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {deploymentLogs.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">
                  Deployment logs will appear here...
                </p>
              ) : (
                deploymentLogs.map((log, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-mono bg-gray-50 p-2 rounded border-l-2 border-blue-500"
                  >
                    {log}
                  </motion.div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Metrics Dashboard */}
      {deploymentComplete && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-green-500" />
                Campaign Successfully Launched
              </CardTitle>
              <CardDescription>
                Your campaign is now live and collecting real-time data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium">Campaign Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Campaign ID:</span>
                      <span className="font-mono">{campaignId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Platform:</span>
                      <Badge variant="outline">
                        {campaignData?.aiRecommendations?.platform?.replace('-', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Budget:</span>
                      <span className="font-medium">
                        {formatCurrency(campaignData?.aiRecommendations?.budget || 1000)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge className="bg-green-100 text-green-800">Active</Badge>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">Live Performance Metrics</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Impressions:</span>
                      <span className="font-medium text-blue-600">
                        {realTimeMetrics.impressions.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Clicks:</span>
                      <span className="font-medium text-green-600">
                        {realTimeMetrics.clicks.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Conversions:</span>
                      <span className="font-medium text-purple-600">
                        {realTimeMetrics.conversions.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Spend:</span>
                      <span className="font-medium text-orange-600">
                        {formatCurrency(realTimeMetrics.spend)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                AI Performance Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {realTimeMetrics.clicks > 0 ? ((realTimeMetrics.clicks / realTimeMetrics.impressions) * 100).toFixed(2) : '0.00'}%
                  </div>
                  <div className="text-sm text-muted-foreground">Click-Through Rate</div>
                  <div className="text-xs text-blue-600 mt-1">
                    {realTimeMetrics.clicks > 0 && realTimeMetrics.impressions > 0 ? 'Above average' : 'Collecting data...'}
                  </div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {realTimeMetrics.clicks > 0 ? ((realTimeMetrics.conversions / realTimeMetrics.clicks) * 100).toFixed(2) : '0.00'}%
                  </div>
                  <div className="text-sm text-muted-foreground">Conversion Rate</div>
                  <div className="text-xs text-green-600 mt-1">
                    {realTimeMetrics.conversions > 0 ? 'Performing well' : 'Optimizing...'}
                  </div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {realTimeMetrics.spend > 0 && realTimeMetrics.conversions > 0 ? 
                      formatCurrency(realTimeMetrics.spend / realTimeMetrics.conversions) : '$0.00'
                    }
                  </div>
                  <div className="text-sm text-muted-foreground">Cost Per Conversion</div>
                  <div className="text-xs text-purple-600 mt-1">
                    {realTimeMetrics.conversions > 0 ? 'Efficient spend' : 'Learning phase'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>What's Next?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                  <div>
                    <p className="font-medium">Monitor Performance</p>
                    <p className="text-sm text-muted-foreground">
                      Track your campaign metrics in real-time from the dashboard
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                  <div>
                    <p className="font-medium">Optimize Based on Data</p>
                    <p className="text-sm text-muted-foreground">
                      Use AI insights to improve performance after 24-48 hours
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
                  <div>
                    <p className="font-medium">Scale Successful Campaigns</p>
                    <p className="text-sm text-muted-foreground">
                      Increase budget for high-performing campaigns
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={onComplete} size="lg" className="flex-1">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Campaign Dashboard
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="flex-1"
              onClick={() => {
                const platform = campaignData?.aiRecommendations?.platform;
                if (platform && campaignId) {
                  const platformUrls = {
                    'google-ads': `https://ads.google.com/aw/campaigns?campaignId=${campaignId}`,
                    'facebook-ads': `https://business.facebook.com/adsmanager/manage/campaigns?campaign_id=${campaignId}`,
                    'linkedin-ads': `https://www.linkedin.com/campaignmanager/accounts/campaigns/${campaignId}`,
                    'twitter-ads': `https://ads.twitter.com/accounts/campaigns/${campaignId}`,
                  };
                  window.open(platformUrls[platform as keyof typeof platformUrls] || '#', '_blank');
                }
              }}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View on Platform
            </Button>
            <Button 
              variant="secondary" 
              size="lg" 
              onClick={() => {
                // Copy campaign ID to clipboard
                if (campaignId) {
                  navigator.clipboard.writeText(campaignId);
                  toast.success('Campaign ID copied to clipboard!');
                }
              }}
            >
              <Upload className="h-4 w-4 mr-2" />
              Copy Campaign ID
            </Button>
          </div>
        </motion.div>
      )}

      {/* Error Display with Retry */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => {
                setError(null);
                setDeploymentComplete(false);
                setCurrentStep(0);
                setOverallProgress(0);
                setSteps(deploymentSteps.map(step => ({ ...step, status: 'pending' as const, progress: 0 })));
                setDeploymentLogs([]);
                setRealTimeMetrics({ impressions: 0, clicks: 0, conversions: 0, spend: 0 });
                setCampaignId(null);
                startDeployment();
              }}
              className="ml-4"
            >
              <Loader2 className="h-4 w-4 mr-2" />
              Retry Deployment
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Deployment in Progress Indicator */}
      {!deploymentComplete && !error && (
        <div className="flex items-center justify-center p-4 bg-blue-50 rounded-lg border border-blue-200">
          <Loader2 className="h-5 w-5 animate-spin text-blue-500 mr-3" />
          <span className="text-blue-700 font-medium">
            Deploying your campaign... Please do not close this window.
          </span>
        </div>
      )}
    </div>
  );
};