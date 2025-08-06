<template>
  <div class="team-performance-overview">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-users"></i>
          Team Performance Overview
        </h1>
        <p class="page-description">
          Monitor team metrics, member activity, and overall performance
        </p>
      </div>
      <div class="header-actions">
        <button @click="refreshData" class="btn btn-primary">
          <i class="fas fa-sync-alt me-2"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- Team Metrics Cards -->
    <div class="metrics-overview">
      <div class="metric-card">
        <div class="card-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ teamMetrics.totalMembers }}</div>
          <div class="card-label">Team Members</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ teamMetrics.memberGrowth }}% this month
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="card-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="card-content">
          <div class="card-value">${{ formatCurrency(teamMetrics.totalRevenue) }}</div>
          <div class="card-label">Total Revenue</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ teamMetrics.revenueGrowth }}% vs last month
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="card-icon">
          <i class="fas fa-bullseye"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ teamMetrics.activeCampaigns }}</div>
          <div class="card-label">Active Campaigns</div>
          <div class="card-change neutral">
            <i class="fas fa-minus"></i>
            {{ teamMetrics.campaignChange }} vs last week
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="card-icon">
          <i class="fas fa-star"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ teamMetrics.avgPerformance }}%</div>
          <div class="card-label">Avg Performance</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ teamMetrics.performanceImprovement }}% improvement
          </div>
        </div>
      </div>
    </div>

    <!-- Team Members List -->
    <div class="team-members-section">
      <div class="section-header">
        <h3>Team Members</h3>
        <div class="section-actions">
          <select v-model="memberFilter" class="form-select form-select-sm">
            <option value="all">All Members</option>
            <option value="active">Active</option>
            <option value="top-performers">Top Performers</option>
          </select>
        </div>
      </div>

      <div class="members-grid">
        <div 
          v-for="member in filteredMembers" 
          :key="member.id"
          class="member-card"
        >
          <div class="member-avatar">
            <img :src="member.avatar" :alt="member.name" />
            <div class="status-indicator" :class="member.status"></div>
          </div>
          <div class="member-info">
            <h4>{{ member.name }}</h4>
            <p>{{ member.role }}</p>
            <div class="member-stats">
              <div class="stat">
                <span class="stat-label">Campaigns:</span>
                <span class="stat-value">{{ member.campaigns }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Revenue:</span>
                <span class="stat-value">${{ formatCurrency(member.revenue) }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Performance:</span>
                <span class="stat-value">{{ member.performance }}%</span>
              </div>
            </div>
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
interface TeamMetrics {
  totalMembers: number
  memberGrowth: number
  totalRevenue: number
  revenueGrowth: number
  activeCampaigns: number
  campaignChange: number
  avgPerformance: number
  performanceImprovement: number
}

interface TeamMember {
  id: string
  name: string
  role: string
  avatar: string
  status: 'online' | 'offline' | 'busy'
  campaigns: number
  revenue: number
  performance: number
}

const notificationStore = useNotificationStore()

// State
const memberFilter = ref('all')

// Team Metrics
const teamMetrics = ref<TeamMetrics>({
  totalMembers: 12,
  memberGrowth: 8.3,
  totalRevenue: 485000,
  revenueGrowth: 15.7,
  activeCampaigns: 34,
  campaignChange: 3,
  avgPerformance: 87,
  performanceImprovement: 5.2
})

// Team Members
const teamMembers = ref<TeamMember[]>([
  {
    id: '1',
    name: 'Sarah Johnson',
    role: 'Senior Media Buyer',
    avatar: '/avatars/sarah.jpg',
    status: 'online',
    campaigns: 8,
    revenue: 125000,
    performance: 94
  },
  {
    id: '2',
    name: 'Mike Chen',
    role: 'Campaign Manager',
    avatar: '/avatars/mike.jpg',
    status: 'busy',
    campaigns: 6,
    revenue: 98000,
    performance: 89
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    role: 'Creative Strategist',
    avatar: '/avatars/emily.jpg',
    status: 'online',
    campaigns: 5,
    revenue: 87000,
    performance: 91
  }
])

// Computed Properties
const filteredMembers = computed(() => {
  if (memberFilter.value === 'all') {
    return teamMembers.value
  } else if (memberFilter.value === 'active') {
    return teamMembers.value.filter(member => member.status === 'online')
  } else if (memberFilter.value === 'top-performers') {
    return teamMembers.value.filter(member => member.performance >= 90)
  }
  return teamMembers.value
})

// Methods
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

const refreshData = (): void => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Refreshing team performance data...'
  })
  
  // Simulate API call
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Team data refreshed successfully'
    })
  }, 1500)
}
</script>

<style scoped>
.team-performance-overview {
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

.metrics-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.metric-card {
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

.team-members-section {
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

.members-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.member-card {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.member-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.member-avatar {
  position: relative;
  width: 60px;
  height: 60px;
  margin-bottom: 1rem;
}

.member-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.status-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid white;
}

.status-indicator.online {
  background: #28a745;
}

.status-indicator.offline {
  background: #6c757d;
}

.status-indicator.busy {
  background: #ffc107;
}

.member-info h4 {
  margin: 0 0 0.25rem 0;
  color: #2c3e50;
  font-weight: 600;
}

.member-info p {
  margin: 0 0 1rem 0;
  color: #6c757d;
}

.member-stats {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
}

.stat-value {
  font-weight: 600;
  color: #2c3e50;
}

@media (max-width: 768px) {
  .team-performance-overview {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .metrics-overview {
    grid-template-columns: 1fr;
  }
  
  .members-grid {
    grid-template-columns: 1fr;
  }
}
</style>
