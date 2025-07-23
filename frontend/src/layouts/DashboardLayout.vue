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
import { useAppStore } from '@/stores/app'
import LanguageSwitcher from '@/components/ui/LanguageSwitcher.vue'
import ThemeSwitcher from '@/components/ui/ThemeSwitcher.vue'
// Store imports commented out until stores are implemented
// import { useAuthStore } from '@/stores/auth'
// import { useNotificationStore } from '@/stores/notifications'
// import { useAuth } from '@/plugins/auth'

// PerfectScrollbar import (commented out until available)
// import PerfectScrollbar from 'perfect-scrollbar'

// Stores
const appStore = useAppStore()
// const authStore = useAuthStore()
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
    console.log('Searching for:', searchQuery.value)
  }
}

const handleLogout = async () => {
  try {
    console.log('Logout - auth plugin not implemented yet')
  } catch (error) {
    console.error('Logout error:', error)
  }
}

const markNotificationAsRead = (id: string) => {
  console.log('Mark notification as read:', id, '- store not implemented yet')
}

const markAllNotificationsAsRead = () => {
  console.log('Mark all notifications as read - store not implemented yet')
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
// Complete layout restructure
.layout-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: row;
  position: relative;
}

.layout-container {
  display: flex;
  width: 100%;
  min-height: 100vh;
}

.layout-menu {
  position: fixed;
  left: 0;
  top: 0;
  width: 260px;
  height: 100vh;
  background: #fff;
  border-right: 1px solid #e0e0e0;
  overflow-y: auto;
  transition: all 0.3s ease;
  box-shadow: 0 0 15px rgba(0, 0, 0, 0.05);
  z-index: 1000;
  
  &.menu-collapsed {
    width: 80px;
  }
}

.layout-page {
  margin-left: 260px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: calc(100% - 260px);
  transition: margin-left 0.3s ease, width 0.3s ease;
}

.layout-navbar {
  background: #fff;
  border-bottom: 1px solid #e0e0e0;
  padding: 0.75rem 1.5rem;
  flex-shrink: 0;
  min-height: 70px;
  display: flex;
  align-items: center;
}

.content-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  height: calc(100vh - 70px);
}

.container-xxl {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
  
  @media (max-width: 767.98px) {
    padding: 1rem;
  }
}

.layout-menu.menu-collapsed {
  width: 80px;
  
  .menu-text,
  .menu-header-text,
  .app-brand-text,
  .menu-sub {
    opacity: 0;
    visibility: hidden;
  }
  
  .menu-item > .menu-link {
    padding-left: 1.25rem !important;
    justify-content: center;
  }
  
  .menu-header {
    height: 0;
    overflow: hidden;
    margin: 0;
    padding: 0;
  }
}

.layout-menu.menu-collapsed + .layout-page {
  margin-left: 80px;
  width: calc(100% - 80px);
}

.menu-hover {
  width: 260px !important;
  
  .menu-text,
  .menu-header-text,
  .app-brand-text,
  .menu-sub {
    opacity: 1;
    visibility: visible;
  }
  
  .menu-item > .menu-link {
    padding-left: 1rem !important;
    justify-content: flex-start;
  }
  
  .menu-header {
    height: auto;
    overflow: visible;
    margin-top: 0.5rem;
    padding: 0 1rem;
  }
}

.dropdown-notifications-list {
  max-height: 300px;
  overflow-y: auto;
}

.dropdown-notifications-item {
  &.marked-as-read {
    opacity: 0.6;
  }
}

.avatar {
  &.avatar-online::before {
    background-color: #71dd37;
  }
}

.badge-notifications {
  top: -5px;
  right: -5px;
  font-size: 0.625rem;
  min-width: 18px;
  height: 18px;
}

// Transitions
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.3s ease;
}

.slide-left-enter-from {
  transform: translateX(30px);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(-30px);
  opacity: 0;
}

// Responsive
@media (max-width: 1199.98px) {
  .layout-menu {
    transform: translateX(-100%);
    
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
}

.layout-overlay {
  display: block;
  opacity: 0;
  visibility: hidden;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 2;
  transition: opacity 0.3s ease, visibility 0.3s ease;
  
  &.show {
    opacity: 1;
    visibility: visible;
  }
}
</style>
