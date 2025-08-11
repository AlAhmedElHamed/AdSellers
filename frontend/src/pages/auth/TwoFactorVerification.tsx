import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Container,
  Link,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { AuthService } from '../../services/authService';
import { useAuthStore } from '../../stores/authStore';

// Validation schema
const twoFactorSchema = z.object({
  twoFactorCode: z.string().min(6, '2FA code must be 6 digits').max(8, '2FA code must be 6-8 characters'),
});

type TwoFactorFormData = z.infer<typeof twoFactorSchema>;

interface LocationState {
  email: string;
  password: string;
  tempToken?: string;
}

export const TwoFactorVerification: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const { login } = useAuthStore();
  
  const state = location.state as LocationState;
  
  // Redirect if no state (direct access)
  useEffect(() => {
    if (!state?.email || !state?.password) {
      navigate('/auth/login', { replace: true });
    }
  }, [state, navigate]);
  
  // Cooldown timer for resend
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TwoFactorFormData>({
    resolver: zodResolver(twoFactorSchema),
  });
  
  const verifyMutation = useMutation({
    mutationFn: async (data: TwoFactorFormData) => {
      const response = await AuthService.login({
        email: state.email,
        password: state.password,
        twoFactorCode: data.twoFactorCode,
      });
      return response;
    },
    onSuccess: (data) => {
      login(data.user, data.accessToken, data.refreshToken);
      setSuccess('2FA verification successful! Redirecting...');
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 1000);
    },
    onError: (err: any) => {
      const errorMessage = err.response?.data?.message || err.message || '2FA verification failed';
      setError(errorMessage);
      reset();
    },
  });
  
  const resendMutation = useMutation({
    mutationFn: async () => {
      // This would call a backend endpoint to resend 2FA code
      // For now, we'll just simulate it
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      setSuccess('2FA code resent successfully!');
      setResendCooldown(60); // 60 second cooldown
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      const errorMessage = err.response?.data?.message || 'Failed to resend 2FA code';
      setError(errorMessage);
    },
  });
  
  const onSubmit = async (data: TwoFactorFormData) => {
    setError(null);
    setSuccess(null);
    verifyMutation.mutate(data);
  };
  
  const handleResend = () => {
    if (resendCooldown === 0) {
      resendMutation.mutate();
    }
  };
  
  const handleBackToLogin = () => {
    navigate('/auth/login', { replace: true });
  };
  
  if (!state?.email) {
    return null; // Will redirect in useEffect
  }
  
  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Card sx={{ width: '100%', maxWidth: 400 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom align="center">
              Two-Factor Authentication
            </Typography>
            
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
              Enter the 6-digit code from your authenticator app or use a backup code
            </Typography>
            
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
              Signing in as: <strong>{state.email}</strong>
            </Typography>
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            
            {success && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {success}
              </Alert>
            )}
            
            <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
              <TextField
                {...register('twoFactorCode')}
                fullWidth
                label="2FA Code"
                type="text"
                autoComplete="one-time-code"
                autoFocus
                margin="normal"
                error={!!errors.twoFactorCode}
                helperText={errors.twoFactorCode?.message}
                placeholder="Enter 6-digit code or backup code"
                inputProps={{
                  maxLength: 8,
                  style: { textAlign: 'center', fontSize: '1.2rem', letterSpacing: '0.5rem' }
                }}
              />
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={verifyMutation.isPending}
                sx={{ mt: 3, mb: 2 }}
              >
                {verifyMutation.isPending ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Verifying...
                  </>
                ) : (
                  'Verify Code'
                )}
              </Button>
              
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Didn't receive a code?
                </Typography>
                
                <Button
                  variant="text"
                  size="small"
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || resendMutation.isPending}
                  sx={{ mr: 1 }}
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                </Button>
                
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  <Link
                    component="button"
                    type="button"
                    variant="body2"
                    onClick={handleBackToLogin}
                    sx={{ textDecoration: 'none' }}
                  >
                    ← Back to Login
                  </Link>
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default TwoFactorVerification;