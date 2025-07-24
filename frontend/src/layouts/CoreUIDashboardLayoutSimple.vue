<template>
  <CContainer fluid class="p-0">
    <CSidebar :visible="!isSidebarCollapsed" :unfoldable="true" class="d-print-none sidebar sidebar-fixed" id="sidebar">
      <CSidebarBrand :router-link="{ name: 'Dashboard' }">
        <div class="d-flex align-items-center">
          <div class="bg-primary rounded me-2 p-2">
            <span class="text-white fw-bold">AS</span>
          </div>
          <span class="fw-bold">AdSellers</span>
        </div>
      </CSidebarBrand>
      <CSidebarNav>
        <router-link :to="{ name: 'Dashboard' }" class="nav-link">
          <CIcon :icon="cilHome" class="nav-icon" />Dashboard
        </router-link>
        <router-link :to="{ name: 'Campaigns' }" class="nav-link">
          <CIcon :icon="cilChartPie" class="nav-icon" />Campaigns
        </router-link>
        <router-link :to="{ name: 'Leads' }" class="nav-link">
          <CIcon :icon="cilGroup" class="nav-icon" />Leads
        </router-link>
        <router-link :to="{ name: 'Settings' }" class="nav-link">
          <CIcon :icon="cilSettings" class="nav-icon" />Settings
        </router-link>
      </CSidebarNav>
    </CSidebar>
    
    <div class="wrapper d-flex flex-column min-vh-100">
      <CHeader class="header header-sticky mb-4">
        <CContainer fluid>
          <CSidebarToggler class="ps-1" @click="appStore.toggleSidebar" />
          <div class="ms-auto d-flex align-items-center">
            <CDropdown>
              <CDropdownToggle color="link" class="py-0">
                <CAvatar size="md" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%236c757d'/%3E%3Ctext x='16' y='20' text-anchor='middle' fill='white' font-family='Arial' font-size='14'%3EU%3C/text%3E%3C/svg%3E" />
              </CDropdownToggle>
              <CDropdownMenu>
                <CDropdownItem>
                  <CIcon :icon="cilUser" class="me-2" />Profile
                </CDropdownItem>
                <CDropdownItem>
                  <CIcon :icon="cilSettings" class="me-2" />Settings
                </CDropdownItem>
                <CDropdownDivider />
                <CDropdownItem>
                  <CIcon :icon="cilAccountLogout" class="me-2" />Logout
                </CDropdownItem>
              </CDropdownMenu>
            </CDropdown>
          </div>
        </CContainer>
      </CHeader>
      
      <CContainer fluid class="px-4">
        <router-view v-slot="{ Component, route }">
          <transition name="fade" mode="out-in" appear>
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </CContainer>
      
      <CFooter class="mt-auto">
        <div class="d-flex justify-content-between align-items-center">
          <div>© {{ currentYear }} AdSellers. Made with <CIcon :icon="cilHeart" class="text-danger mx-1" /> for better lead generation.</div>
        </div>
      </CFooter>
    </div>
  </CContainer>
</template>

<script setup lang="ts">
import {
  CContainer,
  CSidebar,
  CSidebarBrand,
  CSidebarNav,
  CSidebarToggler,
  CHeader,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CDropdownDivider,
  CFooter,
  CAvatar
} from '@coreui/vue'
import { CIcon } from '@coreui/icons-vue'
import {
  cilHome,
  cilChartPie,
  cilGroup,
  cilSettings,
  cilUser,
  cilAccountLogout,
  cilHeart
} from '@coreui/icons'
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const isSidebarCollapsed = computed(() => appStore.sidebarCollapsed)
const currentYear = computed(() => new Date().getFullYear())
</script>

<style lang="scss" scoped>
.sidebar {
  width: 260px;
}

.wrapper {
  margin-left: 260px;
  transition: margin-left 0.15s;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
