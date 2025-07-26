# AdSellers Technical Implementation Guide

**Date**: January 2025  
**Project**: AdSellers - AI-Powered Campaign Automation Platform  
**Purpose**: Comprehensive technical implementation guide for frontend development team  
**Target Audience**: Senior Frontend Developers, UI/UX Designers, Technical Architects

---

## Implementation Overview

### Project Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── shared/           # Reusable components
│   │   ├── super-admin/      # Super Admin specific
│   │   ├── tech-support/     # TechSupport specific
│   │   ├── admin/            # Admin specific
│   │   ├── agency/           # Agency specific
│   │   └── media-buyer/      # MediaBuyer specific
│   ├── views/
│   │   ├── dashboards/       # Role-based dashboard views
│   │   ├── auth/             # Authentication views
│   │   └── error/            # Error pages
│   ├── stores/               # Pinia state management
│   ├── services/             # API service layer
│   ├── composables/          # Vue composables
│   ├── utils/                # Utility functions
│   ├── types/                # TypeScript type definitions
│   └── assets/               # Static assets
├── tests/
│   ├── unit/                 # Unit tests
│   ├── integration/          # Integration tests
│   └── e2e/                  # End-to-end tests
└── docs/                     # Component documentation
```

---

## 1. Development Environment Setup

### Prerequisites
```bash
# Node.js version
node --version  # >= 18.0.0

# Package manager
npm --version   # >= 9.0.0
# or
yarn --version  # >= 1.22.0
```

### Installation & Setup
```bash
# Clone repository
git clone https://github.com/your-org/adsellers-frontend.git
cd adsellers-frontend

# Install dependencies
npm install

# Environment configuration
cp .env.example .env.local

# Start development server
npm run dev
```

### Environment Variables
```bash
# .env.local
VITE_API_BASE_URL=http://localhost:3000/api/v1
VITE_WS_BASE_URL=ws://localhost:3000
VITE_APP_NAME=AdSellers
VITE_APP_VERSION=1.0.0

# Feature flags
VITE_ENABLE_AI_FEATURES=true
VITE_ENABLE_MULTI_PLATFORM=true
VITE_ENABLE_ADVANCED_ANALYTICS=true

# Third-party integrations
VITE_SENTRY_DSN=your-sentry-dsn
VITE_MIXPANEL_TOKEN=your-mixpanel-token
```

---

## 2. Architecture Patterns

### Component Architecture
```typescript
// Base component structure
export default defineComponent({
  name: 'ComponentName',
  props: {
    // Props with proper TypeScript interfaces
  },
  emits: {
    // Typed event emissions
  },
  setup(props, { emit }) {
    // Composition API logic
    return {
      // Exposed reactive references and methods
    }
  }
})
```

### State Management Pattern
```typescript
// stores/example.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ExampleData } from '@/types'

export const useExampleStore = defineStore('example', () => {
  // State
  const data = ref<ExampleData[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  // Getters
  const filteredData = computed(() => {
    return data.value.filter(item => item.active)
  })
  
  // Actions
  const fetchData = async (filters?: FilterOptions) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await exampleService.fetchData(filters)
      data.value = response.data
    } catch (err) {
      error.value = handleError(err)
    } finally {
      loading.value = false
    }
  }
  
  return {
    // State
    data,
    loading,
    error,
    // Getters
    filteredData,
    // Actions
    fetchData
  }
})
```

### Service Layer Pattern
```typescript
// services/base.ts
import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/stores/auth'

class BaseService {
  protected client: AxiosInstance
  
  constructor(baseURL: string = import.meta.env.VITE_API_BASE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    this.setupInterceptors()
  }
  
  private setupInterceptors() {
    // Request interceptor for auth
    this.client.interceptors.request.use((config) => {
      const authStore = useAuthStore()
      if (authStore.token) {
        config.headers.Authorization = `Bearer ${authStore.token}`
      }
      return config
    })
    
    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          const authStore = useAuthStore()
          authStore.logout()
        }
        return Promise.reject(error)
      }
    )
  }
  
  protected async request<T>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.client.request<T>(config)
    return response.data
  }
}

// services/campaign.ts
export class CampaignService extends BaseService {
  async getCampaigns(filters?: CampaignFilters): Promise<Campaign[]> {
    return this.request({
      method: 'GET',
      url: '/campaigns',
      params: filters
    })
  }
  
  async createCampaign(data: CreateCampaignData): Promise<Campaign> {
    return this.request({
      method: 'POST',
      url: '/campaigns',
      data
    })
  }
  
  async optimizeCampaign(id: string, optimization: OptimizationAction): Promise<OptimizationResult> {
    return this.request({
      method: 'POST',
      url: `/campaigns/${id}/optimize`,
      data: optimization
    })
  }
}

export const campaignService = new CampaignService()
```

---

## 3. Role-Based Implementation

### Authentication & Authorization
```typescript
// composables/useAuth.ts
export const useAuth = () => {
  const authStore = useAuthStore()
  const router = useRouter()
  
  const hasRole = (role: UserRole): boolean => {
    return authStore.user?.roles.includes(role) ?? false
  }
  
  const hasPermission = (permission: string): boolean => {
    return authStore.user?.permissions.includes(permission) ?? false
  }
  
  const requireRole = (role: UserRole) => {
    if (!hasRole(role)) {
      router.push('/unauthorized')
      return false
    }
    return true
  }
  
  return {
    user: computed(() => authStore.user),
    isAuthenticated: computed(() => authStore.isAuthenticated),
    hasRole,
    hasPermission,
    requireRole
  }
}

// Route guards
const roleGuard = (requiredRole: UserRole) => {
  return (to: RouteLocationNormalized) => {
    const authStore = useAuthStore()
    if (!authStore.user?.roles.includes(requiredRole)) {
      return '/unauthorized'
    }
    return true
  }
}

// Router configuration
const routes = [
  {
    path: '/super-admin',
    component: SuperAdminLayout,
    beforeEnter: roleGuard('super-admin'),
    children: [
      {
        path: 'dashboard',
        component: SuperAdminDashboard
      }
    ]
  },
  {
    path: '/agency',
    component: AgencyLayout,
    beforeEnter: roleGuard('agency'),
    children: [
      {
        path: 'dashboard',
        component: AgencyDashboard
      }
    ]
  }
]
```

### Dynamic Component Loading
```typescript
// composables/useRoleComponents.ts
export const useRoleComponents = () => {
  const { user } = useAuth()
  
  const getDashboardComponent = () => {
    const role = user.value?.primaryRole
    
    switch (role) {
      case 'super-admin':
        return defineAsyncComponent(() => import('@/views/dashboards/SuperAdminDashboard.vue'))
      case 'tech-support':
        return defineAsyncComponent(() => import('@/views/dashboards/TechSupportDashboard.vue'))
      case 'admin':
        return defineAsyncComponent(() => import('@/views/dashboards/AdminDashboard.vue'))
      case 'agency':
        return defineAsyncComponent(() => import('@/views/dashboards/AgencyDashboard.vue'))
      case 'media-buyer':
        return defineAsyncComponent(() => import('@/views/dashboards/MediaBuyerDashboard.vue'))
      default:
        return defineAsyncComponent(() => import('@/views/error/Unauthorized.vue'))
    }
  }
  
  return {
    getDashboardComponent
  }
}
```

---

## 4. Real-Time Features Implementation

### WebSocket Integration
```typescript
// composables/useWebSocket.ts
import { ref, onUnmounted } from 'vue'

export const useWebSocket = (endpoint: string) => {
  const socket = ref<WebSocket | null>(null)
  const isConnected = ref(false)
  const error = ref<string | null>(null)
  const lastMessage = ref<any>(null)
  
  const connect = () => {
    try {
      const wsUrl = `${import.meta.env.VITE_WS_BASE_URL}${endpoint}`
      socket.value = new WebSocket(wsUrl)
      
      socket.value.onopen = () => {
        isConnected.value = true
        error.value = null
      }
      
      socket.value.onmessage = (event) => {
        try {
          lastMessage.value = JSON.parse(event.data)
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err)
        }
      }
      
      socket.value.onclose = () => {
        isConnected.value = false
      }
      
      socket.value.onerror = (err) => {
        error.value = 'WebSocket connection error'
        console.error('WebSocket error:', err)
      }
    } catch (err) {
      error.value = 'Failed to establish WebSocket connection'
    }
  }
  
  const disconnect = () => {
    if (socket.value) {
      socket.value.close()
      socket.value = null
      isConnected.value = false
    }
  }
  
  const send = (data: any) => {
    if (socket.value && isConnected.value) {
      socket.value.send(JSON.stringify(data))
    }
  }
  
  onUnmounted(() => {
    disconnect()
  })
  
  return {
    isConnected,
    error,
    lastMessage,
    connect,
    disconnect,
    send
  }
}

// Usage in components
const { isConnected, lastMessage, connect, disconnect } = useWebSocket('/campaigns/live-updates')

watchEffect(() => {
  if (lastMessage.value) {
    // Handle real-time updates
    handleCampaignUpdate(lastMessage.value)
  }
})
```

### Real-Time Dashboard Updates
```typescript
// stores/realtime.ts
export const useRealtimeStore = defineStore('realtime', () => {
  const connections = ref<Map<string, WebSocket>>(new Map())
  
  const subscribe = (channel: string, callback: (data: any) => void) => {
    const ws = new WebSocket(`${import.meta.env.VITE_WS_BASE_URL}/${channel}`)
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      callback(data)
    }
    
    connections.value.set(channel, ws)
    
    return () => {
      ws.close()
      connections.value.delete(channel)
    }
  }
  
  const unsubscribeAll = () => {
    connections.value.forEach(ws => ws.close())
    connections.value.clear()
  }
  
  return {
    subscribe,
    unsubscribeAll
  }
})
```

---

## 5. AI Integration Implementation

### AI Service Integration
```typescript
// services/ai.ts
export class AIService extends BaseService {
  async getRecommendations(params: RecommendationParams): Promise<AIRecommendation[]> {
    return this.request({
      method: 'POST',
      url: '/ai/recommendations',
      data: params
    })
  }
  
  async optimizeCampaign(campaignId: string, goals: OptimizationGoal[]): Promise<OptimizationSuggestion[]> {
    return this.request({
      method: 'POST',
      url: `/ai/optimize/${campaignId}`,
      data: { goals }
    })
  }
  
  async generateCreative(prompt: CreativePrompt): Promise<CreativeAsset[]> {
    return this.request({
      method: 'POST',
      url: '/ai/creative/generate',
      data: prompt
    })
  }
  
  async predictPerformance(campaignData: CampaignData): Promise<PerformancePrediction> {
    return this.request({
      method: 'POST',
      url: '/ai/predict/performance',
      data: campaignData
    })
  }
}

export const aiService = new AIService()
```

### AI-Powered Components
```vue
<!-- components/ai/AIRecommendationPanel.vue -->
<template>
  <DashboardCard
    title="AI Recommendations"
    :loading="loading"
    :error="error"
    @refresh="loadRecommendations"
  >
    <div class="space-y-4">
      <RecommendationCard
        v-for="recommendation in recommendations"
        :key="recommendation.id"
        :recommendation="recommendation"
        @apply="applyRecommendation"
        @dismiss="dismissRecommendation"
      />
    </div>
    
    <div v-if="recommendations.length === 0" class="text-center py-8 text-gray-500">
      No recommendations available at this time.
    </div>
  </DashboardCard>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { aiService } from '@/services/ai'
import type { AIRecommendation } from '@/types'

interface Props {
  userId: string
  campaignIds?: string[]
  refreshInterval?: number
}

const props = withDefaults(defineProps<Props>(), {
  refreshInterval: 300000 // 5 minutes
})

const recommendations = ref<AIRecommendation[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const loadRecommendations = async () => {
  loading.value = true
  error.value = null
  
  try {
    recommendations.value = await aiService.getRecommendations({
      userId: props.userId,
      campaignIds: props.campaignIds
    })
  } catch (err) {
    error.value = 'Failed to load AI recommendations'
  } finally {
    loading.value = false
  }
}

const applyRecommendation = async (recommendation: AIRecommendation) => {
  try {
    await aiService.applyRecommendation(recommendation.id)
    await loadRecommendations() // Refresh after applying
  } catch (err) {
    console.error('Failed to apply recommendation:', err)
  }
}

onMounted(() => {
  loadRecommendations()
  
  // Set up periodic refresh
  const interval = setInterval(loadRecommendations, props.refreshInterval)
  
  onUnmounted(() => {
    clearInterval(interval)
  })
})
</script>
```

---

## 6. Performance Optimization

### Code Splitting & Lazy Loading
```typescript
// router/index.ts
const routes = [
  {
    path: '/super-admin',
    component: () => import('@/layouts/SuperAdminLayout.vue'),
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/dashboards/SuperAdminDashboard.vue')
      },
      {
        path: 'users',
        component: () => import('@/views/super-admin/UserManagement.vue')
      }
    ]
  }
]

// Preload critical routes
router.beforeEach(async (to, from, next) => {
  if (to.meta.preload) {
    await import(to.meta.component)
  }
  next()
})
```

### Component Optimization
```vue
<!-- Use v-memo for expensive computations -->
<template>
  <div v-memo="[campaign.id, campaign.performance.roas]">
    <CampaignCard :campaign="campaign" />
  </div>
</template>

<!-- Lazy load non-critical components -->
<script setup lang="ts">
const LazyChart = defineAsyncComponent({
  loader: () => import('@/components/charts/PerformanceChart.vue'),
  loadingComponent: ChartSkeleton,
  errorComponent: ChartError,
  delay: 200,
  timeout: 3000
})
</script>
```

### Data Fetching Optimization
```typescript
// composables/useInfiniteScroll.ts
export const useInfiniteScroll = <T>(
  fetchFn: (page: number, limit: number) => Promise<PaginatedResponse<T>>,
  options: {
    limit?: number
    threshold?: number
  } = {}
) => {
  const { limit = 20, threshold = 100 } = options
  
  const items = ref<T[]>([])
  const loading = ref(false)
  const hasMore = ref(true)
  const page = ref(1)
  
  const loadMore = async () => {
    if (loading.value || !hasMore.value) return
    
    loading.value = true
    try {
      const response = await fetchFn(page.value, limit)
      items.value.push(...response.data)
      hasMore.value = response.hasMore
      page.value++
    } catch (error) {
      console.error('Failed to load more items:', error)
    } finally {
      loading.value = false
    }
  }
  
  const reset = () => {
    items.value = []
    page.value = 1
    hasMore.value = true
  }
  
  return {
    items,
    loading,
    hasMore,
    loadMore,
    reset
  }
}
```

---

## 7. Testing Strategy

### Unit Testing
```typescript
// tests/unit/components/DashboardCard.test.ts
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import DashboardCard from '@/components/shared/DashboardCard.vue'

describe('DashboardCard', () => {
  it('renders title correctly', () => {
    const wrapper = mount(DashboardCard, {
      props: {
        title: 'Test Card'
      }
    })
    
    expect(wrapper.find('h3').text()).toBe('Test Card')
  })
  
  it('shows loading state', () => {
    const wrapper = mount(DashboardCard, {
      props: {
        loading: true
      }
    })
    
    expect(wrapper.find('[data-testid="loading-spinner"]').exists()).toBe(true)
  })
  
  it('emits refresh event when refresh button is clicked', async () => {
    const wrapper = mount(DashboardCard, {
      props: {
        refreshable: true
      }
    })
    
    await wrapper.find('[data-testid="refresh-button"]').trigger('click')
    expect(wrapper.emitted('refresh')).toBeTruthy()
  })
})
```

### Integration Testing
```typescript
// tests/integration/stores/campaign.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCampaignStore } from '@/stores/campaign'
import { campaignService } from '@/services/campaign'

vi.mock('@/services/campaign')

describe('Campaign Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })
  
  it('fetches campaigns successfully', async () => {
    const mockCampaigns = [
      { id: '1', name: 'Test Campaign 1' },
      { id: '2', name: 'Test Campaign 2' }
    ]
    
    vi.mocked(campaignService.getCampaigns).mockResolvedValue(mockCampaigns)
    
    const store = useCampaignStore()
    await store.fetchCampaigns()
    
    expect(store.campaigns).toEqual(mockCampaigns)
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
  })
})
```

### E2E Testing
```typescript
// tests/e2e/dashboard.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('[data-testid="email"]', 'test@example.com')
    await page.fill('[data-testid="password"]', 'password')
    await page.click('[data-testid="login-button"]')
  })
  
  test('displays campaign metrics', async ({ page }) => {
    await page.goto('/media-buyer/dashboard')
    
    await expect(page.locator('[data-testid="campaign-metrics"]')).toBeVisible()
    await expect(page.locator('[data-testid="total-spend"]')).toContainText('$')
    await expect(page.locator('[data-testid="roas"]')).toContainText('%')
  })
  
  test('allows campaign creation', async ({ page }) => {
    await page.goto('/media-buyer/campaigns/create')
    
    await page.fill('[data-testid="campaign-name"]', 'Test Campaign')
    await page.selectOption('[data-testid="platform"]', 'meta')
    await page.fill('[data-testid="budget"]', '1000')
    
    await page.click('[data-testid="create-campaign"]')
    
    await expect(page).toHaveURL(/\/campaigns\/\w+/)
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible()
  })
})
```

---

## 8. Deployment & CI/CD

### Build Configuration
```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'vue-router', 'pinia'],
          charts: ['chart.js', 'vue-chartjs'],
          ui: ['@headlessui/vue', '@heroicons/vue']
        }
      }
    },
    chunkSizeWarningLimit: 1000
  },
  optimizeDeps: {
    include: ['vue', 'vue-router', 'pinia']
  }
})
```

### GitHub Actions Workflow
```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linting
        run: npm run lint
      
      - name: Run type checking
        run: npm run type-check
      
      - name: Run unit tests
        run: npm run test:unit
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Build application
        run: npm run build
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist/

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - name: Deploy to production
        run: |
          # Deployment commands here
```

This comprehensive technical implementation guide provides your frontend development team with everything they need to build sophisticated dashboard interfaces that fully leverage your 150,000+ lines of backend code. The guide covers architecture patterns, role-based implementation, real-time features, AI integration, performance optimization, testing strategies, and deployment procedures.

Next, I'll create the API integration mapping document!
