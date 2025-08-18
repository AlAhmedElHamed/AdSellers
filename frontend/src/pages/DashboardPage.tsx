import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useAuth, useCurrentUser, useLogout } from '../hooks/useAuth';
import { UserRoleType } from '../types/auth';

export const DashboardPage: React.FC = () => {
  const { user, isAuthenticated, isLoading, userRole, canAccessDashboard } = useAuth();
  const { data: currentUser, isLoading: isUserLoading, error: userError } = useCurrentUser();
  const logoutMutation = useLogout();
  
  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };
  
  if (isLoading || isUserLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }
  
  if (!isAuthenticated || !user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          You are not authenticated. Please log in.
        </Alert>
      </Box>
    );
  }
  
  if (userError) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          Error loading user data: {userError.message}
        </Alert>
      </Box>
    );
  }
  
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'error';
      case 'admin':
        return 'warning';
      case 'tech_support':
        return 'info';
      case 'agency':
        return 'success';
      case 'media_buyer':
        return 'primary';
      default:
        return 'default';
    }
  };
  
  const getAvailableDashboards = (): UserRoleType[] => {
    const dashboards: UserRoleType[] = [];
    const roles: UserRoleType[] = ['super_admin', 'admin', 'tech_support', 'agency', 'media_buyer'];
    
    roles.forEach(role => {
      if (canAccessDashboard(role)) {
        dashboards.push(role);
      }
    });
    
    return dashboards;
  };
  
  const availableDashboards = getAvailableDashboards();
  
  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h4" component="h1">
                  Welcome to AdSellers Dashboard
                </Typography>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                >
                  {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                </Button>
              </Box>
              
              <Alert severity="success" sx={{ mb: 2 }}>
                Authentication integration is working successfully!
              </Alert>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                User Information
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Name
                </Typography>
                <Typography variant="body1">
                  {currentUser?.name || user.name}
                </Typography>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Email
                </Typography>
                <Typography variant="body1">
                  {currentUser?.email || user.email}
                </Typography>
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Role
                </Typography>
                <Chip
                  label={currentUser?.role || user.role}
                  color={getRoleColor(currentUser?.role || user.role)}
                  size="small"
                />
              </Box>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  User ID
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                  {currentUser?.id || user.id}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Available Dashboards
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Based on your role, you can access the following dashboards:
              </Typography>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {availableDashboards.map((dashboard) => (
                  <Chip
                    key={dashboard}
                    label={dashboard.replace('_', ' ').toUpperCase()}
                    color={getRoleColor(dashboard)}
                    variant="outlined"
                  />
                ))}
              </Box>
              
              {availableDashboards.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No dashboards available for your role.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Authentication Status
              </Typography>
              
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      ✓
                    </Typography>
                    <Typography variant="body2">
                      Authenticated
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      ✓
                    </Typography>
                    <Typography variant="body2">
                      Token Valid
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      ✓
                    </Typography>
                    <Typography variant="body2">
                      API Connected
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      ✓
                    </Typography>
                    <Typography variant="body2">
                      Role-Based Access
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;