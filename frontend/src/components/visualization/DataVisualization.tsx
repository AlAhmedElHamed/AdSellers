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
  useTheme,
} from '@mui/material';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
} from 'recharts';
import {
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  ShowChart,
  Timeline,
  ScatterPlot,
  Radar as RadarIcon,
  DonutLarge,
} from '@mui/icons-material';
import { DashboardCard } from '../dashboard';

export type VisualizationType = 
  | 'line' 
  | 'area' 
  | 'bar' 
  | 'pie' 
  | 'donut'
  | 'scatter'
  | 'radar'
  | 'composed';

export interface DataPoint {
  [key: string]: any;
  name?: string;
  value?: number;
  x?: number;
  y?: number;
}

export interface DataSeries {
  key: string;
  name: string;
  color?: string;
  type?: 'line' | 'bar' | 'area';
  yAxisId?: 'left' | 'right';
  strokeWidth?: number;
  strokeDasharray?: string;
}

export interface DataVisualizationProps {
  title: string;
  subtitle?: string;
  data: DataPoint[];
  series?: DataSeries[];
  type?: VisualizationType;
  loading?: boolean;
  error?: string | null;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  allowTypeChange?: boolean;
  customColors?: string[];
  xAxisKey?: string;
  yAxisKey?: string;
  groupBy?: string;
  aggregation?: 'sum' | 'avg' | 'count' | 'max' | 'min';
  onTypeChange?: (type: VisualizationType) => void;
  onRefresh?: () => void;
}

const DataVisualization: React.FC<DataVisualizationProps> = ({
  title,
  subtitle,
  data,
  series = [],
  type = 'bar',
  loading = false,
  error = null,
  height = 400,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  allowTypeChange = true,
  customColors,
  xAxisKey = 'name',
  yAxisKey = 'value',
  groupBy,
  aggregation = 'sum',
  onTypeChange,
  onRefresh,
}) => {
  const theme = useTheme();
  const [selectedType, setSelectedType] = useState<VisualizationType>(type);
  const [selectedGroupBy, setSelectedGroupBy] = useState<string>(groupBy || '');

  const defaultColors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    theme.palette.info.main,
    '#8884d8',
    '#82ca9d',
    '#ffc658',
    '#ff7300',
    '#00ff00',
    '#0088fe',
  ];

  const colors = customColors || defaultColors;

  const visualizationTypes = [
    { value: 'bar', icon: <BarChartIcon />, label: 'Bar Chart' },
    { value: 'line', icon: <ShowChart />, label: 'Line Chart' },
    { value: 'area', icon: <Timeline />, label: 'Area Chart' },
    { value: 'pie', icon: <PieChartIcon />, label: 'Pie Chart' },
    { value: 'donut', icon: <DonutLarge />, label: 'Donut Chart' },
    { value: 'scatter', icon: <ScatterPlot />, label: 'Scatter Plot' },
    { value: 'radar', icon: <RadarIcon />, label: 'Radar Chart' },
    { value: 'composed', icon: <ShowChart />, label: 'Composed' },
  ];

  const processedData = useMemo(() => {
    if (!selectedGroupBy || !data.length) return data;

    const grouped = data.reduce((acc, item) => {
      const key = item[selectedGroupBy];
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    }, {} as Record<string, DataPoint[]>);

    return Object.entries(grouped).map(([key, items]) => {
      const processedItem: DataPoint = { [xAxisKey]: key };
      
      if (series.length > 0) {
        series.forEach(s => {
          const values = items.map(item => item[s.key] || 0);
          switch (aggregation) {
            case 'avg':
              processedItem[s.key] = values.reduce((a, b) => a + b, 0) / values.length;
              break;
            case 'count':
              processedItem[s.key] = values.length;
              break;
            case 'max':
              processedItem[s.key] = Math.max(...values);
              break;
            case 'min':
              processedItem[s.key] = Math.min(...values);
              break;
            default: // sum
              processedItem[s.key] = values.reduce((a, b) => a + b, 0);
          }
        });
      } else {
        const values = items.map(item => item[yAxisKey] || 0);
        switch (aggregation) {
          case 'avg':
            processedItem[yAxisKey] = values.reduce((a, b) => a + b, 0) / values.length;
            break;
          case 'count':
            processedItem[yAxisKey] = values.length;
            break;
          case 'max':
            processedItem[yAxisKey] = Math.max(...values);
            break;
          case 'min':
            processedItem[yAxisKey] = Math.min(...values);
            break;
          default: // sum
            processedItem[yAxisKey] = values.reduce((a, b) => a + b, 0);
        }
      }
      
      return processedItem;
    });
  }, [data, selectedGroupBy, series, xAxisKey, yAxisKey, aggregation]);

  const formatValue = (value: number): string => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(0);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!showTooltip || !active || !payload || !payload.length) return null;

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

  const renderChart = () => {
    const commonProps = {
      data: processedData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
    };

    const xAxisProps = {
      dataKey: xAxisKey,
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

    switch (selectedType) {
      case 'pie':
      case 'donut':
        return (
          <PieChart {...commonProps}>
            <Pie
              data={processedData}
              cx="50%"
              cy="50%"
              innerRadius={selectedType === 'donut' ? 60 : 0}
              outerRadius={120}
              paddingAngle={2}
              dataKey={yAxisKey}
              nameKey={xAxisKey}
            >
              {processedData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            {showTooltip && <Tooltip content={<CustomTooltip />} />}
            {showLegend && <Legend />}
          </PieChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            {showGrid && <CartesianGrid {...gridProps} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}
            {showLegend && <Legend />}
            
            {series.length > 0 ? (
              series.map((s, index) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.name}
                  stroke={s.color || colors[index % colors.length]}
                  strokeWidth={s.strokeWidth || 2}
                  strokeDasharray={s.strokeDasharray}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))
            ) : (
              <Line
                type="monotone"
                dataKey={yAxisKey}
                stroke={colors[0]}
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            )}
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            {showGrid && <CartesianGrid {...gridProps} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}
            {showLegend && <Legend />}
            
            {series.length > 0 ? (
              series.map((s, index) => (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.name}
                  stroke={s.color || colors[index % colors.length]}
                  fill={s.color || colors[index % colors.length]}
                  fillOpacity={0.1}
                  strokeWidth={s.strokeWidth || 2}
                />
              ))
            ) : (
              <Area
                type="monotone"
                dataKey={yAxisKey}
                stroke={colors[0]}
                fill={colors[0]}
                fillOpacity={0.1}
                strokeWidth={2}
              />
            )}
          </AreaChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            {showGrid && <CartesianGrid {...gridProps} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}
            {showLegend && <Legend />}
            
            <Scatter
              data={processedData}
              fill={colors[0]}
            />
          </ScatterChart>
        );

      case 'radar':
        return (
          <RadarChart {...commonProps}>
            <PolarGrid />
            <PolarAngleAxis dataKey={xAxisKey} />
            <PolarRadiusAxis />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}
            {showLegend && <Legend />}
            
            {series.length > 0 ? (
              series.map((s, index) => (
                <Radar
                  key={s.key}
                  name={s.name}
                  dataKey={s.key}
                  stroke={s.color || colors[index % colors.length]}
                  fill={s.color || colors[index % colors.length]}
                  fillOpacity={0.1}
                />
              ))
            ) : (
              <Radar
                name="Value"
                dataKey={yAxisKey}
                stroke={colors[0]}
                fill={colors[0]}
                fillOpacity={0.1}
              />
            )}
          </RadarChart>
        );

      case 'composed':
        return (
          <ComposedChart {...commonProps}>
            {showGrid && <CartesianGrid {...gridProps} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}
            {showLegend && <Legend />}
            
            {series.map((s, index) => {
              const color = s.color || colors[index % colors.length];
              
              if (s.type === 'bar') {
                return (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.name}
                    fill={color}
                    yAxisId={s.yAxisId}
                  />
                );
              } else if (s.type === 'area') {
                return (
                  <Area
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.name}
                    stroke={color}
                    fill={color}
                    fillOpacity={0.1}
                    yAxisId={s.yAxisId}
                  />
                );
              } else {
                return (
                  <Line
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.name}
                    stroke={color}
                    strokeWidth={2}
                    yAxisId={s.yAxisId}
                  />
                );
              }
            })}
          </ComposedChart>
        );

      default: // bar
        return (
          <BarChart {...commonProps}>
            {showGrid && <CartesianGrid {...gridProps} />}
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            {showTooltip && <Tooltip content={<CustomTooltip />} />}
            {showLegend && <Legend />}
            
            {series.length > 0 ? (
              series.map((s, index) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.name}
                  fill={s.color || colors[index % colors.length]}
                  radius={[2, 2, 0, 0]}
                />
              ))
            ) : (
              <Bar
                dataKey={yAxisKey}
                fill={colors[0]}
                radius={[2, 2, 0, 0]}
              />
            )}
          </BarChart>
        );
    }
  };

  const handleTypeChange = (newType: VisualizationType) => {
    setSelectedType(newType);
    onTypeChange?.(newType);
  };

  const availableGroupByKeys = useMemo(() => {
    if (!data.length) return [];
    return Object.keys(data[0]).filter(key => 
      key !== xAxisKey && key !== yAxisKey && typeof data[0][key] === 'string'
    );
  }, [data, xAxisKey, yAxisKey]);

  const headerActions = (
    <Stack direction="row" spacing={2} alignItems="center">
      {availableGroupByKeys.length > 0 && (
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Group By</InputLabel>
          <Select
            value={selectedGroupBy}
            label="Group By"
            onChange={(e) => setSelectedGroupBy(e.target.value)}
          >
            <MenuItem value="">None</MenuItem>
            {availableGroupByKeys.map(key => (
              <MenuItem key={key} value={key}>
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
      
      {allowTypeChange && (
        <ToggleButtonGroup
          value={selectedType}
          exclusive
          onChange={(_, value) => value && handleTypeChange(value)}
          size="small"
        >
          {visualizationTypes.map((option) => (
            <ToggleButton key={option.value} value={option.value} title={option.label}>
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

export default DataVisualization;