import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Link,
  InputAdornment,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  Brightness4,
  Brightness7,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useLogin } from '../../hooks/useAuth';
import { LoginCredentials } from '../../types/auth';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useThemeContext } from '../../contexts/ThemeContext';
import LanguageSwitcher from '../../components/common/LanguageSwitcher';
import Logo from '../../components/common/Logo';

type LoginFormData = {
  email: string;
  password: string;
};

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const { mode, toggleMode } = useThemeContext();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  
  // Validation schema with translations
  const loginSchema = z.object({
    email: z.string().email(t('auth.login.email')),
    password: z.string().min(6, t('auth.login.password')),
  });
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });
  
  const loginMutation = useLogin();
  
  const onSubmit = async (data: LoginFormData) => {
    try {
      setError(null);
      setSuccess(null);
      
      const credentials: LoginCredentials = {
        email: data.email,
        password: data.password,
      };
      
      await loginMutation.mutateAsync(credentials);
      
      setSuccess('Login successful! Redirecting...');
      
      // Redirect to dashboard after successful login
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
      
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Login failed';
      
      // Check if 2FA is required
      if (err.response?.status === 403 && err.response?.data?.requiresTwoFactor) {
        // Redirect to 2FA verification page
        navigate('/auth/two-factor', {
          state: {
            email: data.email,
            password: data.password,
            tempToken: err.response?.data?.tempToken,
          },
          replace: true,
        });
        return;
      }
      
      setError(errorMessage);
    }
  };
  
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: (theme) => 
          theme.palette.mode === 'light'
            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        padding: 2,
        position: 'relative',
      }}
    >
      {/* Language and Theme Switchers */}
      <Box
        sx={{
          position: 'absolute',
          top: 16,
          right: 16,
          display: 'flex',
          gap: 1,
          zIndex: 1000,
        }}
      >
        <LanguageSwitcher variant="icon" size="medium" color="inherit" />
        <IconButton
          onClick={toggleMode}
          color="inherit"
          sx={{
            color: 'white',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
            },
          }}
        >
          {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
        </IconButton>
      </Box>
      
      <Card
        sx={{
          maxWidth: 450,
          width: '100%',
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
          borderRadius: 3,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Logo size="medium" variant="full" sx={{ mb: 3 }} />
            <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
              {t('auth.login.title')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('auth.login.subtitle')}
            </Typography>
          </Box>
            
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
              {...register('email')}
              fullWidth
              label={t('auth.login.email')}
              type="email"
              autoComplete="email"
              autoFocus
              error={!!errors.email}
              helperText={errors.email?.message}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />
            
            <TextField
              {...register('password')}
              fullWidth
              label={t('auth.login.password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              error={!!errors.password}
              helperText={errors.password?.message}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={togglePasswordVisibility}
                      edge="end"
                      aria-label="toggle password visibility"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 3 }}
            />
              

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loginMutation.isPending}
              sx={{
                py: 1.5,
                textTransform: 'none',
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 2,
                background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #5a6fd8 30%, #6a4190 90%)',
                },
              }}
            >
              {loginMutation.isPending ? (
                <>
                  <CircularProgress size={24} color="inherit" sx={{ mr: 1 }} />
                  {t('common.loading')}
                </>
              ) : (
                t('auth.login.signIn')
              )}
            </Button>
            
            <Divider sx={{ my: 3 }} />
            
            {/* Navigation Links */}
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                <Link
                  component={RouterLink}
                  to="/auth/forgot-password"
                  variant="body2"
                  sx={{ 
                    textDecoration: 'none',
                    fontWeight: 500,
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  {t('auth.login.forgotPassword')}
                </Link>
              </Typography>
              
              <Typography variant="body2" color="text.secondary">
                {t('auth.login.noAccount')}{' '}
                <Link
                  component={RouterLink}
                  to="/auth/register"
                  variant="body2"
                  sx={{ 
                    textDecoration: 'none',
                    fontWeight: 600,
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  {t('auth.login.signUp')}
                </Link>
              </Typography>
            </Box>
            
            {/* Test Credentials */}
            <Box 
              sx={{ 
                mt: 3, 
                p: 2, 
                backgroundColor: (theme) => 
                  theme.palette.mode === 'light' ? 'grey.50' : 'grey.900',
                borderRadius: 2,
                border: '1px solid',
                borderColor: (theme) => 
                  theme.palette.mode === 'light' ? 'grey.200' : 'grey.700'
              }}
            >
              <Typography variant="caption" color="text.secondary" fontWeight="bold">
                {t('auth.login.testCredentials')}
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', mt: 0.5 }}>
                {t('auth.login.adminCredentials')}
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                {t('auth.login.userCredentials')}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;