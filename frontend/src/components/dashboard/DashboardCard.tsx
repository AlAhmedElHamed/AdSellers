import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardActions,
  Typography,
  Box,
  IconButton,
  Skeleton,
  useTheme,
  alpha,
} from '@mui/material';
import {
  MoreVert,
  Refresh,
  Fullscreen,
  GetApp,
} from '@mui/icons-material';

export interface DashboardCardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  loading?: boolean;
  error?: string | null;
  onRefresh?: () => void;
  onExport?: () => void;
  onFullscreen?: () => void;
  onMenuClick?: () => void;
  variant?: 'default' | 'outlined' | 'elevated';
  size?: 'small' | 'medium' | 'large';
  headerColor?: 'default' | 'primary' | 'secondary';
  sx?: object;
}

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  subtitle,
  children,
  actions,
  loading = false,
  error = null,
  onRefresh,
  onExport,
  onFullscreen,
  onMenuClick,
  variant = 'default',
  size = 'medium',
  headerColor = 'default',
  sx = {},
}) => {
  const theme = useTheme();

  const getCardStyles = () => {
    const baseStyles = {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      transition: 'all 0.2s ease-in-out',
    };

    switch (variant) {
      case 'outlined':
        return {
          ...baseStyles,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: 'none',
        };
      case 'elevated':
        return {
          ...baseStyles,
          boxShadow: theme.shadows[4],
          '&:hover': {
            boxShadow: theme.shadows[8],
          },
        };
      default:
        return {
          ...baseStyles,
          boxShadow: theme.shadows[1],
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

  const getHeaderStyles = () => {
    if (headerColor === 'default') return {};
    
    return {
      backgroundColor: alpha(theme.palette[headerColor].main, 0.1),
      borderBottom: `1px solid ${alpha(theme.palette[headerColor].main, 0.2)}`,
      '& .MuiCardHeader-title': {
        color: theme.palette[headerColor].main,
      },
    };
  };

  const renderActions = () => {
    const defaultActions = [];
    
    if (onRefresh) {
      defaultActions.push(
        <IconButton
          key="refresh"
          size="small"
          onClick={onRefresh}
          title="Refresh"
        >
          <Refresh />
        </IconButton>
      );
    }
    
    if (onExport) {
      defaultActions.push(
        <IconButton
          key="export"
          size="small"
          onClick={onExport}
          title="Export"
        >
          <GetApp />
        </IconButton>
      );
    }
    
    if (onFullscreen) {
      defaultActions.push(
        <IconButton
          key="fullscreen"
          size="small"
          onClick={onFullscreen}
          title="Fullscreen"
        >
          <Fullscreen />
        </IconButton>
      );
    }
    
    if (onMenuClick) {
      defaultActions.push(
        <IconButton
          key="menu"
          size="small"
          onClick={onMenuClick}
          title="More options"
        >
          <MoreVert />
        </IconButton>
      );
    }

    return (
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        {actions}
        {defaultActions}
      </Box>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <Box sx={{ p: getContentPadding() }}>
          <Skeleton variant="rectangular" height={200} />
        </Box>
      );
    }

    if (error) {
      return (
        <Box
          sx={{
            p: getContentPadding(),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 200,
            color: 'error.main',
            textAlign: 'center',
          }}
        >
          <Typography variant="body2">
            {error}
          </Typography>
        </Box>
      );
    }

    return children;
  };

  return (
    <Card sx={{ ...getCardStyles(), ...sx }}>
      {(title || subtitle || actions || onRefresh || onExport || onFullscreen || onMenuClick) && (
        <CardHeader
          title={title && (
            <Typography
              variant={size === 'small' ? 'subtitle1' : 'h6'}
              component="h2"
              fontWeight={600}
            >
              {title}
            </Typography>
          )}
          subheader={subtitle && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5 }}
            >
              {subtitle}
            </Typography>
          )}
          action={renderActions()}
          sx={{
            pb: 1,
            ...getHeaderStyles(),
          }}
        />
      )}
      
      <CardContent
        sx={{
          flexGrow: 1,
          p: getContentPadding(),
          '&:last-child': {
            pb: getContentPadding(),
          },
        }}
      >
        {renderContent()}
      </CardContent>
    </Card>
  );
};

export default DashboardCard;

// Specialized card variants
export const MetricCard: React.FC<Omit<DashboardCardProps, 'variant'>> = (props) => (
  <DashboardCard {...props} variant="outlined" size="small" />
);

export const ChartCard: React.FC<Omit<DashboardCardProps, 'variant'>> = (props) => (
  <DashboardCard {...props} variant="elevated" />
);

export const WidgetCard: React.FC<Omit<DashboardCardProps, 'variant'>> = (props) => (
  <DashboardCard {...props} variant="default" />
);