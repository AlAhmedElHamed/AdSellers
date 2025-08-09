import React, { useMemo, useState } from 'react';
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
  alpha,
} from '@mui/material';
import {
  GridOn,
  Palette,
  ViewModule,
  ThermostatAuto,
} from '@mui/icons-material';
import { DashboardCard } from '../dashboard';

export type ColorScheme = 'blue' | 'green' | 'red' | 'purple' | 'orange' | 'viridis' | 'plasma';
export type HeatmapSize = 'small' | 'medium' | 'large';

export interface HeatmapDataPoint {
  x: string | number;
  y: string | number;
  value: number;
  label?: string;
  category?: string;
}

export interface HeatmapChartProps {
  title: string;
  subtitle?: string;
  data: HeatmapDataPoint[];
  colorScheme?: ColorScheme;
  size?: HeatmapSize;
  loading?: boolean;
  error?: string | null;
  height?: number;
  showValues?: boolean;
  showLegend?: boolean;
  showGrid?: boolean;
  minValue?: number;
  maxValue?: number;
  xAxisLabel?: string;
  yAxisLabel?: string;
  valueLabel?: string;
  onCellClick?: (data: HeatmapDataPoint) => void;
  onColorSchemeChange?: (scheme: ColorScheme) => void;
  onRefresh?: () => void;
}

const HeatmapChart: React.FC<HeatmapChartProps> = ({
  title,
  subtitle,
  data,
  colorScheme = 'blue',
  size = 'medium',
  loading = false,
  error = null,
  height = 400,
  showValues = true,
  showLegend = true,
  showGrid = true,
  minValue,
  maxValue,
  xAxisLabel = 'X Axis',
  yAxisLabel = 'Y Axis',
  valueLabel = 'Value',
  onCellClick,
  onColorSchemeChange,
  onRefresh,
}) => {
  const theme = useTheme();
  const [selectedColorScheme, setSelectedColorScheme] = useState<ColorScheme>(colorScheme);
  const [hoveredCell, setHoveredCell] = useState<HeatmapDataPoint | null>(null);

  const colorSchemes = {
    blue: {
      name: 'Blue',
      colors: ['#f0f9ff', '#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9', '#0284c7', '#0369a1', '#075985'],
    },
    green: {
      name: 'Green',
      colors: ['#f0fdf4', '#dcfce7', '#bbf7d0', '#86efac', '#4ade80', '#22c55e', '#16a34a', '#15803d', '#166534'],
    },
    red: {
      name: 'Red',
      colors: ['#fef2f2', '#fecaca', '#fca5a5', '#f87171', '#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d'],
    },
    purple: {
      name: 'Purple',
      colors: ['#faf5ff', '#f3e8ff', '#e9d5ff', '#d8b4fe', '#c084fc', '#a855f7', '#9333ea', '#7c3aed', '#6d28d9'],
    },
    orange: {
      name: 'Orange',
      colors: ['#fff7ed', '#ffedd5', '#fed7aa', '#fdba74', '#fb923c', '#f97316', '#ea580c', '#dc2626', '#c2410c'],
    },
    viridis: {
      name: 'Viridis',
      colors: ['#440154', '#482777', '#3f4a8a', '#31678e', '#26838f', '#1f9d8a', '#6cce5a', '#b6de2b', '#fee825'],
    },
    plasma: {
      name: 'Plasma',
      colors: ['#0d0887', '#5302a3', '#8b0aa5', '#b83289', '#db5c68', '#f48849', '#febd2a', '#f0f921', '#fcffa4'],
    },
  };

  const sizeConfig = {
    small: { cellSize: 20, fontSize: 10, padding: 1 },
    medium: { cellSize: 30, fontSize: 12, padding: 2 },
    large: { cellSize: 40, fontSize: 14, padding: 3 },
  };

  const { cellSize, fontSize, padding } = sizeConfig[size];

  const processedData = useMemo(() => {
    if (!data.length) return { matrix: [], xLabels: [], yLabels: [], min: 0, max: 0 };

    // Get unique x and y values
    const xValues = Array.from(new Set(data.map(d => d.x))).sort();
    const yValues = Array.from(new Set(data.map(d => d.y))).sort();
    
    // Calculate min and max values
    const values = data.map(d => d.value);
    const calculatedMin = minValue ?? Math.min(...values);
    const calculatedMax = maxValue ?? Math.max(...values);
    
    // Create matrix
    const matrix = yValues.map(y => 
      xValues.map(x => {
        const point = data.find(d => d.x === x && d.y === y);
        return point || { x, y, value: 0 };
      })
    );
    
    return {
      matrix,
      xLabels: xValues,
      yLabels: yValues,
      min: calculatedMin,
      max: calculatedMax,
    };
  }, [data, minValue, maxValue]);

  const getColorForValue = (value: number): string => {
    const { min, max } = processedData;
    if (max === min) return colorSchemes[selectedColorScheme].colors[0];
    
    const normalizedValue = (value - min) / (max - min);
    const colorIndex = Math.floor(normalizedValue * (colorSchemes[selectedColorScheme].colors.length - 1));
    return colorSchemes[selectedColorScheme].colors[Math.max(0, Math.min(colorIndex, colorSchemes[selectedColorScheme].colors.length - 1))];
  };

  const formatValue = (value: number): string => {
    if (Math.abs(value) >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (Math.abs(value) >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(1);
  };

  const renderLegend = () => {
    if (!showLegend) return null;
    
    const { min, max } = processedData;
    const steps = 5;
    const stepValue = (max - min) / (steps - 1);
    
    return (
      <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="caption" sx={{ mr: 1 }}>
          {formatValue(min)}
        </Typography>
        
        <Box sx={{ display: 'flex', mx: 1 }}>
          {colorSchemes[selectedColorScheme].colors.map((color, index) => (
            <Box
              key={index}
              sx={{
                width: 20,
                height: 10,
                backgroundColor: color,
                border: showGrid ? `1px solid ${theme.palette.divider}` : 'none',
              }}
            />
          ))}
        </Box>
        
        <Typography variant="caption" sx={{ ml: 1 }}>
          {formatValue(max)}
        </Typography>
      </Box>
    );
  };

  const renderTooltip = () => {
    if (!hoveredCell) return null;
    
    return (
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          backgroundColor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          p: 1.5,
          boxShadow: 2,
          zIndex: 1000,
          pointerEvents: 'none',
        }}
      >
        <Typography variant="body2" fontWeight={600}>
          {hoveredCell.label || `${hoveredCell.x}, ${hoveredCell.y}`}
        </Typography>
        <Typography variant="body2">
          {valueLabel}: {formatValue(hoveredCell.value)}
        </Typography>
        {hoveredCell.category && (
          <Typography variant="caption" color="text.secondary">
            Category: {hoveredCell.category}
          </Typography>
        )}
      </Box>
    );
  };

  const renderHeatmap = () => {
    const { matrix, xLabels, yLabels } = processedData;
    
    if (!matrix.length) {
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: 'text.secondary',
          }}
        >
          <Typography>No data available</Typography>
        </Box>
      );
    }
    
    const totalWidth = xLabels.length * (cellSize + padding) + 60; // Extra space for y-axis labels
    const totalHeight = yLabels.length * (cellSize + padding) + 40; // Extra space for x-axis labels
    
    return (
      <Box
        sx={{
          position: 'relative',
          overflow: 'auto',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          width={Math.min(totalWidth, 800)}
          height={Math.min(totalHeight, height - 100)}
          style={{ overflow: 'visible' }}
        >
          {/* Y-axis labels */}
          {yLabels.map((label, yIndex) => (
            <text
              key={`y-${yIndex}`}
              x={50}
              y={yIndex * (cellSize + padding) + cellSize / 2 + 5}
              textAnchor="end"
              fontSize={fontSize}
              fill={theme.palette.text.secondary}
            >
              {String(label).length > 10 ? `${String(label).slice(0, 10)}...` : String(label)}
            </text>
          ))}
          
          {/* X-axis labels */}
          {xLabels.map((label, xIndex) => (
            <text
              key={`x-${xIndex}`}
              x={60 + xIndex * (cellSize + padding) + cellSize / 2}
              y={yLabels.length * (cellSize + padding) + 20}
              textAnchor="middle"
              fontSize={fontSize}
              fill={theme.palette.text.secondary}
              transform={`rotate(-45, ${60 + xIndex * (cellSize + padding) + cellSize / 2}, ${yLabels.length * (cellSize + padding) + 20})`}
            >
              {String(label).length > 8 ? `${String(label).slice(0, 8)}...` : String(label)}
            </text>
          ))}
          
          {/* Heatmap cells */}
          {matrix.map((row, yIndex) =>
            row.map((cell, xIndex) => {
              const color = getColorForValue(cell.value);
              const x = 60 + xIndex * (cellSize + padding);
              const y = yIndex * (cellSize + padding);
              
              return (
                <g key={`cell-${xIndex}-${yIndex}`}>
                  <rect
                    x={x}
                    y={y}
                    width={cellSize}
                    height={cellSize}
                    fill={color}
                    stroke={showGrid ? theme.palette.divider : 'none'}
                    strokeWidth={showGrid ? 0.5 : 0}
                    style={{
                      cursor: onCellClick ? 'pointer' : 'default',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      setHoveredCell(cell);
                      const rect = e.currentTarget;
                      const tooltip = rect.parentElement?.parentElement?.querySelector('[data-tooltip]') as HTMLElement;
                      if (tooltip) {
                        tooltip.style.left = `${e.clientX + 10}px`;
                        tooltip.style.top = `${e.clientY - 10}px`;
                      }
                    }}
                    onMouseLeave={() => setHoveredCell(null)}
                    onClick={() => onCellClick?.(cell)}
                  />
                  
                  {showValues && cellSize >= 25 && (
                    <text
                      x={x + cellSize / 2}
                      y={y + cellSize / 2 + 4}
                      textAnchor="middle"
                      fontSize={Math.min(fontSize, cellSize / 3)}
                      fill={theme.palette.getContrastText(color)}
                      style={{ pointerEvents: 'none' }}
                    >
                      {cell.value.toFixed(0)}
                    </text>
                  )}
                </g>
              );
            })
          )}
        </svg>
        
        {hoveredCell && (
          <Box data-tooltip>{renderTooltip()}</Box>
        )}
      </Box>
    );
  };

  const handleColorSchemeChange = (scheme: ColorScheme) => {
    setSelectedColorScheme(scheme);
    onColorSchemeChange?.(scheme);
  };

  const headerActions = (
    <Stack direction="row" spacing={2} alignItems="center">
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel>Color Scheme</InputLabel>
        <Select
          value={selectedColorScheme}
          label="Color Scheme"
          onChange={(e) => handleColorSchemeChange(e.target.value as ColorScheme)}
        >
          {Object.entries(colorSchemes).map(([key, scheme]) => (
            <MenuItem key={key} value={key}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Box
                  sx={{
                    width: 16,
                    height: 16,
                    background: `linear-gradient(to right, ${scheme.colors[0]}, ${scheme.colors[scheme.colors.length - 1]})`,
                    borderRadius: 0.5,
                  }}
                />
                <Typography>{scheme.name}</Typography>
              </Stack>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      
      <Chip
        icon={<ThermostatAuto />}
        label={`${formatValue(processedData.min)} - ${formatValue(processedData.max)}`}
        variant="outlined"
        size="small"
      />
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
      <Box sx={{ width: '100%', height: height - 100, position: 'relative' }}>
        {renderHeatmap()}
      </Box>
      
      {renderLegend()}
    </DashboardCard>
  );
};

export default HeatmapChart;