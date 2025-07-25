import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
// Store imports
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { useNotificationStore } from '@/stores/notifications'
// Router guards
import {
  authGuard,
  guestGuard,
  roleGuard,
  dashboardGuard,
  adSellersEmployeeGuard,
  adminGuard,
  superAdminGuard,
  permissionGuard
} from './guards'
import { USER_ROLES } from '@/types/roles'

// Route components (lazy loaded)
const AuthLayout = () => import('@/layouts/AuthLayout.vue')
const DashboardLayout = () => import('@/layouts/CoreUIDashboardLayoutSimple.vue')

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
const LegacyAdminDashboard = () => import('@/views/admin/Dashboard.vue')
const AdminUsers = () => import('@/views/admin/Users.vue')
const AdminTeams = () => import('@/views/admin/Teams.vue')
const AdminSettings = () => import('@/views/admin/Settings.vue')
const EnterpriseSecurity = () => import('@/components/security/EnterpriseSecurity.vue')

// Error pages
const NotFound = () => import('@/views/errors/NotFound.vue')
const Unauthorized = () => import('@/views/errors/Unauthorized.vue')
const ServerError = () => import('@/views/errors/ServerError.vue')

// Define routes
const routes: RouteRecordRaw[] = [
  // Redirect root to dashboard or login
  {
    path: '/',
    redirect: '/dashboard'
  },

  // Authentication routes
  {
    path: '/auth',
    component: AuthLayout,
    beforeEnter: guestGuard,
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
    component: DashboardLayout,
    beforeEnter: authGuard,
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: Dashboard,
        meta: {
          title: 'Dashboard',
          description: 'Your AdSellers dashboard',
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
        beforeEnter: roleGuard(USER_ROLES.SUPER_ADMIN),
        meta: {
          title: 'Super Admin Dashboard',
          description: 'System-wide administration and monitoring',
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
        beforeEnter: roleGuard([USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN]),
        meta: {
          title: 'Admin Dashboard',
          description: 'Platform administration and user management',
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
        beforeEnter: roleGuard([USER_ROLES.SUPER_ADMIN, USER_ROLES.ADMIN, USER_ROLES.TECH_SUPPORT]),
        meta: {
          title: 'Tech Support Dashboard',
          description: 'Technical support and customer assistance',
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
        beforeEnter: roleGuard([USER_ROLES.AGENCY]),
        meta: {
          title: 'Agency Dashboard',
          description: 'Complete agency management and team oversight',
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
        beforeEnter: roleGuard([USER_ROLES.MEDIA_BUYER]),
        meta: {
          title: 'Media Buyer Dashboard',
          description: 'Campaign execution and optimization center',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Media Buyer', active: true }
          ]
        }
      }
    ]
  },

  // Profile routes
  {
    path: '/profile',
    component: DashboardLayout,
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
    component: DashboardLayout,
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
    component: DashboardLayout,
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
    component: DashboardLayout,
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
    component: DashboardLayout,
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
    component: DashboardLayout,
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
    component: DashboardLayout,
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
    component: DashboardLayout,
    meta: { requiresAuth: true, requiresRole: ['admin', 'super_admin'] },
    children: [
      {
        path: '',
        name: 'AdminDashboard',
        component: AdminDashboard,
        meta: {
          title: 'Admin Dashboard',
          description: 'Administrative dashboard',
          breadcrumbs: [
            { text: 'Dashboard', href: '/dashboard' },
            { text: 'Admin', active: true }
          ]
        }
      },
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
    component: DashboardLayout,
    meta: { requiresAuth: true },
    redirect: '/profile/security', // Default redirect to profile security
    children: []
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

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const appStore = useAppStore()
  const notificationStore = useNotificationStore()

  // Show loading
  appStore.setLoading(true)

  try {
    // Check authentication if required
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      const isAuthenticated = await authStore.checkAuth()
      if (!isAuthenticated) {
        next('/auth/login')
        return
      }
    }

    // Redirect authenticated users away from guest pages
    if (to.meta.requiresGuest && authStore.isAuthenticated) {
      next('/dashboard')
      return
    }

    // Check role requirements
    if (to.meta.requiresRole && authStore.user) {
      const requiredRoles = Array.isArray(to.meta.requiresRole) 
        ? to.meta.requiresRole 
        : [to.meta.requiresRole]
      
      if (!requiredRoles.includes(authStore.user.role)) {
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
      
      if (!hasPermission) {
        next('/unauthorized')
        return
      }
    }

    // Check team requirements
    if (to.meta.requiresTeam && authStore.user && !authStore.user.teamId) {
      notificationStore.warning('Team Required', 'You need to be part of a team to access this page.')
      next('/dashboard')
      return
    }

    // Check email verification
    if (to.meta.requiresVerification && authStore.user && !authStore.user.emailVerified) {
      notificationStore.warning('Email Verification Required', 'Please verify your email address to continue.')
      next('/auth/verify-email')
      return
    }

    next()
  } catch (error) {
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
