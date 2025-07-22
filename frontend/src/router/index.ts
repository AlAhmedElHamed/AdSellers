import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
// Store imports commented out until stores are implemented
// import { useAuthStore } from '@/stores/auth'
// import { useAppStore } from '@/stores/app'
// import { useNotificationStore } from '@/stores/notifications'

// Route components (lazy loaded)
const AuthLayout = () => import('@/layouts/AuthLayout.vue')
const DashboardLayout = () => import('@/layouts/DashboardLayout.vue')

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

// Team pages
const Team = () => import('@/views/team/Team.vue')
const TeamSettings = () => import('@/views/team/TeamSettings.vue')
const TeamInvitations = () => import('@/views/team/TeamInvitations.vue')

// Admin pages
const AdminDashboard = () => import('@/views/admin/Dashboard.vue')
const AdminUsers = () => import('@/views/admin/Users.vue')
const AdminTeams = () => import('@/views/admin/Teams.vue')
const AdminSettings = () => import('@/views/admin/Settings.vue')

// Error pages
const NotFound = () => import('@/views/errors/NotFound.vue')
const Unauthorized = () => import('@/views/errors/Unauthorized.vue')
const ServerError = () => import('@/views/errors/ServerError.vue')

// Define routes
const routes: RouteRecordRaw[] = [
  // Redirect root to dashboard or login (temporary redirect to login until auth is implemented)
  {
    path: '/',
    redirect: '/auth/login'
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

  // Main application routes
  {
    path: '/dashboard',
    component: DashboardLayout,
    meta: { requiresAuth: true },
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
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    } else {
      return { top: 0, behavior: 'smooth' }
    }
  }
})

// Navigation guards (commented out until stores are implemented)
// router.beforeEach(async (to, from, next) => {
//   const authStore = useAuthStore()
//   const appStore = useAppStore()
//   const notificationStore = useNotificationStore()

//   // Show loading
//   appStore.setLoading(true)

//   try {
//     // Check authentication if required
//     if (to.meta.requiresAuth && !authStore.isAuthenticated) {
//       const isAuthenticated = await authStore.checkAuth()
//       if (!isAuthenticated) {
//         next('/auth/login')
//         return
//       }
//     }

//     // Redirect authenticated users away from guest pages
//     if (to.meta.requiresGuest && authStore.isAuthenticated) {
//       next('/dashboard')
//       return
//     }

//     // Check role requirements
//     if (to.meta.requiresRole && authStore.user) {
//       const requiredRoles = Array.isArray(to.meta.requiresRole) 
//         ? to.meta.requiresRole 
//         : [to.meta.requiresRole]
      
//       if (!requiredRoles.includes(authStore.user.role)) {
//         next('/unauthorized')
//         return
//       }
//     }

//     // Check permission requirements
//     if (to.meta.requiresPermission && authStore.user) {
//       const requiredPermissions = Array.isArray(to.meta.requiresPermission)
//         ? to.meta.requiresPermission
//         : [to.meta.requiresPermission]
      
//       const hasPermission = requiredPermissions.some(permission =>
//         authStore.user?.permissions.includes(permission)
//       )
      
//       if (!hasPermission) {
//         next('/unauthorized')
//         return
//       }
//     }

//     // Check team requirements
//     if (to.meta.requiresTeam && authStore.user && !authStore.user.teamId) {
//       notificationStore.warning('Team Required', 'You need to be part of a team to access this page.')
//       next('/dashboard')
//       return
//     }

//     // Check email verification
//     if (to.meta.requiresVerification && authStore.user && !authStore.user.emailVerified) {
//       notificationStore.warning('Email Verification Required', 'Please verify your email address to continue.')
//       next('/auth/verify-email')
//       return
//     }

//     next()
//   } catch (error) {
//     console.error('Navigation guard error:', error)
//     notificationStore.error('Navigation Error', 'An error occurred while navigating.')
//     next('/server-error')
//   }
// })

// router.afterEach((to) => {
//   const appStore = useAppStore()

//   // Hide loading
//   appStore.setLoading(false)

//   // Set page title and breadcrumbs
//   if (to.meta.title) {
//     appStore.setPageTitle(to.meta.title as string, to.meta.description as string)
//   }

//   if (to.meta.breadcrumbs) {
//     appStore.setBreadcrumbs(to.meta.breadcrumbs as any[])
//   }

//   // Track page view (analytics)
//   if (import.meta.env.PROD) {
//     // Add analytics tracking here
//     console.log('Page view:', to.path)
//   }
// })

export default router
