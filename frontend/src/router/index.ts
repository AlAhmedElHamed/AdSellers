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

// Note: Layout selection is handled by DynamicLayout.vue based on user role
// No need for dynamic layout imports here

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
const Transactions = () => import('@/views/dashboard/admin/finance/Transactions.vue')
const Invoices = () => import('@/views/dashboard/admin/finance/Invoices.vue')
const Payments = () => import('@/views/dashboard/admin/finance/Payments.vue')
const FinancialReports = () => import('@/views/dashboard/admin/finance/FinancialReports.vue')
const SystemSettings = () => import('@/views/dashboard/admin/system/Settings.vue')
const SystemIntegrations = () => import('@/views/dashboard/admin/system/Integrations.vue')
const SystemApiManagement = () => import('@/views/dashboard/admin/system/ApiManagement.vue')
const SystemAudit = () => import('@/views/dashboard/admin/system/SystemAudit.vue')
const SupportTickets = () => import('@/views/dashboard/admin/support/SupportTickets.vue')
const SupportMessages = () => import('@/views/dashboard/admin/support/Messages.vue')
const SupportNotifications = () => import('@/views/dashboard/admin/support/Notifications.vue')
const MonitoringSystem = () => import('@/views/dashboard/admin/monitoring/SystemMonitoring.vue')
const MonitoringUsers = () => import('@/views/dashboard/admin/monitoring/UserAnalytics.vue')
const MonitoringPlatform = () => import('@/views/dashboard/admin/monitoring/PlatformAnalytics.vue')
const MonitoringLogs = () => import('@/views/dashboard/admin/monitoring/SystemLogs.vue')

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
      // Admin routes moved to top-level /admin path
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

          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Super Admin', active: true }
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
       },
       // Support routes
       {
         path: 'support/tickets',
         name: 'AdminSupportTickets',
         component: SupportTickets,
         meta: {
           title: 'Support Tickets',
           description: 'Manage customer support tickets and requests',
           breadcrumbs: [
             { text: 'Admin Dashboard', href: '/admin/dashboard' },
             { text: 'Support', href: '/admin/support' },
             { text: 'Tickets', active: true }
           ]
         }
       },
       {
         path: 'support/messages',
         name: 'AdminSupportMessages',
         component: SupportMessages,
         meta: {
           title: 'Messages',
           description: 'Manage customer messages and communications',
           breadcrumbs: [
             { text: 'Admin Dashboard', href: '/admin/dashboard' },
             { text: 'Support', href: '/admin/support' },
             { text: 'Messages', active: true }
           ]
         }
       },
       {
         path: 'support/notifications',
         name: 'AdminSupportNotifications',
         component: SupportNotifications,
         meta: {
           title: 'Notifications',
           description: 'Manage system notifications and alerts',
           breadcrumbs: [
             { text: 'Admin Dashboard', href: '/admin/dashboard' },
             { text: 'Support', href: '/admin/support' },
             { text: 'Notifications', active: true }
           ]
         }
       },
       // User Management routes
       {
         path: 'users/create',
         name: 'AdminCreateUser',
         component: () => import('@/views/dashboard/admin/users/CreateUser.vue'),
         meta: {
           title: 'Create User',
           description: 'Create new system user',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Dashboard', href: '/dashboard' },
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Users', href: '/admin/users' },
             { text: 'Create User', active: true }
           ]
         }
       },
       {
         path: 'roles',
         name: 'AdminUserRoles',
         component: () => import('@/views/dashboard/admin/users/Roles.vue'),
         meta: {
           title: 'Roles & Permissions',
           description: 'Manage user roles and permissions',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Dashboard', href: '/dashboard' },
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Roles & Permissions', active: true }
           ]
         }
       },
       // Agency Management routes
       {
         path: 'agencies',
         name: 'AdminAgencies',
         component: () => import('@/views/dashboard/admin/agencies/Agencies.vue'),
         meta: {
           title: 'All Agencies',
           description: 'View and manage all agencies',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
              { text: 'Dashboard', href: '/dashboard' },
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Agencies', active: true }
            ]
         }
       },
       {
         path: 'agencies/create',
         name: 'AdminCreateAgency',
         component: () => import('@/views/dashboard/admin/agencies/CreateAgency.vue'),
         meta: {
           title: 'Create Agency',
           description: 'Register new agency',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
              { text: 'Dashboard', href: '/dashboard' },
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Agencies', href: '/admin/agencies' },
              { text: 'Create Agency', active: true }
            ]
         }
       },
       {
         path: 'agencies/approvals',
         name: 'AdminAgencyApprovals',
         component: () => import('@/views/dashboard/admin/agencies/AgencyApprovals.vue'),
         meta: {
           title: 'Pending Approvals',
           description: 'Review pending agency applications',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
              { text: 'Dashboard', href: '/dashboard' },
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Agencies', href: '/admin/agencies' },
              { text: 'Pending Approvals', active: true }
            ]
         }
       },
       // Campaign Management routes
       {
         path: 'campaigns',
         name: 'AdminCampaigns',
         component: () => import('@/views/dashboard/admin/campaigns/Campaigns.vue'),
         meta: {
           title: 'All Campaigns',
           description: 'View and manage all campaigns',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
              { text: 'Dashboard', href: '/dashboard' },
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Campaigns', active: true }
            ]
         }
       },
       {
         path: 'campaigns/analytics',
         name: 'AdminCampaignAnalytics',
         component: () => import('@/views/dashboard/admin/campaigns/CampaignAnalytics.vue'),
         meta: {
           title: 'Campaign Analytics',
           description: 'Analyze campaign performance and metrics',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
              { text: 'Dashboard', href: '/dashboard' },
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Campaigns', href: '/admin/campaigns' },
              { text: 'Analytics', active: true }
            ]
         }
       },
       {
         path: 'campaigns/moderation',
         name: 'AdminContentModeration',
         component: () => import('@/views/dashboard/admin/campaigns/ContentModeration.vue'),
         meta: {
           title: 'Content Moderation',
           description: 'Review and moderate campaign content',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
              { text: 'Dashboard', href: '/dashboard' },
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Campaigns', href: '/admin/campaigns' },
              { text: 'Content Moderation', active: true }
            ]
         }
       },
       // Content Management routes
       {
         path: 'content/ads',
         name: 'AdminAdsLibrary',
         component: () => import('@/views/dashboard/admin/content/AdsLibrary.vue'),
         meta: {
           title: 'Ads Library',
           description: 'Browse and manage ad content',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Dashboard', href: '/dashboard' },
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Content', href: '/admin/content' },
             { text: 'Ads Library', active: true }
           ]
         }
       },
       {
         path: 'content/creatives',
         name: 'AdminCreativeAssets',
         component: () => import('@/views/dashboard/admin/content/CreativeAssets.vue'),
         meta: {
           title: 'Creative Assets',
           description: 'Manage creative assets and media files',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Dashboard', href: '/dashboard' },
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Content', href: '/admin/content' },
             { text: 'Creative Assets', active: true }
           ]
         }
       },
       {
         path: 'content/templates',
         name: 'AdminAdTemplates',
         component: () => import('@/views/dashboard/admin/content/AdTemplates.vue'),
         meta: {
           title: 'Ad Templates',
           description: 'Create and manage reusable ad templates',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Dashboard', href: '/dashboard' },
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Content', href: '/admin/content' },
             { text: 'Ad Templates', active: true }
           ]
         }
       },
       // Monitoring routes
       {
         path: 'monitoring/system',
         name: 'AdminMonitoringSystem',
         component: MonitoringSystem,
         meta: {
           title: 'System Monitoring',
           description: 'Monitor system performance and health',
           breadcrumbs: [
             { text: 'Admin Dashboard', href: '/admin/dashboard' },
             { text: 'Monitoring', href: '/admin/monitoring' },
             { text: 'System', active: true }
           ]
         }
       },
       {
         path: 'monitoring/users',
         name: 'AdminMonitoringUsers',
         component: MonitoringUsers,
         meta: {
           title: 'User Analytics',
           description: 'Analyze user behavior and engagement metrics',
           breadcrumbs: [
             { text: 'Admin Dashboard', href: '/admin/dashboard' },
             { text: 'Monitoring', href: '/admin/monitoring' },
             { text: 'Users', active: true }
           ]
         }
       },
       {
         path: 'monitoring/platform',
         name: 'AdminMonitoringPlatform',
         component: MonitoringPlatform,
         meta: {
           title: 'Platform Analytics',
           description: 'Monitor platform performance and usage statistics',
           breadcrumbs: [
             { text: 'Admin Dashboard', href: '/admin/dashboard' },
             { text: 'Monitoring', href: '/admin/monitoring' },
             { text: 'Platform', active: true }
           ]
         }
       },
       {
         path: 'monitoring/logs',
         name: 'AdminMonitoringLogs',
         component: MonitoringLogs,
         meta: {
           title: 'System Logs',
           description: 'View and analyze system logs and events',
           breadcrumbs: [
             { text: 'Admin Dashboard', href: '/admin/dashboard' },
             { text: 'Monitoring', href: '/admin/monitoring' },
             { text: 'Logs', active: true }
           ]
         }
       }
     ]
   },

  // Removed conflicting layout routes - all routes now use DynamicLayout
  // Super Admin and Admin routes are handled within /dashboard section

  {
    path: '/super-admin',
    redirect: '/dashboard/super-admin',
    meta: { requiresAuth: true, requiresRole: USER_ROLES.SUPER_ADMIN }
  },

  {
    path: '/admin',
    component: DynamicLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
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
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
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
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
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
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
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
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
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
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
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
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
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
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'Reports', active: true }
          ]
        }
      },
      // Finance routes
      {
        path: 'finance/transactions',
        name: 'AdminTransactions',
        component: Transactions,
        meta: {
          title: 'Transactions',
          description: 'View and manage all financial transactions',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'Finance', href: '/admin/finance' },
            { text: 'Transactions', active: true }
          ]
        }
      },
      {
        path: 'finance/invoices',
        name: 'AdminInvoices',
        component: Invoices,
        meta: {
          title: 'Invoices',
          description: 'Manage invoices and billing',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'Finance', href: '/admin/finance' },
            { text: 'Invoices', active: true }
          ]
        }
      },
      {
        path: 'finance/payments',
        name: 'AdminPayments',
        component: Payments,
        meta: {
          title: 'Payment Methods',
          description: 'Manage payment methods and processing',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'Finance', href: '/admin/finance' },
            { text: 'Payments', active: true }
          ]
        }
      },
      {
        path: 'finance/reports',
        name: 'AdminFinancialReports',
        component: FinancialReports,
        meta: {
          title: 'Financial Reports',
          description: 'Generate financial reports and analytics',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'Finance', href: '/admin/finance' },
            { text: 'Reports', active: true }
          ]
        }
      },
      // System routes
      {
        path: 'system/settings',
        name: 'AdminSystemSettings',
        component: SystemSettings,
        meta: {
          title: 'System Settings',
          description: 'Configure system-wide settings and preferences',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'System', href: '/admin/system' },
            { text: 'Settings', active: true }
          ]
        }
      },
      {
        path: 'system/integrations',
        name: 'AdminSystemIntegrations',
        component: SystemIntegrations,
        meta: {
          title: 'Integrations',
          description: 'Manage third-party integrations and connections',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'System', href: '/admin/system' },
            { text: 'Integrations', active: true }
          ]
        }
      },
      {
        path: 'system/api',
        name: 'AdminSystemApi',
        component: SystemApiManagement,
        meta: {
          title: 'API Management',
          description: 'Manage API keys, endpoints, and access controls',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'System', href: '/admin/system' },
            { text: 'API Management', active: true }
          ]
        }
      },
      {
        path: 'system/audit',
        name: 'AdminSystemAudit',
        component: SystemAudit,
        meta: {
          title: 'System Audit',
          description: 'View system audit logs and security events',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'System', href: '/admin/system' },
            { text: 'Audit', active: true }
          ]
        }
      }
    ]
  },

  {
    path: '/tech-support',
    redirect: '/dashboard/tech-support',
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT] }
  },

  {
    path: '/agency',
    redirect: '/agency/dashboard',
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.AGENCY] }
  },

  {
    path: '/media-buyer',
    redirect: '/dashboard/media-buyer',
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.MEDIA_BUYER] }
  },

  // Profile Routes
  {
    path: '/profile',
    component: DynamicLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/profile/security'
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
        path: 'profile',
        name: 'Profile',
        component: Profile,
        meta: {
          title: 'Profile Settings',
          description: 'Manage your profile information',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Profile', href: '/profile' },
            { text: 'Profile', active: true }
          ]
        }
      },
      {
        path: '2fa-setup',
        name: 'TwoFactorSetup',
        component: TwoFactorSetup,
        meta: {
          title: 'Two-Factor Authentication Setup',
          description: 'Set up two-factor authentication',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Profile', href: '/profile' },
            { text: '2FA Setup', active: true }
          ]
        }
      }
    ]
  },

  // Campaigns Routes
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
          description: 'Manage your advertising campaigns',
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
          description: 'Create a new advertising campaign',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Campaigns', href: '/campaigns' },
            { text: 'Create', active: true }
          ]
        }
      },
      {
        path: ':id/edit',
        name: 'CampaignEdit',
        component: CampaignEdit,
        meta: {
          title: 'Edit Campaign',
          description: 'Edit campaign details',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Campaigns', href: '/campaigns' },
            { text: 'Edit', active: true }
          ]
        }
      },
      {
        path: ':id',
        name: 'CampaignView',
        component: CampaignView,
        meta: {
          title: 'Campaign Details',
          description: 'View campaign details and performance',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Campaigns', href: '/campaigns' },
            { text: 'Details', active: true }
          ]
        }
      }
    ]
  },

  // Leads Routes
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

  // Analytics Routes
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
          description: 'View analytics and insights',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Analytics', active: true }
          ]
        }
      }
    ]
  },

  // Profile Routes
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

  // Admin Dashboard - Top-level admin routes
  {
    path: '/admin',
    component: DynamicLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN] },
    children: [
      {
        path: '',
        redirect: 'dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: AdminDashboard,
        meta: {
          title: 'Admin Dashboard',
          description: 'Platform administration and user management',
          requiresAuth: true,
          requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
          breadcrumbs: [
            { text: 'Admin Dashboard', active: true }
          ]
        }
      },
      // User Management routes
      {
        path: 'users/create',
        name: 'AdminCreateUser',
        component: () => import('@/views/dashboard/admin/users/CreateUser.vue'),
        meta: {
          title: 'Create User',
          description: 'Create new system user',
          requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
          breadcrumbs: [
            { text: 'Admin', href: '/admin/dashboard' },
            { text: 'Users', href: '/admin/users' },
            { text: 'Create User', active: true }
          ]
        }
      },
      {
        path: 'roles',
        name: 'AdminUserRoles',
        component: () => import('@/views/dashboard/admin/users/Roles.vue'),
        meta: {
          title: 'Roles & Permissions',
          description: 'Manage user roles and permissions',
          requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
          breadcrumbs: [
            { text: 'Admin', href: '/admin/dashboard' },
            { text: 'Roles & Permissions', active: true }
          ]
        }
      },
      // Agency Management routes
      {
        path: 'agencies',
        name: 'AdminAgencies',
        component: () => import('@/views/dashboard/admin/agencies/Agencies.vue'),
        meta: {
          title: 'All Agencies',
          description: 'View and manage all agencies',
          requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
          breadcrumbs: [
            { text: 'Admin', href: '/admin/dashboard' },
            { text: 'Agencies', active: true }
          ]
        }
      },
      {
        path: 'agencies/create',
        name: 'AdminCreateAgency',
        component: () => import('@/views/dashboard/admin/agencies/CreateAgency.vue'),
        meta: {
          title: 'Create Agency',
          description: 'Register new agency',
          requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
          breadcrumbs: [
            { text: 'Admin', href: '/admin/dashboard' },
            { text: 'Agencies', href: '/admin/agencies' },
            { text: 'Create Agency', active: true }
          ]
        }
      },
      {
        path: 'agencies/approvals',
        name: 'AdminAgencyApprovals',
        component: () => import('@/views/dashboard/admin/agencies/AgencyApprovals.vue'),
        meta: {
          title: 'Pending Approvals',
          description: 'Review pending agency applications',
          requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
          breadcrumbs: [
            { text: 'Admin', href: '/admin/dashboard' },
            { text: 'Agencies', href: '/admin/agencies' },
            { text: 'Pending Approvals', active: true }
          ]
        }
      },
      // Content Management routes
       {
         path: 'content/ads',
         name: 'AdminContentAds',
         component: () => import('@/views/dashboard/admin/content/AdsLibrary.vue'),
         meta: {
           title: 'Ad Content Management',
           description: 'Manage and moderate ad content',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Content', href: '/admin/content' },
             { text: 'Ads', active: true }
           ]
         }
       },
       {
         path: 'content/templates',
         name: 'AdminContentTemplates',
         component: () => import('@/views/dashboard/admin/content/AdTemplates.vue'),
         meta: {
           title: 'Ad Templates',
           description: 'Manage ad templates',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Content', href: '/admin/content' },
             { text: 'Templates', active: true }
           ]
         }
       },
       {
         path: 'content/creatives',
         name: 'AdminContentCreatives',
         component: () => import('@/views/dashboard/admin/content/CreativeAssets.vue'),
         meta: {
           title: 'Creative Assets',
           description: 'Manage creative assets',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Content', href: '/admin/content' },
             { text: 'Creatives', active: true }
           ]
         }
       },
       // Monitoring & Analytics routes
       {
         path: 'monitoring',
         name: 'AdminMonitoring',
         component: MonitoringSystem,
         meta: {
           title: 'System Monitoring',
           description: 'Monitor system performance and health',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Monitoring', active: true }
           ]
         }
       },
       {
         path: 'monitoring/analytics',
         name: 'AdminMonitoringAnalytics',
         component: MonitoringPlatform,
         meta: {
           title: 'Platform Analytics',
           description: 'View platform analytics and insights',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Monitoring', href: '/admin/monitoring' },
             { text: 'Analytics', active: true }
           ]
         }
       },
       {
         path: 'monitoring/users',
         name: 'AdminUserAnalytics',
         component: MonitoringUsers,
         meta: {
           title: 'User Analytics',
           description: 'Analyze user behavior and engagement',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Monitoring', href: '/admin/monitoring' },
             { text: 'User Analytics', active: true }
           ]
         }
       },
       {
         path: 'monitoring/logs',
         name: 'AdminSystemLogs',
         component: MonitoringLogs,
         meta: {
           title: 'System Logs',
           description: 'View and analyze system logs',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Monitoring', href: '/admin/monitoring' },
             { text: 'System Logs', active: true }
           ]
         }
       },
       // Campaign Management routes
       {
         path: 'campaigns',
         name: 'AdminCampaigns',
         component: () => import('@/views/dashboard/admin/campaigns/Campaigns.vue'),
         meta: {
           title: 'Campaign Management',
           description: 'Manage and oversee all campaigns',
           requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
           breadcrumbs: [
             { text: 'Admin', href: '/admin/dashboard' },
             { text: 'Campaigns', active: true }
           ]
         }
       },
        {
           path: 'campaigns/moderation',
           name: 'AdminCampaignModeration',
           component: () => import('@/views/dashboard/admin/campaigns/ContentModeration.vue'),
          meta: {
            title: 'Campaign Moderation',
            description: 'Moderate and review campaigns',
            requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
            breadcrumbs: [
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Campaigns', href: '/admin/campaigns' },
              { text: 'Moderation', active: true }
            ]
          }
        },
        {
          path: 'campaigns/analytics',
          name: 'AdminCampaignAnalytics',
          component: () => import('@/views/dashboard/admin/campaigns/CampaignAnalytics.vue'),
          meta: {
            title: 'Campaign Analytics',
            description: 'Analyze campaign performance and metrics',
            requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
            breadcrumbs: [
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Campaigns', href: '/admin/campaigns' },
              { text: 'Analytics', active: true }
            ]
          }
        },
        // Support routes
        {
          path: 'support/messages',
          name: 'AdminSupportMessages',
          component: SupportMessages,
          meta: {
            title: 'Support Messages',
            description: 'Manage support messages',
            requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
            breadcrumbs: [
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Support', href: '/admin/support' },
              { text: 'Messages', active: true }
            ]
          }
        },
        {
          path: 'support/tickets',
          name: 'AdminSupportTickets',
          component: SupportTickets,
          meta: {
            title: 'Support Tickets',
            description: 'Manage support tickets',
            requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
            breadcrumbs: [
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Support', href: '/admin/support' },
              { text: 'Tickets', active: true }
            ]
          }
        },
        {
          path: 'support/notifications',
          name: 'AdminSupportNotifications',
          component: SupportNotifications,
          meta: {
            title: 'Support Notifications',
            description: 'Manage support notifications',
            requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
            breadcrumbs: [
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Support', href: '/admin/support' },
              { text: 'Notifications', active: true }
            ]
          }
        },
        // Additional monitoring routes
        {
          path: 'monitoring/platform',
          name: 'AdminMonitoringPlatform',
          component: MonitoringPlatform,
          meta: {
            title: 'Platform Monitoring',
            description: 'Monitor platform performance',
            requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
            breadcrumbs: [
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Monitoring', href: '/admin/monitoring' },
              { text: 'Platform', active: true }
            ]
          }
        },
        {
          path: 'monitoring/system',
          name: 'AdminMonitoringSystem',
          component: MonitoringSystem,
          meta: {
            title: 'System Monitoring',
            description: 'Monitor system health and performance',
            requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
            breadcrumbs: [
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Monitoring', href: '/admin/monitoring' },
              { text: 'System', active: true }
            ]
          }
        },
        // Profile route
        {
          path: 'profile',
          name: 'AdminProfile',
          component: Profile,
          meta: {
            title: 'Admin Profile',
            description: 'Manage admin profile settings',
            requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN],
            breadcrumbs: [
              { text: 'Admin', href: '/admin/dashboard' },
              { text: 'Profile', active: true }
            ]
          }
        }
    ]
  },
  {
    path: '/admin/teams',
    name: 'AdminTeams',
    component: AdminTeams,
    meta: {
      title: 'Team Management',
      description: 'Manage system teams',
      requiresAuth: true,
      requiresRole: ['admin', 'super_admin'],
      breadcrumbs: [
        { text: 'Dashboard', href: '/dashboard' },
        { text: 'Admin', href: '/admin' },
        { text: 'Teams', active: true }
      ]
    }
  },
  {
    path: '/admin/settings',
    name: 'AdminSettings',
    component: AdminSettings,
    meta: {
      title: 'System Settings',
      description: 'Configure system settings',
      requiresAuth: true,
      requiresRole: 'super_admin',
      breadcrumbs: [
        { text: 'Dashboard', href: '/dashboard' },
        { text: 'Admin', href: '/admin' },
        { text: 'Settings', active: true }
      ]
    }
  },
  {
    path: '/admin/security',
    name: 'EnterpriseSecurity',
    component: EnterpriseSecurity,
    meta: {
      title: 'Enterprise Security',
      description: 'Manage enterprise security features',
      requiresAuth: true,
      requiresRole: 'admin',
      breadcrumbs: [
        { text: 'Dashboard', href: '/dashboard' },
        { text: 'Admin', href: '/admin' },
        { text: 'Security', active: true }
      ]
    }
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

  // Agency routes
  {
    path: '/agency',
    component: DynamicLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.AGENCY] },
    children: [
      {
        path: '',
        redirect: '/agency/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AgencyDashboardMain',
        component: AgencyDashboard,
        meta: {
          title: 'Agency Dashboard',
          description: 'Agency management dashboard',
          breadcrumbs: [
            { text: 'Agency', active: true }
          ]
        }
      },
      {
        path: 'campaigns',
        name: 'AgencyCampaigns',
        component: Campaigns,
        meta: {
          title: 'Campaigns',
          description: 'Manage your campaigns',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Campaigns', active: true }
          ]
        }
      },
      {
        path: 'campaigns/create',
        name: 'AgencyCampaignCreate',
        component: CampaignCreate,
        meta: {
          title: 'Create Campaign',
          description: 'Create a new campaign',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Campaigns', href: '/agency/campaigns' },
            { text: 'Create', active: true }
          ]
        }
      },
      {
        path: 'campaigns/active',
        name: 'AgencyCampaignsActive',
        component: Campaigns,
        meta: {
          title: 'Active Campaigns',
          description: 'View and manage active campaigns',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Campaigns', href: '/agency/campaigns' },
            { text: 'Active', active: true }
          ]
        }
      },
      {
        path: 'campaigns/draft',
        name: 'AgencyCampaignsDraft',
        component: Campaigns,
        meta: {
          title: 'Draft Campaigns',
          description: 'Campaign drafts and templates',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Campaigns', href: '/agency/campaigns' },
            { text: 'Draft', active: true }
          ]
        }
      },
      {
        path: 'campaigns/completed',
        name: 'AgencyCampaignsCompleted',
        component: Campaigns,
        meta: {
          title: 'Completed Campaigns',
          description: 'Finished campaigns',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Campaigns', href: '/agency/campaigns' },
            { text: 'Completed', active: true }
          ]
        }
      },
      {
        path: 'clients',
        name: 'AgencyClients',
        component: () => import('@/components/agency/CollaborationHub.vue'),
        meta: {
          title: 'Clients',
          description: 'Manage your clients',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Clients', active: true }
          ]
        }
      },
      {
        path: 'clients/create',
        name: 'AgencyClientCreate',
        component: () => import('@/components/agency/wizards/ClientOnboardingWizard.vue'),
        meta: {
          title: 'Add Client',
          description: 'Add a new client',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Clients', href: '/agency/clients' },
            { text: 'Add Client', active: true }
          ]
        }
      },
      {
        path: 'collaboration-hub',
        name: 'AgencyCollaborationHub',
        component: () => import('@/components/agency/CollaborationHub.vue'),
        meta: {
          title: 'Collaboration Hub',
          description: 'Team collaboration and communication center',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Collaboration Hub', active: true }
          ]
        }
      },
      {
        path: 'performance',
        name: 'AgencyPerformance',
        component: Analytics,
        meta: {
          title: 'Performance',
          description: 'View performance analytics',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Performance', active: true }
          ]
        }
      },
      {
        path: 'performance-tracking',
        name: 'AgencyPerformanceTracking',
        component: Analytics,
        meta: {
          title: 'Performance Tracking',
          description: 'Track campaign performance metrics',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Performance Tracking', active: true }
          ]
        }
      },
      {
        path: 'performance/overview',
        name: 'AgencyPerformanceOverview',
        component: Analytics,
        meta: {
          title: 'Performance Overview',
          description: 'Overall performance metrics',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Performance', href: '/agency/performance' },
            { text: 'Overview', active: true }
          ]
        }
      },
      {
        path: 'performance/campaigns',
        name: 'AgencyPerformanceCampaigns',
        component: Analytics,
        meta: {
          title: 'Campaign Analytics',
          description: 'Individual campaign performance',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Performance', href: '/agency/performance' },
            { text: 'Campaigns', active: true }
          ]
        }
      },
      {
        path: 'performance/roi',
        name: 'AgencyPerformanceROI',
        component: Analytics,
        meta: {
          title: 'ROI Analysis',
          description: 'Return on investment analysis',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Performance', href: '/agency/performance' },
            { text: 'ROI Analysis', active: true }
          ]
        }
      },
      {
        path: 'performance/attribution',
        name: 'AgencyPerformanceAttribution',
        component: Analytics,
        meta: {
          title: 'Attribution',
          description: 'Attribution modeling and analysis',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Performance', href: '/agency/performance' },
            { text: 'Attribution', active: true }
          ]
        }
      },
      {
        path: 'performance/reports',
        name: 'AgencyPerformanceReports',
        component: Reports,
        meta: {
          title: 'Custom Reports',
          description: 'Create and manage custom reports',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Performance', href: '/agency/performance' },
            { text: 'Reports', active: true }
          ]
        }
      },
      {
        path: 'budget',
        name: 'AgencyBudget',
        component: () => import('@/views/billing/WalletSystem.vue'),
        meta: {
          title: 'Budget',
          description: 'Manage budget and finances',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Budget', active: true }
          ]
        }
      },
      {
        path: 'budget/overview',
        name: 'AgencyBudgetOverview',
        component: () => import('@/views/billing/WalletSystem.vue'),
        meta: {
          title: 'Budget Overview',
          description: 'Overall budget status',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Budget', href: '/agency/budget' },
            { text: 'Overview', active: true }
          ]
        }
      },
      {
        path: 'budget/allocation',
        name: 'AgencyBudgetAllocation',
        component: () => import('@/views/billing/WalletSystem.vue'),
        meta: {
          title: 'Budget Allocation',
          description: 'Allocate budgets across campaigns',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Budget', href: '/agency/budget' },
            { text: 'Allocation', active: true }
          ]
        }
      },
      {
        path: 'budget/tracking',
        name: 'AgencyBudgetTracking',
        component: () => import('@/views/billing/WalletSystem.vue'),
        meta: {
          title: 'Spend Tracking',
          description: 'Track campaign spending',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Budget', href: '/agency/budget' },
            { text: 'Tracking', active: true }
          ]
        }
      },
      {
        path: 'budget/forecasting',
        name: 'AgencyBudgetForecasting',
        component: () => import('@/views/billing/WalletSystem.vue'),
        meta: {
          title: 'Budget Forecasting',
          description: 'Budget forecasting and planning',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Budget', href: '/agency/budget' },
            { text: 'Forecasting', active: true }
          ]
        }
      },
      {
        path: 'budget/alerts',
        name: 'AgencyBudgetAlerts',
        component: () => import('@/views/billing/WalletSystem.vue'),
        meta: {
          title: 'Budget Alerts',
          description: 'Budget threshold alerts',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Budget', href: '/agency/budget' },
            { text: 'Alerts', active: true }
          ]
        }
      },
      {
        path: 'leads',
        name: 'AgencyLeads',
        component: () => import('@/views/leads/LeadDashboard.vue'),
        meta: {
          title: 'Leads',
          description: 'Track and manage leads',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Leads', active: true }
          ]
        }
      },
      {
        path: 'leads/overview',
        name: 'AgencyLeadsOverview',
        component: () => import('@/views/leads/LeadDashboard.vue'),
        meta: {
          title: 'Lead Overview',
          description: 'Lead generation overview',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Leads', href: '/agency/leads' },
            { text: 'Overview', active: true }
          ]
        }
      },
      {
        path: 'leads/tracking',
        name: 'AgencyLeadsTracking',
        component: () => import('@/views/leads/Leads.vue'),
        meta: {
          title: 'Lead Tracking',
          description: 'Track lead sources and quality',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Leads', href: '/agency/leads' },
            { text: 'Tracking', active: true }
          ]
        }
      },
      {
        path: 'leads/conversion',
        name: 'AgencyLeadsConversion',
        component: () => import('@/views/leads/LeadQualificationEngine.vue'),
        meta: {
          title: 'Conversion Tracking',
          description: 'Track lead conversions',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Leads', href: '/agency/leads' },
            { text: 'Conversion', active: true }
          ]
        }
      },
      {
        path: 'leads/attribution',
        name: 'AgencyLeadsAttribution',
        component: () => import('@/views/leads/CRMIntegration.vue'),
        meta: {
          title: 'Lead Attribution',
          description: 'Lead attribution analysis',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Leads', href: '/agency/leads' },
            { text: 'Attribution', active: true }
          ]
        }
      },
      {
        path: 'team',
        name: 'AgencyTeam',
        component: Team,
        meta: {
          title: 'Team',
          description: 'Manage your team',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Team', active: true }
          ]
        }
      },
      {
        path: 'team/members',
        name: 'AgencyTeamMembers',
        component: Team,
        meta: {
          title: 'Team Members',
          description: 'Manage team members',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Team', href: '/agency/team' },
            { text: 'Members', active: true }
          ]
        }
      },
      {
        path: 'team/roles',
        name: 'AgencyTeamRoles',
        component: Team,
        meta: {
          title: 'Roles & Permissions',
          description: 'Manage roles and permissions',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Team', href: '/agency/team' },
            { text: 'Roles', active: true }
          ]
        }
      },
      {
        path: 'team/invitations',
        name: 'AgencyTeamInvitations',
        component: Team,
        meta: {
          title: 'Invitations',
          description: 'Manage team invitations',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Team', href: '/agency/team' },
            { text: 'Invitations', active: true }
          ]
        }
      },
      {
        path: 'team/activity',
        name: 'AgencyTeamActivity',
        component: Team,
        meta: {
          title: 'Team Activity',
          description: 'Team activity and performance',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Team', href: '/agency/team' },
            { text: 'Activity', active: true }
          ]
        }
      },
      {
        path: 'profile',
        name: 'AgencyProfile',
        component: Profile,
        meta: {
          title: 'Profile',
          description: 'Manage your profile',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Profile', active: true }
          ]
        }
      },
      {
        path: 'settings',
        name: 'AgencySettings',
        component: () => import('@/views/profile/Profile.vue'),
        meta: {
          title: 'Settings',
          description: 'Agency settings',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Settings', active: true }
          ]
        }
      },
      {
        path: 'billing',
        name: 'AgencyBilling',
        component: () => import('@/views/billing/PaymentManagement.vue'),
        meta: {
          title: 'Billing',
          description: 'Manage billing and subscriptions',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Billing', active: true }
          ]
        }
      },
      {
        path: 'notifications',
        name: 'AgencyNotifications',
        component: () => import('@/views/dashboard/admin/support/Notifications.vue'),
        meta: {
          title: 'Notifications',
          description: 'View notifications',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Notifications', active: true }
          ]
        }
      },
      {
        path: 'reports',
        name: 'AgencyReports',
        component: Reports,
        meta: {
          title: 'Reports',
          description: 'View reports and analytics',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Reports', active: true }
          ]
        }
      },
      {
        path: 'activity',
        name: 'AgencyActivity',
        component: () => import('@/components/dashboard/ActivityFeed.vue'),
        meta: {
          title: 'Activity',
          description: 'View recent activity',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Activity', active: true }
          ]
        }
      },
      {
        path: 'financial-management',
        name: 'AgencyFinancialManagement',
        component: () => import('@/views/billing/FinancialReporting.vue'),
        meta: {
          title: 'Financial Management',
          description: 'Manage agency finances and reporting',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Financial Management', active: true }
          ]
        }
      },
      {
        path: 'support/create',
        name: 'AgencySupportCreate',
        component: () => import('@/views/support/SupportTickets.vue'),
        meta: {
          title: 'Create Support Ticket',
          description: 'Create a new support ticket',
          breadcrumbs: [
            { text: 'Agency', href: '/agency' },
            { text: 'Support', active: true }
          ]
        }
      }
    ]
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


