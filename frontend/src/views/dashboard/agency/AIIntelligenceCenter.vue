<template>
  <div class="ai-intelligence-center">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-brain"></i>
          AI Intelligence Center
        </h1>
        <p class="page-description">
          Smart recommendations, insights, and AI-powered optimization
        </p>
      </div>
      <div class="header-actions">
        <button @click="refreshInsights" class="btn btn-primary">
          <i class="fas fa-sync-alt me-2"></i>
          Refresh Insights
        </button>
      </div>
    </div>

    <!-- AI Insights Cards -->
    <div class="insights-overview">
      <div class="insight-card">
        <div class="card-header">
          <h3>Performance Predictions</h3>
          <div class="confidence-badge">95% Confidence</div>
        </div>
        <div class="card-content">
          <p>Based on current trends, your campaigns are projected to achieve 23% higher ROI next month.</p>
          <div class="recommendation">
            <strong>Recommendation:</strong> Increase budget allocation to top-performing ad sets by 15%.
          </div>
        </div>
      </div>

      <div class="insight-card">
        <div class="card-header">
          <h3>Audience Optimization</h3>
          <div class="confidence-badge">88% Confidence</div>
        </div>
        <div class="card-content">
          <p>AI detected 3 new high-value audience segments with 40% higher conversion rates.</p>
          <div class="recommendation">
            <strong>Recommendation:</strong> Create lookalike audiences based on recent converters.
          </div>
        </div>
      </div>

      <div class="insight-card">
        <div class="card-header">
          <h3>Budget Optimization</h3>
          <div class="confidence-badge">92% Confidence</div>
        </div>
        <div class="card-content">
          <p>Reallocating $5,000 from underperforming campaigns could increase overall ROAS by 18%.</p>
          <div class="recommendation">
            <strong>Recommendation:</strong> Implement suggested budget redistribution immediately.
          </div>
        </div>
      </div>
    </div>

    <!-- AI Recommendations -->
    <div class="recommendations-section">
      <div class="section-header">
        <h3>Smart Recommendations</h3>
        <div class="section-actions">
          <select v-model="recommendationFilter" class="form-select form-select-sm">
            <option value="all">All Recommendations</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
          </select>
        </div>
      </div>

      <div class="recommendations-list">
        <div 
          v-for="recommendation in filteredRecommendations" 
          :key="recommendation.id"
          class="recommendation-item"
          :class="recommendation.priority"
        >
          <div class="recommendation-icon">
            <i :class="recommendation.icon"></i>
          </div>
          <div class="recommendation-content">
            <h4>{{ recommendation.title }}</h4>
            <p>{{ recommendation.description }}</p>
            <div class="recommendation-meta">
              <span class="priority">{{ recommendation.priority }} Priority</span>
              <span class="impact">{{ recommendation.impact }} Impact</span>
            </div>
          </div>
          <div class="recommendation-actions">
            <button @click="applyRecommendation(recommendation)" class="btn btn-sm btn-primary">
              Apply
            </button>
            <button @click="dismissRecommendation(recommendation)" class="btn btn-sm btn-outline-secondary">
              Dismiss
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
interface Recommendation {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  impact: string
  icon: string
}

const notificationStore = useNotificationStore()

// State
const recommendationFilter = ref('all')

// Recommendations
const recommendations = ref<Recommendation[]>([
  {
    id: '1',
    title: 'Optimize Ad Scheduling',
    description: 'Your ads perform 35% better between 2-6 PM. Consider adjusting your schedule.',
    priority: 'high',
    impact: 'High',
    icon: 'fas fa-clock'
  },
  {
    id: '2',
    title: 'Creative Refresh Needed',
    description: 'Ad creative fatigue detected. CTR dropped 15% in the last 7 days.',
    priority: 'high',
    impact: 'Medium',
    icon: 'fas fa-palette'
  },
  {
    id: '3',
    title: 'Expand to New Platforms',
    description: 'TikTok shows 60% lower CPC for your target demographic.',
    priority: 'medium',
    impact: 'High',
    icon: 'fas fa-expand-arrows-alt'
  }
])

// Computed Properties
const filteredRecommendations = computed(() => {
  if (recommendationFilter.value === 'all') {
    return recommendations.value
  }
  return recommendations.value.filter(r => r.priority === recommendationFilter.value)
})

// Methods
const refreshInsights = (): void => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Refreshing AI insights...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'AI insights updated successfully'
    })
  }, 2000)
}

const applyRecommendation = (recommendation: Recommendation): void => {
  notificationStore.addNotification({
    type: 'success',
    message: `Applied recommendation: ${recommendation.title}`
  })
}

const dismissRecommendation = (recommendation: Recommendation): void => {
  const index = recommendations.value.findIndex(r => r.id === recommendation.id)
  if (index > -1) {
    recommendations.value.splice(index, 1)
  }
  
  notificationStore.addNotification({
    type: 'info',
    message: 'Recommendation dismissed'
  })
}
</script>

<style scoped>
.ai-intelligence-center {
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

.insights-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.insight-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #6f42c1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.card-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.confidence-badge {
  background: #6f42c1;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.card-content p {
  margin-bottom: 1rem;
  color: #495057;
  line-height: 1.5;
}

.recommendation {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  border-left: 3px solid #28a745;
}

.recommendations-section {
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

.recommendations-list {
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.recommendation-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 1rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.recommendation-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.recommendation-item.high {
  border-left: 4px solid #dc3545;
}

.recommendation-item.medium {
  border-left: 4px solid #ffc107;
}

.recommendation-item.low {
  border-left: 4px solid #28a745;
}

.recommendation-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  background: linear-gradient(135deg, #6f42c1, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.recommendation-content {
  flex: 1;
}

.recommendation-content h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-weight: 600;
}

.recommendation-content p {
  margin: 0 0 0.75rem 0;
  color: #495057;
  line-height: 1.5;
}

.recommendation-meta {
  display: flex;
  gap: 1rem;
}

.priority,
.impact {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.priority {
  background: #e9ecef;
  color: #495057;
}

.impact {
  background: #d1edff;
  color: #0c63e4;
}

.recommendation-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

@media (max-width: 768px) {
  .ai-intelligence-center {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .insights-overview {
    grid-template-columns: 1fr;
  }
  
  .recommendation-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .recommendation-actions {
    flex-direction: row;
    width: 100%;
  }
}
</style>
