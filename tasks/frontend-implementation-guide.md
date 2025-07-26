# AdSellers Frontend Implementation Guide

**Date**: January 2025  
**Project**: AdSellers - AI-Powered Campaign Automation Platform  
**Purpose**: Complete implementation guide for frontend development team  
**Target**: Production-ready role-based dashboard system

---

## 🎯 Implementation Overview

This guide provides step-by-step instructions for implementing the complete AdSellers frontend system, achieving full parity with the 150,000+ line backend architecture.

### Project Scope
- **5 Role-Based Dashboards**: Super Admin, Admin, TechSupport, Agency, MediaBuyer
- **50+ UI Components**: Cards, tables, forms, charts, wizards
- **Real-Time Features**: WebSocket integration for live updates
- **AI Integration**: Smart recommendations and automated optimization
- **Multi-Platform Support**: Meta, TikTok, Snapchat ad management

---

## 📋 Phase 1: Project Setup & Foundation (Week 1)

### 1.1 Environment Setup

#### Prerequisites
```bash
# Required versions
Node.js >= 18.0.0
npm >= 9.0.0
Git >= 2.30.0
```

#### Project Initialization
```bash
# Clone and setup
git clone <repository-url>
cd AdSellers/frontend
npm install

# Environment configuration
cp .env.example .env.local
# Configure API endpoints, WebSocket URLs, and service keys
```

### 1.2 Project Structure
```
frontend/src/
├── components/
│   ├── shared/              # Reusable components
│   ├── super-admin/         # Super Admin specific
│   ├── tech-support/        # TechSupport specific
│   ├── admin/               # Admin specific
│   ├── agency/              # Agency specific
│   └── media-buyer/         # MediaBuyer specific
├── composables/             # Vue 3 composables
├── services/                # API service layer
├── stores/                  # Pinia state management
├── types/                   # TypeScript definitions
├── utils/                   # Utility functions
├── views/                   # Page components
└── router/                  # Vue Router configuration
```

### 1.3 Core Configuration

#### Tailwind CSS Setup
```javascript
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{vue,js,ts}'],
  theme: {
    extend: {
      colors: {
        primary: { 500: '#3b82f6', 600: '#2563eb' },
        'super-admin': '#7c3aed',
        'tech-support': '#ea580c',
        'admin': '#4f46e5',
        'agency': '#0d9488',
        'media-buyer': '#e11d48'
      }
    }
  }
}
```

---

## 🏗️ Phase 2: Core Infrastructure (Week 1-2)

### 2.1 API Service Layer

#### Base Service Class
```typescript
// src/services/base.ts
import axios, { AxiosInstance } from 'axios'
import { useAuthStore } from '@/stores/auth'

export abstract class BaseService {
  protected client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL,
      timeout: 10000
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    this.client.interceptors.request.use((config) => {
      const authStore = useAuthStore()
      if (authStore.token) {
        config.headers.Authorization = `Bearer ${authStore.token}`
        config.headers['X-User-Role'] = authStore.user?.primaryRole
      }
      return config
    })

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          const authStore = useAuthStore()
          await authStore.refreshToken()
          return this.client.request(error.config)
        }
        return Promise.reject(error)
      }
    )
  }

  protected async request<T>(config: any): Promise<T> {
    const response = await this.client.request<T>(config)
    return response.data
  }
}
```

### 2.2 Authentication Store

```typescript
// src/stores/auth.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('auth_token'))

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const userRole = computed(() => user.value?.primaryRole)

  const login = async (email: string, password: string) => {
    const response = await $api.post('/auth/login', { email, password })
    
    token.value = response.accessToken
    user.value = response.user
    localStorage.setItem('auth_token', response.accessToken)
  }

  const logout = async () => {
    await $api.post('/auth/logout')
    token.value = null
    user.value = null
    localStorage.removeItem('auth_token')
  }

  return { user, token, isAuthenticated, userRole, login, logout }
})
```

### 2.3 WebSocket Composable

```typescript
// src/composables/useWebSocket.ts
import { ref, onMounted, onUnmounted } from 'vue'

export const useWebSocket = (url: string, options: any = {}) => {
  const socket = ref<WebSocket | null>(null)
  const connected = ref(false)

  const connect = () => {
    const wsUrl = `${import.meta.env.VITE_WS_BASE_URL}${url}`
    socket.value = new WebSocket(wsUrl)

    socket.value.onopen = () => {
      connected.value = true
      options.onOpen?.(socket.value!)
    }

    socket.value.onmessage = (event) => {
      const data = JSON.parse(event.data)
      options.onMessage?.(data)
    }

    socket.value.onclose = () => {
      connected.value = false
      // Auto-reconnect logic
      setTimeout(connect, 5000)
    }
  }

  onMounted(connect)
  onUnmounted(() => socket.value?.close())

  return { socket, connected }
}
```

---

## 🎨 Phase 3: Shared Components (Week 2-3)

### 3.1 Dashboard Card Component

```vue
<!-- src/components/shared/DashboardCard.vue -->
<template>
  <div class="dashboard-card" :class="{ loading, error }">
    <div v-if="showHeader" class="card-header">
      <h3 class="card-title">{{ title }}</h3>
      <p v-if="subtitle" class="card-subtitle">{{ subtitle }}</p>
      <div class="card-actions">
        <slot name="actions" />
      </div>
    </div>

    <div class="card-content">
      <div v-if="loading" class="loading-state">
        <div class="animate-pulse space-y-2">
          <div class="h-4 bg-gray-200 rounded w-3/4"></div>
          <div class="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>

      <div v-else-if="error" class="error-state text-center text-red-600">
        <p>{{ error.message || 'An error occurred' }}</p>
        <button @click="$emit('retry')" class="btn btn-primary mt-2">
          Retry
        </button>
      </div>

      <div v-else>
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string
  subtitle?: string
  showHeader?: boolean
  loading?: boolean
  error?: Error | null
}

withDefaults(defineProps<Props>(), {
  showHeader: true,
  loading: false
})

defineEmits<{ retry: [] }>()
</script>

<style scoped>
.dashboard-card {
  @apply bg-white border border-gray-200 rounded-xl shadow-sm;
}

.card-header {
  @apply p-6 pb-0 border-b border-gray-100 mb-6;
}

.card-content {
  @apply p-6 pt-0;
}

.card-title {
  @apply text-lg font-semibold text-gray-900;
}

.card-subtitle {
  @apply text-sm text-gray-600 mt-1;
}
</style>
```

### 3.2 Data Table Component

```vue
<!-- src/components/shared/DataTable.vue -->
<template>
  <div class="data-table-container">
    <div v-if="searchable" class="mb-4">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search..."
        class="form-input w-full max-w-sm"
      />
    </div>

    <div class="overflow-x-auto">
      <table class="data-table w-full">
        <thead class="bg-gray-50">
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              :class="{ 'cursor-pointer': column.sortable }"
              @click="column.sortable && sort(column.key)"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>
        
        <tbody class="bg-white divide-y divide-gray-200">
          <tr
            v-for="(item, index) in paginatedData"
            :key="getItemKey(item, index)"
            class="hover:bg-gray-50"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
            >
              <component
                v-if="column.render"
                :is="column.render"
                :value="getNestedValue(item, column.key)"
                :item="item"
              />
              <span v-else>
                {{ formatValue(getNestedValue(item, column.key), column.type) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showPagination" class="pagination mt-4 flex justify-between items-center">
      <div class="text-sm text-gray-700">
        Showing {{ startIndex + 1 }} to {{ endIndex }} of {{ filteredData.length }} results
      </div>
      
      <div class="flex space-x-2">
        <button
          :disabled="currentPage === 1"
          @click="currentPage--"
          class="btn btn-sm"
        >
          Previous
        </button>
        
        <span class="px-3 py-1 text-sm">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        
        <button
          :disabled="currentPage === totalPages"
          @click="currentPage++"
          class="btn btn-sm"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface Column {
  key: string
  label: string
  sortable?: boolean
  type?: 'text' | 'numeric' | 'date' | 'currency'
  render?: any
}

interface Props {
  data: any[]
  columns: Column[]
  searchable?: boolean
  showPagination?: boolean
  pageSize?: number
  keyField?: string
}

const props = withDefaults(defineProps<Props>(), {
  searchable: true,
  showPagination: true,
  pageSize: 25,
  keyField: 'id'
})

const searchQuery = ref('')
const currentPage = ref(1)
const sortColumn = ref('')
const sortDirection = ref<'asc' | 'desc'>('asc')

const filteredData = computed(() => {
  if (!searchQuery.value) return props.data
  
  return props.data.filter(item =>
    Object.values(item).some(value =>
      String(value).toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  )
})

const sortedData = computed(() => {
  if (!sortColumn.value) return filteredData.value
  
  return [...filteredData.value].sort((a, b) => {
    const aVal = getNestedValue(a, sortColumn.value)
    const bVal = getNestedValue(b, sortColumn.value)
    
    if (aVal < bVal) return sortDirection.value === 'asc' ? -1 : 1
    if (aVal > bVal) return sortDirection.value === 'asc' ? 1 : -1
    return 0
  })
})

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * props.pageSize
  const end = start + props.pageSize
  return sortedData.value.slice(start, end)
})

const totalPages = computed(() => 
  Math.ceil(filteredData.value.length / props.pageSize)
)

const startIndex = computed(() => 
  (currentPage.value - 1) * props.pageSize
)

const endIndex = computed(() => 
  Math.min(startIndex.value + props.pageSize, filteredData.value.length)
)

const getItemKey = (item: any, index: number) => 
  item[props.keyField] || index

const getNestedValue = (obj: any, path: string) => {
  return path.split('.').reduce((o, p) => o?.[p], obj)
}

const formatValue = (value: any, type?: string) => {
  if (value == null) return '-'
  
  switch (type) {
    case 'currency':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(value)
    case 'numeric':
      return new Intl.NumberFormat().format(value)
    case 'date':
      return new Date(value).toLocaleDateString()
    default:
      return value
  }
}

const sort = (column: string) => {
  if (sortColumn.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortColumn.value = column
    sortDirection.value = 'asc'
  }
}
</script>
```

---

## 🚀 Phase 4: Role-Specific Implementation (Week 3-7)

### 4.1 Super Admin Components

#### SystemHealthCard Implementation
```vue
<!-- src/components/super-admin/SystemHealthCard.vue -->
<template>
  <DashboardCard
    title="System Health"
    subtitle="Real-time system monitoring"
    :loading="loading"
    :error="error"
    @retry="refresh"
  >
    <div v-if="data" class="space-y-4">
      <!-- Overall Status -->
      <div class="text-center">
        <div class="status-indicator" :class="overallStatus">
          <div class="status-dot"></div>
          <span>{{ overallStatusText }}</span>
        </div>
      </div>

      <!-- Services Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="(service, key) in data.services"
          :key="key"
          class="service-card p-4 border rounded-lg"
          :class="service.status"
        >
          <div class="flex justify-between items-center mb-2">
            <h4 class="font-medium">{{ formatServiceName(key) }}</h4>
            <span class="service-status text-xs px-2 py-1 rounded">
              {{ service.status }}
            </span>
          </div>
          
          <div class="text-sm text-gray-600">
            <div>Response: {{ service.responseTime }}ms</div>
            <div>Uptime: {{ formatUptime(service.uptime) }}</div>
          </div>
        </div>
      </div>

      <!-- System Metrics -->
      <div class="grid grid-cols-3 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold">{{ data.metrics.errorRate.toFixed(2) }}%</div>
          <div class="text-sm text-gray-600">Error Rate</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold">{{ data.metrics.avgResponseTime }}ms</div>
          <div class="text-sm text-gray-600">Avg Response</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold">{{ data.metrics.activeUsers }}</div>
          <div class="text-sm text-gray-600">Active Users</div>
        </div>
      </div>
    </div>
  </DashboardCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useApi } from '@/composables/useApi'
import { useWebSocket } from '@/composables/useWebSocket'

const { data, loading, error, refresh } = useApi({
  url: '/admin/system/health',
  refreshInterval: 30000
})

useWebSocket('/admin/system-health', {
  onMessage: (message) => {
    if (message.type === 'health-update' && data.value) {
      data.value = { ...data.value, ...message.data }
    }
  }
})

const overallStatus = computed(() => {
  if (!data.value) return 'unknown'
  
  const services = Object.values(data.value.services).flat()
  if (services.some(s => s.status === 'critical')) return 'critical'
  if (services.some(s => s.status === 'warning')) return 'warning'
  return 'healthy'
})

const overallStatusText = computed(() => {
  const statusMap = {
    healthy: 'All Systems Operational',
    warning: 'Some Issues Detected',
    critical: 'Critical Issues',
    unknown: 'Status Unknown'
  }
  return statusMap[overallStatus.value]
})

const formatServiceName = (key: string) => {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
}

const formatUptime = (uptime: number) => {
  const days = Math.floor(uptime / (24 * 60 * 60))
  const hours = Math.floor((uptime % (24 * 60 * 60)) / (60 * 60))
  return `${days}d ${hours}h`
}
</script>

<style scoped>
.status-indicator {
  @apply inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium;
}

.status-indicator.healthy {
  @apply bg-green-100 text-green-800;
}

.status-indicator.warning {
  @apply bg-yellow-100 text-yellow-800;
}

.status-indicator.critical {
  @apply bg-red-100 text-red-800;
}

.status-dot {
  @apply w-2 h-2 rounded-full;
}

.service-card.healthy {
  @apply border-green-200 bg-green-50;
}

.service-card.warning {
  @apply border-yellow-200 bg-yellow-50;
}

.service-card.critical {
  @apply border-red-200 bg-red-50;
}
</style>
```

---

## 📱 Phase 5: Testing & Deployment (Week 8)

### 5.1 Testing Setup

#### Unit Testing with Vitest
```typescript
// src/components/__tests__/DashboardCard.test.ts
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import DashboardCard from '@/components/shared/DashboardCard.vue'

describe('DashboardCard', () => {
  it('renders title and subtitle', () => {
    const wrapper = mount(DashboardCard, {
      props: {
        title: 'Test Title',
        subtitle: 'Test Subtitle'
      }
    })

    expect(wrapper.text()).toContain('Test Title')
    expect(wrapper.text()).toContain('Test Subtitle')
  })

  it('shows loading state', () => {
    const wrapper = mount(DashboardCard, {
      props: { loading: true }
    })

    expect(wrapper.find('.loading-state').exists()).toBe(true)
  })
})
```

### 5.2 Deployment Configuration

#### Netlify Deployment
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
```

---

## 🎯 Implementation Checklist

### Week 1-2: Foundation
- [ ] Project setup and configuration
- [ ] Base service layer implementation
- [ ] Authentication system
- [ ] WebSocket integration
- [ ] Shared components (DashboardCard, DataTable)

### Week 3-4: Super Admin & TechSupport
- [ ] SystemHealthCard component
- [ ] UserManagementTable component
- [ ] SupportTicketQueue component
- [ ] CustomerDiagnosticPanel component

### Week 5-6: Agency & MediaBuyer
- [ ] TeamPerformanceDashboard component
- [ ] CampaignCommandCenter component
- [ ] IntelligentCampaignBuilder component
- [ ] Multi-platform integration

### Week 7-8: Testing & Deployment
- [ ] Unit tests for all components
- [ ] Integration testing
- [ ] Performance optimization
- [ ] Production deployment

This implementation guide provides your frontend development team with a clear roadmap, code examples, and best practices to build the complete AdSellers dashboard system efficiently and effectively.
