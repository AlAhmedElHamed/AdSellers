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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  Tabs,
  Tab,
  Slider,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Speed as OptimizationIcon,
  TrendingUp as TrendingUpIcon,
  MonetizationOn as BudgetIcon,
  Psychology as AIIcon,
  Assessment as AnalyticsIcon,
  AutoAwesome as AutoIcon,
  Settings as SettingsIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Refresh as RefreshIcon,
  Timeline as TimelineIcon,
  ExpandMore as ExpandIcon,
  Science as ABTestIcon,
  BarChart as BidIcon,
  AccountBalance as AllocationIcon,
  Insights as InsightsIcon,
  CheckCircle as SuccessIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Schedule as ScheduleIcon,
  Target as TargetIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';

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
      id={`optimization-tabpanel-${index}`}
      aria-labelledby={`optimization-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface AutoBiddingStrategy {
  id: string;
  name: string;
  type: 'target_cpa' | 'target_roas' | 'maximize_clicks' | 'maximize_conversions' | 'target_impression_share';
  status: 'active' | 'inactive' | 'learning' | 'error';
  campaigns: string[];
  settings: {
    targetValue?: number;
    maxBid?: number;
    minBid?: number;
    aggressiveness: 'conservative' | 'moderate' | 'aggressive';
  };
  performance: {
    currentCPA?: number;
    currentROAS?: number;
    impressionShare?: number;
    clicks: number;
    conversions: number;
    cost: number;
  };
  createdAt: string;
  lastOptimized: string;
}

interface BudgetAllocation {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'pending';
  totalBudget: number;
  allocations: Array<{
    campaignId: string;
    campaignName: string;
    currentBudget: number;
    recommendedBudget: number;
    performance: {
      roas: number;
      cpa: number;
      clicks: number;
      conversions: number;
    };
    priority: 'high' | 'medium' | 'low';
  }>;
  optimization: {
    frequency: 'daily' | 'weekly' | 'bi-weekly';
    lastRun: string;
    nextRun: string;
    improvementTarget: number;
  };
  results: {
    totalImprovement: number;
    budgetUtilization: number;
    performanceGain: number;
  };
}

interface ABTest {
  id: string;
  name: string;
  type: 'creative' | 'audience' | 'bidding' | 'landing_page' | 'budget';
  status: 'running' | 'completed' | 'paused' | 'draft';
  campaigns: string[];
  variants: Array<{
    id: string;
    name: string;
    traffic: number;
    performance: {
      impressions: number;
      clicks: number;
      conversions: number;
      ctr: number;
      cvr: number;
      cpa: number;
      roas: number;
    };
    isControl: boolean;
    isWinner?: boolean;
  }>;
  settings: {
    trafficSplit: number[];
    duration: number;
    confidenceLevel: number;
    minimumSampleSize: number;
  };
  results?: {
    winner: string;
    confidence: number;
    improvement: number;
    significance: boolean;
  };
  startDate: string;
  endDate?: string;
  createdAt: string;
}

interface PerformanceOptimizationProps {
  campaignId?: string;
}

export const PerformanceOptimization: React.FC<PerformanceOptimizationProps> = ({ campaignId }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedStrategy, setSelectedStrategy] = useState<AutoBiddingStrategy | null>(null);
  const [selectedAllocation, setSelectedAllocation] = useState<BudgetAllocation | null>(null);
  const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);
  const [strategyDialogOpen, setStrategyDialogOpen] = useState(false);
  const [allocationDialogOpen, setAllocationDialogOpen] = useState(false);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createType, setCreateType] = useState<'bidding' | 'allocation' | 'abtest'>('bidding');
  
  const queryClient = useQueryClient();

  // Fetch auto-bidding strategies
  const {
    data: biddingStrategies,
    isLoading: biddingLoading,
  } = useQuery({
    queryKey: ['auto-bidding-strategies', campaignId],
    queryFn: () => apiClient.optimization.getBiddingStrategies(campaignId),
    staleTime: 300000,
  });

  // Fetch budget allocations
  const {
    data: budgetAllocations,
    isLoading: allocationLoading,
  } = useQuery({
    queryKey: ['budget-allocations', campaignId],
    queryFn: () => apiClient.optimization.getBudgetAllocations(campaignId),
    staleTime: 300000,
  });

  // Fetch A/B tests
  const {
    data: abTests,
    isLoading: testsLoading,
  } = useQuery({
    queryKey: ['ab-tests', campaignId],
    queryFn: () => apiClient.optimization.getABTests(campaignId),
    staleTime: 300000,
  });

  // Fetch optimization overview
  const {
    data: overview,
    isLoading: overviewLoading,
  } = useQuery({
    queryKey: ['optimization-overview', campaignId],
    queryFn: () => apiClient.optimization.getOverview(campaignId),
    staleTime: 300000,
  });

  // Create strategy mutation
  const createStrategyMutation = useMutation({
    mutationFn: (data: Partial<AutoBiddingStrategy>) => 
      apiClient.optimization.createBiddingStrategy(data),
    onSuccess: () => {
      toast.success('Auto-bidding strategy created successfully');
      queryClient.invalidateQueries({ queryKey: ['auto-bidding-strategies'] });
      setCreateDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to create strategy: ${error.message}`);
    },
  });

  // Update strategy mutation
  const updateStrategyMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AutoBiddingStrategy> }) => 
      apiClient.optimization.updateBiddingStrategy(id, data),
    onSuccess: () => {
      toast.success('Strategy updated successfully');
      queryClient.invalidateQueries({ queryKey: ['auto-bidding-strategies'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to update strategy: ${error.message}`);
    },
  });

  // Create allocation mutation
  const createAllocationMutation = useMutation({
    mutationFn: (data: Partial<BudgetAllocation>) => 
      apiClient.optimization.createBudgetAllocation(data),
    onSuccess: () => {
      toast.success('Budget allocation created successfully');
      queryClient.invalidateQueries({ queryKey: ['budget-allocations'] });
      setCreateDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to create allocation: ${error.message}`);
    },
  });

  // Create A/B test mutation
  const createABTestMutation = useMutation({
    mutationFn: (data: Partial<ABTest>) => 
      apiClient.optimization.createABTest(data),
    onSuccess: () => {
      toast.success('A/B test created successfully');
      queryClient.invalidateQueries({ queryKey: ['ab-tests'] });
      setCreateDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to create A/B test: ${error.message}`);
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleCreateNew = (type: 'bidding' | 'allocation' | 'abtest') => {
    setCreateType(type);
    setCreateDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'running':
        return 'success';
      case 'inactive':
      case 'paused':
        return 'warning';
      case 'error':
        return 'error';
      case 'learning':
      case 'pending':
        return 'info';
      case 'completed':
        return 'primary';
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

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            <OptimizationIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Performance Optimization
          </Typography>
          <Typography variant="body2" color="text.secondary">
            AI-powered auto-bidding, budget allocation, and A/B testing automation
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['auto-bidding-strategies'] });
              queryClient.invalidateQueries({ queryKey: ['budget-allocations'] });
              queryClient.invalidateQueries({ queryKey: ['ab-tests'] });
            }}
          >
            Refresh
          </Button>
          
          <Button
            variant="contained"
            startIcon={<AutoIcon />}
            onClick={() => handleCreateNew('bidding')}
          >
            Create Optimization
          </Button>
        </Stack>
      </Box>

      {/* Overview Stats */}
      {overviewLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <Typography>Loading overview...</Typography>
        </Box>
      ) : overview && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Active Strategies"
              value={overview.activeStrategies.toString()}
              icon={<BidIcon />}
              trend={{
                value: overview.strategiesTrend,
                direction: overview.strategiesTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Budget Optimized"
              value={formatCurrency(overview.optimizedBudget)}
              icon={<AllocationIcon />}
              trend={{
                value: overview.budgetTrend,
                direction: overview.budgetTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Running Tests"
              value={overview.runningTests.toString()}
              icon={<ABTestIcon />}
              trend={{
                value: overview.testsTrend,
                direction: overview.testsTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Performance Gain"
              value={formatPercentage(overview.performanceGain)}
              icon={<TrendingUpIcon />}
              trend={{
                value: overview.gainTrend,
                direction: overview.gainTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
        </Grid>
      )}

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="optimization tabs">
            <Tab label="Auto-Bidding" icon={<BidIcon />} />
            <Tab label="Budget Allocation" icon={<AllocationIcon />} />
            <Tab label="A/B Testing" icon={<ABTestIcon />} />
            <Tab label="Insights" icon={<InsightsIcon />} />
          </Tabs>
        </Box>

        {/* Auto-Bidding Tab */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">
              Auto-Bidding Strategies
            </Typography>
            <Button
              variant="contained"
              startIcon={<AutoIcon />}
              onClick={() => handleCreateNew('bidding')}
            >
              Create Strategy
            </Button>
          </Box>
          
          {biddingLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <Typography>Loading strategies...</Typography>
            </Box>
          ) : biddingStrategies && biddingStrategies.length > 0 ? (
            <Grid container spacing={3}>
              {biddingStrategies.map((strategy) => (
                <Grid item xs={12} md={6} lg={4} key={strategy.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {strategy.name}
                          </Typography>
                          <Chip
                            label={strategy.status}
                            color={getStatusColor(strategy.status) as any}
                            size="small"
                          />
                        </Box>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedStrategy(strategy);
                            setStrategyDialogOpen(true);
                          }}
                        >
                          <SettingsIcon />
                        </IconButton>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Type: {strategy.type.replace('_', ' ').toUpperCase()}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Campaigns: {strategy.campaigns.length}
                      </Typography>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Stack spacing={1}>
                        {strategy.performance.currentCPA && (
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2">Current CPA:</Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {formatCurrency(strategy.performance.currentCPA)}
                            </Typography>
                          </Box>
                        )}
                        
                        {strategy.performance.currentROAS && (
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2">Current ROAS:</Typography>
                            <Typography variant="body2" fontWeight="medium">
                              {strategy.performance.currentROAS.toFixed(2)}x
                            </Typography>
                          </Box>
                        )}
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2">Conversions:</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {strategy.performance.conversions.toLocaleString()}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2">Cost:</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {formatCurrency(strategy.performance.cost)}
                          </Typography>
                        </Box>
                      </Stack>
                      
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                        Last optimized: {formatDistanceToNow(new Date(strategy.lastOptimized), { addSuffix: true })}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Alert severity="info">
              No auto-bidding strategies found. Create your first strategy to get started.
            </Alert>
          )}
        </TabPanel>

        {/* Budget Allocation Tab */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">
              Budget Allocation Plans
            </Typography>
            <Button
              variant="contained"
              startIcon={<AllocationIcon />}
              onClick={() => handleCreateNew('allocation')}
            >
              Create Allocation
            </Button>
          </Box>
          
          {allocationLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <Typography>Loading allocations...</Typography>
            </Box>
          ) : budgetAllocations && budgetAllocations.length > 0 ? (
            <Stack spacing={3}>
              {budgetAllocations.map((allocation) => (
                <Card key={allocation.id}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h6" gutterBottom>
                          {allocation.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={allocation.status}
                            color={getStatusColor(allocation.status) as any}
                            size="small"
                          />
                          <Typography variant="body2" color="text.secondary">
                            Total Budget: {formatCurrency(allocation.totalBudget)}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Stack direction="row" spacing={1}>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedAllocation(allocation);
                            setAllocationDialogOpen(true);
                          }}
                        >
                          <SettingsIcon />
                        </IconButton>
                      </Stack>
                    </Box>
                    
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={8}>
                        <Typography variant="subtitle2" gutterBottom>
                          Campaign Allocations
                        </Typography>
                        <DataTable
                          data={allocation.allocations}
                          columns={[
                            {
                              key: 'campaignName',
                              label: 'Campaign',
                            },
                            {
                              key: 'currentBudget',
                              label: 'Current Budget',
                              render: (value) => formatCurrency(value),
                            },
                            {
                              key: 'recommendedBudget',
                              label: 'Recommended',
                              render: (value) => formatCurrency(value),
                            },
                            {
                              key: 'performance.roas',
                              label: 'ROAS',
                              render: (value) => `${value.toFixed(2)}x`,
                            },
                            {
                              key: 'priority',
                              label: 'Priority',
                              render: (value) => (
                                <Chip
                                  label={value}
                                  color={value === 'high' ? 'error' : value === 'medium' ? 'warning' : 'success'}
                                  size="small"
                                />
                              ),
                            },
                          ]}
                          pageSize={5}
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={4}>
                        <Typography variant="subtitle2" gutterBottom>
                          Optimization Results
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Total Improvement
                            </Typography>
                            <Typography variant="h6" color="success.main">
                              +{formatPercentage(allocation.results.totalImprovement)}
                            </Typography>
                          </Box>
                          
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Budget Utilization
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <LinearProgress
                                variant="determinate"
                                value={allocation.results.budgetUtilization * 100}
                                sx={{ width: 100, mr: 1 }}
                              />
                              <Typography variant="body2">
                                {formatPercentage(allocation.results.budgetUtilization)}
                              </Typography>
                            </Box>
                          </Box>
                          
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Performance Gain
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                              +{formatPercentage(allocation.results.performanceGain)}
                            </Typography>
                          </Box>
                          
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Next Optimization
                            </Typography>
                            <Typography variant="body2">
                              {format(new Date(allocation.optimization.nextRun), 'MMM dd, yyyy')}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          ) : (
            <Alert severity="info">
              No budget allocation plans found. Create your first allocation plan to optimize budget distribution.
            </Alert>
          )}
        </TabPanel>

        {/* A/B Testing Tab */}
        <TabPanel value={activeTab} index={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">
              A/B Tests
            </Typography>
            <Button
              variant="contained"
              startIcon={<ABTestIcon />}
              onClick={() => handleCreateNew('abtest')}
            >
              Create A/B Test
            </Button>
          </Box>
          
          {testsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <Typography>Loading tests...</Typography>
            </Box>
          ) : abTests && abTests.length > 0 ? (
            <Stack spacing={3}>
              {abTests.map((test) => (
                <Card key={test.id}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h6" gutterBottom>
                          {test.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={test.status}
                            color={getStatusColor(test.status) as any}
                            size="small"
                          />
                          <Chip
                            label={test.type}
                            variant="outlined"
                            size="small"
                          />
                          <Typography variant="body2" color="text.secondary">
                            {test.variants.length} variants
                          </Typography>
                        </Box>
                      </Box>
                      
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedTest(test);
                          setTestDialogOpen(true);
                        }}
                      >
                        <AnalyticsIcon />
                      </IconButton>
                    </Box>
                    
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={8}>
                        <Typography variant="subtitle2" gutterBottom>
                          Variant Performance
                        </Typography>
                        <DataTable
                          data={test.variants}
                          columns={[
                            {
                              key: 'name',
                              label: 'Variant',
                              render: (value, row) => (
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  {row.isControl && <Chip label="Control" size="small" sx={{ mr: 1 }} />}
                                  {row.isWinner && <Chip label="Winner" color="success" size="small" sx={{ mr: 1 }} />}
                                  {value}
                                </Box>
                              ),
                            },
                            {
                              key: 'traffic',
                              label: 'Traffic',
                              render: (value) => formatPercentage(value),
                            },
                            {
                              key: 'performance.ctr',
                              label: 'CTR',
                              render: (value) => formatPercentage(value),
                            },
                            {
                              key: 'performance.cvr',
                              label: 'CVR',
                              render: (value) => formatPercentage(value),
                            },
                            {
                              key: 'performance.cpa',
                              label: 'CPA',
                              render: (value) => formatCurrency(value),
                            },
                            {
                              key: 'performance.roas',
                              label: 'ROAS',
                              render: (value) => `${value.toFixed(2)}x`,
                            },
                          ]}
                          pageSize={5}
                        />
                      </Grid>
                      
                      <Grid item xs={12} md={4}>
                        <Typography variant="subtitle2" gutterBottom>
                          Test Details
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Duration
                            </Typography>
                            <Typography variant="body2">
                              {test.settings.duration} days
                            </Typography>
                          </Box>
                          
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Confidence Level
                            </Typography>
                            <Typography variant="body2">
                              {formatPercentage(test.settings.confidenceLevel)}
                            </Typography>
                          </Box>
                          
                          {test.results && (
                            <>
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  Winner
                                </Typography>
                                <Typography variant="body1" fontWeight="medium">
                                  {test.results.winner}
                                </Typography>
                              </Box>
                              
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  Improvement
                                </Typography>
                                <Typography variant="body1" color="success.main" fontWeight="medium">
                                  +{formatPercentage(test.results.improvement)}
                                </Typography>
                              </Box>
                              
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  Statistical Significance
                                </Typography>
                                <Chip
                                  label={test.results.significance ? 'Significant' : 'Not Significant'}
                                  color={test.results.significance ? 'success' : 'warning'}
                                  size="small"
                                />
                              </Box>
                            </>
                          )}
                          
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Started
                            </Typography>
                            <Typography variant="body2">
                              {format(new Date(test.startDate), 'MMM dd, yyyy')}
                            </Typography>
                          </Box>
                        </Stack>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          ) : (
            <Alert severity="info">
              No A/B tests found. Create your first test to start optimizing performance.
            </Alert>
          )}
        </TabPanel>

        {/* Insights Tab */}
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" gutterBottom>
            Optimization Insights
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Performance Trends
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    AI-powered insights coming soon...
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Optimization Opportunities
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Smart recommendations coming soon...
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Create {createType === 'bidding' ? 'Auto-Bidding Strategy' : createType === 'allocation' ? 'Budget Allocation' : 'A/B Test'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {createType === 'bidding' && 'Set up automated bidding to optimize for your target metrics.'}
            {createType === 'allocation' && 'Create intelligent budget distribution across campaigns.'}
            {createType === 'abtest' && 'Design experiments to test different strategies and creatives.'}
          </Typography>
          
          <Alert severity="info" sx={{ mt: 2 }}>
            Detailed creation forms coming soon...
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled>
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PerformanceOptimization;