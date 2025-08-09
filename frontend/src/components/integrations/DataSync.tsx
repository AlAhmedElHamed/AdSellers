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
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tabs,
  Tab,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip,
  Badge,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Checkbox,
  FormGroup,
} from '@mui/material';
import {
  Sync as SyncIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Security as SecurityIcon,
  Api as ApiIcon,
  CloudSync as CloudSyncIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Notifications as NotificationsIcon,
  VpnKey as VpnKeyIcon,
  Storage as StorageIcon,
  Speed as SpeedIcon,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  PlayArrow as PlayArrowIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  History as HistoryIcon,
  BugReport as BugReportIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  FilterList as FilterListIcon,
  Search as SearchIcon,
  DataUsage as DataUsageIcon,
  Transform as TransformIcon,
  CompareArrows as CompareArrowsIcon,
  SyncAlt as SyncAltIcon,
  Update as UpdateIcon,
  Backup as BackupIcon,
  Restore as RestoreIcon,
  CloudQueue as CloudQueueIcon,
  CloudDone as CloudDoneIcon,
  CloudOff as CloudOffIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { StatsCard } from '../common/StatsCard';

interface SyncJob {
  id: string;
  name: string;
  type: 'campaigns' | 'audiences' | 'performance' | 'keywords' | 'creatives' | 'conversions';
  source: {
    platform: string;
    accountId: string;
    accountName: string;
  };
  destination: {
    platform: string;
    accountId: string;
    accountName: string;
  };
  status: 'running' | 'completed' | 'failed' | 'paused' | 'scheduled' | 'cancelled';
  progress: number;
  schedule: {
    frequency: 'real_time' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'manual';
    time?: string;
    timezone: string;
    enabled: boolean;
  };
  mapping: {
    fields: Record<string, string>;
    transformations: Array<{
      field: string;
      operation: 'copy' | 'transform' | 'calculate' | 'lookup';
      expression?: string;
    }>;
  };
  filters: {
    dateRange?: {
      start: string;
      end: string;
    };
    conditions: Array<{
      field: string;
      operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'in' | 'not_in';
      value: any;
    }>;
  };
  metrics: {
    totalRecords: number;
    processedRecords: number;
    successfulRecords: number;
    failedRecords: number;
    lastRunTime?: string;
    nextRunTime?: string;
    avgDuration: number;
    dataTransferred: number;
  };
  settings: {
    batchSize: number;
    retryAttempts: number;
    timeout: number;
    validateData: boolean;
    skipDuplicates: boolean;
    backupBeforeSync: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

interface SyncTemplate {
  id: string;
  name: string;
  description: string;
  type: string;
  sourceType: string;
  destinationType: string;
  mapping: any;
  filters: any;
  settings: any;
}

interface DataSyncProps {
  onSyncChange?: (jobs: SyncJob[]) => void;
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
      id={`sync-tabpanel-${index}`}
      aria-labelledby={`sync-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export const DataSync: React.FC<DataSyncProps> = ({ onSyncChange }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedJob, setSelectedJob] = useState<SyncJob | null>(null);
  const [createJobDialogOpen, setCreateJobDialogOpen] = useState(false);
  const [editJobDialogOpen, setEditJobDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [newJob, setNewJob] = useState<Partial<SyncJob>>({});
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  const queryClient = useQueryClient();

  // Fetch sync jobs
  const {
    data: syncJobs,
    isLoading: jobsLoading,
  } = useQuery({
    queryKey: ['sync-jobs'],
    queryFn: () => apiClient.dataSync.getJobs(),
    staleTime: 300000,
  });

  // Fetch sync overview
  const {
    data: overview,
    isLoading: overviewLoading,
  } = useQuery({
    queryKey: ['sync-overview'],
    queryFn: () => apiClient.dataSync.getOverview(),
    staleTime: 300000,
  });

  // Fetch sync templates
  const {
    data: templates,
    isLoading: templatesLoading,
  } = useQuery({
    queryKey: ['sync-templates'],
    queryFn: () => apiClient.dataSync.getTemplates(),
    staleTime: 600000,
  });

  // Create sync job mutation
  const createJobMutation = useMutation({
    mutationFn: (data: Partial<SyncJob>) => 
      apiClient.dataSync.createJob(data),
    onSuccess: () => {
      toast.success('Sync job created successfully');
      queryClient.invalidateQueries({ queryKey: ['sync-jobs'] });
      setCreateJobDialogOpen(false);
      setNewJob({});
      setActiveStep(0);
    },
    onError: (error: any) => {
      toast.error(`Failed to create sync job: ${error.message}`);
    },
  });

  // Update sync job mutation
  const updateJobMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SyncJob> }) => 
      apiClient.dataSync.updateJob(id, data),
    onSuccess: () => {
      toast.success('Sync job updated successfully');
      queryClient.invalidateQueries({ queryKey: ['sync-jobs'] });
      setEditJobDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to update sync job: ${error.message}`);
    },
  });

  // Run sync job mutation
  const runJobMutation = useMutation({
    mutationFn: (id: string) => 
      apiClient.dataSync.runJob(id),
    onSuccess: () => {
      toast.success('Sync job started successfully');
      queryClient.invalidateQueries({ queryKey: ['sync-jobs'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to start sync job: ${error.message}`);
    },
  });

  // Pause sync job mutation
  const pauseJobMutation = useMutation({
    mutationFn: (id: string) => 
      apiClient.dataSync.pauseJob(id),
    onSuccess: () => {
      toast.success('Sync job paused successfully');
      queryClient.invalidateQueries({ queryKey: ['sync-jobs'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to pause sync job: ${error.message}`);
    },
  });

  // Delete sync job mutation
  const deleteJobMutation = useMutation({
    mutationFn: (id: string) => 
      apiClient.dataSync.deleteJob(id),
    onSuccess: () => {
      toast.success('Sync job deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['sync-jobs'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to delete sync job: ${error.message}`);
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleCreateJob = () => {
    setNewJob({});
    setActiveStep(0);
    setCreateJobDialogOpen(true);
  };

  const handleEditJob = (job: SyncJob) => {
    setSelectedJob(job);
    setEditJobDialogOpen(true);
  };

  const handleRunJob = (job: SyncJob) => {
    runJobMutation.mutate(job.id);
  };

  const handlePauseJob = (job: SyncJob) => {
    pauseJobMutation.mutate(job.id);
  };

  const handleDeleteJob = (job: SyncJob) => {
    if (window.confirm(`Are you sure you want to delete the sync job "${job.name}"?`)) {
      deleteJobMutation.mutate(job.id);
    }
  };

  const handleUseTemplate = (template: SyncTemplate) => {
    setNewJob({
      name: template.name,
      type: template.type as any,
      mapping: template.mapping,
      filters: template.filters,
      settings: template.settings,
    });
    setTemplateDialogOpen(false);
    setCreateJobDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'info';
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      case 'paused':
        return 'warning';
      case 'scheduled':
        return 'default';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <SyncIcon color="info" />;
      case 'completed':
        return <CheckCircleIcon color="success" />;
      case 'failed':
        return <ErrorIcon color="error" />;
      case 'paused':
        return <PauseIcon color="warning" />;
      case 'scheduled':
        return <ScheduleIcon color="action" />;
      case 'cancelled':
        return <StopIcon color="disabled" />;
      default:
        return <InfoIcon color="action" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'campaigns':
        return <AssessmentIcon />;
      case 'audiences':
        return <StorageIcon />;
      case 'performance':
        return <TrendingUpIcon />;
      case 'keywords':
        return <SearchIcon />;
      case 'creatives':
        return <EditIcon />;
      case 'conversions':
        return <TrendingUpIcon />;
      default:
        return <DataUsageIcon />;
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

  // Filter sync jobs
  const filteredJobs = syncJobs?.filter(job => {
    const matchesStatus = filterStatus === 'all' || job.status === filterStatus;
    const matchesType = filterType === 'all' || job.type === filterType;
    const matchesSearch = !searchQuery || 
      job.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.source.platform.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.destination.platform.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesType && matchesSearch;
  }) || [];

  // Paginate jobs
  const paginatedJobs = filteredJobs.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const createJobSteps = [
    'Basic Information',
    'Source & Destination',
    'Data Mapping',
    'Filters & Schedule',
    'Settings & Review'
  ];

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            <SyncIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Data Sync
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage real-time data synchronization across platforms
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['sync-jobs'] });
              queryClient.invalidateQueries({ queryKey: ['sync-overview'] });
            }}
          >
            Refresh
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={() => setTemplateDialogOpen(true)}
          >
            Templates
          </Button>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateJob}
          >
            Create Sync Job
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
              title="Active Jobs"
              value={overview.activeJobs.toString()}
              icon={<SyncIcon />}
              trend={{
                value: overview.activeJobsTrend,
                direction: overview.activeJobsTrend > 0 ? 'up' : 'down',
                period: 'vs last week'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Records Synced"
              value={overview.recordsSynced.toLocaleString()}
              icon={<DataUsageIcon />}
              trend={{
                value: overview.recordsTrend,
                direction: overview.recordsTrend > 0 ? 'up' : 'down',
                period: 'vs last week'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Success Rate"
              value={`${overview.successRate}%`}
              icon={<CheckCircleIcon />}
              trend={{
                value: overview.successRateTrend,
                direction: overview.successRateTrend > 0 ? 'up' : 'down',
                period: 'vs last week'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Data Transferred"
              value={formatBytes(overview.dataTransferred)}
              icon={<CloudSyncIcon />}
              trend={{
                value: overview.dataTransferTrend,
                direction: overview.dataTransferTrend > 0 ? 'up' : 'down',
                period: 'vs last week'
              }}
            />
          </Grid>
        </Grid>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="sync tabs">
          <Tab label="Sync Jobs" />
          <Tab label="Real-time Monitor" />
          <Tab label="Schedule" />
          <Tab label="History" />
        </Tabs>

        {/* Sync Jobs Tab */}
        <TabPanel value={activeTab} index={0}>
          {/* Filters */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <TextField
              size="small"
              placeholder="Search sync jobs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
              sx={{ minWidth: 200 }}
            />
            
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                label="Status"
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="running">Running</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
                <MenuItem value="paused">Paused</MenuItem>
                <MenuItem value="scheduled">Scheduled</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Type</InputLabel>
              <Select
                value={filterType}
                label="Type"
                onChange={(e) => setFilterType(e.target.value)}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="campaigns">Campaigns</MenuItem>
                <MenuItem value="audiences">Audiences</MenuItem>
                <MenuItem value="performance">Performance</MenuItem>
                <MenuItem value="keywords">Keywords</MenuItem>
                <MenuItem value="creatives">Creatives</MenuItem>
                <MenuItem value="conversions">Conversions</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Sync Jobs Table */}
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Job</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Source → Destination</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Progress</TableCell>
                  <TableCell>Last Run</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobsLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      Loading sync jobs...
                    </TableCell>
                  </TableRow>
                ) : paginatedJobs.length > 0 ? (
                  paginatedJobs.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar sx={{ mr: 2, bgcolor: getStatusColor(job.status) + '.main' }}>
                            {getTypeIcon(job.type)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {job.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {job.schedule.frequency} sync
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={job.type}
                          variant="outlined"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Typography variant="body2">
                            {job.source.platform}
                          </Typography>
                          <CompareArrowsIcon sx={{ mx: 1, color: 'text.secondary' }} />
                          <Typography variant="body2">
                            {job.destination.platform}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={job.status}
                          color={getStatusColor(job.status) as any}
                          size="small"
                          icon={getStatusIcon(job.status)}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <LinearProgress
                            variant="determinate"
                            value={job.progress}
                            sx={{ width: 60, mr: 1, height: 4 }}
                          />
                          <Typography variant="caption">
                            {job.progress}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">
                          {job.metrics.lastRunTime ? 
                            formatDistanceToNow(new Date(job.metrics.lastRunTime), { addSuffix: true }) : 
                            'Never'
                          }
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <Tooltip title={job.status === 'running' ? 'Pause' : 'Run'}>
                            <IconButton
                              size="small"
                              onClick={() => job.status === 'running' ? handlePauseJob(job) : handleRunJob(job)}
                              disabled={runJobMutation.isPending || pauseJobMutation.isPending}
                              color={job.status === 'running' ? 'warning' : 'success'}
                            >
                              {job.status === 'running' ? <PauseIcon /> : <PlayArrowIcon />}
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              onClick={() => handleEditJob(job)}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="View History">
                            <IconButton
                              size="small"
                              onClick={() => {/* Navigate to history */}}
                            >
                              <HistoryIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteJob(job)}
                              color="error"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Alert severity="info">
                        No sync jobs found matching your criteria.
                      </Alert>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredJobs.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(event, newPage) => setPage(newPage)}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
            />
          </TableContainer>
        </TabPanel>

        {/* Real-time Monitor Tab */}
        <TabPanel value={activeTab} index={1}>
          <Typography variant="h6" gutterBottom>
            Real-time Sync Monitor
          </Typography>
          
          <Grid container spacing={3}>
            {syncJobs?.filter(job => job.status === 'running').map((job) => (
              <Grid item xs={12} md={6} lg={4} key={job.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6">
                        {job.name}
                      </Typography>
                      <Chip
                        label={job.status}
                        color={getStatusColor(job.status) as any}
                        size="small"
                        icon={getStatusIcon(job.status)}
                      />
                    </Box>
                    
                    <LinearProgress
                      variant="determinate"
                      value={job.progress}
                      sx={{ mb: 2, height: 8, borderRadius: 4 }}
                    />
                    
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Progress
                        </Typography>
                        <Typography variant="h6">
                          {job.progress}%
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Records
                        </Typography>
                        <Typography variant="h6">
                          {job.metrics.processedRecords.toLocaleString()}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Success Rate
                        </Typography>
                        <Typography variant="body1">
                          {job.metrics.successfulRecords > 0 ? 
                            Math.round((job.metrics.successfulRecords / job.metrics.processedRecords) * 100) : 0
                          }%
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Data Size
                        </Typography>
                        <Typography variant="body1">
                          {formatBytes(job.metrics.dataTransferred)}
                        </Typography>
                      </Grid>
                    </Grid>
                    
                    <Divider sx={{ my: 2 }} />
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" color="text.secondary">
                        {job.source.platform} → {job.destination.platform}
                      </Typography>
                      
                      <Button
                        size="small"
                        color="warning"
                        onClick={() => handlePauseJob(job)}
                      >
                        Pause
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            
            {syncJobs?.filter(job => job.status === 'running').length === 0 && (
              <Grid item xs={12}>
                <Alert severity="info">
                  No sync jobs are currently running.
                </Alert>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Schedule Tab */}
        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" gutterBottom>
            Sync Schedule
          </Typography>
          
          <List>
            {syncJobs?.filter(job => job.schedule.enabled).map((job) => (
              <ListItem key={job.id} divider>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: getStatusColor(job.status) + '.main' }}>
                    {getTypeIcon(job.type)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={job.name}
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Frequency: {job.schedule.frequency}
                      </Typography>
                      {job.metrics.nextRunTime && (
                        <Typography variant="body2" color="text.secondary">
                          Next run: {format(new Date(job.metrics.nextRunTime), 'MMM dd, yyyy HH:mm')}
                        </Typography>
                      )}
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <Stack direction="row" spacing={1}>
                    <Chip
                      label={job.schedule.frequency}
                      variant="outlined"
                      size="small"
                    />
                    <IconButton
                      size="small"
                      onClick={() => handleEditJob(job)}
                    >
                      <EditIcon />
                    </IconButton>
                  </Stack>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
          
          {syncJobs?.filter(job => job.schedule.enabled).length === 0 && (
            <Alert severity="info">
              No scheduled sync jobs found.
            </Alert>
          )}
        </TabPanel>

        {/* History Tab */}
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" gutterBottom>
            Sync History
          </Typography>
          
          <Alert severity="info">
            Sync history will be displayed here. This feature is coming soon.
          </Alert>
        </TabPanel>
      </Paper>

      {/* Create Job Dialog */}
      <Dialog open={createJobDialogOpen} onClose={() => setCreateJobDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Create Sync Job
        </DialogTitle>
        <DialogContent>
          <Stepper activeStep={activeStep} orientation="vertical">
            {createJobSteps.map((label, index) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
                <StepContent>
                  {index === 0 && (
                    <Stack spacing={3} sx={{ mt: 2 }}>
                      <TextField
                        fullWidth
                        label="Job Name"
                        value={newJob.name || ''}
                        onChange={(e) => setNewJob({ ...newJob, name: e.target.value })}
                        placeholder="Enter sync job name"
                      />
                      
                      <FormControl fullWidth>
                        <InputLabel>Data Type</InputLabel>
                        <Select
                          value={newJob.type || ''}
                          label="Data Type"
                          onChange={(e) => setNewJob({ ...newJob, type: e.target.value as any })}
                        >
                          <MenuItem value="campaigns">Campaigns</MenuItem>
                          <MenuItem value="audiences">Audiences</MenuItem>
                          <MenuItem value="performance">Performance Data</MenuItem>
                          <MenuItem value="keywords">Keywords</MenuItem>
                          <MenuItem value="creatives">Creatives</MenuItem>
                          <MenuItem value="conversions">Conversions</MenuItem>
                        </Select>
                      </FormControl>
                    </Stack>
                  )}
                  
                  {index === 1 && (
                    <Stack spacing={3} sx={{ mt: 2 }}>
                      <Alert severity="info">
                        Configure source and destination platforms for data sync.
                      </Alert>
                      
                      <Typography variant="subtitle2">Source Platform</Typography>
                      <FormControl fullWidth>
                        <InputLabel>Platform</InputLabel>
                        <Select
                          value={newJob.source?.platform || ''}
                          label="Platform"
                          onChange={(e) => setNewJob({ 
                            ...newJob, 
                            source: { ...newJob.source, platform: e.target.value } as any
                          })}
                        >
                          <MenuItem value="google_ads">Google Ads</MenuItem>
                          <MenuItem value="facebook_ads">Facebook Ads</MenuItem>
                          <MenuItem value="linkedin_ads">LinkedIn Ads</MenuItem>
                          <MenuItem value="tiktok_ads">TikTok Ads</MenuItem>
                        </Select>
                      </FormControl>
                      
                      <Typography variant="subtitle2">Destination Platform</Typography>
                      <FormControl fullWidth>
                        <InputLabel>Platform</InputLabel>
                        <Select
                          value={newJob.destination?.platform || ''}
                          label="Platform"
                          onChange={(e) => setNewJob({ 
                            ...newJob, 
                            destination: { ...newJob.destination, platform: e.target.value } as any
                          })}
                        >
                          <MenuItem value="google_ads">Google Ads</MenuItem>
                          <MenuItem value="facebook_ads">Facebook Ads</MenuItem>
                          <MenuItem value="linkedin_ads">LinkedIn Ads</MenuItem>
                          <MenuItem value="tiktok_ads">TikTok Ads</MenuItem>
                        </Select>
                      </FormControl>
                    </Stack>
                  )}
                  
                  {index === 2 && (
                    <Stack spacing={3} sx={{ mt: 2 }}>
                      <Alert severity="info">
                        Configure field mapping and data transformations.
                      </Alert>
                      
                      <Typography variant="body2">
                        Field mapping configuration will be implemented here.
                      </Typography>
                    </Stack>
                  )}
                  
                  {index === 3 && (
                    <Stack spacing={3} sx={{ mt: 2 }}>
                      <FormControl fullWidth>
                        <InputLabel>Sync Frequency</InputLabel>
                        <Select
                          value={newJob.schedule?.frequency || 'daily'}
                          label="Sync Frequency"
                          onChange={(e) => setNewJob({ 
                            ...newJob, 
                            schedule: { 
                              ...newJob.schedule, 
                              frequency: e.target.value as any,
                              enabled: true,
                              timezone: 'UTC'
                            } as any
                          })}
                        >
                          <MenuItem value="real_time">Real Time</MenuItem>
                          <MenuItem value="hourly">Hourly</MenuItem>
                          <MenuItem value="daily">Daily</MenuItem>
                          <MenuItem value="weekly">Weekly</MenuItem>
                          <MenuItem value="monthly">Monthly</MenuItem>
                          <MenuItem value="manual">Manual</MenuItem>
                        </Select>
                      </FormControl>
                      
                      <FormControlLabel
                        control={
                          <Switch
                            checked={newJob.schedule?.enabled || false}
                            onChange={(e) => setNewJob({ 
                              ...newJob, 
                              schedule: { 
                                ...newJob.schedule, 
                                enabled: e.target.checked 
                              } as any
                            })}
                          />
                        }
                        label="Enable Schedule"
                      />
                    </Stack>
                  )}
                  
                  {index === 4 && (
                    <Stack spacing={3} sx={{ mt: 2 }}>
                      <Typography variant="subtitle2">Sync Settings</Typography>
                      
                      <TextField
                        fullWidth
                        label="Batch Size"
                        type="number"
                        value={newJob.settings?.batchSize || 1000}
                        onChange={(e) => setNewJob({ 
                          ...newJob, 
                          settings: { 
                            ...newJob.settings, 
                            batchSize: parseInt(e.target.value) 
                          } as any
                        })}
                      />
                      
                      <TextField
                        fullWidth
                        label="Retry Attempts"
                        type="number"
                        value={newJob.settings?.retryAttempts || 3}
                        onChange={(e) => setNewJob({ 
                          ...newJob, 
                          settings: { 
                            ...newJob.settings, 
                            retryAttempts: parseInt(e.target.value) 
                          } as any
                        })}
                      />
                      
                      <FormGroup>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={newJob.settings?.validateData || false}
                              onChange={(e) => setNewJob({ 
                                ...newJob, 
                                settings: { 
                                  ...newJob.settings, 
                                  validateData: e.target.checked 
                                } as any
                              })}
                            />
                          }
                          label="Validate Data"
                        />
                        
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={newJob.settings?.skipDuplicates || false}
                              onChange={(e) => setNewJob({ 
                                ...newJob, 
                                settings: { 
                                  ...newJob.settings, 
                                  skipDuplicates: e.target.checked 
                                } as any
                              })}
                            />
                          }
                          label="Skip Duplicates"
                        />
                        
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={newJob.settings?.backupBeforeSync || false}
                              onChange={(e) => setNewJob({ 
                                ...newJob, 
                                settings: { 
                                  ...newJob.settings, 
                                  backupBeforeSync: e.target.checked 
                                } as any
                              })}
                            />
                          }
                          label="Backup Before Sync"
                        />
                      </FormGroup>
                    </Stack>
                  )}
                  
                  <Box sx={{ mb: 2, mt: 2 }}>
                    <Button
                      variant="contained"
                      onClick={() => {
                        if (index === createJobSteps.length - 1) {
                          createJobMutation.mutate(newJob);
                        } else {
                          setActiveStep(index + 1);
                        }
                      }}
                      sx={{ mt: 1, mr: 1 }}
                    >
                      {index === createJobSteps.length - 1 ? 'Create Job' : 'Continue'}
                    </Button>
                    <Button
                      disabled={index === 0}
                      onClick={() => setActiveStep(index - 1)}
                      sx={{ mt: 1, mr: 1 }}
                    >
                      Back
                    </Button>
                  </Box>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateJobDialogOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Templates Dialog */}
      <Dialog open={templateDialogOpen} onClose={() => setTemplateDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Sync Job Templates
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" paragraph>
            Choose from pre-configured sync job templates to get started quickly.
          </Typography>
          
          <Grid container spacing={2}>
            {templates?.map((template) => (
              <Grid item xs={12} md={6} key={template.id}>
                <Card sx={{ cursor: 'pointer' }} onClick={() => handleUseTemplate(template)}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {template.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {template.description}
                    </Typography>
                    <Chip
                      label={template.type}
                      variant="outlined"
                      size="small"
                    />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          
          {templates?.length === 0 && (
            <Alert severity="info">
              No templates available at the moment.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTemplateDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Job Dialog */}
      <Dialog open={editJobDialogOpen} onClose={() => setEditJobDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Edit Sync Job
        </DialogTitle>
        <DialogContent>
          {selectedJob && (
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Job Name"
                value={selectedJob.name}
                onChange={(e) => {
                  setSelectedJob({
                    ...selectedJob,
                    name: e.target.value
                  });
                }}
              />
              
              <FormControl fullWidth>
                <InputLabel>Sync Frequency</InputLabel>
                <Select
                  value={selectedJob.schedule.frequency}
                  label="Sync Frequency"
                  onChange={(e) => {
                    setSelectedJob({
                      ...selectedJob,
                      schedule: {
                        ...selectedJob.schedule,
                        frequency: e.target.value as any
                      }
                    });
                  }}
                >
                  <MenuItem value="real_time">Real Time</MenuItem>
                  <MenuItem value="hourly">Hourly</MenuItem>
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                  <MenuItem value="monthly">Monthly</MenuItem>
                  <MenuItem value="manual">Manual</MenuItem>
                </Select>
              </FormControl>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={selectedJob.schedule.enabled}
                    onChange={(e) => {
                      setSelectedJob({
                        ...selectedJob,
                        schedule: {
                          ...selectedJob.schedule,
                          enabled: e.target.checked
                        }
                      });
                    }}
                  />
                }
                label="Enable Schedule"
              />
              
              <TextField
                fullWidth
                label="Batch Size"
                type="number"
                value={selectedJob.settings.batchSize}
                onChange={(e) => {
                  setSelectedJob({
                    ...selectedJob,
                    settings: {
                      ...selectedJob.settings,
                      batchSize: parseInt(e.target.value)
                    }
                  });
                }}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditJobDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (selectedJob) {
                updateJobMutation.mutate({
                  id: selectedJob.id,
                  data: selectedJob
                });
              }
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DataSync;