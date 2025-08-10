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
  Badge,
  Avatar,
  Tabs,
  Tab,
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
  Speed as PerformanceIcon,
  AutoAwesome as AutoIcon,
  Insights as InsightsIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Star as StarIcon,
  Timeline as TrendIcon,
  Assessment as AnalyticsIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { Campaign } from '../../types/campaign';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`recommendations-tabpanel-${index}`}
      aria-labelledby={`recommendations-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface AIRecommendation {
  id: string;
  type: 'budget' | 'audience' | 'creative' | 'bidding' | 'timing' | 'location' | 'keyword' | 'optimization';
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'performance' | 'efficiency' | 'reach' | 'quality' | 'cost';
  title: string;
  description: string;
  reasoning: string;
  impact: {
    metric: string;
    estimatedChange: number;
    confidence: number;
    timeframe: string;
  };
  effort: 'low' | 'medium' | 'high';
  timeToImplement: string;
  status: 'pending' | 'applied' | 'dismissed' | 'scheduled';
  appliedAt?: string;
  scheduledFor?: string;
  campaignId?: string;
  campaignName?: string;
  actionRequired: {
    type: 'manual' | 'automatic' | 'approval';
    steps: string[];
    estimatedTime: string;
  };
  relatedRecommendations?: string[];
  aiModel: string;
  createdAt: string;
  feedback?: {
    rating: number;
    comment?: string;
    helpful: boolean;
  };
}

interface PerformanceInsight {
  id: string;
  type: 'trend' | 'anomaly' | 'opportunity' | 'alert';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  metrics: {
    name: string;
    current: number;
    previous: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  }[];
  recommendations: string[];
  createdAt: string;
}

interface AIRecommendationsProps {
  campaignId?: string;
  showFilters?: boolean;
}

const recommendationTypes = [
  { value: 'budget', label: 'Budget', icon: BudgetIcon, color: 'primary' },
  { value: 'audience', label: 'Audience', icon: AudienceIcon, color: 'secondary' },
  { value: 'creative', label: 'Creative', icon: CreativeIcon, color: 'success' },
  { value: 'bidding', label: 'Bidding', icon: CampaignIcon, color: 'warning' },
  { value: 'timing', label: 'Timing', icon: TimingIcon, color: 'info' },
  { value: 'location', label: 'Location', icon: LocationIcon, color: 'error' },
  { value: 'optimization', label: 'Optimization', icon: AutoIcon, color: 'purple' },
];

const priorityColors = {
  critical: 'error',
  high: 'warning',
  medium: 'info',
  low: 'success',
} as const;

const categoryColors = {
  performance: 'primary',
  efficiency: 'success',
  reach: 'info',
  quality: 'warning',
  cost: 'error',
} as const;

export const AIRecommendations: React.FC<AIRecommendationsProps> = ({
  campaignId,
  showFilters = true,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedRecommendation, setSelectedRecommendation] = useState<AIRecommendation | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const [autoRefresh, setAutoRefresh] = useState(true);
  
  const queryClient = useQueryClient();

  // Fetch AI recommendations
  const {
    data: recommendations,
    isLoading: recommendationsLoading,
    error: recommendationsError,
  } = useQuery({
    queryKey: ['ai-recommendations', campaignId, filterType, filterPriority, filterStatus],
    queryFn: () => apiClient.ai.getRecommendations({
      campaignId,
      type: filterType !== 'all' ? filterType : undefined,
      priority: filterPriority !== 'all' ? filterPriority : undefined,
      status: filterStatus !== 'all' ? filterStatus : undefined,
    }),
    staleTime: 300000, // 5 minutes
    refetchInterval: autoRefresh ? 60000 : false, // 1 minute if auto-refresh enabled
  });

  // Fetch performance insights
  const {
    data: insights,
    isLoading: insightsLoading,
  } = useQuery({
    queryKey: ['performance-insights', campaignId],
    queryFn: () => apiClient.ai.getPerformanceInsights(campaignId),
    staleTime: 300000,
    refetchInterval: autoRefresh ? 60000 : false,
  });

  // Apply recommendation mutation
  const applyRecommendationMutation = useMutation({
    mutationFn: ({ recommendationId, scheduled }: { recommendationId: string; scheduled?: string }) => 
      apiClient.ai.applyRecommendation(recommendationId, { scheduled }),
    onSuccess: () => {
      toast.success('Recommendation applied successfully');
      queryClient.invalidateQueries({ queryKey: ['ai-recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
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
      queryClient.invalidateQueries({ queryKey: ['ai-recommendations'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to dismiss recommendation: ${error.message}`);
    },
  });

  // Provide feedback mutation
  const feedbackMutation = useMutation({
    mutationFn: ({ recommendationId, feedback }: { 
      recommendationId: string; 
      feedback: { rating: number; comment?: string; helpful: boolean } 
    }) => 
      apiClient.ai.provideFeedback(recommendationId, feedback),
    onSuccess: () => {
      toast.success('Feedback submitted');
      queryClient.invalidateQueries({ queryKey: ['ai-recommendations'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to submit feedback: ${error.message}`);
    },
  });

  // Refresh recommendations mutation
  const refreshRecommendationsMutation = useMutation({
    mutationFn: () => apiClient.ai.refreshRecommendations(campaignId),
    onSuccess: () => {
      toast.success('Recommendations refreshed');
      queryClient.invalidateQueries({ queryKey: ['ai-recommendations'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to refresh recommendations: ${error.message}`);
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleViewDetails = (recommendation: AIRecommendation) => {
    setSelectedRecommendation(recommendation);
    setDetailsDialogOpen(true);
  };

  const handleApplyRecommendation = (recommendationId: string, scheduled?: string) => {
    applyRecommendationMutation.mutate({ recommendationId, scheduled });
  };

  const handleDismissRecommendation = (recommendationId: string) => {
    dismissRecommendationMutation.mutate(recommendationId);
  };

  const handleProvideFeedback = (recommendationId: string, helpful: boolean, rating: number, comment?: string) => {
    feedbackMutation.mutate({
      recommendationId,
      feedback: { rating, comment, helpful },
    });
  };

  const getRecommendationIcon = (type: string) => {
    const typeConfig = recommendationTypes.find(t => t.value === type);
    return typeConfig?.icon || AIIcon;
  };

  const getRecommendationColor = (type: string) => {
    const typeConfig = recommendationTypes.find(t => t.value === type);
    return typeConfig?.color || 'default';
  };

  const formatImpact = (impact: AIRecommendation['impact']) => {
    const sign = impact.estimatedChange > 0 ? '+' : '';
    const percentage = Math.abs(impact.estimatedChange);
    return `${sign}${percentage.toFixed(1)}% ${impact.metric}`;
  };

  const filteredRecommendations = recommendations?.filter(rec => {
    if (filterType !== 'all' && rec.type !== filterType) return false;
    if (filterPriority !== 'all' && rec.priority !== filterPriority) return false;
    if (filterStatus !== 'all' && rec.status !== filterStatus) return false;
    return true;
  }) || [];

  const pendingCount = recommendations?.filter(r => r.status === 'pending').length || 0;
  const highPriorityCount = recommendations?.filter(r => r.priority === 'high' || r.priority === 'critical').length || 0;

  if (recommendationsError) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load AI recommendations. Please try again.
      </Alert>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            <AIIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            AI Recommendations
            {pendingCount > 0 && (
              <Badge badgeContent={pendingCount} color="primary" sx={{ ml: 2 }}>
                <Chip label="Pending" size="small" />
              </Badge>
            )}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            AI-powered optimization suggestions and performance insights
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2} alignItems="center">
          <FormControlLabel
            control={
              <Switch
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                size="small"
              />
            }
            label="Auto Refresh"
          />
          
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

      {/* Filters */}
      {showFilters && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select
                  value={filterType}
                  label="Type"
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  {recommendationTypes.map(type => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Priority</InputLabel>
                <Select
                  value={filterPriority}
                  label="Priority"
                  onChange={(e) => setFilterPriority(e.target.value)}
                >
                  <MenuItem value="all">All Priorities</MenuItem>
                  <MenuItem value="critical">Critical</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="applied">Applied</MenuItem>
                  <MenuItem value="dismissed">Dismissed</MenuItem>
                  <MenuItem value="scheduled">Scheduled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  label={`${filteredRecommendations.length} recommendations`}
                  color="primary"
                  variant="outlined"
                  size="small"
                />
                {highPriorityCount > 0 && (
                  <Chip
                    label={`${highPriorityCount} high priority`}
                    color="warning"
                    size="small"
                  />
                )}
              </Box>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="AI recommendations tabs">
            <Tab label="Recommendations" icon={<AIIcon />} />
            <Tab label="Performance Insights" icon={<InsightsIcon />} />
            <Tab label="Applied Actions" icon={<SuccessIcon />} />
          </Tabs>
        </Box>

        {/* Recommendations Tab */}
        <TabPanel value={activeTab} index={0}>
          {recommendationsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <Typography>Loading recommendations...</Typography>
            </Box>
          ) : filteredRecommendations.length === 0 ? (
            <Alert severity="info">
              No recommendations found matching your filters.
            </Alert>
          ) : (
            <Stack spacing={2}>
              {filteredRecommendations.map((recommendation) => {
                const IconComponent = getRecommendationIcon(recommendation.type);
                const typeColor = getRecommendationColor(recommendation.type);
                
                return (
                  <Card key={recommendation.id} elevation={1}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Avatar sx={{ bgcolor: `${typeColor}.main`, width: 32, height: 32, mr: 2 }}>
                              <IconComponent fontSize="small" />
                            </Avatar>
                            <Box>
                              <Typography variant="h6" component="h3">
                                {recommendation.title}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip
                                  label={recommendation.priority}
                                  color={priorityColors[recommendation.priority] as any}
                                  size="small"
                                />
                                <Chip
                                  label={recommendation.category}
                                  color={categoryColors[recommendation.category] as any}
                                  variant="outlined"
                                  size="small"
                                />
                                <Chip
                                  label={recommendation.type}
                                  size="small"
                                  variant="outlined"
                                />
                              </Box>
                            </Box>
                          </Box>
                          
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {recommendation.description}
                          </Typography>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                Expected Impact
                              </Typography>
                              <Typography variant="body1" fontWeight="medium" color={recommendation.impact.estimatedChange > 0 ? 'success.main' : 'error.main'}>
                                {formatImpact(recommendation.impact)}
                              </Typography>
                            </Box>
                            
                            <Divider orientation="vertical" flexItem />
                            
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                Confidence
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <LinearProgress
                                  variant="determinate"
                                  value={recommendation.impact.confidence * 100}
                                  sx={{ width: 60, mr: 1 }}
                                />
                                <Typography variant="body2">
                                  {(recommendation.impact.confidence * 100).toFixed(0)}%
                                </Typography>
                              </Box>
                            </Box>
                            
                            <Divider orientation="vertical" flexItem />
                            
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                Effort
                              </Typography>
                              <Chip
                                label={recommendation.effort}
                                color={recommendation.effort === 'low' ? 'success' : recommendation.effort === 'medium' ? 'warning' : 'error'}
                                size="small"
                              />
                            </Box>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography variant="caption" color="text.secondary">
                              {recommendation.campaignName && `Campaign: ${recommendation.campaignName} • `}
                              Created {formatDistanceToNow(new Date(recommendation.createdAt), { addSuffix: true })}
                            </Typography>
                            
                            <Typography variant="caption" color="text.secondary">
                              AI Model: {recommendation.aiModel}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Stack direction="row" spacing={1} sx={{ ml: 2 }}>
                          <Tooltip title="View Details">
                            <IconButton
                              size="small"
                              onClick={() => handleViewDetails(recommendation)}
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          
                          {recommendation.status === 'pending' && (
                            <>
                              <Tooltip title="Apply Recommendation">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleApplyRecommendation(recommendation.id)}
                                  disabled={applyRecommendationMutation.isPending}
                                >
                                  <ApplyIcon />
                                </IconButton>
                              </Tooltip>
                              
                              <Tooltip title="Dismiss">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleDismissRecommendation(recommendation.id)}
                                  disabled={dismissRecommendationMutation.isPending}
                                >
                                  <ThumbDownIcon />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                          
                          {recommendation.status === 'applied' && !recommendation.feedback && (
                            <Tooltip title="Provide Feedback">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleProvideFeedback(recommendation.id, true, 5)}
                              >
                                <ThumbUpIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </Box>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          )}
        </TabPanel>

        {/* Performance Insights Tab */}
        <TabPanel value={activeTab} index={1}>
          {insightsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <Typography>Loading insights...</Typography>
            </Box>
          ) : insights && insights.length > 0 ? (
            <Grid container spacing={3}>
              {insights.map((insight) => (
                <Grid item xs={12} md={6} key={insight.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        {insight.type === 'trend' && <TrendIcon color="info" />}
                        {insight.type === 'anomaly' && <WarningIcon color="warning" />}
                        {insight.type === 'opportunity' && <ImprovementIcon color="success" />}
                        {insight.type === 'alert' && <WarningIcon color="error" />}
                        <Typography variant="h6" sx={{ ml: 1 }}>
                          {insight.title}
                        </Typography>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {insight.description}
                      </Typography>
                      
                      {insight.metrics.length > 0 && (
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="subtitle2" gutterBottom>
                            Key Metrics
                          </Typography>
                          <Stack spacing={1}>
                            {insight.metrics.map((metric, index) => (
                              <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2">
                                  {metric.name}
                                </Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Typography variant="body2" fontWeight="medium">
                                    {metric.current.toLocaleString()}
                                  </Typography>
                                  <Chip
                                    label={`${metric.change > 0 ? '+' : ''}${metric.change.toFixed(1)}%`}
                                    color={metric.change > 0 ? 'success' : 'error'}
                                    size="small"
                                    sx={{ ml: 1 }}
                                  />
                                </Box>
                              </Box>
                            ))}
                          </Stack>
                        </Box>
                      )}
                      
                      {insight.recommendations.length > 0 && (
                        <Box>
                          <Typography variant="subtitle2" gutterBottom>
                            Recommendations
                          </Typography>
                          <List dense>
                            {insight.recommendations.map((rec, index) => (
                              <ListItem key={index}>
                                <ListItemIcon>
                                  <StarIcon fontSize="small" color="primary" />
                                </ListItemIcon>
                                <ListItemText
                                  primary={rec}
                                  primaryTypographyProps={{ variant: 'body2' }}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </Box>
                      )}
                      
                      <Typography variant="caption" color="text.secondary">
                        {formatDistanceToNow(new Date(insight.createdAt), { addSuffix: true })}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Alert severity="info">
              No performance insights available at the moment.
            </Alert>
          )}
        </TabPanel>

        {/* Applied Actions Tab */}
        <TabPanel value={activeTab} index={2}>
          {recommendations?.filter(r => r.status === 'applied').length === 0 ? (
            <Alert severity="info">
              No recommendations have been applied yet.
            </Alert>
          ) : (
            <Stack spacing={2}>
              {recommendations
                ?.filter(r => r.status === 'applied')
                .map((recommendation) => {
                  const IconComponent = getRecommendationIcon(recommendation.type);
                  
                  return (
                    <Card key={recommendation.id} elevation={1}>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <SuccessIcon color="success" sx={{ mr: 2 }} />
                          <Box>
                            <Typography variant="h6">
                              {recommendation.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Applied {recommendation.appliedAt && format(new Date(recommendation.appliedAt), 'MMM dd, yyyy HH:mm')}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Typography variant="body2" paragraph>
                          {recommendation.description}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="success.main" fontWeight="medium">
                            Expected Impact: {formatImpact(recommendation.impact)}
                          </Typography>
                          
                          {recommendation.feedback ? (
                            <Chip
                              label={recommendation.feedback.helpful ? 'Helpful' : 'Not Helpful'}
                              color={recommendation.feedback.helpful ? 'success' : 'error'}
                              size="small"
                            />
                          ) : (
                            <Button
                              size="small"
                              onClick={() => handleProvideFeedback(recommendation.id, true, 5)}
                            >
                              Provide Feedback
                            </Button>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
            </Stack>
          )}
        </TabPanel>
      </Paper>

      {/* Recommendation Details Dialog */}
      <Dialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedRecommendation && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: `${getRecommendationColor(selectedRecommendation.type)}.main`, mr: 2 }}>
                  {React.createElement(getRecommendationIcon(selectedRecommendation.type), { fontSize: 'small' })}
                </Avatar>
                {selectedRecommendation.title}
              </Box>
            </DialogTitle>
            
            <DialogContent>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Description
                  </Typography>
                  <Typography variant="body2">
                    {selectedRecommendation.description}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    AI Reasoning
                  </Typography>
                  <Typography variant="body2">
                    {selectedRecommendation.reasoning}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Expected Impact
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Metric
                      </Typography>
                      <Typography variant="body1">
                        {selectedRecommendation.impact.metric}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Estimated Change
                      </Typography>
                      <Typography variant="body1" color={selectedRecommendation.impact.estimatedChange > 0 ? 'success.main' : 'error.main'}>
                        {formatImpact(selectedRecommendation.impact)}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Confidence
                      </Typography>
                      <Typography variant="body1">
                        {(selectedRecommendation.impact.confidence * 100).toFixed(0)}%
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Timeframe
                      </Typography>
                      <Typography variant="body1">
                        {selectedRecommendation.impact.timeframe}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
                
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Implementation
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Effort Level
                      </Typography>
                      <Chip
                        label={selectedRecommendation.effort}
                        color={selectedRecommendation.effort === 'low' ? 'success' : selectedRecommendation.effort === 'medium' ? 'warning' : 'error'}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">
                        Time to Implement
                      </Typography>
                      <Typography variant="body1">
                        {selectedRecommendation.timeToImplement}
                      </Typography>
                    </Grid>
                  </Grid>
                  
                  {selectedRecommendation.actionRequired.steps.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Required Steps
                      </Typography>
                      <List dense>
                        {selectedRecommendation.actionRequired.steps.map((step, index) => (
                          <ListItem key={index}>
                            <ListItemText
                              primary={`${index + 1}. ${step}`}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  )}
                </Box>
              </Stack>
            </DialogContent>
            
            <DialogActions>
              <Button onClick={() => setDetailsDialogOpen(false)}>
                Close
              </Button>
              
              {selectedRecommendation.status === 'pending' && (
                <>
                  <Button
                    color="error"
                    onClick={() => {
                      handleDismissRecommendation(selectedRecommendation.id);
                      setDetailsDialogOpen(false);
                    }}
                  >
                    Dismiss
                  </Button>
                  
                  <Button
                    variant="contained"
                    onClick={() => {
                      handleApplyRecommendation(selectedRecommendation.id);
                      setDetailsDialogOpen(false);
                    }}
                  >
                    Apply Recommendation
                  </Button>
                </>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default AIRecommendations;