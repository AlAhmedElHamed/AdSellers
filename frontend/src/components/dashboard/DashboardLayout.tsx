import React from 'react';
import {
  Box,
  Fade,
  LinearProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import DashboardHeader, { DashboardHeaderProps } from './DashboardHeader';
import DashboardGrid from './DashboardGrid';
import { useTheme } from '@mui/material/styles';

export interface DashboardLayoutProps {
  children: React.ReactNode;
  header?: DashboardHeaderProps;
  loading?: boolean;
  error?: string | null;
  onErrorClose?: () => void;
  spacing?: number;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  disableGutters?: boolean;
  sx?: object;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  header,
  loading = false,
  error = null,
  onErrorClose,
  spacing = 3,
  maxWidth = 'xl',
  disableGutters = false,
  sx = {},
}) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: theme.palette.background.default,
        ...sx,
      }}
    >
      {/* Loading Progress Bar */}
      {loading && (
        <LinearProgress
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: theme.zIndex.appBar + 1,
          }}
        />
      )}

      {/* Dashboard Header */}
      {header && (
        <DashboardGrid
          spacing={0}
          maxWidth={maxWidth}
          disableGutters={disableGutters}
        >
          <DashboardHeader {...header} loading={loading} />
        </DashboardGrid>
      )}

      {/* Main Content */}
      <Fade in={!loading} timeout={300}>
        <Box>
          <DashboardGrid
            spacing={spacing}
            maxWidth={maxWidth}
            disableGutters={disableGutters}
          >
            {children}
          </DashboardGrid>
        </Box>
      </Fade>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={onErrorClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={onErrorClose}
          severity="error"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default DashboardLayout;

// Specialized layout variants
export interface MetricsDashboardLayoutProps extends Omit<DashboardLayoutProps, 'spacing'> {
  compactSpacing?: boolean;
}

export const MetricsDashboardLayout: React.FC<MetricsDashboardLayoutProps> = ({
  compactSpacing = false,
  ...props
}) => (
  <DashboardLayout {...props} spacing={compactSpacing ? 2 : 3} />
);

export interface AnalyticsDashboardLayoutProps extends Omit<DashboardLayoutProps, 'maxWidth'> {
  fullWidth?: boolean;
}

export const AnalyticsDashboardLayout: React.FC<AnalyticsDashboardLayoutProps> = ({
  fullWidth = false,
  ...props
}) => (
  <DashboardLayout {...props} maxWidth={fullWidth ? false : 'xl'} />
);

export interface CompactDashboardLayoutProps extends Omit<DashboardLayoutProps, 'spacing' | 'maxWidth'> {}

export const CompactDashboardLayout: React.FC<CompactDashboardLayoutProps> = (props) => (
  <DashboardLayout {...props} spacing={2} maxWidth="lg" />
);