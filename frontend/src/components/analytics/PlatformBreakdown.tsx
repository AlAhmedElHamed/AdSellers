import React, { useState, useMemo } from 'react';
import {
  Paper,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Avatar,
  Stack,
  Tooltip,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts';
import {
  TableChart as TableIcon,
  PieChart as PieIcon,
  BarChart as BarIcon,
} from '@mui/icons-material';

interface PlatformBreakdownProps {
  data: PlatformData[];
}

interface PlatformData {
  platform: string;
  impressions: number;
  clicks: number;
  spend: number;
  conversions: number;
  revenue?: number;
}

const platformColors: Record<string, string> = {
  meta: '#1877F2',
  google: '#4285F4',
  tiktok: '#000000',
  snapchat: '#FFFC00',
  linkedin: '#0A66C2',
  twitter: '#1DA1F2',
  pinterest: '#E60023',
  youtube: '#FF0000',
};

const platformIcons: Record<string, string> = {
  meta: '📘',
  google: '🔍',
  tiktok: '🎵',
  snapchat: '👻',
  linkedin: '💼',
  twitter: '🐦',
  pinterest: '📌',
  youtube: '📺',
};

const metricOptions = [
  { value: 'impressions', label: 'Impressions' },
  { value: 'clicks', label: 'Clicks' },
  { value: 'spend', label: 'Spend' },
  { value: 'conversions', label: 'Conversions' },
  { value: 'ctr', label: 'CTR' },
  { value: 'cpc', label: 'CPC' },
  { value: 'cpm', label: 'CPM' },
  { value: 'conversionRate', label: 'Conversion Rate' },
  { value: 'roas', label: 'ROAS' },
];

type ViewType = 'pie' | 'bar' | 'table';

export const PlatformBreakdown: React.FC<PlatformBreakdownProps> = ({ data }) => {
  const [selectedMetric, setSelectedMetric] = useState('spend');
  const [viewType, setViewType] = useState<ViewType>('pie');

  // Process data with calculated metrics
  const processedData = useMemo(() => {
    return data.map((platform) => {
      const ctr = platform.impressions > 0 ? (platform.clicks / platform.impressions) * 100 : 0;
      const cpc = platform.clicks > 0 ? platform.spend / platform.clicks : 0;
      const cpm = platform.impressions > 0 ? (platform.spend / platform.impressions) * 1000 : 0;
      const conversionRate = platform.clicks > 0 ? (platform.conversions / platform.clicks) * 100 : 0;
      const roas = platform.spend > 0 ? (platform.revenue || 0) / platform.spend : 0;

      return {
        ...platform,
        ctr,
        cpc,
        cpm,
        conversionRate,
        roas,
        color: platformColors[platform.platform.toLowerCase()] || '#666666',
        icon: platformIcons[platform.platform.toLowerCase()] || '📊',
      };
    });
  }, [data]);

  // Sort data by selected metric
  const sortedData = useMemo(() => {
    return [...processedData].sort((a, b) => {
      const aValue = a[selectedMetric as keyof typeof a] as number;
      const bValue = b[selectedMetric as keyof typeof b] as number;
      return bValue - aValue;
    });
  }, [processedData, selectedMetric]);

  // Calculate totals for percentage calculations
  const totals = useMemo(() => {
    return processedData.reduce(
      (acc, platform) => {
        acc.impressions += platform.impressions;
        acc.clicks += platform.clicks;
        acc.spend += platform.spend;
        acc.conversions += platform.conversions;
        acc.revenue += platform.revenue || 0;
        return acc;
      },
      { impressions: 0, clicks: 0, spend: 0, conversions: 0, revenue: 0 }
    );
  }, [processedData]);

  const formatValue = (metric: string, value: number) => {
    switch (metric) {
      case 'spend':
      case 'cpc':
      case 'cpm':
        return `$${value.toFixed(2)}`;
      case 'ctr':
      case 'conversionRate':
        return `${value.toFixed(2)}%`;
      case 'roas':
        return `${value.toFixed(2)}x`;
      default:
        return value.toLocaleString();
    }
  };

  const getPercentage = (platform: any, metric: string) => {
    const total = totals[metric as keyof typeof totals];
    if (total === 0) return 0;
    const value = platform[metric as keyof typeof platform] as number;
    return (value / total) * 100;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Paper sx={{ p: 2, maxWidth: 250 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Typography variant="body2" sx={{ mr: 1 }}>
              {data.icon}
            </Typography>
            <Typography variant="subtitle2">
              {data.platform}
            </Typography>
          </Box>
          <Typography variant="body2">
            {metricOptions.find(m => m.value === selectedMetric)?.label}: {formatValue(selectedMetric, data[selectedMetric])}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {getPercentage(data, selectedMetric).toFixed(1)}% of total
          </Typography>
        </Paper>
      );
    }
    return null;
  };

  const PieChartView = () => (
    <Box sx={{ height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={sortedData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ platform, percent }) => `${platform} (${(percent * 100).toFixed(1)}%)`}
            outerRadius={120}
            fill="#8884d8"
            dataKey={selectedMetric}
          >
            {sortedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <RechartsTooltip content={<CustomTooltip />} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );

  const BarChartView = () => (
    <Box sx={{ height: 400 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={sortedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="platform" 
            tick={{ fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => formatValue(selectedMetric, value)}
          />
          <RechartsTooltip content={<CustomTooltip />} />
          <Bar dataKey={selectedMetric} fill="#1976d2">
            {sortedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );

  const TableView = () => (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Platform</TableCell>
            <TableCell align="right">Impressions</TableCell>
            <TableCell align="right">Clicks</TableCell>
            <TableCell align="right">Spend</TableCell>
            <TableCell align="right">Conversions</TableCell>
            <TableCell align="right">CTR</TableCell>
            <TableCell align="right">CPC</TableCell>
            <TableCell align="right">CPM</TableCell>
            <TableCell align="right">Conv. Rate</TableCell>
            {totals.revenue > 0 && <TableCell align="right">ROAS</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedData.map((platform) => (
            <TableRow key={platform.platform} hover>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar
                    sx={{
                      width: 24,
                      height: 24,
                      mr: 1,
                      backgroundColor: platform.color,
                      fontSize: '0.75rem',
                    }}
                  >
                    {platform.icon}
                  </Avatar>
                  <Typography variant="body2" fontWeight="medium">
                    {platform.platform}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell align="right">
                <Stack alignItems="flex-end">
                  <Typography variant="body2">
                    {platform.impressions.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {getPercentage(platform, 'impressions').toFixed(1)}%
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right">
                <Stack alignItems="flex-end">
                  <Typography variant="body2">
                    {platform.clicks.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {getPercentage(platform, 'clicks').toFixed(1)}%
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right">
                <Stack alignItems="flex-end">
                  <Typography variant="body2">
                    ${platform.spend.toFixed(2)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {getPercentage(platform, 'spend').toFixed(1)}%
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right">
                <Stack alignItems="flex-end">
                  <Typography variant="body2">
                    {platform.conversions.toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {getPercentage(platform, 'conversions').toFixed(1)}%
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell align="right">
                <Chip
                  label={`${platform.ctr.toFixed(2)}%`}
                  size="small"
                  color={platform.ctr > 2 ? 'success' : platform.ctr > 1 ? 'warning' : 'default'}
                  variant="outlined"
                />
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2">
                  ${platform.cpc.toFixed(2)}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2">
                  ${platform.cpm.toFixed(2)}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Chip
                  label={`${platform.conversionRate.toFixed(2)}%`}
                  size="small"
                  color={platform.conversionRate > 5 ? 'success' : platform.conversionRate > 2 ? 'warning' : 'default'}
                  variant="outlined"
                />
              </TableCell>
              {totals.revenue > 0 && (
                <TableCell align="right">
                  <Chip
                    label={`${platform.roas.toFixed(2)}x`}
                    size="small"
                    color={platform.roas > 3 ? 'success' : platform.roas > 1 ? 'warning' : 'error'}
                    variant="outlined"
                  />
                </TableCell>
              )}
            </TableRow>
          ))}
          
          {/* Totals Row */}
          <TableRow sx={{ backgroundColor: 'grey.50' }}>
            <TableCell>
              <Typography variant="body2" fontWeight="bold">
                Total
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body2" fontWeight="bold">
                {totals.impressions.toLocaleString()}
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body2" fontWeight="bold">
                {totals.clicks.toLocaleString()}
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body2" fontWeight="bold">
                ${totals.spend.toFixed(2)}
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body2" fontWeight="bold">
                {totals.conversions.toLocaleString()}
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body2" fontWeight="bold">
                {totals.impressions > 0 ? ((totals.clicks / totals.impressions) * 100).toFixed(2) : '0.00'}%
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body2" fontWeight="bold">
                ${totals.clicks > 0 ? (totals.spend / totals.clicks).toFixed(2) : '0.00'}
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body2" fontWeight="bold">
                ${totals.impressions > 0 ? ((totals.spend / totals.impressions) * 1000).toFixed(2) : '0.00'}
              </Typography>
            </TableCell>
            <TableCell align="right">
              <Typography variant="body2" fontWeight="bold">
                {totals.clicks > 0 ? ((totals.conversions / totals.clicks) * 100).toFixed(2) : '0.00'}%
              </Typography>
            </TableCell>
            {totals.revenue > 0 && (
              <TableCell align="right">
                <Typography variant="body2" fontWeight="bold">
                  {totals.spend > 0 ? (totals.revenue / totals.spend).toFixed(2) : '0.00'}x
                </Typography>
              </TableCell>
            )}
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
  );

  if (!data || data.length === 0) {
    return (
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Platform Breakdown
        </Typography>
        <Typography variant="body2" color="text.secondary">
          No platform data available.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">
          Platform Breakdown
        </Typography>
        
        <Stack direction="row" spacing={2} alignItems="center">
          {viewType !== 'table' && (
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Metric</InputLabel>
              <Select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
              >
                {metricOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          
          <ToggleButtonGroup
            value={viewType}
            exclusive
            onChange={(_, newViewType) => newViewType && setViewType(newViewType)}
            size="small"
          >
            <ToggleButton value="pie">
              <Tooltip title="Pie Chart">
                <PieIcon />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="bar">
              <Tooltip title="Bar Chart">
                <BarIcon />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="table">
              <Tooltip title="Table View">
                <TableIcon />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>
      </Box>

      {/* Content */}
      {viewType === 'pie' && <PieChartView />}
      {viewType === 'bar' && <BarChartView />}
      {viewType === 'table' && <TableView />}

      {/* Summary */}
      {viewType !== 'table' && (
        <Box sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            Showing {data.length} platform{data.length !== 1 ? 's' : ''} • 
            Total {metricOptions.find(m => m.value === selectedMetric)?.label}: {formatValue(selectedMetric, totals[selectedMetric as keyof typeof totals])}
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default PlatformBreakdown;