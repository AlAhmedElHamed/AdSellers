import React from 'react';
import {
  Grid,
  Box,
  Container,
  useTheme,
  useMediaQuery,
} from '@mui/material';

export interface DashboardGridProps {
  children: React.ReactNode;
  spacing?: number;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  disableGutters?: boolean;
  sx?: object;
}

const DashboardGrid: React.FC<DashboardGridProps> = ({
  children,
  spacing = 3,
  maxWidth = 'xl',
  disableGutters = false,
  sx = {},
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Container
      maxWidth={maxWidth}
      disableGutters={disableGutters}
      sx={{
        py: 3,
        px: isMobile ? 2 : 3,
        ...sx,
      }}
    >
      <Grid container spacing={spacing}>
        {children}
      </Grid>
    </Container>
  );
};

export default DashboardGrid;

// Grid Item wrapper for consistent spacing
export interface DashboardGridItemProps {
  children: React.ReactNode;
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  sx?: object;
}

export const DashboardGridItem: React.FC<DashboardGridItemProps> = ({
  children,
  xs = 12,
  sm,
  md,
  lg,
  xl,
  sx = {},
}) => {
  return (
    <Grid item xs={xs} sm={sm} md={md} lg={lg} xl={xl} sx={sx}>
      {children}
    </Grid>
  );
};

// Responsive breakpoint configurations for common dashboard layouts
export const dashboardBreakpoints = {
  // Full width components
  fullWidth: {
    xs: 12,
  },
  
  // Two column layout
  halfWidth: {
    xs: 12,
    md: 6,
  },
  
  // Three column layout
  thirdWidth: {
    xs: 12,
    sm: 6,
    lg: 4,
  },
  
  // Four column layout
  quarterWidth: {
    xs: 12,
    sm: 6,
    md: 4,
    lg: 3,
  },
  
  // Stats cards layout
  statsCard: {
    xs: 12,
    sm: 6,
    md: 3,
  },
  
  // Chart containers
  chartLarge: {
    xs: 12,
    lg: 8,
  },
  
  chartMedium: {
    xs: 12,
    md: 6,
    lg: 4,
  },
  
  chartSmall: {
    xs: 12,
    sm: 6,
    md: 4,
    lg: 3,
  },
  
  // Sidebar layout
  mainContent: {
    xs: 12,
    lg: 8,
  },
  
  sidebar: {
    xs: 12,
    lg: 4,
  },
};