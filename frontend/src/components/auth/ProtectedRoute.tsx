import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import { useAuthStore } from '../../stores/authStore';
import { UserRoleType, hasPermission, canAccessDashboard } from '../../types/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRoleType[];
  requiredPermissions?: string[];
  requiresDashboardAccess?: UserRoleType;
  fallbackPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles,
  requiredPermissions,
  requiresDashboardAccess,
  fallbackPath = '/auth/login',
}) => {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();

  // Debug logging
  console.log('🔐 ProtectedRoute Debug:', {
    path: location.pathname,
    isAuthenticated,
    isLoading,
    user: user ? { email: user.email, role: user.role } : null,
    requiredRoles,
    requiredPermissions,
    requiresDashboardAccess
  });

  // Force authentication check for notifications routes
  if (location.pathname.includes('/notifications') && !isLoading) {
    console.log('🔔 Notifications route detected, forcing auth check...');
    
    // If we have a token but no user, try to refresh auth state
    const token = localStorage.getItem('accessToken');
    if (token && !user && isAuthenticated) {
      console.log('⚠️ Token exists but no user data, this may cause redirect issues');
    }
  }



  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          gap: 2,
        }}
      >
        <CircularProgress size={48} />
        <Typography variant="body1" color="text.secondary">
          Loading...
        </Typography>
      </Box>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    console.log('🚫 Authentication failed, redirecting to login:', {
      isAuthenticated,
      hasUser: !!user,
      path: location.pathname,
      fallbackPath
    });
    return (
      <Navigate
        to={fallbackPath}
        state={{ from: location }}
        replace
      />
    );
  }

  // Check role-based access
  if (requiredRoles && !requiredRoles.includes(user.role as UserRoleType)) {
    return (
      <Navigate
        to="/unauthorized"
        state={{ from: location }}
        replace
      />
    );
  }

  // Check permission-based access
  if (requiredPermissions) {
    const hasRequiredPermissions = requiredPermissions.every(permission =>
      hasPermission(user.role as UserRoleType, permission)
    );
    
    if (!hasRequiredPermissions) {
      return (
        <Navigate
          to="/unauthorized"
          state={{ from: location }}
          replace
        />
      );
    }
  }

  // Check dashboard access
  if (requiresDashboardAccess && !canAccessDashboard(user.role as UserRoleType, requiresDashboardAccess)) {
    return (
      <Navigate
        to="/unauthorized"
        state={{ from: location }}
        replace
      />
    );
  }

  // All checks passed, render the protected content
  return <>{children}</>;
};

export default ProtectedRoute;