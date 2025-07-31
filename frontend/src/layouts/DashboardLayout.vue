<template>
  <!-- Layout wrapper -->
  <div class="layout-wrapper layout-content-navbar">
    <div class="layout-container">
      <!-- Menu -->
      <aside id="layout-menu" class="layout-menu menu-vertical menu" :class="{'menu-collapsed': isSidebarCollapsed, 'menu-hover': sidebarHover, 'show': !isSidebarCollapsed}" @mouseenter="setSidebarHover(true)" @mouseleave="setSidebarHover(false)">
        <div class="app-brand demo">
          <router-link to="/dashboard" class="app-brand-link">
            <span class="app-brand-logo demo">
              <span class="text-primary">
                <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span class="text-white font-bold text-sm">AS</span>
                </div>
              </span>
            </span>
            <span class="app-brand-text demo menu-text fw-bold ms-3">AdSellers</span>
          </router-link>

          <a href="javascript:void(0);" class="layout-menu-toggle menu-link text-large ms-auto" @click="appStore.toggleSidebar">
            <i class="icon-base ti menu-toggle-icon d-none d-xl-block"></i>
            <i class="icon-base ti tabler-x d-block d-xl-none"></i>
          </a>
        </div>

        <div class="menu-inner-shadow"></div>

        <div class="menu-divider mt-0"></div>

        <!-- Navigation Menu -->
        <ul class="menu-inner py-1">
          <!-- Dashboard -->
          <li class="menu-item" :class="{ active: $route.name === 'Dashboard' }">
            <router-link to="/dashboard" class="menu-link">
              <i class="menu-icon icon-base ti tabler-smart-home"></i>
              <div data-i18n="Dashboard">Dashboard</div>
            </router-link>
          </li>

          <!-- Marketing -->
          <li class="menu-header small">
            <span class="menu-header-text" data-i18n="Marketing">Marketing</span>
          </li>
          
          <li class="menu-item" :class="{ 
            active: $route.path.startsWith('/campaigns'),
            open: $route.path.startsWith('/campaigns')
          }">
            <a href="javascript:void(0);" class="menu-link menu-toggle">
              <i class="menu-icon icon-base ti tabler-target"></i>
              <div data-i18n="Campaigns">Campaigns</div>
            </a>
            <ul class="menu-sub">
              <li class="menu-item" :class="{ active: $route.name === 'Campaigns' }">
                <router-link to="/campaigns" class="menu-link">
                  <div data-i18n="All Campaigns">All Campaigns</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'CampaignCreate' }">
                <router-link to="/campaigns/create" class="menu-link">
                  <div data-i18n="Create Campaign">Create Campaign</div>
                </router-link>
              </li>
            </ul>
          </li>

          <!-- Leads -->
          <li class="menu-item" :class="{ active: $route.path.startsWith('/leads') }">
            <router-link to="/leads" class="menu-link">
              <i class="menu-icon icon-base ti tabler-users"></i>
              <div data-i18n="Leads">Leads</div>
            </router-link>
          </li>

          <!-- Analytics -->
          <li class="menu-item" :class="{ 
            active: $route.path.startsWith('/analytics'),
            open: $route.path.startsWith('/analytics')
          }">
            <a href="javascript:void(0);" class="menu-link menu-toggle">
              <i class="menu-icon icon-base ti tabler-chart-bar"></i>
              <div data-i18n="Analytics">Analytics</div>
            </a>
            <ul class="menu-sub">
              <li class="menu-item" :class="{ active: $route.name === 'Analytics' }">
                <router-link to="/analytics" class="menu-link">
                  <div data-i18n="Overview">Overview</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'Reports' }">
                <router-link to="/analytics/reports" class="menu-link">
                  <div data-i18n="Reports">Reports</div>
                </router-link>
              </li>
            </ul>
          </li>

          <!-- AI Intelligence -->
          <li class="menu-header small">
            <span class="menu-header-text" data-i18n="AI Intelligence">AI Intelligence</span>
          </li>
          
          <li class="menu-item" :class="{ 
            active: $route.path.startsWith('/ai'),
            open: $route.path.startsWith('/ai')
          }">
            <a href="javascript:void(0);" class="menu-link menu-toggle">
              <i class="menu-icon icon-base ti tabler-brain"></i>
              <div data-i18n="AI Intelligence">AI Intelligence</div>
            </a>
            <ul class="menu-sub">
              <li class="menu-item" :class="{ active: $route.name === 'AIDashboard' }">
                <router-link to="/ai" class="menu-link">
                  <div data-i18n="Dashboard">Dashboard</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'AIAnalysis' }">
                <router-link to="/ai/analysis" class="menu-link">
                  <div data-i18n="Website Analysis">Website Analysis</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'AdCopyGenerator' }">
                <router-link to="/ai/ad-copy-generator" class="menu-link">
                  <div data-i18n="Ad Copy Generator">Ad Copy Generator</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'CreativeAssetSuggestions' }">
                <router-link to="/ai/creative-asset-suggestions" class="menu-link">
                  <div data-i18n="Creative Assets">Creative Assets</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'PerformanceAnalytics' }">
                <router-link to="/ai/performance-analytics" class="menu-link">
                  <div data-i18n="Performance Analytics">Performance Analytics</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'ContinuousLearning' }">
                <router-link to="/ai/continuous-learning" class="menu-link">
                  <div data-i18n="Continuous Learning">Continuous Learning</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'ABTestingIntelligence' }">
                <router-link to="/ai/ab-testing-intelligence" class="menu-link">
                  <div data-i18n="A/B Testing Intelligence">A/B Testing Intelligence</div>
                </router-link>
              </li>
            </ul>
          </li>

          <!-- Team -->
          <li class="menu-header small" v-if="hasTeam">
            <span class="menu-header-text" data-i18n="Team">Team</span>
          </li>
          
          <li class="menu-item" v-if="hasTeam" :class="{ 
            active: $route.path.startsWith('/team'),
            open: $route.path.startsWith('/team')
          }">
            <a href="javascript:void(0);" class="menu-link menu-toggle">
              <i class="menu-icon icon-base ti tabler-users-group"></i>
              <div data-i18n="Team">Team</div>
            </a>
            <ul class="menu-sub">
              <li class="menu-item" :class="{ active: $route.name === 'Team' }">
                <router-link to="/team" class="menu-link">
                  <div data-i18n="Members">Members</div>
                </router-link>
              </li>
              <li class="menu-item" v-if="canManageTeam" :class="{ active: $route.name === 'TeamSettings' }">
                <router-link to="/team/settings" class="menu-link">
                  <div data-i18n="Settings">Settings</div>
                </router-link>
              </li>
              <li class="menu-item" v-if="canManageTeam" :class="{ active: $route.name === 'TeamInvitations' }">
                <router-link to="/team/invitations" class="menu-link">
                  <div data-i18n="Invitations">Invitations</div>
                </router-link>
              </li>
            </ul>
          </li>

          <!-- Administration -->
          <li class="menu-header small" v-if="isAdmin">
            <span class="menu-header-text" data-i18n="Administration">Administration</span>
          </li>
          
          <li class="menu-item" v-if="isAdmin" :class="{ 
            active: $route.path.startsWith('/admin'),
            open: $route.path.startsWith('/admin')
          }">
            <a href="javascript:void(0);" class="menu-link menu-toggle">
              <i class="menu-icon icon-base ti tabler-settings"></i>
              <div data-i18n="Admin">Admin</div>
            </a>
            <ul class="menu-sub">
              <li class="menu-item" :class="{ active: $route.name === 'AdminDashboard' }">
                <router-link to="/admin" class="menu-link">
                  <div data-i18n="Dashboard">Dashboard</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'AdminUsers' }">
                <router-link to="/admin/users" class="menu-link">
                  <div data-i18n="Users">Users</div>
                </router-link>
              </li>
              <li class="menu-item" :class="{ active: $route.name === 'AdminTeams' }">
                <router-link to="/admin/teams" class="menu-link">
                  <div data-i18n="Teams">Teams</div>
                </router-link>
              </li>
              <li class="menu-item" v-if="isSuperAdmin" :class="{ active: $route.name === 'AdminSettings' }">
                <router-link to="/admin/settings" class="menu-link">
                  <div data-i18n="Settings">Settings</div>
                </router-link>
              </li>
            </ul>
          </li>
        </ul>
      </aside>

      <!-- Mobile menu toggler -->
      <div class="menu-mobile-toggler d-xl-none position-fixed bottom-0 end-0 m-3 z-3">
        <a href="javascript:void(0);" class="layout-menu-toggle menu-link btn btn-primary rounded-circle shadow p-3" @click="appStore.toggleSidebar">
          <i class="ti tabler-menu icon-base text-white"></i>
        </a>
      </div>
      <!-- / Menu -->

      <!-- Layout page -->
      <div class="layout-page">
        <!-- Navbar -->
        <nav class="layout-navbar container-xxl navbar-detached navbar navbar-expand-xl align-items-center bg-navbar-theme" id="layout-navbar">
          <div class="layout-menu-toggle navbar-nav align-items-xl-center me-3 me-xl-0 d-xl-none">
            <a class="nav-item nav-link px-0 me-xl-6" href="javascript:void(0)" @click="appStore.toggleSidebar">
              <i class="icon-base ti tabler-menu-2 icon-md"></i>
            </a>
          </div>

          <div class="navbar-nav-right d-flex align-items-center justify-content-between w-100" id="navbar-collapse">
            <!-- Search -->
            <div class="navbar-nav align-items-center">
              <div class="nav-item navbar-search-wrapper px-md-0 px-2 mb-0">
                <div class="input-group input-group-merge">
                  <span class="input-group-text"><i class="ti ti-search"></i></span>
                  <input 
                    type="text" 
                    class="form-control search-input" 
                    placeholder="Search..." 
                    v-model="searchQuery"
                    @keyup.enter="handleSearch"
                  />
                </div>
              </div>
            </div>
            <!-- /Search -->

            <ul class="navbar-nav flex-row align-items-center ms-md-auto">
              <!-- Language Switcher -->
              <li class="nav-item dropdown-language dropdown">
                <LanguageSwitcher />
              </li>
              
              <!-- Style Switcher -->
              <li class="nav-item dropdown-style-switcher dropdown me-2 me-xl-0">
                <ThemeSwitcher />
              </li>

              <!-- Notifications -->
              <li class="nav-item dropdown-notifications navbar-dropdown dropdown me-3 me-xl-0">
                <a
                  class="nav-link dropdown-toggle hide-arrow btn btn-icon btn-text-secondary rounded-pill"
                  href="javascript:void(0);"
                  data-bs-toggle="dropdown"
                  data-bs-auto-close="outside"
                  aria-expanded="false"
                >
                  <i class="icon-base ti tabler-bell icon-22px text-heading"></i>
                  <span 
                    v-if="unreadNotifications > 0" 
                    class="badge rounded-pill bg-danger badge-notifications"
                  >
                    {{ unreadNotifications > 99 ? '99+' : unreadNotifications }}
                  </span>
                </a>
                <ul class="dropdown-menu dropdown-menu-end py-0">
                  <li class="dropdown-menu-header border-bottom">
                    <div class="dropdown-header d-flex align-items-center py-3">
                      <h5 class="text-body mb-0 me-auto">Notifications</h5>
                      <button type="button" class="btn btn-text-secondary rounded-pill btn-icon dropdown-notifications-all" @click="markAllNotificationsAsRead">
                        <i class="bx fs-4 bx-envelope-open"></i>
                      </button>
                    </div>
                  </li>
                  <li class="dropdown-notifications-list scrollable-container">
                    <ul class="list-group list-group-flush">
                      <li v-for="notification in recentNotifications" :key="notification.id" class="list-group-item list-group-item-action dropdown-notifications-item" :class="{ 'marked-as-read': notification.read }">
                        <div class="d-flex">
                          <div class="flex-shrink-0 me-3">
                            <div class="avatar">
                              <i class="bx" :class="getNotificationIcon(notification.type)"></i>
                            </div>
                          </div>
                          <div class="flex-grow-1">
                            <h6 class="mb-1">{{ notification.title }}</h6>
                            <p class="mb-0" v-if="notification.message">{{ notification.message }}</p>
                            <small class="text-muted">{{ formatTime(notification.timestamp) }}</small>
                          </div>
                          <div class="flex-shrink-0 dropdown-notifications-actions">
                            <button type="button" class="btn btn-sm btn-icon" @click="markNotificationAsRead(notification.id)">
                              <i class="bx bx-x"></i>
                            </button>
                          </div>
                        </div>
                      </li>
                    </ul>
                  </li>
                  <li class="dropdown-menu-footer border-top">
                    <a href="javascript:void(0);" class="dropdown-item d-flex justify-content-center">
                      View all notifications
                    </a>
                  </li>
                </ul>
              </li>

              <!-- User -->
              <li class="nav-item navbar-dropdown dropdown-user dropdown">
                <a
                  class="nav-link dropdown-toggle hide-arrow p-0"
                  href="javascript:void(0);"
                  data-bs-toggle="dropdown"
                >
                  <div class="avatar avatar-online">
                    <img :src="user?.avatar || '/default-avatar.png'" alt="User Avatar" class="rounded-circle" />
                  </div>
                </a>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li>
                    <a class="dropdown-item mt-0" href="javascript:void(0)">
                      <div class="d-flex align-items-center">
                        <div class="flex-shrink-0 me-2">
                          <div class="avatar avatar-online">
                            <img :src="user?.avatar || '/default-avatar.png'" alt="User Avatar" class="rounded-circle" />
                          </div>
                        </div>
                        <div class="flex-grow-1">
                          <h6 class="mb-0">{{ user?.firstName }} {{ user?.lastName }}</h6>
                          <small class="text-body-secondary">{{ user?.role }}</small>
                        </div>
                      </div>
                    </a>
                  </li>
                  <li>
                    <div class="dropdown-divider my-1 mx-n2"></div>
                  </li>
                  <li>
                    <router-link to="/profile" class="dropdown-item">
                      <i class="icon-base ti tabler-user icon-22px me-3"></i>
                      <span class="align-middle">My Profile</span>
                    </router-link>
                  </li>
                  <li>
                    <router-link to="/profile/security" class="dropdown-item">
                      <i class="icon-base ti tabler-settings icon-22px me-3"></i>
                      <span class="align-middle">Settings</span>
                    </router-link>
                  </li>
                  <li v-if="hasTeam">
                    <router-link to="/team" class="dropdown-item">
                      <i class="icon-base ti tabler-users-group icon-22px me-3"></i>
                      <span class="align-middle">Team</span>
                    </router-link>
                  </li>
                  <li>
                    <div class="dropdown-divider my-1 mx-n2"></div>
                  </li>
                  <li>
                    <button type="button" class="dropdown-item" @click="handleLogout">
                      <i class="icon-base ti tabler-power icon-22px me-3"></i>
                      <span class="align-middle">Log Out</span>
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </nav>

        <!-- / Navbar -->

        <!-- Content wrapper -->
        <div class="content-wrapper">
          <!-- Content -->
          <div class="container-xxl flex-grow-1 container-p-y pb-5">
            <!-- Breadcrumbs -->
            <nav aria-label="breadcrumb" v-if="breadcrumbs.length > 0" class="mb-4">
              <ol class="breadcrumb">
                <li v-for="(breadcrumb, index) in breadcrumbs" :key="index" class="breadcrumb-item" :class="{ active: breadcrumb.active }">
                  <router-link v-if="breadcrumb.href && !breadcrumb.active" :to="breadcrumb.href">
                    {{ breadcrumb.text }}
                  </router-link>
                  <span v-else>{{ breadcrumb.text }}</span>
                </li>
              </ol>
            </nav>

            <!-- Main Content -->
            <router-view v-slot="{ Component, route }">
              <transition
                :name="(route.meta?.transition as string) || 'fade'"
                mode="out-in"
                appear
              >
                <component :is="Component" :key="route.path" />
              </transition>
            </router-view>
          </div>
          <!-- / Content -->

          <!-- Footer -->
          <footer class="content-footer footer bg-footer-theme">
            <div class="container-xxl d-flex flex-wrap justify-content-between py-3 flex-md-row flex-column">
              <div class="mb-2 mb-md-0">
                © {{ currentYear }} AdSellers. Made with <i class="ti ti-heart text-danger mx-1"></i> for better lead generation.
              </div>
              <div class="d-none d-lg-inline-block">
                <a href="javascript:void(0)" class="footer-link me-4">License</a>
                <a href="javascript:void(0)" class="footer-link me-4">Documentation</a>
                <a href="javascript:void(0)" class="footer-link me-4">Support</a>
                <a href="javascript:void(0)" class="footer-link">Contact</a>
              </div>
            </div>
          </footer>
          <!-- / Footer -->
        </div>
        <!-- Content wrapper -->
      </div>
      <!-- / Layout page -->
    </div>
    <!-- / Layout container -->
  </div>
  <!-- / Layout wrapper -->

  <!-- Overlay -->
  <div class="layout-overlay layout-menu-toggle d-xl-none" :class="{'show': !isSidebarCollapsed}" @click="appStore.toggleSidebar"></div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import LanguageSwitcher from '@/components/ui/LanguageSwitcher.vue'
import ThemeSwitcher from '@/components/ui/ThemeSwitcher.vue'
// Store imports commented out until stores are implemented
// import { useNotificationStore } from '@/stores/notifications'
// import { useAuth } from '@/plugins/auth'

// PerfectScrollbar import (commented out until available)
// import PerfectScrollbar from 'perfect-scrollbar'

// Router and Stores
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()
// const notificationStore = useNotificationStore()
// const { logout } = useAuth()

// State
const searchQuery = ref('')
const sidebarHover = ref(false)

// Computed
const user = computed(() => ({
  id: '1',
  firstName: 'Admin',
  lastName: 'User',
  email: 'admin@adsellers.com',
  avatar: '/avatars/default.png',
  role: 'admin'
})) // TODO: Connect to auth store
const isAdmin = computed(() => false) // TODO: Connect to auth store
const isSuperAdmin = computed(() => false) // TODO: Connect to auth store
const hasTeam = computed(() => false) // TODO: Connect to auth store
const canManageTeam = computed(() => false) // TODO: Connect to auth store
const isSidebarCollapsed = computed(() => appStore.config.sidebarCollapsed)
// Theme is now handled by ThemeSwitcher component
const breadcrumbs = computed(() => appStore.breadcrumbs)
const unreadNotifications = computed(() => 0) // TODO: Connect to notification store
const recentNotifications = computed(() => ([
  {
    id: '1',
    type: 'info',
    title: 'Welcome',
    message: 'Welcome to AdSellers Dashboard',
    timestamp: new Date(),
    read: false
  }
])) // TODO: Connect to notification store
const currentYear = computed(() => new Date().getFullYear())

// Methods are directly using appStore methods
// No need for a separate toggleSidebar method

const setSidebarHover = (hover: boolean) => {
  appStore.setSidebarHover(hover)
}

// Theme toggle is handled by ThemeSwitcher component

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    // Implement search functionality
    // Search query: searchQuery.value
  }
}

const handleLogout = async () => {
  // Show confirmation dialog
  const confirmed = confirm('Are you sure you want to log out?')
  
  if (!confirmed) {
    return
  }
  
  try {
    // Use auth store logout method
    await authStore.logout()
    
    // Show success alert
    alert('You have been successfully logged out!')
    
    // Force full page refresh and redirect to login page
    window.location.href = '/auth/login'
  } catch (error) {
    console.error('Logout error:', error)
    
    // Show error alert
    alert('Logout failed, but you will be redirected to login page.')
    
    // Even if logout fails, clear local data and redirect
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    sessionStorage.clear()
    
    // Force full page refresh and redirect to login page
    window.location.href = '/auth/login'
  }
}

const markNotificationAsRead = (id: string) => {
  // Mark notification as read: id - store not implemented yet
}

const markAllNotificationsAsRead = () => {
  // Mark all notifications as read - store not implemented yet
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'success':
      return 'bx-check-circle text-success'
    case 'error':
      return 'bx-x-circle text-danger'
    case 'warning':
      return 'bx-error text-warning'
    case 'info':
    default:
      return 'bx-info-circle text-info'
  }
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) {
    return `${days}d ago`
  } else if (hours > 0) {
    return `${hours}h ago`
  } else if (minutes > 0) {
    return `${minutes}m ago`
  } else {
    return 'Just now'
  }
}

// Lifecycle
onMounted(() => {
  // Initialize perfect scrollbar for notifications (commented out until PerfectScrollbar is available)
  // const notificationsList = document.querySelector('.dropdown-notifications-list')
  // if (notificationsList) {
  //   new PerfectScrollbar(notificationsList as HTMLElement)
  // }
})
</script>

<style lang="scss" scoped>
// Enhanced layout with modern styling
.layout-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: row;
  position: relative;
  background: var(--bs-body-bg);
}

.layout-container {
  display: flex;
  width: 100%;
  min-height: 100vh;
}

// Enhanced Sidebar Styling
.layout-menu {
  position: fixed;
  left: 0;
  top: 0;
  width: 280px;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-right: none;
  overflow-y: auto;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    pointer-events: none;
  }
  
  .app-brand {
    padding: 1.5rem 1.25rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.08);
    
    .app-brand-link {
      color: #fff;
      text-decoration: none;
      display: flex;
      align-items: center;
      
      &:hover {
        color: #fff;
        opacity: 0.9;
      }
    }
    
    .app-brand-text {
      color: #fff;
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.025em;
    }
  }
  
  .menu-inner {
    padding: 1rem 0;
    
    .menu-item {
      margin: 0.25rem 1rem;
      
      .menu-link {
        color: rgba(255, 255, 255, 0.8);
        padding: 0.75rem 1rem;
        border-radius: 0.5rem;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        text-decoration: none;
        
        &:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
          transform: translateX(4px);
        }
        
        .menu-icon {
          margin-right: 0.75rem;
          font-size: 1.125rem;
          width: 20px;
          text-align: center;
        }
      }
      
      &.active > .menu-link {
        background: rgba(255, 255, 255, 0.15);
        color: #fff;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
    }
    
    .menu-header {
      padding: 1rem 1rem 0.5rem 2rem;
      
      .menu-header-text {
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
    }
  }
  
  &.menu-collapsed {
    width: 80px;
    
    .app-brand-text {
      opacity: 0;
      visibility: hidden;
    }
  }
}

.layout-page {
  margin-left: 280px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: calc(100% - 280px);
  transition: margin-left 0.4s cubic-bezier(0.25, 0.8, 0.25, 1), width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

// Enhanced Header/Navbar Styling
.layout-navbar {
  background: #fff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  padding: 1rem 2rem;
  flex-shrink: 0;
  min-height: 80px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  backdrop-filter: blur(10px);
  
  .navbar-search-wrapper {
    .input-group {
      border-radius: 0.75rem;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      
      .input-group-text {
        background: #f8f9fa;
        border: none;
        color: #6c757d;
      }
      
      .form-control {
        border: none;
        background: #f8f9fa;
        padding: 0.75rem 1rem;
        
        &:focus {
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          background: #fff;
        }
      }
    }
  }
  
  .navbar-nav {
    .nav-item {
      margin: 0 0.25rem;
      
      .nav-link {
        padding: 0.5rem;
        border-radius: 0.5rem;
        transition: all 0.3s ease;
        
        &:hover {
          background: rgba(102, 126, 234, 0.1);
          transform: translateY(-1px);
        }
      }
      
      .dropdown-menu {
        border: none;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        border-radius: 0.75rem;
        padding: 0.5rem;
        
        .dropdown-item {
          border-radius: 0.5rem;
          padding: 0.75rem 1rem;
          transition: all 0.3s ease;
          
          &:hover {
            background: rgba(102, 126, 234, 0.1);
            transform: translateX(4px);
          }
        }
      }
    }
  }
  
  .avatar {
    border: 3px solid #fff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: all 0.3s ease;
    
    &:hover {
      transform: scale(1.05);
    }
  }
}

// Enhanced Content Wrapper
.content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  height: calc(100vh - 80px);
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(10px);
    pointer-events: none;
  }
}

.container-xxl {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
  position: relative;
  z-index: 1;
  
  @media (max-width: 767.98px) {
    padding: 1rem;
  }
}

// Enhanced Footer Styling
.content-footer {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-top: none;
  padding: 1.5rem 0;
  margin-top: auto;
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    pointer-events: none;
  }
  
  .container-xxl {
    position: relative;
    z-index: 1;
    color: #fff;
    
    .footer-link {
      color: rgba(255, 255, 255, 0.8);
      text-decoration: none;
      transition: all 0.3s ease;
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      
      &:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.1);
        transform: translateY(-1px);
      }
    }
    
    .ti-heart {
      animation: heartbeat 1.5s ease-in-out infinite;
    }
  }
}

@keyframes heartbeat {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

// Enhanced Collapsed Menu States
.layout-menu.menu-collapsed {
  width: 80px;
  
  .menu-text,
  .menu-header-text,
  .app-brand-text,
  .menu-sub {
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
  }
  
  .menu-item > .menu-link {
    padding-left: 1.25rem !important;
    justify-content: center;
    
    .menu-icon {
      margin-right: 0;
    }
  }
  
  .menu-header {
    height: 0;
    overflow: hidden;
    margin: 0;
    padding: 0;
    transition: all 0.3s ease;
  }
  
  .app-brand {
    padding: 1rem;
    
    .app-brand-logo {
      margin: 0 auto;
    }
  }
}

.layout-menu.menu-collapsed + .layout-page {
  margin-left: 80px;
  width: calc(100% - 80px);
}

.menu-hover {
  width: 280px !important;
  
  .menu-text,
  .menu-header-text,
  .app-brand-text,
  .menu-sub {
    opacity: 1;
    visibility: visible;
    transition: all 0.3s ease 0.1s;
  }
  
  .menu-item > .menu-link {
    padding-left: 1rem !important;
    justify-content: flex-start;
    
    .menu-icon {
      margin-right: 0.75rem;
    }
  }
  
  .menu-header {
    height: auto;
    overflow: visible;
    margin-top: 0.5rem;
    padding: 1rem 1rem 0.5rem 2rem;
    transition: all 0.3s ease;
  }
  
  .app-brand {
    padding: 1.5rem 1.25rem;
  }
}

// Enhanced Notification Items
.dropdown-notifications-item {
  border-radius: 0.5rem;
  margin: 0.25rem 0;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(102, 126, 234, 0.05);
    transform: translateX(4px);
  }
  
  &.marked-as-read {
    opacity: 0.6;
    background: rgba(0, 0, 0, 0.02);
  }
}

// Enhanced Avatar States
.avatar {
  &.avatar-online::before {
    background-color: #71dd37;
    border: 2px solid #fff;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
}

// Enhanced Page Transitions
.fade-enter-active,
.fade-leave-active {
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.slide-left-enter-from {
  transform: translateX(30px);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(-30px);
  opacity: 0;
}

// Dark theme support
@media (prefers-color-scheme: dark) {
  .layout-menu {
    background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
  }
  
  .layout-navbar {
    background: #1a202c;
    border-bottom-color: rgba(255, 255, 255, 0.1);
  }
  
  .content-wrapper {
    background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  }
  
  .breadcrumb {
    background: rgba(26, 32, 44, 0.9);
    color: #e2e8f0;
  }
}

// Enhanced Responsive Design
@media (max-width: 1199.98px) {
  .layout-menu {
    transform: translateX(-100%);
    box-shadow: 0 0 50px rgba(0, 0, 0, 0.3);
    
    &.show {
      transform: translateX(0);
    }
  }
  
  .layout-page {
    margin-left: 0 !important;
    width: 100% !important;
  }
  
  .layout-menu.menu-collapsed + .layout-page {
    margin-left: 0 !important;
    width: 100% !important;
  }
  
  .layout-navbar {
    padding: 0.75rem 1rem;
    min-height: 70px;
    
    .navbar-search-wrapper {
      display: none;
    }
  }
  
  .content-wrapper {
    height: calc(100vh - 70px);
  }
}

@media (max-width: 767.98px) {
  .layout-navbar {
    .navbar-nav {
      .nav-item {
        margin: 0 0.125rem;
        
        .nav-link {
          padding: 0.375rem;
        }
      }
    }
  }
  
  .content-footer {
    .container-xxl {
      text-align: center;
      
      .d-none.d-lg-inline-block {
        display: block !important;
        margin-top: 1rem;
      }
    }
  }
}

// Enhanced Overlay
.layout-overlay {
  display: block;
  opacity: 0;
  visibility: hidden;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%);
  backdrop-filter: blur(5px);
  z-index: 999;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  
  &.show {
    opacity: 1;
    visibility: visible;
  }
}

// Additional Enhancements
.breadcrumb {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 0.75rem;
  padding: 0.75rem 1.25rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(10px);
  
  .breadcrumb-item {
    &.active {
      color: #667eea;
      font-weight: 600;
    }
    
    a {
      color: #6c757d;
      text-decoration: none;
      transition: all 0.3s ease;
      
      &:hover {
        color: #667eea;
      }
    }
  }
}

// Notification enhancements
.dropdown-notifications-list {
  max-height: 350px;
  overflow-y: auto;
  
  &::-webkit-scrollbar {
    width: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 2px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #667eea;
    border-radius: 2px;
    
    &:hover {
      background: #5a6fd8;
    }
  }
}

.badge-notifications {
  top: -5px;
  right: -5px;
  font-size: 0.625rem;
  min-width: 18px;
  height: 18px;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(220, 53, 69, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(220, 53, 69, 0);
  }
}
</style>


