<template>
  <div class="activity-feed">
    <div v-if="loading" class="activity-loading">
      <div class="loading-activities">
        <div 
          v-for="i in 5"
          :key="i"
          class="loading-activity"
        >
          <div class="loading-activity-icon"></div>
          <div class="loading-activity-content">
            <div class="skeleton-line skeleton-line--title"></div>
            <div class="skeleton-line skeleton-line--subtitle"></div>
            <div class="skeleton-line skeleton-line--timestamp"></div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else-if="!activities.length" class="activity-empty">
      <i class="fas fa-history activity-empty-icon"></i>
      <p class="activity-empty-text">No recent activity</p>
      <p class="activity-empty-subtext">Activity will appear here as you work with campaigns</p>
    </div>
    
    <div v-else class="activity-list">
      <div 
        v-for="activity in activities"
        :key="activity.id"
        class="activity-item"
        :class="`activity-item--${activity.type}`"
      >
        <div class="activity-icon">
          <i :class="activity.icon" :style="{ color: activity.color }"></i>
        </div>
        
        <div class="activity-content">
          <div class="activity-header">
            <h4 class="activity-title">{{ activity.title }}</h4>
            <span class="activity-timestamp">{{ formatTimestamp(activity.timestamp) }}</span>
          </div>
          
          <div class="activity-details">
            <p class="activity-description" v-if="activity.description">
              {{ activity.description }}
            </p>
            
            <div class="activity-meta">
              <span class="activity-user">
                <i class="fas fa-user"></i>
                {{ activity.user }}
              </span>
              
              <span 
                v-if="activity.status"
                class="activity-status"
                :class="`activity-status--${activity.status}`"
              >
                {{ formatStatus(activity.status) }}
              </span>
            </div>
            
            <!-- Activity-specific content -->
            <div v-if="activity.type === 'campaign'" class="activity-campaign-details">
              <div class="campaign-metrics">
                <div class="metric-item" v-if="activity.metrics?.budget">
                  <span class="metric-label">Budget:</span>
                  <span class="metric-value">${{ formatNumber(activity.metrics.budget) }}</span>
                </div>
                <div class="metric-item" v-if="activity.metrics?.duration">
                  <span class="metric-label">Duration:</span>
                  <span class="metric-value">{{ activity.metrics.duration }} days</span>
                </div>
              </div>
            </div>
            
            <div v-if="activity.type === 'optimization'" class="activity-optimization-details">
              <div class="optimization-results">
                <div class="result-item" v-if="activity.results?.improvement">
                  <span class="result-label">Improvement:</span>
                  <span class="result-value result-value--positive">
                    +{{ activity.results.improvement }}%
                  </span>
                </div>
                <div class="result-item" v-if="activity.results?.metric">
                  <span class="result-label">Metric:</span>
                  <span class="result-value">{{ activity.results.metric }}</span>
                </div>
              </div>
            </div>
            
            <div v-if="activity.type === 'alert'" class="activity-alert-details">
              <div class="alert-info">
                <span 
                  class="alert-severity"
                  :class="`alert-severity--${activity.severity}`"
                >
                  {{ formatSeverity(activity.severity) }}
                </span>
                <span class="alert-category">{{ activity.category }}</span>
              </div>
            </div>
          </div>
          
          <!-- Action buttons -->
          <div v-if="hasActions(activity)" class="activity-actions">
            <button 
              v-if="activity.type === 'campaign'"
              class="activity-btn activity-btn--primary"
              @click="viewCampaign(activity.campaignId)"
            >
              <i class="fas fa-eye"></i>
              View Campaign
            </button>
            
            <button 
              v-if="activity.type === 'optimization'"
              class="activity-btn activity-btn--secondary"
              @click="viewOptimization(activity.optimizationId)"
            >
              <i class="fas fa-chart-line"></i>
              View Details
            </button>
            
            <button 
              v-if="activity.type === 'alert' && activity.actionable"
              class="activity-btn activity-btn--warning"
              @click="resolveAlert(activity.id)"
            >
              <i class="fas fa-check"></i>
              Resolve
            </button>
            
            <button 
              class="activity-btn activity-btn--ghost"
              @click="dismissActivity(activity.id)"
            >
              <i class="fas fa-times"></i>
              Dismiss
            </button>
          </div>
        </div>
        
        <!-- Activity indicator line -->
        <div class="activity-indicator" :style="{ backgroundColor: activity.color }"></div>
      </div>
    </div>
    
    <!-- Load more button -->
    <div v-if="!loading && activities.length > 0 && hasMore" class="activity-load-more">
      <button 
        class="load-more-btn"
        @click="loadMore"
        :disabled="loadingMore"
      >
        <i class="fas fa-spinner fa-spin" v-if="loadingMore"></i>
        <i class="fas fa-chevron-down" v-else></i>
        {{ loadingMore ? 'Loading...' : 'Load More' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

interface Activity {
  id: string
  type: 'campaign' | 'optimization' | 'alert' | 'user' | 'system'
  title: string
  description?: string
  timestamp: Date
  user: string
  icon: string
  color: string
  status?: 'success' | 'warning' | 'error' | 'info'
  severity?: 'low' | 'medium' | 'high' | 'critical'
  category?: string
  actionable?: boolean
  campaignId?: string
  optimizationId?: string
  metrics?: Record<string, any>
  results?: Record<string, any>
}

interface Props {
  activities: Activity[]
  loading?: boolean
  hasMore?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  hasMore: false
})

const emit = defineEmits<{
  'load-more': []
  'view-campaign': [campaignId: string]
  'view-optimization': [optimizationId: string]
  'resolve-alert': [activityId: string]
  'dismiss-activity': [activityId: string]
}>()

const router = useRouter()
const loadingMore = ref(false)

const formatTimestamp = (date: Date): string => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) {
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    return date.toLocaleDateString()
  }
  
  if (hours > 0) {
    return `${hours}h ago`
  }
  
  if (minutes > 0) {
    return `${minutes}m ago`
  }
  
  return 'Just now'
}

const formatStatus = (status: string): string => {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatSeverity = (severity?: string): string => {
  if (!severity) return ''
  return severity.charAt(0).toUpperCase() + severity.slice(1)
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`
  }
  return num.toLocaleString()
}

const hasActions = (activity: Activity): boolean => {
  return activity.type === 'campaign' || 
         activity.type === 'optimization' || 
         (activity.type === 'alert' && activity.actionable)
}

const loadMore = async () => {
  loadingMore.value = true
  try {
    emit('load-more')
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 1000))
  } finally {
    loadingMore.value = false
  }
}

const viewCampaign = (campaignId?: string) => {
  if (campaignId) {
    emit('view-campaign', campaignId)
    router.push(`/campaigns/${campaignId}`)
  }
}

const viewOptimization = (optimizationId?: string) => {
  if (optimizationId) {
    emit('view-optimization', optimizationId)
    router.push(`/optimizations/${optimizationId}`)
  }
}

const resolveAlert = (activityId: string) => {
  emit('resolve-alert', activityId)
}

const dismissActivity = (activityId: string) => {
  emit('dismiss-activity', activityId)
}
</script>

<style scoped>
.activity-feed {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.activity-loading {
  flex: 1;
}

.loading-activities {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.loading-activity {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.75rem;
}

.loading-activity-icon {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  flex-shrink: 0;
}

.loading-activity-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.skeleton-line {
  height: 0.75rem;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 0.25rem;
}

.skeleton-line--title {
  height: 1rem;
  width: 80%;
}

.skeleton-line--subtitle {
  width: 60%;
}

.skeleton-line--timestamp {
  height: 0.625rem;
  width: 30%;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.activity-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
  color: #9ca3af;
  padding: 2rem;
}

.activity-empty-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.activity-empty-text {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: #6b7280;
}

.activity-empty-subtext {
  font-size: 0.875rem;
  margin: 0;
  color: #9ca3af;
}

.activity-list {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow-y: auto;
}

.activity-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem 0.75rem;
  border-bottom: 1px solid #f3f4f6;
  transition: all 0.2s;
}

.activity-item:hover {
  background: #f9fafb;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
  position: relative;
  z-index: 2;
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
  gap: 0.5rem;
}

.activity-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
  flex: 1;
}

.activity-timestamp {
  font-size: 0.75rem;
  color: #9ca3af;
  white-space: nowrap;
  flex-shrink: 0;
}

.activity-details {
  margin-bottom: 0.75rem;
}

.activity-description {
  font-size: 0.8125rem;
  color: #6b7280;
  line-height: 1.5;
  margin: 0 0 0.75rem 0;
}

.activity-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.activity-user {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #6b7280;
}

.activity-status {
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.activity-status--success {
  background: rgba(16, 185, 129, 0.1);
  color: #047857;
}

.activity-status--warning {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.activity-status--error {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.activity-status--info {
  background: rgba(59, 130, 246, 0.1);
  color: #1d4ed8;
}

.activity-campaign-details,
.activity-optimization-details,
.activity-alert-details {
  margin-bottom: 0.75rem;
}

.campaign-metrics,
.optimization-results {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.metric-item,
.result-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
}

.metric-label,
.result-label {
  color: #6b7280;
  font-weight: 500;
}

.metric-value,
.result-value {
  color: #1f2937;
  font-weight: 600;
}

.result-value--positive {
  color: #047857;
}

.alert-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.alert-severity {
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.alert-severity--low {
  background: rgba(107, 114, 128, 0.1);
  color: #374151;
}

.alert-severity--medium {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.alert-severity--high {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.alert-severity--critical {
  background: rgba(239, 68, 68, 0.2);
  color: #991b1b;
}

.alert-category {
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 500;
}

.activity-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.activity-btn {
  padding: 0.375rem 0.75rem;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.activity-btn--primary {
  background: #3b82f6;
  color: white;
}

.activity-btn--primary:hover {
  background: #1d4ed8;
}

.activity-btn--secondary {
  background: #8b5cf6;
  color: white;
}

.activity-btn--secondary:hover {
  background: #6d28d9;
}

.activity-btn--warning {
  background: #f59e0b;
  color: white;
}

.activity-btn--warning:hover {
  background: #d97706;
}

.activity-btn--ghost {
  background: #f3f4f6;
  color: #6b7280;
}

.activity-btn--ghost:hover {
  background: #e5e7eb;
  color: #374151;
}

.activity-indicator {
  position: absolute;
  left: 1.9375rem;
  top: 3.5rem;
  bottom: 0;
  width: 2px;
  background: #e5e7eb;
  z-index: 1;
}

.activity-item:last-child .activity-indicator {
  display: none;
}

.activity-load-more {
  padding: 1rem;
  text-align: center;
  border-top: 1px solid #f3f4f6;
}

.load-more-btn {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  color: #6b7280;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.load-more-btn:hover:not(:disabled) {
  background: #f3f4f6;
  border-color: #d1d5db;
  color: #374151;
}

.load-more-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .activity-item {
    padding: 0.75rem 0.5rem;
    gap: 0.5rem;
  }
  
  .activity-icon {
    width: 2rem;
    height: 2rem;
    font-size: 0.875rem;
  }
  
  .activity-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
  
  .activity-timestamp {
    align-self: flex-end;
  }
  
  .activity-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .campaign-metrics,
  .optimization-results {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .activity-actions {
    justify-content: center;
  }
  
  .activity-btn {
    flex: 1;
    justify-content: center;
    min-width: 0;
  }
  
  .activity-indicator {
    left: 1.4375rem;
  }
}
</style>


