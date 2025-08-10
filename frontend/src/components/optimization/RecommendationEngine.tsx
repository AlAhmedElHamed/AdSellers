import React, { useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Stack,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Divider,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
} from '@mui/material';
import {
  Psychology as AIIcon,
  TrendingUp as ImprovementIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  ExpandMore as ExpandIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  PlayArrow as ApplyIcon,
  Visibility as ViewIcon,
  Schedule as ScheduleIcon,
  MonetizationOn as BudgetIcon,
  Group as AudienceIcon,
  Campaign as CampaignIcon,
  Image as CreativeIcon,
  LocationOn as LocationIcon,
  AccessTime as TimingIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { Campaign } from '../../types/campaign';

interface RecommendationEngineProps {
  campaign: Campaign;
}

interface Recommendation {
  id: string;
  type: 'budget' | 'audience' | 'creative' | 'bidding' | 'timing' | 'location' | 'keyword';
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'performance' | 'efficiency' | 'reach' | 'quality';
  title: string;
  description: string;
  reasoning: string;
  impact: {
    metric: string;
    estimatedChange: number;
    confidence: number;
  };
  effort: 'low' | 'medium' | 'high';
  timeToImplement: string;
  status: 'pending' | 'applied' | 'dismissed' | 'scheduled';
  appliedAt?: string;
  scheduledFor?: string;
  actionRequired: {
    type: 'manual' | 'automatic' | 'approval';
    steps: string[];
  };
  relatedRecommendations?: string[];
}

interface RecommendationSettings {
  autoApply: {
    enabled: boolean;
    maxImpact: number;
    categories: string[];
  };
  notifications: {
    email: boolean;
    inApp: boolean;
    frequency: 'immediate' | 'daily' | 'weekly';
  };
  filters: {
    minConfidence: number;
    priorities: string[];
    categories: string[];
  };
}

const recommendationTypes = [
  { value: 'budget', label: 'Budget', icon: BudgetIcon, color: 'primary' },
  { value: 'audience', label: 'Audience', icon: AudienceIcon, color: 'secondary' },
  { value: 'creative', label: 'Creative', icon: CreativeIcon, color: 'success' },
  { value: 'bidding', label: 'Bidding', icon: CampaignIcon, color: 'warning' },
  { value: 'timing', label: 'Timing', icon: TimingIcon, color: 'info' },
  { value: 'location', label: 'Location', icon: LocationIcon, color: 'error' },
];

const priorityColors = {
  critical: 'error',
  high: 'warning',
  medium: 'info',
  low: 'success',
};

const categoryColors = {
  performance: 'primary',
  efficiency: 'success',
  reach: 'info',
  quality: 'warning',
};

export const RecommendationEngine: React.FC<RecommendationEngineProps> = ({ campaign }) => {
  const [selectedRecommendation, setSelectedRecommendation] = useState<Recommendation | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  
  const queryClient = useQueryClient();

  // Fetch recommendations
  const {
    data: recommendations,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['recommendations', campaign.id],
    queryFn: () => apiClient.ai.getRecommendations(campaign.id),
    staleTime: 300000, // 5 minutes
  });

  // Fetch recommendation settings
  const {
    data: settings,
  } = useQuery({
    queryKey: ['recommendation-settings', campaign.id],
    queryFn: () => apiClient.ai.getRecommendationSettings(campaign.id),
    staleTime: 600000, // 10 minutes
  });

  // Apply recommendation mutation
  const applyRecommendationMutation = useMutation({
    mutationFn: ({ recommendationId, scheduled }: { recommendationId: string; scheduled?: string }) => 
      apiClient.ai.applyRecommendation(recommendationId, { scheduled }),
    onSuccess: () => {
      toast.success('Recommendation applied successfully');
      queryClient.invalidateQueries({ queryKey: ['recommendations', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to apply recommendation: ${error.message}`);
    },
  });

  // Dismiss recommendation mutation
  const dismissRecommendationMutation = useMutation({
    mutationFn: (recommendationId: string) => 
      apiClient.ai.dismissRecommendation(recommendationId),
    onSuccess: () => {
      toast.success('Recommendation dismissed');
      queryClient.invalidateQueries({ queryKey: ['recommendations', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to dismiss recommendation: ${error.message}`);
    },
  });

  // Refresh recommendations mutation
  const refreshRecommendationsMutation = useMutation({
    mutationFn: () => apiClient.ai.refreshRecommendations(campaign.id),
    onSuccess: () => {
      toast.success('Recommendations refreshed');
      queryClient.invalidateQueries({ queryKey: ['recommendations', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to refresh recommendations: ${error.message}`);
    },
  });

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: Partial<RecommendationSettings>) => 
      apiClient.ai.updateRecommendationSettings(campaign.id, newSettings),
    onSuccess: () => {
      toast.success('Settings updated successfully');
      setSettingsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['recommendation-settings', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to update settings: ${error.message}`);
    },
  });

  const filteredRecommendations = recommendations?.filter((rec: Recommendation) => {
    if (filterType !== 'all' && rec.type !== filterType) return false;
    if (filterPriority !== 'all' && rec.priority !== filterPriority) return false;
    return true;
  }) || [];

  const getRecommendationIcon = (type: Recommendation['type']) => {
    const typeConfig = recommendationTypes.find(t => t.value === type);
    const IconComponent = typeConfig?.icon || InfoIcon;
    return <IconComponent />;
  };

  const getImpactColor = (change: number) => {
    if (change > 20) return 'success';
    if (change > 10) return 'info';
    if (change > 0) return 'warning';
    return 'error';
  };

  const RecommendationDetailsDialog = () => {
    if (!selectedRecommendation) return null;

    return (
      <Dialog open={detailsDialogOpen} onClose={() => setDetailsDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {getRecommendationIcon(selectedRecommendation.type)}
            <Box sx={{ ml: 2 }}>
              <Typography variant="h6">{selectedRecommendation.title}</Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Chip 
                  label={selectedRecommendation.priority} 
                  color={priorityColors[selectedRecommendation.priority] as any}
                  size="small"
                />
                <Chip 
                  label={selectedRecommendation.category} 
                  color={categoryColors[selectedRecommendation.category] as any}
                  size="small"
                />
                <Chip 
                  label={`${selectedRecommendation.effort} effort`}
                  variant="outlined"
                  size="small"
                />
              </Stack>
            </Box>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Grid container spacing={3}>
            {/* Description & Reasoning */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>Description</Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {selectedRecommendation.description}
              </Typography>
              
              <Typography variant="subtitle2" gutterBottom>Why this recommendation?</Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {selectedRecommendation.reasoning}
              </Typography>
            </Grid>
            
            {/* Impact */}
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Expected Impact</Typography>
              <Card variant="outlined">
                <CardContent>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color={getImpactColor(selectedRecommendation.impact.estimatedChange)}>
                      {selectedRecommendation.impact.estimatedChange > 0 ? '+' : ''}
                      {selectedRecommendation.impact.estimatedChange.toFixed(1)}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedRecommendation.impact.metric}
                    </Typography>
                    
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary">Confidence</Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={selectedRecommendation.impact.confidence} 
                        sx={{ mt: 1 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {selectedRecommendation.impact.confidence}%
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Implementation */}
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" gutterBottom>Implementation</Typography>
              <Card variant="outlined">
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <ScheduleIcon sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      Time to implement: {selectedRecommendation.timeToImplement}
                    </Typography>
                  </Box>
                  
                  <Typography variant="caption" color="text.secondary">Required Actions:</Typography>
                  <List dense>
                    {selectedRecommendation.actionRequired.steps.map((step, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <Box sx={{ 
                            width: 20, 
                            height: 20, 
                            borderRadius: '50%', 
                            bgcolor: 'primary.main', 
                            color: 'white', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            fontSize: '0.75rem'
                          }}>
                            {index + 1}
                          </Box>
                        </ListItemIcon>
                        <ListItemText primary={step} />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Related Recommendations */}
            {selectedRecommendation.relatedRecommendations && selectedRecommendation.relatedRecommendations.length > 0 && (
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>Related Recommendations</Typography>
                <Alert severity="info">
                  Applying this recommendation may affect {selectedRecommendation.relatedRecommendations.length} other recommendations.
                </Alert>
              </Grid>
            )}
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button 
            onClick={() => dismissRecommendationMutation.mutate(selectedRecommendation.id)}
            disabled={dismissRecommendationMutation.isPending}
          >
            Dismiss
          </Button>
          
          {selectedRecommendation.actionRequired.type === 'automatic' && (
            <Button 
              variant="contained"
              startIcon={<ApplyIcon />}
              onClick={() => applyRecommendationMutation.mutate({ recommendationId: selectedRecommendation.id })}
              disabled={applyRecommendationMutation.isPending}
            >
              Apply Now
            </Button>
          )}
          
          {selectedRecommendation.actionRequired.type === 'manual' && (
            <Button 
              variant="contained"
              startIcon={<ViewIcon />}
              onClick={() => {
                // Navigate to relevant section for manual implementation
                toast.info('Navigate to the relevant section to implement this recommendation');
              }}
            >
              Implement
            </Button>
          )}
        </DialogActions>
      </Dialog>
    );
  };

  const SettingsDialog = () => {
    const [formData, setFormData] = useState({
      autoApply: settings?.autoApply || {
        enabled: false,
        maxImpact: 10,
        categories: ['efficiency'],
      },
      notifications: settings?.notifications || {
        email: true,
        inApp: true,
        frequency: 'daily' as const,
      },
      filters: settings?.filters || {
        minConfidence: 70,
        priorities: ['critical', 'high'],
        categories: ['performance', 'efficiency'],
      },
    });

    const handleSubmit = () => {
      updateSettingsMutation.mutate(formData);
    };

    return (
      <Dialog open={settingsDialogOpen} onClose={() => setSettingsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Recommendation Settings</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            {/* Auto-Apply Settings */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>Auto-Apply</Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.autoApply.enabled}
                    onChange={(e) => setFormData({
                      ...formData,
                      autoApply: { ...formData.autoApply, enabled: e.target.checked }
                    })}
                  />
                }
                label="Automatically apply low-risk recommendations"
              />
              
              {formData.autoApply.enabled && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Maximum impact threshold: {formData.autoApply.maxImpact}%
                  </Typography>
                  {/* Add slider for maxImpact if needed */}
                </Box>
              )}
            </Box>
            
            <Divider />
            
            {/* Notification Settings */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>Notifications</Typography>
              <Stack spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.notifications.email}
                      onChange={(e) => setFormData({
                        ...formData,
                        notifications: { ...formData.notifications, email: e.target.checked }
                      })}
                    />
                  }
                  label="Email notifications"
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.notifications.inApp}
                      onChange={(e) => setFormData({
                        ...formData,
                        notifications: { ...formData.notifications, inApp: e.target.checked }
                      })}
                    />
                  }
                  label="In-app notifications"
                />
                
                <FormControl size="small">
                  <InputLabel>Frequency</InputLabel>
                  <Select
                    value={formData.notifications.frequency}
                    onChange={(e) => setFormData({
                      ...formData,
                      notifications: { ...formData.notifications, frequency: e.target.value as any }
                    })}
                  >
                    <MenuItem value="immediate">Immediate</MenuItem>
                    <MenuItem value="daily">Daily</MenuItem>
                    <MenuItem value="weekly">Weekly</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Box>
            
            <Divider />
            
            {/* Filter Settings */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>Filters</Typography>
              <Typography variant="caption" color="text.secondary">
                Minimum confidence: {formData.filters.minConfidence}%
              </Typography>
              {/* Add slider for minConfidence if needed */}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={updateSettingsMutation.isPending}
          >
            Save Settings
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  if (error) {
    return (
      <Alert severity="error">
        Failed to load recommendations: {error.message}
      </Alert>
    );
  }

  const pendingRecommendations = filteredRecommendations.filter(r => r.status === 'pending');
  const appliedRecommendations = filteredRecommendations.filter(r => r.status === 'applied');
  const criticalRecommendations = filteredRecommendations.filter(r => r.priority === 'critical');

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <AIIcon sx={{ mr: 2, color: 'primary.main' }} />
          <Typography variant="h6">
            AI Recommendations
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => refreshRecommendationsMutation.mutate()}
            disabled={refreshRecommendationsMutation.isPending}
          >
            Refresh
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<SettingsIcon />}
            onClick={() => setSettingsDialogOpen(true)}
          >
            Settings
          </Button>
        </Stack>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.main">
                {pendingRecommendations.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pending
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="error.main">
                {criticalRecommendations.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Critical
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {appliedRecommendations.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Applied
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main">
                {filteredRecommendations.reduce((sum, r) => sum + r.impact.estimatedChange, 0).toFixed(1)}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Impact
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Type</InputLabel>
          <Select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <MenuItem value="all">All Types</MenuItem>
            {recommendationTypes.map((type) => (
              <MenuItem key={type.value} value={type.value}>
                {type.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Priority</InputLabel>
          <Select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          >
            <MenuItem value="all">All Priorities</MenuItem>
            <MenuItem value="critical">Critical</MenuItem>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="low">Low</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Recommendations List */}
      <Stack spacing={2}>
        {filteredRecommendations.map((recommendation: Recommendation) => (
          <Accordion key={recommendation.id}>
            <AccordionSummary expandIcon={<ExpandIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                <Box sx={{ mr: 2 }}>
                  {getRecommendationIcon(recommendation.type)}
                </Box>
                
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight="medium">
                    {recommendation.title}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                    <Chip 
                      label={recommendation.priority} 
                      color={priorityColors[recommendation.priority] as any}
                      size="small"
                    />
                    <Chip 
                      label={recommendation.category} 
                      color={categoryColors[recommendation.category] as any}
                      size="small"
                    />
                    <Chip 
                      label={`${recommendation.impact.estimatedChange > 0 ? '+' : ''}${recommendation.impact.estimatedChange.toFixed(1)}% ${recommendation.impact.metric}`}
                      color={getImpactColor(recommendation.impact.estimatedChange) as any}
                      size="small"
                    />
                  </Stack>
                </Box>
                
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="body2" color="text.secondary">
                    {recommendation.effort} effort
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {recommendation.impact.confidence}% confidence
                  </Typography>
                </Box>
              </Box>
            </AccordionSummary>
            
            <AccordionDetails>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box sx={{ flex: 1, mr: 3 }}>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {recommendation.description}
                  </Typography>
                  
                  <Typography variant="caption" color="text.secondary">
                    Time to implement: {recommendation.timeToImplement}
                  </Typography>
                </Box>
                
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    startIcon={<ViewIcon />}
                    onClick={() => {
                      setSelectedRecommendation(recommendation);
                      setDetailsDialogOpen(true);
                    }}
                  >
                    Details
                  </Button>
                  
                  {recommendation.actionRequired.type === 'automatic' && (
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<ApplyIcon />}
                      onClick={() => applyRecommendationMutation.mutate({ recommendationId: recommendation.id })}
                      disabled={applyRecommendationMutation.isPending}
                    >
                      Apply
                    </Button>
                  )}
                </Stack>
              </Box>
            </AccordionDetails>
          </Accordion>
        ))}
        
        {filteredRecommendations.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <AIIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body1" color="text.secondary">
              No recommendations available. Check back later for AI-powered optimization suggestions.
            </Typography>
          </Box>
        )}
      </Stack>

      {/* Dialogs */}
      <RecommendationDetailsDialog />
      <SettingsDialog />
    </Paper>
  );
};

export default RecommendationEngine;