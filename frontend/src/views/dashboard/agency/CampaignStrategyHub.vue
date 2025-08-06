<template>
  <div class="campaign-strategy-hub">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-chess"></i>
          Campaign Strategy Hub
        </h1>
        <p class="page-description">
          Multi-platform planning, budget allocation, and strategic oversight
        </p>
      </div>
      <div class="header-actions">
        <button @click="createStrategy" class="btn btn-primary">
          <i class="fas fa-plus me-2"></i>
          New Strategy
        </button>
      </div>
    </div>

    <!-- Strategy Overview Cards -->
    <div class="strategy-overview">
      <div class="strategy-card">
        <div class="card-icon">
          <i class="fas fa-bullseye"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ strategyData.activeStrategies }}</div>
          <div class="card-label">Active Strategies</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ strategyData.strategyGrowth }}% this month
          </div>
        </div>
      </div>

      <div class="strategy-card">
        <div class="card-icon">
          <i class="fas fa-chart-pie"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(strategyData.totalBudget) }}</div>
          <div class="card-label">Total Budget Allocated</div>
          <div class="card-change neutral">
            <i class="fas fa-equals"></i>
            {{ strategyData.budgetUtilization }}% utilized
          </div>
        </div>
      </div>

      <div class="strategy-card">
        <div class="card-icon">
          <i class="fas fa-trophy"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ strategyData.avgROAS }}x</div>
          <div class="card-label">Average ROAS</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ strategyData.roasImprovement }}% improvement
          </div>
        </div>
      </div>
    </div>

    <!-- Active Strategies -->
    <div class="strategies-section">
      <div class="section-header">
        <h3>Active Strategies</h3>
        <div class="section-actions">
          <select v-model="strategyFilter" class="form-select form-select-sm">
            <option value="all">All Strategies</option>
            <option value="high">High Performance</option>
            <option value="medium">Medium Performance</option>
            <option value="low">Needs Attention</option>
          </select>
        </div>
      </div>

      <div class="strategies-grid">
        <div 
          v-for="strategy in filteredStrategies" 
          :key="strategy.id"
          class="strategy-item"
          :class="strategy.performance"
        >
          <div class="strategy-header">
            <h4>{{ strategy.name }}</h4>
            <div class="performance-badge" :class="strategy.performance">
              {{ strategy.performance }}
            </div>
          </div>
          
          <div class="strategy-meta">
            <div class="meta-item">
              <span class="label">Client:</span>
              <span class="value">{{ strategy.client }}</span>
            </div>
            <div class="meta-item">
              <span class="label">Budget:</span>
              <span class="value">${{ formatCurrency(strategy.budget) }}</span>
            </div>
            <div class="meta-item">
              <span class="label">ROAS:</span>
              <span class="value">{{ strategy.roas }}x</span>
            </div>
          </div>

          <div class="platform-distribution">
            <h5>Platform Distribution</h5>
            <div class="platforms">
              <div 
                v-for="platform in strategy.platforms" 
                :key="platform.name"
                class="platform-item"
              >
                <div class="platform-info">
                  <span class="platform-name">{{ platform.name }}</span>
                  <span class="platform-percentage">{{ platform.percentage }}%</span>
                </div>
                <div class="platform-bar">
                  <div 
                    class="platform-fill" 
                    :style="{ width: platform.percentage + '%' }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div class="strategy-actions">
            <button @click="editStrategy(strategy)" class="btn btn-sm btn-outline-primary">
              Edit
            </button>
            <button @click="viewDetails(strategy)" class="btn btn-sm btn-primary">
              View Details
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

// TypeScript Interfaces
interface StrategyData {
  activeStrategies: number
  strategyGrowth: number
  totalBudget: number
  budgetUtilization: number
  avgROAS: number
  roasImprovement: number
}

interface Platform {
  name: string
  percentage: number
}

interface Strategy {
  id: string
  name: string
  client: string
  budget: number
  roas: number
  performance: 'high' | 'medium' | 'low'
  platforms: Platform[]
}

const notificationStore = useNotificationStore()

// State
const strategyFilter = ref('all')

// Strategy Data
const strategyData = ref<StrategyData>({
  activeStrategies: 12,
  strategyGrowth: 25,
  totalBudget: 485000,
  budgetUtilization: 87,
  avgROAS: 4.2,
  roasImprovement: 15
})

// Strategies
const strategies = ref<Strategy[]>([
  {
    id: '1',
    name: 'Q1 Growth Campaign',
    client: 'TechCorp Inc.',
    budget: 150000,
    roas: 5.2,
    performance: 'high',
    platforms: [
      { name: 'Facebook', percentage: 45 },
      { name: 'Google', percentage: 35 },
      { name: 'TikTok', percentage: 20 }
    ]
  },
  {
    id: '2',
    name: 'Brand Awareness Drive',
    client: 'RetailBrand',
    budget: 85000,
    roas: 3.8,
    performance: 'medium',
    platforms: [
      { name: 'Instagram', percentage: 50 },
      { name: 'Snapchat', percentage: 30 },
      { name: 'YouTube', percentage: 20 }
    ]
  },
  {
    id: '3',
    name: 'Product Launch',
    client: 'StartupXYZ',
    budget: 65000,
    roas: 2.1,
    performance: 'low',
    platforms: [
      { name: 'LinkedIn', percentage: 60 },
      { name: 'Facebook', percentage: 25 },
      { name: 'Google', percentage: 15 }
    ]
  }
])

// Computed Properties
const filteredStrategies = computed(() => {
  if (strategyFilter.value === 'all') {
    return strategies.value
  }
  return strategies.value.filter(s => s.performance === strategyFilter.value)
})

// Methods
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

const createStrategy = (): void => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Opening strategy creation wizard...'
  })
}

const editStrategy = (strategy: Strategy): void => {
  notificationStore.addNotification({
    type: 'info',
    message: `Editing strategy: ${strategy.name}`
  })
}

const viewDetails = (strategy: Strategy): void => {
  notificationStore.addNotification({
    type: 'info',
    message: `Viewing details for: ${strategy.name}`
  })
}
</script>

<style scoped>
.campaign-strategy-hub {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.header-content h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
}

.header-content h1 i {
  margin-right: 0.75rem;
  color: #6f42c1;
}

.page-description {
  margin: 0.5rem 0 0 0;
  color: #6c757d;
  font-size: 1.1rem;
}

.strategy-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.strategy-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(135deg, #6f42c1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
}

.card-content {
  flex: 1;
}

.card-value {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.card-label {
  color: #6c757d;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.card-change {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  font-weight: 600;
}

.card-change.positive {
  color: #28a745;
}

.card-change.neutral {
  color: #6c757d;
}

.strategies-section {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0 1.5rem;
  margin-bottom: 1rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.strategies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.strategy-item {
  border: 1px solid #e9ecef;
  border-radius: 12px;
  padding: 1.5rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.strategy-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.strategy-item.high {
  border-left: 4px solid #28a745;
}

.strategy-item.medium {
  border-left: 4px solid #ffc107;
}

.strategy-item.low {
  border-left: 4px solid #dc3545;
}

.strategy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.strategy-header h4 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.performance-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: capitalize;
}

.performance-badge.high {
  background: #d1edff;
  color: #0c63e4;
}

.performance-badge.medium {
  background: #fff3cd;
  color: #856404;
}

.performance-badge.low {
  background: #f8d7da;
  color: #721c24;
}

.strategy-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.label {
  font-size: 0.875rem;
  color: #6c757d;
  font-weight: 500;
}

.value {
  font-weight: 600;
  color: #2c3e50;
}

.platform-distribution {
  margin-bottom: 1.5rem;
}

.platform-distribution h5 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-weight: 600;
  font-size: 1rem;
}

.platforms {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.platform-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.platform-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
}

.platform-name {
  font-weight: 500;
  color: #495057;
}

.platform-percentage {
  font-weight: 600;
  color: #2c3e50;
}

.platform-bar {
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}

.platform-fill {
  height: 100%;
  background: linear-gradient(90deg, #6f42c1, #8b5cf6);
  transition: width 0.3s ease;
}

.strategy-actions {
  display: flex;
  gap: 0.75rem;
}

@media (max-width: 768px) {
  .campaign-strategy-hub {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .strategy-overview {
    grid-template-columns: 1fr;
  }
  
  .strategies-grid {
    grid-template-columns: 1fr;
  }
  
  .strategy-meta {
    grid-template-columns: 1fr;
  }
}
</style>
