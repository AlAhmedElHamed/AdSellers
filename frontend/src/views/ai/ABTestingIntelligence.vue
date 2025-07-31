<template>
  <div class="ab-testing-intelligence">
    <!-- Header Section -->
    <div class="header-section">
      <div class="header-content">
        <div class="header-text">
          <h1 class="page-title">A/B Testing Intelligence</h1>
          <p class="page-description">
            Automated test strategy generation, statistical significance monitoring, and intelligent winner prediction
          </p>
        </div>
        <div class="header-actions">
          <button 
            @click="createNewTest" 
            class="btn btn-primary"
            :disabled="loading"
          >
            <i class="fas fa-plus"></i>
            Create New Test
          </button>
        </div>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-flask"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.activeTests }}</div>
          <div class="stat-label">Active Tests</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-trophy"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.completedTests }}</div>
          <div class="stat-label">Completed Tests</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.averageImprovement }}%</div>
          <div class="stat-label">Avg Improvement</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">
          <i class="fas fa-clock"></i>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.averageDuration }}</div>
          <div class="stat-label">Avg Duration</div>
        </div>
      </div>
    </div>

    <!-- Test Strategy Generator -->
    <div class="feature-section">
      <div class="section-header">
        <h2>Test Strategy Generator</h2>
        <p>Generate automated test strategies based on campaign data and AI recommendations</p>
      </div>
      
      <div class="strategy-generator">
        <div class="generator-form">
          <div class="form-group">
            <label>Campaign</label>
            <select v-model="selectedCampaign" class="form-control">
              <option value="">Select a campaign</option>
              <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">
                {{ campaign.name }}
              </option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Test Type</label>
            <select v-model="selectedTestType" class="form-control">
              <option value="copy">Ad Copy Testing</option>
              <option value="creative">Creative Testing</option>
              <option value="targeting">Audience Targeting</option>
              <option value="budget">Budget Allocation</option>
            </select>
          </div>
          
          <button 
            @click="generateStrategy" 
            class="btn btn-primary"
            :disabled="!selectedCampaign || !selectedTestType || loading"
          >
            <i class="fas fa-magic" v-if="!loading"></i>
            <i class="fas fa-spinner fa-spin" v-else></i>
            Generate Strategy
          </button>
        </div>
        
        <div v-if="generatedStrategy" class="strategy-results">
          <h3>Generated Test Strategy</h3>
          
          <div class="strategy-card">
            <div class="strategy-header">
              <h4>{{ generatedStrategy.recommendedTest.name }}</h4>
              <span class="strategy-type">{{ selectedTestType }}</span>
            </div>
            
            <div class="strategy-details">
              <div class="detail-item">
                <span class="label">Hypothesis:</span>
                <span class="value">{{ generatedStrategy.recommendedTest.hypothesis.description }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Expected Improvement:</span>
                <span class="value">{{ generatedStrategy.recommendedTest.hypothesis.expectedImprovement }}%</span>
              </div>
              <div class="detail-item">
                <span class="label">Estimated Duration:</span>
                <span class="value">{{ generatedStrategy.estimatedDuration }} days</span>
              </div>
              <div class="detail-item">
                <span class="label">Required Sample Size:</span>
                <span class="value">{{ generatedStrategy.recommendedTest.requiredSampleSize.toLocaleString() }}</span>
              </div>
            </div>
            
            <div class="strategy-variants">
              <h5>Test Variants</h5>
              <div class="variants-grid">
                <div v-for="variant in generatedStrategy.recommendedTest.variants" :key="variant.id" class="variant-card">
                  <div class="variant-header">
                    <span class="variant-name">{{ variant.name }}</span>
                    <span class="variant-weight">{{ variant.weight }}%</span>
                  </div>
                  <p class="variant-description">{{ variant.description }}</p>
                </div>
              </div>
            </div>
            
            <div class="strategy-actions">
              <button @click="createTestFromStrategy" class="btn btn-primary">
                <i class="fas fa-play"></i>
                Create & Start Test
              </button>
              <button @click="saveStrategy" class="btn btn-secondary">
                <i class="fas fa-save"></i>
                Save as Draft
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Tests Monitoring -->
    <div class="feature-section">
      <div class="section-header">
        <h2>Active Tests Monitoring</h2>
        <p>Real-time statistical significance monitoring and early winner prediction</p>
      </div>
      
      <div class="tests-grid">
        <div v-for="test in activeTests" :key="test.id" class="test-card">
          <div class="test-header">
            <div class="test-info">
              <h4>{{ test.name }}</h4>
              <span class="test-status" :class="test.status">{{ test.status }}</span>
            </div>
            <div class="test-actions">
              <button @click="viewTestDetails(test.id)" class="btn btn-sm btn-outline">
                <i class="fas fa-eye"></i>
              </button>
              <button @click="stopTest(test.id)" class="btn btn-sm btn-danger" v-if="test.status === 'running'">
                <i class="fas fa-stop"></i>
              </button>
            </div>
          </div>
          
          <div class="test-progress">
            <div class="progress-item">
              <span class="label">Sample Size:</span>
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ width: (test.sampleSize / test.requiredSampleSize * 100) + '%' }"
                ></div>
              </div>
              <span class="progress-text">{{ test.sampleSize.toLocaleString() }} / {{ test.requiredSampleSize.toLocaleString() }}</span>
            </div>
            
            <div class="progress-item">
              <span class="label">Statistical Significance:</span>
              <div class="significance-indicator" :class="{ 'significant': test.currentSignificance < 0.05 }">
                <span class="significance-value">p = {{ test.currentSignificance?.toFixed(4) || 'N/A' }}</span>
                <span class="significance-status">
                  {{ test.currentSignificance < 0.05 ? 'Significant' : 'Not Significant' }}
                </span>
              </div>
            </div>
          </div>
          
          <div v-if="test.winnerPrediction" class="winner-prediction">
            <div class="prediction-header">
              <i class="fas fa-trophy"></i>
              <span>Winner Prediction</span>
            </div>
            <div class="prediction-details">
              <span class="winner-name">{{ test.winnerPrediction.variantId }}</span>
              <span class="winner-probability">{{ test.winnerPrediction.probability }}% probability</span>
              <span class="winner-confidence">{{ test.winnerPrediction.confidence }}% confidence</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Test Results & Insights -->
    <div class="feature-section">
      <div class="section-header">
        <h2>Test Results & Insights</h2>
        <p>Automated interpretation and actionable recommendations from completed tests</p>
      </div>
      
      <div class="results-grid">
        <div v-for="result in completedTests" :key="result.id" class="result-card">
          <div class="result-header">
            <div class="result-info">
              <h4>{{ result.name }}</h4>
              <span class="result-date">Completed {{ formatDate(result.endDate) }}</span>
            </div>
            <div class="result-winner">
              <span class="winner-badge">Winner: {{ result.results?.winner }}</span>
              <span class="improvement-badge" :class="{ 'positive': result.results?.improvement > 0 }">
                {{ result.results?.improvement > 0 ? '+' : '' }}{{ result.results?.improvement.toFixed(1) }}%
              </span>
            </div>
          </div>
          
          <div class="result-insights">
            <h5>Key Insights</h5>
            <ul class="insights-list">
              <li v-for="insight in result.results?.insights" :key="insight">{{ insight }}</li>
            </ul>
          </div>
          
          <div class="result-recommendations">
            <h5>Recommendations</h5>
            <ul class="recommendations-list">
              <li v-for="recommendation in result.results?.recommendations" :key="recommendation">
                {{ recommendation }}
              </li>
            </ul>
          </div>
          
          <div class="result-actions">
            <button @click="implementWinner(result.id)" class="btn btn-primary">
              <i class="fas fa-check"></i>
              Implement Winner
            </button>
            <button @click="createFollowUpTest(result.id)" class="btn btn-secondary">
              <i class="fas fa-plus"></i>
              Create Follow-up Test
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Test Creation Modal -->
    <div v-if="showCreateModal" class="modal-overlay" @click="closeCreateModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Create New A/B Test</h3>
          <button @click="closeCreateModal" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label>Test Name</label>
            <input v-model="newTest.name" type="text" class="form-control" placeholder="Enter test name">
          </div>
          
          <div class="form-group">
            <label>Campaign</label>
            <select v-model="newTest.campaignId" class="form-control">
              <option value="">Select a campaign</option>
              <option v-for="campaign in campaigns" :key="campaign.id" :value="campaign.id">
                {{ campaign.name }}
              </option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Test Type</label>
            <select v-model="newTest.testType" class="form-control">
              <option value="copy">Ad Copy Testing</option>
              <option value="creative">Creative Testing</option>
              <option value="targeting">Audience Targeting</option>
              <option value="budget">Budget Allocation</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Description</label>
            <textarea v-model="newTest.description" class="form-control" rows="3" placeholder="Describe what you want to test"></textarea>
          </div>
        </div>
        
        <div class="modal-footer">
          <button @click="closeCreateModal" class="btn btn-secondary">Cancel</button>
          <button @click="createTest" class="btn btn-primary" :disabled="!isValidTest">
            Create Test
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotifications } from '@/composables/useNotifications'
import { abTestingService } from '@/services/abTestingService'

// Composables
const { showNotification } = useNotifications()

// Reactive data
const loading = ref(false)
const selectedCampaign = ref('')
const selectedTestType = ref('copy')
const generatedStrategy = ref(null)
const showCreateModal = ref(false)

// Stats
const stats = ref({
  activeTests: 3,
  completedTests: 12,
  averageImprovement: 18.5,
  averageDuration: '7 days'
})

// Test data
const campaigns = ref([
  { id: '1', name: 'Summer Sale Campaign' },
  { id: '2', name: 'Product Launch Campaign' },
  { id: '3', name: 'Brand Awareness Campaign' }
])

const activeTests = ref([
  {
    id: 'test_1',
    name: 'Headline Emotional vs Rational',
    status: 'running',
    sampleSize: 8500,
    requiredSampleSize: 12000,
    currentSignificance: 0.032,
    winnerPrediction: {
      variantId: 'Emotional Headline',
      probability: 78,
      confidence: 85
    }
  },
  {
    id: 'test_2',
    name: 'Product vs Lifestyle Images',
    status: 'running',
    sampleSize: 5200,
    requiredSampleSize: 10000,
    currentSignificance: 0.156,
    winnerPrediction: {
      variantId: 'Lifestyle Images',
      probability: 65,
      confidence: 72
    }
  }
])

const completedTests = ref([
  {
    id: 'test_completed_1',
    name: 'CTA Button Color Test',
    endDate: new Date('2024-12-20'),
    results: {
      winner: 'Red Button',
      improvement: 23.4,
      confidence: 95,
      pValue: 0.003,
      insights: [
        'Red CTA button significantly outperformed blue variant',
        'Improvement was consistent across all age groups',
        'Mobile users showed higher conversion rates'
      ],
      recommendations: [
        'Implement red CTA buttons across all campaigns',
        'Test different shades of red for further optimization',
        'Consider A/B testing button text next'
      ]
    }
  }
])

const newTest = ref({
  name: '',
  campaignId: '',
  testType: 'copy',
  description: ''
})

// Computed properties
const isValidTest = computed(() => {
  return newTest.value.name && newTest.value.campaignId && newTest.value.testType
})

// Helper function to show toast notifications
const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
  showNotification(message, type)
}

// Methods
const generateStrategy = async () => {
  if (!selectedCampaign.value || !selectedTestType.value) {
    showToast('Please select a campaign and test type', 'warning')
    return
  }

  loading.value = true
  try {
    const strategy = await abTestingService.generateTestStrategy(selectedCampaign.value, selectedTestType.value)
    generatedStrategy.value = strategy
    showToast('Test strategy generated successfully!', 'success')
  } catch (error) {
    console.error('Error generating strategy:', error)
    showToast('Failed to generate test strategy', 'error')
  } finally {
    loading.value = false
  }
}

const createTestFromStrategy = async () => {
  if (!generatedStrategy.value) return

  loading.value = true
  try {
    const test = await abTestingService.createTest(generatedStrategy.value.recommendedTest)
    await abTestingService.startTest(test.id)
    
    // Add to active tests
    activeTests.value.push({
      ...test,
      sampleSize: 0,
      currentSignificance: null
    })
    
    showToast('Test created and started successfully!', 'success')
    generatedStrategy.value = null
    selectedCampaign.value = ''
  } catch (error) {
    console.error('Error creating test:', error)
    showToast('Failed to create test', 'error')
  } finally {
    loading.value = false
  }
}

const saveStrategy = () => {
  // Save strategy as draft
  showToast('Strategy saved as draft', 'success')
}

const createNewTest = () => {
  showCreateModal.value = true
}

const closeCreateModal = () => {
  showCreateModal.value = false
  newTest.value = {
    name: '',
    campaignId: '',
    testType: 'copy',
    description: ''
  }
}

const createTest = async () => {
  if (!isValidTest.value) return

  loading.value = true
  try {
    // First generate strategy for the test
    const strategy = await abTestingService.generateTestStrategy(newTest.value.campaignId, newTest.value.testType)
    
    // Create test with custom name
    const testData = {
      ...strategy.recommendedTest,
      name: newTest.value.name
    }
    
    const test = await abTestingService.createTest(testData)
    
    showToast('Test created successfully!', 'success')
    closeCreateModal()
  } catch (error) {
    console.error('Error creating test:', error)
    showToast('Failed to create test', 'error')
  } finally {
    loading.value = false
  }
}

const viewTestDetails = (testId: string) => {
  // Navigate to test details page
}

const stopTest = async (testId: string) => {
  try {
    await abTestingService.stopTest(testId)
    
    // Update test status
    const test = activeTests.value.find(t => t.id === testId)
    if (test) {
      test.status = 'stopped'
    }
    
    showToast('Test stopped successfully', 'success')
  } catch (error) {
    console.error('Error stopping test:', error)
    showToast('Failed to stop test', 'error')
  }
}

const implementWinner = (testId: string) => {
  // Implement the winning variant
  showToast('Winner implementation started', 'success')
}

const createFollowUpTest = (testId: string) => {
  // Create a follow-up test based on results
  showToast('Follow-up test creation started', 'info')
}

const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date)
}

// Lifecycle
onMounted(() => {
  // Load initial data
  // A/B Testing Intelligence component mounted
})
</script>

<style scoped>
.ab-testing-intelligence {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

/* Header Section */
.header-section {
  margin-bottom: 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 2rem;
}

.page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 0.5rem 0;
}

.page-description {
  font-size: 1.1rem;
  color: #718096;
  margin: 0;
  max-width: 600px;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

/* Stats Grid */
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
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1a202c;
  line-height: 1;
}

.stat-label {
  font-size: 0.875rem;
  color: #718096;
  margin-top: 0.25rem;
}

/* Feature Sections */
.feature-section {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.section-header {
  margin-bottom: 2rem;
}

.section-header h2 {
  font-size: 1.75rem;
  font-weight: 600;
  color: #1a202c;
  margin: 0 0 0.5rem 0;
}

.section-header p {
  color: #718096;
  margin: 0;
}

/* Strategy Generator */
.strategy-generator {
  display: grid;
  gap: 2rem;
}

.generator-form {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 1rem;
  align-items: end;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 500;
  color: #374151;
  font-size: 0.875rem;
}

.form-control {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: border-color 0.2s;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

/* Strategy Results */
.strategy-results {
  margin-top: 2rem;
}

.strategy-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  background: #f9fafb;
}

.strategy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.strategy-header h4 {
  margin: 0;
  color: #1a202c;
}

.strategy-type {
  background: #667eea;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.strategy-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-item .label {
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 500;
  text-transform: uppercase;
}

.detail-item .value {
  font-weight: 600;
  color: #1a202c;
}

/* Variants */
.strategy-variants {
  margin-bottom: 1.5rem;
}

.strategy-variants h5 {
  margin: 0 0 1rem 0;
  color: #374151;
}

.variants-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.variant-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
}

.variant-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.variant-name {
  font-weight: 600;
  color: #1a202c;
}

.variant-weight {
  background: #f3f4f6;
  color: #374151;
  padding: 0.125rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.variant-description {
  color: #6b7280;
  font-size: 0.875rem;
  margin: 0;
}

.strategy-actions {
  display: flex;
  gap: 1rem;
}

/* Tests Grid */
.tests-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.test-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  background: white;
}

.test-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.test-info h4 {
  margin: 0 0 0.25rem 0;
  color: #1a202c;
}

.test-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.test-status.running {
  background: #dcfce7;
  color: #166534;
}

.test-status.stopped {
  background: #fef3c7;
  color: #92400e;
}

.test-actions {
  display: flex;
  gap: 0.5rem;
}

/* Progress */
.test-progress {
  margin-bottom: 1rem;
}

.progress-item {
  margin-bottom: 1rem;
}

.progress-item:last-child {
  margin-bottom: 0;
}

.progress-item .label {
  display: block;
  font-size: 0.75rem;
  color: #6b7280;
  font-weight: 500;
  margin-bottom: 0.5rem;
  text-transform: uppercase;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.25rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.75rem;
  color: #6b7280;
}

.significance-indicator {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: #fef3c7;
  border-radius: 6px;
}

.significance-indicator.significant {
  background: #dcfce7;
}

.significance-value {
  font-weight: 600;
  color: #1a202c;
}

.significance-status {
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.significance-indicator.significant .significance-status {
  color: #166534;
}

.significance-indicator:not(.significant) .significance-status {
  color: #92400e;
}

/* Winner Prediction */
.winner-prediction {
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 8px;
  padding: 1rem;
  margin-top: 1rem;
}

.prediction-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  color: #0369a1;
  font-weight: 600;
  font-size: 0.875rem;
}

.prediction-details {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.winner-name {
  font-weight: 600;
  color: #1a202c;
}

.winner-probability,
.winner-confidence {
  font-size: 0.875rem;
  color: #6b7280;
}

/* Results Grid */
.results-grid {
  display: grid;
  gap: 1.5rem;
}

.result-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  background: white;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.result-info h4 {
  margin: 0 0 0.25rem 0;
  color: #1a202c;
}

.result-date {
  font-size: 0.875rem;
  color: #6b7280;
}

.result-winner {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}

.winner-badge {
  background: #dcfce7;
  color: #166534;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
}

.improvement-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  background: #fef3c7;
  color: #92400e;
}

.improvement-badge.positive {
  background: #dcfce7;
  color: #166534;
}

.result-insights,
.result-recommendations {
  margin-bottom: 1.5rem;
}

.result-insights h5,
.result-recommendations h5 {
  margin: 0 0 0.75rem 0;
  color: #374151;
  font-size: 1rem;
}

.insights-list,
.recommendations-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.insights-list li,
.recommendations-list li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.5;
}

.insights-list li:last-child,
.recommendations-list li:last-child {
  border-bottom: none;
}

.result-actions {
  display: flex;
  gap: 1rem;
}

/* Buttons */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
}

.btn:disabled {
  opacity: 0.5;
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
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover:not(:disabled) {
  background: #e5e7eb;
}

.btn-outline {
  background: transparent;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.btn-outline:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #9ca3af;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #dc2626;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
}

/* Modal */
.modal-overlay {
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
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0 1.5rem;
}

.modal-header h3 {
  margin: 0;
  color: #1a202c;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
}

.modal-close:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 1.5rem;
}

.modal-body .form-group {
  margin-bottom: 1rem;
}

.modal-body .form-group:last-child {
  margin-bottom: 0;
}

.modal-body textarea {
  resize: vertical;
  min-height: 80px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 0 1.5rem 1.5rem 1.5rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .ab-testing-intelligence {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .page-title {
    font-size: 2rem;
  }
  
  .generator-form {
    grid-template-columns: 1fr;
  }
  
  .tests-grid {
    grid-template-columns: 1fr;
  }
  
  .strategy-actions,
  .result-actions {
    flex-direction: column;
  }
  
  .result-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .result-winner {
    align-items: flex-start;
  }
}
</style>


