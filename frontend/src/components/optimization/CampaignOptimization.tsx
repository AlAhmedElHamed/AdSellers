import React, { useState, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Stack,
  Divider,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  TrendingUp as OptimizeIcon,
  Science as ABTestIcon,
  AttachMoney as BidIcon,
  Lightbulb as RecommendationIcon,
  AutoFixHigh as AutoOptimizeIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  PlayArrow as StartIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { apiClient } from '../../lib/api-client';
import { Campaign } from '../../types/campaign';
import { ABTestManager } from './ABTestManager';
import { BidOptimizer } from './BidOptimizer';
import { RecommendationEngine } from './RecommendationEngine';
import { AutoOptimizer } from './AutoOptimizer';

interface CampaignOptimizationProps {
  campaign?: Campaign;
  campaigns?: Campaign[];
  showCampaignSelector?: boolean;
}

interface OptimizationSummary {
  totalRecommendations: number;
  activeABTests: number;
  autoOptimizationEnabled: boolean;
  potentialSavings: number;
  performanceScore: number;
  lastOptimized: string;
}

type OptimizationTab = 'overview' | 'ab-testing' | 'bid-management' | 'recommendations' | 'auto-optimize';

export const CampaignOptimization: React.FC<CampaignOptimizationProps> = ({
  campaign,
  campaigns = [],
  showCampaignSelector = false,
}) => {
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | undefined>(campaign);
  const [activeTab, setActiveTab] = useState<OptimizationTab>('overview');
  const [autoOptimizeEnabled, setAutoOptimizeEnabled] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch optimization summary
  const {
    data: optimizationSummary,
    isLoading: summaryLoading,
    error: summaryError,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ['optimization-summary', selectedCampaign?.id],
    queryFn: () => {
      if (!selectedCampaign) return null;
      return apiClient.ai.getOptimizationSummary(selectedCampaign.id);
    },
    enabled: !!selectedCampaign,
    staleTime: 300000, // 5 minutes
  });

  // Auto-optimization toggle mutation
  const autoOptimizeMutation = useMutation({
    mutationFn: ({ campaignId, enabled }: { campaignId: string; enabled: boolean }) =>
      apiClient.ai.toggleAutoOptimization(campaignId, enabled),
    onSuccess: () => {
      toast.success('Auto-optimization settings updated');
      refetchSummary();
    },
    onError: (error: any) => {
      toast.error(`Failed to update auto-optimization: ${error.message}`);
    },
  });

  // Quick optimization mutation
  const quickOptimizeMutation = useMutation({
    mutationFn: (campaignId: string) => apiClient.ai.runQuickOptimization(campaignId),
    onSuccess: () => {
      toast.success('Quick optimization completed');
      refetchSummary();
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
    onError: (error: any) => {
      toast.error(`Optimization failed: ${error.message}`);
    },
  });

  const handleAutoOptimizeToggle = (enabled: boolean) => {
    if (!selectedCampaign) return;
    
    setAutoOptimizeEnabled(enabled);
    autoOptimizeMutation.mutate({
      campaignId: selectedCampaign.id,
      enabled,
    });
  };

  const handleQuickOptimize = () => {
    if (!selectedCampaign) return;
    quickOptimizeMutation.mutate(selectedCampaign.id);
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const OptimizationCard: React.FC<{
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ElementType;
    color?: string;
    action?: React.ReactNode;
  }> = ({ title, value, subtitle, icon: Icon, color = 'primary.main', action }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Icon sx={{ mr: 1, color }} />
            <Typography variant="subtitle2">
              {title}
            </Typography>
          </Box>
          {action}
        </Box>
        
        <Typography variant="h4" component="div" gutterBottom>
          {value}
        </Typography>
        
        {subtitle && (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  const TabButton: React.FC<{
    tab: OptimizationTab;
    label: string;
    icon: React.ElementType;
    badge?: number;
  }> = ({ tab, label, icon: Icon, badge }) => (
    <Button
      variant={activeTab === tab ? 'contained' : 'outlined'}
      startIcon={<Icon />}
      onClick={() => setActiveTab(tab)}
      sx={{ mr: 1, mb: 1 }}
      endIcon={badge ? <Chip label={badge} size="small" color="primary" /> : undefined}
    >
      {label}
    </Button>
  );

  if (summaryError) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Failed to load optimization data: {summaryError.message}
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2">
          Campaign Optimization
          {selectedCampaign && (
            <Chip 
              label={selectedCampaign.name} 
              sx={{ ml: 2 }} 
              color="primary" 
              variant="outlined"
            />
          )}
        </Typography>
        
        <Stack direction="row" spacing={1}>
          {showCampaignSelector && (
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Campaign</InputLabel>
              <Select
                value={selectedCampaign?.id || ''}
                onChange={(e) => {
                  const campaign = campaigns.find(c => c.id === e.target.value);
                  setSelectedCampaign(campaign);
                }}
              >
                {campaigns.map((campaign) => (
                  <MenuItem key={campaign.id} value={campaign.id}>
                    {campaign.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          
          <Tooltip title="Refresh data">
            <IconButton onClick={() => refetchSummary()} disabled={summaryLoading}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {summaryLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : !selectedCampaign ? (
        <Alert severity="info">
          Please select a campaign to view optimization tools.
        </Alert>
      ) : (
        <>
          {/* Quick Actions */}
          <Paper sx={{ p: 2, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Instant optimization tools for immediate improvements
                </Typography>
              </Box>
              
              <Stack direction="row" spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={autoOptimizeEnabled || optimizationSummary?.autoOptimizationEnabled}
                      onChange={(e) => handleAutoOptimizeToggle(e.target.checked)}
                      disabled={autoOptimizeMutation.isPending}
                    />
                  }
                  label="Auto-Optimize"
                />
                
                <Button
                  variant="contained"
                  startIcon={<AutoFixHigh />}
                  onClick={handleQuickOptimize}
                  disabled={quickOptimizeMutation.isPending}
                >
                  {quickOptimizeMutation.isPending ? 'Optimizing...' : 'Quick Optimize'}
                </Button>
              </Stack>
            </Box>
          </Paper>

          {/* Summary Cards */}
          {optimizationSummary && (
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <OptimizationCard
                  title="Performance Score"
                  value={`${optimizationSummary.performanceScore}/100`}
                  subtitle="Overall campaign health"
                  icon={OptimizeIcon}
                  color={`${getPerformanceColor(optimizationSummary.performanceScore)}.main`}
                />
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <OptimizationCard
                  title="Recommendations"
                  value={optimizationSummary.totalRecommendations}
                  subtitle="Available optimizations"
                  icon={RecommendationIcon}
                  color="info.main"
                />
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <OptimizationCard
                  title="Active A/B Tests"
                  value={optimizationSummary.activeABTests}
                  subtitle="Running experiments"
                  icon={ABTestIcon}
                  color="secondary.main"
                />
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <OptimizationCard
                  title="Potential Savings"
                  value={`$${optimizationSummary.potentialSavings.toFixed(2)}`}
                  subtitle="Monthly optimization impact"
                  icon={BidIcon}
                  color="success.main"
                />
              </Grid>
            </Grid>
          )}

          {/* Navigation Tabs */}
          <Box sx={{ mb: 3 }}>
            <TabButton
              tab="overview"
              label="Overview"
              icon={OptimizeIcon}
            />
            <TabButton
              tab="recommendations"
              label="Recommendations"
              icon={RecommendationIcon}
              badge={optimizationSummary?.totalRecommendations}
            />
            <TabButton
              tab="ab-testing"
              label="A/B Testing"
              icon={ABTestIcon}
              badge={optimizationSummary?.activeABTests}
            />
            <TabButton
              tab="bid-management"
              label="Bid Management"
              icon={BidIcon}
            />
            <TabButton
              tab="auto-optimize"
              label="Auto-Optimize"
              icon={AutoOptimizeIcon}
            />
          </Box>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Optimization Overview
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    Recent Activity
                  </Typography>
                  <Stack spacing={2}>
                    <Alert severity="success" icon={<OptimizeIcon />}>
                      Bid optimization increased CTR by 15% yesterday
                    </Alert>
                    <Alert severity="info" icon={<ABTestIcon />}>
                      A/B test "Creative Variant B" is performing 8% better
                    </Alert>
                    <Alert severity="warning" icon={<RecommendationIcon />}>
                      3 new optimization recommendations available
                    </Alert>
                  </Stack>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle1" gutterBottom>
                    Optimization History
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Last optimized: {optimizationSummary?.lastOptimized || 'Never'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Auto-optimization: {optimizationSummary?.autoOptimizationEnabled ? 'Enabled' : 'Disabled'}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          )}

          {activeTab === 'recommendations' && (
            <RecommendationEngine campaign={selectedCampaign} />
          )}

          {activeTab === 'ab-testing' && (
            <ABTestManager campaign={selectedCampaign} />
          )}

          {activeTab === 'bid-management' && (
            <BidOptimizer campaign={selectedCampaign} />
          )}

          {activeTab === 'auto-optimize' && (
            <AutoOptimizer 
              campaign={selectedCampaign}
              enabled={autoOptimizeEnabled || optimizationSummary?.autoOptimizationEnabled}
              onToggle={handleAutoOptimizeToggle}
            />
          )}
        </>
      )}
    </Box>
  );
};

export default CampaignOptimization;