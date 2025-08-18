import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Alert,
  Snackbar,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Extension,
  Add,
  Edit,
  Delete,
  Settings,
  CheckCircle,
  Error,
  Warning,
  Sync,
  TrendingUp,
  Refresh,
  Download,
  Link,
  CloudSync,
  Security,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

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
      id={`integrations-tabpanel-${index}`}
      aria-labelledby={`integrations-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const IntegrationsManagement: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState('30d');
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as any });

  const queryClient = useQueryClient();

  // Fetch integrations data
  const { data: integrationsData, isLoading, refetch } = useQuery({
    queryKey: ['integrations'],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/superadmin/api-management/integrations', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to fetch integrations');
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  // Fetch integration analytics
  const { data: analyticsData } = useQuery({
    queryKey: ['integrationAnalytics', timeRange],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/api-management/integration-analytics?timeRange=${timeRange}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  // Update integration mutation
  const updateIntegrationMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/superadmin/api-management/integrations/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update integration');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setConfigDialogOpen(false);
      setSelectedIntegration(null);
      setSnackbar({ open: true, message: 'Integration updated successfully', severity: 'success' });
    },
  });

  // Sync integration mutation
  const syncIntegrationMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/v1/superadmin/api-management/integrations/${id}/sync`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to sync integration');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setSnackbar({ open: true, message: 'Integration synced successfully', severity: 'success' });
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleConfigureIntegration = (integration: any) => {
    setSelectedIntegration(integration);
    setConfigDialogOpen(true);
  };

  const handleUpdateIntegration = () => {
    if (selectedIntegration) {
      updateIntegrationMutation.mutate({
        id: selectedIntegration.id,
        data: selectedIntegration,
      });
    }
  };

  const handleSyncIntegration = (id: string) => {
    syncIntegrationMutation.mutate(id);
  };

  const handleExport = () => {
    console.log('Exporting integrations data...');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'success';
      case 'disconnected': return 'error';
      case 'warning': return 'warning';
      case 'syncing': return 'info';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle color="success" />;
      case 'disconnected': return <Error color="error" />;
      case 'warning': return <Warning color="warning" />;
      case 'syncing': return <Sync color="info" />;
      default: return <CheckCircle />;
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Integrations Management
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Extension color="primary" />
          Integrations Management
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              label="Time Range"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="7d">Last 7 days</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
              <MenuItem value="90d">Last 90 days</MenuItem>
              <MenuItem value="1y">Last year</MenuItem>
            </Select>
          </FormControl>
          <Tooltip title="Refresh Data">
            <IconButton onClick={() => refetch()}>
              <Refresh />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExport}
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* Key Metrics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Integrations
                  </Typography>
                  <Typography variant="h4">
                    {integrationsData?.stats?.totalIntegrations || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{integrationsData?.stats?.integrationGrowth || '0'}
                    </Typography>
                  </Box>
                </Box>
                <Extension color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Active Connections
                  </Typography>
                  <Typography variant="h4">
                    {integrationsData?.stats?.activeConnections || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <CheckCircle color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      {integrationsData?.stats?.connectionRate || '0'}% uptime
                    </Typography>
                  </Box>
                </Box>
                <Link color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Data Synced Today
                  </Typography>
                  <Typography variant="h4">
                    {analyticsData?.stats?.dataSyncedToday?.toLocaleString() || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{analyticsData?.stats?.syncGrowth || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <CloudSync color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Failed Syncs
                  </Typography>
                  <Typography variant="h4">
                    {integrationsData?.stats?.failedSyncs || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Warning color="warning" fontSize="small" />
                    <Typography variant="body2" color="warning.main" sx={{ ml: 0.5 }}>
                      Needs attention
                    </Typography>
                  </Box>
                </Box>
                <Error color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Active Integrations" />
            <Tab label="Usage Analytics" />
            <Tab label="Sync Status" />
            <Tab label="Available Integrations" />
          </Tabs>
        </Box>

        {/* Active Integrations Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            {(integrationsData?.integrations || []).map((integration: any) => (
              <Grid item xs={12} md={6} lg={4} key={integration.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar
                        src={integration.logo}
                        sx={{ width: 40, height: 40, mr: 2 }}
                      >
                        {integration.name.charAt(0)}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6">{integration.name}</Typography>
                        <Typography variant="body2" color="textSecondary">
                          {integration.description}
                        </Typography>
                      </Box>
                      <Chip
                        label={integration.status}
                        color={getStatusColor(integration.status) as any}
                        size="small"
                      />
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="body2" color="textSecondary">
                        Last Sync: {integration.lastSync}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {integration.recordsCount} records
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        size="small"
                        startIcon={<Settings />}
                        onClick={() => handleConfigureIntegration(integration)}
                      >
                        Configure
                      </Button>
                      <Button
                        size="small"
                        startIcon={<Sync />}
                        onClick={() => handleSyncIntegration(integration.id)}
                        disabled={syncIntegrationMutation.isPending}
                      >
                        Sync
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        {/* Usage Analytics Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                Integration Usage Over Time
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analyticsData?.usageTrends || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="apiCalls"
                    stroke="#8884d8"
                    name="API Calls"
                  />
                  <Line
                    type="monotone"
                    dataKey="dataTransfer"
                    stroke="#82ca9d"
                    name="Data Transfer (MB)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                Integration Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analyticsData?.integrationDistribution || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="usage"
                  >
                    {(analyticsData?.integrationDistribution || []).map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Sync Status Tab */}
        <TabPanel value={tabValue} index={2}>
          <Typography variant="h6" gutterBottom>
            Sync Performance
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData?.syncPerformance || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="integration" />
              <YAxis />
              <RechartsTooltip />
              <Legend />
              <Bar dataKey="successful" fill="#82ca9d" name="Successful Syncs" />
              <Bar dataKey="failed" fill="#ff7300" name="Failed Syncs" />
            </BarChart>
          </ResponsiveContainer>
          
          <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
            Recent Sync Activities
          </Typography>
          <List>
            {(analyticsData?.recentSyncs || []).map((sync: any, index: number) => (
              <React.Fragment key={index}>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: sync.status === 'success' ? 'success.main' : 'error.main' }}>
                      {getStatusIcon(sync.status === 'success' ? 'connected' : 'disconnected')}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${sync.integration} - ${sync.action}`}
                    secondary={
                      <Box>
                        <Typography variant="body2" color="textSecondary">
                          {sync.recordsProcessed} records processed
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {sync.timestamp}
                        </Typography>
                      </Box>
                    }
                  />
                  <Chip
                    label={sync.status}
                    color={sync.status === 'success' ? 'success' : 'error'}
                    size="small"
                  />
                </ListItem>
                {index < (analyticsData?.recentSyncs || []).length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </TabPanel>

        {/* Available Integrations Tab */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            {(integrationsData?.availableIntegrations || []).map((integration: any, index: number) => (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar
                        src={integration.logo}
                        sx={{ width: 40, height: 40, mr: 2 }}
                      >
                        {integration.name.charAt(0)}
                      </Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6">{integration.name}</Typography>
                        <Typography variant="body2" color="textSecondary">
                          {integration.description}
                        </Typography>
                      </Box>
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                      Category: {integration.category}
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<Add />}
                      fullWidth
                      disabled={integration.isConnected}
                    >
                      {integration.isConnected ? 'Connected' : 'Connect'}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>
      </Card>

      {/* Configure Integration Dialog */}
      <Dialog
        open={configDialogOpen}
        onClose={() => setConfigDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Configure {selectedIntegration?.name}
        </DialogTitle>
        <DialogContent>
          {selectedIntegration && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="API Key"
                  type="password"
                  value={selectedIntegration.apiKey || ''}
                  onChange={(e) =>
                    setSelectedIntegration({
                      ...selectedIntegration,
                      apiKey: e.target.value,
                    })
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Webhook URL"
                  value={selectedIntegration.webhookUrl || ''}
                  onChange={(e) =>
                    setSelectedIntegration({
                      ...selectedIntegration,
                      webhookUrl: e.target.value,
                    })
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Sync Interval (minutes)"
                  type="number"
                  value={selectedIntegration.syncInterval || 60}
                  onChange={(e) =>
                    setSelectedIntegration({
                      ...selectedIntegration,
                      syncInterval: parseInt(e.target.value),
                    })
                  }
                />
              </Grid>
              <Grid item xs={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={selectedIntegration.isActive || false}
                      onChange={(e) =>
                        setSelectedIntegration({
                          ...selectedIntegration,
                          isActive: e.target.checked,
                        })
                      }
                    />
                  }
                  label="Active"
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfigDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleUpdateIntegration}
            variant="contained"
            disabled={updateIntegrationMutation.isPending}
          >
            Save Configuration
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default IntegrationsManagement;
