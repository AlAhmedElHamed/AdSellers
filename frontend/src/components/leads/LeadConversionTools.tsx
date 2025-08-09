import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Avatar,
  Divider,
  Stack,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch,
  FormControlLabel,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  Rating,
  Tooltip,
  Badge,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Schedule as ScheduleIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Event as EventIcon,
  Assignment as TaskIcon,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  AutoAwesome as AutoAwesomeIcon,
  Psychology as PsychologyIcon,
  Speed as SpeedIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
  MoreVert as MoreIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { format, addDays, formatDistanceToNow } from 'date-fns';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Lead,
  LeadScoringRule,
  LeadScoringConfig,
  LeadNurturingWorkflow,
  NurturingAction,
  LeadGrade,
  LeadStatus,
} from '../../types/lead';

interface LeadConversionToolsProps {
  leads?: Lead[];
  workflows?: LeadNurturingWorkflow[];
  scoringConfig?: LeadScoringConfig;
  loading?: boolean;
  onCreateWorkflow?: (workflow: Partial<LeadNurturingWorkflow>) => void;
  onEditWorkflow?: (workflow: LeadNurturingWorkflow) => void;
  onDeleteWorkflow?: (workflowId: string) => void;
  onToggleWorkflow?: (workflowId: string, isActive: boolean) => void;
  onUpdateScoringRule?: (rule: LeadScoringRule) => void;
  onCreateScoringRule?: (rule: Partial<LeadScoringRule>) => void;
  onDeleteScoringRule?: (ruleId: string) => void;
  onRunWorkflow?: (workflowId: string, leadIds: string[]) => void;
}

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
      id={`conversion-tabpanel-${index}`}
      aria-labelledby={`conversion-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const actionIcons: Record<string, React.ReactNode> = {
  email: <EmailIcon />,
  call: <PhoneIcon />,
  task: <TaskIcon />,
  meeting: <EventIcon />,
  wait: <ScheduleIcon />,
  score_update: <TrendingUpIcon />,
  status_change: <TimelineIcon />,
  notification: <NotificationsIcon />,
};

export const LeadConversionTools: React.FC<LeadConversionToolsProps> = ({
  leads = [],
  workflows = [],
  scoringConfig,
  loading = false,
  onCreateWorkflow,
  onEditWorkflow,
  onDeleteWorkflow,
  onToggleWorkflow,
  onUpdateScoringRule,
  onCreateScoringRule,
  onDeleteScoringRule,
  onRunWorkflow,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [scoringDialogOpen, setScoringDialogOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<LeadNurturingWorkflow | null>(null);
  const [selectedRule, setSelectedRule] = useState<LeadScoringRule | null>(null);
  const [newWorkflow, setNewWorkflow] = useState<Partial<LeadNurturingWorkflow>>({});
  const [newRule, setNewRule] = useState<Partial<LeadScoringRule>>({});

  // Mock data for demonstration
  const mockWorkflows: LeadNurturingWorkflow[] = [
    {
      id: '1',
      name: 'Welcome Series',
      description: 'Automated welcome sequence for new leads',
      trigger: {
        type: 'lead_created',
        conditions: {
          source: ['website', 'social_media'],
          score: { min: 0, max: 50 },
        },
      },
      actions: [
        {
          id: 'action1',
          type: 'email',
          delay: 0,
          config: {
            template: 'welcome_email',
            subject: 'Welcome to our platform!',
          },
        },
        {
          id: 'action2',
          type: 'wait',
          delay: 2,
          config: { duration: 2, unit: 'days' },
        },
        {
          id: 'action3',
          type: 'email',
          delay: 2,
          config: {
            template: 'getting_started',
            subject: 'Getting started guide',
          },
        },
        {
          id: 'action4',
          type: 'task',
          delay: 5,
          config: {
            title: 'Follow up with lead',
            description: 'Personal follow-up call',
            assignTo: 'auto',
          },
        },
      ],
      isActive: true,
      stats: {
        totalEnrolled: 234,
        completed: 156,
        inProgress: 78,
        conversionRate: 23.5,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'High-Value Lead Nurturing',
      description: 'Intensive nurturing for high-scoring leads',
      trigger: {
        type: 'score_threshold',
        conditions: {
          score: { min: 80 },
          grade: ['hot', 'warm'],
        },
      },
      actions: [
        {
          id: 'action1',
          type: 'notification',
          delay: 0,
          config: {
            message: 'High-value lead detected',
            recipients: ['sales_team'],
          },
        },
        {
          id: 'action2',
          type: 'task',
          delay: 0,
          config: {
            title: 'Immediate follow-up required',
            priority: 'high',
            assignTo: 'sales_manager',
          },
        },
        {
          id: 'action3',
          type: 'meeting',
          delay: 1,
          config: {
            type: 'demo',
            duration: 30,
            autoSchedule: true,
          },
        },
      ],
      isActive: true,
      stats: {
        totalEnrolled: 45,
        completed: 32,
        inProgress: 13,
        conversionRate: 67.8,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const mockScoringConfig: LeadScoringConfig = {
    id: '1',
    name: 'Default Scoring Model',
    rules: [
      {
        id: '1',
        name: 'Email Opened',
        description: 'Lead opened an email',
        condition: 'email_opened',
        points: 5,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: '2',
        name: 'Page Visit',
        description: 'Lead visited a page',
        condition: 'page_visited',
        points: 3,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: '3',
        name: 'Form Submission',
        description: 'Lead submitted a form',
        condition: 'form_submitted',
        points: 15,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: '4',
        name: 'Demo Request',
        description: 'Lead requested a demo',
        condition: 'demo_requested',
        points: 25,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: '5',
        name: 'Company Size - Large',
        description: 'Company has 500+ employees',
        condition: 'company_size_large',
        points: 20,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    thresholds: {
      cold: { min: 0, max: 39 },
      warm: { min: 40, max: 69 },
      hot: { min: 70, max: 100 },
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const workflowData = workflows.length > 0 ? workflows : mockWorkflows;
  const scoringData = scoringConfig || mockScoringConfig;

  const conversionMetrics = {
    totalWorkflows: workflowData.length,
    activeWorkflows: workflowData.filter(w => w.isActive).length,
    totalEnrolled: workflowData.reduce((sum, w) => sum + (w.stats?.totalEnrolled || 0), 0),
    averageConversionRate: workflowData.reduce((sum, w) => sum + (w.stats?.conversionRate || 0), 0) / workflowData.length,
  };

  const workflowPerformance = workflowData.map(w => ({
    name: w.name,
    enrolled: w.stats?.totalEnrolled || 0,
    completed: w.stats?.completed || 0,
    conversionRate: w.stats?.conversionRate || 0,
  }));

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleCreateWorkflow = () => {
    setSelectedWorkflow(null);
    setNewWorkflow({});
    setWorkflowDialogOpen(true);
  };

  const handleEditWorkflow = (workflow: LeadNurturingWorkflow) => {
    setSelectedWorkflow(workflow);
    setNewWorkflow(workflow);
    setWorkflowDialogOpen(true);
  };

  const handleSaveWorkflow = () => {
    if (selectedWorkflow) {
      onEditWorkflow?.(newWorkflow as LeadNurturingWorkflow);
    } else {
      onCreateWorkflow?.(newWorkflow);
    }
    setWorkflowDialogOpen(false);
  };

  const handleCreateScoringRule = () => {
    setSelectedRule(null);
    setNewRule({});
    setScoringDialogOpen(true);
  };

  const handleEditScoringRule = (rule: LeadScoringRule) => {
    setSelectedRule(rule);
    setNewRule(rule);
    setScoringDialogOpen(true);
  };

  const handleSaveScoringRule = () => {
    if (selectedRule) {
      onUpdateScoringRule?.(newRule as LeadScoringRule);
    } else {
      onCreateScoringRule?.(newRule);
    }
    setScoringDialogOpen(false);
  };

  const getActionColor = (type: string) => {
    switch (type) {
      case 'email': return 'primary';
      case 'call': return 'success';
      case 'task': return 'warning';
      case 'meeting': return 'info';
      case 'wait': return 'default';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Lead Conversion Tools
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={handleCreateWorkflow}
          >
            New Workflow
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<SettingsIcon />}
            onClick={() => setActiveTab(1)}
          >
            Scoring Rules
          </Button>
          
          <IconButton onClick={() => {}} disabled={loading}>
            <RefreshIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Active Workflows
                  </Typography>
                  <Typography variant="h4">
                    {conversionMetrics.activeWorkflows}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    of {conversionMetrics.totalWorkflows} total
                  </Typography>
                </Box>
                <AutoAwesomeIcon color="primary" sx={{ fontSize: '2rem' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Enrolled Leads
                  </Typography>
                  <Typography variant="h4">
                    {conversionMetrics.totalEnrolled.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    +12% this month
                  </Typography>
                </Box>
                <PersonIcon color="info" sx={{ fontSize: '2rem' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Avg. Conversion Rate
                  </Typography>
                  <Typography variant="h4">
                    {conversionMetrics.averageConversionRate.toFixed(1)}%
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    +3.2% vs last month
                  </Typography>
                </Box>
                <TrendingUpIcon color="success" sx={{ fontSize: '2rem' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Scoring Rules
                  </Typography>
                  <Typography variant="h4">
                    {scoringData.rules.filter(r => r.isActive).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    of {scoringData.rules.length} total
                  </Typography>
                </Box>
                <PsychologyIcon color="warning" sx={{ fontSize: '2rem' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="conversion tools tabs">
          <Tab label="Workflows" />
          <Tab label="Lead Scoring" />
          <Tab label="Performance" />
          <Tab label="Automation" />
        </Tabs>
        
        {/* Workflows Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            {workflowData.map((workflow) => (
              <Grid item xs={12} lg={6} key={workflow.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h6" gutterBottom>
                          {workflow.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {workflow.description}
                        </Typography>
                        <Chip 
                          label={workflow.isActive ? 'Active' : 'Inactive'}
                          color={workflow.isActive ? 'success' : 'default'}
                          size="small"
                        />
                      </Box>
                      
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton 
                          size="small" 
                          onClick={() => onToggleWorkflow?.(workflow.id, !workflow.isActive)}
                        >
                          {workflow.isActive ? <PauseIcon /> : <PlayIcon />}
                        </IconButton>
                        <IconButton size="small" onClick={() => handleEditWorkflow(workflow)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton 
                          size="small" 
                          onClick={() => onDeleteWorkflow?.(workflow.id)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>
                    
                    {/* Workflow Stats */}
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">Enrolled</Typography>
                        <Typography variant="h6">{workflow.stats?.totalEnrolled || 0}</Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary">Conversion Rate</Typography>
                        <Typography variant="h6">{workflow.stats?.conversionRate || 0}%</Typography>
                      </Grid>
                    </Grid>
                    
                    {/* Workflow Actions Preview */}
                    <Typography variant="subtitle2" gutterBottom>
                      Actions ({workflow.actions.length})
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                      {workflow.actions.slice(0, 4).map((action, index) => (
                        <Chip
                          key={action.id}
                          icon={actionIcons[action.type] as React.ReactElement}
                          label={action.type}
                          size="small"
                          variant="outlined"
                          color={getActionColor(action.type) as any}
                        />
                      ))}
                      {workflow.actions.length > 4 && (
                        <Chip label={`+${workflow.actions.length - 4} more`} size="small" variant="outlined" />
                      )}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>
        
        {/* Lead Scoring Tab */}
        <TabPanel value={activeTab} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">Scoring Rules</Typography>
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={handleCreateScoringRule}
                    >
                      Add Rule
                    </Button>
                  </Box>
                  
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Rule</TableCell>
                          <TableCell>Condition</TableCell>
                          <TableCell align="right">Points</TableCell>
                          <TableCell align="center">Status</TableCell>
                          <TableCell align="center">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {scoringData.rules.map((rule) => (
                          <TableRow key={rule.id}>
                            <TableCell>
                              <Typography variant="body2" fontWeight="medium">
                                {rule.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {rule.description}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip label={rule.condition} size="small" variant="outlined" />
                            </TableCell>
                            <TableCell align="right">
                              <Typography variant="body2" fontWeight="medium">
                                +{rule.points}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Switch 
                                checked={rule.isActive}
                                onChange={(e) => onUpdateScoringRule?.({ ...rule, isActive: e.target.checked })}
                                size="small"
                              />
                            </TableCell>
                            <TableCell align="center">
                              <IconButton size="small" onClick={() => handleEditScoringRule(rule)}>
                                <EditIcon />
                              </IconButton>
                              <IconButton 
                                size="small" 
                                onClick={() => onDeleteScoringRule?.(rule.id)}
                                color="error"
                              >
                                <DeleteIcon />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} lg={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Score Thresholds
                  </Typography>
                  
                  <Stack spacing={2}>
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">🔥 Hot Leads</Typography>
                        <Typography variant="body2">
                          {scoringData.thresholds.hot.min}+ points
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={100} 
                        sx={{ height: 8, borderRadius: 4 }}
                        color="error"
                      />
                    </Box>
                    
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">🌡️ Warm Leads</Typography>
                        <Typography variant="body2">
                          {scoringData.thresholds.warm.min}-{scoringData.thresholds.warm.max} points
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={70} 
                        sx={{ height: 8, borderRadius: 4 }}
                        color="warning"
                      />
                    </Box>
                    
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">❄️ Cold Leads</Typography>
                        <Typography variant="body2">
                          {scoringData.thresholds.cold.min}-{scoringData.thresholds.cold.max} points
                        </Typography>
                      </Box>
                      <LinearProgress 
                        variant="determinate" 
                        value={40} 
                        sx={{ height: 8, borderRadius: 4 }}
                        color="info"
                      />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
        
        {/* Performance Tab */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Workflow Performance
                  </Typography>
                  
                  <Box sx={{ height: 400 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={workflowPerformance}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <RechartsTooltip />
                        <Bar yAxisId="left" dataKey="enrolled" fill="#8884d8" name="Enrolled" />
                        <Bar yAxisId="left" dataKey="completed" fill="#82ca9d" name="Completed" />
                        <Line yAxisId="right" type="monotone" dataKey="conversionRate" stroke="#ff7300" name="Conv. Rate (%)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} lg={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Top Performing Workflows
                  </Typography>
                  
                  <List>
                    {workflowData
                      .sort((a, b) => (b.stats?.conversionRate || 0) - (a.stats?.conversionRate || 0))
                      .slice(0, 3)
                      .map((workflow, index) => (
                        <ListItem key={workflow.id} sx={{ px: 0 }}>
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: COLORS[index] }}>
                              {index + 1}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={workflow.name}
                            secondary={`${workflow.stats?.conversionRate || 0}% conversion rate`}
                          />
                          <ListItemSecondaryAction>
                            <Chip 
                              label={`${workflow.stats?.totalEnrolled || 0} enrolled`}
                              size="small"
                              variant="outlined"
                            />
                          </ListItemSecondaryAction>
                        </ListItem>
                      ))
                    }
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
        
        {/* Automation Tab */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Automation Settings
                  </Typography>
                  
                  <Stack spacing={3}>
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Auto-assign leads to workflows based on scoring"
                    />
                    
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Send notifications for high-value leads"
                    />
                    
                    <FormControlLabel
                      control={<Switch />}
                      label="Auto-schedule follow-up tasks"
                    />
                    
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Update lead scores in real-time"
                    />
                    
                    <Divider />
                    
                    <Typography variant="subtitle1" gutterBottom>
                      AI-Powered Recommendations
                    </Typography>
                    
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Enable AI-powered lead scoring adjustments"
                    />
                    
                    <FormControlLabel
                      control={<Switch />}
                      label="Auto-optimize workflow timing based on performance"
                    />
                    
                    <FormControlLabel
                      control={<Switch />}
                      label="Suggest new workflow actions based on successful patterns"
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>
      
      {/* Workflow Dialog */}
      <Dialog open={workflowDialogOpen} onClose={() => setWorkflowDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedWorkflow ? 'Edit Workflow' : 'Create New Workflow'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Workflow Name"
                value={newWorkflow.name || ''}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={newWorkflow.description || ''}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch 
                    checked={newWorkflow.isActive || false}
                    onChange={(e) => setNewWorkflow({ ...newWorkflow, isActive: e.target.checked })}
                  />
                }
                label="Active"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setWorkflowDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveWorkflow} variant="contained">
            {selectedWorkflow ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Scoring Rule Dialog */}
      <Dialog open={scoringDialogOpen} onClose={() => setScoringDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedRule ? 'Edit Scoring Rule' : 'Create New Scoring Rule'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Rule Name"
                value={newRule.name || ''}
                onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={newRule.description || ''}
                onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Condition"
                value={newRule.condition || ''}
                onChange={(e) => setNewRule({ ...newRule, condition: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Points"
                value={newRule.points || 0}
                onChange={(e) => setNewRule({ ...newRule, points: parseInt(e.target.value) })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch 
                    checked={newRule.isActive || false}
                    onChange={(e) => setNewRule({ ...newRule, isActive: e.target.checked })}
                  />
                }
                label="Active"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setScoringDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveScoringRule} variant="contained">
            {selectedRule ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeadConversionTools;