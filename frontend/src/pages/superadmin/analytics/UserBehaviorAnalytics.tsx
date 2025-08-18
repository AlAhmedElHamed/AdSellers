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
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Alert,
} from '@mui/material';
import {
  People,
  Visibility,
  TouchApp,
  Schedule,
  TrendingUp,
  TrendingDown,
  DeviceHub,
  LocationOn,
  Refresh,
  Download,
  Analytics,
  Timeline,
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
  Treemap,
  Funnel,
  FunnelChart,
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
      id={`behavior-tabpanel-${index}`}
      aria-labelledby={`behavior-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const UserBehaviorAnalytics: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState('30d');
  const [userSegment, setUserSegment] = useState('all');

  // Fetch user behavior data
  const { data: behaviorData, isLoading, refetch } = useQuery({
    queryKey: ['userBehaviorAnalytics', timeRange, userSegment],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/advanced-analytics/user-behavior?timeRange=${timeRange}&segment=${userSegment}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch behavior data');
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch user journey data
  const { data: journeyData } = useQuery({
    queryKey: ['userJourney', timeRange],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/advanced-analytics/user-journey?timeRange=${timeRange}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch journey data');
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  // Fetch engagement data
  const { data: engagementData } = useQuery({
    queryKey: ['userEngagement', timeRange, userSegment],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/superadmin/advanced-analytics/user-engagement?timeRange=${timeRange}&segment=${userSegment}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      if (!response.ok) throw new Error('Failed to fetch engagement data');
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleExport = () => {
    console.log('Exporting user behavior analytics...');
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          User Behavior Analytics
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
          <People color="primary" />
          User Behavior Analytics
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
            <InputLabel>User Segment</InputLabel>
            <Select
              value={userSegment}
              label="User Segment"
              onChange={(e) => setUserSegment(e.target.value)}
            >
              <MenuItem value="all">All Users</MenuItem>
              <MenuItem value="new">New Users</MenuItem>
              <MenuItem value="returning">Returning Users</MenuItem>
              <MenuItem value="power">Power Users</MenuItem>
              <MenuItem value="inactive">Inactive Users</MenuItem>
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
                    Active Users
                  </Typography>
                  <Typography variant="h4">
                    {behaviorData?.stats?.activeUsers?.toLocaleString() || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{behaviorData?.stats?.userGrowth || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <People color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Avg. Session Duration
                  </Typography>
                  <Typography variant="h4">
                    {behaviorData?.stats?.avgSessionDuration || '0'}m
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{behaviorData?.stats?.sessionGrowth || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <Schedule color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Page Views
                  </Typography>
                  <Typography variant="h4">
                    {behaviorData?.stats?.pageViews?.toLocaleString() || '0'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +{behaviorData?.stats?.pageViewGrowth || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <Visibility color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Bounce Rate
                  </Typography>
                  <Typography variant="h4">
                    {behaviorData?.stats?.bounceRate || '0'}%
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingDown color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      -{behaviorData?.stats?.bounceRateImprovement || '0'}%
                    </Typography>
                  </Box>
                </Box>
                <TouchApp color="primary" sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="User Journey" />
            <Tab label="Engagement Patterns" />
            <Tab label="Device & Location" />
            <Tab label="Feature Usage" />
          </Tabs>
        </Box>

        {/* User Journey Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                User Conversion Funnel
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={journeyData?.conversionFunnel || []} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="stage" type="category" width={100} />
                  <RechartsTooltip />
                  <Bar dataKey="users" fill="#8884d8" />
                  <Bar dataKey="conversions" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                Top Entry Points
              </Typography>
              <List>
                {(journeyData?.topEntryPoints || []).map((entry: any, index: number) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {index + 1}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={entry.page}
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2" color="textSecondary">
                              {entry.visits.toLocaleString()} visits
                            </Typography>
                            <Chip
                              label={`${entry.percentage}%`}
                              color="primary"
                              variant="outlined"
                              size="small"
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < (journeyData?.topEntryPoints || []).length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Engagement Patterns Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Daily Engagement Patterns
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={engagementData?.dailyPatterns || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <RechartsTooltip />
                  <Area
                    type="monotone"
                    dataKey="activeUsers"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Weekly Engagement Trends
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={engagementData?.weeklyTrends || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <RechartsTooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="sessions"
                    stroke="#8884d8"
                    name="Sessions"
                  />
                  <Line
                    type="monotone"
                    dataKey="pageViews"
                    stroke="#82ca9d"
                    name="Page Views"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                User Retention Cohort
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Cohort</TableCell>
                      <TableCell align="right">Week 0</TableCell>
                      <TableCell align="right">Week 1</TableCell>
                      <TableCell align="right">Week 2</TableCell>
                      <TableCell align="right">Week 3</TableCell>
                      <TableCell align="right">Week 4</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(engagementData?.retentionCohort || []).map((cohort: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{cohort.period}</TableCell>
                        <TableCell align="right">
                          <Chip label={`${cohort.week0}%`} color="primary" size="small" />
                        </TableCell>
                        <TableCell align="right">
                          <Chip label={`${cohort.week1}%`} color="secondary" size="small" />
                        </TableCell>
                        <TableCell align="right">
                          <Chip label={`${cohort.week2}%`} color="info" size="small" />
                        </TableCell>
                        <TableCell align="right">
                          <Chip label={`${cohort.week3}%`} color="warning" size="small" />
                        </TableCell>
                        <TableCell align="right">
                          <Chip label={`${cohort.week4}%`} color="success" size="small" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Device & Location Tab */}
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Device Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={behaviorData?.deviceDistribution || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {(behaviorData?.deviceDistribution || []).map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Top Locations
              </Typography>
              <List>
                {(behaviorData?.topLocations || []).map((location: any, index: number) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'secondary.main' }}>
                          <LocationOn />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={location.country}
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2" color="textSecondary">
                              {location.users.toLocaleString()} users
                            </Typography>
                            <Chip
                              label={`${location.percentage}%`}
                              color="secondary"
                              variant="outlined"
                              size="small"
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < (behaviorData?.topLocations || []).length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Feature Usage Tab */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Typography variant="h6" gutterBottom>
                Feature Usage Heatmap
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <Treemap
                  data={behaviorData?.featureUsage || []}
                  dataKey="usage"
                  ratio={4 / 3}
                  stroke="#fff"
                  fill="#8884d8"
                />
              </ResponsiveContainer>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                Feature Adoption Rate
              </Typography>
              <List>
                {(behaviorData?.featureAdoption || []).map((feature: any, index: number) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'info.main' }}>
                          <Analytics />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={feature.name}
                        secondary={
                          <Box>
                            <LinearProgress
                              variant="determinate"
                              value={feature.adoptionRate}
                              sx={{ mt: 1, mb: 1 }}
                            />
                            <Typography variant="body2" color="textSecondary">
                              {feature.adoptionRate}% adoption rate
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < (behaviorData?.featureAdoption || []).length - 1 && <Divider />}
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

export default UserBehaviorAnalytics;
