<template>
  <!-- Layout wrapper -->
  <div class="layout-wrapper layout-content-navbar">
    <div class="layout-container">
      <!-- Menu -->
      <aside id="layout-menu" class="layout-menu menu-vertical menu">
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

          <a href="javascript:void(0);" class="layout-menu-toggle menu-link text-large ms-auto" @click="toggleSidebar">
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
      <div class="menu-mobile-toggler d-xl-none rounded-1">
        <a href="javascript:void(0);" class="layout-menu-toggle menu-link text-large text-bg-secondary p-2 rounded-1" @click="appStore.toggleSidebar">
          <i class="ti tabler-menu icon-base"></i>
          <i class="ti tabler-chevron-right icon-base"></i>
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

          <div class="navbar-nav-right d-flex align-items-center justify-content-end" id="navbar-collapse">
            <!-- Search -->
            <div class="navbar-nav align-items-center">
              <div class="nav-item navbar-search-wrapper px-md-0 px-2 mb-0">
                <a class="nav-item nav-link search-toggler d-flex align-items-center px-0" href="javascript:void(0);">
                  <span class="d-inline-block text-body-secondary fw-normal" id="autocomplete"></span>
                </a>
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
                    <img :src="user?.avatar || '/default-avatar.png'" alt class="rounded-circle" />
                  </div>
                </a>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li>
                    <a class="dropdown-item mt-0" href="javascript:void(0)">
                      <div class="d-flex align-items-center">
                        <div class="flex-shrink-0 me-2">
                          <div class="avatar avatar-online">
                            <img :src="user?.avatar || '/default-avatar.png'" alt class="rounded-circle" />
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
          <div class="container-xxl flex-grow-1 container-p-y">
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
                :name="route.meta.transition || 'fade'"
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
            <div class="container-xxl d-flex flex-wrap justify-content-between py-2 flex-md-row flex-column">
              <div class="mb-2 mb-md-0">
                {{ currentYear }} AdSellers. Made with for better lead generation.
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
  <div class="layout-overlay layout-menu-toggle" @click="appStore.toggleSidebar"></div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
// Store imports commented out until stores are implemented
// import { useAuthStore } from '@/stores/auth'
// import { useAppStore } from '@/stores/app'
// import { useNotificationStore } from '@/stores/notifications'
// import { useAuth } from '@/plugins/auth'
// import LanguageSwitcher from '@/components/ui/LanguageSwitcher.vue'
// import ThemeSwitcher from '@/components/ui/ThemeSwitcher.vue'

// PerfectScrollbar import (commented out until available)
// import PerfectScrollbar from 'perfect-scrollbar'

// Stores (commented out until implemented)
// const authStore = useAuthStore()
// const appStore = useAppStore()
// const notificationStore = useNotificationStore()
// const { logout } = useAuth()

// State
const searchQuery = ref('')
const sidebarHover = ref(false)

// Computed (temporary values until stores are implemented)
const user = computed(() => null) // Temporary
const isAdmin = computed(() => false) // Temporary
const isSuperAdmin = computed(() => false) // Temporary
const hasTeam = computed(() => false) // Temporary
const canManageTeam = computed(() => false) // Temporary
const isSidebarCollapsed = computed(() => false) // Temporary
const isDarkTheme = computed(() => false) // Temporary
const breadcrumbs = computed(() => []) // Temporary
const unreadNotifications = computed(() => 0) // Temporary
const recentNotifications = computed(() => []) // Temporary
const currentYear = computed(() => new Date().getFullYear())

// Methods (temporary implementations until stores are available)
const toggleSidebar = () => {
  console.log('Toggle sidebar - store not implemented yet')
}

const setSidebarHover = (hover: boolean) => {
  console.log('Set sidebar hover:', hover, '- store not implemented yet')
}

const toggleTheme = () => {
  console.log('Toggle theme - store not implemented yet')
}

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
// Import Vuxy layout styles (commented out - using Tailwind CSS)
// @import '@/assets/scss/vuxy/_components.scss';
// @import '@/assets/scss/vuxy/_custom-styles.scss';

.layout-wrapper {
  min-height: 100vh;
}

.menu-collapsed {
  .menu-text,
  .menu-header-text {
    opacity: 0;
  }
}

.menu-hover {
  .menu-text,
  .menu-header-text {
    opacity: 1;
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
  
  .layout-overlay {
    display: block;
    opacity: 0;
    visibility: hidden;
    
    &.show {
      opacity: 1;
      visibility: visible;
    }
  }
}
</style>
