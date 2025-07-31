<template>
  <div class="ai-insights-panel">
    <div v-if="loading" class="insights-loading">
      <div class="loading-insights">
        <div 
          v-for="i in 3"
          :key="i"
          class="loading-insight"
        >
          <div class="loading-insight-header">
            <div class="skeleton-circle"></div>
            <div class="skeleton-line skeleton-line--title"></div>
          </div>
          <div class="skeleton-line skeleton-line--description"></div>
          <div class="skeleton-line skeleton-line--description skeleton-line--short"></div>
          <div class="loading-insight-footer">
            <div class="skeleton-line skeleton-line--small"></div>
            <div class="skeleton-button"></div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else-if="!insights.length" class="insights-empty">
      <i class="fas fa-lightbulb insights-empty-icon"></i>
      <p class="insights-empty-text">No insights available</p>
      <p class="insights-empty-subtext">AI insights will appear here as your campaigns gather data</p>
    </div>
    
    <div v-else class="insights-list">
      <div 
        v-for="insight in insights"
        :key="insight.id"
        class="insight-card"
        :class="`insight-card--${insight.type}`"
      >
        <div class="insight-header">
          <div class="insight-icon">
            <i :class="getInsightIcon(insight.type)"></i>
          </div>
          <div class="insight-meta">
            <h4 class="insight-title">{{ insight.title }}</h4>
            <div class="insight-badges">
              <span 
                class="insight-badge insight-badge--impact"
                :class="`insight-badge--${insight.impact}`"
              >
                {{ formatImpact(insight.impact) }} Impact
              </span>
              <span class="insight-badge insight-badge--confidence">
                {{ Math.round(insight.confidence * 100) }}% Confidence
              </span>
            </div>
          </div>
        </div>
        
        <div class="insight-body">
          <p class="insight-description">{{ insight.description }}</p>
          
          <!-- Confidence Meter -->
          <div class="confidence-meter">
            <div class="confidence-label">AI Confidence</div>
            <div class="confidence-bar">
              <div 
                class="confidence-fill"
                :style="{ width: `${insight.confidence * 100}%` }"
                :class="getConfidenceClass(insight.confidence)"
              ></div>
            </div>
            <div class="confidence-value">{{ Math.round(insight.confidence * 100) }}%</div>
          </div>
        </div>
        
        <div class="insight-footer">
          <div class="insight-actions">
            <button 
              class="action-btn action-btn--primary"
              @click="handleInsightAction(insight, 'apply')"
              :disabled="processingActions.includes(insight.id)"
            >
              <i class="fas fa-check" v-if="!processingActions.includes(insight.id)"></i>
              <i class="fas fa-spinner fa-spin" v-else></i>
              Apply
            </button>
            <button 
              class="action-btn action-btn--secondary"
              @click="handleInsightAction(insight, 'dismiss')"
              :disabled="processingActions.includes(insight.id)"
            >
              <i class="fas fa-times"></i>
              Dismiss
            </button>
            <button 
              class="action-btn action-btn--info"
              @click="showInsightDetails(insight)"
            >
              <i class="fas fa-info-circle"></i>
              Details
            </button>
          </div>
          
          <div class="insight-timestamp">
            <i class="fas fa-clock"></i>
            {{ formatTimestamp(insight.createdAt) }}
          </div>
        </div>
      </div>
    </div>
    
    <!-- Insight Details Modal -->
    <div v-if="selectedInsight" class="insight-modal-overlay" @click="closeInsightDetails">
      <div class="insight-modal" @click.stop>
        <div class="insight-modal-header">
          <h3 class="insight-modal-title">
            <i :class="getInsightIcon(selectedInsight.type)"></i>
            {{ selectedInsight.title }}
          </h3>
          <button class="insight-modal-close" @click="closeInsightDetails">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="insight-modal-body">
          <div class="insight-detail-section">
            <h4>Description</h4>
            <p>{{ selectedInsight.description }}</p>
          </div>
          
          <div class="insight-detail-section">
            <h4>Recommendation Details</h4>
            <div class="recommendation-details">
              <div class="detail-item">
                <span class="detail-label">Type:</span>
                <span class="detail-value">{{ formatInsightType(selectedInsight.type) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Impact Level:</span>
                <span class="detail-value" :class="`impact-${selectedInsight.impact}`">
                  {{ formatImpact(selectedInsight.impact) }}
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Confidence Score:</span>
                <span class="detail-value">{{ Math.round(selectedInsight.confidence * 100) }}%</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Estimated ROI:</span>
                <span class="detail-value">+{{ getEstimatedROI(selectedInsight) }}%</span>
              </div>
            </div>
          </div>
          
          <div class="insight-detail-section">
            <h4>Implementation Steps</h4>
            <ol class="implementation-steps">
              <li v-for="step in getImplementationSteps(selectedInsight)" :key="step">
                {{ step }}
              </li>
            </ol>
          </div>
        </div>
        
        <div class="insight-modal-footer">
          <button 
            class="modal-btn modal-btn--primary"
            @click="handleInsightAction(selectedInsight, 'apply')"
          >
            Apply Recommendation
          </button>
          <button 
            class="modal-btn modal-btn--secondary"
            @click="closeInsightDetails"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface AIInsight {
  id: string
  type: 'optimization' | 'targeting' | 'budget' | 'creative' | 'bidding'
  title: string
  description: string
  confidence: number
  impact: 'low' | 'medium' | 'high'
  action: string
  createdAt?: Date
  metadata?: Record<string, any>
}

interface Props {
  insights: AIInsight[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<{
  'insight-action': [insight: AIInsight, action: string]
}>()

const selectedInsight = ref<AIInsight | null>(null)
const processingActions = ref<string[]>([])

const getInsightIcon = (type: string): string => {
  switch (type) {
    case 'optimization':
      return 'fas fa-cog'
    case 'targeting':
      return 'fas fa-crosshairs'
    case 'budget':
      return 'fas fa-dollar-sign'
    case 'creative':
      return 'fas fa-palette'
    case 'bidding':
      return 'fas fa-gavel'
    default:
      return 'fas fa-lightbulb'
  }
}

const formatImpact = (impact: string): string => {
  return impact.charAt(0).toUpperCase() + impact.slice(1)
}

const formatInsightType = (type: string): string => {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

const getConfidenceClass = (confidence: number): string => {
  if (confidence >= 0.8) return 'confidence-fill--high'
  if (confidence >= 0.6) return 'confidence-fill--medium'
  return 'confidence-fill--low'
}

const formatTimestamp = (date?: Date): string => {
  if (!date) return 'Just now'
  
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

const getEstimatedROI = (insight: AIInsight): number => {
  // Mock ROI calculation based on insight type and impact
  const baseROI = {
    optimization: 15,
    targeting: 25,
    budget: 20,
    creative: 30,
    bidding: 18
  }[insight.type] || 15
  
  const impactMultiplier = {
    low: 0.5,
    medium: 1,
    high: 1.5
  }[insight.impact]
  
  return Math.round(baseROI * impactMultiplier * insight.confidence)
}

const getImplementationSteps = (insight: AIInsight): string[] => {
  // Mock implementation steps based on insight type
  const steps = {
    optimization: [
      'Review current campaign performance metrics',
      'Identify underperforming ad sets or keywords',
      'Apply recommended optimization settings',
      'Monitor performance for 3-5 days',
      'Adjust based on results'
    ],
    targeting: [
      'Analyze current audience performance',
      'Create new audience segments based on recommendations',
      'Set up A/B test with new targeting',
      'Allocate budget to test new audiences',
      'Scale successful audiences'
    ],
    budget: [
      'Review current budget allocation',
      'Identify high-performing campaigns',
      'Reallocate budget based on recommendations',
      'Set up automated rules for budget management',
      'Monitor ROI improvements'
    ],
    creative: [
      'Analyze current creative performance',
      'Develop new creative assets based on insights',
      'Set up creative testing framework',
      'Launch new creatives with proper tracking',
      'Optimize based on performance data'
    ],
    bidding: [
      'Review current bidding strategy',
      'Implement recommended bid adjustments',
      'Set up automated bidding rules',
      'Monitor cost per acquisition changes',
      'Fine-tune bidding based on results'
    ]
  }
  
  return steps[insight.type] || ['Apply the recommended changes', 'Monitor performance', 'Adjust as needed']
}

const handleInsightAction = async (insight: AIInsight, action: string) => {
  processingActions.value.push(insight.id)
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    emit('insight-action', insight, action)
    
    if (action === 'apply' || action === 'dismiss') {
      // Remove insight from list after action
      const index = props.insights.findIndex(i => i.id === insight.id)
      if (index > -1) {
        props.insights.splice(index, 1)
      }
    }
  } finally {
    const actionIndex = processingActions.value.indexOf(insight.id)
    if (actionIndex > -1) {
      processingActions.value.splice(actionIndex, 1)
    }
  }
}

const showInsightDetails = (insight: AIInsight) => {
  selectedInsight.value = insight
}

const closeInsightDetails = () => {
  selectedInsight.value = null
}
</script>

<style scoped>
.ai-insights-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.insights-loading {
  flex: 1;
}

.loading-insights {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.loading-insight {
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}

.loading-insight-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.skeleton-circle {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

.skeleton-line {
  height: 0.75rem;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 0.25rem;
  margin-bottom: 0.5rem;
}

.skeleton-line--title {
  height: 1rem;
  width: 70%;
}

.skeleton-line--description {
  width: 100%;
}

.skeleton-line--short {
  width: 60%;
}

.skeleton-line--small {
  height: 0.5rem;
  width: 40%;
}

.skeleton-button {
  width: 4rem;
  height: 2rem;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 0.25rem;
}

.loading-insight-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.insights-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
  color: #9ca3af;
  padding: 2rem;
}

.insights-empty-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.insights-empty-text {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.5rem 0;
  color: #6b7280;
}

.insights-empty-subtext {
  font-size: 0.875rem;
  margin: 0;
  color: #9ca3af;
}

.insights-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
  overflow-y: auto;
}

.insight-card {
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1rem;
  background: white;
  transition: all 0.2s;
  position: relative;
  overflow: hidden;
}

.insight-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: var(--insight-color);
}

.insight-card--optimization {
  --insight-color: #3b82f6;
}

.insight-card--targeting {
  --insight-color: #10b981;
}

.insight-card--budget {
  --insight-color: #f59e0b;
}

.insight-card--creative {
  --insight-color: #8b5cf6;
}

.insight-card--bidding {
  --insight-color: #ef4444;
}

.insight-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.insight-header {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.insight-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  background: var(--insight-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  flex-shrink: 0;
}

.insight-meta {
  flex: 1;
}

.insight-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
  line-height: 1.4;
}

.insight-badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.insight-badge {
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.insight-badge--impact {
  background: rgba(107, 114, 128, 0.1);
  color: #374151;
}

.insight-badge--high {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.insight-badge--medium {
  background: rgba(245, 158, 11, 0.1);
  color: #d97706;
}

.insight-badge--low {
  background: rgba(107, 114, 128, 0.1);
  color: #374151;
}

.insight-badge--confidence {
  background: rgba(59, 130, 246, 0.1);
  color: #1d4ed8;
}

.insight-body {
  margin-bottom: 1rem;
}

.insight-description {
  font-size: 0.875rem;
  color: #6b7280;
  line-height: 1.5;
  margin: 0 0 1rem 0;
}

.confidence-meter {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
}

.confidence-label {
  color: #6b7280;
  font-weight: 500;
  min-width: fit-content;
}

.confidence-bar {
  flex: 1;
  height: 0.5rem;
  background: #e5e7eb;
  border-radius: 9999px;
  overflow: hidden;
}

.confidence-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.3s ease;
}

.confidence-fill--high {
  background: linear-gradient(90deg, #10b981, #047857);
}

.confidence-fill--medium {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.confidence-fill--low {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}

.confidence-value {
  color: #374151;
  font-weight: 600;
  min-width: fit-content;
}

.insight-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.insight-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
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

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn--primary {
  background: var(--insight-color);
  color: white;
}

.action-btn--primary:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.action-btn--secondary {
  background: #f3f4f6;
  color: #6b7280;
}

.action-btn--secondary:hover:not(:disabled) {
  background: #e5e7eb;
  color: #374151;
}

.action-btn--info {
  background: rgba(59, 130, 246, 0.1);
  color: #1d4ed8;
}

.action-btn--info:hover {
  background: rgba(59, 130, 246, 0.2);
}

.insight-timestamp {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #9ca3af;
}

/* Modal Styles */
.insight-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.insight-modal {
  background: white;
  border-radius: 1rem;
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.insight-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.insight-modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.insight-modal-close {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 0.375rem;
  transition: all 0.2s;
}

.insight-modal-close:hover {
  background: #f3f4f6;
  color: #374151;
}

.insight-modal-body {
  padding: 1.5rem;
}

.insight-detail-section {
  margin-bottom: 1.5rem;
}

.insight-detail-section h4 {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.75rem 0;
}

.insight-detail-section p {
  color: #6b7280;
  line-height: 1.6;
  margin: 0;
}

.recommendation-details {
  display: grid;
  gap: 0.75rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 0.5rem;
}

.detail-label {
  font-weight: 500;
  color: #374151;
}

.detail-value {
  font-weight: 600;
  color: #1f2937;
}

.detail-value.impact-high {
  color: #dc2626;
}

.detail-value.impact-medium {
  color: #d97706;
}

.detail-value.impact-low {
  color: #374151;
}

.implementation-steps {
  margin: 0;
  padding-left: 1.5rem;
}

.implementation-steps li {
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 0.5rem;
}

.insight-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.modal-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.modal-btn--primary {
  background: #3b82f6;
  color: white;
}

.modal-btn--primary:hover {
  background: #1d4ed8;
}

.modal-btn--secondary {
  background: #f3f4f6;
  color: #6b7280;
}

.modal-btn--secondary:hover {
  background: #e5e7eb;
  color: #374151;
}

@media (max-width: 768px) {
  .insight-card {
    padding: 0.75rem;
  }
  
  .insight-header {
    gap: 0.5rem;
  }
  
  .insight-icon {
    width: 2rem;
    height: 2rem;
    font-size: 0.875rem;
  }
  
  .insight-title {
    font-size: 0.8125rem;
  }
  
  .insight-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }
  
  .insight-actions {
    justify-content: center;
  }
  
  .insight-timestamp {
    justify-content: center;
  }
  
  .insight-modal {
    margin: 0.5rem;
    max-height: 90vh;
  }
  
  .insight-modal-header,
  .insight-modal-body,
  .insight-modal-footer {
    padding: 1rem;
  }
  
  .modal-btn {
    flex: 1;
  }
}
</style>


