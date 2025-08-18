import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  IconButton,
  Chip,
  Skeleton,
  useTheme,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  MoreVert,
  Info,
} from '@mui/icons-material';

export interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    label?: string;
    period?: string;
  };
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  loading?: boolean;
  onClick?: () => void;
  onMenuClick?: () => void;
  variant?: 'default' | 'outlined' | 'gradient';
  size?: 'small' | 'medium' | 'large';
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = 'primary',
  loading = false,
  onClick,
  onMenuClick,
  variant = 'default',
  size = 'medium',
}) => {
  const theme = useTheme();

  const getTrendIcon = (trendValue: number) => {
    if (trendValue > 0) return <TrendingUp fontSize="small" />;
    if (trendValue < 0) return <TrendingDown fontSize="small" />;
    return <TrendingFlat fontSize="small" />;
  };

  const getTrendColor = (trendValue: number) => {
    if (trendValue > 0) return 'success.main';
    if (trendValue < 0) return 'error.main';
    return 'text.secondary';
  };

  const formatTrendValue = (trendValue: number) => {
    const sign = trendValue > 0 ? '+' : '';
    return `${sign}${trendValue.toFixed(1)}%`;
  };

  const getCardStyles = () => {
    const baseStyles = {
      height: '100%',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'all 0.2s ease-in-out',
      '&:hover': onClick
        ? {
            transform: 'translateY(-2px)',
            boxShadow: theme.shadows[4],
          }
        : {},
    };

    switch (variant) {
      case 'outlined':
        return {
          ...baseStyles,
          border: `2px solid ${theme.palette[color].main}`,
          backgroundColor: 'transparent',
        };
      case 'gradient':
        return {
          ...baseStyles,
          background: `linear-gradient(135deg, ${theme.palette[color].main} 0%, ${theme.palette[color].dark} 100%)`,
          color: theme.palette[color].contrastText,
        };
      default:
        return {
          ...baseStyles,
          backgroundColor: variant === 'gradient' ? undefined : 'background.paper',
        };
    }
  };

  const getContentPadding = () => {
    switch (size) {
      case 'small':
        return 2;
      case 'large':
        return 4;
      default:
        return 3;
    }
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

  if (loading) {
    return (
      <Card sx={getCardStyles()}>
        <CardContent sx={{ p: getContentPadding() }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Skeleton variant="text" width={120} height={24} />
            <Skeleton variant="circular" width={24} height={24} />
          </Box>
          <Skeleton variant="text" width={80} height={48} sx={{ mb: 1 }} />
          <Skeleton variant="text" width={100} height={20} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={getCardStyles()} onClick={onClick}>
      <CardContent sx={{ p: getContentPadding() }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {icon && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  backgroundColor:
                    variant === 'gradient'
                      ? 'rgba(255, 255, 255, 0.2)'
                      : `${color}.light`,
                  color:
                    variant === 'gradient'
                      ? 'inherit'
                      : `${color}.main`,
                }}
              >
                {icon}
              </Box>
            )}
            <Typography
              variant={size === 'small' ? 'body2' : 'subtitle1'}
              color={variant === 'gradient' ? 'inherit' : 'text.secondary'}
              fontWeight={500}
            >
              {title}
            </Typography>
          </Box>
          {onMenuClick && (
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onMenuClick();
              }}
              sx={{
                color: variant === 'gradient' ? 'inherit' : 'text.secondary',
              }}
            >
              <MoreVert />
            </IconButton>
          )}
        </Box>

        {/* Value */}
        <Typography
          variant={getValueFontSize()}
          component="div"
          fontWeight="bold"
          color={variant === 'gradient' ? 'inherit' : 'text.primary'}
          sx={{ mb: 1 }}
        >
          {typeof value === 'number' ? value.toLocaleString() : value}
        </Typography>

        {/* Subtitle and Trend */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          {subtitle && (
            <Typography
              variant={size === 'small' ? 'caption' : 'body2'}
              color={variant === 'gradient' ? 'inherit' : 'text.secondary'}
              sx={{ opacity: variant === 'gradient' ? 0.8 : 1 }}
            >
              {subtitle}
            </Typography>
          )}
          
          {trend && (
            <Chip
              icon={getTrendIcon(trend.value)}
              label={
                <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Typography variant="caption" fontWeight="medium" component="span">
                    {formatTrendValue(trend.value)}
                  </Typography>
                  {trend.label && (
                    <Typography variant="caption" component="span">
                      {trend.label}
                    </Typography>
                  )}
                </Box>
              }
              size={size === 'small' ? 'small' : 'medium'}
              sx={{
                backgroundColor:
                  variant === 'gradient'
                    ? 'rgba(255, 255, 255, 0.2)'
                    : 'transparent',
                color: variant === 'gradient' ? 'inherit' : getTrendColor(trend.value),
                border: variant === 'gradient' ? 'none' : `1px solid ${getTrendColor(trend.value)}`,
                '& .MuiChip-icon': {
                  color: 'inherit',
                },
              }}
            />
          )}
        </Box>

        {/* Period */}
        {trend?.period && (
          <Typography
            variant="caption"
            color={variant === 'gradient' ? 'inherit' : 'text.disabled'}
            sx={{
              mt: 1,
              display: 'block',
              opacity: variant === 'gradient' ? 0.7 : 1,
            }}
          >
            {trend.period}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default StatsCard;