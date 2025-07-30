import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
// Store imports
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { useNotificationStore } from '@/stores/notifications'
import { USER_ROLES } from '@/types/roles'

// Route components (lazy loaded)
const AuthLayout = () => import('@/layouts/AuthLayout.vue')
const DynamicLayout = () => import('@/layouts/DynamicLayout.vue')

// Role-specific layouts
const SuperAdminLayout = () => import('@/layouts/SuperAdminLayout.vue')
const AdminLayout = () => import('@/layouts/AdminLayout.vue')
const TechSupportLayout = () => import('@/layouts/TechSupportLayout.vue')
const AgencyLayout = () => import('@/layouts/roles/AgencyLayout.vue')
const MediaBuyerLayout = () => import('@/layouts/MediaBuyerLayout.vue')

// Auth pages
const Login = () => import('@/views/auth/Login.vue')
const Register = () => import('@/views/auth/Register.vue')
const ForgotPassword = () => import('@/views/auth/ForgotPassword.vue')
const ResetPassword = () => import('@/views/auth/ResetPassword.vue')
const VerifyEmail = () => import('@/views/auth/VerifyEmail.vue')
const TwoFactorAuth = () => import('@/views/auth/TwoFactorAuth.vue')
const SocialCallback = () => import('@/views/auth/SocialCallback.vue')

// Dashboard pages
const Dashboard = () => import('@/views/dashboard/Dashboard.vue')
// Role-specific dashboards
const SuperAdminDashboard = () => import('@/views/dashboard/SuperAdminDashboard.vue')
const AdminDashboard = () => import('@/views/dashboard/AdminDashboard.vue')
const RoutingDebug = () => import('@/views/debug/RoutingDebug.vue')
const RouteTest = () => import('@/views/debug/RouteTest.vue')
const TechSupportDashboard = () => import('@/views/dashboard/TechSupportDashboard.vue')
const AgencyDashboard = () => import('@/views/dashboard/AgencyDashboard.vue')
const MediaBuyerDashboard = () => import('@/views/dashboard/MediaBuyerDashboard.vue')
// Profile pages
const Profile = () => import('@/views/profile/Profile.vue')
const Security = () => import('@/views/profile/Security.vue')
const TwoFactorSetup = () => import('@/views/profile/TwoFactorSetup.vue')

// Campaign pages
const Campaigns = () => import('@/views/campaigns/Campaigns.vue')
const CampaignCreate = () => import('@/views/campaigns/CampaignCreate.vue')
const CampaignEdit = () => import('@/views/campaigns/CampaignEdit.vue')
const CampaignView = () => import('@/views/campaigns/CampaignView.vue')

// Lead pages
const Leads = () => import('@/views/leads/Leads.vue')
const LeadView = () => import('@/views/leads/LeadView.vue')

// Analytics pages
const Analytics = () => import('@/views/analytics/Analytics.vue')
const Reports = () => import('@/views/analytics/Reports.vue')

// AI pages
const AIDashboard = () => import('@/views/ai/AIDashboard.vue')
const AIAnalysis = () => import('@/views/ai/AIAnalysis.vue')
const AdCopyGenerator = () => import('@/views/ai/AdCopyGenerator.vue')
const CreativeAssetSuggestions = () => import('@/components/ai/CreativeAssetSuggestions.vue')
const PerformanceAnalytics = () => import('@/components/PerformanceAnalytics.vue')
const ContinuousLearning = () => import('@/views/ai/ContinuousLearning.vue')
const ABTestingIntelligence = () => import('@/views/ai/ABTestingIntelligence.vue')

// Meta Ads Integration
const MetaAdsIntegration = () => import('@/pages/MetaAdsIntegration.vue')

// Team pages
const Team = () => import('@/views/team/Team.vue')
const TeamSettings = () => import('@/views/team/TeamSettings.vue')
const TeamInvitations = () => import('@/views/team/TeamInvitations.vue')

// Legacy Admin pages (to be refactored)
const AdminUsers = () => import('@/views/admin/Users.vue')
const AdminTeams = () => import('@/views/admin/Teams.vue')
const AdminSettings = () => import('@/views/admin/Settings.vue')
const EnterpriseSecurity = () => import('@/components/security/EnterpriseSecurity.vue')

// Super Admin pages
const SystemOverview = () => import('@/views/dashboard/super-admin/SystemOverview.vue')
const SuperAdminUserManagement = () => import('@/views/dashboard/super-admin/UserManagement.vue')
const SystemConfiguration = () => import('@/views/dashboard/super-admin/SystemConfiguration.vue')
const SecurityCompliance = () => import('@/views/dashboard/super-admin/SecurityCompliance.vue')
const BillingRevenue = () => import('@/views/dashboard/super-admin/BillingRevenue.vue')

// Admin pages
const AdministrationOverview = () => import('@/views/dashboard/admin/AdministrationOverview.vue')
const AuditLogs = () => import('@/views/dashboard/admin/AuditLogs.vue')
const PlatformConfiguration = () => import('@/views/dashboard/admin/PlatformConfiguration.vue')
const ReportsAnalytics = () => import('@/views/dashboard/admin/ReportsAnalytics.vue')
const SecurityManagement = () => import('@/views/dashboard/admin/SecurityManagement.vue')
const SystemMonitoring = () => import('@/views/dashboard/admin/SystemMonitoring.vue')
const UserAdministration = () => import('@/views/dashboard/admin/UserAdministration.vue')

// Error pages
const NotFound = () => import('@/views/errors/NotFound.vue')
const Unauthorized = () => import('@/views/errors/Unauthorized.vue')
const ServerError = () => import('@/views/errors/ServerError.vue')

// Define routes
const routes: RouteRecordRaw[] = [
  // Redirect root to dashboard or login
  {
    path: '/',
    redirect: (to) => {
      // This will be handled by the beforeEach guard to redirect based on user role
      return '/dashboard'
    }
  },

  // Authentication routes
  {
    path: '/auth',
    component: AuthLayout,
    meta: { requiresGuest: true },
    children: [
      {
        path: 'login',
        name: 'Login',
        component: Login,
        meta: {
          title: 'Sign In',
          description: 'Sign in to your AdSellers account'
        }
      },
      {
        path: 'register',
        name: 'Register',
        component: Register,
        meta: {
          title: 'Create Account',
          description: 'Create your AdSellers account'
        }
      },
      {
        path: 'forgot-password',
        name: 'ForgotPassword',
        component: ForgotPassword,
        meta: {
          title: 'Forgot Password',
          description: 'Reset your password'
        }
      },
      {
        path: 'reset-password',
        name: 'ResetPassword',
        component: ResetPassword,
        meta: {
          title: 'Reset Password',
          description: 'Set your new password'
        }
      },
      {
        path: 'verify-email',
        name: 'VerifyEmail',
        component: VerifyEmail,
        meta: {
          title: 'Verify Email',
          description: 'Verify your email address'
        }
      },
      {
        path: '2fa',
        name: 'TwoFactorAuth',
        component: TwoFactorAuth,
        meta: {
          title: 'Two-Factor Authentication',
          description: 'Enter your 2FA code'
        }
      },
      {
        path: 'social/:provider/callback',
        name: 'SocialCallback',
        component: SocialCallback,
        meta: {
          title: 'Social Login',
          description: 'Completing social authentication'
        }
      }
    ]
  },

  // Main application routes - Role-based dashboards
  {
    path: '/dashboard',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: Dashboard,
        meta: {
          title: 'Dashboard',
          description: 'Your AdSellers dashboard',
          requiresAuth: true,
          breadcrumbs: [
            { text: 'Dashboard', active: true }
          ]
        }
      },
      // Super Admin Dashboard
      {
        path: 'super-admin',
        name: 'SuperAdminDashboard',
        component: SuperAdminDashboard,
        meta: {
          title: 'Super Admin Dashboard',
          description: 'System-wide administration and monitoring',
          requiresAuth: true,
          requiresRole: USER_ROLES.SUPER_ADMIN,
          layout: 'SuperAdminLayout',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Super Admin', active: true }
          ]
        }
      },
      // Admin Dashboard
      {
        path: 'admin',
        name: 'AdminDashboard',
        component: AdminDashboard,
        meta: {
          title: 'Admin Dashboard',
          description: 'Platform administration and user management',
          requiresAuth: true,
          requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
          layout: 'AdminLayout',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Admin', active: true }
          ]
        }
      },
      // Tech Support Dashboard
      {
        path: 'tech-support',
        name: 'TechSupportDashboard',
        component: TechSupportDashboard,
        meta: {
          title: 'Tech Support Dashboard',
          description: 'Technical support and customer assistance',
          requiresAuth: true,
          requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT],
          layout: 'TechSupportLayout',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Tech Support', active: true }
          ]
        }
      },
      // Agency Dashboard
      {
        path: 'agency',
        name: 'AgencyDashboard',
        component: AgencyDashboard,
        meta: {
          title: 'Agency Dashboard',
          description: 'Complete agency management and team oversight',
          requiresAuth: true,
          requiresRole: [USER_ROLES.AGENCY],
          layout: 'AgencyLayout',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Agency', active: true }
          ]
        }
      },
      // Media Buyer Dashboard
      {
        path: 'media-buyer',
        name: 'MediaBuyerDashboard',
        component: MediaBuyerDashboard,
        meta: {
          title: 'Media Buyer Dashboard',
          description: 'Campaign execution and optimization center',
          requiresAuth: true,
          requiresRole: [USER_ROLES.MEDIA_BUYER],
          layout: 'MediaBuyerLayout',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Media Buyer', active: true }
          ]
        }
      },
      // Debug Route (No Role Required)
      {
        path: 'debug-admin',
        name: 'DebugAdmin',
        component: RoutingDebug,
        meta: {
          title: 'Debug Admin Route',
          description: 'Debug route without role requirements',
          requiresAuth: true,
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Debug Admin', active: true }
          ]
        }
      },
      // Routing Debug Tool
      {
        path: 'routing-debug',
        name: 'RoutingDebug',
        component: RoutingDebug,
        meta: {
          title: 'Routing Debug Tool',
          description: 'Comprehensive routing debugging tool',
          requiresAuth: true,
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Routing Debug', active: true }
          ]
        }
      },
      // Simple Route Test (No Auth Required)
      {
        path: 'route-test',
        name: 'RouteTest',
        component: RouteTest,
        meta: {
          title: 'Route Test',
          description: 'Simple route test without authentication',
          requiresAuth: false,
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Route Test', active: true }
          ]
        }
      }
    ]
  },

  // Super Admin Routes
  {
    path: '/super-admin',
    component: SuperAdminLayout,
    meta: { requiresAuth: true, requiresRole: USER_ROLES.SUPER_ADMIN },
    children: [
      {
        path: '',
        redirect: '/super-admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'SuperAdminDashboardNew',
        component: SuperAdminDashboard,
        meta: {
          title: 'Super Admin Dashboard',
          description: 'System-wide administration and monitoring',
          breadcrumbs: [
            { text: 'Super Admin Dashboard', active: true }
          ]
        }
      },
      {
        path: 'system-overview',
        name: 'SystemOverview',
        component: SystemOverview,
        meta: {
          title: 'System Overview',
          description: 'Monitor system health, performance, and key metrics',
          breadcrumbs: [
            { text: 'Super Admin Dashboard', href: '/super-admin/dashboard' },
            { text: 'System Overview', active: true }
          ]
        }
      },
      {
        path: 'user-management',
        name: 'SuperAdminUserManagement',
        component: SuperAdminUserManagement,
        meta: {
          title: 'User Management',
          description: 'Manage all platform users and permissions',
          breadcrumbs: [
            { text: 'Super Admin Dashboard', href: '/super-admin/dashboard' },
            { text: 'User Management', active: true }
          ]
        }
      },
      {
        path: 'system-configuration',
        name: 'SystemConfiguration',
        component: SystemConfiguration,
        meta: {
          title: 'System Configuration',
          description: 'Configure global system settings and features',
          breadcrumbs: [
            { text: 'Super Admin Dashboard', href: '/super-admin/dashboard' },
            { text: 'Configuration', active: true }
          ]
        }
      },
      {
        path: 'security-compliance',
        name: 'SecurityCompliance',
        component: SecurityCompliance,
        meta: {
          title: 'Security & Compliance',
          description: 'Monitor security events and compliance status',
          breadcrumbs: [
            { text: 'Super Admin Dashboard', href: '/super-admin/dashboard' },
            { text: 'Security & Compliance', active: true }
          ]
        }
      },
      {
        path: 'billing-revenue',
        name: 'BillingRevenue',
        component: BillingRevenue,
        meta: {
          title: 'Billing & Revenue',
          description: 'Monitor platform revenue and billing analytics',
          breadcrumbs: [
            { text: 'Super Admin Dashboard', href: '/super-admin/dashboard' },
            { text: 'Billing & Revenue', active: true }
          ]
        }
      }
    ]
  },

  // Admin Routes
  {
    path: '/admin-panel',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] },
    children: [
      {
        path: '',
        redirect: '/admin-panel/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboardNew',
        component: AdminDashboard,
        meta: {
          title: 'Admin Dashboard',
          description: 'Platform administration and user management',
          breadcrumbs: [
            { text: 'Admin Dashboard', active: true }
          ]
        }
      },
      {
        path: 'overview',
        name: 'AdministrationOverview',
        component: AdministrationOverview,
        meta: {
          title: 'Administration Overview',
          description: 'Comprehensive system management and monitoring',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin-panel/dashboard' },
            { text: 'Overview', active: true }
          ]
        }
      },
      {
        path: 'users',
        name: 'UserAdministration',
        component: UserAdministration,
        meta: {
          title: 'User Administration',
          description: 'Manage platform users and permissions',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin-panel/dashboard' },
            { text: 'Users', active: true }
          ]
        }
      },
      {
        path: 'security',
        name: 'SecurityManagement',
        component: SecurityManagement,
        meta: {
          title: 'Security Management',
          description: 'Platform security settings and monitoring',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin-panel/dashboard' },
            { text: 'Security', active: true }
          ]
        }
      },
      {
        path: 'monitoring',
        name: 'SystemMonitoring',
        component: SystemMonitoring,
        meta: {
          title: 'System Monitoring',
          description: 'Monitor system performance and health',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin-panel/dashboard' },
            { text: 'Monitoring', active: true }
          ]
        }
      },
      {
        path: 'configuration',
        name: 'PlatformConfiguration',
        component: PlatformConfiguration,
        meta: {
          title: 'Platform Configuration',
          description: 'Configure platform settings and features',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin-panel/dashboard' },
            { text: 'Configuration', active: true }
          ]
        }
      },
      {
        path: 'audit-logs',
        name: 'AuditLogs',
        component: AuditLogs,
        meta: {
          title: 'Audit Logs',
          description: 'View system audit logs and security events',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin-panel/dashboard' },
            { text: 'Audit Logs', active: true }
          ]
        }
      },
      {
        path: 'reports',
        name: 'ReportsAnalytics',
        component: ReportsAnalytics,
        meta: {
          title: 'Reports & Analytics',
          description: 'Generate and view platform reports',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin-panel/dashboard' },
            { text: 'Reports', active: true }
          ]
        }
      }
    ]
  },

  // Tech Support Routes
  {
    path: '/tech-support',
    component: TechSupportLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT] },
    children: [
      {
        path: '',
        redirect: '/tech-support/dashboard'
      },
      {
        path: 'dashboard',
        name: 'TechSupportDashboardNew',
        component: TechSupportDashboard,
        meta: {
          title: 'Tech Support Dashboard',
          description: 'Technical support and customer assistance',
          breadcrumbs: [
            { text: 'Tech Support Dashboard', active: true }
          ]
        }
      },
      {
        path: 'tickets',
        name: 'TicketManagement',
        component: () => import('@/views/dashboard/tech-support/TicketManagement.vue'),
        meta: {
          title: 'Ticket Management',
          description: 'Manage support tickets and customer requests',
          breadcrumbs: [
            { text: 'Dashboard', href: '/tech-support/dashboard' },
            { text: 'Ticket Management', active: true }
          ]
        }
      },
      {
        path: 'diagnostics',
        name: 'DiagnosticTools',
        component: () => import('@/views/dashboard/tech-support/DiagnosticTools.vue'),
        meta: {
          title: 'Diagnostic Tools',
          description: 'System diagnostics and troubleshooting tools',
          breadcrumbs: [
            { text: 'Dashboard', href: '/tech-support/dashboard' },
            { text: 'Diagnostic Tools', active: true }
          ]
        }
      },
      {
        path: 'knowledge-base',
        name: 'KnowledgeBase',
        component: () => import('@/views/dashboard/tech-support/KnowledgeBase.vue'),
        meta: {
          title: 'Knowledge Base',
          description: 'Support documentation and knowledge articles',
          breadcrumbs: [
            { text: 'Dashboard', href: '/tech-support/dashboard' },
            { text: 'Knowledge Base', active: true }
          ]
        }
      },
      {
        path: 'analytics',
        name: 'SupportAnalytics',
        component: () => import('@/views/dashboard/tech-support/AnalyticsReporting.vue'),
        meta: {
          title: 'Support Analytics',
          description: 'Support performance analytics and reporting',
          breadcrumbs: [
            { text: 'Dashboard', href: '/tech-support/dashboard' },
            { text: 'Analytics', active: true }
          ]
        }
      },
      {
        path: 'overview',
        name: 'SupportOverview',
        component: () => import('@/views/dashboard/tech-support/SupportOverview.vue'),
        meta: {
          title: 'Support Overview',
          description: 'Comprehensive support operations overview',
          breadcrumbs: [
            { text: 'Dashboard', href: '/tech-support/dashboard' },
            { text: 'Overview', active: true }
          ]
        }
      }
    ]
  },

  // Agency Routes
  {
    path: '/agency',
    component: AgencyLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.AGENCY] },
    children: [
      {
        path: '',
        redirect: '/agency/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AgencyDashboardNew',
        component: AgencyDashboard,
        meta: {
          title: 'Agency Dashboard',
          description: 'Complete agency management and team oversight',
          breadcrumbs: [
            { text: 'Agency Dashboard', active: true }
          ]
        }
      },
      {
        path: 'overview',
        name: 'AgencyOverview',
        component: AgencyDashboard,
        meta: {
          title: 'Agency Overview',
          description: 'Strategic overview of agency performance and metrics',
          breadcrumbs: [
            { text: 'Dashboard', href: '/agency/dashboard' },
            { text: 'Overview', active: true }
          ]
        }
      },
      {
        path: 'team-management',
        name: 'TeamManagement',
        component: AgencyDashboard,
        meta: {
          title: 'Team Management',
          description: 'Manage team members, roles, and permissions',
          breadcrumbs: [
            { text: 'Dashboard', href: '/agency/dashboard' },
            { text: 'Team Management', active: true }
          ]
        }
      },
      {
        path: 'financial-management',
        name: 'FinancialManagement',
        component: AgencyDashboard,
        meta: {
          title: 'Financial Management',
          description: 'Monitor budgets, billing, and financial performance',
          breadcrumbs: [
            { text: 'Dashboard', href: '/agency/dashboard' },
            { text: 'Financial Management', active: true }
          ]
        }
      },
      {
        path: 'campaign-strategy',
        name: 'CampaignStrategy',
        component: AgencyDashboard,
        meta: {
          title: 'Campaign Strategy',
          description: 'Plan and strategize campaign approaches',
          breadcrumbs: [
            { text: 'Dashboard', href: '/agency/dashboard' },
            { text: 'Campaign Strategy', active: true }
          ]
        }
      },
      {
        path: 'client-relations',
        name: 'ClientRelations',
        component: AgencyDashboard,
        meta: {
          title: 'Client Relations',
          description: 'Manage client relationships and communications',
          breadcrumbs: [
            { text: 'Dashboard', href: '/agency/dashboard' },
            { text: 'Client Relations', active: true }
          ]
        }
      }
    ]
  },

  // Media Buyer Routes
  {
    path: '/media-buyer',
    component: MediaBuyerLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.MEDIA_BUYER] },
    children: [
      {
        path: '',
        redirect: '/media-buyer/dashboard'
      },
      {
        path: 'dashboard',
        name: 'MediaBuyerDashboardNew',
        component: MediaBuyerDashboard,
        meta: {
          title: 'Media Buyer Dashboard',
          description: 'Campaign execution and optimization center',
          breadcrumbs: [
            { text: 'Media Buyer Dashboard', active: true }
          ]
        }
      },
      {
        path: 'campaign-overview',
        name: 'CampaignOverviewNew',
        component: () => import('@/views/dashboard/media-buyer/CampaignOverview.vue'),
        meta: {
          title: 'Campaign Overview',
          description: 'Overview of all campaigns',
          breadcrumbs: [
            { text: 'Dashboard', href: '/media-buyer/dashboard' },
            { text: 'Campaign Overview', active: true }
          ]
        }
      },
      {
        path: 'campaign-creation',
        name: 'CampaignCreationNew',
        component: () => import('@/views/dashboard/media-buyer/CampaignCreation.vue'),
        meta: {
          title: 'Campaign Creation',
          description: 'Create new campaigns',
          breadcrumbs: [
            { text: 'Dashboard', href: '/media-buyer/dashboard' },
            { text: 'Campaign Creation', active: true }
          ]
        }
      },
      {
        path: 'optimization',
        name: 'OptimizationCenterNew',
        component: () => import('@/views/dashboard/media-buyer/OptimizationCenter.vue'),
        meta: {
          title: 'Optimization Center',
          description: 'Campaign optimization tools',
          breadcrumbs: [
            { text: 'Dashboard', href: '/media-buyer/dashboard' },
            { text: 'Optimization Center', active: true }
          ]
        }
      },
      {
        path: 'creative-studio',
        name: 'CreativeStudioNew',
        component: () => import('@/views/dashboard/media-buyer/CreativeStudio.vue'),
        meta: {
          title: 'Creative Studio',
          description: 'Creative asset management and generation',
          breadcrumbs: [
            { text: 'Dashboard', href: '/media-buyer/dashboard' },
            { text: 'Creative Studio', active: true }
          ]
        }
      },
      {
        path: 'analytics',
        name: 'PerformanceAnalyticsNew',
        component: () => import('@/views/dashboard/media-buyer/PerformanceAnalytics.vue'),
        meta: {
          title: 'Performance Analytics',
          description: 'Campaign performance analysis',
          breadcrumbs: [
            { text: 'Dashboard', href: '/media-buyer/dashboard' },
            { text: 'Performance Analytics', active: true }
          ]
        }
      }
    ]
  },

  // Profile routes
  {
    path: '/profile',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Profile',
        component: Profile,
        meta: {
          title: 'Profile',
          description: 'Manage your profile',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Profile', active: true }
          ]
        }
      },
      {
        path: 'security',
        name: 'Security',
        component: Security,
        meta: {
          title: 'Security Settings',
          description: 'Manage your security settings',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Profile', href: '/profile' },
            { text: 'Security', active: true }
          ]
        }
      },
      {
        path: '2fa-setup',
        name: 'TwoFactorSetup',
        component: TwoFactorSetup,
        meta: {
          title: 'Two-Factor Authentication',
          description: 'Set up two-factor authentication',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Profile', href: '/profile' },
            { text: 'Security', href: '/profile/security' },
            { text: '2FA Setup', active: true }
          ]
        }
      }
    ]
  },

  // Campaign routes
  {
    path: '/campaigns',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Campaigns',
        component: Campaigns,
        meta: {
          title: 'Campaigns',
          description: 'Manage your marketing campaigns',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Campaigns', active: true }
          ]
        }
      },
      {
        path: 'create',
        name: 'CampaignCreate',
        component: CampaignCreate,
        meta: {
          title: 'Create Campaign',
          description: 'Create a new marketing campaign',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Campaigns', href: '/campaigns' },
            { text: 'Create', active: true }
          ]
        }
      },
      {
        path: ':id',
        name: 'CampaignView',
        component: CampaignView,
        meta: {
          title: 'Campaign Details',
          description: 'View campaign details',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Campaigns', href: '/campaigns' },
            { text: 'Details', active: true }
          ]
        }
      },
      {
        path: ':id/edit',
        name: 'CampaignEdit',
        component: CampaignEdit,
        meta: {
          title: 'Edit Campaign',
          description: 'Edit campaign settings',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Campaigns', href: '/campaigns' },
            { text: 'Edit', active: true }
          ]
        }
      }
    ]
  },

  // Lead routes
  {
    path: '/leads',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Leads',
        component: Leads,
        meta: {
          title: 'Leads',
          description: 'Manage your leads',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Leads', active: true }
          ]
        }
      },
      {
        path: ':id',
        name: 'LeadView',
        component: LeadView,
        meta: {
          title: 'Lead Details',
          description: 'View lead details',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Leads', href: '/leads' },
            { text: 'Details', active: true }
          ]
        }
      }
    ]
  },

  // Analytics routes
  {
    path: '/analytics',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Analytics',
        component: Analytics,
        meta: {
          title: 'Analytics',
          description: 'View your analytics',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Analytics', active: true }
          ]
        }
      },
      {
        path: 'reports',
        name: 'Reports',
        component: Reports,
        meta: {
          title: 'Reports',
          description: 'Generate and view reports',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Analytics', href: '/analytics' },
            { text: 'Reports', active: true }
          ]
        }
      }
    ]
  },

  // AI routes
  {
    path: '/ai',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'AIDashboard',
        component: AIDashboard,
        meta: {
          title: 'AI Intelligence Dashboard',
          description: 'Manage AI-powered website analyses and campaign recommendations',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', active: true }
          ]
        }
      },
      {
        path: 'analysis',
        name: 'AIAnalysis',
        component: AIAnalysis,
        meta: {
          title: 'AI Website Analysis',
          description: 'Analyze websites and generate campaign recommendations',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', href: '/ai' },
            { text: 'Website Analysis', active: true }
          ]
        }
      },
      {
        path: 'ad-copy-generator',
        name: 'AdCopyGenerator',
        component: AdCopyGenerator,
        meta: {
          title: 'AI Ad Copy Generator',
          description: 'Generate compelling ad copy variations with AI',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', href: '/ai' },
            { text: 'Ad Copy Generator', active: true }
          ]
        }
      },
      {
        path: 'creative-asset-suggestions',
        name: 'CreativeAssetSuggestions',
        component: CreativeAssetSuggestions,
        meta: {
          title: 'Creative Asset Suggestions',
          description: 'Get AI-powered recommendations for images, videos, and visual design',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', href: '/ai' },
            { text: 'Creative Asset Suggestions', active: true }
          ]
        }
      },
      {
        path: 'performance-analytics',
        name: 'PerformanceAnalytics',
        component: PerformanceAnalytics,
        meta: {
          title: 'Performance Analytics',
          description: 'AI-powered campaign performance analysis and optimization recommendations',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', href: '/ai' },
            { text: 'Performance Analytics', active: true }
          ]
        }
      },
      {
        path: 'continuous-learning',
        name: 'ContinuousLearning',
        component: ContinuousLearning,
        meta: {
          title: 'Continuous Learning System',
          description: 'Monitor and manage AI model learning and adaptation',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', href: '/ai' },
            { text: 'Continuous Learning', active: true }
          ]
        }
      },
      {
        path: 'ab-testing-intelligence',
        name: 'ABTestingIntelligence',
        component: ABTestingIntelligence,
        meta: {
          title: 'A/B Testing Intelligence',
          description: 'Automated test strategy generation, statistical significance monitoring, and intelligent winner prediction',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', href: '/ai' },
            { text: 'A/B Testing Intelligence', active: true }
          ]
        }
      },
      {
        path: 'edit-plan-wizard',
        name: 'EditPlanWizard',
        component: () => import('@/components/wizards/EditPlanWizard.vue'),
        meta: {
          title: 'Edit Plan Wizard',
          description: 'AI-assisted campaign plan editing with smart recommendations',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', href: '/ai' },
            { text: 'Edit Plan Wizard', active: true }
          ]
        }
      },
      {
        path: 'generate-alternative-wizard',
        name: 'GenerateAlternativeWizard',
        component: () => import('@/components/wizards/GenerateAlternativeWizard.vue'),
        meta: {
          title: 'Generate Alternative Wizard',
          description: 'Create alternative campaign strategies with AI-powered insights',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'AI Intelligence', href: '/ai' },
            { text: 'Generate Alternative Wizard', active: true }
          ]
        }
      }
    ]
  },

  // Meta Ads Integration routes
  {
    path: '/meta-ads',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'MetaAdsIntegration',
        component: MetaAdsIntegration,
        meta: {
          title: 'Meta Ads Integration',
          description: 'Connect and manage your Meta Business account for campaign deployment',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Meta Ads Integration', active: true }
          ]
        }
      }
    ]
  },

  // Team routes
  {
    path: '/team',
    component: DynamicLayout,
    meta: { requiresAuth: true, requiresTeam: true },
    children: [
      {
        path: '',
        name: 'Team',
        component: Team,
        meta: {
          title: 'Team',
          description: 'Manage your team',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Team', active: true }
          ]
        }
      },
      {
        path: 'settings',
        name: 'TeamSettings',
        component: TeamSettings,
        meta: {
          title: 'Team Settings',
          description: 'Configure team settings',
          requiresTeamRole: ['owner', 'admin'],
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Team', href: '/team' },
            { text: 'Settings', active: true }
          ]
        }
      },
      {
        path: 'invitations',
        name: 'TeamInvitations',
        component: TeamInvitations,
        meta: {
          title: 'Team Invitations',
          description: 'Manage team invitations',
          requiresTeamRole: ['owner', 'admin'],
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Team', href: '/team' },
            { text: 'Invitations', active: true }
          ]
        }
      }
    ]
  },

  // Admin routes (legacy - redirects to dashboard/admin)
  {
    path: '/admin',
    redirect: '/dashboard/admin',
    meta: { requiresAuth: true, requiresRole: ['admin', 'super_admin'] },
    children: [
      {
        path: 'users',
        name: 'AdminUsers',
        component: AdminUsers,
        meta: {
          title: 'User Management',
          description: 'Manage system users',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Admin', href: '/admin' },
            { text: 'Users', active: true }
          ]
        }
      },
      {
        path: 'teams',
        name: 'AdminTeams',
        component: AdminTeams,
        meta: {
          title: 'Team Management',
          description: 'Manage system teams',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Admin', href: '/admin' },
            { text: 'Teams', active: true }
          ]
        }
      },
      {
        path: 'settings',
        name: 'AdminSettings',
        component: AdminSettings,
        meta: {
          title: 'System Settings',
          description: 'Configure system settings',
          requiresRole: 'super_admin',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Admin', href: '/admin' },
            { text: 'Settings', active: true }
          ]
        }
      },
      {
        path: 'security',
        name: 'EnterpriseSecurity',
        component: EnterpriseSecurity,
        meta: {
          title: 'Enterprise Security',
          description: 'Manage enterprise security features',
          requiresRole: 'admin',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Admin', href: '/admin' },
            { text: 'Security', active: true }
          ]
        }
      }
    ]
  },

  // Settings route (general)
  {
    path: '/settings',
    name: 'Settings',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    redirect: '/profile/security', // Default redirect to profile security
    children: []
  },

  // Debug route at root level
  {
    path: '/debug-admin-root',
    name: 'DebugAdminRoot',
    component: RoutingDebug,
    meta: {
      title: 'Debug Admin Root',
      description: 'Debug admin route at root level'
    }
  },

  // Error routes
  {
    path: '/unauthorized',
    name: 'Unauthorized',
    component: Unauthorized,
    meta: {
      title: 'Unauthorized',
      description: 'Access denied'
    }
  },
  {
    path: '/server-error',
    name: 'ServerError',
    component: ServerError,
    meta: {
      title: 'Server Error',
      description: 'Internal server error'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: {
      title: 'Page Not Found',
      description: 'The page you are looking for does not exist'
    }
  }
]

// Create router
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    } else {
      return { top: 0, behavior: 'smooth' }
    }
  }
})

// Debug: Log all registered routes
console.log('🔍 Router - All registered routes:')
router.getRoutes().forEach(route => {
  console.log('🔍 Route:', {
    name: route.name,
    path: route.path,
    meta: route.meta
  })
})

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const appStore = useAppStore()
  const notificationStore = useNotificationStore()

  // Debug logging
  console.log('🔍 Router Guard - Navigation attempt:', {
    to: to.path,
    from: from.path,
    name: to.name,
    matched: to.matched.map(route => ({ name: route.name, path: route.path, meta: route.meta })),
    meta: to.meta,
    isAuthenticated: authStore.isAuthenticated,
    user: authStore.user,
    userRole: authStore.userRole
  })

  // Show loading
  appStore.setLoading(true)

  try {
    // Check authentication if required
    console.log('🔍 Router Guard - Checking auth requirements:', {
      requiresAuth: to.meta.requiresAuth,
      isAuthenticated: authStore.isAuthenticated,
      shouldCheckAuth: to.meta.requiresAuth === true && !authStore.isAuthenticated
    })
    
    if (to.meta.requiresAuth === true && !authStore.isAuthenticated) {
      console.log('🔍 Router Guard - Auth required but not authenticated, checking auth...')
      
      try {
        const isAuthenticated = await authStore.checkAuth()
        console.log('🔍 Router Guard - Auth check result:', isAuthenticated)
        
        if (!isAuthenticated) {
          console.log('🔍 Router Guard - Auth check failed, redirecting to login')
          appStore.setLoading(false)
          next('/auth/login')
          return
        }
        
        console.log('🔍 Router Guard - Auth check passed, user is now authenticated')
      } catch (error) {
        console.error('❌ Router Guard - Auth check error:', error)
        appStore.setLoading(false)
        next('/auth/login')
        return
      }
    }

    // Redirect authenticated users away from guest pages
    if (to.meta.requiresGuest && authStore.isAuthenticated) {
      console.log('🔍 Router Guard - Guest page but user authenticated, redirecting to dashboard')
      next(authStore.defaultDashboardRoute)
      return
    }

    // Check role requirements
    if (to.meta.requiresRole) {
      if (!authStore.user) {
        console.log('🔍 Router Guard - Role required but user not authenticated, redirecting to login')
        next('/auth/login')
        return
      }
      
      const requiredRoles = Array.isArray(to.meta.requiresRole) 
        ? to.meta.requiresRole 
        : [to.meta.requiresRole]
      
      console.log('🔍 Router Guard - Role check:', {
        requiredRoles,
        userRole: authStore.user.role,
        hasRole: requiredRoles.includes(authStore.user.role)
      })
      
      if (!requiredRoles.includes(authStore.user.role)) {
        console.log('🔍 Router Guard - Role check failed, redirecting to unauthorized')
        next('/unauthorized')
        return
      }
    }

    // Check permission requirements
    if (to.meta.requiresPermission && authStore.user) {
      const requiredPermissions = Array.isArray(to.meta.requiresPermission)
        ? to.meta.requiresPermission
        : [to.meta.requiresPermission]
      
      const hasPermission = requiredPermissions.some(permission =>
        authStore.user?.permissions.includes(permission)
      )
      
      console.log('🔍 Router Guard - Permission check:', {
        requiredPermissions,
        userPermissions: authStore.user.permissions,
        hasPermission
      })
      
      if (!hasPermission) {
        console.log('🔍 Router Guard - Permission check failed, redirecting to unauthorized')
        next('/unauthorized')
        return
      }
    }

    // Check team requirements
    if (to.meta.requiresTeam && authStore.user && !authStore.user.teamId) {
      console.log('🔍 Router Guard - Team required but user has no team')
      notificationStore.warning('Team Required', 'You need to be part of a team to access this page.')
      next(authStore.defaultDashboardRoute)
      return
    }

    // Check email verification
    if (to.meta.requiresVerification && authStore.user && !authStore.user.emailVerified) {
      console.log('🔍 Router Guard - Email verification required')
      notificationStore.warning('Email Verification Required', 'Please verify your email address to continue.')
      next('/auth/verify-email')
      return
    }

    console.log('🔍 Router Guard - All checks passed, proceeding to route')
    next()
  } catch (error) {
    console.error('❌ Router Guard - Navigation error:', error)
    // Navigation guard error handling
    notificationStore.error('Navigation Error', 'An error occurred while navigating.')
    next('/server-error')
  }
})

router.afterEach((to) => {
  const appStore = useAppStore()

  // Hide loading
  appStore.setLoading(false)

  // Set page title and breadcrumbs
  if (to.meta.title) {
    appStore.setPageTitle(to.meta.title as string, to.meta.description as string)
  }

  if (to.meta.breadcrumbs) {
    appStore.setBreadcrumbs(to.meta.breadcrumbs as any[])
  }

  // Track page view (analytics)
  if (import.meta.env.PROD) {
    // Add analytics tracking here
    // Page view tracked: to.path
  }
})

export default router
