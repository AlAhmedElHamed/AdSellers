import React from 'react';
import {
  Box,
  Typography,
  LinearProgress,
  CircularProgress,
  Chip,
  Stack,
  useTheme,
  alpha,
} from '@mui/material';
import {
  CheckCircle,
  Warning,
  Error,
  Info,
  TrendingUp,
  TrendingDown,
  Speed,
} from '@mui/icons-material';
import { DashboardCard } from '../dashboard';

export type PerformanceStatus = 'excellent' | 'good' | 'warning' | 'poor' | 'critical';
export type IndicatorType = 'linear' | 'circular' | 'gauge' | 'status';

export interface PerformanceData {
  current: number;
  target?: number;
  benchmark?: number;
  unit?: string;
  label?: string;
  status?: PerformanceStatus;
}

export interface PerformanceIndicatorProps {
  title: string;
  subtitle?: string;
  data: PerformanceData;
  type?: IndicatorType;
  loading?: boolean;
  error?: string | null;
  size?: 'small' | 'medium' | 'large';
  showValue?: boolean;
  showTarget?: boolean;
  showBenchmark?: boolean;
  onClick?: () => void;
  onRefresh?: () => void;
}

const PerformanceIndicator: React.FC<PerformanceIndicatorProps> = ({
  title,
  subtitle,
  data,
  type = 'linear',
  loading = false,
  error = null,
  size = 'medium',
  showValue = true,
  showTarget = true,
  showBenchmark = false,
  onClick,
  onRefresh,
}) => {
  const theme = useTheme();

  const getStatusConfig = (status: PerformanceStatus) => {
    const configs = {
      excellent: {
        color: 'success',
        icon: <CheckCircle />,
        label: 'Excellent',
        bgColor: theme.palette.success.main,
      },
      good: {
        color: 'info',
        icon: <TrendingUp />,
        label: 'Good',
        bgColor: theme.palette.info.main,
      },
      warning: {
        color: 'warning',
        icon: <Warning />,
        label: 'Needs Attention',
        bgColor: theme.palette.warning.main,
      },
      poor: {
        color: 'error',
        icon: <TrendingDown />,
        label: 'Poor',
        bgColor: theme.palette.error.main,
      },
      critical: {
        color: 'error',
        icon: <Error />,
        label: 'Critical',
        bgColor: theme.palette.error.dark,
      },
    };
    return configs[status];
  };

  const calculateProgress = (): number => {
    if (!data.target || data.target === 0) return 0;
    return Math.min((data.current / data.target) * 100, 100);
  };

  const formatValue = (value: number): string => {
    const unit = data.unit || '';
    if (unit === '%') {
      return `${value.toFixed(1)}%`;
    }
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M${unit}`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K${unit}`;
    }
    return `${value.toFixed(1)}${unit}`;
  };

  const getProgressColor = (): 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' => {
    if (data.status) {
      const statusConfig = getStatusConfig(data.status);
      return statusConfig.color as any;
    }
    
    const progress = calculateProgress();
    if (progress >= 90) return 'success';
    if (progress >= 70) return 'info';
    if (progress >= 50) return 'warning';
    return 'error';
  };

  const renderLinearIndicator = () => {
    const progress = calculateProgress();
    const progressColor = getProgressColor();

    return (
      <Box>
        {showValue && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="h5" fontWeight={600}>
              {formatValue(data.current)}
            </Typography>
            {showTarget && data.target && (
              <Typography variant="body2" color="text.secondary">
                Target: {formatValue(data.target)}
              </Typography>
            )}
          </Box>
        )}
        
        <LinearProgress
          variant="determinate"
          value={progress}
          color={progressColor}
          sx={{
            height: size === 'small' ? 6 : size === 'large' ? 12 : 8,
            borderRadius: 4,
            backgroundColor: alpha(theme.palette[progressColor].main, 0.1),
          }}
        />
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
          <Typography variant="caption" color="text.secondary">
            {progress.toFixed(0)}% of target
          </Typography>
          {showBenchmark && data.benchmark && (
            <Typography variant="caption" color="text.secondary">
              Benchmark: {formatValue(data.benchmark)}
            </Typography>
          )}
        </Box>
      </Box>
    );
  };

  const renderCircularIndicator = () => {
    const progress = calculateProgress();
    const progressColor = getProgressColor();
    const circularSize = size === 'small' ? 80 : size === 'large' ? 120 : 100;

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box sx={{ position: 'relative', display: 'inline-flex', mb: 2 }}>
          <CircularProgress
            variant="determinate"
            value={progress}
            size={circularSize}
            thickness={4}
            color={progressColor}
          />
          <Box
            sx={{
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}
          >
            {showValue && (
              <Typography
                variant={size === 'small' ? 'body2' : 'h6'}
                component="div"
                color="text.primary"
                fontWeight={600}
              >
                {formatValue(data.current)}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {progress.toFixed(0)}%
            </Typography>
          </Box>
        </Box>
        
        {showTarget && data.target && (
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Target: {formatValue(data.target)}
          </Typography>
        )}
      </Box>
    );
  };

  const renderGaugeIndicator = () => {
    const progress = calculateProgress();
    const progressColor = getProgressColor();
    
    return (
      <Box sx={{ textAlign: 'center' }}>
        <Box sx={{ mb: 2 }}>
          <Speed
            sx={{
              fontSize: size === 'small' ? 48 : size === 'large' ? 72 : 60,
              color: `${progressColor}.main`,
              transform: `rotate(${(progress / 100) * 180 - 90}deg)`,
              transition: 'transform 0.5s ease-in-out',
            }}
          />
        </Box>
        
        {showValue && (
          <Typography variant="h5" fontWeight={600} sx={{ mb: 1 }}>
            {formatValue(data.current)}
          </Typography>
        )}
        
        <Typography variant="body2" color="text.secondary">
          {progress.toFixed(0)}% of target
        </Typography>
      </Box>
    );
  };

  const renderStatusIndicator = () => {
    if (!data.status) return null;
    
    const statusConfig = getStatusConfig(data.status);
    
    return (
      <Box sx={{ textAlign: 'center' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: size === 'small' ? 48 : size === 'large' ? 72 : 60,
              height: size === 'small' ? 48 : size === 'large' ? 72 : 60,
              borderRadius: '50%',
              backgroundColor: alpha(statusConfig.bgColor, 0.1),
              color: statusConfig.bgColor,
              fontSize: size === 'small' ? 24 : size === 'large' ? 36 : 30,
            }}
          >
            {statusConfig.icon}
          </Box>
        </Box>
        
        <Chip
          label={statusConfig.label}
          color={statusConfig.color as any}
          variant="outlined"
          size={size === 'small' ? 'small' : 'medium'}
          sx={{ mb: 1 }}
        />
        
        {showValue && (
          <Typography variant="h6" fontWeight={600}>
            {formatValue(data.current)}
          </Typography>
        )}
      </Box>
    );
  };

  const renderIndicator = () => {
    switch (type) {
      case 'circular':
        return renderCircularIndicator();
      case 'gauge':
        return renderGaugeIndicator();
      case 'status':
        return renderStatusIndicator();
      default:
        return renderLinearIndicator();
    }
  };

  return (
    <DashboardCard
      title={title}
      subtitle={subtitle}
      loading={loading}
      error={error}
      onRefresh={onRefresh}
      size={size}
      onClick={onClick}
    >
      {renderIndicator()}
    </DashboardCard>
  );
};

export default PerformanceIndicator;