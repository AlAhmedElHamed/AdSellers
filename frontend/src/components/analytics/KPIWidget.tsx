import React from 'react';
import {
  Box,
  Typography,
  Chip,
  LinearProgress,
  useTheme,
  alpha,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  GpsFixed,
  Timeline,
} from '@mui/icons-material';
import { DashboardCard } from '../dashboard';

export interface KPIData {
  value: number;
  target?: number;
  previousValue?: number;
  unit?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

export interface KPIWidgetProps {
  title: string;
  data: KPIData;
  loading?: boolean;
  error?: string | null;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'small' | 'medium' | 'large';
  showProgress?: boolean;
  showTrend?: boolean;
  onClick?: () => void;
  onRefresh?: () => void;
}

const KPIWidget: React.FC<KPIWidgetProps> = ({
  title,
  data,
  loading = false,
  error = null,
  color = 'primary',
  size = 'medium',
  showProgress = false,
  showTrend = true,
  onClick,
  onRefresh,
}) => {
  const theme = useTheme();

  const formatValue = (value: number): string => {
    const {
      unit = '',
      prefix = '',
      suffix = '',
      decimals = 0,
    } = data;

    let formattedValue = value.toFixed(decimals);

    // Format large numbers
    if (value >= 1000000) {
      formattedValue = (value / 1000000).toFixed(1) + 'M';
    } else if (value >= 1000) {
      formattedValue = (value / 1000).toFixed(1) + 'K';
    }

    return `${prefix}${formattedValue}${unit}${suffix}`;
  };

  const calculateTrend = (): { value: number; isPositive: boolean; isNeutral: boolean } => {
    if (!data.previousValue || data.previousValue === 0) {
      return { value: 0, isPositive: false, isNeutral: true };
    }

    const trendValue = ((data.value - data.previousValue) / data.previousValue) * 100;
    return {
      value: Math.abs(trendValue),
      isPositive: trendValue > 0,
      isNeutral: Math.abs(trendValue) < 0.1,
    };
  };

  const calculateProgress = (): number => {
    if (!data.target || data.target === 0) return 0;
    return Math.min((data.value / data.target) * 100, 100);
  };

  const trend = calculateTrend();
  const progress = calculateProgress();

  const getTrendIcon = () => {
    if (trend.isNeutral) return <TrendingFlat />;
    return trend.isPositive ? <TrendingUp /> : <TrendingDown />;
  };

  const getTrendColor = () => {
    if (trend.isNeutral) return 'text.secondary';
    return trend.isPositive ? 'success.main' : 'error.main';
  };

  const getValueFontSize = () => {
    switch (size) {
      case 'small':
        return 'h5';
      case 'large':
        return 'h3';
      default:
        return 'h4';
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Loading...
          </Typography>
        </Box>
      );
    }

    if (error) {
      return (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="error.main">
            {error}
          </Typography>
        </Box>
      );
    }

    return (
      <Box sx={{ textAlign: 'center' }}>
        {/* Main Value */}
        <Typography
          variant={getValueFontSize()}
          component="div"
          fontWeight={700}
          color={`${color}.main`}
          sx={{ mb: 1 }}
        >
          {formatValue(data.value)}
        </Typography>

        {/* Trend Indicator */}
        {showTrend && data.previousValue && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.5,
              mb: showProgress ? 2 : 0,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                color: getTrendColor(),
              }}
            >
              {getTrendIcon()}
            </Box>
            <Typography
              variant="body2"
              color={getTrendColor()}
              fontWeight={500}
            >
              {trend.value.toFixed(1)}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              vs previous
            </Typography>
          </Box>
        )}

        {/* Progress Bar */}
        {showProgress && data.target && (
          <Box sx={{ mt: 2 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1,
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Progress to target
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {progress.toFixed(0)}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progress}
              color={color}
              sx={{
                height: 6,
                borderRadius: 3,
                backgroundColor: alpha(theme.palette[color].main, 0.1),
              }}
            />
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mt: 0.5,
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Current: {formatValue(data.value)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Target: {formatValue(data.target)}
              </Typography>
            </Box>
          </Box>
        )}

        {/* Target Chip */}
        {data.target && !showProgress && (
          <Box sx={{ mt: 1 }}>
            <Chip
              icon={<GpsFixed />}
              label={`Target: ${formatValue(data.target)}`}
              size="small"
              variant="outlined"
              color={progress >= 100 ? 'success' : 'default'}
            />
          </Box>
        )}
      </Box>
    );
  };

  return (
    <DashboardCard
      title={title}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      variant="outlined"
      size={size}
      headerColor={color}
      sx={{
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick
          ? {
              transform: 'translateY(-2px)',
              boxShadow: theme.shadows[4],
            }
          : {},
        transition: 'all 0.2s ease-in-out',
      }}
      onClick={onClick}
    >
      {renderContent()}
    </DashboardCard>
  );
};

export default KPIWidget;

// Specialized KPI variants
export const RevenueKPI: React.FC<Omit<KPIWidgetProps, 'color'>> = (props) => (
  <KPIWidget {...props} color="success" />
);

export const ConversionKPI: React.FC<Omit<KPIWidgetProps, 'color'>> = (props) => (
  <KPIWidget {...props} color="primary" />
);

export const CostKPI: React.FC<Omit<KPIWidgetProps, 'color'>> = (props) => (
  <KPIWidget {...props} color="warning" />
);

export const PerformanceKPI: React.FC<Omit<KPIWidgetProps, 'color'>> = (props) => (
  <KPIWidget {...props} color="info" />
);