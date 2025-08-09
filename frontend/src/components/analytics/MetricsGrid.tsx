import React from 'react';
import {
  Box,
  Typography,
  Skeleton,
  Alert,
} from '@mui/material';
import { DashboardGridItem, dashboardBreakpoints } from '../dashboard';
import KPIWidget, { KPIData } from './KPIWidget';

export interface MetricDefinition {
  id: string;
  title: string;
  data: KPIData;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  showProgress?: boolean;
  showTrend?: boolean;
  onClick?: () => void;
}

export interface MetricsGridProps {
  title?: string;
  metrics: MetricDefinition[];
  loading?: boolean;
  error?: string | null;
  columns?: 2 | 3 | 4 | 6;
  size?: 'small' | 'medium' | 'large';
  onRefresh?: () => void;
  onMetricClick?: (metricId: string) => void;
}

const MetricsGrid: React.FC<MetricsGridProps> = ({
  title,
  metrics,
  loading = false,
  error = null,
  columns = 4,
  size = 'medium',
  onRefresh,
  onMetricClick,
}) => {
  const getGridBreakpoints = () => {
    switch (columns) {
      case 2:
        return dashboardBreakpoints.halfWidth;
      case 3:
        return dashboardBreakpoints.thirdWidth;
      case 6:
        return dashboardBreakpoints.statsCard;
      default:
        return dashboardBreakpoints.quarterWidth;
    }
  };

  const renderLoadingSkeletons = () => {
    const skeletonCount = Math.min(columns, 8);
    return Array.from({ length: skeletonCount }, (_, index) => (
      <DashboardGridItem key={`skeleton-${index}`} {...getGridBreakpoints()}>
        <Box
          sx={{
            p: 3,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            textAlign: 'center',
          }}
        >
          <Skeleton variant="text" width={120} height={24} sx={{ mb: 2, mx: 'auto' }} />
          <Skeleton variant="text" width={80} height={48} sx={{ mb: 1, mx: 'auto' }} />
          <Skeleton variant="text" width={100} height={20} sx={{ mx: 'auto' }} />
        </Box>
      </DashboardGridItem>
    ));
  };

  const renderError = () => (
    <DashboardGridItem xs={12}>
      <Alert
        severity="error"
        action={
          onRefresh && (
            <Box
              component="button"
              onClick={onRefresh}
              sx={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Retry
            </Box>
          )
        }
      >
        {error}
      </Alert>
    </DashboardGridItem>
  );

  const renderMetrics = () => {
    if (metrics.length === 0) {
      return (
        <DashboardGridItem xs={12}>
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              color: 'text.secondary',
            }}
          >
            <Typography variant="body1">
              No metrics available
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              Metrics will appear here once data is available
            </Typography>
          </Box>
        </DashboardGridItem>
      );
    }

    return metrics.map((metric) => (
      <DashboardGridItem key={metric.id} {...getGridBreakpoints()}>
        <KPIWidget
          title={metric.title}
          data={metric.data}
          color={metric.color}
          size={size}
          showProgress={metric.showProgress}
          showTrend={metric.showTrend}
          onClick={
            metric.onClick ||
            (onMetricClick ? () => onMetricClick(metric.id) : undefined)
          }
          onRefresh={onRefresh}
        />
      </DashboardGridItem>
    ));
  };

  return (
    <>
      {title && (
        <DashboardGridItem xs={12}>
          <Typography
            variant="h6"
            component="h2"
            fontWeight={600}
            sx={{ mb: 2 }}
          >
            {title}
          </Typography>
        </DashboardGridItem>
      )}

      {loading && renderLoadingSkeletons()}
      {error && !loading && renderError()}
      {!loading && !error && renderMetrics()}
    </>
  );
};

export default MetricsGrid;

// Predefined metric grid configurations
export const CampaignMetricsGrid: React.FC<Omit<MetricsGridProps, 'title' | 'columns'>> = (props) => (
  <MetricsGrid {...props} title="Campaign Performance" columns={4} />
);

export const RevenueMetricsGrid: React.FC<Omit<MetricsGridProps, 'title' | 'columns'>> = (props) => (
  <MetricsGrid {...props} title="Revenue Metrics" columns={3} />
);

export const OverviewMetricsGrid: React.FC<Omit<MetricsGridProps, 'title' | 'columns'>> = (props) => (
  <MetricsGrid {...props} title="Overview" columns={6} />
);

export const CompactMetricsGrid: React.FC<Omit<MetricsGridProps, 'size' | 'columns'>> = (props) => (
  <MetricsGrid {...props} size="small" columns={6} />
);