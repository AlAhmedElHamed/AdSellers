import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Button,
  IconButton,
  Chip,
  Autocomplete,
  TextField,
  Tab,
  Tabs,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  Menu,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Timeline,
  Assessment,
  Insights,
  Analytics as AnalyticsIcon,
  FilterList,
  Download,
  Refresh,
  AttachMoney,
  Visibility,
  Mouse,
  ShoppingCart,
  Speed,
  FileDownload,
  MoreVert,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface AnalyticsData {
  overview: {
    totalSpend: number;
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
    averageCTR: number;
    averageCPC: number;
    averageCPM: number;
    averageROAS: number;
    trends: {
      spend: number;
      impressions: number;
      clicks: number;
      conversions: number;
      ctr: number;
      cpc: number;
    };
  };
  timeSeriesData: TimeSeriesPoint[];
  platformData: PlatformData[];
  campaignData: CampaignPerformance[];
  audienceData: AudienceData[];
  keywordData: KeywordData[];
  creativeData: CreativeData[];
}

interface TimeSeriesPoint {
  date: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  roas: number;
}

interface PlatformData {
  platform: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  roas: number;
  color: string;
}

interface CampaignPerformance {
  id: string;
  name: string;
  client: string;
  platform: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  roas: number;
  performance: 'excellent' | 'good' | 'average' | 'poor';
}

interface AudienceData {
  segment: string;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  conversionRate: number;
}

interface KeywordData {
  keyword: string;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  quality_score: number;
}

interface CreativeData {
  id: string;
  name: string;
  type: 'image' | 'video' | 'text';
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  performance: 'excellent' | 'good' | 'average' | 'poor';
}

interface Agency {
  id: string;
  name: string;
  email: string;
  status: string;
}

interface AnalyticsFilters {
  dateRange: string;
  startDate: Date | null;
  endDate: Date | null;
  platform: string;
  campaign: string;
  metric: string;
  agency: Agency | null;
}

const Analytics: React.FC = () => {
  const { user } = useAuthStore();
  const [currentTab, setCurrentTab] = useState(0);
  const [filters, setFilters] = useState<AnalyticsFilters>({
    dateRange: 'last_30_days',
    startDate: null,
    endDate: null,
    platform: '',
    campaign: '',
    metric: 'spend',
    agency: null,
  });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const isMediaBuyer = user?.role === 'media_buyer';

  // Helper function to get the correct endpoint based on user role
  const getAnalyticsEndpoint = () => {
    console.log('User role:', user?.role, 'isMediaBuyer:', isMediaBuyer);
    
    if (user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'tech_support') {
      if (filters.agency) {
        return `/agency/analytics?agencyId=${filters.agency}`;
      }
      return '/admin/analytics';
    }
    
    if (isMediaBuyer) {
      return '/mediabuyer/performance';
    }
    
    return '/agency/analytics';
  };

  // Helper function to get the correct overview data based on user role
  const getOverviewData = () => {
    if (isMediaBuyer && analytics?.overall) {
      return {
        totalSpend: analytics.overall.totalSpend || 0,
        totalImpressions: analytics.overall.totalImpressions || 0,
        totalClicks: analytics.overall.totalClicks || 0,
        totalConversions: analytics.overall.totalLeads || 0,
        averageCPM: analytics.overall.avgCpm || 0,
        averageROAS: analytics.overall.avgRoas || 0,
        averageCTR: analytics.overall.avgCtr || 0,
        averageCPC: analytics.overall.avgCpc || 0,
        trends: {
          spend: 0,
          impressions: 0,
          clicks: 0,
          conversions: 0,
          ctr: 0,
          cpc: 0
        }
      };
    }
    return analytics?.overview || {};
  };

  // Fetch agencies for autocomplete
  const { data: agencies = [] } = useQuery<Agency[]>({
    queryKey: ['agencies'],
    queryFn: async (): Promise<Agency[]> => {
      const response = await apiClient.get('/admin/agencies');
      return response.data.data.agencies || [];
    },
    enabled: user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'tech_support',
  });

  // Fetch analytics data
  const { data: analytics, isLoading, refetch } = useQuery({
    queryKey: ['analytics', filters, user?.role],
    queryFn: async (): Promise<AnalyticsData> => {
      const endpoint = getAnalyticsEndpoint();
      
      // Debug logging
      console.log('🔍 Analytics Debug:', {
        userRole: user?.role,
        selectedAgency: filters.agency?.name || 'System-wide',
        selectedEndpoint: endpoint,
        isAdmin: user?.role === 'admin',
        isSuperAdmin: user?.role === 'super_admin',
        isTechSupport: user?.role === 'tech_support',
        isMediaBuyer: user?.role === 'media_buyer'
      });
      
      const response = await apiClient.get(endpoint, {
        params: {
          dateRange: filters.dateRange,
          startDate: filters.startDate,
          endDate: filters.endDate,
          platform: filters.platform,
          campaign: filters.campaign,
          metric: filters.metric,
          agencyId: filters.agency?.id, // Pass agency ID for filtering
        },
      });
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleFilterChange = (field: keyof AnalyticsFilters, value: any) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleAgencyChange = (_event: any, newValue: Agency | null) => {
    setFilters(prev => ({ ...prev, agency: newValue }));
  };

  const getPerformanceChip = (performance: string) => {
    const config = {
      excellent: { color: 'success' as const, label: 'Excellent' },
      good: { color: 'info' as const, label: 'Good' },
      average: { color: 'warning' as const, label: 'Average' },
      poor: { color: 'error' as const, label: 'Poor' },
    };
    const { color, label } = config[performance as keyof typeof config] || config.average;
    return <Chip size="small" color={color} label={label} />;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  if (isLoading) {
    return <LoadingSpinner variant="circular" size="large" message="Loading analytics..." />;
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {filters.agency ? `${filters.agency.name} - Analytics` : 'Analytics Dashboard'}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {filters.agency 
                ? `Performance insights for ${filters.agency.name}`
                : 'Comprehensive performance insights across all your campaigns.'}
            </Typography>
            {filters.agency && (
              <Chip 
                size="small" 
                label="Agency View" 
                color="primary" 
                sx={{ mt: 1 }}
                onDelete={() => handleAgencyChange(null, null)}
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={() => refetch()}
            >
              Refresh
            </Button>
            <Button
              variant="outlined"
              startIcon={<FileDownload />}
            >
              Export
            </Button>
            <IconButton onClick={handleMenuClick}>
              <MoreVert />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleMenuClose}>
                <Timeline sx={{ mr: 1 }} /> Custom Report
              </MenuItem>
              <MenuItem onClick={handleMenuClose}>
                <Assessment sx={{ mr: 1 }} /> Scheduled Reports
              </MenuItem>
              <MenuItem onClick={handleMenuClose}>
                <FilterList sx={{ mr: 1 }} /> Save Filter
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {/* Filters */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              {/* Agency Search - First field, only show for admin roles */}
              {(user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'tech_support') && (
                <Grid size={{ xs: 12, sm: 12, md: 6, lg: 4 }}>
                  <Autocomplete
                    size="small"
                    options={agencies}
                    getOptionLabel={(option) => option.name}
                    value={filters.agency}
                    onChange={handleAgencyChange}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Search Agency"
                        placeholder="Select agency to view their analytics"
                        variant="outlined"
                      />
                    )}
                    renderOption={(props, option) => (
                      <Box component="li" {...props}>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {option.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {option.email}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                    clearText="Clear selection (show system-wide)"
                    noOptionsText="No agencies found"
                  />
                </Grid>
              )}
              
              {/* Date Range */}
              <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Date Range</InputLabel>
                  <Select
                    value={filters.dateRange}
                    label="Date Range"
                    onChange={(e: SelectChangeEvent) => handleFilterChange('dateRange', e.target.value)}
                  >
                    <MenuItem value="today">Today</MenuItem>
                    <MenuItem value="yesterday">Yesterday</MenuItem>
                    <MenuItem value="last_7_days">Last 7 Days</MenuItem>
                    <MenuItem value="last_30_days">Last 30 Days</MenuItem>
                    <MenuItem value="last_90_days">Last 90 Days</MenuItem>
                    <MenuItem value="custom">Custom Range</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              {/* Custom Date Range Fields */}
              {filters.dateRange === 'custom' && (
                <>
                  <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }}>
                    <DatePicker
                      label="Start Date"
                      value={filters.startDate}
                      onChange={(date) => handleFilterChange('startDate', date)}
                      slotProps={{ textField: { size: 'small', fullWidth: true } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }}>
                    <DatePicker
                      label="End Date"
                      value={filters.endDate}
                      onChange={(date) => handleFilterChange('endDate', date)}
                      slotProps={{ textField: { size: 'small', fullWidth: true } }}
                    />
                  </Grid>
                </>
              )}
              
              {/* Platform */}
              <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Platform</InputLabel>
                  <Select
                    value={filters.platform}
                    label="Platform"
                    onChange={(e: SelectChangeEvent) => handleFilterChange('platform', e.target.value)}
                  >
                    <MenuItem value="">All Platforms</MenuItem>
                    <MenuItem value="google">Google</MenuItem>
                    <MenuItem value="facebook">Facebook</MenuItem>
                    <MenuItem value="instagram">Instagram</MenuItem>
                    <MenuItem value="linkedin">LinkedIn</MenuItem>
                    <MenuItem value="twitter">Twitter</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              {/* Primary Metric */}
              <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Primary Metric</InputLabel>
                  <Select
                    value={filters.metric}
                    label="Primary Metric"
                    onChange={(e: SelectChangeEvent) => handleFilterChange('metric', e.target.value)}
                  >
                    <MenuItem value="spend">Spend</MenuItem>
                    <MenuItem value="impressions">Impressions</MenuItem>
                    <MenuItem value="clicks">Clicks</MenuItem>
                    <MenuItem value="conversions">Conversions</MenuItem>
                    <MenuItem value="ctr">CTR</MenuItem>
                    <MenuItem value="cpc">CPC</MenuItem>
                    <MenuItem value="roas">ROAS</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid gridColumn={{ xs: 'span 12', sm: 'span 6', md: 'span 3' }}>
            <StatsCard
              title="Total Spend"
              value={formatCurrency(getOverviewData().totalSpend || 0)}
              icon={<AttachMoney />}
              trend={{
                value: getOverviewData().trends?.spend || 0,
                label: 'vs previous period',
              }}
              color="primary"
            />
          </Grid>
          <Grid gridColumn={{ xs: 'span 12', sm: 'span 6', md: 'span 3' }}>
            <StatsCard
              title="Impressions"
              value={formatNumber(getOverviewData().totalImpressions || 0)}
              icon={<Visibility />}
              trend={{
                value: getOverviewData().trends?.impressions || 0,
                label: 'vs previous period',
              }}
              color="info"
            />
          </Grid>
          <Grid gridColumn={{ xs: 'span 12', sm: 'span 6', md: 'span 3' }}>
            <StatsCard
              title="Clicks"
              value={formatNumber(getOverviewData().totalClicks || 0)}
              icon={<Mouse />}
              trend={{
                value: getOverviewData().trends?.clicks || 0,
                label: 'vs previous period',
              }}
              color="secondary"
            />
          </Grid>
          <Grid gridColumn={{ xs: 'span 12', sm: 'span 6', md: 'span 3' }}>
            <StatsCard
              title="Conversions"
              value={formatNumber(getOverviewData().totalConversions || 0)}
              icon={<ShoppingCart />}
              trend={{
                value: getOverviewData().trends?.conversions || 0,
                label: 'vs previous period',
              }}
              color="success"
              variant="gradient"
            />
          </Grid>
        </Grid>

        {/* Performance Metrics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid gridColumn={{ xs: 'span 12', sm: 'span 6', md: 'span 3' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Speed color="primary" />
                  <Typography variant="h6">Average CTR</Typography>
                </Box>
                <Typography variant="h4" color="primary">
                  {formatPercentage(getOverviewData().averageCTR || 0)}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  {(getOverviewData().trends?.ctr || 0) >= 0 ? (
                    <TrendingUp color="success" fontSize="small" />
                  ) : (
                    <TrendingDown color="error" fontSize="small" />
                  )}
                  <Typography
                    variant="body2"
                    color={(getOverviewData().trends?.ctr || 0) >= 0 ? 'success.main' : 'error.main'}
                    sx={{ ml: 0.5 }}
                  >
                    {Math.abs(getOverviewData().trends?.ctr || 0)}% vs previous period
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid gridColumn={{ xs: 'span 12', sm: 'span 6', md: 'span 3' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <AttachMoney color="warning" />
                  <Typography variant="h6">Average CPC</Typography>
                </Box>
                <Typography variant="h4" color="warning.main">
                  {formatCurrency(getOverviewData().averageCPC || 0)}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  {(getOverviewData().trends?.cpc || 0) <= 0 ? (
                    <TrendingDown color="success" fontSize="small" />
                  ) : (
                    <TrendingUp color="error" fontSize="small" />
                  )}
                  <Typography
                    variant="body2"
                    color={(getOverviewData().trends?.cpc || 0) <= 0 ? 'success.main' : 'error.main'}
                    sx={{ ml: 0.5 }}
                  >
                    {Math.abs(getOverviewData().trends?.cpc || 0)}% vs previous period
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid gridColumn={{ xs: 'span 12', sm: 'span 6', md: 'span 3' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Visibility color="info" />
                  <Typography variant="h6">Average CPM</Typography>
                </Box>
                <Typography variant="h4" color="info.main">
                  {formatCurrency(getOverviewData().averageCPM || 0)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Cost per 1,000 impressions
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid gridColumn={{ xs: 'span 12', sm: 'span 6', md: 'span 3' }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <TrendingUp color="success" />
                  <Typography variant="h6">Average ROAS</Typography>
                </Box>
                <Typography variant="h4" color="success.main">
                  {(getOverviewData().averageROAS || 0).toFixed(2)}x
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Return on Ad Spend
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts and Detailed Analytics */}
        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={currentTab} onChange={handleTabChange}>
              <Tab label="Performance Trends" />
              <Tab label="Platform Analysis" />
              <Tab label="Campaign Performance" />
              <Tab label="Audience Insights" />
              <Tab label="Keyword Analysis" />
              <Tab label="Creative Performance" />
            </Tabs>
          </Box>

          <CardContent>
            {currentTab === 0 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Performance Trends Over Time
                </Typography>
                <Box sx={{ height: 400, mt: 2 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics?.timeSeriesData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value, name) => {
                        if (name === 'spend' || name === 'cpc') return [formatCurrency(Number(value)), name];
                        if (name === 'ctr') return [formatPercentage(Number(value)), name];
                        return [formatNumber(Number(value)), name];
                      }} />
                      <Legend />
                      <Line type="monotone" dataKey={filters.metric} stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </Box>
            )}

            {currentTab === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Platform Performance Comparison
                </Typography>
                <Grid container spacing={3}>
                  <Grid gridColumn={{ xs: 'span 12', md: 'span 6' }}>
                    <Box sx={{ height: 300 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                          <Pie
                            data={analytics?.platformData || []}
                            dataKey="spend"
                            nameKey="platform"
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            label
                          >
                            {analytics?.platformData?.map((_entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                          <Legend />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    </Box>
                  </Grid>
                  <Grid gridColumn={{ xs: 'span 12', md: 'span 6' }}>
                    <TableContainer component={Paper} variant="outlined">
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Platform</TableCell>
                            <TableCell align="right">Spend</TableCell>
                            <TableCell align="right">CTR</TableCell>
                            <TableCell align="right">CPC</TableCell>
                            <TableCell align="right">ROAS</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {analytics?.platformData?.map((platform) => (
                            <TableRow key={platform.platform}>
                              <TableCell>{platform.platform}</TableCell>
                              <TableCell align="right">{formatCurrency(platform.spend)}</TableCell>
                              <TableCell align="right">{formatPercentage(platform.ctr)}</TableCell>
                              <TableCell align="right">{formatCurrency(platform.cpc)}</TableCell>
                              <TableCell align="right">{platform.roas.toFixed(2)}x</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Grid>
                </Grid>
              </Box>
            )}

            {currentTab === 2 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Top Performing Campaigns
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Campaign</TableCell>
                        <TableCell>Platform</TableCell>
                        <TableCell align="right">Spend</TableCell>
                        <TableCell align="right">Impressions</TableCell>
                        <TableCell align="right">Clicks</TableCell>
                        <TableCell align="right">Conversions</TableCell>
                        <TableCell align="right">CTR</TableCell>
                        <TableCell align="right">CPC</TableCell>
                        <TableCell align="right">ROAS</TableCell>
                        <TableCell>Performance</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {analytics?.campaignData?.map((campaign) => (
                        <TableRow key={campaign.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {campaign.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {campaign.client}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>{campaign.platform}</TableCell>
                          <TableCell align="right">{formatCurrency(campaign.spend)}</TableCell>
                          <TableCell align="right">{formatNumber(campaign.impressions)}</TableCell>
                          <TableCell align="right">{formatNumber(campaign.clicks)}</TableCell>
                          <TableCell align="right">{campaign.conversions}</TableCell>
                          <TableCell align="right">{formatPercentage(campaign.ctr)}</TableCell>
                          <TableCell align="right">{formatCurrency(campaign.cpc)}</TableCell>
                          <TableCell align="right">{campaign.roas.toFixed(2)}x</TableCell>
                          <TableCell>{getPerformanceChip(campaign.performance)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {currentTab === 3 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Audience Performance Insights
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Audience Segment</TableCell>
                        <TableCell align="right">Impressions</TableCell>
                        <TableCell align="right">Clicks</TableCell>
                        <TableCell align="right">Conversions</TableCell>
                        <TableCell align="right">CTR</TableCell>
                        <TableCell align="right">Conversion Rate</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {analytics?.audienceData?.map((audience, index) => (
                        <TableRow key={index}>
                          <TableCell>{audience.segment}</TableCell>
                          <TableCell align="right">{formatNumber(audience.impressions)}</TableCell>
                          <TableCell align="right">{formatNumber(audience.clicks)}</TableCell>
                          <TableCell align="right">{audience.conversions}</TableCell>
                          <TableCell align="right">{formatPercentage(audience.ctr)}</TableCell>
                          <TableCell align="right">{formatPercentage(audience.conversionRate)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {currentTab === 4 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Keyword Performance Analysis
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Keyword</TableCell>
                        <TableCell align="right">Impressions</TableCell>
                        <TableCell align="right">Clicks</TableCell>
                        <TableCell align="right">Conversions</TableCell>
                        <TableCell align="right">CTR</TableCell>
                        <TableCell align="right">CPC</TableCell>
                        <TableCell align="right">Quality Score</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {analytics?.keywordData?.map((keyword, index) => (
                        <TableRow key={index}>
                          <TableCell>{keyword.keyword}</TableCell>
                          <TableCell align="right">{formatNumber(keyword.impressions)}</TableCell>
                          <TableCell align="right">{formatNumber(keyword.clicks)}</TableCell>
                          <TableCell align="right">{keyword.conversions}</TableCell>
                          <TableCell align="right">{formatPercentage(keyword.ctr)}</TableCell>
                          <TableCell align="right">{formatCurrency(keyword.cpc)}</TableCell>
                          <TableCell align="right">{keyword.quality_score}/10</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {currentTab === 5 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Creative Performance Analysis
                </Typography>
                <Grid container spacing={2}>
                  {analytics?.creativeData?.map((creative) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={creative.id}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                            <Typography variant="subtitle1" fontWeight="medium">
                              {creative.name}
                            </Typography>
                            {getPerformanceChip(creative.performance)}
                          </Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Type: {creative.type}
                          </Typography>
                          <Divider sx={{ my: 1 }} />
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              Impressions:
                            </Typography>
                            <Typography variant="body2">
                              {formatNumber(creative.impressions)}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              Clicks:
                            </Typography>
                            <Typography variant="body2">
                              {formatNumber(creative.clicks)}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              CTR:
                            </Typography>
                            <Typography variant="body2">
                              {formatPercentage(creative.ctr)}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" color="text.secondary">
                              Conversions:
                            </Typography>
                            <Typography variant="body2">
                              {creative.conversions}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </LocalizationProvider>
  );
};

export default Analytics;