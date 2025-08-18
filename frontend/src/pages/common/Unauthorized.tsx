import React from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  Paper,
  Stack,
} from '@mui/material';
import {
  Lock,
  ArrowBack,
  Home,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

const Unauthorized: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  
  const from = (location.state as any)?.from?.pathname || '/';

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleGoHome = () => {
    // Navigate to appropriate dashboard based on user role
    if (user?.role) {
      const roleRedirectMap: Record<string, string> = {
        super_admin: '/superadmin/overview',
        admin: '/admin/overview',
        tech_support: '/support/overview',
        agency: '/agency/overview',
        media_buyer: '/mediabuyer/campaigns',
      };
      
      const redirectPath = roleRedirectMap[user.role] || '/';
      navigate(redirectPath);
    } else {
      navigate('/');
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 8 }}>
      <Paper
        elevation={3}
        sx={{
          p: 6,
          textAlign: 'center',
          borderRadius: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
          }}
        >
          {/* Icon */}
          <Box
            sx={{
              width: 120,
              height: 120,
              borderRadius: '50%',
              bgcolor: 'error.light',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
            }}
          >
            <Lock sx={{ fontSize: 60, color: 'error.contrastText' }} />
          </Box>

          {/* Title */}
          <Typography
            variant="h3"
            component="h1"
            fontWeight="bold"
            color="error.main"
            gutterBottom
          >
            Access Denied
          </Typography>

          {/* Description */}
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ maxWidth: 500, mb: 2 }}
          >
            You don't have permission to access this page.
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 600 }}
          >
            The page you're trying to access requires specific permissions that your current role doesn't have. 
            If you believe this is an error, please contact your administrator.
          </Typography>

          {/* User Info */}
          {user && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                bgcolor: 'background.default',
                borderRadius: 1,
                border: 1,
                borderColor: 'divider',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Current user: <strong>{user.name}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Role: <strong>{user.role ? user.role.replace('_', ' ').toUpperCase() : 'Unknown'}</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Attempted to access: <strong>{from}</strong>
              </Typography>
            </Box>
          )}

          {/* Actions */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={handleGoBack}
              size="large"
            >
              Go Back
            </Button>
            <Button
              variant="contained"
              startIcon={<Home />}
              onClick={handleGoHome}
              size="large"
            >
              Go to Dashboard
            </Button>
          </Stack>

          {/* Help Text */}
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ mt: 4, maxWidth: 500 }}
          >
            If you need access to this feature, please contact your system administrator 
            or submit a support request through the help center.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Unauthorized;