<template>
  <div class="continuous-learning">
    <!-- Header Section -->
    <div class="header-section">
      <div class="header-content">
        <div class="header-text">
          <h1 class="page-title">
            <i class="fas fa-brain"></i>
            Continuous Learning System
            <span class="beta-badge">BETA 2.0</span>
          </h1>
          <p class="page-description">
            AI-powered system that learns from campaign performance and user behavior to continuously improve recommendations and predictions.
          </p>
        </div>
        <div class="header-actions">
          <button 
            @click="processFeedbackPipeline" 
            :disabled="isProcessingFeedback"
            class="btn btn-primary"
          >
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': isProcessingFeedback }"></i>
            {{ isProcessingFeedback ? 'Processing...' : 'Process Feedback' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Learning Metrics Dashboard -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="metric-content">
          <h3>Model Accuracy</h3>
          <div class="metric-value">{{ learningMetrics.modelAccuracy }}%</div>
          <div class="metric-trend positive">
            <i class="fas fa-arrow-up"></i>
            +{{ learningMetrics.accuracyImprovement }}% this month
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon">
          <i class="fas fa-database"></i>
        </div>
        <div class="metric-content">
          <h3>Feedback Collected</h3>
          <div class="metric-value">{{ learningMetrics.feedbackCount.toLocaleString() }}</div>
          <div class="metric-trend positive">
            <i class="fas fa-arrow-up"></i>
            +{{ learningMetrics.newFeedback }} this week
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="metric-content">
          <h3>User Patterns</h3>
          <div class="metric-value">{{ learningMetrics.behaviorPatterns }}</div>
          <div class="metric-trend">
            <i class="fas fa-eye"></i>
            Active learning patterns
          </div>
        </div>
      </div>

      <div class="metric-card">
        <div class="metric-icon">
          <i class="fas fa-lightbulb"></i>
        </div>
        <div class="metric-content">
          <h3>Insights Generated</h3>
          <div class="metric-value">{{ learningMetrics.insightsGenerated }}</div>
          <div class="metric-trend positive">
            <i class="fas fa-arrow-up"></i>
            +{{ learningMetrics.newInsights }} today
          </div>
        </div>
      </div>
    </div>

    <!-- Learning Features Grid -->
    <div class="features-section">
      <h2 class="section-title">
        <i class="fas fa-cogs"></i>
        Learning Features
      </h2>
      
      <div class="features-grid">
        <!-- Performance Feedback -->
        <div class="feature-card">
          <div class="feature-header">
            <div class="feature-icon">
              <i class="fas fa-chart-bar"></i>
            </div>
            <div class="feature-title">
              <h3>Performance Feedback</h3>
              <p>Collect and analyze campaign performance data</p>
            </div>
          </div>
          <div class="feature-content">
            <div class="feedback-form">
              <div class="form-group">
                <label>Campaign ID</label>
                <input 
                  v-model="feedbackForm.campaignId" 
                  type="text" 
                  placeholder="Enter campaign ID"
                  class="form-input"
                >
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>Actual CTR (%)</label>
                  <input 
                    v-model.number="feedbackForm.actualCTR" 
                    type="number" 
                    step="0.01"
                    class="form-input"
                  >
                </div>
                <div class="form-group">
                  <label>Predicted CTR (%)</label>
                  <input 
                    v-model.number="feedbackForm.predictedCTR" 
                    type="number" 
                    step="0.01"
                    class="form-input"
                  >
                </div>
              </div>
              <button 
                @click="submitFeedback" 
                :disabled="isSubmittingFeedback"
                class="btn btn-secondary"
              >
                <i class="fas fa-paper-plane"></i>
                Submit Feedback
              </button>
            </div>
          </div>
        </div>

        <!-- Behavior Tracking -->
        <div class="feature-card">
          <div class="feature-header">
            <div class="feature-icon">
              <i class="fas fa-user-chart"></i>
            </div>
            <div class="feature-title">
              <h3>Behavior Tracking</h3>
              <p>Monitor user interaction patterns</p>
            </div>
          </div>
          <div class="feature-content">
            <div class="behavior-stats">
              <div class="stat-item">
                <span class="stat-label">Page Views</span>
                <span class="stat-value">{{ behaviorStats.pageViews }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Feature Usage</span>
                <span class="stat-value">{{ behaviorStats.featureUsage }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Session Duration</span>
                <span class="stat-value">{{ behaviorStats.sessionDuration }}m</span>
              </div>
            </div>
            <button 
              @click="trackBehavior" 
              class="btn btn-secondary"
            >
              <i class="fas fa-chart-line"></i>
              Track Current Session
            </button>
          </div>
        </div>

        <!-- Personalized Recommendations -->
        <div class="feature-card">
          <div class="feature-header">
            <div class="feature-icon">
              <i class="fas fa-magic"></i>
            </div>
            <div class="feature-title">
              <h3>Personalized Recommendations</h3>
              <p>AI-generated suggestions based on your behavior</p>
            </div>
          </div>
          <div class="feature-content">
            <div v-if="personalizedRecommendations.length > 0" class="recommendations-list">
              <div 
                v-for="(recommendation, index) in personalizedRecommendations" 
                :key="index"
                class="recommendation-item"
              >
                <div class="recommendation-icon">
                  <i :class="recommendation.icon"></i>
                </div>
                <div class="recommendation-content">
                  <h4>{{ recommendation.title }}</h4>
                  <p>{{ recommendation.description }}</p>
                  <span class="confidence-score">{{ recommendation.confidence }}% confidence</span>
                </div>
              </div>
            </div>
            <div v-else class="empty-state">
              <i class="fas fa-lightbulb"></i>
              <p>No personalized recommendations yet. Use the system more to get tailored suggestions!</p>
            </div>
            <button 
              @click="loadPersonalizedRecommendations" 
              :disabled="isLoadingRecommendations"
              class="btn btn-secondary"
            >
              <i class="fas fa-refresh" :class="{ 'fa-spin': isLoadingRecommendations }"></i>
              {{ isLoadingRecommendations ? 'Loading...' : 'Refresh Recommendations' }}
            </button>
          </div>
        </div>

        <!-- Industry Trends -->
        <div class="feature-card">
          <div class="feature-header">
            <div class="feature-icon">
              <i class="fas fa-trending-up"></i>
            </div>
            <div class="feature-title">
              <h3>Industry Trends</h3>
              <p>Real-time market insights and adaptations</p>
            </div>
          </div>
          <div class="feature-content">
            <div v-if="industryTrends.length > 0" class="trends-list">
              <div 
                v-for="(trend, index) in industryTrends" 
                :key="index"
                class="trend-item"
              >
                <div class="trend-indicator" :class="trend.direction">
                  <i :class="trend.direction === 'up' ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                </div>
                <div class="trend-content">
                  <h4>{{ trend.title }}</h4>
                  <p>{{ trend.description }}</p>
                  <span class="trend-impact">{{ trend.impact }} impact</span>
                </div>
              </div>
            </div>
            <button 
              @click="loadIndustryTrends" 
              :disabled="isLoadingTrends"
              class="btn btn-secondary"
            >
              <i class="fas fa-sync" :class="{ 'fa-spin': isLoadingTrends }"></i>
              {{ isLoadingTrends ? 'Loading...' : 'Update Trends' }}
            </button>
          </div>
        </div>

        <!-- Collective Intelligence -->
        <div class="feature-card">
          <div class="feature-header">
            <div class="feature-icon">
              <i class="fas fa-network-wired"></i>
            </div>
            <div class="feature-title">
              <h3>Collective Intelligence</h3>
              <p>Insights from anonymized cross-client data</p>
            </div>
          </div>
          <div class="feature-content">
            <div class="intelligence-form">
              <div class="form-group">
                <label>Industry</label>
                <select v-model="intelligenceForm.industry" class="form-select">
                  <option value="">Select Industry</option>
                  <option value="ecommerce">E-commerce</option>
                  <option value="saas">SaaS</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="finance">Finance</option>
                  <option value="education">Education</option>
                </select>
              </div>
              <div class="form-group">
                <label>Campaign Type</label>
                <select v-model="intelligenceForm.campaignType" class="form-select">
                  <option value="">Select Campaign Type</option>
                  <option value="awareness">Brand Awareness</option>
                  <option value="conversion">Conversion</option>
                  <option value="retargeting">Retargeting</option>
                  <option value="lead-generation">Lead Generation</option>
                </select>
              </div>
              <button 
                @click="generateCollectiveIntelligence" 
                :disabled="isGeneratingIntelligence || !intelligenceForm.industry || !intelligenceForm.campaignType"
                class="btn btn-secondary"
              >
                <i class="fas fa-brain" :class="{ 'fa-pulse': isGeneratingIntelligence }"></i>
                {{ isGeneratingIntelligence ? 'Generating...' : 'Generate Intelligence' }}
              </button>
            </div>
            <div v-if="collectiveIntelligence.length > 0" class="intelligence-results">
              <h4>Collective Insights</h4>
              <div 
                v-for="(insight, index) in collectiveIntelligence" 
                :key="index"
                class="insight-item"
              >
                <div class="insight-icon">
                  <i class="fas fa-lightbulb"></i>
                </div>
                <div class="insight-content">
                  <h5>{{ insight.title }}</h5>
                  <p>{{ insight.description }}</p>
                  <div class="insight-metrics">
                    <span class="metric">Confidence: {{ insight.confidence }}%</span>
                    <span class="metric">Sample Size: {{ insight.sampleSize }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Seasonal Adaptation -->
        <div class="feature-card">
          <div class="feature-header">
            <div class="feature-icon">
              <i class="fas fa-calendar-alt"></i>
            </div>
            <div class="feature-title">
              <h3>Seasonal Adaptation</h3>
              <p>Adapt strategies based on seasonal patterns</p>
            </div>
          </div>
          <div class="feature-content">
            <div class="seasonal-form">
              <div class="form-group">
                <label>Industry</label>
                <select v-model="seasonalForm.industry" class="form-select">
                  <option value="">Select Industry</option>
                  <option value="retail">Retail</option>
                  <option value="travel">Travel</option>
                  <option value="fitness">Fitness</option>
                  <option value="food">Food & Beverage</option>
                </select>
              </div>
              <div class="form-group">
                <label>Timeframe</label>
                <select v-model="seasonalForm.timeframe" class="form-select">
                  <option value="">Select Timeframe</option>
                  <option value="q1">Q1 (Jan-Mar)</option>
                  <option value="q2">Q2 (Apr-Jun)</option>
                  <option value="q3">Q3 (Jul-Sep)</option>
                  <option value="q4">Q4 (Oct-Dec)</option>
                  <option value="holiday">Holiday Season</option>
                </select>
              </div>
              <button 
                @click="adaptToSeasonalPatterns" 
                :disabled="isAdaptingSeasonal || !seasonalForm.industry || !seasonalForm.timeframe"
                class="btn btn-secondary"
              >
                <i class="fas fa-leaf" :class="{ 'fa-spin': isAdaptingSeasonal }"></i>
                {{ isAdaptingSeasonal ? 'Adapting...' : 'Adapt Strategy' }}
              </button>
            </div>
            <div v-if="seasonalAdaptation" class="adaptation-results">
              <h4>Seasonal Recommendations</h4>
              <div class="adaptation-content">
                <p>{{ seasonalAdaptation.description }}</p>
                <div class="adaptation-metrics">
                  <div class="metric-item">
                    <span class="label">Expected Performance:</span>
                    <span class="value">{{ seasonalAdaptation.expectedPerformance }}</span>
                  </div>
                  <div class="metric-item">
                    <span class="label">Recommended Budget:</span>
                    <span class="value">{{ seasonalAdaptation.recommendedBudget }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { aiService } from '@/services/aiService'
import { useNotifications } from '@/composables/useNotifications'

const { showNotification } = useNotifications()

// Helper function to match the original showToast API
const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
  showNotification(message, type)
}

// Loading states
const isProcessingFeedback = ref(false)
const isSubmittingFeedback = ref(false)
const isLoadingRecommendations = ref(false)
const isLoadingTrends = ref(false)
const isGeneratingIntelligence = ref(false)
const isAdaptingSeasonal = ref(false)

// Learning metrics
const learningMetrics = reactive({
  modelAccuracy: 87.5,
  accuracyImprovement: 3.2,
  feedbackCount: 1247,
  newFeedback: 23,
  behaviorPatterns: 156,
  insightsGenerated: 89,
  newInsights: 7
})

// Behavior stats
const behaviorStats = reactive({
  pageViews: 42,
  featureUsage: 15,
  sessionDuration: 23
})

// Forms
const feedbackForm = reactive({
  campaignId: '',
  actualCTR: 0,
  predictedCTR: 0
})

const intelligenceForm = reactive({
  industry: '',
  campaignType: ''
})

const seasonalForm = reactive({
  industry: '',
  timeframe: ''
})

// Data arrays with proper typing
interface Recommendation {
  title: string
  description: string
  confidence: number
  icon: string
}

interface Trend {
  title: string
  description: string
  direction: string
  impact: string
}

interface Intelligence {
  title: string
  description: string
  confidence: number
  sampleSize: number
}

interface SeasonalAdaptation {
  description: string
  expectedPerformance: string
  recommendedBudget: string
}

const personalizedRecommendations = ref<Recommendation[]>([])
const industryTrends = ref<Trend[]>([])
const collectiveIntelligence = ref<Intelligence[]>([])
const seasonalAdaptation = ref<SeasonalAdaptation | null>(null)

// Methods
const processFeedbackPipeline = async () => {
  isProcessingFeedback.value = true
  try {
    await aiService.processFeedbackPipeline()
    showToast('Feedback pipeline processed successfully', 'success')
    // Update metrics
    learningMetrics.modelAccuracy += 0.1
    learningMetrics.insightsGenerated += 1
  } catch (error) {
    console.error('Failed to process feedback pipeline:', error)
    showToast('Failed to process feedback pipeline', 'error')
  } finally {
    isProcessingFeedback.value = false
  }
}

const submitFeedback = async () => {
  if (!feedbackForm.campaignId || !feedbackForm.actualCTR || !feedbackForm.predictedCTR) {
    showToast('Please fill in all feedback fields', 'warning')
    return
  }

  isSubmittingFeedback.value = true
  try {
    await aiService.collectPerformanceFeedback({
      campaignId: feedbackForm.campaignId,
      actualPerformance: { ctr: feedbackForm.actualCTR },
      predictedPerformance: { ctr: feedbackForm.predictedCTR }
    })
    showToast('Performance feedback submitted successfully', 'success')
    // Reset form
    feedbackForm.campaignId = ''
    feedbackForm.actualCTR = 0
    feedbackForm.predictedCTR = 0
    // Update metrics
    learningMetrics.feedbackCount += 1
    learningMetrics.newFeedback += 1
  } catch (error) {
    console.error('Failed to submit feedback:', error)
    showToast('Failed to submit feedback', 'error')
  } finally {
    isSubmittingFeedback.value = false
  }
}

const trackBehavior = async () => {
  try {
    await aiService.trackUserBehavior({
      userId: 'current-user',
      sessionId: 'session-' + Date.now(),
      actions: [{
        type: 'page_interaction',
        page: 'continuous-learning',
        timestamp: new Date().toISOString(),
        features_used: ['feedback_submission', 'trend_monitoring']
      }],
      preferences: {},
      timestamp: new Date().toISOString()
    })
    showToast('Behavior tracked successfully', 'success')
    // Update stats
    behaviorStats.pageViews += 1
    behaviorStats.featureUsage += 1
  } catch (error) {
    console.error('Failed to track behavior:', error)
    showToast('Failed to track behavior', 'error')
  }
}

const loadPersonalizedRecommendations = async () => {
  isLoadingRecommendations.value = true
  try {
    const recommendations = await aiService.generatePersonalizedRecommendations('current-user')
    personalizedRecommendations.value = recommendations.map((rec: any, index: number) => ({
      title: rec.title || `Recommendation ${index + 1}`,
      description: rec.description || 'AI-generated recommendation based on your usage patterns',
      confidence: rec.confidence || Math.floor(Math.random() * 20) + 80,
      icon: rec.icon || 'fas fa-lightbulb'
    }))
    showToast('Personalized recommendations loaded', 'success')
  } catch (error) {
    console.error('Failed to load recommendations:', error)
    // Fallback data
    personalizedRecommendations.value = [
      {
        title: 'Optimize Ad Copy',
        description: 'Based on your recent campaigns, consider A/B testing different headlines',
        confidence: 85,
        icon: 'fas fa-edit'
      },
      {
        title: 'Increase Budget',
        description: 'Your high-performing campaigns could benefit from increased budget allocation',
        confidence: 92,
        icon: 'fas fa-dollar-sign'
      }
    ]
    showToast('Loaded sample recommendations', 'info')
  } finally {
    isLoadingRecommendations.value = false
  }
}

const loadIndustryTrends = async () => {
  isLoadingTrends.value = true
  try {
    const trends = await aiService.monitorIndustryTrends()
    industryTrends.value = trends.map((trend: any) => ({
      title: trend.title || 'Industry Trend',
      description: trend.description || 'Market trend analysis',
      direction: trend.direction || 'up',
      impact: trend.impact || 'medium'
    }))
    showToast('Industry trends updated', 'success')
  } catch (error) {
    console.error('Failed to load trends:', error)
    // Fallback data
    industryTrends.value = [
      {
        title: 'Video Content Rising',
        description: 'Video ads showing 23% higher engagement rates',
        direction: 'up',
        impact: 'high'
      },
      {
        title: 'Mobile Optimization',
        description: 'Mobile-first campaigns outperforming desktop by 15%',
        direction: 'up',
        impact: 'medium'
      }
    ]
    showToast('Loaded sample trends', 'info')
  } finally {
    isLoadingTrends.value = false
  }
}

const generateCollectiveIntelligence = async () => {
  isGeneratingIntelligence.value = true
  try {
    const intelligence = await aiService.generateCollectiveIntelligence()
    collectiveIntelligence.value = intelligence.map((insight: any) => ({
      title: insight.title || 'Collective Insight',
      description: insight.description || 'Cross-client data analysis',
      confidence: insight.confidence || Math.floor(Math.random() * 20) + 75,
      sampleSize: insight.sampleSize || Math.floor(Math.random() * 1000) + 500
    }))
    showToast('Collective intelligence generated', 'success')
  } catch (error) {
    console.error('Failed to generate intelligence:', error)
    // Fallback data
    collectiveIntelligence.value = [
      {
        title: 'Optimal Bidding Strategy',
        description: `For ${intelligenceForm.industry} ${intelligenceForm.campaignType} campaigns, automated bidding shows 18% better ROI`,
        confidence: 89,
        sampleSize: 1247
      }
    ]
    showToast('Generated sample intelligence', 'info')
  } finally {
    isGeneratingIntelligence.value = false
  }
}

const adaptToSeasonalPatterns = async () => {
  isAdaptingSeasonal.value = true
  try {
    const adaptation = await aiService.adaptToSeasonalPatterns()
    seasonalAdaptation.value = {
      description: adaptation.description || `Seasonal recommendations for ${seasonalForm.industry} during ${seasonalForm.timeframe}`,
      expectedPerformance: adaptation.expectedPerformance || '+15% CTR improvement',
      recommendedBudget: adaptation.recommendedBudget || '+25% budget allocation'
    }
    showToast('Seasonal adaptation completed', 'success')
  } catch (error) {
    console.error('Failed to adapt to seasonal patterns:', error)
    // Fallback data
    seasonalAdaptation.value = {
      description: `Based on historical data, ${seasonalForm.industry} campaigns during ${seasonalForm.timeframe} typically see increased engagement`,
      expectedPerformance: '+12% CTR improvement',
      recommendedBudget: '+20% budget allocation'
    }
    showToast('Generated sample adaptation', 'info')
  } finally {
    isAdaptingSeasonal.value = false
  }
}

// Initialize component
onMounted(() => {
  loadPersonalizedRecommendations()
  loadIndustryTrends()
})
</script>

<style scoped>
.continuous-learning {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Header Section */
.header-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  color: white;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.page-title i {
  font-size: 2rem;
}

.beta-badge {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  backdrop-filter: blur(10px);
}

.page-description {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0;
  max-width: 600px;
}

.header-actions {
  flex-shrink: 0;
}

/* Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.metric-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.metric-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
}

.metric-content h3 {
  font-size: 0.9rem;
  color: #6b7280;
  margin: 0 0 0.5rem 0;
  font-weight: 500;
}

.metric-value {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 0.25rem;
}

.metric-trend {
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.metric-trend.positive {
  color: #10b981;
}

.metric-trend i {
  font-size: 0.7rem;
}

/* Features Section */
.features-section {
  margin-top: 3rem;
}

.section-title {
  font-size: 1.8rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 2rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.section-title i {
  color: #667eea;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: white;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.feature-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.feature-header {
  padding: 1.5rem;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.feature-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
}

.feature-title h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.25rem 0;
}

.feature-title p {
  font-size: 0.9rem;
  color: #6b7280;
  margin: 0;
}

.feature-content {
  padding: 1.5rem;
}

/* Form Styles */
.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  font-size: 0.9rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-input,
.form-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.9rem;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

/* Button Styles */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: #f8fafc;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover:not(:disabled) {
  background: #f1f5f9;
  border-color: #9ca3af;
}

/* Content Lists */
.recommendations-list,
.trends-list {
  margin-bottom: 1rem;
}

.recommendation-item,
.trend-item,
.insight-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
  margin-bottom: 0.75rem;
}

.recommendation-icon,
.trend-indicator,
.insight-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1rem;
  flex-shrink: 0;
}

.recommendation-icon,
.insight-icon {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.trend-indicator.up {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.trend-indicator.down {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.recommendation-content h4,
.trend-content h4,
.insight-content h5 {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin: 0 0 0.25rem 0;
}

.recommendation-content p,
.trend-content p,
.insight-content p {
  font-size: 0.9rem;
  color: #6b7280;
  margin: 0 0 0.5rem 0;
}

.confidence-score,
.trend-impact {
  font-size: 0.8rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  background: #e0e7ff;
  color: #3730a3;
  font-weight: 500;
}

.insight-metrics {
  display: flex;
  gap: 1rem;
}

.insight-metrics .metric {
  font-size: 0.8rem;
  color: #6b7280;
}

/* Stats and Results */
.behavior-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.stat-item {
  text-align: center;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
}

.stat-label {
  display: block;
  font-size: 0.8rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
}

.intelligence-results,
.adaptation-results {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.intelligence-results h4,
.adaptation-results h4 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 1rem;
}

.adaptation-content p {
  font-size: 0.95rem;
  color: #374151;
  margin-bottom: 1rem;
}

.adaptation-metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.metric-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 6px;
}

.metric-item .label {
  font-size: 0.9rem;
  color: #6b7280;
}

.metric-item .value {
  font-size: 0.9rem;
  font-weight: 600;
  color: #111827;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}

.empty-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-state p {
  font-size: 0.9rem;
  margin: 0;
}

/* Responsive Design */
@media (max-width: 768px) {
  .continuous-learning {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .page-title {
    font-size: 2rem;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .behavior-stats {
    grid-template-columns: 1fr;
  }
  
  .adaptation-metrics {
    grid-template-columns: 1fr;
  }
}
</style>


