<template>
  <div class="performance-analytics">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1">Performance Analytics</h2>
        <p class="text-muted mb-0">AI-powered campaign performance analysis and optimization</p>
      </div>
      <CButton 
        color="primary" 
        @click="showUploadModal = true"
        :disabled="isLoading"
      >
        <CIcon icon="cilCloudUpload" class="me-2" />
        Upload Campaign Data
      </CButton>
    </div>

    <!-- Campaign Data Upload Modal -->
    <CModal 
      :visible="showUploadModal" 
      @close="showUploadModal = false"
      size="lg"
    >
      <CModalHeader>
        <CModalTitle>Upload Campaign Performance Data</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <div class="mb-3">
          <CFormLabel>Campaign Data (JSON format)</CFormLabel>
          <CFormTextarea
            v-model="campaignDataInput"
            rows="10"
            placeholder="Paste your campaign performance data in JSON format..."
          />
          <CFormText class="text-muted">
            Upload campaign data including metrics like impressions, clicks, conversions, spend, etc.
          </CFormText>
        </div>
        
        <div class="mb-3">
          <CFormLabel>Budget Scenarios (comma-separated)</CFormLabel>
          <CFormInput
            v-model="budgetScenariosInput"
            placeholder="1000, 2000, 5000, 10000"
          />
          <CFormText class="text-muted">
            Enter different budget amounts for ROI prediction scenarios
          </CFormText>
        </div>

        <div class="alert alert-info">
          <strong>Sample Data Format:</strong>
          <pre class="mt-2 mb-0">[
  {
    "campaignId": "camp_123",
    "campaignName": "Summer Sale Campaign",
    "platform": "facebook",
    "metrics": {
      "impressions": 100000,
      "clicks": 2500,
      "conversions": 125,
      "spend": 1500,
      "ctr": 2.5,
      "cpc": 0.6,
      "cpm": 15,
      "roas": 4.2,
      "conversionRate": 5.0
    },
    "timeRange": {
      "startDate": "2024-01-01",
      "endDate": "2024-01-31"
    }
  }
]</pre>
        </div>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" @click="showUploadModal = false">
          Cancel
        </CButton>
        <CButton 
          color="primary" 
          @click="processCampaignData"
          :disabled="!campaignDataInput.trim() || isLoading"
        >
          <CSpinner v-if="isLoading" size="sm" class="me-2" />
          Analyze Performance
        </CButton>
      </CModalFooter>
    </CModal>

    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-5">
      <CSpinner size="lg" class="mb-3" />
      <h5>Analyzing Performance Data...</h5>
      <p class="text-muted">AI is processing your campaign data and generating insights</p>
    </div>

    <!-- Results -->
    <div v-else-if="analysisResults" class="results-container">
      <!-- Performance Analysis Overview -->
      <CCard class="mb-4">
        <CCardHeader>
          <h5 class="mb-0">
            <CIcon icon="cilChart" class="me-2" />
            Performance Analysis Overview
          </h5>
        </CCardHeader>
        <CCardBody>
          <CRow>
            <CCol md="3">
              <div class="text-center">
                <div class="performance-score mb-2" :class="getScoreClass(analysisResults.overallScore)">
                  {{ analysisResults.overallScore }}
                </div>
                <h6>Overall Score</h6>
                <CBadge :color="getGradeColor(analysisResults.performanceGrade)" class="fs-6">
                  Grade {{ analysisResults.performanceGrade }}
                </CBadge>
              </div>
            </CCol>
            <CCol md="9">
              <div class="mb-3">
                <h6>Key Insights</h6>
                <ul class="list-unstyled">
                  <li v-for="insight in analysisResults.keyInsights" :key="insight" class="mb-1">
                    <CIcon icon="cilLightbulb" class="text-warning me-2" />
                    {{ insight }}
                  </li>
                </ul>
              </div>
              
              <CRow>
                <CCol md="6">
                  <h6 class="text-success">Strengths</h6>
                  <ul class="list-unstyled">
                    <li v-for="strength in analysisResults.strengths" :key="strength" class="mb-1">
                      <CIcon icon="cilCheckCircle" class="text-success me-2" />
                      {{ strength }}
                    </li>
                  </ul>
                </CCol>
                <CCol md="6">
                  <h6 class="text-danger">Areas for Improvement</h6>
                  <ul class="list-unstyled">
                    <li v-for="weakness in analysisResults.weaknesses" :key="weakness" class="mb-1">
                      <CIcon icon="cilWarning" class="text-danger me-2" />
                      {{ weakness }}
                    </li>
                  </ul>
                </CCol>
              </CRow>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      <!-- Trend Analysis -->
      <CCard class="mb-4" v-if="analysisResults.trendAnalysis">
        <CCardHeader>
          <h5 class="mb-0">
            <CIcon icon="cilTrendUp" class="me-2" />
            Trend Analysis
          </h5>
        </CCardHeader>
        <CCardBody>
          <div class="d-flex align-items-center mb-3">
            <CBadge :color="getTrendColor(analysisResults.trendAnalysis.direction)" class="me-3">
              {{ analysisResults.trendAnalysis.direction.toUpperCase() }}
            </CBadge>
            <span>Confidence: {{ Math.round(analysisResults.trendAnalysis.confidence * 100) }}%</span>
          </div>
          
          <div v-if="analysisResults.trendAnalysis.keyMetrics?.length">
            <h6>Key Metric Trends</h6>
            <CRow>
              <CCol md="4" v-for="metric in analysisResults.trendAnalysis.keyMetrics" :key="metric.metric">
                <div class="metric-trend-card p-3 border rounded mb-3">
                  <div class="d-flex justify-content-between align-items-center">
                    <span class="fw-semibold">{{ metric.metric }}</span>
                    <CIcon 
                      :icon="metric.trend === 'up' ? 'cilArrowTop' : metric.trend === 'down' ? 'cilArrowBottom' : 'cilMinus'"
                      :class="metric.trend === 'up' ? 'text-success' : metric.trend === 'down' ? 'text-danger' : 'text-muted'"
                    />
                  </div>
                  <div class="mt-2">
                    <span :class="metric.trend === 'up' ? 'text-success' : metric.trend === 'down' ? 'text-danger' : 'text-muted'">
                      {{ metric.changePercent > 0 ? '+' : '' }}{{ metric.changePercent }}%
                    </span>
                  </div>
                </div>
              </CCol>
            </CRow>
          </div>
        </CCardBody>
      </CCard>

      <!-- Optimization Recommendations -->
      <CCard class="mb-4" v-if="optimizationRecommendations?.length">
        <CCardHeader>
          <h5 class="mb-0">
            <CIcon icon="cilSettings" class="me-2" />
            Optimization Recommendations
          </h5>
        </CCardHeader>
        <CCardBody>
          <CRow>
            <CCol md="4" v-for="recommendation in optimizationRecommendations" :key="recommendation.id">
              <CCard class="h-100 recommendation-card">
                <CCardBody>
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <CBadge :color="getPriorityColor(recommendation.priority)">
                      {{ recommendation.priority.toUpperCase() }}
                    </CBadge>
                    <CBadge color="light" variant="outline">
                      {{ recommendation.category }}
                    </CBadge>
                  </div>
                  
                  <h6>{{ recommendation.title }}</h6>
                  <p class="text-muted small">{{ recommendation.description }}</p>
                  
                  <div class="mb-3">
                    <small class="text-muted">Expected Impact:</small>
                    <div v-for="impact in recommendation.expectedImpact" :key="impact.metric" class="small">
                      <strong>{{ impact.metric }}:</strong> +{{ impact.estimatedImprovement }}%
                    </div>
                  </div>
                  
                  <div class="implementation-info">
                    <small class="text-muted">Implementation:</small>
                    <div class="small">
                      <strong>Difficulty:</strong> {{ recommendation.implementation.difficulty }}<br>
                      <strong>Time:</strong> {{ recommendation.implementation.timeRequired }}
                    </div>
                  </div>
                </CCardBody>
              </CCard>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      <!-- Predictive Models -->
      <CCard class="mb-4" v-if="predictiveModel?.predictions?.length">
        <CCardHeader>
          <h5 class="mb-0">
            <CIcon icon="cilGraph" class="me-2" />
            Predictive Performance Models
          </h5>
        </CCardHeader>
        <CCardBody>
          <CRow>
            <CCol md="6" v-for="prediction in predictiveModel.predictions" :key="prediction.metric">
              <div class="prediction-card p-3 border rounded mb-3">
                <h6>{{ prediction.metric }}</h6>
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span>Current: <strong>{{ prediction.currentValue }}</strong></span>
                  <span>Predicted: <strong>{{ prediction.predictedValue }}</strong></span>
                </div>
                <div class="confidence-bar">
                  <div class="progress" style="height: 6px;">
                    <div 
                      class="progress-bar" 
                      :style="{ width: (prediction.confidence * 100) + '%' }"
                      :class="getConfidenceColor(prediction.confidence)"
                    ></div>
                  </div>
                  <small class="text-muted">Confidence: {{ Math.round(prediction.confidence * 100) }}%</small>
                </div>
                <small class="text-muted">Timeframe: {{ prediction.timeframe }}</small>
              </div>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      <!-- ROI Predictions -->
      <CCard class="mb-4" v-if="roiPrediction">
        <CCardHeader>
          <h5 class="mb-0">
            <CIcon icon="cilDollar" class="me-2" />
            ROI Predictions & Budget Recommendations
          </h5>
        </CCardHeader>
        <CCardBody>
          <CRow>
            <CCol md="6">
              <h6>Current vs Predicted ROI</h6>
              <div class="roi-comparison mb-3">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span>Current ROI:</span>
                  <strong class="text-primary">{{ roiPrediction.currentROI }}%</strong>
                </div>
                <div v-for="prediction in roiPrediction.predictedROI" :key="prediction.timeframe" class="d-flex justify-content-between align-items-center mb-1">
                  <span>{{ prediction.timeframe }}:</span>
                  <span>
                    <strong>{{ prediction.value }}%</strong>
                    <small class="text-muted">({{ Math.round(prediction.confidence * 100) }}% confidence)</small>
                  </span>
                </div>
              </div>
              
              <h6>Cost Per Acquisition</h6>
              <div class="cpa-analysis mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span>Current CPA:</span>
                  <strong>${{ roiPrediction.costPerAcquisition.current }}</strong>
                </div>
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <span>Predicted CPA:</span>
                  <strong>${{ roiPrediction.costPerAcquisition.predicted }}</strong>
                </div>
                <div class="d-flex justify-content-between align-items-center">
                  <span>Optimized CPA:</span>
                  <strong class="text-success">${{ roiPrediction.costPerAcquisition.optimized }}</strong>
                </div>
              </div>
            </CCol>
            
            <CCol md="6">
              <h6>Budget Recommendations</h6>
              <div class="budget-recommendations">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span>Current Budget:</span>
                  <strong>${{ roiPrediction.budgetRecommendations.currentBudget }}</strong>
                </div>
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span>Recommended Budget:</span>
                  <strong class="text-primary">${{ roiPrediction.budgetRecommendations.recommendedBudget }}</strong>
                </div>
                <div class="mb-3">
                  <small class="text-muted">{{ roiPrediction.budgetRecommendations.reasoning }}</small>
                </div>
                <div class="alert alert-info">
                  <strong>Expected Outcome:</strong><br>
                  {{ roiPrediction.budgetRecommendations.expectedOutcome }}
                </div>
              </div>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>

      <!-- Anomalies Detection -->
      <CCard v-if="analysisResults.anomalies?.length">
        <CCardHeader>
          <h5 class="mb-0">
            <CIcon icon="cilWarning" class="me-2" />
            Performance Anomalies
          </h5>
        </CCardHeader>
        <CCardBody>
          <div v-for="anomaly in analysisResults.anomalies" :key="anomaly.metric" class="alert" :class="getAnomalyClass(anomaly.severity)">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <strong>{{ anomaly.metric }}</strong>
                <p class="mb-1">{{ anomaly.description }}</p>
                <small class="text-muted">Detected: {{ formatDate(anomaly.detectedAt) }}</small>
              </div>
              <CBadge :color="getSeverityColor(anomaly.severity)">
                {{ anomaly.severity.toUpperCase() }}
              </CBadge>
            </div>
          </div>
        </CCardBody>
      </CCard>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-5">
      <CIcon icon="cilChart" size="3xl" class="text-muted mb-3" />
      <h4>Performance Analytics</h4>
      <p class="text-muted mb-4">
        Upload your campaign performance data to get AI-powered insights,<br>
        predictive models, and optimization recommendations.
      </p>
      <CButton color="primary" @click="showUploadModal = true">
        <CIcon icon="cilCloudUpload" class="me-2" />
        Get Started
      </CButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { aiService } from '@/services/aiService'
import { useToast } from '@/composables/useToast'

// Reactive data
const showUploadModal = ref(false)
const isLoading = ref(false)
const campaignDataInput = ref('')
const budgetScenariosInput = ref('1000, 2000, 5000, 10000')
const analysisResults = ref(null)
const optimizationRecommendations = ref(null)
const predictiveModel = ref(null)
const roiPrediction = ref(null)

const { showToast } = useToast()

// Methods
const processCampaignData = async () => {
  try {
    isLoading.value = true
    
    // Parse campaign data
    const campaignData = JSON.parse(campaignDataInput.value)
    const budgetScenarios = budgetScenariosInput.value
      .split(',')
      .map(budget => parseFloat(budget.trim()))
      .filter(budget => !isNaN(budget))
    
    if (!Array.isArray(campaignData) || campaignData.length === 0) {
      throw new Error('Campaign data must be a non-empty array')
    }
    
    if (budgetScenarios.length === 0) {
      throw new Error('At least one budget scenario is required')
    }
    
    // Run all analyses in parallel
    const [performanceAnalysis, optimizationRecs, predictiveModels, roiPredictions] = await Promise.all([
      aiService.analyzePerformance(campaignData),
      aiService.generateOptimizationRecommendations(campaignData),
      aiService.generatePredictiveModel(campaignData),
      aiService.predictROI(campaignData, budgetScenarios)
    ])
    
    analysisResults.value = performanceAnalysis
    optimizationRecommendations.value = optimizationRecs
    predictiveModel.value = predictiveModels
    roiPrediction.value = roiPredictions
    
    showUploadModal.value = false
    showToast('Performance analysis completed successfully!', 'success')
    
  } catch (error: any) {
    console.error('Performance analysis failed:', error)
    showToast(error.message || 'Failed to analyze performance data', 'error')
  } finally {
    isLoading.value = false
  }
}

// Utility methods
const getScoreClass = (score: number) => {
  if (score >= 80) return 'text-success'
  if (score >= 60) return 'text-warning'
  return 'text-danger'
}

const getGradeColor = (grade: string) => {
  const colors = { A: 'success', B: 'info', C: 'warning', D: 'danger', F: 'danger' }
  return colors[grade] || 'secondary'
}

const getTrendColor = (direction: string) => {
  const colors = { improving: 'success', declining: 'danger', stable: 'info' }
  return colors[direction] || 'secondary'
}

const getPriorityColor = (priority: string) => {
  const colors = { high: 'danger', medium: 'warning', low: 'info' }
  return colors[priority] || 'secondary'
}

const getConfidenceColor = (confidence: number) => {
  if (confidence >= 0.8) return 'bg-success'
  if (confidence >= 0.6) return 'bg-warning'
  return 'bg-danger'
}

const getAnomalyClass = (severity: string) => {
  const classes = { high: 'alert-danger', medium: 'alert-warning', low: 'alert-info' }
  return classes[severity] || 'alert-secondary'
}

const getSeverityColor = (severity: string) => {
  const colors = { high: 'danger', medium: 'warning', low: 'info' }
  return colors[severity] || 'secondary'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}
</script>

<style scoped>
.performance-analytics {
  padding: 1rem;
}

.performance-score {
  font-size: 3rem;
  font-weight: bold;
}

.metric-trend-card {
  background: #f8f9fa;
  transition: all 0.2s ease;
}

.metric-trend-card:hover {
  background: #e9ecef;
  transform: translateY(-2px);
}

.recommendation-card {
  transition: all 0.2s ease;
}

.recommendation-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.prediction-card {
  background: #f8f9fa;
}

.confidence-bar {
  margin: 0.5rem 0;
}

.roi-comparison, .cpa-analysis, .budget-recommendations {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 0.375rem;
}

pre {
  background: #f8f9fa;
  padding: 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
}
</style>


