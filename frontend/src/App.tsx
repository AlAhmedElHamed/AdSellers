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
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import TwoFactorVerification from './pages/auth/TwoFactorVerification';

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
import Users from './pages/users/Users';
import Teams from './pages/teams/Teams';
import Reports from './pages/reports/Reports';
import SystemHealth from './pages/system/SystemHealth';
import HelpCenter from './pages/support/HelpCenter';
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
            onClick={() => retry()}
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
                  <Login />
                </AuthRedirect>
              }
            />
            <Route
              path="/auth/register"
              element={
                <AuthRedirect>
                  <Register />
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
            <Route
              path="/auth/two-factor"
              element={
                <AuthRedirect>
                  <TwoFactorVerification />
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
                      
                      {/* Feature Routes - Generic */}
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
                      
                      {/* Role-based Feature Routes - Super Admin */}
                      <Route
                        path="/superadmin/campaigns"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']} requiredPermissions={['campaign:read']}>
                            <CampaignsList />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/campaigns/:id"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']} requiredPermissions={['campaign:read']}>
                            <CampaignDetails />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/analytics"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']} requiredPermissions={['analytics:read']}>
                            <Analytics />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/ai-assistant"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <AIAssistant />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/billing"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']} requiredPermissions={['billing:read']}>
                            <Billing />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Role-based Feature Routes - Admin */}
                      <Route
                        path="/admin/campaigns"
                        element={
                          <ProtectedRoute requiredRoles={['admin']} requiredPermissions={['campaign:read']}>
                            <CampaignsList />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/campaigns/:id"
                        element={
                          <ProtectedRoute requiredRoles={['admin']} requiredPermissions={['campaign:read']}>
                            <CampaignDetails />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/analytics"
                        element={
                          <ProtectedRoute requiredRoles={['admin']} requiredPermissions={['analytics:read']}>
                            <Analytics />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/ai-assistant"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <AIAssistant />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/billing"
                        element={
                          <ProtectedRoute requiredRoles={['admin']} requiredPermissions={['billing:read']}>
                            <Billing />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Role-based Feature Routes - Agency */}
                      <Route
                        path="/agency/campaigns"
                        element={
                          <ProtectedRoute requiredRoles={['agency']} requiredPermissions={['campaign:read']}>
                            <CampaignsList />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/campaigns/:id"
                        element={
                          <ProtectedRoute requiredRoles={['agency']} requiredPermissions={['campaign:read']}>
                            <CampaignDetails />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/analytics"
                        element={
                          <ProtectedRoute requiredRoles={['agency']} requiredPermissions={['analytics:read']}>
                            <Analytics />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/ai-assistant"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <AIAssistant />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/billing"
                        element={
                          <ProtectedRoute requiredRoles={['agency']} requiredPermissions={['billing:read']}>
                            <Billing />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Role-based Feature Routes - Media Buyer */}
                      <Route
                        path="/mediabuyer/campaigns"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']} requiredPermissions={['campaign:read']}>
                            <CampaignsList />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/campaigns/:id"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']} requiredPermissions={['campaign:read']}>
                            <CampaignDetails />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/analytics"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']} requiredPermissions={['analytics:read']}>
                            <Analytics />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/ai-assistant"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <AIAssistant />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* System Routes - Generic */}
                      <Route
                        path="/system/performance"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin', 'admin', 'tech_support']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Role-based System Routes */}
                      <Route
                        path="/superadmin/system/health"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/system/performance"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/system/audit"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']} requiredPermissions={['audit:read']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/system/notifications"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Role-based User Management Routes */}
                      <Route
                        path="/superadmin/users"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <Users />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/teams"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <Teams />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/reports"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <Reports />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Role-based Support Routes */}
                      <Route
                        path="/superadmin/support/help"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/support/contact"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/superadmin/support/bugs"
                        element={
                          <ProtectedRoute requiredRoles={['super_admin']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Admin role-based routes */}
                      <Route
                        path="/admin/users"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <Users />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/teams"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <Teams />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/reports"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <Reports />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/system/health"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <SystemHealth />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/system/performance"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/system/audit"
                        element={
                          <ProtectedRoute requiredRoles={['admin']} requiredPermissions={['audit:read']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/system/notifications"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/support/help"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/support/contact"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/admin/support/bugs"
                        element={
                          <ProtectedRoute requiredRoles={['admin']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Support role-based routes */}
                      <Route
                        path="/support/system/health"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <SystemHealth />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/system/performance"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/system/audit"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']} requiredPermissions={['audit:read']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/system/notifications"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/users"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <Users />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/teams"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <Teams />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/reports"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <Reports />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/help"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/contact"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/support/bugs"
                        element={
                          <ProtectedRoute requiredRoles={['tech_support']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Agency role-based routes */}
                      <Route
                        path="/agency/system/health"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <SystemHealth />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/system/performance"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/system/audit"
                        element={
                          <ProtectedRoute requiredRoles={['agency']} requiredPermissions={['audit:read']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/system/notifications"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/users"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <Users />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/teams"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <Teams />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/reports"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <Reports />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/support/help"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/support/contact"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/agency/support/bugs"
                        element={
                          <ProtectedRoute requiredRoles={['agency']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      
                      {/* Media Buyer role-based routes */}
                      <Route
                        path="/mediabuyer/system/health"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <SystemHealth />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/system/performance"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/system/audit"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']} requiredPermissions={['audit:read']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/system/notifications"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <PerformanceMonitoringDashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/users"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <Users />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/teams"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <Teams />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/reports"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <Reports />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/support/help"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/support/contact"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <HelpCenter />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/mediabuyer/support/bugs"
                        element={
                          <ProtectedRoute requiredRoles={['media_buyer']}>
                            <HelpCenter />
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