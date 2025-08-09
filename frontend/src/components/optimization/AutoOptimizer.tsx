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
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Slider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Tooltip,
  InputAdornment,
} from '@mui/material';
import {
  AutoMode as AutoIcon,
  Settings as SettingsIcon,
  PlayArrow as StartIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  ExpandMore as ExpandIcon,
  Schedule as ScheduleIcon,
  TrendingUp as PerformanceIcon,
  MonetizationOn as BudgetIcon,
  Speed as SpeedIcon,
  Security as SafetyIcon,
  Visibility as ViewIcon,
  History as HistoryIcon,
  Warning as WarningIcon,
  CheckCircle as SuccessIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { Campaign } from '../../types/campaign';

interface AutoOptimizerProps {
  campaign: Campaign;
}

interface AutoOptimizationRule {
  id: string;
  name: string;
  description: string;
  type: 'budget' | 'bid' | 'audience' | 'creative' | 'schedule' | 'keyword';
  status: 'active' | 'paused' | 'completed';
  trigger: {
    metric: string;
    condition: 'greater_than' | 'less_than' | 'equals' | 'between';
    value: number;
    threshold?: number;
    timeframe: string;
  };
  action: {
    type: string;
    parameters: Record<string, any>;
    maxChange: number;
    frequency: string;
  };
  safety: {
    maxBudgetChange: number;
    maxBidChange: number;
    requireApproval: boolean;
    pauseOnAnomaly: boolean;
  };
  performance: {
    timesTriggered: number;
    lastTriggered?: string;
    avgImpact: number;
    successRate: number;
  };
  schedule: {
    enabled: boolean;
    startTime?: string;
    endTime?: string;
    daysOfWeek: string[];
    timezone: string;
  };
}

interface AutoOptimizationSettings {
  enabled: boolean;
  aggressiveness: 'conservative' | 'moderate' | 'aggressive';
  maxDailyChanges: number;
  requireApproval: boolean;
  notifications: {
    email: boolean;
    inApp: boolean;
    onSuccess: boolean;
    onFailure: boolean;
  };
  safety: {
    maxBudgetChange: number;
    maxBidChange: number;
    pauseOnAnomaly: boolean;
    rollbackOnFailure: boolean;
  };
}

interface OptimizationHistory {
  id: string;
  ruleId: string;
  ruleName: string;
  timestamp: string;
  action: string;
  parameters: Record<string, any>;
  result: 'success' | 'failure' | 'pending';
  impact: {
    metric: string;
    before: number;
    after: number;
    change: number;
  };
  rollbackAvailable: boolean;
}

const ruleTypes = [
  { value: 'budget', label: 'Budget Optimization', icon: BudgetIcon },
  { value: 'bid', label: 'Bid Optimization', icon: SpeedIcon },
  { value: 'audience', label: 'Audience Optimization', icon: PerformanceIcon },
  { value: 'creative', label: 'Creative Optimization', icon: AutoIcon },
  { value: 'schedule', label: 'Schedule Optimization', icon: ScheduleIcon },
  { value: 'keyword', label: 'Keyword Optimization', icon: SettingsIcon },
];

const triggerMetrics = [
  { value: 'ctr', label: 'Click-Through Rate (%)' },
  { value: 'cpc', label: 'Cost Per Click ($)' },
  { value: 'cpa', label: 'Cost Per Acquisition ($)' },
  { value: 'roas', label: 'Return on Ad Spend' },
  { value: 'impressions', label: 'Impressions' },
  { value: 'clicks', label: 'Clicks' },
  { value: 'conversions', label: 'Conversions' },
  { value: 'spend', label: 'Spend ($)' },
];

const aggressivenessLevels = [
  { value: 'conservative', label: 'Conservative', description: 'Small, safe changes' },
  { value: 'moderate', label: 'Moderate', description: 'Balanced optimization' },
  { value: 'aggressive', label: 'Aggressive', description: 'Bold optimization moves' },
];

export const AutoOptimizer: React.FC<AutoOptimizerProps> = ({ campaign }) => {
  const [selectedRule, setSelectedRule] = useState<AutoOptimizationRule | null>(null);
  const [ruleDialogOpen, setRuleDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch auto-optimization rules
  const {
    data: rules,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['auto-optimization-rules', campaign.id],
    queryFn: () => apiClient.ai.getAutoOptimizationRules(campaign.id),
    staleTime: 60000,
  });

  // Fetch auto-optimization settings
  const {
    data: settings,
  } = useQuery({
    queryKey: ['auto-optimization-settings', campaign.id],
    queryFn: () => apiClient.ai.getAutoOptimizationSettings(campaign.id),
    staleTime: 300000,
  });

  // Fetch optimization history
  const {
    data: history,
  } = useQuery({
    queryKey: ['optimization-history', campaign.id],
    queryFn: () => apiClient.ai.getOptimizationHistory(campaign.id),
    staleTime: 60000,
  });

  // Create/Update rule mutation
  const saveRuleMutation = useMutation({
    mutationFn: (ruleData: Partial<AutoOptimizationRule>) => 
      selectedRule?.id 
        ? apiClient.ai.updateAutoOptimizationRule(selectedRule.id, ruleData)
        : apiClient.ai.createAutoOptimizationRule(campaign.id, ruleData),
    onSuccess: () => {
      toast.success(`Rule ${selectedRule?.id ? 'updated' : 'created'} successfully`);
      setRuleDialogOpen(false);
      setSelectedRule(null);
      queryClient.invalidateQueries({ queryKey: ['auto-optimization-rules', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to save rule: ${error.message}`);
    },
  });

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (settingsData: Partial<AutoOptimizationSettings>) => 
      apiClient.ai.updateAutoOptimizationSettings(campaign.id, settingsData),
    onSuccess: () => {
      toast.success('Settings updated successfully');
      setSettingsDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['auto-optimization-settings', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to update settings: ${error.message}`);
    },
  });

  // Control rule mutation (start/pause/stop)
  const controlRuleMutation = useMutation({
    mutationFn: ({ ruleId, action }: { ruleId: string; action: 'start' | 'pause' | 'stop' }) =>
      apiClient.ai.controlAutoOptimizationRule(ruleId, action),
    onSuccess: (_, { action }) => {
      toast.success(`Rule ${action}ed successfully`);
      queryClient.invalidateQueries({ queryKey: ['auto-optimization-rules', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to control rule: ${error.message}`);
    },
  });

  // Rollback optimization mutation
  const rollbackMutation = useMutation({
    mutationFn: (historyId: string) => apiClient.ai.rollbackOptimization(historyId),
    onSuccess: () => {
      toast.success('Optimization rolled back successfully');
      queryClient.invalidateQueries({ queryKey: ['optimization-history', campaign.id] });
    },
    onError: (error: any) => {
      toast.error(`Failed to rollback: ${error.message}`);
    },
  });

  const getRuleTypeIcon = (type: AutoOptimizationRule['type']) => {
    const typeConfig = ruleTypes.find(t => t.value === type);
    const IconComponent = typeConfig?.icon || SettingsIcon;
    return <IconComponent />;
  };

  const getStatusColor = (status: AutoOptimizationRule['status']) => {
    switch (status) {
      case 'active': return 'success';
      case 'paused': return 'warning';
      case 'completed': return 'info';
      default: return 'default';
    }
  };

  const RuleDialog = () => {
    const [formData, setFormData] = useState({
      name: selectedRule?.name || '',
      description: selectedRule?.description || '',
      type: selectedRule?.type || 'budget' as AutoOptimizationRule['type'],
      trigger: selectedRule?.trigger || {
        metric: 'ctr',
        condition: 'less_than' as const,
        value: 2,
        timeframe: '7d',
      },
      action: selectedRule?.action || {
        type: 'increase_budget',
        parameters: {},
        maxChange: 20,
        frequency: 'daily',
      },
      safety: selectedRule?.safety || {
        maxBudgetChange: 50,
        maxBidChange: 30,
        requireApproval: false,
        pauseOnAnomaly: true,
      },
      schedule: selectedRule?.schedule || {
        enabled: false,
        daysOfWeek: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        timezone: 'UTC',
      },
    });

    const handleSubmit = () => {
      if (!formData.name.trim()) {
        toast.error('Please enter a rule name');
        return;
      }

      saveRuleMutation.mutate(formData);
    };

    return (
      <Dialog open={ruleDialogOpen} onClose={() => setRuleDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedRule ? 'Edit Auto-Optimization Rule' : 'Create Auto-Optimization Rule'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* Basic Info */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Rule Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Increase budget when CTR is low"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what this rule does and when it should trigger"
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Rule Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as AutoOptimizationRule['type'] })}
                >
                  {ruleTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            {/* Trigger Conditions */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>Trigger Conditions</Typography>
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Metric</InputLabel>
                <Select
                  value={formData.trigger.metric}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    trigger: { ...formData.trigger, metric: e.target.value }
                  })}
                >
                  {triggerMetrics.map((metric) => (
                    <MenuItem key={metric.value} value={metric.value}>
                      {metric.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Condition</InputLabel>
                <Select
                  value={formData.trigger.condition}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    trigger: { ...formData.trigger, condition: e.target.value as any }
                  })}
                >
                  <MenuItem value="greater_than">Greater than</MenuItem>
                  <MenuItem value="less_than">Less than</MenuItem>
                  <MenuItem value="equals">Equals</MenuItem>
                  <MenuItem value="between">Between</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Value"
                value={formData.trigger.value}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  trigger: { ...formData.trigger, value: Number(e.target.value) }
                })}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Timeframe</InputLabel>
                <Select
                  value={formData.trigger.timeframe}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    trigger: { ...formData.trigger, timeframe: e.target.value }
                  })}
                >
                  <MenuItem value="1d">Last 24 hours</MenuItem>
                  <MenuItem value="3d">Last 3 days</MenuItem>
                  <MenuItem value="7d">Last 7 days</MenuItem>
                  <MenuItem value="14d">Last 14 days</MenuItem>
                  <MenuItem value="30d">Last 30 days</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            {/* Safety Settings */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>Safety Settings</Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Max Budget Change (%)"
                value={formData.safety.maxBudgetChange}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  safety: { ...formData.safety, maxBudgetChange: Number(e.target.value) }
                })}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Max Bid Change (%)"
                value={formData.safety.maxBidChange}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  safety: { ...formData.safety, maxBidChange: Number(e.target.value) }
                })}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Stack spacing={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.safety.requireApproval}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        safety: { ...formData.safety, requireApproval: e.target.checked }
                      })}
                    />
                  }
                  label="Require approval for changes"
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.safety.pauseOnAnomaly}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        safety: { ...formData.safety, pauseOnAnomaly: e.target.checked }
                      })}
                    />
                  }
                  label="Pause rule on performance anomalies"
                />
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRuleDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            disabled={saveRuleMutation.isPending}
          >
            {saveRuleMutation.isPending ? 'Saving...' : 'Save Rule'}
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  const SettingsDialog = () => {
    const [formData, setFormData] = useState({
      enabled: settings?.enabled || false,
      aggressiveness: settings?.aggressiveness || 'moderate' as const,
      maxDailyChanges: settings?.maxDailyChanges || 3,
      requireApproval: settings?.requireApproval || false,
      notifications: settings?.notifications || {
        email: true,
        inApp: true,
        onSuccess: true,
        onFailure: true,
      },
      safety: settings?.safety || {
        maxBudgetChange: 50,
        maxBidChange: 30,
        pauseOnAnomaly: true,
        rollbackOnFailure: true,
      },
    });

    const handleSubmit = () => {
      updateSettingsMutation.mutate(formData);
    };

    return (
      <Dialog open={settingsDialogOpen} onClose={() => setSettingsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Auto-Optimization Settings</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            {/* General Settings */}
            <Box>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.enabled}
                    onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                  />
                }
                label="Enable Auto-Optimization"
              />
            </Box>
            
            <Box>
              <Typography variant="subtitle2" gutterBottom>Aggressiveness Level</Typography>
              <FormControl fullWidth>
                <Select
                  value={formData.aggressiveness}
                  onChange={(e) => setFormData({ ...formData, aggressiveness: e.target.value as any })}
                >
                  {aggressivenessLevels.map((level) => (
                    <MenuItem key={level.value} value={level.value}>
                      <Box>
                        <Typography variant="body2">{level.label}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {level.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Max Daily Changes: {formData.maxDailyChanges}
              </Typography>
              <Slider
                value={formData.maxDailyChanges}
                onChange={(_, value) => setFormData({ ...formData, maxDailyChanges: value as number })}
                min={1}
                max={10}
                marks
                valueLabelDisplay="auto"
              />
            </Box>
            
            <Divider />
            
            {/* Safety Settings */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>Safety Settings</Typography>
              <Stack spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.requireApproval}
                      onChange={(e) => setFormData({ ...formData, requireApproval: e.target.checked })}
                    />
                  }
                  label="Require approval for all changes"
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.safety.pauseOnAnomaly}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        safety: { ...formData.safety, pauseOnAnomaly: e.target.checked }
                      })}
                    />
                  }
                  label="Pause on performance anomalies"
                />
                
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.safety.rollbackOnFailure}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        safety: { ...formData.safety, rollbackOnFailure: e.target.checked }
                      })}
                    />
                  }
                  label="Auto-rollback on failure"
                />
              </Stack>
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
              </Stack>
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

  const HistoryDialog = () => {
    return (
      <Dialog open={historyDialogOpen} onClose={() => setHistoryDialogOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Optimization History</DialogTitle>
        <DialogContent>
          <List>
            {history?.map((item: OptimizationHistory) => (
              <ListItem key={item.id} divider>
                <ListItemIcon>
                  {item.result === 'success' && <SuccessIcon color="success" />}
                  {item.result === 'failure' && <WarningIcon color="error" />}
                  {item.result === 'pending' && <ScheduleIcon color="warning" />}
                </ListItemIcon>
                
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="subtitle2">{item.ruleName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(item.timestamp), 'MMM dd, yyyy HH:mm')}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {item.action}
                      </Typography>
                      {item.impact && (
                        <Typography variant="caption" color="text.secondary">
                          {item.impact.metric}: {item.impact.before} → {item.impact.after} 
                          ({item.impact.change > 0 ? '+' : ''}{item.impact.change.toFixed(1)}%)
                        </Typography>
                      )}
                    </Box>
                  }
                />
                
                <ListItemSecondaryAction>
                  {item.rollbackAvailable && item.result === 'success' && (
                    <Tooltip title="Rollback this optimization">
                      <IconButton
                        size="small"
                        onClick={() => rollbackMutation.mutate(item.id)}
                        disabled={rollbackMutation.isPending}
                      >
                        <HistoryIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </ListItemSecondaryAction>
              </ListItem>
            ))}
            
            {(!history || history.length === 0) && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <HistoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No optimization history available.
                </Typography>
              </Box>
            )}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHistoryDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  };

  if (error) {
    return (
      <Alert severity="error">
        Failed to load auto-optimization data: {error.message}
      </Alert>
    );
  }

  const activeRules = rules?.filter((r: AutoOptimizationRule) => r.status === 'active') || [];
  const totalOptimizations = history?.length || 0;
  const successfulOptimizations = history?.filter((h: OptimizationHistory) => h.result === 'success').length || 0;
  const successRate = totalOptimizations > 0 ? (successfulOptimizations / totalOptimizations) * 100 : 0;

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <AutoIcon sx={{ mr: 2, color: 'primary.main' }} />
          <Typography variant="h6">
            Auto-Optimization
          </Typography>
          {settings?.enabled && (
            <Chip label="Enabled" color="success" size="small" sx={{ ml: 2 }} />
          )}
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<HistoryIcon />}
            onClick={() => setHistoryDialogOpen(true)}
          >
            History
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<SettingsIcon />}
            onClick={() => setSettingsDialogOpen(true)}
          >
            Settings
          </Button>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setSelectedRule(null);
              setRuleDialogOpen(true);
            }}
          >
            Create Rule
          </Button>
        </Stack>
      </Box>

      {/* Status Alert */}
      {!settings?.enabled && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Auto-optimization is currently disabled. Enable it in settings to start automated optimizations.
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.main">
                {activeRules.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active Rules
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main">
                {totalOptimizations}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Optimizations
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main">
                {successRate.toFixed(1)}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Success Rate
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main">
                {settings?.aggressiveness || 'N/A'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Aggressiveness
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Rules List */}
      <Typography variant="h6" gutterBottom>
        Optimization Rules
      </Typography>
      
      <Stack spacing={2}>
        {rules?.map((rule: AutoOptimizationRule) => (
          <Accordion key={rule.id}>
            <AccordionSummary expandIcon={<ExpandIcon />}>
              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                <Box sx={{ mr: 2 }}>
                  {getRuleTypeIcon(rule.type)}
                </Box>
                
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight="medium">
                    {rule.name}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                    <Chip 
                      label={rule.status} 
                      color={getStatusColor(rule.status) as any}
                      size="small"
                    />
                    <Chip 
                      label={ruleTypes.find(t => t.value === rule.type)?.label}
                      variant="outlined"
                      size="small"
                    />
                  </Stack>
                </Box>
                
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="body2" color="text.secondary">
                    Triggered {rule.performance.timesTriggered} times
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {rule.performance.successRate.toFixed(1)}% success rate
                  </Typography>
                </Box>
              </Box>
            </AccordionSummary>
            
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {rule.description}
                  </Typography>
                  
                  <Typography variant="caption" color="text.secondary">
                    Trigger: When {rule.trigger.metric} is {rule.trigger.condition.replace('_', ' ')} {rule.trigger.value}
                    {rule.trigger.timeframe && ` over ${rule.trigger.timeframe}`}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Stack direction="row" spacing={1} justifyContent="flex-end">
                    {rule.status === 'paused' && (
                      <Button
                        size="small"
                        startIcon={<StartIcon />}
                        onClick={() => controlRuleMutation.mutate({ ruleId: rule.id, action: 'start' })}
                        disabled={controlRuleMutation.isPending}
                      >
                        Start
                      </Button>
                    )}
                    
                    {rule.status === 'active' && (
                      <Button
                        size="small"
                        startIcon={<PauseIcon />}
                        onClick={() => controlRuleMutation.mutate({ ruleId: rule.id, action: 'pause' })}
                        disabled={controlRuleMutation.isPending}
                      >
                        Pause
                      </Button>
                    )}
                    
                    <Button
                      size="small"
                      startIcon={<EditIcon />}
                      onClick={() => {
                        setSelectedRule(rule);
                        setRuleDialogOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}
        
        {(!rules || rules.length === 0) && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <AutoIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body1" color="text.secondary">
              No auto-optimization rules found. Create your first rule to start automated optimization!
            </Typography>
          </Box>
        )}
      </Stack>

      {/* Dialogs */}
      <RuleDialog />
      <SettingsDialog />
      <HistoryDialog />
    </Paper>
  );
};

export default AutoOptimizer;