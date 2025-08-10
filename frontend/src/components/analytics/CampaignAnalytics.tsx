import React, { useState, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Chip,
  Stack,
  Divider,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Visibility as ViewsIcon,
  TouchApp as MouseIcon,
  AttachMoney as MoneyIcon,
  ShoppingCart as ConversionsIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  DateRange as DateRangeIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { useQuery } from '@tanstack/react-query';

import { PerformanceChart } from './PerformanceChart';
import { MetricsComparison } from './MetricsComparison';
import { PlatformBreakdown } from './PlatformBreakdown';
import { ConversionFunnel } from './ConversionFunnel';
import { apiClient } from '../../lib/api-client';
import { Campaign } from '../../types/campaign';

interface CampaignAnalyticsProps {
  campaign?: Campaign;
  campaigns?: Campaign[];
  showCampaignSelector?: boolean;
}

interface AnalyticsFilters {
  dateRange: {
    from: Date;
    to: Date;
  };
  granularity: 'hour' | 'day' | 'week' | 'month';
  metrics: string[];
  platforms?: string[];
  compareWith?: {
    type: 'previous_period' | 'campaign' | 'industry';
    value?: string;
  };
}

const defaultDateRange = {
  from: startOfDay(subDays(new Date(), 30)),
  to: endOfDay(new Date()),
};

const availableMetrics = [
  { key: 'impressions', label: 'Impressions', icon: ViewsIcon },
  { key: 'clicks', label: 'Clicks', icon: MouseIcon },
  { key: 'spend', label: 'Spend', icon: MoneyIcon },
  { key: 'conversions', label: 'Conversions', icon: ConversionsIcon },
];

const granularityOptions = [
  { value: 'hour', label: 'Hourly' },
  { value: 'day', label: 'Daily' },
  { value: 'week', label: 'Weekly' },
  { value: 'month', label: 'Monthly' },
];

export const CampaignAnalytics: React.FC<CampaignAnalyticsProps> = ({
  campaign,
  campaigns = [],
  showCampaignSelector = false,
}) => {
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | undefined>(campaign);
  const [filters, setFilters] = useState<AnalyticsFilters>({
    dateRange: defaultDateRange,
    granularity: 'day',
    metrics: ['impressions', 'clicks', 'spend', 'conversions'],
  });

  // Fetch analytics data
  const {
    data: analyticsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['campaign-analytics', selectedCampaign?.id, filters],
    queryFn: () => {
      if (!selectedCampaign) return null;
      return apiClient.analytics.getCampaignAnalytics(selectedCampaign.id, {
        from: filters.dateRange.from,
        to: filters.dateRange.to,
        granularity: filters.granularity,
        metrics: filters.metrics,
      });
    },
    enabled: !!selectedCampaign,
    staleTime: 60000, // 1 minute
  });

  // Calculate summary metrics
  const summaryMetrics = useMemo(() => {
    if (!analyticsData?.metrics) return null;

    const metrics = analyticsData.metrics;
    const previousMetrics = analyticsData.previousPeriodMetrics || {};

    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    return {
      impressions: {
        value: metrics.impressions || 0,
        change: calculateChange(metrics.impressions || 0, previousMetrics.impressions || 0),
      },
      clicks: {
        value: metrics.clicks || 0,
        change: calculateChange(metrics.clicks || 0, previousMetrics.clicks || 0),
      },
      spend: {
        value: metrics.spend || 0,
        change: calculateChange(metrics.spend || 0, previousMetrics.spend || 0),
      },
      conversions: {
        value: metrics.conversions || 0,
        change: calculateChange(metrics.conversions || 0, previousMetrics.conversions || 0),
      },
      ctr: {
        value: metrics.impressions > 0 ? (metrics.clicks / metrics.impressions) * 100 : 0,
        change: calculateChange(
          metrics.impressions > 0 ? (metrics.clicks / metrics.impressions) * 100 : 0,
          previousMetrics.impressions > 0 ? (previousMetrics.clicks / previousMetrics.impressions) * 100 : 0
        ),
      },
      cpc: {
        value: metrics.clicks > 0 ? metrics.spend / metrics.clicks : 0,
        change: calculateChange(
          metrics.clicks > 0 ? metrics.spend / metrics.clicks : 0,
          previousMetrics.clicks > 0 ? previousMetrics.spend / previousMetrics.clicks : 0
        ),
      },
      cpm: {
        value: metrics.impressions > 0 ? (metrics.spend / metrics.impressions) * 1000 : 0,
        change: calculateChange(
          metrics.impressions > 0 ? (metrics.spend / metrics.impressions) * 1000 : 0,
          previousMetrics.impressions > 0 ? (previousMetrics.spend / previousMetrics.impressions) * 1000 : 0
        ),
      },
      conversionRate: {
        value: metrics.clicks > 0 ? (metrics.conversions / metrics.clicks) * 100 : 0,
        change: calculateChange(
          metrics.clicks > 0 ? (metrics.conversions / metrics.clicks) * 100 : 0,
          previousMetrics.clicks > 0 ? (previousMetrics.conversions / previousMetrics.clicks) * 100 : 0
        ),
      },
    };
  }, [analyticsData]);

  const handleFiltersChange = (updates: Partial<AnalyticsFilters>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  };

  const handleExportData = () => {
    if (!analyticsData) return;
    
    // Create CSV data
    const csvData = analyticsData.timeSeries?.map((point: any) => ({
      date: format(new Date(point.date), 'yyyy-MM-dd'),
      impressions: point.impressions || 0,
      clicks: point.clicks || 0,
      spend: point.spend || 0,
      conversions: point.conversions || 0,
    })) || [];
    
    // Convert to CSV string
    const headers = Object.keys(csvData[0] || {});
    const csvString = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => row[header]).join(','))
    ].join('\n');
    
    // Download file
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campaign-analytics-${selectedCampaign?.name || 'data'}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatMetricValue = (key: string, value: number) => {
    switch (key) {
      case 'spend':
      case 'cpc':
        return `$${value.toFixed(2)}`;
      case 'ctr':
      case 'conversionRate':
        return `${value.toFixed(2)}%`;
      case 'cpm':
        return `$${value.toFixed(2)}`;
      default:
        return value.toLocaleString();
    }
  };

  const MetricCard: React.FC<{
    title: string;
    value: number;
    change: number;
    format: (value: number) => string;
    icon: React.ElementType;
  }> = ({ title, value, change, format, icon: Icon }) => {
    const isPositive = change > 0;
    const isNegative = change < 0;
    
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {title}
              </Typography>
              <Typography variant="h4" component="div">
                {format(value)}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                {isPositive && <TrendingUpIcon color="success" sx={{ mr: 0.5, fontSize: '1rem' }} />}
                {isNegative && <TrendingDownIcon color="error" sx={{ mr: 0.5, fontSize: '1rem' }} />}
                <Typography
                  variant="body2"
                  color={isPositive ? 'success.main' : isNegative ? 'error.main' : 'text.secondary'}
                >
                  {change > 0 ? '+' : ''}{change.toFixed(1)}%
                </Typography>
              </Box>
            </Box>
            <Icon sx={{ fontSize: 40, color: 'primary.main', opacity: 0.7 }} />
          </Box>
        </CardContent>
      </Card>
    );
  };

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Failed to load analytics data: {error.message}
      </Alert>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" component="h2">
            Campaign Analytics
            {selectedCampaign && (
              <Chip 
                label={selectedCampaign.name} 
                sx={{ ml: 2 }} 
                color="primary" 
                variant="outlined"
              />
            )}
          </Typography>
          
          <Stack direction="row" spacing={1}>
            <Tooltip title="Refresh data">
              <IconButton onClick={() => refetch()} disabled={isLoading}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Export data">
              <IconButton onClick={handleExportData} disabled={!analyticsData}>
                <DownloadIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>

        {/* Filters */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            {showCampaignSelector && (
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Campaign</InputLabel>
                  <Select
                    value={selectedCampaign?.id || ''}
                    onChange={(e) => {
                      const campaign = campaigns.find(c => c.id === e.target.value);
                      setSelectedCampaign(campaign);
                    }}
                  >
                    {campaigns.map((campaign) => (
                      <MenuItem key={campaign.id} value={campaign.id}>
                        {campaign.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
            
            <Grid item xs={12} sm={6} md={2}>
              <DatePicker
                label="From"
                value={filters.dateRange.from}
                onChange={(date) => date && handleFiltersChange({
                  dateRange: { ...filters.dateRange, from: startOfDay(date) }
                })}
                slotProps={{ textField: { size: 'small', fullWidth: true } }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <DatePicker
                label="To"
                value={filters.dateRange.to}
                onChange={(date) => date && handleFiltersChange({
                  dateRange: { ...filters.dateRange, to: endOfDay(date) }
                })}
                slotProps={{ textField: { size: 'small', fullWidth: true } }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Granularity</InputLabel>
                <Select
                  value={filters.granularity}
                  onChange={(e) => handleFiltersChange({ granularity: e.target.value as any })}
                >
                  {granularityOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Button
                variant="outlined"
                startIcon={<DateRangeIcon />}
                onClick={() => handleFiltersChange({ dateRange: defaultDateRange })}
                size="small"
              >
                Last 30 Days
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : !selectedCampaign ? (
          <Alert severity="info">
            Please select a campaign to view analytics.
          </Alert>
        ) : (
          <>
            {/* Summary Metrics */}
            {summaryMetrics && (
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <MetricCard
                    title="Impressions"
                    value={summaryMetrics.impressions.value}
                    change={summaryMetrics.impressions.change}
                    format={(value) => value.toLocaleString()}
                    icon={ViewsIcon}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <MetricCard
                    title="Clicks"
                    value={summaryMetrics.clicks.value}
                    change={summaryMetrics.clicks.change}
                    format={(value) => value.toLocaleString()}
                    icon={MouseIcon}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <MetricCard
                    title="Spend"
                    value={summaryMetrics.spend.value}
                    change={summaryMetrics.spend.change}
                    format={(value) => `$${value.toFixed(2)}`}
                    icon={MoneyIcon}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <MetricCard
                    title="Conversions"
                    value={summaryMetrics.conversions.value}
                    change={summaryMetrics.conversions.change}
                    format={(value) => value.toLocaleString()}
                    icon={ConversionsIcon}
                  />
                </Grid>
                
                {/* Secondary Metrics */}
                <Grid item xs={12} sm={6} md={3}>
                  <MetricCard
                    title="CTR"
                    value={summaryMetrics.ctr.value}
                    change={summaryMetrics.ctr.change}
                    format={(value) => `${value.toFixed(2)}%`}
                    icon={MouseIcon}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <MetricCard
                    title="CPC"
                    value={summaryMetrics.cpc.value}
                    change={summaryMetrics.cpc.change}
                    format={(value) => `$${value.toFixed(2)}`}
                    icon={MoneyIcon}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <MetricCard
                    title="CPM"
                    value={summaryMetrics.cpm.value}
                    change={summaryMetrics.cpm.change}
                    format={(value) => `$${value.toFixed(2)}`}
                    icon={MoneyIcon}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <MetricCard
                    title="Conversion Rate"
                    value={summaryMetrics.conversionRate.value}
                    change={summaryMetrics.conversionRate.change}
                    format={(value) => `${value.toFixed(2)}%`}
                    icon={ConversionsIcon}
                  />
                </Grid>
              </Grid>
            )}

            {/* Charts */}
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <PerformanceChart
                  data={analyticsData?.timeSeries || []}
                  metrics={filters.metrics}
                  granularity={filters.granularity}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <PlatformBreakdown
                  data={analyticsData?.platformBreakdown || []}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <ConversionFunnel
                  data={analyticsData?.conversionFunnel || []}
                />
              </Grid>
              
              <Grid item xs={12}>
                <MetricsComparison
                  current={analyticsData?.metrics || {}}
                  previous={analyticsData?.previousPeriodMetrics || {}}
                  dateRange={filters.dateRange}
                />
              </Grid>
            </Grid>
          </>
        )}
      </Box>
    </LocalizationProvider>
  );
};

export default CampaignAnalytics;