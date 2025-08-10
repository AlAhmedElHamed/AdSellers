import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  Stack,
  useTheme,
} from '@mui/material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  ShowChart,
  BarChart as BarChartIcon,
  Timeline,
  TrendingUp,
  TrendingDown,
  TrendingFlat,
} from '@mui/icons-material';
import { DashboardCard } from '../dashboard';

export type ChartType = 'line' | 'area' | 'bar';
export type TimeRange = '7d' | '30d' | '90d' | '1y' | 'all';
export type TrendDirection = 'up' | 'down' | 'flat';

export interface TrendDataPoint {
  date: string;
  value: number;
  label?: string;
  target?: number;
  benchmark?: number;
  [key: string]: any;
}

export interface TrendSeries {
  key: string;
  name: string;
  color?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  type?: 'monotone' | 'linear' | 'step';
}

export interface TrendChartProps {
  title: string;
  subtitle?: string;
  data: TrendDataPoint[];
  series?: TrendSeries[];
  chartType?: ChartType;
  timeRange?: TimeRange;
  loading?: boolean;
  error?: string | null;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showTarget?: boolean;
  showBenchmark?: boolean;
  showTrend?: boolean;
  allowTypeChange?: boolean;
  allowTimeRangeChange?: boolean;
  onChartTypeChange?: (type: ChartType) => void;
  onTimeRangeChange?: (range: TimeRange) => void;
  onRefresh?: () => void;
}

const TrendChart: React.FC<TrendChartProps> = ({
  title,
  subtitle,
  data,
  series = [{ key: 'value', name: 'Value' }],
  chartType = 'line',
  timeRange = '30d',
  loading = false,
  error = null,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTarget = false,
  showBenchmark = false,
  showTrend = true,
  allowTypeChange = true,
  allowTimeRangeChange = true,
  onChartTypeChange,
  onTimeRangeChange,
  onRefresh,
}) => {
  const theme = useTheme();

  const chartColors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    theme.palette.info.main,
  ];

  const timeRangeOptions = [
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: '1y', label: '1 Year' },
    { value: 'all', label: 'All Time' },
  ];

  const chartTypeOptions = [
    { value: 'line', icon: <ShowChart />, label: 'Line' },
    { value: 'area', icon: <Timeline />, label: 'Area' },
    { value: 'bar', icon: <BarChartIcon />, label: 'Bar' },
  ];

  const calculateTrend = useMemo(() => {
    if (!data || data.length < 2) return { direction: 'flat' as TrendDirection, percentage: 0 };
    
    const firstValue = data[0].value;
    const lastValue = data[data.length - 1].value;
    
    if (firstValue === 0) return { direction: 'flat' as TrendDirection, percentage: 0 };
    
    const percentage = ((lastValue - firstValue) / firstValue) * 100;
    
    let direction: TrendDirection = 'flat';
    if (percentage > 1) direction = 'up';
    else if (percentage < -1) direction = 'down';
    
    return { direction, percentage };
  }, [data]);

  const formatValue = (value: number): string => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(0);
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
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
            {formatDate(label)}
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
    }
    return null;
  };

  const renderTrendIndicator = () => {
    if (!showTrend) return null;
    
    const { direction, percentage } = calculateTrend;
    
    const getTrendIcon = () => {
      switch (direction) {
        case 'up':
          return <TrendingUp sx={{ fontSize: 16 }} />;
        case 'down':
          return <TrendingDown sx={{ fontSize: 16 }} />;
        default:
          return <TrendingFlat sx={{ fontSize: 16 }} />;
      }
    };
    
    const getTrendColor = () => {
      switch (direction) {
        case 'up':
          return 'success';
        case 'down':
          return 'error';
        default:
          return 'default';
      }
    };
    
    return (
      <Chip
        icon={getTrendIcon()}
        label={`${percentage >= 0 ? '+' : ''}${percentage.toFixed(1)}%`}
        color={getTrendColor() as any}
        variant="outlined"
        size="small"
      />
    );
  };

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 5, right: 30, left: 20, bottom: 5 },
    };

    const xAxisProps = {
      dataKey: 'date',
      tickFormatter: formatDate,
      axisLine: false,
      tickLine: false,
      tick: { fontSize: 12, fill: theme.palette.text.secondary },
    };

    const yAxisProps = {
      tickFormatter: formatValue,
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

    switch (chartType) {
      case 'area':
        return (
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid {...gridProps} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend />}
            
            {series.map((s, index) => (
              <Area
                key={s.key}
                type={s.type || 'monotone'}
                dataKey={s.key}
                name={s.name}
                stroke={s.color || chartColors[index % chartColors.length]}
                fill={s.color || chartColors[index % chartColors.length]}
                fillOpacity={0.1}
                strokeWidth={s.strokeWidth || 2}
                strokeDasharray={s.strokeDasharray}
              />
            ))}
            
            {showTarget && (
              <ReferenceLine
                y={data[0]?.target}
                stroke={theme.palette.warning.main}
                strokeDasharray="5 5"
                label="Target"
              />
            )}
            
            {showBenchmark && (
              <ReferenceLine
                y={data[0]?.benchmark}
                stroke={theme.palette.info.main}
                strokeDasharray="5 5"
                label="Benchmark"
              />
            )}
          </AreaChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            {showGrid && <CartesianGrid {...gridProps} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend />}
            
            {series.map((s, index) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.name}
                fill={s.color || chartColors[index % chartColors.length]}
                radius={[2, 2, 0, 0]}
              />
            ))}
            
            {showTarget && (
              <ReferenceLine
                y={data[0]?.target}
                stroke={theme.palette.warning.main}
                strokeDasharray="5 5"
                label="Target"
              />
            )}
          </BarChart>
        );

      default: // line
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid {...gridProps} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip content={<CustomTooltip />} />
            {showLegend && <Legend />}
            
            {series.map((s, index) => (
              <Line
                key={s.key}
                type={s.type || 'monotone'}
                dataKey={s.key}
                name={s.name}
                stroke={s.color || chartColors[index % chartColors.length]}
                strokeWidth={s.strokeWidth || 2}
                strokeDasharray={s.strokeDasharray}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            ))}
            
            {showTarget && (
              <ReferenceLine
                y={data[0]?.target}
                stroke={theme.palette.warning.main}
                strokeDasharray="5 5"
                label="Target"
              />
            )}
            
            {showBenchmark && (
              <ReferenceLine
                y={data[0]?.benchmark}
                stroke={theme.palette.info.main}
                strokeDasharray="5 5"
                label="Benchmark"
              />
            )}
          </LineChart>
        );
    }
  };

  const headerActions = (
    <Stack direction="row" spacing={1} alignItems="center">
      {renderTrendIndicator()}
      
      {allowTimeRangeChange && (
        <ToggleButtonGroup
          value={timeRange}
          exclusive
          onChange={(_, value) => value && onTimeRangeChange?.(value)}
          size="small"
        >
          {timeRangeOptions.map((option) => (
            <ToggleButton key={option.value} value={option.value}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
      
      {allowTypeChange && (
        <ToggleButtonGroup
          value={chartType}
          exclusive
          onChange={(_, value) => value && onChartTypeChange?.(value)}
          size="small"
        >
          {chartTypeOptions.map((option) => (
            <ToggleButton key={option.value} value={option.value}>
              {option.icon}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}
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
      <Box sx={{ width: '100%', height }}>
        <ResponsiveContainer>
          {renderChart()}
        </ResponsiveContainer>
      </Box>
    </DashboardCard>
  );
};

export default TrendChart;