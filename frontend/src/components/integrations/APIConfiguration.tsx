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
  InputAdornment,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Checkbox,
  FormGroup,
  RadioGroup,
  Radio,
} from '@mui/material';
import {
  Api as ApiIcon,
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
  VisibilityOff as VisibilityOffIcon,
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
  Key as KeyIcon,
  Lock as LockIcon,
  LockOpen as LockOpenIcon,
  Http as HttpIcon,
  Webhook as WebhookIcon,
  Code as CodeIcon,
  Token as TokenIcon,
  Shield as ShieldIcon,
  AdminPanelSettings as AdminPanelSettingsIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { StatsCard } from '../common/StatsCard';

interface APIKey {
  id: string;
  name: string;
  platform: string;
  type: 'production' | 'sandbox' | 'development';
  status: 'active' | 'inactive' | 'expired' | 'revoked';
  key: string;
  secret?: string;
  permissions: string[];
  rateLimits: {
    requestsPerMinute: number;
    requestsPerHour: number;
    requestsPerDay: number;
    currentUsage: {
      minute: number;
      hour: number;
      day: number;
    };
    resetTime: string;
  };
  usage: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    lastUsed?: string;
  };
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface Webhook {
  id: string;
  name: string;
  url: string;
  platform: string;
  events: string[];
  status: 'active' | 'inactive' | 'failed';
  secret?: string;
  headers: Record<string, string>;
  retryPolicy: {
    maxRetries: number;
    retryDelay: number;
    backoffMultiplier: number;
  };
  security: {
    verifySignature: boolean;
    allowedIPs: string[];
    requireHTTPS: boolean;
  };
  metrics: {
    totalDeliveries: number;
    successfulDeliveries: number;
    failedDeliveries: number;
    avgResponseTime: number;
    lastDelivery?: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface RateLimit {
  id: string;
  platform: string;
  endpoint: string;
  limits: {
    requestsPerSecond: number;
    requestsPerMinute: number;
    requestsPerHour: number;
    requestsPerDay: number;
  };
  currentUsage: {
    second: number;
    minute: number;
    hour: number;
    day: number;
  };
  quotaResetTime: string;
  status: 'normal' | 'warning' | 'exceeded';
  lastUpdated: string;
}

interface APIConfigurationProps {
  onConfigChange?: (config: any) => void;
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
      id={`api-tabpanel-${index}`}
      aria-labelledby={`api-tab-${index}`}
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

export const APIConfiguration: React.FC<APIConfigurationProps> = ({ onConfigChange }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedAPIKey, setSelectedAPIKey] = useState<APIKey | null>(null);
  const [selectedWebhook, setSelectedWebhook] = useState<Webhook | null>(null);
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [webhookDialogOpen, setWebhookDialogOpen] = useState(false);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [newAPIKey, setNewAPIKey] = useState<Partial<APIKey>>({});
  const [newWebhook, setNewWebhook] = useState<Partial<Webhook>>({});
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPlatform, setFilterPlatform] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  const queryClient = useQueryClient();

  // Fetch API keys
  const {
    data: apiKeys,
    isLoading: keysLoading,
  } = useQuery({
    queryKey: ['api-keys'],
    queryFn: () => apiClient.apiConfig.getKeys(),
    staleTime: 300000,
  });

  // Fetch webhooks
  const {
    data: webhooks,
    isLoading: webhooksLoading,
  } = useQuery({
    queryKey: ['webhooks'],
    queryFn: () => apiClient.apiConfig.getWebhooks(),
    staleTime: 300000,
  });

  // Fetch rate limits
  const {
    data: rateLimits,
    isLoading: rateLimitsLoading,
  } = useQuery({
    queryKey: ['rate-limits'],
    queryFn: () => apiClient.apiConfig.getRateLimits(),
    staleTime: 60000,
  });

  // Fetch API overview
  const {
    data: overview,
    isLoading: overviewLoading,
  } = useQuery({
    queryKey: ['api-overview'],
    queryFn: () => apiClient.apiConfig.getOverview(),
    staleTime: 300000,
  });

  // Create API key mutation
  const createAPIKeyMutation = useMutation({
    mutationFn: (data: Partial<APIKey>) => 
      apiClient.apiConfig.createKey(data),
    onSuccess: () => {
      toast.success('API key created successfully');
      queryClient.invalidateQueries({ queryKey: ['api-keys'] });
      setApiKeyDialogOpen(false);
      setNewAPIKey({});
    },
    onError: (error: any) => {
      toast.error(`Failed to create API key: ${error.message}`);
    },
  });

  // Update API key mutation
  const updateAPIKeyMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<APIKey> }) => 
      apiClient.apiConfig.updateKey(id, data),
    onSuccess: () => {
      toast.success('API key updated successfully');
      queryClient.invalidateQueries({ queryKey: ['api-keys'] });
      setApiKeyDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to update API key: ${error.message}`);
    },
  });

  // Delete API key mutation
  const deleteAPIKeyMutation = useMutation({
    mutationFn: (id: string) => 
      apiClient.apiConfig.deleteKey(id),
    onSuccess: () => {
      toast.success('API key deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['api-keys'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to delete API key: ${error.message}`);
    },
  });

  // Create webhook mutation
  const createWebhookMutation = useMutation({
    mutationFn: (data: Partial<Webhook>) => 
      apiClient.apiConfig.createWebhook(data),
    onSuccess: () => {
      toast.success('Webhook created successfully');
      queryClient.invalidateQueries({ queryKey: ['webhooks'] });
      setWebhookDialogOpen(false);
      setNewWebhook({});
    },
    onError: (error: any) => {
      toast.error(`Failed to create webhook: ${error.message}`);
    },
  });

  // Test API key mutation
  const testAPIKeyMutation = useMutation({
    mutationFn: (id: string) => 
      apiClient.apiConfig.testKey(id),
    onSuccess: (data) => {
      toast.success(`API key test successful: ${data.message}`);
    },
    onError: (error: any) => {
      toast.error(`API key test failed: ${error.message}`);
    },
  });

  // Test webhook mutation
  const testWebhookMutation = useMutation({
    mutationFn: (id: string) => 
      apiClient.apiConfig.testWebhook(id),
    onSuccess: (data) => {
      toast.success(`Webhook test successful: ${data.message}`);
    },
    onError: (error: any) => {
      toast.error(`Webhook test failed: ${error.message}`);
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleCreateAPIKey = () => {
    setNewAPIKey({});
    setSelectedAPIKey(null);
    setApiKeyDialogOpen(true);
  };

  const handleEditAPIKey = (apiKey: APIKey) => {
    setSelectedAPIKey(apiKey);
    setApiKeyDialogOpen(true);
  };

  const handleDeleteAPIKey = (apiKey: APIKey) => {
    if (window.confirm(`Are you sure you want to delete the API key "${apiKey.name}"?`)) {
      deleteAPIKeyMutation.mutate(apiKey.id);
    }
  };

  const handleCreateWebhook = () => {
    setNewWebhook({});
    setSelectedWebhook(null);
    setWebhookDialogOpen(true);
  };

  const handleEditWebhook = (webhook: Webhook) => {
    setSelectedWebhook(webhook);
    setWebhookDialogOpen(true);
  };

  const toggleSecretVisibility = (id: string) => {
    setShowSecrets(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'default';
      case 'expired':
        return 'warning';
      case 'revoked':
        return 'error';
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'production':
        return 'error';
      case 'sandbox':
        return 'warning';
      case 'development':
        return 'info';
      default:
        return 'default';
    }
  };

  const getRateLimitColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'success';
      case 'warning':
        return 'warning';
      case 'exceeded':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatPercentage = (used: number, limit: number) => {
    return limit > 0 ? Math.round((used / limit) * 100) : 0;
  };

  const maskSecret = (secret: string, show: boolean) => {
    if (show) return secret;
    return secret.substring(0, 8) + '•'.repeat(Math.max(0, secret.length - 8));
  };

  // Filter API keys
  const filteredAPIKeys = apiKeys?.filter(key => {
    const matchesStatus = filterStatus === 'all' || key.status === filterStatus;
    const matchesPlatform = filterPlatform === 'all' || key.platform === filterPlatform;
    const matchesSearch = !searchQuery || 
      key.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      key.platform.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesPlatform && matchesSearch;
  }) || [];

  // Paginate API keys
  const paginatedAPIKeys = filteredAPIKeys.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            <ApiIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            API Configuration
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage API keys, webhooks, and rate limits
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['api-keys'] });
              queryClient.invalidateQueries({ queryKey: ['webhooks'] });
              queryClient.invalidateQueries({ queryKey: ['rate-limits'] });
              queryClient.invalidateQueries({ queryKey: ['api-overview'] });
            }}
          >
            Refresh
          </Button>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateAPIKey}
          >
            Add API Key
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
              title="Active API Keys"
              value={overview.activeKeys.toString()}
              icon={<VpnKeyIcon />}
              trend={{
                value: overview.keysTrend,
                direction: overview.keysTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="API Requests Today"
              value={overview.requestsToday.toLocaleString()}
              icon={<ApiIcon />}
              trend={{
                value: overview.requestsTrend,
                direction: overview.requestsTrend > 0 ? 'up' : 'down',
                period: 'vs yesterday'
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
              title="Active Webhooks"
              value={overview.activeWebhooks.toString()}
              icon={<WebhookIcon />}
              trend={{
                value: overview.webhooksTrend,
                direction: overview.webhooksTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
        </Grid>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="api config tabs">
          <Tab label="API Keys" />
          <Tab label="Webhooks" />
          <Tab label="Rate Limits" />
          <Tab label="Security" />
        </Tabs>

        {/* API Keys Tab */}
        <TabPanel value={activeTab} index={0}>
          {/* Filters */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <TextField
              size="small"
              placeholder="Search API keys..."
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
                <MenuItem value="expired">Expired</MenuItem>
                <MenuItem value="revoked">Revoked</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Platform</InputLabel>
              <Select
                value={filterPlatform}
                label="Platform"
                onChange={(e) => setFilterPlatform(e.target.value)}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="google_ads">Google Ads</MenuItem>
                <MenuItem value="facebook_ads">Facebook Ads</MenuItem>
                <MenuItem value="linkedin_ads">LinkedIn Ads</MenuItem>
                <MenuItem value="tiktok_ads">TikTok Ads</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* API Keys Table */}
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Platform</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Usage</TableCell>
                  <TableCell>Last Used</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {keysLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      Loading API keys...
                    </TableCell>
                  </TableRow>
                ) : paginatedAPIKeys.length > 0 ? (
                  paginatedAPIKeys.map((apiKey) => (
                    <TableRow key={apiKey.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar sx={{ mr: 2, bgcolor: getStatusColor(apiKey.status) + '.main' }}>
                            <VpnKeyIcon />
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="medium">
                              {apiKey.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {maskSecret(apiKey.key, showSecrets[apiKey.id] || false)}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={apiKey.platform}
                          variant="outlined"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={apiKey.type}
                          color={getTypeColor(apiKey.type) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={apiKey.status}
                          color={getStatusColor(apiKey.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {apiKey.usage.totalRequests.toLocaleString()} requests
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatPercentage(
                              apiKey.rateLimits.currentUsage.day,
                              apiKey.rateLimits.requestsPerDay
                            )}% of daily limit
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">
                          {apiKey.usage.lastUsed ? 
                            formatDistanceToNow(new Date(apiKey.usage.lastUsed), { addSuffix: true }) : 
                            'Never'
                          }
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <Tooltip title={showSecrets[apiKey.id] ? 'Hide Key' : 'Show Key'}>
                            <IconButton
                              size="small"
                              onClick={() => toggleSecretVisibility(apiKey.id)}
                            >
                              {showSecrets[apiKey.id] ? <VisibilityOffIcon /> : <VisibilityIcon />}
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Test API Key">
                            <IconButton
                              size="small"
                              onClick={() => testAPIKeyMutation.mutate(apiKey.id)}
                              disabled={testAPIKeyMutation.isPending}
                            >
                              <PlayArrowIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              onClick={() => handleEditAPIKey(apiKey)}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteAPIKey(apiKey)}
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
                        No API keys found matching your criteria.
                      </Alert>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredAPIKeys.length}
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

        {/* Webhooks Tab */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">
              Webhooks
            </Typography>
            
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateWebhook}
            >
              Add Webhook
            </Button>
          </Box>
          
          <Grid container spacing={3}>
            {webhooksLoading ? (
              <Grid item xs={12}>
                <Typography>Loading webhooks...</Typography>
              </Grid>
            ) : webhooks && webhooks.length > 0 ? (
              webhooks.map((webhook) => (
                <Grid item xs={12} md={6} lg={4} key={webhook.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">
                          {webhook.name}
                        </Typography>
                        <Chip
                          label={webhook.status}
                          color={getStatusColor(webhook.status) as any}
                          size="small"
                        />
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {webhook.url}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Platform: {webhook.platform}
                      </Typography>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Total Deliveries
                          </Typography>
                          <Typography variant="h6">
                            {webhook.metrics.totalDeliveries.toLocaleString()}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Success Rate
                          </Typography>
                          <Typography variant="h6">
                            {webhook.metrics.totalDeliveries > 0 ? 
                              Math.round((webhook.metrics.successfulDeliveries / webhook.metrics.totalDeliveries) * 100) : 0
                            }%
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Avg Response
                          </Typography>
                          <Typography variant="body1">
                            {webhook.metrics.avgResponseTime}ms
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2" color="text.secondary">
                            Events
                          </Typography>
                          <Typography variant="body1">
                            {webhook.events.length}
                          </Typography>
                        </Grid>
                      </Grid>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Stack direction="row" spacing={1}>
                        <Button
                          size="small"
                          startIcon={<PlayArrowIcon />}
                          onClick={() => testWebhookMutation.mutate(webhook.id)}
                          disabled={testWebhookMutation.isPending}
                        >
                          Test
                        </Button>
                        
                        <Button
                          size="small"
                          startIcon={<EditIcon />}
                          onClick={() => handleEditWebhook(webhook)}
                        >
                          Edit
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))
            ) : (
              <Grid item xs={12}>
                <Alert severity="info">
                  No webhooks configured yet. Add your first webhook to get started.
                </Alert>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Rate Limits Tab */}
        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" gutterBottom>
            Rate Limits Monitor
          </Typography>
          
          <Grid container spacing={3}>
            {rateLimitsLoading ? (
              <Grid item xs={12}>
                <Typography>Loading rate limits...</Typography>
              </Grid>
            ) : rateLimits && rateLimits.length > 0 ? (
              rateLimits.map((rateLimit: RateLimit) => (
                <Grid item xs={12} md={6} lg={4} key={rateLimit.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6">
                          {rateLimit.platform}
                        </Typography>
                        <Chip
                          label={rateLimit.status}
                          color={getRateLimitColor(rateLimit.status) as any}
                          size="small"
                        />
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {rateLimit.endpoint}
                      </Typography>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      {/* Daily Limit */}
                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Daily Limit
                          </Typography>
                          <Typography variant="caption">
                            {rateLimit.currentUsage.day} / {rateLimit.limits.requestsPerDay}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={formatPercentage(rateLimit.currentUsage.day, rateLimit.limits.requestsPerDay)}
                          color={getRateLimitColor(rateLimit.status) as any}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Box>
                      
                      {/* Hourly Limit */}
                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Hourly Limit
                          </Typography>
                          <Typography variant="caption">
                            {rateLimit.currentUsage.hour} / {rateLimit.limits.requestsPerHour}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={formatPercentage(rateLimit.currentUsage.hour, rateLimit.limits.requestsPerHour)}
                          color={getRateLimitColor(rateLimit.status) as any}
                          sx={{ height: 4, borderRadius: 2 }}
                        />
                      </Box>
                      
                      {/* Minute Limit */}
                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Per Minute
                          </Typography>
                          <Typography variant="caption">
                            {rateLimit.currentUsage.minute} / {rateLimit.limits.requestsPerMinute}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={formatPercentage(rateLimit.currentUsage.minute, rateLimit.limits.requestsPerMinute)}
                          color={getRateLimitColor(rateLimit.status) as any}
                          sx={{ height: 4, borderRadius: 2 }}
                        />
                      </Box>
                      
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                        Resets: {format(new Date(rateLimit.quotaResetTime), 'MMM dd, HH:mm')}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))
            ) : (
              <Grid item xs={12}>
                <Alert severity="info">
                  No rate limit data available.
                </Alert>
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Security Tab */}
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" gutterBottom>
            Security Settings
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <ShieldIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    API Security
                  </Typography>
                  
                  <Stack spacing={2}>
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Require HTTPS for all API calls"
                    />
                    
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Enable API key rotation"
                    />
                    
                    <FormControlLabel
                      control={<Switch />}
                      label="Log all API requests"
                    />
                    
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Rate limit enforcement"
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    <WebhookIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Webhook Security
                  </Typography>
                  
                  <Stack spacing={2}>
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Verify webhook signatures"
                    />
                    
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Require HTTPS for webhooks"
                    />
                    
                    <FormControlLabel
                      control={<Switch />}
                      label="IP whitelist enforcement"
                    />
                    
                    <FormControlLabel
                      control={<Switch defaultChecked />}
                      label="Retry failed deliveries"
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      {/* API Key Dialog */}
      <Dialog open={apiKeyDialogOpen} onClose={() => setApiKeyDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedAPIKey ? 'Edit API Key' : 'Create API Key'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Name"
              value={selectedAPIKey?.name || newAPIKey.name || ''}
              onChange={(e) => {
                if (selectedAPIKey) {
                  setSelectedAPIKey({ ...selectedAPIKey, name: e.target.value });
                } else {
                  setNewAPIKey({ ...newAPIKey, name: e.target.value });
                }
              }}
              placeholder="Enter API key name"
            />
            
            <FormControl fullWidth>
              <InputLabel>Platform</InputLabel>
              <Select
                value={selectedAPIKey?.platform || newAPIKey.platform || ''}
                label="Platform"
                onChange={(e) => {
                  if (selectedAPIKey) {
                    setSelectedAPIKey({ ...selectedAPIKey, platform: e.target.value });
                  } else {
                    setNewAPIKey({ ...newAPIKey, platform: e.target.value });
                  }
                }}
              >
                <MenuItem value="google_ads">Google Ads</MenuItem>
                <MenuItem value="facebook_ads">Facebook Ads</MenuItem>
                <MenuItem value="linkedin_ads">LinkedIn Ads</MenuItem>
                <MenuItem value="tiktok_ads">TikTok Ads</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={selectedAPIKey?.type || newAPIKey.type || ''}
                label="Type"
                onChange={(e) => {
                  if (selectedAPIKey) {
                    setSelectedAPIKey({ ...selectedAPIKey, type: e.target.value as any });
                  } else {
                    setNewAPIKey({ ...newAPIKey, type: e.target.value as any });
                  }
                }}
              >
                <MenuItem value="production">Production</MenuItem>
                <MenuItem value="sandbox">Sandbox</MenuItem>
                <MenuItem value="development">Development</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="API Key"
              value={selectedAPIKey?.key || newAPIKey.key || ''}
              onChange={(e) => {
                if (selectedAPIKey) {
                  setSelectedAPIKey({ ...selectedAPIKey, key: e.target.value });
                } else {
                  setNewAPIKey({ ...newAPIKey, key: e.target.value });
                }
              }}
              placeholder="Enter API key"
              type="password"
            />
            
            <TextField
              fullWidth
              label="Secret (Optional)"
              value={selectedAPIKey?.secret || newAPIKey.secret || ''}
              onChange={(e) => {
                if (selectedAPIKey) {
                  setSelectedAPIKey({ ...selectedAPIKey, secret: e.target.value });
                } else {
                  setNewAPIKey({ ...newAPIKey, secret: e.target.value });
                }
              }}
              placeholder="Enter API secret"
              type="password"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApiKeyDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (selectedAPIKey) {
                updateAPIKeyMutation.mutate({
                  id: selectedAPIKey.id,
                  data: selectedAPIKey
                });
              } else {
                createAPIKeyMutation.mutate(newAPIKey);
              }
            }}
          >
            {selectedAPIKey ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Webhook Dialog */}
      <Dialog open={webhookDialogOpen} onClose={() => setWebhookDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedWebhook ? 'Edit Webhook' : 'Create Webhook'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Name"
              value={selectedWebhook?.name || newWebhook.name || ''}
              onChange={(e) => {
                if (selectedWebhook) {
                  setSelectedWebhook({ ...selectedWebhook, name: e.target.value });
                } else {
                  setNewWebhook({ ...newWebhook, name: e.target.value });
                }
              }}
              placeholder="Enter webhook name"
            />
            
            <TextField
              fullWidth
              label="URL"
              value={selectedWebhook?.url || newWebhook.url || ''}
              onChange={(e) => {
                if (selectedWebhook) {
                  setSelectedWebhook({ ...selectedWebhook, url: e.target.value });
                } else {
                  setNewWebhook({ ...newWebhook, url: e.target.value });
                }
              }}
              placeholder="https://your-domain.com/webhook"
            />
            
            <FormControl fullWidth>
              <InputLabel>Platform</InputLabel>
              <Select
                value={selectedWebhook?.platform || newWebhook.platform || ''}
                label="Platform"
                onChange={(e) => {
                  if (selectedWebhook) {
                    setSelectedWebhook({ ...selectedWebhook, platform: e.target.value });
                  } else {
                    setNewWebhook({ ...newWebhook, platform: e.target.value });
                  }
                }}
              >
                <MenuItem value="google_ads">Google Ads</MenuItem>
                <MenuItem value="facebook_ads">Facebook Ads</MenuItem>
                <MenuItem value="linkedin_ads">LinkedIn Ads</MenuItem>
                <MenuItem value="tiktok_ads">TikTok Ads</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Secret (Optional)"
              value={selectedWebhook?.secret || newWebhook.secret || ''}
              onChange={(e) => {
                if (selectedWebhook) {
                  setSelectedWebhook({ ...selectedWebhook, secret: e.target.value });
                } else {
                  setNewWebhook({ ...newWebhook, secret: e.target.value });
                }
              }}
              placeholder="Enter webhook secret"
              type="password"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setWebhookDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (selectedWebhook) {
                // Update webhook logic here
              } else {
                createWebhookMutation.mutate(newWebhook);
              }
            }}
          >
            {selectedWebhook ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default APIConfiguration;