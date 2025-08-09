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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Divider,
  LinearProgress,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  Psychology as AIIcon,
  TrendingUp as TrendingUpIcon,
  Speed as PerformanceIcon,
  MonetizationOn as CostIcon,
  Timeline as AnalyticsIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  Warning as WarningIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Memory as ModelIcon,
  CloudQueue as ProviderIcon,
  AccessTime as ResponseTimeIcon,
  Assessment as AccuracyIcon,
  Insights as InsightsIcon,
  AutoAwesome as AutoIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { StatsCard } from '../common/StatsCard';
import { PerformanceChart } from '../analytics/PerformanceChart';
import { DataTable } from '../common/DataTable';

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
      id={`ai-tabpanel-${index}`}
      aria-labelledby={`ai-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface AIModelMetrics {
  id: string;
  name: string;
  provider: 'openai' | 'claude' | 'gemini';
  status: 'active' | 'inactive' | 'error';
  usage: {
    requests: number;
    tokens: number;
    cost: number;
  };
  performance: {
    averageResponseTime: number;
    successRate: number;
    accuracy: number;
  };
  lastUsed: string;
}

interface AIInsight {
  id: string;
  type: 'optimization' | 'anomaly' | 'recommendation' | 'alert';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  createdAt: string;
  status: 'new' | 'viewed' | 'acted';
}

interface AIUsageAnalytics {
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  averageResponseTime: number;
  successRate: number;
  topModels: Array<{
    name: string;
    usage: number;
    cost: number;
  }>;
  dailyUsage: Array<{
    date: string;
    requests: number;
    cost: number;
    responseTime: number;
  }>;
}

interface AIDashboardProps {
  timeRange?: '24h' | '7d' | '30d' | '90d';
}

export const AIDashboard: React.FC<AIDashboardProps> = ({ timeRange = '7d' }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRange);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch AI usage analytics
  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
  } = useQuery({
    queryKey: ['ai-analytics', selectedTimeRange],
    queryFn: () => apiClient.ai.getUsageAnalytics(selectedTimeRange),
    staleTime: 300000, // 5 minutes
    refetchInterval: autoRefresh ? 30000 : false, // 30 seconds if auto-refresh enabled
  });

  // Fetch AI model metrics
  const {
    data: modelMetrics,
    isLoading: metricsLoading,
  } = useQuery({
    queryKey: ['ai-model-metrics', selectedTimeRange],
    queryFn: () => apiClient.ai.getModelMetrics(selectedTimeRange),
    staleTime: 300000,
    refetchInterval: autoRefresh ? 30000 : false,
  });

  // Fetch AI insights
  const {
    data: insights,
    isLoading: insightsLoading,
  } = useQuery({
    queryKey: ['ai-insights'],
    queryFn: () => apiClient.ai.getInsights(),
    staleTime: 600000, // 10 minutes
    refetchInterval: autoRefresh ? 60000 : false, // 1 minute
  });

  // Refresh all data mutation
  const refreshDataMutation = useMutation({
    mutationFn: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['ai-analytics'] }),
      queryClient.invalidateQueries({ queryKey: ['ai-model-metrics'] }),
      queryClient.invalidateQueries({ queryKey: ['ai-insights'] }),
    ]),
    onSuccess: () => {
      toast.success('AI dashboard data refreshed');
    },
    onError: (error: any) => {
      toast.error(`Failed to refresh data: ${error.message}`);
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleTimeRangeChange = (event: any) => {
    setSelectedTimeRange(event.target.value);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
      default:
        return 'default';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  if (analyticsError) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load AI dashboard data. Please try again.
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
            AI Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor AI model performance, usage analytics, and intelligent insights
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={selectedTimeRange}
              label="Time Range"
              onChange={handleTimeRangeChange}
            >
              <MenuItem value="24h">Last 24 Hours</MenuItem>
              <MenuItem value="7d">Last 7 Days</MenuItem>
              <MenuItem value="30d">Last 30 Days</MenuItem>
              <MenuItem value="90d">Last 90 Days</MenuItem>
            </Select>
          </FormControl>
          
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
            onClick={() => refreshDataMutation.mutate()}
            disabled={refreshDataMutation.isPending}
          >
            Refresh
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<SettingsIcon />}
            onClick={() => setSettingsOpen(true)}
          >
            Settings
          </Button>
        </Stack>
      </Box>

      {/* Overview Stats */}
      {analyticsLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : analytics && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Total Requests"
              value={formatNumber(analytics.totalRequests)}
              icon={<AnalyticsIcon />}
              trend={{
                value: 12.5,
                direction: 'up',
                period: 'vs last period'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Total Cost"
              value={formatCurrency(analytics.totalCost)}
              icon={<CostIcon />}
              trend={{
                value: 8.3,
                direction: 'up',
                period: 'vs last period'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Avg Response Time"
              value={`${analytics.averageResponseTime.toFixed(0)}ms`}
              icon={<ResponseTimeIcon />}
              trend={{
                value: 5.2,
                direction: 'down',
                period: 'vs last period'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Success Rate"
              value={`${(analytics.successRate * 100).toFixed(1)}%`}
              icon={<SuccessIcon />}
              trend={{
                value: 2.1,
                direction: 'up',
                period: 'vs last period'
              }}
            />
          </Grid>
        </Grid>
      )}

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="AI dashboard tabs">
            <Tab label="Overview" icon={<AnalyticsIcon />} />
            <Tab label="Model Performance" icon={<ModelIcon />} />
            <Tab label="AI Insights" icon={<InsightsIcon />} />
            <Tab label="Usage Analytics" icon={<TrendingUpIcon />} />
          </Tabs>
        </Box>

        {/* Overview Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            {/* Usage Chart */}
            <Grid item xs={12} lg={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    AI Usage Trends
                  </Typography>
                  {analytics?.dailyUsage && (
                    <PerformanceChart
                      data={analytics.dailyUsage.map(item => ({
                        date: item.date,
                        requests: item.requests,
                        cost: item.cost,
                        responseTime: item.responseTime,
                      }))}
                      metrics={[
                        { key: 'requests', label: 'Requests', color: '#1976d2' },
                        { key: 'cost', label: 'Cost ($)', color: '#d32f2f' },
                        { key: 'responseTime', label: 'Response Time (ms)', color: '#ed6c02' },
                      ]}
                      height={300}
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Top Models */}
            <Grid item xs={12} lg={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Top AI Models
                  </Typography>
                  {analytics?.topModels && (
                    <List>
                      {analytics.topModels.map((model, index) => (
                        <ListItem key={index} divider={index < analytics.topModels.length - 1}>
                          <ListItemIcon>
                            <ModelIcon color="primary" />
                          </ListItemIcon>
                          <ListItemText
                            primary={model.name}
                            secondary={`${formatNumber(model.usage)} requests • ${formatCurrency(model.cost)}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Model Performance Tab */}
        <TabPanel value={activeTab} index={1}>
          {metricsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : modelMetrics && (
            <DataTable
              data={modelMetrics}
              columns={[
                {
                  key: 'name',
                  label: 'Model Name',
                  render: (value, row) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <ModelIcon sx={{ mr: 1 }} />
                      <Box>
                        <Typography variant="body2" fontWeight="medium">
                          {value}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.provider}
                        </Typography>
                      </Box>
                    </Box>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (value) => (
                    <Chip
                      label={value}
                      color={getStatusColor(value) as any}
                      size="small"
                    />
                  ),
                },
                {
                  key: 'usage.requests',
                  label: 'Requests',
                  render: (value) => formatNumber(value),
                },
                {
                  key: 'usage.cost',
                  label: 'Cost',
                  render: (value) => formatCurrency(value),
                },
                {
                  key: 'performance.averageResponseTime',
                  label: 'Avg Response Time',
                  render: (value) => `${value.toFixed(0)}ms`,
                },
                {
                  key: 'performance.successRate',
                  label: 'Success Rate',
                  render: (value) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <LinearProgress
                        variant="determinate"
                        value={value * 100}
                        sx={{ width: 60, mr: 1 }}
                      />
                      <Typography variant="body2">
                        {(value * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                  ),
                },
                {
                  key: 'performance.accuracy',
                  label: 'Accuracy',
                  render: (value) => (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <LinearProgress
                        variant="determinate"
                        value={value * 100}
                        color="success"
                        sx={{ width: 60, mr: 1 }}
                      />
                      <Typography variant="body2">
                        {(value * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                  ),
                },
                {
                  key: 'lastUsed',
                  label: 'Last Used',
                  render: (value) => format(new Date(value), 'MMM dd, HH:mm'),
                },
              ]}
              searchable
              sortable
            />
          )}
        </TabPanel>

        {/* AI Insights Tab */}
        <TabPanel value={activeTab} index={2}>
          {insightsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : insights && (
            <Grid container spacing={3}>
              {insights.map((insight) => (
                <Grid item xs={12} md={6} lg={4} key={insight.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {insight.type === 'optimization' && <AutoIcon color="primary" />}
                          {insight.type === 'anomaly' && <WarningIcon color="warning" />}
                          {insight.type === 'recommendation' && <InsightsIcon color="info" />}
                          {insight.type === 'alert' && <ErrorIcon color="error" />}
                          <Typography variant="h6" sx={{ ml: 1 }}>
                            {insight.title}
                          </Typography>
                        </Box>
                        <Chip
                          label={insight.impact}
                          color={getImpactColor(insight.impact) as any}
                          size="small"
                        />
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {insight.description}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.secondary">
                          Confidence: {(insight.confidence * 100).toFixed(0)}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {format(new Date(insight.createdAt), 'MMM dd, HH:mm')}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>

        {/* Usage Analytics Tab */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            {/* Detailed Analytics Charts */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Detailed Usage Analytics
                  </Typography>
                  {analytics?.dailyUsage && (
                    <PerformanceChart
                      data={analytics.dailyUsage}
                      metrics={[
                        { key: 'requests', label: 'Requests', color: '#1976d2' },
                        { key: 'cost', label: 'Cost ($)', color: '#d32f2f' },
                      ]}
                      height={400}
                    />
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>AI Dashboard Settings</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
              }
              label="Enable Auto Refresh"
            />
            
            <FormControl fullWidth>
              <InputLabel>Default Time Range</InputLabel>
              <Select
                value={selectedTimeRange}
                label="Default Time Range"
                onChange={handleTimeRangeChange}
              >
                <MenuItem value="24h">Last 24 Hours</MenuItem>
                <MenuItem value="7d">Last 7 Days</MenuItem>
                <MenuItem value="30d">Last 30 Days</MenuItem>
                <MenuItem value="90d">Last 90 Days</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsOpen(false)}>Cancel</Button>
          <Button onClick={() => setSettingsOpen(false)} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AIDashboard;