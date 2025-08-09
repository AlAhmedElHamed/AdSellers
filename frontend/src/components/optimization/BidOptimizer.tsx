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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  IconButton,
  Tooltip,
  Divider,
  Slider,
  InputAdornment,
} from '@mui/material';
import {
  TrendingUp as OptimizeIcon,
  Settings as SettingsIcon,
  PlayArrow as StartIcon,
  Pause as PauseIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  AutoMode as AutoIcon,
  Speed as PerformanceIcon,
  MonetizationOn as BudgetIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { Campaign } from '../../types/campaign';

interface BidOptimizerProps {
  campaign: Campaign;
}

interface BidStrategy {
  id: string;
  name: string;
  type: 'manual' | 'target_cpa' | 'target_roas' | 'maximize_clicks' | 'maximize_conversions' | 'enhanced_cpc';
  status: 'active' | 'paused' | 'learning';
  platform: string;
  targetValue?: number;
  bidAdjustments: BidAdjustment[];
  performance: {
    avgCpc: number;
    avgCpa: number;
    roas: number;
    impressionShare: number;
    qualityScore: number;
  };
  settings: {
    maxCpc?: number;
    minCpc?: number;
    bidCap?: number;
    dayparting: boolean;
    deviceAdjustments: boolean;
    locationAdjustments: boolean;
    audienceAdjustments: boolean;
  };
  lastOptimized: string;
  optimizationScore: number;
}

interface BidAdjustment {
  id: string;
  type: 'device' | 'location' | 'audience' | 'dayparting' | 'keyword';
  target: string;
  adjustment: number;
  performance: {
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    conversionRate: number;
  };
}

interface BidRecommendation {
  id: string;
  type: 'increase_bid' | 'decrease_bid' | 'add_adjustment' | 'remove_adjustment' | 'change_strategy';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  estimatedImpact: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
  };
  confidence: number;
}

const bidStrategyTypes = [
  { value: 'manual', label: 'Manual CPC', description: 'Set bids manually for full control' },
  { value: 'enhanced_cpc', label: 'Enhanced CPC', description: 'Automatically adjust manual bids' },
  { value: 'target_cpa', label: 'Target CPA', description: 'Optimize for target cost per acquisition' },
  { value: 'target_roas', label: 'Target ROAS', description: 'Optimize for target return on ad spend' },
  { value: 'maximize_clicks', label: 'Maximize Clicks', description: 'Get the most clicks within budget' },
  { value: 'maximize_conversions', label: 'Maximize Conversions', description: 'Get the most conversions within budget' },
];

const adjustmentTypes = [
  { value: 'device', label: 'Device' },
  { value: 'location', label: 'Location' },
  { value: 'audience', label: 'Audience' },
  { value: 'dayparting', label: 'Time of Day' },
  { value: 'keyword', label: 'Keyword' },
];

export const BidOptimizer: React.FC<BidOptimizerProps> = ({ campaign }) => {
  const [selectedStrategy, setSelectedStrategy] = useState<BidStrategy | null>(null);
  const [strategyDialogOpen, setStrategyDialogOpen] = useState(false);
  const [adjustmentDialogOpen, setAdjustmentDialogOpen] = useState(false);
  const [recommendationsOpen, setRecommendationsOpen] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch bid strategies
  const {
    data: bidStrategies,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['bid-strategies', campaign.id],
    queryFn: () => apiClient.ai.getBidStrategies(campaign.id),
    staleTime: 60000,
  });

  // Fetch bid recommendations
  const {
    data: recommendations,
  } = useQuery({
    queryKey: ['bid-recommendations', campaign.id],
    queryFn: () => apiClient.ai.getBidRecommendations(campaign.id),
    staleTime: 300000, // 5 minutes
  });

  // Create/Update bid strategy mutation
  const saveStrategyMutation = useMutation({
    mutationFn: (strategyData: Partial<BidStrategy>) => 
      selectedStrategy?.id 
        ? apiClient.ai.updateBidStrategy(selectedStrategy.id, strategyData)
        : apiClient.ai.createBidStrategy(campaign.id, strategyData),
    onSuccess: () => {
      toast.success(`Bid strategy ${selectedStrategy?.id ? 'updated' : 'created'} successfully`);
      setStrategyDialogOpen(false);
      setSelectedStrategy(null);
      queryClient.invalidateQueries({ queryKey: ['bid-strategies', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to save bid strategy: ${error.message}`);
    },
  });

  // Apply bid recommendation mutation
  const applyRecommendationMutation = useMutation({
    mutationFn: (recommendationId: string) => 
      apiClient.ai.applyBidRecommendation(recommendationId),
    onSuccess: () => {
      toast.success('Recommendation applied successfully');
      queryClient.invalidateQueries({ queryKey: ['bid-strategies', campaign.id] });
      queryClient.invalidateQueries({ queryKey: ['bid-recommendations', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to apply recommendation: ${error.message}`);
    },
  });

  // Optimize bids mutation
  const optimizeBidsMutation = useMutation({
    mutationFn: (strategyId: string) => apiClient.ai.optimizeBids(strategyId),
    onSuccess: () => {
      toast.success('Bid optimization started');
      queryClient.invalidateQueries({ queryKey: ['bid-strategies', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to optimize bids: ${error.message}`);
    },
  });

  const getStrategyColor = (type: BidStrategy['type']) => {
    switch (type) {
      case 'manual': return 'default';
      case 'enhanced_cpc': return 'primary';
      case 'target_cpa': return 'success';
      case 'target_roas': return 'info';
      case 'maximize_clicks': return 'warning';
      case 'maximize_conversions': return 'secondary';
      default: return 'default';
    }
  };

  const getImpactColor = (impact: BidRecommendation['impact']) => {
    switch (impact) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const StrategyDialog = () => {
    const [formData, setFormData] = useState({
      name: selectedStrategy?.name || '',
      type: selectedStrategy?.type || 'manual' as BidStrategy['type'],
      targetValue: selectedStrategy?.targetValue || 0,
      maxCpc: selectedStrategy?.settings.maxCpc || 0,
      minCpc: selectedStrategy?.settings.minCpc || 0,
      bidCap: selectedStrategy?.settings.bidCap || 0,
      dayparting: selectedStrategy?.settings.dayparting || false,
      deviceAdjustments: selectedStrategy?.settings.deviceAdjustments || false,
      locationAdjustments: selectedStrategy?.settings.locationAdjustments || false,
      audienceAdjustments: selectedStrategy?.settings.audienceAdjustments || false,
    });

    const handleSubmit = () => {
      if (!formData.name.trim()) {
        toast.error('Please enter a strategy name');
        return;
      }

      saveStrategyMutation.mutate({
        ...formData,
        settings: {
          maxCpc: formData.maxCpc || undefined,
          minCpc: formData.minCpc || undefined,
          bidCap: formData.bidCap || undefined,
          dayparting: formData.dayparting,
          deviceAdjustments: formData.deviceAdjustments,
          locationAdjustments: formData.locationAdjustments,
          audienceAdjustments: formData.audienceAdjustments,
        },
      });
    };

    const selectedStrategyType = bidStrategyTypes.find(s => s.value === formData.type);
    const requiresTargetValue = ['target_cpa', 'target_roas'].includes(formData.type);

    return (
      <Dialog open={strategyDialogOpen} onClose={() => setStrategyDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedStrategy ? 'Edit Bid Strategy' : 'Create Bid Strategy'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Strategy Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Target CPA - Mobile"
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Bid Strategy Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as BidStrategy['type'] })}
                >
                  {bidStrategyTypes.map((strategy) => (
                    <MenuItem key={strategy.value} value={strategy.value}>
                      <Box>
                        <Typography variant="body2">{strategy.label}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {strategy.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {selectedStrategyType && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  {selectedStrategyType.description}
                </Typography>
              )}
            </Grid>
            
            {requiresTargetValue && (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label={formData.type === 'target_cpa' ? 'Target CPA ($)' : 'Target ROAS'}
                  value={formData.targetValue}
                  onChange={(e) => setFormData({ ...formData, targetValue: Number(e.target.value) })}
                  InputProps={{
                    startAdornment: formData.type === 'target_cpa' ? <InputAdornment position="start">$</InputAdornment> : undefined,
                    endAdornment: formData.type === 'target_roas' ? <InputAdornment position="end">x</InputAdornment> : undefined,
                  }}
                  helperText={formData.type === 'target_cpa' ? 'Target cost per acquisition' : 'Target return on ad spend'}
                />
              </Grid>
            )}
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Max CPC ($)"
                value={formData.maxCpc}
                onChange={(e) => setFormData({ ...formData, maxCpc: Number(e.target.value) })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                helperText="Maximum cost per click"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Min CPC ($)"
                value={formData.minCpc}
                onChange={(e) => setFormData({ ...formData, minCpc: Number(e.target.value) })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                helperText="Minimum cost per click"
              />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>Bid Adjustments</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.dayparting}
                        onChange={(e) => setFormData({ ...formData, dayparting: e.target.checked })}
                      />
                    }
                    label="Time of Day Adjustments"
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.deviceAdjustments}
                        onChange={(e) => setFormData({ ...formData, deviceAdjustments: e.target.checked })}
                      />
                    }
                    label="Device Adjustments"
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.locationAdjustments}
                        onChange={(e) => setFormData({ ...formData, locationAdjustments: e.target.checked })}
                      />
                    }
                    label="Location Adjustments"
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.audienceAdjustments}
                        onChange={(e) => setFormData({ ...formData, audienceAdjustments: e.target.checked })}
                      />
                    }
                    label="Audience Adjustments"
                  />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStrategyDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={saveStrategyMutation.isPending}
          >
            {saveStrategyMutation.isPending ? 'Saving...' : 'Save Strategy'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const RecommendationsDialog = () => {
    return (
      <Dialog open={recommendationsOpen} onClose={() => setRecommendationsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Bid Optimization Recommendations</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {recommendations?.map((rec: BidRecommendation) => (
              <Card key={rec.id} variant="outlined">
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Typography variant="subtitle1" fontWeight="medium">
                          {rec.title}
                        </Typography>
                        <Chip 
                          label={rec.impact} 
                          color={getImpactColor(rec.impact) as any}
                          size="small"
                          sx={{ ml: 2 }}
                        />
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {rec.description}
                      </Typography>
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary">Impressions</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {rec.estimatedImpact.impressions > 0 ? '+' : ''}{rec.estimatedImpact.impressions.toLocaleString()}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary">Clicks</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {rec.estimatedImpact.clicks > 0 ? '+' : ''}{rec.estimatedImpact.clicks.toLocaleString()}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary">Conversions</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {rec.estimatedImpact.conversions > 0 ? '+' : ''}{rec.estimatedImpact.conversions.toLocaleString()}
                          </Typography>
                        </Grid>
                        
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary">Spend</Typography>
                          <Typography variant="body2" fontWeight="medium">
                            {rec.estimatedImpact.spend > 0 ? '+' : ''}${rec.estimatedImpact.spend.toLocaleString()}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                    
                    <Box sx={{ ml: 2 }}>
                      <Typography variant="caption" color="text.secondary">Confidence</Typography>
                      <Typography variant="h6" color="primary.main">
                        {rec.confidence}%
                      </Typography>
                      
                      <Button
                        variant="contained"
                        size="small"
                        sx={{ mt: 1 }}
                        onClick={() => applyRecommendationMutation.mutate(rec.id)}
                        disabled={applyRecommendationMutation.isPending}
                      >
                        Apply
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
            
            {(!recommendations || recommendations.length === 0) && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <OptimizeIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No recommendations available at this time.
                </Typography>
              </Box>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRecommendationsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  };

  if (error) {
    return (
      <Alert severity="error">
        Failed to load bid strategies: {error.message}
      </Alert>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Bid Optimization
        </Typography>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<OptimizeIcon />}
            onClick={() => setRecommendationsOpen(true)}
          >
            View Recommendations ({recommendations?.length || 0})
          </Button>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setSelectedStrategy(null);
              setStrategyDialogOpen(true);
            }}
          >
            Create Strategy
          </Button>
        </Stack>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <PerformanceIcon color="primary" sx={{ fontSize: 32, mb: 1 }} />
              <Typography variant="h6">
                {bidStrategies?.reduce((sum: number, s: BidStrategy) => sum + s.performance.avgCpc, 0)?.toFixed(2) || '0.00'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg CPC
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <BudgetIcon color="success" sx={{ fontSize: 32, mb: 1 }} />
              <Typography variant="h6">
                {bidStrategies?.reduce((sum: number, s: BidStrategy) => sum + s.performance.roas, 0)?.toFixed(1) || '0.0'}x
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg ROAS
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <AutoIcon color="info" sx={{ fontSize: 32, mb: 1 }} />
              <Typography variant="h6">
                {bidStrategies?.filter((s: BidStrategy) => s.type !== 'manual').length || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Automated Strategies
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <OptimizeIcon color="warning" sx={{ fontSize: 32, mb: 1 }} />
              <Typography variant="h6">
                {bidStrategies?.reduce((sum: number, s: BidStrategy) => sum + s.optimizationScore, 0) / (bidStrategies?.length || 1) || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Optimization Score
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Strategies Table */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Strategy Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Avg CPC</TableCell>
              <TableCell align="right">ROAS</TableCell>
              <TableCell align="right">Impression Share</TableCell>
              <TableCell align="right">Optimization Score</TableCell>
              <TableCell align="right">Last Optimized</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bidStrategies?.map((strategy: BidStrategy) => (
              <TableRow key={strategy.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {strategy.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={bidStrategyTypes.find(t => t.value === strategy.type)?.label}
                    color={getStrategyColor(strategy.type) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Chip 
                    label={strategy.status}
                    color={strategy.status === 'active' ? 'success' : strategy.status === 'learning' ? 'warning' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">${strategy.performance.avgCpc.toFixed(2)}</TableCell>
                <TableCell align="right">{strategy.performance.roas.toFixed(1)}x</TableCell>
                <TableCell align="right">{strategy.performance.impressionShare.toFixed(1)}%</TableCell>
                <TableCell align="right">
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                    <Typography variant="body2" sx={{ mr: 1 }}>
                      {strategy.optimizationScore}/100
                    </Typography>
                    <Box sx={{ width: 40 }}>
                      <Slider
                        value={strategy.optimizationScore}
                        min={0}
                        max={100}
                        size="small"
                        disabled
                        sx={{ color: strategy.optimizationScore > 70 ? 'success.main' : strategy.optimizationScore > 40 ? 'warning.main' : 'error.main' }}
                      />
                    </Box>
                  </Box>
                </TableCell>
                <TableCell align="right">
                  {format(new Date(strategy.lastOptimized), 'MMM dd')}
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="Optimize Now">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => optimizeBidsMutation.mutate(strategy.id)}
                        disabled={optimizeBidsMutation.isPending}
                      >
                        <OptimizeIcon />
                      </IconButton>
                    </Tooltip>
                    
                    <Tooltip title="Edit Strategy">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedStrategy(strategy);
                          setStrategyDialogOpen(true);
                        }}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            
            {(!bidStrategies || bidStrategies.length === 0) && (
              <TableRow>
                <TableCell colSpan={9} sx={{ textAlign: 'center', py: 4 }}>
                  <SettingsIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary">
                    No bid strategies found. Create your first strategy to start optimizing!
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialogs */}
      <StrategyDialog />
      <RecommendationsDialog />
    </Paper>
  );
};

export default BidOptimizer;