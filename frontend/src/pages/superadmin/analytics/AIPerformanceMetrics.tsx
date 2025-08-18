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
  Psychology,
  Speed,
  TrendingUp,
  TrendingDown,
  Warning,
  CheckCircle,
  Error,
  Refresh,
  Download,
  SmartToy,
  Analytics,
  ModelTraining,
  Assessment,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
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
      id={`ai-metrics-tabpanel-${index}`}
      aria-labelledby={`ai-metrics-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AIPerformanceMetrics: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState('30d');
  const [modelType, setModelType] = useState('all');

  // Fetch AI performance metrics
  const { data: metricsData, isLoading, refetch } = useQuery({
    queryKey: ['aiPerformanceMetrics', timeRange, modelType],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/advanced-analytics/ai-metrics?timeRange=${timeRange}&modelType=${modelType}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch AI metrics');
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch model performance data
  const { data: modelData } = useQuery({
    queryKey: ['modelPerformance', timeRange],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/advanced-analytics/model-performance?timeRange=${timeRange}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch model performance');
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  // Fetch AI insights data
  const { data: insightsData } = useQuery({
    queryKey: ['aiInsights', timeRange],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/advanced-analytics/ai-insights?timeRange=${timeRange}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch AI insights');
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleExport = () => {
    console.log('Exporting AI performance metrics...');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'success';
      case 'good': return 'info';
      case 'warning': return 'warning';
      case 'critical': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent': return <CheckCircle color="success" />;
      case 'good': return <CheckCircle color="info" />;
      case 'warning': return <Warning color="warning" />;
      case 'critical': return <Error color="error" />;
      default: return <CheckCircle />;
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          AI Performance Metrics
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
          <Psychology color="primary" />
          AI Performance Metrics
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
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Model Type</InputLabel>
            <Select
              value={modelType}
              label="Model Type"
              onChange={(e) => setModelType(e.target.value)}
            >
              <MenuItem value="all">All Models</MenuItem>
              <MenuItem value="optimization">Optimization</MenuItem>
              <MenuItem value="prediction">Prediction</MenuItem>
              <MenuItem value="recommendation">Recommendation</MenuItem>
              <MenuItem value="classification">Classification</MenuItem>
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
                    Model Accuracy
                  </Typography>
                  <Typography variant="h4">
                    {metricsData?.stats?.accuracy || '0'}%
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{metricsData?.stats?.accuracyChange || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <Accuracy color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Response Time
                  </Typography>
                  <Typography variant="h4">
                    {metricsData?.stats?.responseTime || '0'}ms
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingDown color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      -{metricsData?.stats?.responseTimeImprovement || '0'}%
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
                    Active Models
                  </Typography>
                  <Typography variant="h4">
                    {metricsData?.stats?.activeModels || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{metricsData?.stats?.modelGrowth || '0'}
                    </Typography>
                  </Box>
                </Box>
                <SmartToy color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Predictions/Day
                  </Typography>
                  <Typography variant="h4">
                    {metricsData?.stats?.predictionsPerDay?.toLocaleString() || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{metricsData?.stats?.predictionGrowth || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <Analytics color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Model Performance" />
            <Tab label="Accuracy Trends" />
            <Tab label="Resource Usage" />
            <Tab label="AI Insights" />
          </Tabs>
        </Box>

        {/* Model Performance Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                Model Performance Comparison
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={modelData?.performanceComparison || []}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar
                    name="Current Performance"
                    dataKey="current"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.6}
                  />
                  <Radar
                    name="Target Performance"
                    dataKey="target"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                    fillOpacity={0.6}
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                Model Status
              </Typography>
              <List>
                {(modelData?.modelStatus || []).map((model: any, index: number) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'success.main' }}>
                          <Assessment />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={model.name}
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {getStatusIcon(model.status)}
                            <Chip
                              label={model.status}
                              color={getStatusColor(model.status) as any}
                              size="small"
                            />
                            <Typography variant="body2" color="textSecondary">
                              {model.accuracy}% accuracy
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < (modelData?.modelStatus || []).length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Accuracy Trends Tab */}
        <TabPanel value={tabValue} index={1}>
          <Typography variant="h6" gutterBottom>
            Model Accuracy Over Time
          </Typography>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={metricsData?.accuracyTrends || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <RechartsTooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="optimization"
                stroke="#8884d8"
                name="Optimization Model"
              />
              <Line
                type="monotone"
                dataKey="prediction"
                stroke="#82ca9d"
                name="Prediction Model"
              />
              <Line
                type="monotone"
                dataKey="recommendation"
                stroke="#ffc658"
                name="Recommendation Model"
              />
              <Line
                type="monotone"
                dataKey="classification"
                stroke="#ff7300"
                name="Classification Model"
              />
            </LineChart>
          </ResponsiveContainer>
        </TabPanel>

        {/* Resource Usage Tab */}
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                CPU & Memory Usage
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={metricsData?.resourceUsage || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="cpu"
                    stackId="1"
                    stroke="#8884d8"
                    fill="#8884d8"
                    name="CPU Usage (%)"
                  />
                  <Area
                    type="monotone"
                    dataKey="memory"
                    stackId="2"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                    name="Memory Usage (%)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Response Time vs Accuracy
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <ScatterChart data={metricsData?.performanceScatter || []}>
                  <CartesianGrid />
                  <XAxis dataKey="responseTime" name="Response Time (ms)" />
                  <YAxis dataKey="accuracy" name="Accuracy (%)" />
                  <RechartsTooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter name="Models" data={metricsData?.performanceScatter || []} fill="#8884d8" />
                </ScatterChart>
              </ResponsiveContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* AI Insights Tab */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Top Performing Models
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Model</TableCell>
                      <TableCell align="right">Accuracy</TableCell>
                      <TableCell align="right">Speed</TableCell>
                      <TableCell align="right">Usage</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(insightsData?.topModels || []).map((model: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{model.name}</TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`${model.accuracy}%`}
                            color="success"
                            variant="outlined"
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">{model.speed}ms</TableCell>
                        <TableCell align="right">{model.usage.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Recent Insights
              </Typography>
              <List>
                {(insightsData?.recentInsights || []).map((insight: any, index: number) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: insight.type === 'improvement' ? 'success.main' : 'info.main' }}>
                          {insight.type === 'improvement' ? <TrendingUp /> : <Analytics />}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={insight.title}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="textSecondary">
                              {insight.description}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {insight.timestamp}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < (insightsData?.recentInsights || []).length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Grid>
          </Grid>
        </TabPanel>
      </Card>
    </Box>
  );
};

export default AIPerformanceMetrics;
