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
  Alert,
  IconButton,
  Tooltip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Api,
  Speed,
  Error,
  CheckCircle,
  Warning,
  TrendingUp,
  TrendingDown,
  Refresh,
  Download,
  Timeline,
  Storage,
  Security,
  NetworkCheck,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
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
import { useQuery } from '@tanstack/react-query';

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
      id={`api-monitoring-tabpanel-${index}`}
      aria-labelledby={`api-monitoring-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const APIMonitoring: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState('24h');
  const [endpoint, setEndpoint] = useState('all');

  // Fetch API monitoring data
  const { data: monitoringData, isLoading, refetch } = useQuery({
    queryKey: ['apiMonitoring', timeRange, endpoint],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/api-management/monitoring?timeRange=${timeRange}&endpoint=${endpoint}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch monitoring data');
      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes for real-time monitoring
  });

  // Fetch API performance data
  const { data: performanceData } = useQuery({
    queryKey: ['apiPerformance', timeRange],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/api-management/performance?timeRange=${timeRange}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch performance data');
      return response.json();
    },
    staleTime: 2 * 60 * 1000,
  });

  // Fetch API errors data
  const { data: errorsData } = useQuery({
    queryKey: ['apiErrors', timeRange],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/api-management/errors?timeRange=${timeRange}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch errors data');
      return response.json();
    },
    staleTime: 2 * 60 * 1000,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleExport = () => {
    console.log('Exporting API monitoring data...');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'success';
      case 'warning': return 'warning';
      case 'critical': return 'error';
      case 'down': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle color="success" />;
      case 'warning': return <Warning color="warning" />;
      case 'critical': return <Error color="error" />;
      case 'down': return <Error color="error" />;
      default: return <CheckCircle />;
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          API Monitoring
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
          <Api color="primary" />
          API Monitoring
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              label="Time Range"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="1h">Last hour</MenuItem>
              <MenuItem value="24h">Last 24 hours</MenuItem>
              <MenuItem value="7d">Last 7 days</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Endpoint</InputLabel>
            <Select
              value={endpoint}
              label="Endpoint"
              onChange={(e) => setEndpoint(e.target.value)}
            >
              <MenuItem value="all">All Endpoints</MenuItem>
              <MenuItem value="auth">Authentication</MenuItem>
              <MenuItem value="campaigns">Campaigns</MenuItem>
              <MenuItem value="analytics">Analytics</MenuItem>
              <MenuItem value="users">Users</MenuItem>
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
                    Total Requests
                  </Typography>
                  <Typography variant="h4">
                    {monitoringData?.stats?.totalRequests?.toLocaleString() || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{monitoringData?.stats?.requestGrowth || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <NetworkCheck color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Avg Response Time
                  </Typography>
                  <Typography variant="h4">
                    {monitoringData?.stats?.avgResponseTime || '0'}ms
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingDown color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      -{monitoringData?.stats?.responseTimeImprovement || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <Speed color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Success Rate
                  </Typography>
                  <Typography variant="h4">
                    {monitoringData?.stats?.successRate || '0'}%
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{monitoringData?.stats?.successRateImprovement || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <CheckCircle color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Error Rate
                  </Typography>
                  <Typography variant="h4">
                    {monitoringData?.stats?.errorRate || '0'}%
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingDown color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      -{monitoringData?.stats?.errorRateImprovement || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <Error color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* System Status Alert */}
      {monitoringData?.systemStatus === 'warning' && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Some API endpoints are experiencing high response times. Monitor closely.
        </Alert>
      )}
      {monitoringData?.systemStatus === 'critical' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Critical: Multiple API endpoints are down or experiencing errors.
        </Alert>
      )}

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Real-time Metrics" />
            <Tab label="Performance Trends" />
            <Tab label="Error Analysis" />
            <Tab label="Endpoint Status" />
          </Tabs>
        </Box>

        {/* Real-time Metrics Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                Request Volume Over Time
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monitoringData?.requestVolume || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <RechartsTooltip />
                  <Area
                    type="monotone"
                    dataKey="requests"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                Response Time Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={performanceData?.responseTimeDistribution || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {(performanceData?.responseTimeDistribution || []).map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Performance Trends Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Performance Metrics Trends
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={performanceData?.trends || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="responseTime"
                    stroke="#8884d8"
                    name="Response Time (ms)"
                  />
                  <Line
                    type="monotone"
                    dataKey="throughput"
                    stroke="#82ca9d"
                    name="Throughput (req/s)"
                  />
                  <Line
                    type="monotone"
                    dataKey="errorRate"
                    stroke="#ff7300"
                    name="Error Rate (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Top Performing Endpoints
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Endpoint</TableCell>
                      <TableCell align="right">Requests</TableCell>
                      <TableCell align="right">Avg Response Time</TableCell>
                      <TableCell align="right">Success Rate</TableCell>
                      <TableCell align="right">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(performanceData?.topEndpoints || []).map((endpoint: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{endpoint.path}</TableCell>
                        <TableCell align="right">{endpoint.requests.toLocaleString()}</TableCell>
                        <TableCell align="right">{endpoint.avgResponseTime}ms</TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${endpoint.successRate}%`}
                            color={endpoint.successRate > 95 ? 'success' : 'warning'}
                            variant="outlined"
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={endpoint.status}
                            color={getStatusColor(endpoint.status) as any}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Error Analysis Tab */}
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Error Types Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={errorsData?.errorTypes || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar dataKey="count" fill="#ff7300" />
                </BarChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Recent Errors
              </Typography>
              <List sx={{ maxHeight: 300, overflow: 'auto' }}>
                {(errorsData?.recentErrors || []).map((error: any, index: number) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'error.main' }}>
                          <Error />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={error.message}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="textSecondary">
                              {error.endpoint} • {error.statusCode}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {error.timestamp}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < (errorsData?.recentErrors || []).length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Endpoint Status Tab */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Endpoint Health Status
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Endpoint</TableCell>
                      <TableCell align="right">Status</TableCell>
                      <TableCell align="right">Uptime</TableCell>
                      <TableCell align="right">Last Check</TableCell>
                      <TableCell align="right">Response Time</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(monitoringData?.endpointStatus || []).map((endpoint: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {getStatusIcon(endpoint.status)}
                            {endpoint.path}
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={endpoint.status}
                            color={getStatusColor(endpoint.status) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">{endpoint.uptime}%</TableCell>
                        <TableCell align="right">{endpoint.lastCheck}</TableCell>
                        <TableCell align="right">{endpoint.responseTime}ms</TableCell>
                        <TableCell align="right">
                          <Tooltip title="View Details">
                            <IconButton size="small">
                              <Timeline />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </TabPanel>
      </Card>
    </Box>
  );
};

export default APIMonitoring;
