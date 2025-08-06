import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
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
const SuperAdminDashboard = () => import('@/views/dashboard/superadmin/index.vue')
const AdminDashboard = () => import('@/views/dashboard/admin/index.vue')
const RoutingDebug = () => import('@/views/debug/RoutingDebug.vue')
const RouteTest = () => import('@/views/debug/RouteTest.vue')
const TechSupportDashboard = () => import('@/views/dashboard/support/index.vue')
const AgencyDashboard = () => import('@/views/dashboard/agency/index.vue')
const MediaBuyerDashboard = () => import('@/views/dashboard/mediabuyer/index.vue')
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

// Note: Legacy component imports removed after migration to modular dashboards
// Individual dashboard components are now loaded through their respective index.vue files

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
    redirect: (_to) => {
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

  // Main application routes - General dashboard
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

  // Super Admin Routes - /{role}/{page}/{subpage} pattern
  {
    path: '/superadmin',
    component: DynamicLayout,
    meta: { requiresAuth: true, requiresRole: USER_ROLES.SUPER_ADMIN },
    children: [
      {
        path: '',
        redirect: '/superadmin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'SuperAdminDashboard',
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
        path: 'users',
        name: 'SuperAdminUsers',
        component: () => import('@/views/admin/Users.vue'),
        meta: {
          title: 'User Management',
          description: 'Manage all platform users',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Users', active: true }
          ]
        }
      },
      {
        path: 'users/create',
        name: 'SuperAdminCreateUser',
        component: () => import('@/views/dashboard/superadmin/UserManagement.vue'),
        meta: {
          title: 'Create User',
          description: 'Create new system user',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Users', href: '/superadmin/users' },
            { text: 'Create User', active: true }
          ]
        }
      },
      {
        path: 'users/roles',
        name: 'SuperAdminUserRoles',
        component: () => import('@/views/dashboard/superadmin/UserManagement.vue'),
        meta: {
          title: 'Roles & Permissions',
          description: 'Manage user roles and permissions',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Users', href: '/superadmin/users' },
            { text: 'Roles & Permissions', active: true }
          ]
        }
      },
      {
        path: 'agencies',
        name: 'SuperAdminAgencies',
        component: () => import('@/views/dashboard/superadmin/UserManagement.vue'),
        meta: {
          title: 'Agency Management',
          description: 'Manage all agencies',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Agencies', active: true }
          ]
        }
      },
      {
        path: 'agencies/create',
        name: 'SuperAdminCreateAgency',
        component: () => import('@/views/dashboard/superadmin/UserManagement.vue'),
        meta: {
          title: 'Create Agency',
          description: 'Register new agency',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Agencies', href: '/superadmin/agencies' },
            { text: 'Create Agency', active: true }
          ]
        }
      },
      {
        path: 'agencies/approvals',
        name: 'SuperAdminAgencyApprovals',
        component: () => import('@/views/dashboard/superadmin/UserManagement.vue'),
        meta: {
          title: 'Agency Approvals',
          description: 'Review pending agency applications',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Agencies', href: '/superadmin/agencies' },
            { text: 'Approvals', active: true }
          ]
        }
      },
      {
        path: 'campaigns',
        name: 'SuperAdminCampaigns',
        component: () => import('@/views/dashboard/superadmin/SystemOverview.vue'),
        meta: {
          title: 'Campaign Management',
          description: 'Manage all campaigns',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Campaigns', active: true }
          ]
        }
      },
      {
        path: 'campaigns/analytics',
        name: 'SuperAdminCampaignAnalytics',
        component: () => import('@/views/dashboard/superadmin/SystemOverview.vue'),
        meta: {
          title: 'Campaign Analytics',
          description: 'Analyze campaign performance',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Campaigns', href: '/superadmin/campaigns' },
            { text: 'Analytics', active: true }
          ]
        }
      },
      {
        path: 'campaigns/moderation',
        name: 'SuperAdminContentModeration',
        component: () => import('@/views/dashboard/superadmin/SystemOverview.vue'),
        meta: {
          title: 'Content Moderation',
          description: 'Review and moderate campaign content',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Campaigns', href: '/superadmin/campaigns' },
            { text: 'Moderation', active: true }
          ]
        }
      },
      {
        path: 'content',
        name: 'SuperAdminContent',
        component: () => import('@/views/dashboard/superadmin/SystemOverview.vue'),
        meta: {
          title: 'Content Management',
          description: 'Manage platform content',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Content', active: true }
          ]
        }
      },
      {
        path: 'content/ads-library',
        name: 'SuperAdminAdsLibrary',
        component: () => import('@/views/dashboard/superadmin/SystemOverview.vue'),
        meta: {
          title: 'Ads Library',
          description: 'Browse and manage ad content',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Content', href: '/superadmin/content' },
            { text: 'Ads Library', active: true }
          ]
        }
      },
      {
        path: 'content/creative-assets',
        name: 'SuperAdminCreativeAssets',
        component: () => import('@/views/dashboard/superadmin/SystemOverview.vue'),
        meta: {
          title: 'Creative Assets',
          description: 'Manage creative assets and media files',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Content', href: '/superadmin/content' },
            { text: 'Creative Assets', active: true }
          ]
        }
      },
      {
        path: 'content/templates',
        name: 'SuperAdminAdTemplates',
        component: () => import('@/views/dashboard/superadmin/SystemOverview.vue'),
        meta: {
          title: 'Ad Templates',
          description: 'Create and manage reusable ad templates',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Content', href: '/superadmin/content' },
            { text: 'Templates', active: true }
          ]
        }
      },
      {
        path: 'monitoring',
        name: 'SuperAdminMonitoring',
        component: () => import('@/views/dashboard/superadmin/SystemOverview.vue'),
        meta: {
          title: 'System Monitoring',
          description: 'Monitor system performance and health',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Monitoring', active: true }
          ]
        }
      },
      {
        path: 'monitoring/system',
        name: 'SuperAdminMonitoringSystem',
        component: MonitoringSystem,
        meta: {
          title: 'System Health',
          description: 'Monitor system performance and health',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Monitoring', href: '/superadmin/monitoring' },
            { text: 'System', active: true }
          ]
        }
      },
      {
        path: 'monitoring/users',
        name: 'SuperAdminMonitoringUsers',
        component: MonitoringUsers,
        meta: {
          title: 'User Analytics',
          description: 'Analyze user behavior and engagement metrics',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Monitoring', href: '/superadmin/monitoring' },
            { text: 'Users', active: true }
          ]
        }
      },
      {
        path: 'monitoring/platform',
        name: 'SuperAdminMonitoringPlatform',
        component: MonitoringPlatform,
        meta: {
          title: 'Platform Analytics',
          description: 'Monitor platform performance and usage statistics',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Monitoring', href: '/superadmin/monitoring' },
            { text: 'Platform', active: true }
          ]
        }
      },
      {
        path: 'monitoring/logs',
        name: 'SuperAdminMonitoringLogs',
        component: MonitoringLogs,
        meta: {
          title: 'System Logs',
          description: 'View and analyze system logs and events',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Monitoring', href: '/superadmin/monitoring' },
            { text: 'Logs', active: true }
          ]
        }
      },
      {
        path: 'team',
        name: 'SuperAdminTeam',
        component: () => import('@/views/team/Team.vue'),
        meta: {
          title: 'Team Management',
          description: 'Manage platform team members',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Team', active: true }
          ]
        }
      },
      {
        path: 'billing',
        name: 'SuperAdminBilling',
        component: () => import('@/views/billing/Billing.vue'),
        meta: {
          title: 'Billing Management',
          description: 'Manage platform billing and subscriptions',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Billing', active: true }
          ]
        }
      },
      {
        path: 'analytics',
        name: 'SuperAdminAnalytics',
        component: () => import('@/views/analytics/Analytics.vue'),
        meta: {
          title: 'Analytics & Reports',
          description: 'Platform analytics and reporting dashboard',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Analytics', active: true }
          ]
        }
      },
      {
        path: 'leads',
        name: 'SuperAdminLeads',
        component: () => import('@/views/leads/Leads.vue'),
        meta: {
          title: 'Lead Management',
          description: 'Manage and track leads',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Leads', active: true }
          ]
        }
      },
      {
        path: 'tickets',
        name: 'SuperAdminTickets',
        component: () => import('@/views/support/Tickets.vue'),
        meta: {
          title: 'Support Queue',
          description: 'Manage support tickets and customer inquiries',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Support Queue', active: true }
          ]
        }
      },
      {
        path: 'knowledge-base',
        name: 'SuperAdminKnowledgeBase',
        component: () => import('@/views/support/KnowledgeBase.vue'),
        meta: {
          title: 'Knowledge Base',
          description: 'Manage knowledge base articles and documentation',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Knowledge Base', active: true }
          ]
        }
      },
      {
        path: 'system-health',
        name: 'SuperAdminSystemHealth',
        component: () => import('@/views/monitoring/SystemHealth.vue'),
        meta: {
          title: 'System Health',
          description: 'Monitor system health and performance metrics',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'System Health', active: true }
          ]
        }
      },
      {
        path: 'settings',
        name: 'SuperAdminSettings',
        component: () => import('@/views/settings/Settings.vue'),
        meta: {
          title: 'System Settings',
          description: 'Configure system-wide settings',
          breadcrumbs: [
            { text: 'Super Admin', href: '/superadmin/dashboard' },
            { text: 'Settings', active: true }
          ]
        }
      }
    ]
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
      },
      {
        path: 'team',
        name: 'AdminTeam',
        component: () => import('@/views/team/Team.vue'),
        meta: {
          title: 'Team Management',
          description: 'Manage admin team members',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'Team', active: true }
          ]
        }
      },
      {
        path: 'billing',
        name: 'AdminBilling',
        component: () => import('@/views/billing/Billing.vue'),
        meta: {
          title: 'Billing Management',
          description: 'Manage admin billing and subscriptions',
          breadcrumbs: [
            { text: 'Admin Dashboard', href: '/admin/dashboard' },
            { text: 'Billing', active: true }
          ]
        }
      }
    ]
  },

  // Tech Support Routes - /{role}/{page}/{subpage} pattern
  {
    path: '/support',
    component: DynamicLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT] },
    children: [
      {
        path: '',
        redirect: '/support/dashboard'
      },
      {
        path: 'dashboard',
        name: 'TechSupportDashboard',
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
        name: 'TechSupportTickets',
        component: SupportTickets,
        meta: {
          title: 'Support Tickets',
          description: 'Manage customer support tickets and requests',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'Tickets', active: true }
          ]
        }
      },
      {
        path: 'tickets/create',
        name: 'TechSupportCreateTicket',
        component: () => import('@/views/dashboard/support/TicketManagement.vue'),
        meta: {
          title: 'Create Ticket',
          description: 'Create new support ticket',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'Tickets', href: '/support/tickets' },
            { text: 'Create Ticket', active: true }
          ]
        }
      },
      {
        path: 'tickets/assigned',
        name: 'TechSupportAssignedTickets',
        component: () => import('@/views/dashboard/support/TicketManagement.vue'),
        meta: {
          title: 'Assigned Tickets',
          description: 'View tickets assigned to you',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'Tickets', href: '/support/tickets' },
            { text: 'Assigned', active: true }
          ]
        }
      },
      {
        path: 'messages',
        name: 'TechSupportMessages',
        component: SupportMessages,
        meta: {
          title: 'Messages',
          description: 'Manage customer messages and communications',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'Messages', active: true }
          ]
        }
      },
      {
        path: 'notifications',
        name: 'TechSupportNotifications',
        component: SupportNotifications,
        meta: {
          title: 'Notifications',
          description: 'Manage system notifications and alerts',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'Notifications', active: true }
          ]
        }
      },
      {
        path: 'knowledge-base',
        name: 'TechSupportKnowledgeBase',
        component: () => import('@/views/dashboard/support/KnowledgeBase.vue'),
        meta: {
          title: 'Knowledge Base',
          description: 'Access support documentation and guides',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'Knowledge Base', active: true }
          ]
        }
      },
      {
        path: 'system-health',
        name: 'TechSupportSystemHealth',
        component: () => import('@/views/dashboard/support/DiagnosticTools.vue'),
        meta: {
          title: 'System Health',
          description: 'Monitor system health and performance',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'System Health', active: true }
          ]
        }
      },
      {
        path: 'team',
        name: 'TechSupportTeam',
        component: () => import('@/views/dashboard/support/Team.vue'),
        meta: {
          title: 'Team Management',
          description: 'Manage support team',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'Team', active: true }
          ]
        }
      },
      {
        path: 'billing',
        name: 'TechSupportBilling',
        component: () => import('@/views/dashboard/support/Billing.vue'),
        meta: {
          title: 'Billing & Payments',
          description: 'Manage billing and payments',
          breadcrumbs: [
            { text: 'Tech Support', href: '/support/dashboard' },
            { text: 'Billing', active: true }
          ]
        }
      }
    ]
  },

  // Agency Routes - /{role}/{page}/{subpage} pattern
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
        name: 'AgencyDashboard',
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
        component: () => import('@/views/dashboard/agency/index.vue'),
        meta: {
          title: 'Agency Overview',
          description: 'Agency performance and statistics overview',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Overview', active: true }
          ]
        }
      },
      {
        path: 'team',
        name: 'AgencyTeam',
        component: () => import('@/views/dashboard/agency/TeamPerformanceOverview.vue'),
        meta: {
          title: 'Team Management',
          description: 'Manage agency team members',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Team', active: true }
          ]
        }
      },
      {
        path: 'team/members',
        name: 'AgencyTeamMembers',
        component: () => import('@/views/dashboard/agency/TeamPerformanceOverview.vue'),
        meta: {
          title: 'Team Members',
          description: 'View and manage team members',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Team', href: '/agency/team' },
            { text: 'Members', active: true }
          ]
        }
      },
      {
        path: 'team/invitations',
        name: 'AgencyTeamInvitations',
        component: () => import('@/views/dashboard/agency/TeamPerformanceOverview.vue'),
        meta: {
          title: 'Team Invitations',
          description: 'Manage team member invitations',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Team', href: '/agency/team' },
            { text: 'Invitations', active: true }
          ]
        }
      },
      {
        path: 'campaigns',
        name: 'AgencyCampaigns',
        component: () => import('@/views/dashboard/agency/CampaignStrategyHub.vue'),
        meta: {
          title: 'Agency Campaigns',
          description: 'Manage agency campaigns',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Campaigns', active: true }
          ]
        }
      },
      {
        path: 'campaigns/create',
        name: 'AgencyCreateCampaign',
        component: () => import('@/views/dashboard/agency/CampaignStrategyHub.vue'),
        meta: {
          title: 'Create Campaign',
          description: 'Create new agency campaign',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Campaigns', href: '/agency/campaigns' },
            { text: 'Create Campaign', active: true }
          ]
        }
      },
      {
        path: 'campaigns/analytics',
        name: 'AgencyCampaignAnalytics',
        component: () => import('@/views/dashboard/agency/CampaignStrategyHub.vue'),
        meta: {
          title: 'Campaign Analytics',
          description: 'Analyze campaign performance',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Campaigns', href: '/agency/campaigns' },
            { text: 'Analytics', active: true }
          ]
        }
      },
      {
        path: 'clients',
        name: 'AgencyClients',
        component: () => import('@/views/dashboard/agency/ClientManagement.vue'),
        meta: {
          title: 'Client Management',
          description: 'Manage agency clients',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Clients', active: true }
          ]
        }
      },
      {
        path: 'clients/create',
        name: 'AgencyCreateClient',
        component: () => import('@/views/dashboard/agency/ClientManagement.vue'),
        meta: {
          title: 'Add Client',
          description: 'Add new client to agency',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Clients', href: '/agency/clients' },
            { text: 'Add Client', active: true }
          ]
        }
      },
      {
        path: 'reports',
        name: 'AgencyReports',
        component: () => import('@/views/dashboard/agency/FinancialManagement.vue'),
        meta: {
          title: 'Agency Reports',
          description: 'Generate and view agency reports',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Reports', active: true }
          ]
        }
      },
      {
        path: 'billing',
        name: 'AgencyBilling',
        component: () => import('@/views/dashboard/agency/FinancialManagement.vue'),
        meta: {
          title: 'Billing & Payments',
          description: 'Manage agency billing and payments',
          breadcrumbs: [
            { text: 'Agency', href: '/agency/dashboard' },
            { text: 'Billing', active: true }
          ]
        }
      }
    ]
  },

  // Media Buyer Routes - /{role}/{page}/{subpage} pattern
  {
    path: '/mediabuyer',
    component: DynamicLayout,
    meta: { requiresAuth: true, requiresRole: [USER_ROLES.MEDIA_BUYER] },
    children: [
      {
        path: '',
        redirect: '/mediabuyer/dashboard'
      },
      {
        path: 'dashboard',
        name: 'MediaBuyerDashboard',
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
        path: 'campaigns',
        name: 'MediaBuyerCampaigns',
        component: () => import('@/views/dashboard/mediabuyer/CampaignOverview.vue'),
        meta: {
          title: 'Campaign Management',
          description: 'Manage and monitor campaigns',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Campaigns', active: true }
          ]
        }
      },
      {
        path: 'campaigns/create',
        name: 'MediaBuyerCreateCampaign',
        component: () => import('@/views/dashboard/mediabuyer/CampaignCreation.vue'),
        meta: {
          title: 'Create Campaign',
          description: 'Create new media buying campaign',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Campaigns', href: '/mediabuyer/campaigns' },
            { text: 'Create Campaign', active: true }
          ]
        }
      },
      {
        path: 'campaigns/optimize',
        name: 'MediaBuyerOptimizeCampaigns',
        component: () => import('@/views/dashboard/mediabuyer/OptimizationCenter.vue'),
        meta: {
          title: 'Campaign Optimization',
          description: 'Optimize campaign performance',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Campaigns', href: '/mediabuyer/campaigns' },
            { text: 'Optimize', active: true }
          ]
        }
      },
      {
        path: 'leads',
        name: 'MediaBuyerLeads',
        component: () => import('@/views/dashboard/mediabuyer/PerformanceAnalytics.vue'),
        meta: {
          title: 'Lead Management',
          description: 'Manage and track leads',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Leads', active: true }
          ]
        }
      },
      {
        path: 'leads/management',
        name: 'MediaBuyerLeadManagement',
        component: () => import('@/views/dashboard/mediabuyer/PerformanceAnalytics.vue'),
        meta: {
          title: 'Lead Management Tools',
          description: 'Advanced lead management and tracking',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Leads', href: '/mediabuyer/leads' },
            { text: 'Management', active: true }
          ]
        }
      },
      {
        path: 'analytics',
        name: 'MediaBuyerAnalytics',
        component: () => import('@/views/dashboard/mediabuyer/PerformanceAnalytics.vue'),
        meta: {
          title: 'Analytics Dashboard',
          description: 'Campaign analytics and insights',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Analytics', active: true }
          ]
        }
      },
      {
        path: 'analytics/performance',
        name: 'MediaBuyerPerformanceAnalytics',
        component: () => import('@/views/dashboard/mediabuyer/PerformanceAnalytics.vue'),
        meta: {
          title: 'Performance Analytics',
          description: 'Detailed performance metrics and analysis',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Analytics', href: '/mediabuyer/analytics' },
            { text: 'Performance', active: true }
          ]
        }
      },
      {
        path: 'ai',
        name: 'MediaBuyerAI',
        component: () => import('@/views/dashboard/mediabuyer/CreativeStudio.vue'),
        meta: {
          title: 'AI Tools',
          description: 'AI-powered optimization and insights',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'AI Tools', active: true }
          ]
        }
      },
      {
        path: 'ai/recommendations',
        name: 'MediaBuyerAIRecommendations',
        component: () => import('@/views/dashboard/mediabuyer/CreativeStudio.vue'),
        meta: {
          title: 'AI Recommendations',
          description: 'AI-generated campaign recommendations',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'AI Tools', href: '/mediabuyer/ai' },
            { text: 'Recommendations', active: true }
          ]
        }
      },
      {
        path: 'ai/insights',
        name: 'MediaBuyerAIInsights',
        component: () => import('@/views/dashboard/mediabuyer/CreativeStudio.vue'),
        meta: {
          title: 'AI Insights',
          description: 'AI-powered campaign insights and predictions',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'AI Tools', href: '/mediabuyer/ai' },
            { text: 'Insights', active: true }
          ]
        }
      },
      {
        path: 'team',
        name: 'MediaBuyerTeam',
        component: () => import('@/views/dashboard/mediabuyer/Team.vue'),
        meta: {
          title: 'Team Management',
          description: 'Manage media buyer team',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Team', active: true }
          ]
        }
      },
      {
        path: 'billing',
        name: 'MediaBuyerBilling',
        component: () => import('@/views/dashboard/mediabuyer/Billing.vue'),
        meta: {
          title: 'Billing & Payments',
          description: 'Manage billing and payments',
          breadcrumbs: [
            { text: 'Media Buyer', href: '/mediabuyer/dashboard' },
            { text: 'Billing', active: true }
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

  // Admin routes
  {
    path: '/admin',
    component: DynamicLayout,
    meta: {
      requiresAuth: true,
      requiresRole: [USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN]
    },
    children: [
      {
        path: '',
        name: 'AdminDashboard',
        component: AdminDashboard,
        meta: {
          title: 'Admin Dashboard',
          description: 'Administrative dashboard'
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
  routes
})

// Navigation guards
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()
  
  // Check if route requires authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/auth/login')
    return
  }
  
  // Check if route requires specific role
  if (to.meta.requiresRole && authStore.isAuthenticated) {
    const userRole = authStore.user?.primaryRole || ''
    const requiredRoles = Array.isArray(to.meta.requiresRole) ? to.meta.requiresRole : [to.meta.requiresRole]
    
    if (!requiredRoles.includes(userRole)) {
      next('/unauthorized')
      return
    }
  }
  
  next()
})

export default router


