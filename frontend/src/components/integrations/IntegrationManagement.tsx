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
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Sync as SyncIcon,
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
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { StatsCard } from '../common/StatsCard';

interface Integration {
  id: string;
  name: string;
  platform: string;
  type: 'advertising' | 'analytics' | 'crm' | 'email' | 'social' | 'ecommerce' | 'webhook';
  status: 'active' | 'inactive' | 'error' | 'pending' | 'maintenance';
  health: 'healthy' | 'warning' | 'critical' | 'unknown';
  version: string;
  lastSync: string;
  nextSync: string;
  syncFrequency: string;
  dataPoints: number;
  errorCount: number;
  successRate: number;
  avgResponseTime: number;
  rateLimits: {
    limit: number;
    used: number;
    remaining: number;
    resetTime: string;
  };
  metrics: {
    requestsToday: number;
    dataTransferred: number;
    errorsToday: number;
    uptime: number;
  };
  configuration: {
    endpoint: string;
    authentication: string;
    timeout: number;
    retryAttempts: number;
    batchSize: number;
  };
  permissions: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface SyncLog {
  id: string;
  integrationId: string;
  status: 'success' | 'error' | 'warning' | 'running';
  startTime: string;
  endTime?: string;
  duration?: number;
  recordsProcessed: number;
  recordsSuccess: number;
  recordsError: number;
  errorMessage?: string;
  details: {
    operation: string;
    source: string;
    destination: string;
    dataType: string;
  };
}

interface IntegrationManagementProps {
  onIntegrationChange?: (integrations: Integration[]) => void;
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
      id={`integration-tabpanel-${index}`}
      aria-labelledby={`integration-tab-${index}`}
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

export const IntegrationManagement: React.FC<IntegrationManagementProps> = ({ onIntegrationChange }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [logsDialogOpen, setLogsDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  const queryClient = useQueryClient();

  // Fetch integrations
  const {
    data: integrations,
    isLoading: integrationsLoading,
  } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => apiClient.integrations.getAll(),
    staleTime: 300000,
  });

  // Fetch integration overview
  const {
    data: overview,
    isLoading: overviewLoading,
  } = useQuery({
    queryKey: ['integrations-overview'],
    queryFn: () => apiClient.integrations.getOverview(),
    staleTime: 300000,
  });

  // Fetch sync logs
  const {
    data: syncLogs,
    isLoading: logsLoading,
  } = useQuery({
    queryKey: ['sync-logs', selectedIntegration?.id],
    queryFn: () => selectedIntegration ? apiClient.integrations.getSyncLogs(selectedIntegration.id) : Promise.resolve([]),
    enabled: !!selectedIntegration,
    staleTime: 60000,
  });

  // Update integration mutation
  const updateIntegrationMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Integration> }) => 
      apiClient.integrations.update(id, data),
    onSuccess: () => {
      toast.success('Integration updated successfully');
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setConfigDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to update integration: ${error.message}`);
    },
  });

  // Sync integration mutation
  const syncIntegrationMutation = useMutation({
    mutationFn: (id: string) => 
      apiClient.integrations.sync(id),
    onSuccess: () => {
      toast.success('Sync initiated successfully');
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to sync integration: ${error.message}`);
    },
  });

  // Toggle integration status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'inactive' }) => 
      apiClient.integrations.updateStatus(id, status),
    onSuccess: () => {
      toast.success('Integration status updated');
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });

  // Delete integration mutation
  const deleteIntegrationMutation = useMutation({
    mutationFn: (id: string) => 
      apiClient.integrations.delete(id),
    onSuccess: () => {
      toast.success('Integration deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to delete integration: ${error.message}`);
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleOpenConfig = (integration: Integration) => {
    setSelectedIntegration(integration);
    setConfigDialogOpen(true);
  };

  const handleOpenLogs = (integration: Integration) => {
    setSelectedIntegration(integration);
    setLogsDialogOpen(true);
  };

  const handleToggleStatus = (integration: Integration) => {
    const newStatus = integration.status === 'active' ? 'inactive' : 'active';
    toggleStatusMutation.mutate({ id: integration.id, status: newStatus });
  };

  const handleDeleteIntegration = (integration: Integration) => {
    if (window.confirm(`Are you sure you want to delete the integration "${integration.name}"?`)) {
      deleteIntegrationMutation.mutate(integration.id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'default';
      case 'error':
        return 'error';
      case 'pending':
        return 'warning';
      case 'maintenance':
        return 'info';
      default:
        return 'default';
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy':
        return 'success';
      case 'warning':
        return 'warning';
      case 'critical':
        return 'error';
      case 'unknown':
        return 'default';
      default:
        return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'advertising':
        return <AssessmentIcon />;
      case 'analytics':
        return <TimelineIcon />;
      case 'crm':
        return <StorageIcon />;
      case 'email':
        return <NotificationsIcon />;
      case 'social':
        return <TrendingUpIcon />;
      case 'ecommerce':
        return <StorageIcon />;
      case 'webhook':
        return <ApiIcon />;
      default:
        return <InfoIcon />;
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

  // Filter integrations
  const filteredIntegrations = integrations?.filter(integration => {
    const matchesStatus = filterStatus === 'all' || integration.status === filterStatus;
    const matchesType = filterType === 'all' || integration.type === filterType;
    const matchesSearch = !searchQuery || 
      integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integration.platform.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesType && matchesSearch;
  }) || [];

  // Paginate integrations
  const paginatedIntegrations = filteredIntegrations.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            <DashboardIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Integration Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor and manage all platform integrations
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['integrations'] });
              queryClient.invalidateQueries({ queryKey: ['integrations-overview'] });
            }}
          >
            Refresh
          </Button>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {/* Navigate to add integration */}}
          >
            Add Integration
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
              title="Total Integrations"
              value={overview.totalIntegrations.toString()}
              icon={<ApiIcon />}
              trend={{
                value: overview.integrationsTrend,
                direction: overview.integrationsTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Active Integrations"
              value={overview.activeIntegrations.toString()}
              icon={<CheckCircleIcon />}
              trend={{
                value: overview.activeTrend,
                direction: overview.activeTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Avg Success Rate"
              value={`${overview.avgSuccessRate}%`}
              icon={<TrendingUpIcon />}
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
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="integration tabs">
          <Tab label="Overview" />
          <Tab label="Integrations" />
          <Tab label="Sync Logs" />
          <Tab label="Health Monitor" />
        </Tabs>

        {/* Overview Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            {/* Integration Health */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Integration Health
                  </Typography>
                  
                  {integrations?.map((integration) => (
                    <Box key={integration.id} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2">
                          {integration.name}
                        </Typography>
                        <Chip
                          label={integration.health}
                          color={getHealthColor(integration.health) as any}
                          size="small"
                        />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={integration.successRate}
                        color={getHealthColor(integration.health) as any}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {integration.successRate}% success rate
                      </Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>

            {/* Recent Activity */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Recent Activity
                  </Typography>
                  
                  <List>
                    {integrations?.slice(0, 5).map((integration) => (
                      <ListItem key={integration.id} divider>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: getStatusColor(integration.status) + '.main' }}>
                            {getTypeIcon(integration.type)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={integration.name}
                          secondary={`Last sync: ${formatDistanceToNow(new Date(integration.lastSync), { addSuffix: true })}`}
                        />
                        <ListItemSecondaryAction>
                          <Chip
                            label={integration.status}
                            color={getStatusColor(integration.status) as any}
                            size="small"
                          />
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Integrations Tab */}
        <TabPanel value={activeTab} index={1}>
          {/* Filters */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <TextField
              size="small"
              placeholder="Search integrations..."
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
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
                <MenuItem value="error">Error</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="maintenance">Maintenance</MenuItem>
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
                <MenuItem value="advertising">Advertising</MenuItem>
                <MenuItem value="analytics">Analytics</MenuItem>
                <MenuItem value="crm">CRM</MenuItem>
                <MenuItem value="email">Email</MenuItem>
                <MenuItem value="social">Social</MenuItem>
                <MenuItem value="ecommerce">E-commerce</MenuItem>
                <MenuItem value="webhook">Webhook</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Integrations Table */}
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Integration</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Health</TableCell>
                  <TableCell>Success Rate</TableCell>
                  <TableCell>Last Sync</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {integrationsLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      Loading integrations...
                    </TableCell>
                  </TableRow>
                ) : paginatedIntegrations.length > 0 ? (
                  paginatedIntegrations.map((integration) => (
                    <TableRow key={integration.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar sx={{ mr: 2, bgcolor: getStatusColor(integration.status) + '.main' }}>
                            {getTypeIcon(integration.type)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {integration.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {integration.platform}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={integration.type}
                          variant="outlined"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={integration.status}
                          color={getStatusColor(integration.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={integration.health}
                          color={getHealthColor(integration.health) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <LinearProgress
                            variant="determinate"
                            value={integration.successRate}
                            sx={{ width: 60, mr: 1, height: 4 }}
                          />
                          <Typography variant="caption">
                            {integration.successRate}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">
                          {formatDistanceToNow(new Date(integration.lastSync), { addSuffix: true })}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <Tooltip title="Sync Now">
                            <IconButton
                              size="small"
                              onClick={() => syncIntegrationMutation.mutate(integration.id)}
                              disabled={syncIntegrationMutation.isPending}
                            >
                              <SyncIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="View Logs">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenLogs(integration)}
                            >
                              <HistoryIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Configure">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenConfig(integration)}
                            >
                              <SettingsIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title={integration.status === 'active' ? 'Deactivate' : 'Activate'}>
                            <IconButton
                              size="small"
                              onClick={() => handleToggleStatus(integration)}
                              color={integration.status === 'active' ? 'error' : 'success'}
                            >
                              {integration.status === 'active' ? <PauseIcon /> : <PlayArrowIcon />}
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteIntegration(integration)}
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
                        No integrations found matching your criteria.
                      </Alert>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredIntegrations.length}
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

        {/* Sync Logs Tab */}
        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" gutterBottom>
            Sync Logs
          </Typography>
          
          <Alert severity="info" sx={{ mb: 2 }}>
            Select an integration from the Integrations tab to view its sync logs.
          </Alert>
          
          {selectedIntegration && syncLogs && (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Status</TableCell>
                    <TableCell>Operation</TableCell>
                    <TableCell>Records</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Start Time</TableCell>
                    <TableCell>Details</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {syncLogs.map((log: SyncLog) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Chip
                          label={log.status}
                          color={getStatusColor(log.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{log.details.operation}</TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {log.recordsProcessed} processed
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {log.recordsSuccess} success, {log.recordsError} errors
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {log.duration ? formatDuration(log.duration) : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {format(new Date(log.startTime), 'MMM dd, HH:mm')}
                      </TableCell>
                      <TableCell>
                        <Tooltip title="View Details">
                          <IconButton size="small">
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>

        {/* Health Monitor Tab */}
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" gutterBottom>
            Health Monitor
          </Typography>
          
          <Grid container spacing={3}>
            {integrations?.map((integration) => (
              <Grid item xs={12} md={6} lg={4} key={integration.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6">
                        {integration.name}
                      </Typography>
                      <Chip
                        label={integration.health}
                        color={getHealthColor(integration.health) as any}
                        size="small"
                      />
                    </Box>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Success Rate
                        </Typography>
                        <Typography variant="h6">
                          {integration.successRate}%
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Avg Response
                        </Typography>
                        <Typography variant="h6">
                          {integration.avgResponseTime}ms
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Requests Today
                        </Typography>
                        <Typography variant="body1">
                          {integration.metrics.requestsToday.toLocaleString()}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2" color="text.secondary">
                          Errors Today
                        </Typography>
                        <Typography variant="body1">
                          {integration.metrics.errorsToday}
                        </Typography>
                      </Grid>
                    </Grid>
                    
                    <Divider sx={{ my: 2 }} />
                    
                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Rate Limits
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={(integration.rateLimits.used / integration.rateLimits.limit) * 100}
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="caption">
                        {integration.rateLimits.used} / {integration.rateLimits.limit} requests
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>
      </Paper>

      {/* Configuration Dialog */}
      <Dialog open={configDialogOpen} onClose={() => setConfigDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Configure Integration
        </DialogTitle>
        <DialogContent>
          {selectedIntegration && (
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Integration Name"
                value={selectedIntegration.name}
                onChange={(e) => {
                  setSelectedIntegration({
                    ...selectedIntegration,
                    name: e.target.value
                  });
                }}
              />
              
              <FormControl fullWidth>
                <InputLabel>Sync Frequency</InputLabel>
                <Select
                  value={selectedIntegration.syncFrequency}
                  label="Sync Frequency"
                  onChange={(e) => {
                    setSelectedIntegration({
                      ...selectedIntegration,
                      syncFrequency: e.target.value
                    });
                  }}
                >
                  <MenuItem value="real_time">Real Time</MenuItem>
                  <MenuItem value="hourly">Hourly</MenuItem>
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                </Select>
              </FormControl>
              
              <TextField
                fullWidth
                label="Endpoint URL"
                value={selectedIntegration.configuration.endpoint}
                onChange={(e) => {
                  setSelectedIntegration({
                    ...selectedIntegration,
                    configuration: {
                      ...selectedIntegration.configuration,
                      endpoint: e.target.value
                    }
                  });
                }}
              />
              
              <TextField
                fullWidth
                label="Timeout (ms)"
                type="number"
                value={selectedIntegration.configuration.timeout}
                onChange={(e) => {
                  setSelectedIntegration({
                    ...selectedIntegration,
                    configuration: {
                      ...selectedIntegration.configuration,
                      timeout: parseInt(e.target.value)
                    }
                  });
                }}
              />
              
              <TextField
                fullWidth
                label="Retry Attempts"
                type="number"
                value={selectedIntegration.configuration.retryAttempts}
                onChange={(e) => {
                  setSelectedIntegration({
                    ...selectedIntegration,
                    configuration: {
                      ...selectedIntegration.configuration,
                      retryAttempts: parseInt(e.target.value)
                    }
                  });
                }}
              />
              
              <TextField
                fullWidth
                label="Batch Size"
                type="number"
                value={selectedIntegration.configuration.batchSize}
                onChange={(e) => {
                  setSelectedIntegration({
                    ...selectedIntegration,
                    configuration: {
                      ...selectedIntegration.configuration,
                      batchSize: parseInt(e.target.value)
                    }
                  });
                }}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (selectedIntegration) {
                updateIntegrationMutation.mutate({
                  id: selectedIntegration.id,
                  data: selectedIntegration
                });
              }
            }}
          >
            Save Configuration
          </Button>
        </DialogActions>
      </Dialog>

      {/* Logs Dialog */}
      <Dialog open={logsDialogOpen} onClose={() => setLogsDialogOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>
          Sync Logs - {selectedIntegration?.name}
        </DialogTitle>
        <DialogContent>
          {logsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <Typography>Loading logs...</Typography>
            </Box>
          ) : syncLogs && syncLogs.length > 0 ? (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Status</TableCell>
                    <TableCell>Operation</TableCell>
                    <TableCell>Records</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Start Time</TableCell>
                    <TableCell>Error</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {syncLogs.map((log: SyncLog) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        <Chip
                          label={log.status}
                          color={getStatusColor(log.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{log.details.operation}</TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {log.recordsProcessed} processed
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {log.recordsSuccess} success, {log.recordsError} errors
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {log.duration ? formatDuration(log.duration) : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {format(new Date(log.startTime), 'MMM dd, yyyy HH:mm:ss')}
                      </TableCell>
                      <TableCell>
                        {log.errorMessage && (
                          <Tooltip title={log.errorMessage}>
                            <Chip
                              label="Error"
                              color="error"
                              size="small"
                              icon={<BugReportIcon />}
                            />
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info">
              No sync logs found for this integration.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogsDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default IntegrationManagement;