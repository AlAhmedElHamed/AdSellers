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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
  Divider,
  LinearProgress,
  Tooltip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Tabs,
  Tab,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Assessment as AssessmentIcon,
  Timeline as TimelineIcon,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  FilterList as FilterIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  CompareArrows as CompareIcon,
  Star as StarIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Event as EventIcon,
  Language as WebsiteIcon,
  Campaign as CampaignIcon,
} from '@mui/icons-material';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  FunnelChart,
  Funnel,
  LabelList,
  AreaChart,
  Area,
  ComposedChart,
  ReferenceLine,
} from 'recharts';
import {
  LeadSourceAnalytics,
  LeadConversionFunnel,
  LeadPerformanceData,
  LeadMetrics,
  LeadSource,
  LeadStatus,
  LeadGrade,
} from '../../types/lead';

interface LeadAnalyticsProps {
  data?: {
    metrics: LeadMetrics;
    sourceAnalytics: LeadSourceAnalytics[];
    conversionFunnel: LeadConversionFunnel[];
    performanceData: LeadPerformanceData[];
    trends: any[];
    cohortAnalysis: any[];
    attributionData: any[];
  };
  loading?: boolean;
  onRefresh?: () => void;
  onExport?: () => void;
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
      id={`analytics-tabpanel-${index}`}
      aria-labelledby={`analytics-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C'];

const sourceIcons: Record<LeadSource, React.ReactNode> = {
  website: <WebsiteIcon />,
  social_media: <CampaignIcon />,
  email_campaign: <EmailIcon />,
  paid_ads: <CampaignIcon />,
  referral: <PersonIcon />,
  cold_outreach: <PhoneIcon />,
  event: <EventIcon />,
  organic_search: <WebsiteIcon />,
  direct: <BusinessIcon />,
  other: <StarIcon />,
};

export const LeadAnalytics: React.FC<LeadAnalyticsProps> = ({
  data,
  loading = false,
  onRefresh,
  onExport,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('conversion_rate');
  const [sortBy, setSortBy] = useState('totalLeads');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Mock data for demonstration
  const mockData = {
    metrics: {
      totalLeads: 1247,
      newLeads: 89,
      qualifiedLeads: 156,
      convertedLeads: 23,
      conversionRate: 14.7,
      averageScore: 67,
      averageTimeToConversion: 12,
      leadsBySource: {
        website: 456,
        social_media: 234,
        email_campaign: 189,
        paid_ads: 167,
        referral: 123,
        cold_outreach: 45,
        event: 23,
        organic_search: 8,
        direct: 2,
        other: 0,
      },
      leadsByStatus: {
        new: 89,
        contacted: 234,
        qualified: 156,
        proposal: 67,
        negotiation: 34,
        closed_won: 23,
        closed_lost: 45,
        nurturing: 234,
        unqualified: 365,
      },
      leadsByGrade: {
        hot: 45,
        warm: 234,
        cold: 567,
        unqualified: 401,
      },
    },
    sourceAnalytics: [
      {
        source: 'website' as LeadSource,
        totalLeads: 456,
        qualifiedLeads: 234,
        convertedLeads: 12,
        conversionRate: 2.6,
        averageScore: 72,
        cost: 2340,
        costPerLead: 5.13,
        costPerConversion: 195,
        roi: 340,
      },
      {
        source: 'paid_ads' as LeadSource,
        totalLeads: 167,
        qualifiedLeads: 89,
        convertedLeads: 8,
        conversionRate: 4.8,
        averageScore: 78,
        cost: 5670,
        costPerLead: 33.95,
        costPerConversion: 708.75,
        roi: 156,
      },
      {
        source: 'social_media' as LeadSource,
        totalLeads: 234,
        qualifiedLeads: 123,
        convertedLeads: 6,
        conversionRate: 2.6,
        averageScore: 65,
        cost: 1200,
        costPerLead: 5.13,
        costPerConversion: 200,
        roi: 280,
      },
      {
        source: 'email_campaign' as LeadSource,
        totalLeads: 189,
        qualifiedLeads: 98,
        convertedLeads: 9,
        conversionRate: 4.8,
        averageScore: 69,
        cost: 800,
        costPerLead: 4.23,
        costPerConversion: 88.89,
        roi: 450,
      },
      {
        source: 'referral' as LeadSource,
        totalLeads: 123,
        qualifiedLeads: 89,
        convertedLeads: 15,
        conversionRate: 12.2,
        averageScore: 85,
        cost: 0,
        costPerLead: 0,
        costPerConversion: 0,
        roi: 1000,
      },
    ],
    conversionFunnel: [
      { stage: 'New Leads', count: 1247, percentage: 100, conversionRate: 100 },
      { stage: 'Contacted', count: 890, percentage: 71.4, conversionRate: 71.4 },
      { stage: 'Qualified', count: 456, percentage: 36.6, conversionRate: 51.2 },
      { stage: 'Proposal', count: 234, percentage: 18.8, conversionRate: 51.3 },
      { stage: 'Negotiation', count: 89, percentage: 7.1, conversionRate: 38.0 },
      { stage: 'Closed Won', count: 23, percentage: 1.8, conversionRate: 25.8 },
    ],
    performanceData: [
      { date: '2024-01-01', newLeads: 12, qualifiedLeads: 8, convertedLeads: 2, totalScore: 456, averageScore: 68 },
      { date: '2024-01-02', newLeads: 15, qualifiedLeads: 10, convertedLeads: 1, totalScore: 567, averageScore: 71 },
      { date: '2024-01-03', newLeads: 8, qualifiedLeads: 6, convertedLeads: 3, totalScore: 234, averageScore: 65 },
      { date: '2024-01-04', newLeads: 18, qualifiedLeads: 12, convertedLeads: 2, totalScore: 678, averageScore: 73 },
      { date: '2024-01-05', newLeads: 22, qualifiedLeads: 15, convertedLeads: 4, totalScore: 789, averageScore: 76 },
      { date: '2024-01-06', newLeads: 16, qualifiedLeads: 11, convertedLeads: 3, totalScore: 567, averageScore: 70 },
      { date: '2024-01-07', newLeads: 19, qualifiedLeads: 13, convertedLeads: 5, totalScore: 678, averageScore: 74 },
    ],
    trends: [
      { period: 'Week 1', leads: 89, conversions: 12, conversionRate: 13.5 },
      { period: 'Week 2', leads: 95, conversions: 14, conversionRate: 14.7 },
      { period: 'Week 3', leads: 87, conversions: 11, conversionRate: 12.6 },
      { period: 'Week 4', leads: 103, conversions: 18, conversionRate: 17.5 },
    ],
    cohortAnalysis: [
      { cohort: 'Jan 2024', week0: 100, week1: 85, week2: 72, week3: 65, week4: 58 },
      { cohort: 'Feb 2024', week0: 100, week1: 88, week2: 76, week3: 69, week4: 62 },
      { cohort: 'Mar 2024', week0: 100, week1: 82, week2: 70, week3: 63, week4: 55 },
    ],
    attributionData: [
      { touchpoint: 'First Touch', website: 45, social_media: 25, email_campaign: 15, paid_ads: 10, referral: 5 },
      { touchpoint: 'Last Touch', website: 30, social_media: 20, email_campaign: 25, paid_ads: 15, referral: 10 },
      { touchpoint: 'Multi-Touch', website: 35, social_media: 22, email_campaign: 20, paid_ads: 13, referral: 10 },
    ],
  };

  const analyticsData = data || mockData;

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleSort = (property: string) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const sortedSourceAnalytics = [...analyticsData.sourceAnalytics].sort((a, b) => {
    const aValue = a[sortBy as keyof LeadSourceAnalytics] as number;
    const bValue = b[sortBy as keyof LeadSourceAnalytics] as number;
    return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
  });

  const getMetricIcon = (current: number, previous: number) => {
    if (current > previous) {
      return <TrendingUpIcon color="success" sx={{ fontSize: '1rem' }} />;
    } else if (current < previous) {
      return <TrendingDownIcon color="error" sx={{ fontSize: '1rem' }} />;
    }
    return null;
  };

  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Lead Analytics
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              label="Time Range"
            >
              <MenuItem value="7d">Last 7 days</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
              <MenuItem value="90d">Last 90 days</MenuItem>
              <MenuItem value="1y">Last year</MenuItem>
            </Select>
          </FormControl>
          
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={onExport}
          >
            Export
          </Button>
          
          <IconButton onClick={onRefresh} disabled={loading}>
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
                    Total Leads
                  </Typography>
                  <Typography variant="h4">
                    {analyticsData.metrics.totalLeads.toLocaleString()}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getMetricIcon(analyticsData.metrics.totalLeads, 1100)}
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +13.4% vs last period
                    </Typography>
                  </Box>
                </Box>
                <AssessmentIcon color="primary" sx={{ fontSize: '2rem' }} />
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
                    Conversion Rate
                  </Typography>
                  <Typography variant="h4">
                    {analyticsData.metrics.conversionRate}%
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getMetricIcon(analyticsData.metrics.conversionRate, 12.3)}
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      +2.4% vs last period
                    </Typography>
                  </Box>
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
                    Average Score
                  </Typography>
                  <Typography variant="h4">
                    {analyticsData.metrics.averageScore}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={analyticsData.metrics.averageScore} 
                      sx={{ width: 60, mr: 1 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Good quality
                    </Typography>
                  </Box>
                </Box>
                <StarIcon color="warning" sx={{ fontSize: '2rem' }} />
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
                    Avg. Time to Convert
                  </Typography>
                  <Typography variant="h4">
                    {analyticsData.metrics.averageTimeToConversion}d
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getMetricIcon(10, analyticsData.metrics.averageTimeToConversion)}
                    <Typography variant="body2" color="success.main" sx={{ ml: 0.5 }}>
                      -2 days vs last period
                    </Typography>
                  </Box>
                </Box>
                <TimelineIcon color="info" sx={{ fontSize: '2rem' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Analytics Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="analytics tabs">
          <Tab label="Overview" />
          <Tab label="Source Performance" />
          <Tab label="Conversion Funnel" />
          <Tab label="Trends" />
          <Tab label="Attribution" />
        </Tabs>
        
        {/* Overview Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            {/* Performance Chart */}
            <Grid item xs={12} lg={8}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">Lead Performance Trends</Typography>
                    <FormControl size="small" sx={{ minWidth: 140 }}>
                      <InputLabel>Metric</InputLabel>
                      <Select
                        value={selectedMetric}
                        onChange={(e) => setSelectedMetric(e.target.value)}
                        label="Metric"
                      >
                        <MenuItem value="new_leads">New Leads</MenuItem>
                        <MenuItem value="qualified_leads">Qualified Leads</MenuItem>
                        <MenuItem value="converted_leads">Converted Leads</MenuItem>
                        <MenuItem value="average_score">Average Score</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                  
                  <Box sx={{ height: 400 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={analyticsData.performanceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(value) => format(new Date(value), 'MMM dd')}
                        />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <RechartsTooltip 
                          labelFormatter={(value) => format(new Date(value), 'MMM dd, yyyy')}
                        />
                        <Legend />
                        <Bar yAxisId="left" dataKey="newLeads" fill="#8884d8" name="New Leads" />
                        <Bar yAxisId="left" dataKey="qualifiedLeads" fill="#82ca9d" name="Qualified Leads" />
                        <Line yAxisId="right" type="monotone" dataKey="averageScore" stroke="#ff7300" name="Avg Score" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Lead Distribution */}
            <Grid item xs={12} lg={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Lead Distribution by Status
                  </Typography>
                  
                  <Box sx={{ height: 400 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={Object.entries(analyticsData.metrics.leadsByStatus)
                            .filter(([_, count]) => count > 0)
                            .map(([status, count]) => ({ name: status, value: count }))
                          }
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={120}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {Object.entries(analyticsData.metrics.leadsByStatus)
                            .filter(([_, count]) => count > 0)
                            .map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))
                          }
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
        
        {/* Source Performance Tab */}
        <TabPanel value={activeTab} index={1}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lead Source Performance
              </Typography>
              
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Source</TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={sortBy === 'totalLeads'}
                          direction={sortBy === 'totalLeads' ? sortOrder : 'asc'}
                          onClick={() => handleSort('totalLeads')}
                        >
                          Total Leads
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={sortBy === 'qualifiedLeads'}
                          direction={sortBy === 'qualifiedLeads' ? sortOrder : 'asc'}
                          onClick={() => handleSort('qualifiedLeads')}
                        >
                          Qualified
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={sortBy === 'convertedLeads'}
                          direction={sortBy === 'convertedLeads' ? sortOrder : 'asc'}
                          onClick={() => handleSort('convertedLeads')}
                        >
                          Converted
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={sortBy === 'conversionRate'}
                          direction={sortBy === 'conversionRate' ? sortOrder : 'asc'}
                          onClick={() => handleSort('conversionRate')}
                        >
                          Conv. Rate
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={sortBy === 'averageScore'}
                          direction={sortBy === 'averageScore' ? sortOrder : 'asc'}
                          onClick={() => handleSort('averageScore')}
                        >
                          Avg Score
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={sortBy === 'costPerLead'}
                          direction={sortBy === 'costPerLead' ? sortOrder : 'asc'}
                          onClick={() => handleSort('costPerLead')}
                        >
                          Cost/Lead
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={sortBy === 'roi'}
                          direction={sortBy === 'roi' ? sortOrder : 'asc'}
                          onClick={() => handleSort('roi')}
                        >
                          ROI
                        </TableSortLabel>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sortedSourceAnalytics.map((source) => (
                      <TableRow key={source.source}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ width: 32, height: 32, mr: 2 }}>
                              {sourceIcons[source.source]}
                            </Avatar>
                            <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                              {source.source.replace('_', ' ')}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">{source.totalLeads.toLocaleString()}</TableCell>
                        <TableCell align="right">{source.qualifiedLeads.toLocaleString()}</TableCell>
                        <TableCell align="right">{source.convertedLeads.toLocaleString()}</TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                            <Typography variant="body2">{source.conversionRate.toFixed(1)}%</Typography>
                            <LinearProgress 
                              variant="determinate" 
                              value={source.conversionRate * 5} 
                              sx={{ width: 40, ml: 1 }}
                            />
                          </Box>
                        </TableCell>
                        <TableCell align="right">{source.averageScore}</TableCell>
                        <TableCell align="right">
                          {source.costPerLead > 0 ? `$${source.costPerLead.toFixed(2)}` : 'Free'}
                        </TableCell>
                        <TableCell align="right">
                          <Chip 
                            label={`${source.roi}%`}
                            color={source.roi > 200 ? 'success' : source.roi > 100 ? 'warning' : 'default'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </TabPanel>
        
        {/* Conversion Funnel Tab */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Conversion Funnel
                  </Typography>
                  
                  <Stack spacing={3}>
                    {analyticsData.conversionFunnel.map((stage, index) => (
                      <Box key={stage.stage}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="h6">{stage.stage}</Typography>
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="h6">
                              {stage.count.toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {stage.percentage.toFixed(1)}% of total
                            </Typography>
                          </Box>
                        </Box>
                        <LinearProgress 
                          variant="determinate" 
                          value={stage.percentage} 
                          sx={{ height: 12, borderRadius: 6 }}
                        />
                        {index < analyticsData.conversionFunnel.length - 1 && (
                          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                            <Chip 
                              label={`${analyticsData.conversionFunnel[index + 1].conversionRate?.toFixed(1)}% conversion`}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        )}
                      </Box>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} lg={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Funnel Insights
                  </Typography>
                  
                  <List>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'success.main' }}>
                          <TrendingUpIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Strong Qualification Rate"
                        secondary="51.2% of contacted leads get qualified"
                      />
                    </ListItem>
                    
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'warning.main' }}>
                          <TrendingDownIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Low Contact Rate"
                        secondary="Only 71.4% of leads are being contacted"
                      />
                    </ListItem>
                    
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'info.main' }}>
                          <StarIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary="Good Closing Rate"
                        secondary="25.8% of negotiations close successfully"
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
        
        {/* Trends Tab */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} lg={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Weekly Trends
                  </Typography>
                  
                  <Box sx={{ height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analyticsData.trends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="period" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <RechartsTooltip />
                        <Legend />
                        <Bar yAxisId="left" dataKey="leads" fill="#8884d8" name="Leads" />
                        <Line yAxisId="right" type="monotone" dataKey="conversionRate" stroke="#ff7300" name="Conv. Rate (%)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} lg={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Cohort Analysis
                  </Typography>
                  
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Cohort</TableCell>
                          <TableCell align="center">Week 0</TableCell>
                          <TableCell align="center">Week 1</TableCell>
                          <TableCell align="center">Week 2</TableCell>
                          <TableCell align="center">Week 3</TableCell>
                          <TableCell align="center">Week 4</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {analyticsData.cohortAnalysis.map((cohort) => (
                          <TableRow key={cohort.cohort}>
                            <TableCell>{cohort.cohort}</TableCell>
                            <TableCell align="center">{cohort.week0}%</TableCell>
                            <TableCell align="center">{cohort.week1}%</TableCell>
                            <TableCell align="center">{cohort.week2}%</TableCell>
                            <TableCell align="center">{cohort.week3}%</TableCell>
                            <TableCell align="center">{cohort.week4}%</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
        
        {/* Attribution Tab */}
        <TabPanel value={activeTab} index={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Attribution Analysis
              </Typography>
              
              <Box sx={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.attributionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="touchpoint" />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Bar dataKey="website" stackId="a" fill="#8884d8" name="Website" />
                    <Bar dataKey="social_media" stackId="a" fill="#82ca9d" name="Social Media" />
                    <Bar dataKey="email_campaign" stackId="a" fill="#ffc658" name="Email Campaign" />
                    <Bar dataKey="paid_ads" stackId="a" fill="#ff7c7c" name="Paid Ads" />
                    <Bar dataKey="referral" stackId="a" fill="#8dd1e1" name="Referral" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default LeadAnalytics;