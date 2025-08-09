import React from 'react';
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Button,
  IconButton,
  Chip,
  Stack,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  NavigateNext,
  Refresh,
  Settings,
  Add,
  FilterList,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: React.ReactNode;
}

export interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  status?: {
    label: string;
    color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  };
  onRefresh?: () => void;
  onSettings?: () => void;
  onAdd?: () => void;
  onFilter?: () => void;
  loading?: boolean;
  sx?: object;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  subtitle,
  breadcrumbs = [],
  actions,
  status,
  onRefresh,
  onSettings,
  onAdd,
  onFilter,
  loading = false,
  sx = {},
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();

  const handleBreadcrumbClick = (path: string) => {
    navigate(path);
  };

  const renderBreadcrumbs = () => {
    if (breadcrumbs.length === 0) return null;

    return (
      <Breadcrumbs
        separator={<NavigateNext fontSize="small" />}
        aria-label="breadcrumb"
        sx={{ mb: 1 }}
      >
        {breadcrumbs.map((item, index) => {
          const isLast = index === breadcrumbs.length - 1;
          
          if (isLast || !item.path) {
            return (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  color: isLast ? 'text.primary' : 'text.secondary',
                }}
              >
                {item.icon}
                <Typography
                  variant="body2"
                  color={isLast ? 'text.primary' : 'text.secondary'}
                  fontWeight={isLast ? 500 : 400}
                >
                  {item.label}
                </Typography>
              </Box>
            );
          }

          return (
            <Link
              key={index}
              component="button"
              variant="body2"
              onClick={() => handleBreadcrumbClick(item.path!)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                textDecoration: 'none',
                color: 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                  textDecoration: 'underline',
                },
              }}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </Breadcrumbs>
    );
  };

  const renderActions = () => {
    const defaultActions = [];

    if (onAdd) {
      defaultActions.push(
        <Button
          key="add"
          variant="contained"
          startIcon={<Add />}
          onClick={onAdd}
          size={isMobile ? 'small' : 'medium'}
        >
          {isMobile ? 'Add' : 'Add New'}
        </Button>
      );
    }

    if (onFilter) {
      defaultActions.push(
        <IconButton
          key="filter"
          onClick={onFilter}
          title="Filter"
          size={isMobile ? 'small' : 'medium'}
        >
          <FilterList />
        </IconButton>
      );
    }

    if (onRefresh) {
      defaultActions.push(
        <IconButton
          key="refresh"
          onClick={onRefresh}
          disabled={loading}
          title="Refresh"
          size={isMobile ? 'small' : 'medium'}
        >
          <Refresh sx={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
        </IconButton>
      );
    }

    if (onSettings) {
      defaultActions.push(
        <IconButton
          key="settings"
          onClick={onSettings}
          title="Settings"
          size={isMobile ? 'small' : 'medium'}
        >
          <Settings />
        </IconButton>
      );
    }

    return (
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={{
          flexShrink: 0,
        }}
      >
        {actions}
        {defaultActions}
      </Stack>
    );
  };

  return (
    <Box
      sx={{
        mb: 3,
        ...sx,
      }}
    >
      {renderBreadcrumbs()}
      
      <Box
        sx={{
          display: 'flex',
          alignItems: isMobile ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          flexDirection: isMobile ? 'column' : 'row',
          gap: isMobile ? 2 : 1,
        }}
      >
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: subtitle ? 0.5 : 0,
            }}
          >
            <Typography
              variant={isMobile ? 'h5' : 'h4'}
              component="h1"
              fontWeight={600}
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </Typography>
            
            {status && (
              <Chip
                label={status.label}
                color={status.color}
                size="small"
                variant="outlined"
              />
            )}
          </Box>
          
          {subtitle && (
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        {renderActions()}
      </Box>
    </Box>
  );
};

export default DashboardHeader;

// CSS for refresh animation
const globalStyles = `
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;

// Inject global styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = globalStyles;
  document.head.appendChild(styleSheet);
}