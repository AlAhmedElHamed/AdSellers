import React, { useState, useMemo } from 'react';
import {
  Paper,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  Brush,
  ReferenceLine,
} from 'recharts';
import {
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Fullscreen as FullscreenIcon,
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';

interface PerformanceChartProps {
  data: any[];
  metrics: string[];
  granularity: 'hour' | 'day' | 'week' | 'month';
}

interface MetricConfig {
  key: string;
  label: string;
  color: string;
  yAxisId?: string;
  format: (value: number) => string;
}

const metricConfigs: Record<string, MetricConfig> = {
  impressions: {
    key: 'impressions',
    label: 'Impressions',
    color: '#1976d2',
    yAxisId: 'left',
    format: (value) => value.toLocaleString(),
  },
  clicks: {
    key: 'clicks',
    label: 'Clicks',
    color: '#388e3c',
    yAxisId: 'left',
    format: (value) => value.toLocaleString(),
  },
  spend: {
    key: 'spend',
    label: 'Spend',
    color: '#f57c00',
    yAxisId: 'right',
    format: (value) => `$${value.toFixed(2)}`,
  },
  conversions: {
    key: 'conversions',
    label: 'Conversions',
    color: '#7b1fa2',
    yAxisId: 'left',
    format: (value) => value.toLocaleString(),
  },
  ctr: {
    key: 'ctr',
    label: 'CTR (%)',
    color: '#d32f2f',
    yAxisId: 'right',
    format: (value) => `${value.toFixed(2)}%`,
  },
  cpc: {
    key: 'cpc',
    label: 'CPC',
    color: '#303f9f',
    yAxisId: 'right',
    format: (value) => `$${value.toFixed(2)}`,
  },
  cpm: {
    key: 'cpm',
    label: 'CPM',
    color: '#689f38',
    yAxisId: 'right',
    format: (value) => `$${value.toFixed(2)}`,
  },
  conversionRate: {
    key: 'conversionRate',
    label: 'Conversion Rate (%)',
    color: '#e64a19',
    yAxisId: 'right',
    format: (value) => `${value.toFixed(2)}%`,
  },
};

const chartTypes = [
  { value: 'line', label: 'Line Chart' },
  { value: 'area', label: 'Area Chart' },
];

export const PerformanceChart: React.FC<PerformanceChartProps> = ({
  data,
  metrics,
  granularity,
}) => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(metrics);
  const [chartType, setChartType] = useState<'line' | 'area'>('line');
  const [showBrush, setShowBrush] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Process data for chart
  const chartData = useMemo(() => {
    return data.map((point) => {
      const processedPoint: any = {
        date: point.date,
        formattedDate: formatDateForDisplay(point.date, granularity),
      };

      // Add base metrics
      selectedMetrics.forEach((metric) => {
        processedPoint[metric] = point[metric] || 0;
      });

      // Calculate derived metrics
      if (selectedMetrics.includes('ctr') && point.impressions > 0) {
        processedPoint.ctr = (point.clicks / point.impressions) * 100;
      }
      if (selectedMetrics.includes('cpc') && point.clicks > 0) {
        processedPoint.cpc = point.spend / point.clicks;
      }
      if (selectedMetrics.includes('cpm') && point.impressions > 0) {
        processedPoint.cpm = (point.spend / point.impressions) * 1000;
      }
      if (selectedMetrics.includes('conversionRate') && point.clicks > 0) {
        processedPoint.conversionRate = (point.conversions / point.clicks) * 100;
      }

      return processedPoint;
    });
  }, [data, selectedMetrics, granularity]);

  // Group metrics by Y-axis
  const leftAxisMetrics = selectedMetrics.filter(
    (metric) => metricConfigs[metric]?.yAxisId === 'left'
  );
  const rightAxisMetrics = selectedMetrics.filter(
    (metric) => metricConfigs[metric]?.yAxisId === 'right'
  );

  const formatDateForDisplay = (dateString: string, granularity: string) => {
    const date = parseISO(dateString);
    switch (granularity) {
      case 'hour':
        return format(date, 'MMM dd, HH:mm');
      case 'day':
        return format(date, 'MMM dd');
      case 'week':
        return format(date, 'MMM dd');
      case 'month':
        return format(date, 'MMM yyyy');
      default:
        return format(date, 'MMM dd');
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, maxWidth: 300 }}>
          <Typography variant="subtitle2" gutterBottom>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => {
            const config = metricConfigs[entry.dataKey];
            return (
              <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    backgroundColor: entry.color,
                    borderRadius: '50%',
                    mr: 1,
                  }}
                />
                <Typography variant="body2">
                  {config?.label}: {config?.format(entry.value) || entry.value}
                </Typography>
              </Box>
            );
          })}
        </Paper>
      );
    }
    return null;
  };

  const handleMetricToggle = (metric: string) => {
    setSelectedMetrics((prev) => {
      if (prev.includes(metric)) {
        return prev.filter((m) => m !== metric);
      } else {
        return [...prev, metric];
      }
    });
  };

  const availableMetrics = Object.keys(metricConfigs).filter((metric) =>
    metrics.includes(metric) || ['ctr', 'cpc', 'cpm', 'conversionRate'].includes(metric)
  );

  return (
    <Paper sx={{ p: 3, height: isFullscreen ? '90vh' : 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Performance Over Time</Typography>
        
        <Stack direction="row" spacing={1} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Chart Type</InputLabel>
            <Select
              value={chartType}
              onChange={(e) => setChartType(e.target.value as 'line' | 'area')}
            >
              {chartTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Tooltip title="Toggle brush">
            <IconButton
              onClick={() => setShowBrush(!showBrush)}
              color={showBrush ? 'primary' : 'default'}
            >
              <ZoomInIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Toggle fullscreen">
            <IconButton
              onClick={() => setIsFullscreen(!isFullscreen)}
              color={isFullscreen ? 'primary' : 'default'}
            >
              <FullscreenIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {/* Metric Selection */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          Metrics:
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {availableMetrics.map((metric) => {
            const config = metricConfigs[metric];
            const isSelected = selectedMetrics.includes(metric);
            return (
              <Chip
                key={metric}
                label={config.label}
                onClick={() => handleMetricToggle(metric)}
                color={isSelected ? 'primary' : 'default'}
                variant={isSelected ? 'filled' : 'outlined'}
                sx={{
                  borderColor: isSelected ? config.color : undefined,
                  backgroundColor: isSelected ? config.color : undefined,
                  '&:hover': {
                    backgroundColor: isSelected ? config.color : undefined,
                    opacity: 0.8,
                  },
                }}
              />
            );
          })}
        </Stack>
      </Box>

      {/* Chart */}
      <Box sx={{ height: isFullscreen ? 'calc(90vh - 200px)' : 400 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="formattedDate"
              tick={{ fontSize: 12 }}
              tickLine={{ stroke: '#e0e0e0' }}
            />
            
            {/* Left Y-axis for volume metrics */}
            {leftAxisMetrics.length > 0 && (
              <YAxis
                yAxisId="left"
                orientation="left"
                tick={{ fontSize: 12 }}
                tickLine={{ stroke: '#e0e0e0' }}
                tickFormatter={(value) => value.toLocaleString()}
              />
            )}
            
            {/* Right Y-axis for rate/cost metrics */}
            {rightAxisMetrics.length > 0 && (
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 12 }}
                tickLine={{ stroke: '#e0e0e0' }}
                tickFormatter={(value) => {
                  // Format based on the first right-axis metric
                  const firstMetric = rightAxisMetrics[0];
                  return metricConfigs[firstMetric]?.format(value) || value.toString();
                }}
              />
            )}
            
            <RechartsTooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Render lines for each selected metric */}
            {selectedMetrics.map((metric) => {
              const config = metricConfigs[metric];
              if (!config) return null;
              
              return (
                <Line
                  key={metric}
                  type="monotone"
                  dataKey={metric}
                  stroke={config.color}
                  strokeWidth={2}
                  dot={{ fill: config.color, strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: config.color, strokeWidth: 2 }}
                  yAxisId={config.yAxisId}
                  name={config.label}
                  connectNulls={false}
                />
              );
            })}
            
            {/* Brush for zooming */}
            {showBrush && (
              <Brush
                dataKey="formattedDate"
                height={30}
                stroke="#1976d2"
                fill="rgba(25, 118, 210, 0.1)"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </Box>

      {/* Chart Summary */}
      {chartData.length > 0 && (
        <Box sx={{ mt: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary">
            Showing {chartData.length} data points from{' '}
            {chartData[0]?.formattedDate} to {chartData[chartData.length - 1]?.formattedDate}
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default PerformanceChart;