<template>
  <div class="ai-performance-dashboard">
    <!-- Header -->
    <div class="dashboard-header">
      <div class="header-content">
        <div class="title-section">
          <h1>AI Performance Dashboard</h1>
          <p>Real-time insights powered by artificial intelligence</p>
        </div>
        <div class="header-actions">
          <div class="time-range-selector">
            <select v-model="selectedTimeRange" @change="updateTimeRange" class="form-control">
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>
          <button @click="refreshData" class="btn btn-primary" :disabled="isRefreshing">
            <i :class="isRefreshing ? 'fas fa-spinner fa-spin' : 'fas fa-sync-alt'"></i>
            {{ isRefreshing ? 'Refreshing...' : 'Refresh' }}
          </button>
        </div>
      </div>
    </div>

    <!-- AI Insights Banner -->
    <div v-if="aiInsights.length > 0" class="ai-insights-banner">
      <div class="insights-header">
        <div class="ai-icon">
          <i class="fas fa-brain"></i>
        </div>
        <h3>AI Insights</h3>
        <div class="insights-count">{{ aiInsights.length }} new insights</div>
      </div>
      <div class="insights-carousel">
        <div 
          v-for="(insight, index) in aiInsights" 
          :key="index"
          class="insight-card"
          :class="insight.priority"
        >
          <div class="insight-icon">
            <i :class="getInsightIcon(insight.type)"></i>
          </div>
          <div class="insight-content">
            <h4>{{ insight.title }}</h4>
            <p>{{ insight.description }}</p>
            <div class="insight-actions">
              <button @click="applyRecommendation(insight)" class="btn btn-sm btn-primary">
                Apply Recommendation
              </button>
              <button @click="dismissInsight(insight)" class="btn btn-sm btn-outline">
                Dismiss
              </button>
            </div>
          </div>
          <div class="insight-impact">
            <span class="impact-label">Potential Impact</span>
            <span class="impact-value" :class="insight.impact.type">
              {{ insight.impact.value }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Key Metrics Overview -->
    <div class="metrics-overview">
      <div class="metrics-grid">
        <div class="metric-card" v-for="metric in keyMetrics" :key="metric.id">
          <div class="metric-header">
            <div class="metric-icon" :style="{ background: metric.color }">
              <i :class="metric.icon"></i>
            </div>
            <div class="metric-info">
              <h3>{{ metric.title }}</h3>
              <div class="metric-value">{{ formatMetricValue(metric.value, metric.type) }}</div>
            </div>
          </div>
          <div class="metric-trend">
            <div class="trend-indicator" :class="metric.trend.direction">
              <i :class="getTrendIcon(metric.trend.direction)"></i>
              <span>{{ metric.trend.percentage }}%</span>
            </div>
            <span class="trend-label">vs {{ selectedTimeRange }}</span>
          </div>
          <div class="metric-chart">
            <canvas :ref="`chart-${metric.id}`" width="200" height="60"></canvas>
          </div>
          <div class="metric-ai-prediction" v-if="metric.prediction">
            <div class="prediction-label">AI Prediction</div>
            <div class="prediction-value">{{ metric.prediction.text }}</div>
            <div class="prediction-confidence">{{ metric.prediction.confidence }}% confidence</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Performance Matrix -->
    <div class="performance-matrix">
      <div class="section-header">
        <h2>Campaign Performance Matrix</h2>
        <div class="matrix-controls">
          <div class="view-toggle">
            <button 
              @click="matrixView = 'performance'"
              :class="{ active: matrixView === 'performance' }"
              class="toggle-btn"
            >
              Performance
            </button>
            <button 
              @click="matrixView = 'optimization'"
              :class="{ active: matrixView === 'optimization' }"
              class="toggle-btn"
            >
              Optimization
            </button>
            <button 
              @click="matrixView = 'prediction'"
              :class="{ active: matrixView === 'prediction' }"
              class="toggle-btn"
            >
              Predictions
            </button>
          </div>
        </div>
      </div>

      <!-- Performance View -->
      <div v-if="matrixView === 'performance'" class="matrix-content">
        <div class="performance-table">
          <div class="table-header">
            <div class="header-cell">Campaign</div>
            <div class="header-cell">Status</div>
            <div class="header-cell">Spend</div>
            <div class="header-cell">Impressions</div>
            <div class="header-cell">Clicks</div>
            <div class="header-cell">CTR</div>
            <div class="header-cell">Conversions</div>
            <div class="header-cell">ROAS</div>
            <div class="header-cell">AI Score</div>
            <div class="header-cell">Actions</div>
          </div>
          <div class="table-body">
            <div 
              v-for="campaign in campaigns" 
              :key="campaign.id"
              class="table-row"
              :class="{ 'highlighted': campaign.aiRecommendations.length > 0 }"
            >
              <div class="cell campaign-cell">
                <div class="campaign-info">
                  <h4>{{ campaign.name }}</h4>
                  <span class="campaign-type">{{ campaign.type }}</span>
                </div>
              </div>
              <div class="cell status-cell">
                <div class="status-badge" :class="campaign.status">
                  {{ campaign.status }}
                </div>
              </div>
              <div class="cell">${{ campaign.spend.toLocaleString() }}</div>
              <div class="cell">{{ campaign.impressions.toLocaleString() }}</div>
              <div class="cell">{{ campaign.clicks.toLocaleString() }}</div>
              <div class="cell">
                <span :class="getCTRClass(campaign.ctr)">{{ campaign.ctr }}%</span>
              </div>
              <div class="cell">{{ campaign.conversions }}</div>
              <div class="cell">
                <span :class="getROASClass(campaign.roas)">{{ campaign.roas }}x</span>
              </div>
              <div class="cell ai-score-cell">
                <div class="ai-score" :class="getScoreClass(campaign.aiScore)">
                  {{ campaign.aiScore }}/100
                </div>
              </div>
              <div class="cell actions-cell">
                <div class="action-buttons">
                  <button 
                    @click="optimizeCampaign(campaign)"
                    class="btn btn-sm btn-primary"
                    :disabled="campaign.status === 'paused'"
                  >
                    <i class="fas fa-magic"></i>
                    Optimize
                  </button>
                  <button 
                    @click="viewCampaignDetails(campaign)"
                    class="btn btn-sm btn-outline"
                  >
                    <i class="fas fa-chart-line"></i>
                    Details
                  </button>
                </div>
                <div v-if="campaign.aiRecommendations.length > 0" class="recommendations-indicator">
                  <i class="fas fa-lightbulb"></i>
                  {{ campaign.aiRecommendations.length }} AI recommendations
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Optimization View -->
      <div v-if="matrixView === 'optimization'" class="matrix-content">
        <div class="optimization-grid">
          <div 
            v-for="optimization in optimizations" 
            :key="optimization.id"
            class="optimization-card"
          >
            <div class="optimization-header">
              <div class="optimization-type">
                <i :class="getOptimizationIcon(optimization.type)"></i>
                <span>{{ optimization.type }}</span>
              </div>
              <div class="optimization-priority" :class="optimization.priority">
                {{ optimization.priority }}
              </div>
            </div>
            <div class="optimization-content">
              <h4>{{ optimization.title }}</h4>
              <p>{{ optimization.description }}</p>
              <div class="optimization-metrics">
                <div class="metric">
                  <span class="metric-label">Expected Improvement</span>
                  <span class="metric-value positive">+{{ optimization.expectedImprovement }}%</span>
                </div>
                <div class="metric">
                  <span class="metric-label">Implementation Time</span>
                  <span class="metric-value">{{ optimization.implementationTime }}</span>
                </div>
                <div class="metric">
                  <span class="metric-label">Confidence</span>
                  <span class="metric-value">{{ optimization.confidence }}%</span>
                </div>
              </div>
            </div>
            <div class="optimization-actions">
              <button 
                @click="implementOptimization(optimization)"
                class="btn btn-primary"
                :disabled="optimization.status === 'implementing'"
              >
                <i v-if="optimization.status === 'implementing'" class="fas fa-spinner fa-spin"></i>
                <i v-else class="fas fa-play"></i>
                {{ optimization.status === 'implementing' ? 'Implementing...' : 'Implement' }}
              </button>
              <button @click="scheduleOptimization(optimization)" class="btn btn-outline">
                <i class="fas fa-clock"></i>
                Schedule
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Predictions View -->
      <div v-if="matrixView === 'prediction'" class="matrix-content">
        <div class="predictions-grid">
          <div class="prediction-card" v-for="prediction in predictions" :key="prediction.id">
            <div class="prediction-header">
              <div class="prediction-type">
                <i :class="getPredictionIcon(prediction.type)"></i>
                <span>{{ prediction.type }}</span>
              </div>
              <div class="prediction-timeframe">{{ prediction.timeframe }}</div>
            </div>
            <div class="prediction-content">
              <h4>{{ prediction.title }}</h4>
              <div class="prediction-chart">
                <canvas :ref="`prediction-${prediction.id}`" width="300" height="150"></canvas>
              </div>
              <div class="prediction-details">
                <div class="detail-item">
                  <span class="detail-label">Current Value</span>
                  <span class="detail-value">{{ formatMetricValue(prediction.currentValue, prediction.valueType) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Predicted Value</span>
                  <span class="detail-value predicted">{{ formatMetricValue(prediction.predictedValue, prediction.valueType) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Change</span>
                  <span class="detail-value" :class="prediction.change > 0 ? 'positive' : 'negative'">
                    {{ prediction.change > 0 ? '+' : '' }}{{ prediction.change }}%
                  </span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Confidence</span>
                  <span class="detail-value">{{ prediction.confidence }}%</span>
                </div>
              </div>
            </div>
            <div class="prediction-factors">
              <h5>Key Factors</h5>
              <div class="factors-list">
                <div v-for="factor in prediction.factors" :key="factor.name" class="factor-item">
                  <span class="factor-name">{{ factor.name }}</span>
                  <div class="factor-impact" :class="factor.impact > 0 ? 'positive' : 'negative'">
                    {{ factor.impact > 0 ? '+' : '' }}{{ factor.impact }}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- A/B Testing Intelligence -->
    <div class="ab-testing-section">
      <div class="section-header">
        <h2>A/B Testing Intelligence</h2>
        <button @click="createNewTest" class="btn btn-primary">
          <i class="fas fa-plus"></i>
          Create New Test
        </button>
      </div>
      
      <div class="ab-testing-grid">
        <!-- Active Tests -->
        <div class="ab-testing-card">
          <div class="card-header">
            <h3>Active Tests</h3>
            <div class="test-count">{{ activeTests.length }} running</div>
          </div>
          <div class="tests-list">
            <div v-for="test in activeTests" :key="test.id" class="test-item">
              <div class="test-info">
                <h4>{{ test.name }}</h4>
                <div class="test-meta">
                  <span class="test-type">{{ test.type }}</span>
                  <span class="test-duration">{{ test.duration }} days</span>
                </div>
              </div>
              <div class="test-progress">
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: test.progress + '%' }"></div>
                </div>
                <span class="progress-text">{{ test.progress }}% complete</span>
              </div>
              <div class="test-results">
                <div class="variant" v-for="variant in test.variants" :key="variant.id">
                  <div class="variant-name">{{ variant.name }}</div>
                  <div class="variant-performance" :class="variant.performance">
                    {{ variant.conversionRate }}%
                  </div>
                </div>
              </div>
              <div class="test-actions">
                <button @click="viewTestDetails(test)" class="btn btn-sm btn-outline">
                  View Details
                </button>
                <button 
                  v-if="test.hasWinner"
                  @click="declareWinner(test)"
                  class="btn btn-sm btn-success"
                >
                  Declare Winner
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Test Recommendations -->
        <div class="ab-testing-card">
          <div class="card-header">
            <h3>AI Test Recommendations</h3>
            <div class="recommendations-count">{{ testRecommendations.length }} suggestions</div>
          </div>
          <div class="recommendations-list">
            <div v-for="recommendation in testRecommendations" :key="recommendation.id" class="recommendation-item">
              <div class="recommendation-header">
                <div class="recommendation-type">
                  <i :class="getTestTypeIcon(recommendation.type)"></i>
                  <span>{{ recommendation.type }}</span>
                </div>
                <div class="recommendation-priority" :class="recommendation.priority">
                  {{ recommendation.priority }}
                </div>
              </div>
              <div class="recommendation-content">
                <h4>{{ recommendation.title }}</h4>
                <p>{{ recommendation.description }}</p>
                <div class="recommendation-metrics">
                  <div class="metric">
                    <span class="metric-label">Expected Lift</span>
                    <span class="metric-value positive">+{{ recommendation.expectedLift }}%</span>
                  </div>
                  <div class="metric">
                    <span class="metric-label">Test Duration</span>
                    <span class="metric-value">{{ recommendation.duration }} days</span>
                  </div>
                  <div class="metric">
                    <span class="metric-label">Sample Size</span>
                    <span class="metric-value">{{ recommendation.sampleSize.toLocaleString() }}</span>
                  </div>
                </div>
              </div>
              <div class="recommendation-actions">
                <button @click="createTestFromRecommendation(recommendation)" class="btn btn-primary">
                  <i class="fas fa-play"></i>
                  Start Test
                </button>
                <button @click="customizeTest(recommendation)" class="btn btn-outline">
                  <i class="fas fa-edit"></i>
                  Customize
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Performance Insights -->
        <div class="ab-testing-card">
          <div class="card-header">
            <h3>Performance Insights</h3>
          </div>
          <div class="insights-content">
            <div class="insight-metric">
              <div class="metric-icon">
                <i class="fas fa-trophy"></i>
              </div>
              <div class="metric-content">
                <div class="metric-value">{{ testingStats.winRate }}%</div>
                <div class="metric-label">Test Win Rate</div>
              </div>
            </div>
            <div class="insight-metric">
              <div class="metric-icon">
                <i class="fas fa-chart-line"></i>
              </div>
              <div class="metric-content">
                <div class="metric-value">+{{ testingStats.averageLift }}%</div>
                <div class="metric-label">Average Lift</div>
              </div>
            </div>
            <div class="insight-metric">
              <div class="metric-icon">
                <i class="fas fa-clock"></i>
              </div>
              <div class="metric-content">
                <div class="metric-value">{{ testingStats.averageDuration }}</div>
                <div class="metric-label">Avg Duration</div>
              </div>
            </div>
            <div class="best-practices">
              <h4>AI-Powered Best Practices</h4>
              <ul>
                <li v-for="practice in bestPractices" :key="practice.id">
                  <i class="fas fa-lightbulb"></i>
                  {{ practice.text }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Continuous Learning System -->
    <div class="learning-system">
      <div class="section-header">
        <h2>Continuous Learning System</h2>
        <div class="learning-status">
          <div class="status-indicator active"></div>
          <span>AI Learning Active</span>
        </div>
      </div>
      
      <div class="learning-grid">
        <!-- Learning Progress -->
        <div class="learning-card">
          <div class="card-header">
            <h3>Learning Progress</h3>
            <div class="learning-score">{{ learningSystem.score }}/100</div>
          </div>
          <div class="learning-content">
            <div class="learning-categories">
              <div v-for="category in learningSystem.categories" :key="category.name" class="category-item">
                <div class="category-header">
                  <span class="category-name">{{ category.name }}</span>
                  <span class="category-score">{{ category.score }}%</span>
                </div>
                <div class="category-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: category.score + '%' }"></div>
                  </div>
                </div>
                <div class="category-insights">
                  <span class="insights-count">{{ category.insights }} insights</span>
                  <span class="last-update">Updated {{ category.lastUpdate }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Learnings -->
        <div class="learning-card">
          <div class="card-header">
            <h3>Recent Learnings</h3>
            <div class="learnings-count">{{ recentLearnings.length }} new</div>
          </div>
          <div class="learnings-list">
            <div v-for="learning in recentLearnings" :key="learning.id" class="learning-item">
              <div class="learning-icon">
                <i :class="getLearningIcon(learning.type)"></i>
              </div>
              <div class="learning-content">
                <h4>{{ learning.title }}</h4>
                <p>{{ learning.description }}</p>
                <div class="learning-meta">
                  <span class="learning-confidence">{{ learning.confidence }}% confidence</span>
                  <span class="learning-impact">{{ learning.impact }} impact</span>
                  <span class="learning-time">{{ learning.timeAgo }}</span>
                </div>
              </div>
              <div class="learning-actions">
                <button @click="applyLearning(learning)" class="btn btn-sm btn-primary">
                  Apply
                </button>
                <button @click="viewLearningDetails(learning)" class="btn btn-sm btn-outline">
                  Details
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Industry Trends -->
        <div class="learning-card">
          <div class="card-header">
            <h3>Industry Trends</h3>
            <div class="trends-update">Updated 2h ago</div>
          </div>
          <div class="trends-content">
            <div class="trend-item" v-for="trend in industryTrends" :key="trend.id">
              <div class="trend-header">
                <div class="trend-title">{{ trend.title }}</div>
                <div class="trend-impact" :class="trend.impact">
                  {{ trend.impact }}
                </div>
              </div>
              <div class="trend-description">{{ trend.description }}</div>
              <div class="trend-metrics">
                <div class="trend-metric">
                  <span class="metric-label">Adoption Rate</span>
                  <span class="metric-value">{{ trend.adoptionRate }}%</span>
                </div>
                <div class="trend-metric">
                  <span class="metric-label">Performance Impact</span>
                  <span class="metric-value" :class="trend.performanceImpact > 0 ? 'positive' : 'negative'">
                    {{ trend.performanceImpact > 0 ? '+' : '' }}{{ trend.performanceImpact }}%
                  </span>
                </div>
              </div>
              <div class="trend-actions">
                <button @click="exploreTrend(trend)" class="btn btn-sm btn-outline">
                  <i class="fas fa-search"></i>
                  Explore
                </button>
                <button @click="implementTrend(trend)" class="btn btn-sm btn-primary">
                  <i class="fas fa-rocket"></i>
                  Implement
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { aiService } from '@/services/aiService'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notifications = useNotificationStore()

// Dashboard state
const selectedTimeRange = ref('7d')
const isRefreshing = ref(false)
const matrixView = ref('performance')

// AI Insights
const aiInsights = ref([
  {
    id: '1',
    type: 'optimization',
    priority: 'high',
    title: 'Budget Reallocation Opportunity',
    description: 'Shift 20% budget from Campaign A to Campaign B for 15% better ROAS',
    impact: { type: 'positive', value: '+$2,400 revenue' }
  },
  {
    id: '2',
    type: 'audience',
    priority: 'medium',
    title: 'New Audience Segment Identified',
    description: 'High-converting segment: Tech professionals aged 28-35 in urban areas',
    impact: { type: 'positive', value: '+12% CTR' }
  },
  {
    id: '3',
    type: 'creative',
    priority: 'medium',
    title: 'Creative Fatigue Detected',
    description: 'Ad creative performance declining. Refresh recommended.',
    impact: { type: 'negative', value: '-8% performance' }
  }
])

// Key Metrics
const keyMetrics = ref([
  {
    id: 'roas',
    title: 'Return on Ad Spend',
    value: 4.2,
    type: 'currency',
    icon: 'fas fa-dollar-sign',
    color: '#10b981',
    trend: { direction: 'up', percentage: 12 },
    prediction: {
      text: 'Expected to reach 4.8x by month end',
      confidence: 87
    }
  },
  {
    id: 'ctr',
    title: 'Click-Through Rate',
    value: 3.4,
    type: 'percentage',
    icon: 'fas fa-mouse-pointer',
    color: '#3b82f6',
    trend: { direction: 'up', percentage: 8 },
    prediction: {
      text: 'Trending upward, +0.3% expected',
      confidence: 92
    }
  },
  {
    id: 'cpa',
    title: 'Cost Per Acquisition',
    value: 24.50,
    type: 'currency',
    icon: 'fas fa-target',
    color: '#f59e0b',
    trend: { direction: 'down', percentage: 15 },
    prediction: {
      text: 'Optimizing to $20 target',
      confidence: 78
    }
  },
  {
    id: 'conversions',
    title: 'Total Conversions',
    value: 1247,
    type: 'number',
    icon: 'fas fa-shopping-cart',
    color: '#8b5cf6',
    trend: { direction: 'up', percentage: 23 },
    prediction: {
      text: '1,500+ conversions this month',
      confidence: 85
    }
  }
])

// Campaign Data
const campaigns = ref([
  {
    id: '1',
    name: 'Summer Sale Campaign',
    type: 'Conversion',
    status: 'active',
    spend: 12500,
    impressions: 245000,
    clicks: 8330,
    ctr: 3.4,
    conversions: 167,
    roas: 4.2,
    aiScore: 87,
    aiRecommendations: [
      { type: 'budget', title: 'Increase budget by 20%' },
      { type: 'audience', title: 'Expand to similar audiences' }
    ]
  },
  {
    id: '2',
    name: 'Brand Awareness Q3',
    type: 'Awareness',
    status: 'active',
    spend: 8900,
    impressions: 890000,
    clicks: 12450,
    ctr: 1.4,
    conversions: 89,
    roas: 2.1,
    aiScore: 72,
    aiRecommendations: []
  },
  {
    id: '3',
    name: 'Retargeting Campaign',
    type: 'Retargeting',
    status: 'paused',
    spend: 3400,
    impressions: 67000,
    clicks: 2010,
    ctr: 3.0,
    conversions: 45,
    roas: 3.8,
    aiScore: 65,
    aiRecommendations: [
      { type: 'creative', title: 'Update ad creative' }
    ]
  }
])

// Optimizations
const optimizations = ref([
  {
    id: '1',
    type: 'Budget Optimization',
    priority: 'high',
    title: 'Reallocate Budget for Maximum ROAS',
    description: 'AI analysis suggests moving budget from low-performing campaigns to high-performers',
    expectedImprovement: 18,
    implementationTime: '5 minutes',
    confidence: 92,
    status: 'ready'
  },
  {
    id: '2',
    type: 'Audience Targeting',
    priority: 'medium',
    title: 'Expand High-Converting Audiences',
    description: 'Lookalike audiences based on top 10% converters show 23% higher performance',
    expectedImprovement: 23,
    implementationTime: '15 minutes',
    confidence: 87,
    status: 'ready'
  },
  {
    id: '3',
    type: 'Bid Strategy',
    priority: 'medium',
    title: 'Switch to Target ROAS Bidding',
    description: 'Automated bidding strategy optimized for your target ROAS of 4.0x',
    expectedImprovement: 12,
    implementationTime: '2 minutes',
    confidence: 78,
    status: 'ready'
  }
])

// Predictions
const predictions = ref([
  {
    id: '1',
    type: 'Revenue Forecast',
    title: 'Next 30 Days Revenue Prediction',
    timeframe: '30 days',
    currentValue: 45000,
    predictedValue: 52000,
    change: 15.6,
    confidence: 89,
    valueType: 'currency',
    factors: [
      { name: 'Seasonal Trends', impact: 8.2 },
      { name: 'Campaign Optimization', impact: 5.1 },
      { name: 'Market Conditions', impact: 2.3 }
    ]
  },
  {
    id: '2',
    type: 'Conversion Rate',
    title: 'Conversion Rate Trend',
    timeframe: '14 days',
    currentValue: 2.1,
    predictedValue: 2.4,
    change: 14.3,
    confidence: 82,
    valueType: 'percentage',
    factors: [
      { name: 'Landing Page Optimization', impact: 6.7 },
      { name: 'Audience Quality', impact: 4.2 },
      { name: 'Creative Performance', impact: 3.4 }
    ]
  }
])

// A/B Testing Data
const activeTests = ref([
  {
    id: '1',
    name: 'Headline Variation Test',
    type: 'Ad Copy',
    duration: 14,
    progress: 67,
    hasWinner: true,
    variants: [
      { id: 'a', name: 'Control', conversionRate: 2.1, performance: 'baseline' },
      { id: 'b', name: 'Variant B', conversionRate: 2.8, performance: 'winning' }
    ]
  },
  {
    id: '2',
    name: 'CTA Button Color Test',
    type: 'Creative',
    duration: 10,
    progress: 45,
    hasWinner: false,
    variants: [
      { id: 'a', name: 'Blue Button', conversionRate: 1.9, performance: 'baseline' },
      { id: 'b', name: 'Orange Button', conversionRate: 2.0, performance: 'slight-lead' }
    ]
  }
])

const testRecommendations = ref([
  {
    id: '1',
    type: 'Landing Page',
    priority: 'high',
    title: 'Test Simplified Checkout Process',
    description: 'Reduce checkout steps from 4 to 2 for improved conversion rates',
    expectedLift: 25,
    duration: 21,
    sampleSize: 5000
  },
  {
    id: '2',
    type: 'Ad Creative',
    priority: 'medium',
    title: 'Video vs Static Image Performance',
    description: 'Compare video ads against static images for engagement and conversions',
    expectedLift: 18,
    duration: 14,
    sampleSize: 8000
  }
])

const testingStats = ref({
  winRate: 73,
  averageLift: 16,
  averageDuration: '18 days'
})

const bestPractices = ref([
  { id: '1', text: 'Test one element at a time for clear results' },
  { id: '2', text: 'Run tests for at least 2 weeks to account for weekly patterns' },
  { id: '3', text: 'Ensure statistical significance before declaring winners' },
  { id: '4', text: 'Document learnings for future campaign optimization' }
])

// Learning System Data
const learningSystem = ref({
  score: 87,
  categories: [
    {
      name: 'Audience Insights',
      score: 92,
      insights: 23,
      lastUpdate: '2 hours ago'
    },
    {
      name: 'Creative Performance',
      score: 85,
      insights: 18,
      lastUpdate: '4 hours ago'
    },
    {
      name: 'Budget Optimization',
      score: 89,
      insights: 15,
      lastUpdate: '1 hour ago'
    },
    {
      name: 'Market Trends',
      score: 78,
      insights: 12,
      lastUpdate: '6 hours ago'
    }
  ]
})

const recentLearnings = ref([
  {
    id: '1',
    type: 'audience',
    title: 'Mobile Users Convert 23% Better on Weekends',
    description: 'Analysis of 30-day data shows mobile traffic has higher weekend conversion rates',
    confidence: 94,
    impact: 'High',
    timeAgo: '2 hours ago'
  },
  {
    id: '2',
    type: 'creative',
    title: 'Video Ads Outperform Static by 31%',
    description: 'Video content generates significantly higher engagement and conversion rates',
    confidence: 87,
    impact: 'Medium',
    timeAgo: '5 hours ago'
  },
  {
    id: '3',
    type: 'timing',
    title: 'Tuesday 2-4 PM Shows Peak Performance',
    description: 'Optimal posting time identified for maximum reach and engagement',
    confidence: 82,
    impact: 'Medium',
    timeAgo: '1 day ago'
  }
])

const industryTrends = ref([
  {
    id: '1',
    title: 'AI-Powered Personalization',
    description: 'Dynamic content personalization based on user behavior and preferences',
    impact: 'high',
    adoptionRate: 67,
    performanceImpact: 28
  },
  {
    id: '2',
    title: 'Voice Search Optimization',
    description: 'Optimizing campaigns for voice search queries and conversational keywords',
    impact: 'medium',
    adoptionRate: 34,
    performanceImpact: 15
  },
  {
    id: '3',
    title: 'Privacy-First Targeting',
    description: 'First-party data strategies and cookieless targeting solutions',
    impact: 'high',
    adoptionRate: 45,
    performanceImpact: 22
  }
])

// Methods
const updateTimeRange = () => {
  refreshData()
}

const refreshData = async () => {
  isRefreshing.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    notifications.addNotification({
      type: 'success',
      title: 'Data Refreshed',
      message: 'Dashboard data has been updated with the latest information.'
    })
  } catch (error) {
    notifications.addNotification({
      type: 'error',
      title: 'Refresh Failed',
      message: 'Failed to refresh dashboard data. Please try again.'
    })
  } finally {
    isRefreshing.value = false
  }
}

const formatMetricValue = (value: number, type: string) => {
  switch (type) {
    case 'currency':
      return `$${value.toLocaleString()}`
    case 'percentage':
      return `${value}%`
    case 'number':
      return value.toLocaleString()
    default:
      return value.toString()
  }
}

const getTrendIcon = (direction: string) => {
  return direction === 'up' ? 'fas fa-arrow-up' : 'fas fa-arrow-down'
}

const getCTRClass = (ctr: number) => {
  if (ctr >= 3) return 'high-performance'
  if (ctr >= 2) return 'medium-performance'
  return 'low-performance'
}

const getROASClass = (roas: number) => {
  if (roas >= 4) return 'high-performance'
  if (roas >= 2.5) return 'medium-performance'
  return 'low-performance'
}

const getScoreClass = (score: number) => {
  if (score >= 80) return 'excellent'
  if (score >= 60) return 'good'
  return 'needs-improvement'
}

const getInsightIcon = (type: string) => {
  const icons = {
    optimization: 'fas fa-magic',
    audience: 'fas fa-users',
    creative: 'fas fa-palette',
    budget: 'fas fa-dollar-sign',
    timing: 'fas fa-clock'
  }
  return icons[type] || 'fas fa-lightbulb'
}

const getOptimizationIcon = (type: string) => {
  const icons = {
    'Budget Optimization': 'fas fa-dollar-sign',
    'Audience Targeting': 'fas fa-users',
    'Bid Strategy': 'fas fa-chart-line',
    'Creative Optimization': 'fas fa-palette'
  }
  return icons[type] || 'fas fa-cog'
}

const getPredictionIcon = (type: string) => {
  const icons = {
    'Revenue Forecast': 'fas fa-chart-line',
    'Conversion Rate': 'fas fa-percentage',
    'Traffic Prediction': 'fas fa-mouse-pointer'
  }
  return icons[type] || 'fas fa-crystal-ball'
}

const getTestTypeIcon = (type: string) => {
  const icons = {
    'Landing Page': 'fas fa-file-alt',
    'Ad Creative': 'fas fa-palette',
    'Ad Copy': 'fas fa-edit',
    'Audience': 'fas fa-users'
  }
  return icons[type] || 'fas fa-flask'
}

const getLearningIcon = (type: string) => {
  const icons = {
    audience: 'fas fa-users',
    creative: 'fas fa-palette',
    timing: 'fas fa-clock',
    budget: 'fas fa-dollar-sign'
  }
  return icons[type] || 'fas fa-brain'
}

// Action Methods
const applyRecommendation = (insight: any) => {
  notifications.addNotification({
    type: 'success',
    title: 'Recommendation Applied',
    message: `${insight.title} has been implemented successfully.`
  })
  
  // Remove insight from list
  const index = aiInsights.value.findIndex(i => i.id === insight.id)
  if (index > -1) {
    aiInsights.value.splice(index, 1)
  }
}

const dismissInsight = (insight: any) => {
  const index = aiInsights.value.findIndex(i => i.id === insight.id)
  if (index > -1) {
    aiInsights.value.splice(index, 1)
  }
}

const optimizeCampaign = (campaign: any) => {
  notifications.addNotification({
    type: 'info',
    title: 'Optimization Started',
    message: `AI optimization initiated for ${campaign.name}.`
  })
}

const viewCampaignDetails = (campaign: any) => {
  router.push(`/campaigns/${campaign.id}`)
}

const implementOptimization = (optimization: any) => {
  optimization.status = 'implementing'
  
  setTimeout(() => {
    optimization.status = 'completed'
    notifications.addNotification({
      type: 'success',
      title: 'Optimization Complete',
      message: `${optimization.title} has been successfully implemented.`
    })
  }, 3000)
}

const scheduleOptimization = (optimization: any) => {
  notifications.addNotification({
    type: 'info',
    title: 'Optimization Scheduled',
    message: `${optimization.title} has been scheduled for implementation.`
  })
}

const createNewTest = () => {
  router.push('/ai/ab-testing/create')
}

const viewTestDetails = (test: any) => {
  router.push(`/ai/ab-testing/${test.id}`)
}

const declareWinner = (test: any) => {
  notifications.addNotification({
    type: 'success',
    title: 'Winner Declared',
    message: `Winner declared for ${test.name}. Implementing winning variant.`
  })
}

const createTestFromRecommendation = (recommendation: any) => {
  notifications.addNotification({
    type: 'info',
    title: 'Test Created',
    message: `A/B test created based on recommendation: ${recommendation.title}`
  })
}

const customizeTest = (recommendation: any) => {
  router.push(`/ai/ab-testing/create?template=${recommendation.id}`)
}

const applyLearning = (learning: any) => {
  notifications.addNotification({
    type: 'success',
    title: 'Learning Applied',
    message: `${learning.title} has been applied to your campaigns.`
  })
}

const viewLearningDetails = (learning: any) => {
  // Open learning details modal or page
}

const exploreTrend = (trend: any) => {
  // Open trend exploration view
}

const implementTrend = (trend: any) => {
  notifications.addNotification({
    type: 'info',
    title: 'Trend Implementation',
    message: `Implementing ${trend.title} across your campaigns.`
  })
}

// Initialize
onMounted(() => {
  // Initialize charts and load data
  nextTick(() => {
    // Chart initialization would go here
  })
})
</script>

<style scoped>
.ai-performance-dashboard {
  padding: 2rem;
  background: #f8fafc;
  min-height: 100vh;
}

/* Header */
.dashboard-header {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-section h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.title-section p {
  color: #6b7280;
  font-size: 1.125rem;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.time-range-selector .form-control {
  min-width: 150px;
}

/* AI Insights Banner */
.ai-insights-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
}

.insights-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.ai-icon {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.insights-header h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}

.insights-count {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.insights-carousel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1rem;
}

.insight-card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.insight-card.high {
  border-color: #fbbf24;
  background: rgba(251, 191, 36, 0.1);
}

.insight-card .insight-icon {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.insight-content h4 {
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.insight-content p {
  opacity: 0.9;
  margin-bottom: 1rem;
}

.insight-actions {
  display: flex;
  gap: 0.5rem;
}

.insight-impact {
  text-align: center;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.impact-label {
  display: block;
  font-size: 0.75rem;
  opacity: 0.8;
  margin-bottom: 0.25rem;
}

.impact-value {
  font-weight: 700;
  font-size: 1.125rem;
}

.impact-value.positive {
  color: #10b981;
}

.impact-value.negative {
  color: #ef4444;
}

/* Metrics Overview */
.metrics-overview {
  margin-bottom: 2rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.metric-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.metric-header {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
}

.metric-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 1rem;
  font-size: 1.25rem;
}

.metric-info h3 {
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.metric-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1f2937;
}

.metric-trend {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.trend-indicator {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-weight: 600;
}

.trend-indicator.up {
  color: #10b981;
}

.trend-indicator.down {
  color: #ef4444;
}

.trend-label {
  color: #6b7280;
  font-size: 0.875rem;
}

.metric-chart {
  margin-bottom: 1rem;
  height: 60px;
}

.metric-ai-prediction {
  background: #f3f4f6;
  border-radius: 8px;
  padding: 1rem;
}

.prediction-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.25rem;
}

.prediction-value {
  font-size: 0.875rem;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.prediction-confidence {
  font-size: 0.75rem;
  color: #10b981;
  font-weight: 600;
}

/* Performance Matrix */
.performance-matrix {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.section-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
}

.matrix-controls .view-toggle {
  display: flex;
  background: #f3f4f6;
  border-radius: 8px;
  padding: 0.25rem;
}

.toggle-btn {
  padding: 0.5rem 1rem;
  border: none;
  background: transparent;
  border-radius: 6px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-btn.active {
  background: white;
  color: #3b82f6;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* Performance Table */
.performance-table {
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 2fr;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.header-cell {
  padding: 1rem;
  font-weight: 600;
  color: #374151;
  font-size: 0.875rem;
}

.table-body {
  display: flex;
  flex-direction: column;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 1fr 2fr;
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.2s;
}

.table-row:hover {
  background: #f9fafb;
}

.table-row.highlighted {
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
}

.cell {
  padding: 1rem;
  display: flex;
  align-items: center;
  font-size: 0.875rem;
  color: #374151;
}

.campaign-cell .campaign-info h4 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.campaign-type {
  color: #6b7280;
  font-size: 0.75rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.status-badge.active {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.paused {
  background: #fef3c7;
  color: #92400e;
}

.high-performance {
  color: #10b981;
  font-weight: 600;
}

.medium-performance {
  color: #f59e0b;
  font-weight: 600;
}

.low-performance {
  color: #ef4444;
  font-weight: 600;
}

.ai-score-cell .ai-score {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.75rem;
}

.ai-score.excellent {
  background: #d1fae5;
  color: #065f46;
}

.ai-score.good {
  background: #fef3c7;
  color: #92400e;
}

.ai-score.needs-improvement {
  background: #fecaca;
  color: #991b1b;
}

.actions-cell {
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.recommendations-indicator {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: #f59e0b;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Optimization Grid */
.optimization-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.optimization-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  transition: all 0.2s;
}

.optimization-card:hover {
  border-color: #3b82f6;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.optimization-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.optimization-type {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-weight: 500;
}

.optimization-priority {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.optimization-priority.high {
  background: #fecaca;
  color: #991b1b;
}

.optimization-priority.medium {
  background: #fed7aa;
  color: #9a3412;
}

.optimization-priority.low {
  background: #d1fae5;
  color: #065f46;
}

.optimization-content h4 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.optimization-content p {
  color: #6b7280;
  margin-bottom: 1rem;
}

.optimization-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.optimization-metrics .metric {
  text-align: center;
}

.metric-label {
  display: block;
  font-size: 0.75rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.metric-value {
  font-weight: 600;
  color: #1f2937;
}

.metric-value.positive {
  color: #10b981;
}

.optimization-actions {
  display: flex;
  gap: 0.5rem;
}

/* Predictions Grid */
.predictions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.prediction-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
}

.prediction-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.prediction-type {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-weight: 500;
}

.prediction-timeframe {
  background: #f3f4f6;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  color: #6b7280;
}

.prediction-content h4 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.prediction-chart {
  margin-bottom: 1rem;
  height: 150px;
}

.prediction-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.detail-value {
  font-weight: 600;
  color: #1f2937;
}

.detail-value.predicted {
  color: #3b82f6;
}

.detail-value.positive {
  color: #10b981;
}

.detail-value.negative {
  color: #ef4444;
}

.prediction-factors h5 {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.factors-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.factor-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: #f9fafb;
  border-radius: 6px;
}

.factor-name {
  font-size: 0.875rem;
  color: #374151;
}

.factor-impact {
  font-weight: 600;
  font-size: 0.875rem;
}

.factor-impact.positive {
  color: #10b981;
}

.factor-impact.negative {
  color: #ef4444;
}

/* A/B Testing Section */
.ab-testing-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.ab-testing-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.ab-testing-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.ab-testing-card .card-header {
  background: #f9fafb;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ab-testing-card .card-header h3 {
  font-weight: 600;
  color: #1f2937;
}

.test-count,
.recommendations-count {
  background: #3b82f6;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.tests-list,
.recommendations-list {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.test-item,
.recommendation-item {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
}

.test-info h4,
.recommendation-content h4 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.test-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.test-type {
  background: #e0e7ff;
  color: #3730a3;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 500;
}

.test-duration {
  color: #6b7280;
  font-size: 0.875rem;
}

.test-progress {
  margin-bottom: 1rem;
}

.progress-bar {
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 0.25rem;
}

.progress-fill {
  height: 100%;
  background: #3b82f6;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.75rem;
  color: #6b7280;
}

.test-results {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.variant {
  flex: 1;
  text-align: center;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 6px;
}

.variant-name {
  font-size: 0.75rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.variant-performance {
  font-weight: 600;
  font-size: 1.125rem;
}

.variant-performance.winning {
  color: #10b981;
}

.variant-performance.baseline {
  color: #6b7280;
}

.variant-performance.slight-lead {
  color: #f59e0b;
}

.test-actions {
  display: flex;
  gap: 0.5rem;
}

.recommendation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.recommendation-type {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-weight: 500;
}

.recommendation-priority {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.recommendation-priority.high {
  background: #fecaca;
  color: #991b1b;
}

.recommendation-priority.medium {
  background: #fed7aa;
  color: #9a3412;
}

.recommendation-content p {
  color: #6b7280;
  margin-bottom: 1rem;
}

.recommendation-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.recommendation-actions {
  display: flex;
  gap: 0.5rem;
}

.insights-content {
  padding: 1.5rem;
}

.insight-metric {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.insight-metric .metric-icon {
  width: 48px;
  height: 48px;
  background: #3b82f6;
  color: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.insight-metric .metric-content {
  flex: 1;
}

.insight-metric .metric-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.insight-metric .metric-label {
  color: #6b7280;
  font-size: 0.875rem;
}

.best-practices {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.best-practices h4 {
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.best-practices ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.best-practices li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
  color: #6b7280;
}

.best-practices li i {
  color: #f59e0b;
}

/* Learning System */
.learning-system {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.learning-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #10b981;
  font-weight: 500;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  animation: pulse 2s infinite;
}

.learning-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.learning-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.learning-card .card-header {
  background: #f9fafb;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.learning-score {
  font-size: 1.5rem;
  font-weight: 700;
  color: #10b981;
}

.learnings-count {
  background: #10b981;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.trends-update {
  color: #6b7280;
  font-size: 0.875rem;
}

.learning-content {
  padding: 1.5rem;
}

.learning-categories {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.category-item {
  padding: 1rem;
  background: #f9fafb;
  border-radius: 8px;
}

.category-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.category-name {
  font-weight: 600;
  color: #374151;
}

.category-score {
  font-weight: 600;
  color: #10b981;
}

.category-progress {
  margin-bottom: 0.5rem;
}

.category-insights {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #6b7280;
}

.learnings-list {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.learning-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.learning-icon {
  width: 40px;
  height: 40px;
  background: #3b82f6;
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.learning-content {
  flex: 1;
}

.learning-content h4 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.learning-content p {
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.learning-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.75rem;
}

.learning-confidence {
  color: #10b981;
  font-weight: 600;
}

.learning-impact {
  color: #f59e0b;
  font-weight: 600;
}

.learning-time {
  color: #6b7280;
}

.learning-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-shrink: 0;
}

.trends-content {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.trend-item {
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.trend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.trend-title {
  font-weight: 600;
  color: #1f2937;
}

.trend-impact {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.trend-impact.high {
  background: #fecaca;
  color: #991b1b;
}

.trend-impact.medium {
  background: #fed7aa;
  color: #9a3412;
}

.trend-description {
  color: #6b7280;
  margin-bottom: 1rem;
}

.trend-metrics {
  display: flex;
  gap: 2rem;
  margin-bottom: 1rem;
}

.trend-metric {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.trend-metric .metric-label {
  font-size: 0.75rem;
  color: #6b7280;
}

.trend-metric .metric-value {
  font-weight: 600;
  color: #1f2937;
}

.trend-actions {
  display: flex;
  gap: 0.5rem;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #4b5563;
}

.btn-success {
  background: #10b981;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #059669;
}

.btn-outline {
  background: transparent;
  color: #3b82f6;
  border: 1px solid #3b82f6;
}

.btn-outline:hover {
  background: #3b82f6;
  color: white;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
}

/* Form Controls */
.form-control {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Responsive */
@media (max-width: 768px) {
  .ai-performance-dashboard {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .header-actions {
    justify-content: space-between;
  }
  
  .insights-carousel {
    grid-template-columns: 1fr;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .cell {
    padding: 0.5rem;
  }
  
  .optimization-grid,
  .predictions-grid,
  .ab-testing-grid,
  .learning-grid {
    grid-template-columns: 1fr;
  }
  
  .matrix-controls .view-toggle {
    flex-direction: column;
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>


