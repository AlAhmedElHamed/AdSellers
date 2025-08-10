import React, { useState, useCallback } from 'react';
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
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Drawer,
} from '@mui/material';
import {
  Add as AddIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  ExpandMore as ExpandIcon,
  DragIndicator as DragIcon,
  Schedule as ScheduleIcon,
  Notifications as TriggerIcon,
  FlashOn as ActionIcon,
  Settings as SettingsIcon,
  Visibility as PreviewIcon,
  History as HistoryIcon,
  Assessment as AnalyticsIcon,
  AutoAwesome as AutoIcon,
  Timeline as WorkflowIcon,
  Code as CodeIcon,
  SmartToy as AIIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { DataTable } from '../common/DataTable';

interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'draft';
  triggers: AutomationTrigger[];
  actions: AutomationAction[];
  conditions: AutomationCondition[];
  schedule?: {
    type: 'immediate' | 'scheduled' | 'recurring';
    cron?: string;
    timezone?: string;
  };
  analytics: {
    executions: number;
    successRate: number;
    lastRun?: string;
    averageRunTime: number;
  };
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

interface AutomationTrigger {
  id: string;
  type: 'campaign_performance' | 'budget_threshold' | 'time_based' | 'manual' | 'webhook' | 'ai_insight';
  name: string;
  config: Record<string, any>;
  enabled: boolean;
}

interface AutomationAction {
  id: string;
  type: 'adjust_budget' | 'pause_campaign' | 'send_notification' | 'create_report' | 'optimize_bids' | 'ai_recommendation';
  name: string;
  config: Record<string, any>;
  order: number;
  enabled: boolean;
}

interface AutomationCondition {
  id: string;
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'between';
  value: any;
  logicalOperator?: 'AND' | 'OR';
}

interface AutomationBuilderProps {
  workflowId?: string;
  onSave?: (workflow: AutomationWorkflow) => void;
  onCancel?: () => void;
}

const triggerTypes = [
  {
    type: 'campaign_performance',
    name: 'Campaign Performance',
    description: 'Trigger based on campaign metrics like CTR, CPC, ROAS',
    icon: AnalyticsIcon,
    color: 'primary',
  },
  {
    type: 'budget_threshold',
    name: 'Budget Threshold',
    description: 'Trigger when budget reaches certain percentage',
    icon: ScheduleIcon,
    color: 'warning',
  },
  {
    type: 'time_based',
    name: 'Time Based',
    description: 'Trigger at specific times or intervals',
    icon: ScheduleIcon,
    color: 'info',
  },
  {
    type: 'ai_insight',
    name: 'AI Insight',
    description: 'Trigger based on AI-generated insights',
    icon: AIIcon,
    color: 'secondary',
  },
  {
    type: 'webhook',
    name: 'Webhook',
    description: 'Trigger from external system via webhook',
    icon: CodeIcon,
    color: 'success',
  },
];

const actionTypes = [
  {
    type: 'adjust_budget',
    name: 'Adjust Budget',
    description: 'Increase or decrease campaign budget',
    icon: ScheduleIcon,
    color: 'primary',
  },
  {
    type: 'pause_campaign',
    name: 'Pause Campaign',
    description: 'Pause underperforming campaigns',
    icon: PauseIcon,
    color: 'warning',
  },
  {
    type: 'optimize_bids',
    name: 'Optimize Bids',
    description: 'Automatically adjust bid strategies',
    icon: AutoIcon,
    color: 'success',
  },
  {
    type: 'send_notification',
    name: 'Send Notification',
    description: 'Send email, SMS, or in-app notification',
    icon: TriggerIcon,
    color: 'info',
  },
  {
    type: 'create_report',
    name: 'Create Report',
    description: 'Generate and send performance reports',
    icon: AnalyticsIcon,
    color: 'secondary',
  },
  {
    type: 'ai_recommendation',
    name: 'AI Recommendation',
    description: 'Generate AI-powered optimization suggestions',
    icon: AIIcon,
    color: 'error',
  },
];

export const AutomationBuilder: React.FC<AutomationBuilderProps> = ({
  workflowId,
  onSave,
  onCancel,
}) => {
  const [workflow, setWorkflow] = useState<Partial<AutomationWorkflow>>({
    name: '',
    description: '',
    status: 'draft',
    triggers: [],
    actions: [],
    conditions: [],
  });
  const [activeStep, setActiveStep] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState<'triggers' | 'actions' | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [testRunOpen, setTestRunOpen] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch existing workflow if editing
  const { data: existingWorkflow, isLoading } = useQuery({
    queryKey: ['automation-workflow', workflowId],
    queryFn: () => workflowId ? apiClient.automation.getWorkflow(workflowId) : null,
    enabled: !!workflowId,
    onSuccess: (data) => {
      if (data) {
        setWorkflow(data);
      }
    },
  });

  // Fetch available workflows for reference
  const { data: workflows } = useQuery({
    queryKey: ['automation-workflows'],
    queryFn: () => apiClient.automation.getWorkflows(),
    staleTime: 300000,
  });

  // Save workflow mutation
  const saveWorkflowMutation = useMutation({
    mutationFn: (workflowData: Partial<AutomationWorkflow>) => {
      if (workflowId) {
        return apiClient.automation.updateWorkflow(workflowId, workflowData);
      } else {
        return apiClient.automation.createWorkflow(workflowData);
      }
    },
    onSuccess: (data) => {
      toast.success('Workflow saved successfully');
      queryClient.invalidateQueries({ queryKey: ['automation-workflows'] });
      onSave?.(data);
    },
    onError: (error: any) => {
      toast.error(`Failed to save workflow: ${error.message}`);
    },
  });

  // Test workflow mutation
  const testWorkflowMutation = useMutation({
    mutationFn: (workflowData: Partial<AutomationWorkflow>) => 
      apiClient.automation.testWorkflow(workflowData),
    onSuccess: (result) => {
      toast.success('Workflow test completed successfully');
      console.log('Test result:', result);
    },
    onError: (error: any) => {
      toast.error(`Workflow test failed: ${error.message}`);
    },
  });

  const handleAddTrigger = (triggerType: string) => {
    const newTrigger: AutomationTrigger = {
      id: `trigger_${Date.now()}`,
      type: triggerType as any,
      name: triggerTypes.find(t => t.type === triggerType)?.name || '',
      config: {},
      enabled: true,
    };
    
    setWorkflow(prev => ({
      ...prev,
      triggers: [...(prev.triggers || []), newTrigger],
    }));
    setDrawerOpen(false);
  };

  const handleAddAction = (actionType: string) => {
    const newAction: AutomationAction = {
      id: `action_${Date.now()}`,
      type: actionType as any,
      name: actionTypes.find(a => a.type === actionType)?.name || '',
      config: {},
      order: (workflow.actions?.length || 0) + 1,
      enabled: true,
    };
    
    setWorkflow(prev => ({
      ...prev,
      actions: [...(prev.actions || []), newAction],
    }));
    setDrawerOpen(false);
  };

  const handleRemoveTrigger = (triggerId: string) => {
    setWorkflow(prev => ({
      ...prev,
      triggers: prev.triggers?.filter(t => t.id !== triggerId) || [],
    }));
  };

  const handleRemoveAction = (actionId: string) => {
    setWorkflow(prev => ({
      ...prev,
      actions: prev.actions?.filter(a => a.id !== actionId) || [],
    }));
  };

  const handleSave = () => {
    if (!workflow.name?.trim()) {
      toast.error('Please enter a workflow name');
      return;
    }
    
    if (!workflow.triggers?.length) {
      toast.error('Please add at least one trigger');
      return;
    }
    
    if (!workflow.actions?.length) {
      toast.error('Please add at least one action');
      return;
    }
    
    saveWorkflowMutation.mutate(workflow);
  };

  const handleTestRun = () => {
    testWorkflowMutation.mutate(workflow);
    setTestRunOpen(false);
  };

  const openDrawer = (content: 'triggers' | 'actions') => {
    setDrawerContent(content);
    setDrawerOpen(true);
  };

  const steps = [
    {
      label: 'Basic Information',
      description: 'Set workflow name and description',
    },
    {
      label: 'Configure Triggers',
      description: 'Define when the workflow should run',
    },
    {
      label: 'Add Actions',
      description: 'Specify what actions to perform',
    },
    {
      label: 'Set Conditions',
      description: 'Add conditional logic (optional)',
    },
    {
      label: 'Review & Test',
      description: 'Review and test your workflow',
    },
  ];

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <Typography>Loading workflow...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            <WorkflowIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            {workflowId ? 'Edit Workflow' : 'Create Automation Workflow'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Design automated workflows with triggers, conditions, and actions
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<PreviewIcon />}
            onClick={() => setPreviewOpen(true)}
            disabled={!workflow.triggers?.length || !workflow.actions?.length}
          >
            Preview
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<PlayIcon />}
            onClick={() => setTestRunOpen(true)}
            disabled={!workflow.triggers?.length || !workflow.actions?.length}
          >
            Test Run
          </Button>
          
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={saveWorkflowMutation.isPending}
          >
            Save Workflow
          </Button>
          
          {onCancel && (
            <Button variant="outlined" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </Stack>
      </Box>

      <Grid container spacing={3}>
        {/* Stepper */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Stepper activeStep={activeStep} orientation="vertical">
              {steps.map((step, index) => (
                <Step key={step.label}>
                  <StepLabel
                    onClick={() => setActiveStep(index)}
                    sx={{ cursor: 'pointer' }}
                  >
                    {step.label}
                  </StepLabel>
                  <StepContent>
                    <Typography variant="body2" color="text.secondary">
                      {step.description}
                    </Typography>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </Paper>
        </Grid>

        {/* Main Content */}
        <Grid item xs={12} md={9}>
          <Paper sx={{ p: 3 }}>
            {/* Step 0: Basic Information */}
            {activeStep === 0 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Basic Information
                </Typography>
                
                <Stack spacing={3}>
                  <TextField
                    label="Workflow Name"
                    value={workflow.name || ''}
                    onChange={(e) => setWorkflow(prev => ({ ...prev, name: e.target.value }))}
                    fullWidth
                    required
                  />
                  
                  <TextField
                    label="Description"
                    value={workflow.description || ''}
                    onChange={(e) => setWorkflow(prev => ({ ...prev, description: e.target.value }))}
                    fullWidth
                    multiline
                    rows={3}
                  />
                  
                  <FormControl fullWidth>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={workflow.status || 'draft'}
                      label="Status"
                      onChange={(e) => setWorkflow(prev => ({ ...prev, status: e.target.value as any }))}
                    >
                      <MenuItem value="draft">Draft</MenuItem>
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="inactive">Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </Stack>
                
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(1)}
                    disabled={!workflow.name?.trim()}
                  >
                    Next: Configure Triggers
                  </Button>
                </Box>
              </Box>
            )}

            {/* Step 1: Configure Triggers */}
            {activeStep === 1 && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6">
                    Configure Triggers
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => openDrawer('triggers')}
                  >
                    Add Trigger
                  </Button>
                </Box>
                
                {workflow.triggers?.length ? (
                  <Stack spacing={2}>
                    {workflow.triggers.map((trigger) => {
                      const triggerType = triggerTypes.find(t => t.type === trigger.type);
                      const IconComponent = triggerType?.icon || TriggerIcon;
                      
                      return (
                        <Card key={trigger.id}>
                          <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <IconComponent color={triggerType?.color as any} sx={{ mr: 2 }} />
                                <Box>
                                  <Typography variant="subtitle1">
                                    {trigger.name}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {triggerType?.description}
                                  </Typography>
                                </Box>
                              </Box>
                              
                              <Stack direction="row" spacing={1}>
                                <Switch
                                  checked={trigger.enabled}
                                  onChange={(e) => {
                                    setWorkflow(prev => ({
                                      ...prev,
                                      triggers: prev.triggers?.map(t => 
                                        t.id === trigger.id ? { ...t, enabled: e.target.checked } : t
                                      ) || [],
                                    }));
                                  }}
                                  size="small"
                                />
                                <IconButton
                                  size="small"
                                  onClick={() => handleRemoveTrigger(trigger.id)}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Stack>
                            </Box>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </Stack>
                ) : (
                  <Alert severity="info">
                    No triggers configured. Add at least one trigger to continue.
                  </Alert>
                )}
                
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                  <Button onClick={() => setActiveStep(0)}>
                    Back
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(2)}
                    disabled={!workflow.triggers?.length}
                  >
                    Next: Add Actions
                  </Button>
                </Box>
              </Box>
            )}

            {/* Step 2: Add Actions */}
            {activeStep === 2 && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6">
                    Add Actions
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => openDrawer('actions')}
                  >
                    Add Action
                  </Button>
                </Box>
                
                {workflow.actions?.length ? (
                  <Stack spacing={2}>
                    {workflow.actions
                      .sort((a, b) => a.order - b.order)
                      .map((action, index) => {
                        const actionType = actionTypes.find(a => a.type === action.type);
                        const IconComponent = actionType?.icon || ActionIcon;
                        
                        return (
                          <Card key={action.id}>
                            <CardContent>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                                    <DragIcon sx={{ mr: 1, color: 'text.secondary' }} />
                                    <Chip label={index + 1} size="small" sx={{ mr: 1 }} />
                                  </Box>
                                  <IconComponent color={actionType?.color as any} sx={{ mr: 2 }} />
                                  <Box>
                                    <Typography variant="subtitle1">
                                      {action.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                      {actionType?.description}
                                    </Typography>
                                  </Box>
                                </Box>
                                
                                <Stack direction="row" spacing={1}>
                                  <Switch
                                    checked={action.enabled}
                                    onChange={(e) => {
                                      setWorkflow(prev => ({
                                        ...prev,
                                        actions: prev.actions?.map(a => 
                                          a.id === action.id ? { ...a, enabled: e.target.checked } : a
                                        ) || [],
                                      }));
                                    }}
                                    size="small"
                                  />
                                  <IconButton
                                    size="small"
                                    onClick={() => handleRemoveAction(action.id)}
                                  >
                                    <DeleteIcon />
                                  </IconButton>
                                </Stack>
                              </Box>
                            </CardContent>
                          </Card>
                        );
                      })}
                  </Stack>
                ) : (
                  <Alert severity="info">
                    No actions configured. Add at least one action to continue.
                  </Alert>
                )}
                
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                  <Button onClick={() => setActiveStep(1)}>
                    Back
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(3)}
                    disabled={!workflow.actions?.length}
                  >
                    Next: Set Conditions
                  </Button>
                </Box>
              </Box>
            )}

            {/* Step 3: Set Conditions */}
            {activeStep === 3 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Set Conditions (Optional)
                </Typography>
                
                <Alert severity="info" sx={{ mb: 3 }}>
                  Conditions allow you to add logic to control when actions are executed.
                  This step is optional - you can skip it if you want actions to always run when triggered.
                </Alert>
                
                {/* Conditions configuration would go here */}
                <Typography variant="body2" color="text.secondary">
                  Condition builder coming soon...
                </Typography>
                
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                  <Button onClick={() => setActiveStep(2)}>
                    Back
                  </Button>
                  <Button
                    variant="contained"
                    onClick={() => setActiveStep(4)}
                  >
                    Next: Review & Test
                  </Button>
                </Box>
              </Box>
            )}

            {/* Step 4: Review & Test */}
            {activeStep === 4 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Review & Test
                </Typography>
                
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          Workflow Summary
                        </Typography>
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Name
                            </Typography>
                            <Typography variant="body1">
                              {workflow.name}
                            </Typography>
                          </Box>
                          
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Triggers
                            </Typography>
                            <Typography variant="body1">
                              {workflow.triggers?.length || 0} configured
                            </Typography>
                          </Box>
                          
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Actions
                            </Typography>
                            <Typography variant="body1">
                              {workflow.actions?.length || 0} configured
                            </Typography>
                          </Box>
                          
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              Status
                            </Typography>
                            <Chip
                              label={workflow.status}
                              color={workflow.status === 'active' ? 'success' : 'default'}
                              size="small"
                            />
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          Test Workflow
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          Run a test to validate your workflow configuration before saving.
                        </Typography>
                        
                        <Button
                          variant="outlined"
                          startIcon={<PlayIcon />}
                          onClick={() => setTestRunOpen(true)}
                          fullWidth
                          disabled={testWorkflowMutation.isPending}
                        >
                          {testWorkflowMutation.isPending ? 'Testing...' : 'Run Test'}
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
                
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                  <Button onClick={() => setActiveStep(3)}>
                    Back
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={saveWorkflowMutation.isPending}
                  >
                    {saveWorkflowMutation.isPending ? 'Saving...' : 'Save Workflow'}
                  </Button>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Drawer for adding triggers/actions */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 400 } }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            {drawerContent === 'triggers' ? 'Add Trigger' : 'Add Action'}
          </Typography>
          
          <List>
            {(drawerContent === 'triggers' ? triggerTypes : actionTypes).map((item) => {
              const IconComponent = item.icon;
              return (
                <ListItem
                  key={item.type}
                  button
                  onClick={() => {
                    if (drawerContent === 'triggers') {
                      handleAddTrigger(item.type);
                    } else {
                      handleAddAction(item.type);
                    }
                  }}
                >
                  <ListItemIcon>
                    <IconComponent color={item.color as any} />
                  </ListItemIcon>
                  <ListItemText
                    primary={item.name}
                    secondary={item.description}
                  />
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Drawer>

      {/* Test Run Dialog */}
      <Dialog open={testRunOpen} onClose={() => setTestRunOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Test Workflow</DialogTitle>
        <DialogContent>
          <Typography variant="body2" paragraph>
            This will run a simulation of your workflow to validate the configuration.
            No actual changes will be made to your campaigns.
          </Typography>
          
          <Alert severity="info">
            Test runs help identify potential issues before activating your workflow.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTestRunOpen(false)}>Cancel</Button>
          <Button
            onClick={handleTestRun}
            variant="contained"
            disabled={testWorkflowMutation.isPending}
          >
            {testWorkflowMutation.isPending ? 'Testing...' : 'Run Test'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Workflow Preview</DialogTitle>
        <DialogContent>
          <Typography variant="body2" paragraph>
            Preview of your automation workflow:
          </Typography>
          
          {/* Workflow preview would be rendered here */}
          <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Workflow preview visualization coming soon...
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AutomationBuilder;