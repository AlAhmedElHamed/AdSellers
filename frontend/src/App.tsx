import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './services/queryClient';
import { useAuth } from './hooks/useAuth';
import { ThemeProvider } from './providers/ThemeProvider';
import EnhancedErrorBoundary from './components/common/EnhancedErrorBoundary';
import { globalErrorManager } from './services/globalErrorSetup';
import { Toaster } from 'sonner';

// Layout Components
import AppShell from './components/layout/AppShell';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Dashboard Pages
import Dashboard from './pages/Dashboard';
import SuperAdminDashboard from './pages/dashboards/SuperAdminDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import TechSupportDashboard from './pages/dashboards/TechSupportDashboard';
import AgencyDashboard from './pages/dashboards/AgencyDashboard';
import MediaBuyerDashboard from './pages/dashboards/MediaBuyerDashboard';

// Feature Pages
import CampaignsList from './pages/campaigns/CampaignsList';
import CampaignDetails from './pages/campaigns/CampaignDetails';
import Analytics from './pages/analytics/Analytics';
import AIAssistant from './pages/ai/AIAssistant';
import Billing from './pages/billing/Billing';
import PerformanceMonitoringDashboard from './components/monitoring/PerformanceMonitoringDashboard';

// Common Pages
import Unauthorized from './pages/common/Unauthorized';
import NotFound from './pages/common/NotFound';

// Auth Redirect Component
const AuthRedirect: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  
  if (isAuthenticated && user) {
    // Redirect to appropriate dashboard based on user role
    const roleRedirectMap: Record<string, string> = {
      super_admin: '/superadmin/overview',
      admin: '/admin/overview',
      tech_support: '/support/overview',
      agency: '/agency/overview',
      media_buyer: '/mediabuyer/campaigns',
    };
    
    const redirectPath = roleRedirectMap[user.role] || '/mediabuyer/campaigns';
    return <Navigate to={redirectPath} replace />;
  }
  
  return <>{children}</>;
};

// Dashboard Router Component
const DashboardRouter: React.FC = () => {
  const { user } = useAuth();
  
  // Redirect to appropriate dashboard based on user role
  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }
  
  const roleRedirectMap: Record<string, string> = {
    super_admin: '/superadmin/overview',
    admin: '/admin/overview',
    tech_support: '/support/overview',
    agency: '/agency/overview',
    media_buyer: '/mediabuyer/campaigns',
  };
  
  const redirectPath = roleRedirectMap[user.role] || '/mediabuyer/campaigns';
  return <Navigate to={redirectPath} replace />;
};

function App() {
  useEffect(() => {
    // Initialize global error handling
    globalErrorManager.initialize();
    
    // Cleanup on unmount
    return () => {
      globalErrorManager.cleanup();
    };
  }, []);

  return (
    <EnhancedErrorBoundary
      fallback={(error, retry) => (
        <div style={{ 
          padding: '2rem', 
          textAlign: 'center',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <h1>Application Error</h1>
          <p>Something went wrong. Please try refreshing the page.</p>
          <button 
            onClick={retry}
            style={{
              padding: '0.5rem 1rem',
              marginTop: '1rem',
              backgroundColor: '#1976d2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      )}
    >
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <CssBaseline />
          <Toaster 
            position="top-right"
            expand={true}
            richColors
            closeButton
          />
          <Router>
          <Routes>
            {/* Public Auth Routes */}
            <Route
              path="/auth/login"
              element={
                <AuthRedirect>
                  <LoginPage />
                </AuthRedirect>
              }
            />
            <Route
              path="/auth/forgot-password"
              element={
                <AuthRedirect>
                  <ForgotPassword />
                </AuthRedirect>
              }
            />
            <Route
              path="/auth/reset-password"
              element={
                <AuthRedirect>
                  <ResetPassword />
                </AuthRedirect>
              }
            />
            
            {/* Legacy login route redirect */}
            <Route path="/login" element={<Navigate to="/auth/login" replace />} />
            
            {/* Unauthorized page */}
            <Route path="/unauthorized" element={<Unauthorized />} />
            
            {/* Protected App Routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <Routes>
                      {/* Dashboard Routes */}
                      <Route path="/dashboard" element={<DashboardRouter />} />
                      <Route
                        path="/dashboard/overview"
                        element={
                          <ProtectedRoute>
                            <Dashboard />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Role-based Dashboard Routes */}
                      <Route
                        path="/superadmin/overview"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <SuperAdminDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/overview"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <AdminDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/overview"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <TechSupportDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/overview"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <AgencyDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/campaigns"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <MediaBuyerDashboard />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Feature Routes */}
                      <Route
                        path="/campaigns"
                        element={
                          <ProtectedRoute requiredPermissions={['campaign:read']}>
                            <CampaignsList />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/campaigns/:id"
                        element={
                          <ProtectedRoute requiredPermissions={['campaign:read']}>
                            <CampaignDetails />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/analytics"
                        element={
                          <ProtectedRoute requiredPermissions={['analytics:read']}>
                            <Analytics />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/ai-assistant"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin', 'admin', 'agency', 'media_buyer']}>
                            <AIAssistant />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/billing"
                        element={
                          <ProtectedRoute requiredPermissions={['billing:read']}>
                            <Billing />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* System Routes */}
                      <Route
                        path="/system/performance"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin', 'admin', 'tech_support']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Default Route */}
                      <Route path="/" element={<DashboardRouter />} />
                      
                      {/* Fallback */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </AppShell>
                </ProtectedRoute>
              }
            />
          </Routes>
          </Router>
          <ReactQueryDevtools initialIsOpen={false} />
        </ThemeProvider>
      </QueryClientProvider>
    </EnhancedErrorBoundary>
  );
}

export default App;
