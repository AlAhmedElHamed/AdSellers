import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { UserRoleType, canAccessDashboard } from '../../types/auth';

interface RequireRoleProps {
  role: UserRoleType;
  children: React.ReactNode;
  fallbackPath?: string;
}

const RequireRole: React.FC<RequireRoleProps> = ({
  role,
  children,
  fallbackPath = '/unauthorized',
}) => {
  const { user } = useAuth();
  const location = useLocation();

  // Check if user has access to the required role/dashboard
  if (!user || !canAccessDashboard(user.role as UserRoleType, role)) {
    return (
      <Navigate
        to={fallbackPath}
        state={{ from: location, requiredRole: role }}
        replace
      />
    );
  }

  // All checks passed, render the protected content
  return <>{children}</>;
};

export default RequireRole;