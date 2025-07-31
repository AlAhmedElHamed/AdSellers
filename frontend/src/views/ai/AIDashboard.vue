<template>
  <div class="ai-dashboard">
    <!-- Header Section -->
    <div class="dashboard-header">
      <div class="header-content">
        <h1 class="page-title">AI Intelligence Dashboard</h1>
        <p class="page-description">
          Manage your AI-powered website analyses and campaign recommendations
        </p>
      </div>
      <div class="header-actions">
        <router-link to="/ai/analysis" class="new-analysis-btn">
          <i class="icon-plus"></i>
          New Analysis
        </router-link>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">
          <i class="icon-chart"></i>
        </div>
        <div class="stat-content">
          <h3>{{ stats.totalAnalyses }}</h3>
          <p>Total Analyses</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="icon-lightbulb"></i>
        </div>
        <div class="stat-content">
          <h3>{{ stats.totalRecommendations }}</h3>
          <p>Recommendations Generated</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="icon-target"></i>
        </div>
        <div class="stat-content">
          <h3>{{ stats.appliedRecommendations }}</h3>
          <p>Applied to Campaigns</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="icon-clock"></i>
        </div>
        <div class="stat-content">
          <h3>{{ stats.avgAnalysisTime }}s</h3>
          <p>Avg Analysis Time</p>
        </div>
      </div>
    </div>

    <!-- Recent Analyses -->
    <div class="recent-analyses">
      <div class="section-header">
        <h2>Recent Analyses</h2>
        <router-link to="/ai/history" class="view-all-link">
          View All
        </router-link>
      </div>

      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Loading recent analyses...</p>
      </div>

      <div v-else-if="recentAnalyses.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="icon-search"></i>
        </div>
        <h3>No analyses yet</h3>
        <p>Start by analyzing your first website to get AI-powered insights and recommendations.</p>
        <router-link to="/ai/analysis" class="start-analysis-btn">
          Start Your First Analysis
        </router-link>
      </div>

      <div v-else class="analyses-list">
        <div 
          v-for="analysis in recentAnalyses" 
          :key="analysis.id" 
          class="analysis-card"
          @click="viewAnalysis(analysis.id)"
        >
          <div class="analysis-header">
            <div class="analysis-info">
              <h3 class="analysis-url">{{ analysis.url }}</h3>
              <p class="analysis-date">{{ formatDate(analysis.createdAt) }}</p>
            </div>
            <div class="analysis-status">
              <span 
                class="status-badge" 
                :class="{
                  'status-completed': analysis.status === 'completed',
                  'status-failed': analysis.status === 'failed',
                  'status-partial': analysis.status === 'partial'
                }"
              >
                {{ analysis.status }}
              </span>
            </div>
          </div>
          
          <div class="analysis-content">
            <div class="analysis-details">
              <div class="detail-item" v-if="analysis.businessClassification">
                <span class="label">Business Type:</span>
                <span class="value">{{ analysis.businessClassification.businessType }}</span>
              </div>
              <div class="detail-item" v-if="analysis.businessClassification">
                <span class="label">Industry:</span>
                <span class="value">{{ analysis.businessClassification.industry }}</span>
              </div>
            </div>
            
            <div class="analysis-actions">
              <button 
                @click.stop="generateRecommendations(analysis.id)" 
                class="action-btn"
                :disabled="isGenerating === analysis.id"
              >
                <span v-if="isGenerating === analysis.id">Generating...</span>
                <span v-else>Generate Recommendations</span>
              </button>
              <button @click.stop="viewAnalysis(analysis.id)" class="action-btn secondary">
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- AI Features -->
    <div class="ai-features">
      <div class="section-header">
        <h2>AI Features</h2>
        <p class="section-description">Explore our comprehensive AI-powered tools for campaign optimization</p>
      </div>
      
      <div class="features-grid">
        <!-- Website Analysis -->
        <router-link to="/ai/analysis" class="feature-card">
          <div class="feature-icon">
            <i class="icon-search"></i>
          </div>
          <div class="feature-content">
            <h3>Website Analysis</h3>
            <p>Analyze websites to extract business insights and generate campaign recommendations</p>
            <div class="feature-badge alpha">CORE</div>
          </div>
        </router-link>
        
        <!-- Ad Copy Generator -->
        <router-link to="/ai/ad-copy-generator" class="feature-card">
          <div class="feature-icon">
            <i class="icon-edit"></i>
          </div>
          <div class="feature-content">
            <h3>Ad Copy Generator</h3>
            <p>Generate compelling ad copy variations optimized for different platforms and audiences</p>
            <div class="feature-badge beta">BETA</div>
          </div>
        </router-link>
        
        <!-- Creative Asset Suggestions -->
        <router-link to="/ai/creative-asset-suggestions" class="feature-card">
          <div class="feature-icon">
            <i class="icon-picture"></i>
          </div>
          <div class="feature-content">
            <h3>Creative Assets</h3>
            <p>Get AI-powered recommendations for images, videos, and visual design elements</p>
            <div class="feature-badge beta">BETA</div>
          </div>
        </router-link>
        
        <!-- Performance Analytics -->
        <router-link to="/ai/performance-analytics" class="feature-card">
          <div class="feature-icon">
            <i class="icon-chart"></i>
          </div>
          <div class="feature-content">
            <h3>Performance Analytics</h3>
            <p>AI-powered campaign performance analysis with predictive models and optimization recommendations</p>
            <div class="feature-badge beta2">BETA 2.0</div>
          </div>
        </router-link>
        
        <!-- Continuous Learning System -->
        <router-link to="/ai/continuous-learning" class="feature-card">
          <div class="feature-icon">
            <i class="icon-brain"></i>
          </div>
          <div class="feature-content">
            <h3>Continuous Learning</h3>
            <p>Monitor AI model performance, collect feedback, and enable adaptive learning for improved recommendations</p>
            <div class="feature-badge experimental">EXPERIMENTAL</div>
          </div>
        </router-link>
      </div>
    </div>

    <!-- AI Service Status -->
    <div class="service-status">
      <div class="section-header">
        <h2>AI Service Status</h2>
        <button @click="checkServiceHealth" class="refresh-btn" :disabled="isCheckingHealth">
          <i class="icon-refresh" :class="{ spinning: isCheckingHealth }"></i>
          Refresh
        </button>
      </div>
      
      <div class="status-grid">
        <div class="service-card">
          <div class="service-header">
            <h3>OpenAI Service</h3>
            <div class="service-indicator" :class="{ active: serviceHealth.openai }">
              <span class="indicator-dot"></span>
              {{ serviceHealth.openai ? 'Online' : 'Offline' }}
            </div>
          </div>
        </div>
        
        <div class="service-card">
          <div class="service-header">
            <h3>Claude Service</h3>
            <div class="service-indicator" :class="{ active: serviceHealth.claude }">
              <span class="indicator-dot"></span>
              {{ serviceHealth.claude ? 'Online' : 'Offline' }}
            </div>
          </div>
        </div>
        
        <div class="service-card">
          <div class="service-header">
            <h3>Website Analyzer</h3>
            <div class="service-indicator" :class="{ active: serviceHealth.websiteAnalyzer }">
              <span class="indicator-dot"></span>
              {{ serviceHealth.websiteAnalyzer ? 'Online' : 'Offline' }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { aiService } from '@/services/aiService'
import type { AIAnalysisResult } from '@/services/aiService'

const router = useRouter()

// Reactive data
const isLoading = ref(true)
const isCheckingHealth = ref(false)
const isGenerating = ref<string | null>(null)
const recentAnalyses = ref<AIAnalysisResult[]>([])
const stats = ref({
  totalAnalyses: 0,
  totalRecommendations: 0,
  appliedRecommendations: 0,
  avgAnalysisTime: 0
})
const serviceHealth = ref({
  openai: false,
  claude: false,
  websiteAnalyzer: false
})

// Methods
const loadRecentAnalyses = async () => {
  try {
    isLoading.value = true
    const response = await aiService.getAnalysisHistory(5, 0)
    recentAnalyses.value = response.analyses
    
    // Calculate stats
    stats.value.totalAnalyses = response.total
    // TODO: Load other stats from API
  } catch (error) {
    console.error('Failed to load recent analyses:', error)
  } finally {
    isLoading.value = false
  }
}

const checkServiceHealth = async () => {
  try {
    isCheckingHealth.value = true
    const health = await aiService.checkHealth()
    serviceHealth.value = health.services
  } catch (error) {
    console.error('Failed to check service health:', error)
    // Set all services to offline on error
    serviceHealth.value = {
      openai: false,
      claude: false,
      websiteAnalyzer: false
    }
  } finally {
    isCheckingHealth.value = false
  }
}

const generateRecommendations = async (analysisId: string) => {
  try {
    isGenerating.value = analysisId
    await aiService.generateRecommendations(analysisId)
    // Optionally navigate to the analysis view to see recommendations
    router.push(`/ai/analysis/${analysisId}`)
  } catch (error) {
    console.error('Failed to generate recommendations:', error)
  } finally {
    isGenerating.value = null
  }
}

const viewAnalysis = (analysisId: string) => {
  router.push(`/ai/analysis/${analysisId}`)
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Lifecycle
onMounted(async () => {
  await Promise.all([
    loadRecentAnalyses(),
    checkServiceHealth()
  ])
})
</script>

<style scoped>
.ai-dashboard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 3rem;
}

.header-content {
  flex: 1;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 0.5rem;
}

.page-description {
  font-size: 1.1rem;
  color: #718096;
  max-width: 600px;
}

.header-actions {
  margin-left: 2rem;
}

.new-analysis-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #3182ce;
  color: white;
  text-decoration: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  transition: background-color 0.2s;
}

.new-analysis-btn:hover {
  background: #2c5aa0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  background: #edf2f7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: #3182ce;
}

.stat-content h3 {
  font-size: 2rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0;
}

.stat-content p {
  color: #718096;
  margin: 0;
  font-size: 0.875rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a202c;
  margin: 0;
}

.view-all-link {
  color: #3182ce;
  text-decoration: none;
  font-weight: 500;
}

.view-all-link:hover {
  text-decoration: underline;
}

.loading-state, .empty-state {
  text-align: center;
  padding: 3rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e2e8f0;
  border-top: 3px solid #3182ce;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-icon {
  font-size: 3rem;
  color: #cbd5e0;
  margin-bottom: 1rem;
}

.start-analysis-btn {
  display: inline-block;
  background: #3182ce;
  color: white;
  text-decoration: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  margin-top: 1rem;
  transition: background-color 0.2s;
}

.start-analysis-btn:hover {
  background: #2c5aa0;
}

.analyses-list {
  display: grid;
  gap: 1rem;
}

.analysis-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.analysis-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.analysis-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.analysis-url {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a202c;
  margin: 0;
  word-break: break-all;
}

.analysis-date {
  color: #718096;
  font-size: 0.875rem;
  margin: 0.25rem 0 0 0;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-completed {
  background: #c6f6d5;
  color: #22543d;
}

.status-failed {
  background: #fed7d7;
  color: #c53030;
}

.status-partial {
  background: #feebc8;
  color: #c05621;
}

.analysis-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.analysis-details {
  flex: 1;
}

.detail-item {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.detail-item .label {
  font-weight: 500;
  color: #4a5568;
}

.detail-item .value {
  color: #1a202c;
}

.analysis-actions {
  display: flex;
  gap: 0.5rem;
  margin-left: 1rem;
}

.action-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.action-btn:not(.secondary) {
  background: #3182ce;
  color: white;
}

.action-btn:not(.secondary):hover {
  background: #2c5aa0;
}

.action-btn.secondary {
  background: #edf2f7;
  color: #4a5568;
}

.action-btn.secondary:hover {
  background: #e2e8f0;
}

.action-btn:disabled {
  background: #a0aec0;
  cursor: not-allowed;
}

.ai-features {
  margin-top: 3rem;
}

.section-description {
  color: #718096;
  font-size: 1rem;
  margin-top: 0.5rem;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.feature-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s, box-shadow 0.2s;
  display: block;
  position: relative;
  overflow: hidden;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  text-decoration: none;
  color: inherit;
}

.feature-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.feature-icon i {
  font-size: 1.5rem;
  color: white;
}

.feature-content h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a202c;
  margin-bottom: 0.5rem;
}

.feature-content p {
  color: #718096;
  font-size: 0.875rem;
  line-height: 1.5;
  margin-bottom: 1rem;
}

.feature-badge {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.feature-badge.alpha {
  background: #e6fffa;
  color: #234e52;
}

.feature-badge.beta {
  background: #fef5e7;
  color: #744210;
}

.feature-badge.beta2 {
  background: #e0e7ff;
  color: #3730a3;
}

.feature-badge.experimental {
  background: #fdf2f8;
  color: #9d174d;
}

.service-status {
  margin-top: 3rem;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #edf2f7;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.refresh-btn:hover {
  background: #e2e8f0;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinning {
  animation: spin 1s linear infinite;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.service-card {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.service-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.service-header h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #1a202c;
  margin: 0;
}

.service-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #e53e3e;
}

.service-indicator.active {
  color: #38a169;
}

.indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #e53e3e;
}

.service-indicator.active .indicator-dot {
  background: #38a169;
}

@media (max-width: 768px) {
  .ai-dashboard {
    padding: 1rem;
  }
  
  .dashboard-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .header-actions {
    margin-left: 0;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .analysis-content {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  
  .analysis-actions {
    margin-left: 0;
  }
  
  .status-grid {
    grid-template-columns: 1fr;
  }
}
</style>


