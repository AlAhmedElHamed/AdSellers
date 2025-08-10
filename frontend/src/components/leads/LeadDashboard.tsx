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
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  LinearProgress,
  Divider,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Star as StarIcon,
  Assignment as TaskIcon,
  Event as EventIcon,
  Add as AddIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  MoreVert as MoreIcon,
} from '@mui/icons-material';
import { format, formatDistanceToNow, isToday, isTomorrow } from 'date-fns';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  PieChart,
  Pie,
  Cell,
  FunnelChart,
  Funnel,
  LabelList,
} from 'recharts';
import {
  Lead,
  LeadDashboardData,
  LeadMetrics,
  LeadConversionFunnel,
  LeadSourceAnalytics,
  LeadPerformanceData,
  LeadStatus,
  LeadGrade,
  LeadSource,
} from '../../types/lead';

interface LeadDashboardProps {
  data?: LeadDashboardData;
  loading?: boolean;
  onRefresh?: () => void;
  onCreateLead?: () => void;
  onViewLead?: (lead: Lead) => void;
  onImportLeads?: () => void;
  onExportLeads?: () => void;
}

const statusColors: Record<LeadStatus, string> = {
  new: '#2196F3',
  contacted: '#FF9800',
  qualified: '#4CAF50',
  proposal: '#9C27B0',
  negotiation: '#FF5722',
  closed_won: '#4CAF50',
  closed_lost: '#F44336',
  nurturing: '#607D8B',
  unqualified: '#9E9E9E',
};

const gradeColors: Record<LeadGrade, string> = {
  hot: '#F44336',
  warm: '#FF9800',
  cold: '#2196F3',
  unqualified: '#9E9E9E',
};

const sourceIcons: Record<LeadSource, React.ReactNode> = {
  website: '🌐',
  social_media: '📱',
  email_campaign: '📧',
  paid_ads: '💰',
  referral: '👥',
  cold_outreach: '📞',
  event: '🎪',
  organic_search: '🔍',
  direct: '🎯',
  other: '❓',
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export const LeadDashboard: React.FC<LeadDashboardProps> = ({
  data,
  loading = false,
  onRefresh,
  onCreateLead,
  onViewLead,
  onImportLeads,
  onExportLeads,
}) => {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('conversion_rate');

  // Mock data for demonstration
  const mockData: LeadDashboardData = {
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
    conversionFunnel: [
      { stage: 'New Leads', count: 1247, percentage: 100 },
      { stage: 'Contacted', count: 890, percentage: 71.4, conversionRate: 71.4 },
      { stage: 'Qualified', count: 456, percentage: 36.6, conversionRate: 51.2 },
      { stage: 'Proposal', count: 234, percentage: 18.8, conversionRate: 51.3 },
      { stage: 'Negotiation', count: 89, percentage: 7.1, conversionRate: 38.0 },
      { stage: 'Closed Won', count: 23, percentage: 1.8, conversionRate: 25.8 },
    ],
    sourceAnalytics: [
      {
        source: 'website',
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
        source: 'paid_ads',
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
    ],
    performanceData: [
      { date: '2024-01-01', newLeads: 12, qualifiedLeads: 8, convertedLeads: 2, totalScore: 456, averageScore: 68 },
      { date: '2024-01-02', newLeads: 15, qualifiedLeads: 10, convertedLeads: 1, totalScore: 567, averageScore: 71 },
      { date: '2024-01-03', newLeads: 8, qualifiedLeads: 6, convertedLeads: 3, totalScore: 234, averageScore: 65 },
      { date: '2024-01-04', newLeads: 18, qualifiedLeads: 12, convertedLeads: 2, totalScore: 678, averageScore: 73 },
      { date: '2024-01-05', newLeads: 22, qualifiedLeads: 15, convertedLeads: 4, totalScore: 789, averageScore: 76 },
    ],
    recentLeads: [
      {
        id: '1',
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        company: 'Tech Corp',
        position: 'Marketing Director',
        status: 'new',
        grade: 'warm',
        score: 75,
        source: 'website',
        userId: 'user1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: '2',
        email: 'jane.smith@startup.io',
        firstName: 'Jane',
        lastName: 'Smith',
        company: 'Startup Inc',
        position: 'CEO',
        status: 'qualified',
        grade: 'hot',
        score: 92,
        source: 'referral',
        userId: 'user1',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    topPerformers: [
      {
        userId: 'user1',
        userName: 'Alice Johnson',
        leadsConverted: 12,
        conversionRate: 18.5,
        totalScore: 1234,
      },
      {
        userId: 'user2',
        userName: 'Bob Wilson',
        leadsConverted: 8,
        conversionRate: 15.2,
        totalScore: 987,
      },
    ],
    upcomingTasks: [
      {
        id: 'task1',
        leadId: '1',
        leadName: 'John Doe',
        type: 'call',
        description: 'Follow-up call to discuss proposal',
        dueAt: new Date(Date.now() + 3600000).toISOString(),
      },
      {
        id: 'task2',
        leadId: '2',
        leadName: 'Jane Smith',
        type: 'meeting',
        description: 'Demo presentation',
        dueAt: new Date(Date.now() + 86400000).toISOString(),
      },
    ],
  };

  const dashboardData = data || mockData;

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

  const formatTaskDue = (dueAt: string) => {
    const date = new Date(dueAt);
    if (isToday(date)) {
      return `Today at ${format(date, 'HH:mm')}`;
    } else if (isTomorrow(date)) {
      return `Tomorrow at ${format(date, 'HH:mm')}`;
    }
    return format(date, 'MMM dd, HH:mm');
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Lead Dashboard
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
            onClick={onExportLeads}
          >
            Export
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={onImportLeads}
          >
            Import
          </Button>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onCreateLead}
          >
            New Lead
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
                    {dashboardData.metrics.totalLeads.toLocaleString()}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getMetricIcon(dashboardData.metrics.totalLeads, 1100)}
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                      +{dashboardData.metrics.newLeads} this month
                    </Typography>
                  </Box>
                </Box>
                <PersonIcon color="primary" sx={{ fontSize: '2rem' }} />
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
                    Qualified Leads
                  </Typography>
                  <Typography variant="h4">
                    {dashboardData.metrics.qualifiedLeads}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getMetricIcon(dashboardData.metrics.qualifiedLeads, 140)}
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                      +11.4% vs last month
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
                    Conversion Rate
                  </Typography>
                  <Typography variant="h4">
                    {dashboardData.metrics.conversionRate}%
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    {getMetricIcon(dashboardData.metrics.conversionRate, 12.3)}
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                      +2.4% vs last month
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
                    {dashboardData.metrics.averageScore}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={dashboardData.metrics.averageScore} 
                      sx={{ width: 60, mr: 1 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Good quality
                    </Typography>
                  </Box>
                </Box>
                <BusinessIcon color="info" sx={{ fontSize: '2rem' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Performance Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Lead Performance</Typography>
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
              
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dashboardData.performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(value) => format(new Date(value), 'MMM dd')}
                    />
                    <YAxis />
                    <RechartsTooltip 
                      labelFormatter={(value) => format(new Date(value), 'MMM dd, yyyy')}
                    />
                    <Line 
                      type="monotone" 
                      dataKey={selectedMetric === 'new_leads' ? 'newLeads' : 
                               selectedMetric === 'qualified_leads' ? 'qualifiedLeads' :
                               selectedMetric === 'converted_leads' ? 'convertedLeads' : 'averageScore'}
                      stroke="#8884d8" 
                      strokeWidth={2}
                      dot={{ fill: '#8884d8' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Lead Sources */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lead Sources
              </Typography>
              
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={Object.entries(dashboardData.metrics.leadsBySource)
                        .filter(([_, count]) => count > 0)
                        .map(([source, count]) => ({ name: source, value: count }))
                      }
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {Object.entries(dashboardData.metrics.leadsBySource)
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

        {/* Conversion Funnel */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Conversion Funnel
              </Typography>
              
              <Stack spacing={2}>
                {dashboardData.conversionFunnel.map((stage, index) => (
                  <Box key={stage.stage}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">{stage.stage}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {stage.count.toLocaleString()} ({stage.percentage.toFixed(1)}%)
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={stage.percentage} 
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                    {stage.conversionRate && (
                      <Typography variant="caption" color="text.secondary">
                        {stage.conversionRate.toFixed(1)}% conversion to next stage
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Leads */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Recent Leads</Typography>
                <Button size="small" onClick={() => {/* Navigate to leads list */}}>
                  View All
                </Button>
              </Box>
              
              <List>
                {dashboardData.recentLeads.map((lead, index) => (
                  <React.Fragment key={lead.id}>
                    <ListItem 
                      button 
                      onClick={() => onViewLead?.(lead)}
                      sx={{ px: 0 }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: gradeColors[lead.grade] }}>
                          {lead.firstName?.[0] || lead.email[0].toUpperCase()}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body1">
                              {lead.firstName} {lead.lastName}
                            </Typography>
                            <Chip 
                              label={lead.status} 
                              size="small" 
                              sx={{ 
                                bgcolor: statusColors[lead.status],
                                color: 'white',
                                fontSize: '0.7rem',
                              }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {lead.company} • {sourceIcons[lead.source || 'other']} {lead.source}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Score: {lead.score} • {formatDistanceToNow(new Date(lead.createdAt))} ago
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <IconButton size="small">
                          <MoreIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < dashboardData.recentLeads.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Upcoming Tasks */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upcoming Tasks
              </Typography>
              
              <List>
                {dashboardData.upcomingTasks.map((task, index) => (
                  <React.Fragment key={task.id}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {task.type === 'call' ? <PhoneIcon /> : 
                           task.type === 'meeting' ? <EventIcon /> : 
                           <TaskIcon />}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={task.description}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {task.leadName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Due: {formatTaskDue(task.dueAt)}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < dashboardData.upcomingTasks.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Performers */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Performers
              </Typography>
              
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell align="right">Converted</TableCell>
                      <TableCell align="right">Rate</TableCell>
                      <TableCell align="right">Score</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.topPerformers.map((performer) => (
                      <TableRow key={performer.userId}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                              {performer.userName[0]}
                            </Avatar>
                            {performer.userName}
                          </Box>
                        </TableCell>
                        <TableCell align="right">{performer.leadsConverted}</TableCell>
                        <TableCell align="right">{performer.conversionRate}%</TableCell>
                        <TableCell align="right">{performer.totalScore}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default LeadDashboard;