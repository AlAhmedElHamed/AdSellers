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
  LinearProgress,
  Alert,
  IconButton,
  Tooltip,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  PlayArrow as StartIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Science as ABTestIcon,
  TrendingUp as WinnerIcon,
  TrendingDown as LoserIcon,
  Remove as TieIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { Campaign } from '../../types/campaign';

interface ABTestManagerProps {
  campaign: Campaign;
}

interface ABTest {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'running' | 'paused' | 'completed';
  testType: 'creative' | 'audience' | 'bid' | 'landing_page';
  variants: ABTestVariant[];
  startDate: string;
  endDate?: string;
  trafficSplit: number;
  primaryMetric: string;
  confidenceLevel: number;
  statisticalSignificance: boolean;
  winner?: string;
  results?: ABTestResults;
}

interface ABTestVariant {
  id: string;
  name: string;
  description: string;
  trafficPercentage: number;
  isControl: boolean;
  config: Record<string, any>;
  metrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    ctr: number;
    conversionRate: number;
    cpc: number;
  };
}

interface ABTestResults {
  duration: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  totalSpend: number;
  winnerVariant: string;
  confidenceLevel: number;
  liftPercentage: number;
  pValue: number;
}

const testTypes = [
  { value: 'creative', label: 'Creative/Ad Copy' },
  { value: 'audience', label: 'Audience Targeting' },
  { value: 'bid', label: 'Bid Strategy' },
  { value: 'landing_page', label: 'Landing Page' },
];

const primaryMetrics = [
  { value: 'ctr', label: 'Click-Through Rate' },
  { value: 'conversionRate', label: 'Conversion Rate' },
  { value: 'cpc', label: 'Cost Per Click' },
  { value: 'roas', label: 'Return on Ad Spend' },
];

export const ABTestManager: React.FC<ABTestManagerProps> = ({ campaign }) => {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch A/B tests
  const {
    data: abTests,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['ab-tests', campaign.id],
    queryFn: () => apiClient.ai.getABTests(campaign.id),
    staleTime: 60000,
  });

  // Create A/B test mutation
  const createTestMutation = useMutation({
    mutationFn: (testData: Partial<ABTest>) => 
      apiClient.ai.createABTest(campaign.id, testData),
    onSuccess: () => {
      toast.success('A/B test created successfully');
      setCreateDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['ab-tests', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to create A/B test: ${error.message}`);
    },
  });

  // Control A/B test mutation (start/pause/stop)
  const controlTestMutation = useMutation({
    mutationFn: ({ testId, action }: { testId: string; action: 'start' | 'pause' | 'stop' }) =>
      apiClient.ai.controlABTest(testId, action),
    onSuccess: (_, { action }) => {
      toast.success(`A/B test ${action}ed successfully`);
      queryClient.invalidateQueries({ queryKey: ['ab-tests', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to control A/B test: ${error.message}`);
    },
  });

  // Delete A/B test mutation
  const deleteTestMutation = useMutation({
    mutationFn: (testId: string) => apiClient.ai.deleteABTest(testId),
    onSuccess: () => {
      toast.success('A/B test deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['ab-tests', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to delete A/B test: ${error.message}`);
    },
  });

  const getStatusColor = (status: ABTest['status']) => {
    switch (status) {
      case 'running': return 'success';
      case 'paused': return 'warning';
      case 'completed': return 'info';
      default: return 'default';
    }
  };

  const getVariantPerformance = (variant: ABTestVariant, controlVariant: ABTestVariant) => {
    if (variant.isControl) return 'control';
    
    const variantCTR = variant.metrics.ctr;
    const controlCTR = controlVariant.metrics.ctr;
    
    if (variantCTR > controlCTR * 1.05) return 'winner';
    if (variantCTR < controlCTR * 0.95) return 'loser';
    return 'neutral';
  };

  const CreateTestDialog = () => {
    const [formData, setFormData] = useState({
      name: '',
      description: '',
      testType: 'creative' as ABTest['testType'],
      primaryMetric: 'ctr',
      trafficSplit: 50,
      confidenceLevel: 95,
    });

    const handleSubmit = () => {
      if (!formData.name.trim()) {
        toast.error('Please enter a test name');
        return;
      }

      createTestMutation.mutate({
        ...formData,
        status: 'draft',
        variants: [
          {
            id: 'control',
            name: 'Control',
            description: 'Original version',
            trafficPercentage: 50,
            isControl: true,
            config: {},
            metrics: {
              impressions: 0,
              clicks: 0,
              conversions: 0,
              spend: 0,
              ctr: 0,
              conversionRate: 0,
              cpc: 0,
            },
          },
          {
            id: 'variant-a',
            name: 'Variant A',
            description: 'Test version',
            trafficPercentage: 50,
            isControl: false,
            config: {},
            metrics: {
              impressions: 0,
              clicks: 0,
              conversions: 0,
              spend: 0,
              ctr: 0,
              conversionRate: 0,
              cpc: 0,
            },
          },
        ],
      });
    };

    return (
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New A/B Test</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Test Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Creative Headline Test"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what you're testing and your hypothesis"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Test Type</InputLabel>
                <Select
                  value={formData.testType}
                  onChange={(e) => setFormData({ ...formData, testType: e.target.value as ABTest['testType'] })}
                >
                  {testTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Primary Metric</InputLabel>
                <Select
                  value={formData.primaryMetric}
                  onChange={(e) => setFormData({ ...formData, primaryMetric: e.target.value })}
                >
                  {primaryMetrics.map((metric) => (
                    <MenuItem key={metric.value} value={metric.value}>
                      {metric.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Traffic Split (%)"
                value={formData.trafficSplit}
                onChange={(e) => setFormData({ ...formData, trafficSplit: Number(e.target.value) })}
                inputProps={{ min: 10, max: 90 }}
                helperText="Percentage of traffic for the test variant"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Confidence Level (%)"
                value={formData.confidenceLevel}
                onChange={(e) => setFormData({ ...formData, confidenceLevel: Number(e.target.value) })}
                inputProps={{ min: 90, max: 99 }}
                helperText="Statistical confidence required"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={createTestMutation.isPending}
          >
            {createTestMutation.isPending ? 'Creating...' : 'Create Test'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const TestDetailsDialog = () => {
    if (!selectedTest) return null;

    const controlVariant = selectedTest.variants.find(v => v.isControl);
    
    return (
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              {selectedTest.name}
              <Chip 
                label={selectedTest.status} 
                color={getStatusColor(selectedTest.status) as any}
                size="small"
                sx={{ ml: 2 }}
              />
            </Box>
            
            <Stack direction="row" spacing={1}>
              {selectedTest.status === 'draft' && (
                <Button
                  startIcon={<StartIcon />}
                  onClick={() => controlTestMutation.mutate({ testId: selectedTest.id, action: 'start' })}
                  disabled={controlTestMutation.isPending}
                >
                  Start Test
                </Button>
              )}
              
              {selectedTest.status === 'running' && (
                <>
                  <Button
                    startIcon={<PauseIcon />}
                    onClick={() => controlTestMutation.mutate({ testId: selectedTest.id, action: 'pause' })}
                    disabled={controlTestMutation.isPending}
                  >
                    Pause
                  </Button>
                  <Button
                    startIcon={<StopIcon />}
                    color="error"
                    onClick={() => controlTestMutation.mutate({ testId: selectedTest.id, action: 'stop' })}
                    disabled={controlTestMutation.isPending}
                  >
                    Stop
                  </Button>
                </>
              )}
              
              {selectedTest.status === 'paused' && (
                <Button
                  startIcon={<StartIcon />}
                  onClick={() => controlTestMutation.mutate({ testId: selectedTest.id, action: 'start' })}
                  disabled={controlTestMutation.isPending}
                >
                  Resume
                </Button>
              )}
            </Stack>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Grid container spacing={3}>
            {/* Test Info */}
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>Test Information</Typography>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="body2" color="text.secondary">Description</Typography>
                  <Typography variant="body1">{selectedTest.description}</Typography>
                </Box>
                
                <Box>
                  <Typography variant="body2" color="text.secondary">Test Type</Typography>
                  <Typography variant="body1">
                    {testTypes.find(t => t.value === selectedTest.testType)?.label}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="body2" color="text.secondary">Primary Metric</Typography>
                  <Typography variant="body1">
                    {primaryMetrics.find(m => m.value === selectedTest.primaryMetric)?.label}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="body2" color="text.secondary">Duration</Typography>
                  <Typography variant="body1">
                    {format(new Date(selectedTest.startDate), 'MMM dd, yyyy')}
                    {selectedTest.endDate && ` - ${format(new Date(selectedTest.endDate), 'MMM dd, yyyy')}`}
                  </Typography>
                </Box>
              </Stack>
            </Grid>
            
            {/* Variants Performance */}
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>Variant Performance</Typography>
              
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Variant</TableCell>
                      <TableCell align="right">Traffic %</TableCell>
                      <TableCell align="right">Impressions</TableCell>
                      <TableCell align="right">Clicks</TableCell>
                      <TableCell align="right">CTR</TableCell>
                      <TableCell align="right">Conversions</TableCell>
                      <TableCell align="right">Conv. Rate</TableCell>
                      <TableCell align="right">Performance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedTest.variants.map((variant) => {
                      const performance = controlVariant ? getVariantPerformance(variant, controlVariant) : 'neutral';
                      
                      return (
                        <TableRow key={variant.id}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              {variant.name}
                              {variant.isControl && (
                                <Chip label="Control" size="small" sx={{ ml: 1 }} />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell align="right">{variant.trafficPercentage}%</TableCell>
                          <TableCell align="right">{variant.metrics.impressions.toLocaleString()}</TableCell>
                          <TableCell align="right">{variant.metrics.clicks.toLocaleString()}</TableCell>
                          <TableCell align="right">{variant.metrics.ctr.toFixed(2)}%</TableCell>
                          <TableCell align="right">{variant.metrics.conversions.toLocaleString()}</TableCell>
                          <TableCell align="right">{variant.metrics.conversionRate.toFixed(2)}%</TableCell>
                          <TableCell align="right">
                            {performance === 'winner' && <WinnerIcon color="success" />}
                            {performance === 'loser' && <LoserIcon color="error" />}
                            {performance === 'neutral' && <TieIcon color="action" />}
                            {performance === 'control' && <Chip label="Control" size="small" />}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            
            {/* Statistical Significance */}
            {selectedTest.results && (
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="h6" gutterBottom>Statistical Results</Typography>
                
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="primary.main">
                          {selectedTest.results.confidenceLevel}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Confidence Level
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="success.main">
                          {selectedTest.results.liftPercentage > 0 ? '+' : ''}{selectedTest.results.liftPercentage.toFixed(1)}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Performance Lift
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="info.main">
                          {selectedTest.results.pValue.toFixed(4)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          P-Value
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} sm={6} md={3}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h4">
                          {selectedTest.results.duration}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Days Running
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
                
                {selectedTest.statisticalSignificance && (
                  <Alert severity="success" sx={{ mt: 2 }}>
                    <strong>Statistical Significance Achieved!</strong> 
                    The test results are statistically significant with {selectedTest.results.confidenceLevel}% confidence.
                    Winner: {selectedTest.results.winnerVariant}
                  </Alert>
                )}
              </Grid>
            )}
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  };

  if (error) {
    return (
      <Alert severity="error">
        Failed to load A/B tests: {error.message}
      </Alert>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          A/B Testing
        </Typography>
        
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Create Test
        </Button>
      </Box>

      {/* Tests Table */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Test Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Primary Metric</TableCell>
              <TableCell align="right">Variants</TableCell>
              <TableCell align="right">Traffic Split</TableCell>
              <TableCell align="right">Duration</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {abTests?.map((test: ABTest) => (
              <TableRow key={test.id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="body2" fontWeight="medium">
                      {test.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {test.description}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  {testTypes.find(t => t.value === test.testType)?.label}
                </TableCell>
                <TableCell>
                  <Chip 
                    label={test.status} 
                    color={getStatusColor(test.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {primaryMetrics.find(m => m.value === test.primaryMetric)?.label}
                </TableCell>
                <TableCell align="right">{test.variants.length}</TableCell>
                <TableCell align="right">{test.trafficSplit}%</TableCell>
                <TableCell align="right">
                  {test.startDate ? format(new Date(test.startDate), 'MMM dd') : 'Not started'}
                </TableCell>
                <TableCell align="right">
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="View Details">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedTest(test);
                          setViewDialogOpen(true);
                        }}
                      >
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deleteTestMutation.mutate(test.id)}
                        disabled={test.status === 'running'}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            
            {(!abTests || abTests.length === 0) && (
              <TableRow>
                <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>
                  <ABTestIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary">
                    No A/B tests found. Create your first test to start optimizing!
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialogs */}
      <CreateTestDialog />
      <TestDetailsDialog />
    </Paper>
  );
};

export default ABTestManager;