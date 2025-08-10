import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Chip,
  Divider,
  useTheme,
} from '@mui/material';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import {
  BarChart as BarChartIcon,
  ShowChart,
  CompareArrows,
  TrendingUp,
  TrendingDown,
  TrendingFlat,
} from '@mui/icons-material';
import { DashboardCard } from '../dashboard';

export type ComparisonType = 'side-by-side' | 'overlay' | 'difference' | 'percentage';
export type ComparisonPeriod = 'previous' | 'year-over-year' | 'custom';

export interface ComparisonDataPoint {
  name: string;
  current: number;
  previous: number;
  target?: number;
  [key: string]: any;
}

export interface ComparisonMetric {
  key: string;
  name: string;
  current: number;
  previous: number;
  target?: number;
  unit?: string;
  format?: 'number' | 'currency' | 'percentage';
}

export interface ComparisonChartProps {
  title: string;
  subtitle?: string;
  data: ComparisonDataPoint[];
  metrics?: ComparisonMetric[];
  comparisonType?: ComparisonType;
  comparisonPeriod?: ComparisonPeriod;
  chartType?: 'bar' | 'line';
  loading?: boolean;
  error?: string | null;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showMetrics?: boolean;
  showPercentageChange?: boolean;
  currentLabel?: string;
  previousLabel?: string;
  onComparisonTypeChange?: (type: ComparisonType) => void;
  onChartTypeChange?: (type: 'bar' | 'line') => void;
  onRefresh?: () => void;
}

const ComparisonChart: React.FC<ComparisonChartProps> = ({
  title,
  subtitle,
  data,
  metrics = [],
  comparisonType = 'side-by-side',
  comparisonPeriod = 'previous',
  chartType = 'bar',
  loading = false,
  error = null,
  height = 400,
  showGrid = true,
  showLegend = true,
  showMetrics = true,
  showPercentageChange = true,
  currentLabel = 'Current',
  previousLabel = 'Previous',
  onComparisonTypeChange,
  onChartTypeChange,
  onRefresh,
}) => {
  const theme = useTheme();
  const [selectedComparisonType, setSelectedComparisonType] = useState<ComparisonType>(comparisonType);
  const [selectedChartType, setSelectedChartType] = useState<'bar' | 'line'>(chartType);

  const comparisonTypeOptions = [
    { value: 'side-by-side', label: 'Side by Side', icon: <BarChartIcon /> },
    { value: 'overlay', label: 'Overlay', icon: <ShowChart /> },
    { value: 'difference', label: 'Difference', icon: <CompareArrows /> },
    { value: 'percentage', label: 'Percentage', icon: <TrendingUp /> },
  ];

  const chartTypeOptions = [
    { value: 'bar', icon: <BarChartIcon />, label: 'Bar Chart' },
    { value: 'line', icon: <ShowChart />, label: 'Line Chart' },
  ];

  const processedData = useMemo(() => {
    return data.map(item => {
      const processed = { ...item };
      
      switch (selectedComparisonType) {
        case 'difference':
          processed.value = item.current - item.previous;
          break;
        case 'percentage':
          processed.value = item.previous !== 0 
            ? ((item.current - item.previous) / item.previous) * 100 
            : 0;
          break;
        default:
          // Keep original values for side-by-side and overlay
          break;
      }
      
      return processed;
    });
  }, [data, selectedComparisonType]);

  const calculateMetrics = useMemo(() => {
    if (metrics.length === 0) {
      // Calculate from data if no metrics provided
      const totalCurrent = data.reduce((sum, item) => sum + item.current, 0);
      const totalPrevious = data.reduce((sum, item) => sum + item.previous, 0);
      const change = totalCurrent - totalPrevious;
      const percentageChange = totalPrevious !== 0 ? (change / totalPrevious) * 100 : 0;
      
      return [{
        key: 'total',
        name: 'Total',
        current: totalCurrent,
        previous: totalPrevious,
        format: 'number' as const,
      }];
    }
    
    return metrics;
  }, [data, metrics]);

  const formatValue = (value: number, format: 'number' | 'currency' | 'percentage' = 'number', unit?: string): string => {
    let formatted: string;
    
    switch (format) {
      case 'currency':
        formatted = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(value);
        break;
      case 'percentage':
        formatted = `${value.toFixed(1)}%`;
        break;
      default:
        if (Math.abs(value) >= 1000000) {
          formatted = `${(value / 1000000).toFixed(1)}M`;
        } else if (Math.abs(value) >= 1000) {
          formatted = `${(value / 1000).toFixed(1)}K`;
        } else {
          formatted = value.toFixed(0);
        }
    }
    
    return unit ? `${formatted}${unit}` : formatted;
  };

  const getChangeIndicator = (current: number, previous: number) => {
    const change = current - previous;
    const percentageChange = previous !== 0 ? (change / previous) * 100 : 0;
    
    let icon;
    let color: 'success' | 'error' | 'default';
    
    if (percentageChange > 1) {
      icon = <TrendingUp sx={{ fontSize: 16 }} />;
      color = 'success';
    } else if (percentageChange < -1) {
      icon = <TrendingDown sx={{ fontSize: 16 }} />;
      color = 'error';
    } else {
      icon = <TrendingFlat sx={{ fontSize: 16 }} />;
      color = 'default';
    }
    
    return {
      icon,
      color,
      change,
      percentageChange,
    };
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    return (
      <Box
        sx={{
          backgroundColor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          p: 1.5,
          boxShadow: 2,
        }}
      >
        <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>
          {label}
        </Typography>
        {payload.map((entry: any, index: number) => (
          <Typography
            key={index}
            variant="body2"
            sx={{ color: entry.color }}
          >
            {entry.name}: {formatValue(entry.value)}
          </Typography>
        ))}
      </Box>
    );
  };

  const renderMetrics = () => {
    if (!showMetrics) return null;
    
    return (
      <Box sx={{ mb: 3 }}>
        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
          {calculateMetrics.map((metric) => {
            const indicator = getChangeIndicator(metric.current, metric.previous);
            
            return (
              <Box
                key={metric.key}
                sx={{
                  p: 2,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  minWidth: 200,
                  backgroundColor: 'background.paper',
                }}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {metric.name}
                </Typography>
                
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                  <Typography variant="h6" fontWeight={600}>
                    {formatValue(metric.current, metric.format, metric.unit)}
                  </Typography>
                  
                  {showPercentageChange && (
                    <Chip
                      icon={indicator.icon}
                      label={`${indicator.percentageChange >= 0 ? '+' : ''}${indicator.percentageChange.toFixed(1)}%`}
                      color={indicator.color}
                      variant="outlined"
                      size="small"
                    />
                  )}
                </Stack>
                
                <Typography variant="caption" color="text.secondary">
                  vs {formatValue(metric.previous, metric.format, metric.unit)} ({previousLabel})
                </Typography>
              </Box>
            );
          })}
        </Stack>
        
        <Divider sx={{ mt: 2 }} />
      </Box>
    );
  };

  const renderChart = () => {
    const commonProps = {
      data: processedData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
    };

    const xAxisProps = {
      dataKey: 'name',
      axisLine: false,
      tickLine: false,
      tick: { fontSize: 12, fill: theme.palette.text.secondary },
    };

    const yAxisProps = {
      tickFormatter: (value: number) => formatValue(value),
      axisLine: false,
      tickLine: false,
      tick: { fontSize: 12, fill: theme.palette.text.secondary },
    };

    const gridProps = showGrid
      ? {
          strokeDasharray: '3 3',
          stroke: theme.palette.divider,
        }
      : false;

    if (selectedComparisonType === 'difference' || selectedComparisonType === 'percentage') {
      // Single series for difference/percentage
      const ChartComponent = selectedChartType === 'line' ? LineChart : BarChart;
      
      return (
        <ChartComponent {...commonProps}>
          {showGrid && <CartesianGrid {...gridProps} />}
          <XAxis {...xAxisProps} />
          <YAxis {...yAxisProps} />
          <Tooltip content={<CustomTooltip />} />
          {showLegend && <Legend />}
          
          {selectedComparisonType === 'percentage' && (
            <ReferenceLine y={0} stroke={theme.palette.divider} strokeDasharray="5 5" />
          )}
          
          {selectedChartType === 'line' ? (
            <Line
              type="monotone"
              dataKey="value"
              name={selectedComparisonType === 'difference' ? 'Difference' : 'Change %'}
              stroke={theme.palette.primary.main}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          ) : (
            <Bar
              dataKey="value"
              name={selectedComparisonType === 'difference' ? 'Difference' : 'Change %'}
              radius={[2, 2, 0, 0]}
            >
              {processedData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.value >= 0 ? theme.palette.success.main : theme.palette.error.main}
                />
              ))}
            </Bar>
          )}
        </ChartComponent>
      );
    }

    // Side-by-side or overlay comparison
    const ChartComponent = selectedChartType === 'line' ? LineChart : BarChart;
    
    return (
      <ChartComponent {...commonProps}>
        {showGrid && <CartesianGrid {...gridProps} />}
        <XAxis {...xAxisProps} />
        <YAxis {...yAxisProps} />
        <Tooltip content={<CustomTooltip />} />
        {showLegend && <Legend />}
        
        {selectedChartType === 'line' ? (
          <>
            <Line
              type="monotone"
              dataKey="current"
              name={currentLabel}
              stroke={theme.palette.primary.main}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="previous"
              name={previousLabel}
              stroke={theme.palette.secondary.main}
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </>
        ) : (
          <>
            <Bar
              dataKey="current"
              name={currentLabel}
              fill={theme.palette.primary.main}
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="previous"
              name={previousLabel}
              fill={theme.palette.secondary.main}
              radius={[2, 2, 0, 0]}
            />
          </>
        )}
      </ChartComponent>
    );
  };

  const handleComparisonTypeChange = (type: ComparisonType) => {
    setSelectedComparisonType(type);
    onComparisonTypeChange?.(type);
  };

  const handleChartTypeChange = (type: 'bar' | 'line') => {
    setSelectedChartType(type);
    onChartTypeChange?.(type);
  };

  const headerActions = (
    <Stack direction="row" spacing={2} alignItems="center">
      <ToggleButtonGroup
        value={selectedComparisonType}
        exclusive
        onChange={(_, value) => value && handleComparisonTypeChange(value)}
        size="small"
      >
        {comparisonTypeOptions.map((option) => (
          <ToggleButton key={option.value} value={option.value} title={option.label}>
            {option.icon}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      
      <ToggleButtonGroup
        value={selectedChartType}
        exclusive
        onChange={(_, value) => value && handleChartTypeChange(value)}
        size="small"
      >
        {chartTypeOptions.map((option) => (
          <ToggleButton key={option.value} value={option.value} title={option.label}>
            {option.icon}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Stack>
  );

  return (
    <DashboardCard
      title={title}
      subtitle={subtitle}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      actions={headerActions}
    >
      {renderMetrics()}
      
      <Box sx={{ width: '100%', height }}>
        <ResponsiveContainer>
          {renderChart()}
        </ResponsiveContainer>
      </Box>
    </DashboardCard>
  );
};

export default ComparisonChart;