<template>
  <div class="generate-alternative-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2>Generate Alternative Strategies</h2>
      <p>Discover new campaign approaches with AI-powered strategy generation</p>
      <div class="wizard-progress">
        <div class="progress-steps">
          <div 
            v-for="(step, index) in steps" 
            :key="index"
            class="progress-step"
            :class="{
              'active': currentStep === index,
              'completed': currentStep > index,
              'disabled': currentStep < index
            }"
          >
            <div class="step-number">{{ index + 1 }}</div>
            <div class="step-label">{{ step.title }}</div>
          </div>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: ((currentStep + 1) / steps.length * 100) + '%' }"
          ></div>
        </div>
      </div>
    </div>

    <!-- Step Content -->
    <div class="wizard-content">
      <!-- Step 1: Strategy Preferences -->
      <div v-if="currentStep === 0" class="wizard-step">
        <div class="step-header">
          <h3>Strategy Preferences</h3>
          <p>Define your priorities and constraints for alternative strategy generation</p>
        </div>

        <div class="preferences-section">
          <!-- Priority Selection -->
          <div class="form-group">
            <label>Primary Priority</label>
            <div class="priority-options">
              <div 
                v-for="priority in priorityOptions" 
                :key="priority.value"
                class="priority-option"
                :class="{ 'selected': preferences.primaryPriority === priority.value }"
                @click="preferences.primaryPriority = priority.value"
              >
                <div class="priority-icon">
                  <i :class="priority.icon"></i>
                </div>
                <div class="priority-content">
                  <h4>{{ priority.title }}</h4>
                  <p>{{ priority.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Risk Tolerance -->
          <div class="form-group">
            <label>Risk Tolerance</label>
            <div class="risk-slider">
              <input 
                v-model.number="preferences.riskTolerance" 
                type="range" 
                min="1" 
                max="10" 
                class="range-input"
              >
              <div class="risk-labels">
                <span class="risk-label conservative">Conservative</span>
                <span class="risk-value">{{ preferences.riskTolerance }}/10</span>
                <span class="risk-label aggressive">Aggressive</span>
              </div>
            </div>
            <div class="risk-description">
              <p>{{ getRiskDescription(preferences.riskTolerance) }}</p>
            </div>
          </div>

          <!-- Budget Flexibility -->
          <div class="form-group">
            <label>Budget Flexibility</label>
            <div class="budget-flexibility">
              <div class="flexibility-option">
                <input 
                  v-model="preferences.budgetFlexibility" 
                  type="radio" 
                  value="strict" 
                  id="budget-strict"
                >
                <label for="budget-strict">Strict - Keep exact budget</label>
              </div>
              <div class="flexibility-option">
                <input 
                  v-model="preferences.budgetFlexibility" 
                  type="radio" 
                  value="moderate" 
                  id="budget-moderate"
                >
                <label for="budget-moderate">Moderate - ±20% variation allowed</label>
              </div>
              <div class="flexibility-option">
                <input 
                  v-model="preferences.budgetFlexibility" 
                  type="radio" 
                  value="flexible" 
                  id="budget-flexible"
                >
                <label for="budget-flexible">Flexible - Optimize for best ROI</label>
              </div>
            </div>
          </div>

          <!-- Platform Preferences -->
          <div class="form-group">
            <label>Platform Preferences</label>
            <div class="platform-preferences">
              <div 
                v-for="platform in platformOptions" 
                :key="platform.value"
                class="platform-preference"
              >
                <div class="platform-info">
                  <i :class="platform.icon"></i>
                  <span>{{ platform.name }}</span>
                </div>
                <select v-model="preferences.platformPreferences[platform.value]" class="form-control">
                  <option value="required">Required</option>
                  <option value="preferred">Preferred</option>
                  <option value="neutral">Neutral</option>
                  <option value="avoid">Avoid</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Time Constraints -->
          <div class="form-group">
            <label>Campaign Timeline</label>
            <div class="timeline-options">
              <div 
                v-for="timeline in timelineOptions" 
                :key="timeline.value"
                class="timeline-option"
                :class="{ 'selected': preferences.timeline === timeline.value }"
                @click="preferences.timeline = timeline.value"
              >
                <div class="timeline-icon">
                  <i :class="timeline.icon"></i>
                </div>
                <div class="timeline-content">
                  <h4>{{ timeline.title }}</h4>
                  <p>{{ timeline.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: Strategy Generation -->
      <div v-if="currentStep === 1" class="wizard-step">
        <div class="step-header">
          <h3>AI Strategy Generation</h3>
          <p>Our AI is creating alternative strategies based on your preferences</p>
        </div>

        <div v-if="isGenerating" class="generation-loading">
          <div class="loading-animation">
            <div class="ai-brain-icon">
              <i class="fas fa-brain fa-3x"></i>
            </div>
            <h3>Generating Alternative Strategies...</h3>
            <p>Analyzing market data, competitor strategies, and performance patterns</p>
            <div class="progress-dots">
              <span></span><span></span><span></span>
            </div>
            <div class="generation-status">
              <div class="status-item" :class="{ 'completed': generationProgress.dataAnalysis }">
                <i class="fas fa-check-circle"></i>
                <span>Market Data Analysis</span>
              </div>
              <div class="status-item" :class="{ 'completed': generationProgress.competitorResearch }">
                <i class="fas fa-check-circle"></i>
                <span>Competitor Research</span>
              </div>
              <div class="status-item" :class="{ 'completed': generationProgress.strategyGeneration }">
                <i class="fas fa-check-circle"></i>
                <span>Strategy Generation</span>
              </div>
              <div class="status-item" :class="{ 'completed': generationProgress.riskAssessment }">
                <i class="fas fa-check-circle"></i>
                <span>Risk Assessment</span>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="generatedStrategies.length > 0" class="strategies-generated">
          <div class="generation-summary">
            <h4>{{ generatedStrategies.length }} Alternative Strategies Generated</h4>
            <p>Each strategy has been analyzed for risk, performance potential, and alignment with your preferences</p>
          </div>
          
          <div class="strategies-preview">
            <div 
              v-for="(strategy, index) in generatedStrategies" 
              :key="strategy.id"
              class="strategy-preview-card"
              @click="selectStrategyForComparison(strategy)"
            >
              <div class="strategy-header">
                <h5>{{ strategy.name }}</h5>
                <div class="strategy-score">
                  <span class="score-value">{{ strategy.overallScore }}/100</span>
                  <div class="score-bar">
                    <div class="score-fill" :style="{ width: strategy.overallScore + '%' }"></div>
                  </div>
                </div>
              </div>
              
              <div class="strategy-highlights">
                <div class="highlight-item">
                  <i class="fas fa-target"></i>
                  <span>{{ strategy.primaryFocus }}</span>
                </div>
                <div class="highlight-item">
                  <i class="fas fa-dollar-sign"></i>
                  <span>${{ formatNumber(strategy.estimatedBudget) }}</span>
                </div>
                <div class="highlight-item">
                  <i class="fas fa-chart-line"></i>
                  <span>{{ strategy.expectedROI }}% ROI</span>
                </div>
              </div>
              
              <div class="strategy-risk">
                <span class="risk-label">Risk Level:</span>
                <span class="risk-badge" :class="strategy.riskLevel.toLowerCase()">
                  {{ strategy.riskLevel }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Strategy Comparison -->
      <div v-if="currentStep === 2" class="wizard-step">
        <div class="step-header">
          <h3>Strategy Comparison</h3>
          <p>Compare alternative strategies side-by-side to make an informed decision</p>
        </div>

        <div class="comparison-section">
          <!-- Strategy Selector -->
          <div class="strategy-selector">
            <h4>Select Strategies to Compare</h4>
            <div class="selector-grid">
              <div 
                v-for="strategy in generatedStrategies" 
                :key="strategy.id"
                class="strategy-selector-item"
                :class="{ 'selected': selectedStrategies.includes(strategy.id) }"
                @click="toggleStrategySelection(strategy.id)"
              >
                <div class="selector-checkbox">
                  <i v-if="selectedStrategies.includes(strategy.id)" class="fas fa-check"></i>
                </div>
                <div class="selector-content">
                  <h5>{{ strategy.name }}</h5>
                  <p>{{ strategy.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Comparison Table -->
          <div v-if="selectedStrategies.length > 0" class="comparison-table">
            <div class="table-header">
              <div class="metric-column">Metrics</div>
              <div 
                v-for="strategyId in selectedStrategies" 
                :key="strategyId"
                class="strategy-column"
              >
                {{ getStrategyById(strategyId).name }}
              </div>
            </div>
            
            <div class="table-body">
              <!-- Budget Comparison -->
              <div class="table-row">
                <div class="metric-cell">
                  <i class="fas fa-dollar-sign"></i>
                  <span>Total Budget</span>
                </div>
                <div 
                  v-for="strategyId in selectedStrategies" 
                  :key="strategyId"
                  class="value-cell"
                >
                  ${{ formatNumber(getStrategyById(strategyId).estimatedBudget) }}
                </div>
              </div>
              
              <!-- ROI Comparison -->
              <div class="table-row">
                <div class="metric-cell">
                  <i class="fas fa-chart-line"></i>
                  <span>Expected ROI</span>
                </div>
                <div 
                  v-for="strategyId in selectedStrategies" 
                  :key="strategyId"
                  class="value-cell"
                >
                  <span class="roi-value">{{ getStrategyById(strategyId).expectedROI }}%</span>
                  <div class="roi-bar">
                    <div class="roi-fill" :style="{ width: Math.min(getStrategyById(strategyId).expectedROI, 100) + '%' }"></div>
                  </div>
                </div>
              </div>
              
              <!-- Risk Level -->
              <div class="table-row">
                <div class="metric-cell">
                  <i class="fas fa-exclamation-triangle"></i>
                  <span>Risk Level</span>
                </div>
                <div 
                  v-for="strategyId in selectedStrategies" 
                  :key="strategyId"
                  class="value-cell"
                >
                  <span class="risk-badge" :class="getStrategyById(strategyId).riskLevel.toLowerCase()">
                    {{ getStrategyById(strategyId).riskLevel }}
                  </span>
                </div>
              </div>
              
              <!-- Timeline -->
              <div class="table-row">
                <div class="metric-cell">
                  <i class="fas fa-clock"></i>
                  <span>Timeline</span>
                </div>
                <div 
                  v-for="strategyId in selectedStrategies" 
                  :key="strategyId"
                  class="value-cell"
                >
                  {{ getStrategyById(strategyId).timeline }}
                </div>
              </div>
              
              <!-- Platform Distribution -->
              <div class="table-row">
                <div class="metric-cell">
                  <i class="fas fa-share-alt"></i>
                  <span>Platform Mix</span>
                </div>
                <div 
                  v-for="strategyId in selectedStrategies" 
                  :key="strategyId"
                  class="value-cell"
                >
                  <div class="platform-distribution">
                    <div 
                      v-for="platform in getStrategyById(strategyId).platformDistribution" 
                      :key="platform.name"
                      class="platform-item"
                    >
                      <i :class="platform.icon"></i>
                      <span>{{ platform.percentage }}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Detailed Risk Assessment -->
          <div v-if="selectedStrategies.length > 0" class="risk-assessment">
            <h4>Risk Assessment Details</h4>
            <div class="risk-cards">
              <div 
                v-for="strategyId in selectedStrategies" 
                :key="strategyId"
                class="risk-card"
              >
                <div class="risk-card-header">
                  <h5>{{ getStrategyById(strategyId).name }}</h5>
                  <span class="overall-risk" :class="getStrategyById(strategyId).riskLevel.toLowerCase()">
                    {{ getStrategyById(strategyId).riskLevel }} Risk
                  </span>
                </div>
                
                <div class="risk-factors">
                  <div 
                    v-for="factor in getStrategyById(strategyId).riskFactors" 
                    :key="factor.name"
                    class="risk-factor"
                  >
                    <div class="factor-header">
                      <span class="factor-name">{{ factor.name }}</span>
                      <span class="factor-score" :class="factor.level">
                        {{ factor.score }}/10
                      </span>
                    </div>
                    <div class="factor-description">{{ factor.description }}</div>
                    <div class="factor-mitigation">{{ factor.mitigation }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Performance Predictions -->
          <div v-if="selectedStrategies.length > 0" class="performance-predictions">
            <h4>Performance Predictions</h4>
            <div class="predictions-chart">
              <canvas ref="performanceChart" width="800" height="400"></canvas>
            </div>
            
            <div class="predictions-summary">
              <div 
                v-for="strategyId in selectedStrategies" 
                :key="strategyId"
                class="prediction-summary"
              >
                <h5>{{ getStrategyById(strategyId).name }}</h5>
                <div class="prediction-metrics">
                  <div class="metric">
                    <span class="metric-label">Estimated Reach:</span>
                    <span class="metric-value">{{ formatNumber(getStrategyById(strategyId).predictions.reach) }}</span>
                  </div>
                  <div class="metric">
                    <span class="metric-label">Expected CTR:</span>
                    <span class="metric-value">{{ getStrategyById(strategyId).predictions.ctr }}%</span>
                  </div>
                  <div class="metric">
                    <span class="metric-label">Conversion Rate:</span>
                    <span class="metric-value">{{ getStrategyById(strategyId).predictions.conversionRate }}%</span>
                  </div>
                  <div class="metric">
                    <span class="metric-label">Cost per Acquisition:</span>
                    <span class="metric-value">${{ getStrategyById(strategyId).predictions.cpa }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Wizard Navigation -->
    <div class="wizard-navigation">
      <button 
        @click="previousStep" 
        :disabled="currentStep === 0"
        class="btn btn-outline-secondary"
      >
        <i class="fas fa-arrow-left"></i>
        Previous
      </button>
      
      <div class="nav-center">
        <button 
          v-if="currentStep === 1 && !isGenerating && generatedStrategies.length === 0"
          @click="generateStrategies" 
          class="btn btn-primary"
        >
          <i class="fas fa-magic"></i>
          Generate Strategies
        </button>
        
        <button 
          v-if="currentStep === 2 && selectedStrategies.length > 0"
          @click="exportComparison" 
          class="btn btn-outline-primary"
        >
          <i class="fas fa-download"></i>
          Export Comparison
        </button>
      </div>
      
      <button 
        v-if="currentStep < steps.length - 1"
        @click="nextStep" 
        :disabled="!canProceedToNextStep"
        class="btn btn-primary"
      >
        Next
        <i class="fas fa-arrow-right"></i>
      </button>
      
      <button 
        v-else
        @click="selectStrategy" 
        :disabled="selectedStrategies.length === 0"
        class="btn btn-success"
      >
        <i class="fas fa-check"></i>
        Select Strategy
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { aiService } from '@/services/aiService'
import { useNotifications } from '@/composables/useNotifications'

interface GenerateAlternativeWizardProps {
  originalPlan: any
  onComplete: (selectedStrategy: any) => void
  onCancel: () => void
}

const props = defineProps<GenerateAlternativeWizardProps>()
const { showNotification } = useNotifications()

// Wizard state
const currentStep = ref(0)
const isGenerating = ref(false)
const selectedStrategies = ref([])

const steps = [
  { title: 'Preferences', icon: 'fas fa-sliders-h' },
  { title: 'Generation', icon: 'fas fa-magic' },
  { title: 'Comparison', icon: 'fas fa-balance-scale' }
]

// User preferences
const preferences = reactive({
  primaryPriority: 'roi',
  riskTolerance: 5,
  budgetFlexibility: 'moderate',
  platformPreferences: {
    facebook: 'preferred',
    instagram: 'preferred',
    google: 'neutral',
    linkedin: 'neutral',
    twitter: 'neutral'
  },
  timeline: 'standard'
})

// Options data
const priorityOptions = [
  {
    value: 'roi',
    title: 'Maximum ROI',
    description: 'Focus on strategies that maximize return on investment',
    icon: 'fas fa-chart-line'
  },
  {
    value: 'reach',
    title: 'Maximum Reach',
    description: 'Prioritize strategies that reach the largest audience',
    icon: 'fas fa-users'
  },
  {
    value: 'engagement',
    title: 'High Engagement',
    description: 'Focus on strategies that drive meaningful interactions',
    icon: 'fas fa-heart'
  },
  {
    value: 'conversions',
    title: 'Conversion Rate',
    description: 'Optimize for the highest conversion rates',
    icon: 'fas fa-bullseye'
  },
  {
    value: 'brand',
    title: 'Brand Awareness',
    description: 'Build brand recognition and recall',
    icon: 'fas fa-eye'
  }
]

const platformOptions = [
  { value: 'facebook', name: 'Facebook', icon: 'fab fa-facebook' },
  { value: 'instagram', name: 'Instagram', icon: 'fab fa-instagram' },
  { value: 'google', name: 'Google Ads', icon: 'fab fa-google' },
  { value: 'linkedin', name: 'LinkedIn', icon: 'fab fa-linkedin' },
  { value: 'twitter', name: 'Twitter', icon: 'fab fa-twitter' }
]

const timelineOptions = [
  {
    value: 'urgent',
    title: 'Urgent (1-2 weeks)',
    description: 'Quick launch with immediate results focus',
    icon: 'fas fa-rocket'
  },
  {
    value: 'standard',
    title: 'Standard (1-3 months)',
    description: 'Balanced approach with steady growth',
    icon: 'fas fa-calendar-alt'
  },
  {
    value: 'longterm',
    title: 'Long-term (3+ months)',
    description: 'Strategic approach for sustained growth',
    icon: 'fas fa-chess'
  }
]

// Generated strategies
const generatedStrategies = ref([])
const generationProgress = reactive({
  dataAnalysis: false,
  competitorResearch: false,
  strategyGeneration: false,
  riskAssessment: false
})

// Computed properties
const canProceedToNextStep = computed(() => {
  switch (currentStep.value) {
    case 0:
      return preferences.primaryPriority && preferences.budgetFlexibility && preferences.timeline
    case 1:
      return generatedStrategies.value.length > 0
    case 2:
      return selectedStrategies.value.length > 0
    default:
      return true
  }
})

// Methods
const getRiskDescription = (riskLevel: number) => {
  if (riskLevel <= 3) return 'Conservative approach with proven strategies and minimal risk'
  if (riskLevel <= 6) return 'Balanced approach mixing proven and innovative strategies'
  if (riskLevel <= 8) return 'Aggressive approach with higher potential returns and risks'
  return 'Very aggressive approach with experimental strategies and high risk/reward'
}

const generateStrategies = async () => {
  isGenerating.value = true
  
  try {
    // Simulate generation progress
    setTimeout(() => { generationProgress.dataAnalysis = true }, 1000)
    setTimeout(() => { generationProgress.competitorResearch = true }, 2000)
    setTimeout(() => { generationProgress.strategyGeneration = true }, 3000)
    setTimeout(() => { generationProgress.riskAssessment = true }, 4000)
    
    const strategies = await aiService.generateAlternativeStrategies({
      originalPlan: props.originalPlan,
      preferences,
      marketData: true,
      competitorAnalysis: true
    })
    
    generatedStrategies.value = strategies
    showNotification(`Generated ${strategies.length} alternative strategies`, 'success')
  } catch (error) {
    showNotification('Failed to generate strategies', 'error')
    console.error('Strategy generation failed:', error)
  } finally {
    isGenerating.value = false
  }
}

const selectStrategyForComparison = (strategy: any) => {
  if (!selectedStrategies.value.includes(strategy.id)) {
    selectedStrategies.value.push(strategy.id)
  }
  if (currentStep.value === 1) {
    nextStep()
  }
}

const toggleStrategySelection = (strategyId: string) => {
  const index = selectedStrategies.value.indexOf(strategyId)
  if (index > -1) {
    selectedStrategies.value.splice(index, 1)
  } else {
    if (selectedStrategies.value.length < 3) {
      selectedStrategies.value.push(strategyId)
    } else {
      showNotification('You can compare up to 3 strategies at once', 'warning')
    }
  }
}

const getStrategyById = (id: string) => {
  return generatedStrategies.value.find(s => s.id === id)
}

const exportComparison = async () => {
  try {
    const comparisonData = {
      strategies: selectedStrategies.value.map(id => getStrategyById(id)),
      preferences,
      originalPlan: props.originalPlan
    }
    
    await aiService.exportStrategyComparison(comparisonData)
    showNotification('Comparison exported successfully', 'success')
  } catch (error) {
    showNotification('Failed to export comparison', 'error')
  }
}

const selectStrategy = () => {
  if (selectedStrategies.value.length === 1) {
    const selectedStrategy = getStrategyById(selectedStrategies.value[0])
    props.onComplete(selectedStrategy)
  } else {
    showNotification('Please select exactly one strategy to proceed', 'warning')
  }
}

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const nextStep = () => {
  if (currentStep.value < steps.length - 1 && canProceedToNextStep.value) {
    currentStep.value++
  }
}

const formatNumber = (num: number) => {
  return new Intl.NumberFormat().format(num)
}

// Initialize wizard
onMounted(() => {
  // Set default preferences based on original plan
  if (props.originalPlan.objective) {
    const objectiveMap = {
      'conversions': 'conversions',
      'sales': 'roi',
      'traffic': 'reach',
      'engagement': 'engagement',
      'awareness': 'brand'
    }
    preferences.primaryPriority = objectiveMap[props.originalPlan.objective] || 'roi'
  }
})
</script>

<style scoped>
.generate-alternative-wizard {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.wizard-header {
  text-align: center;
  margin-bottom: 2rem;
}

.wizard-header h2 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.wizard-header p {
  color: #7f8c8d;
  margin-bottom: 2rem;
}

.wizard-progress {
  margin-bottom: 2rem;
}

.progress-steps {
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 2rem;
  opacity: 0.5;
  transition: opacity 0.3s;
}

.progress-step.active,
.progress-step.completed {
  opacity: 1;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.progress-step.active .step-number {
  background: #007bff;
  color: white;
}

.progress-step.completed .step-number {
  background: #28a745;
  color: white;
}

.progress-bar {
  height: 4px;
  background: #e9ecef;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #007bff;
  transition: width 0.3s;
}

.wizard-content {
  min-height: 600px;
  margin-bottom: 2rem;
}

.wizard-step {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.step-header {
  text-align: center;
  margin-bottom: 2rem;
}

.step-header h3 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.preferences-section {
  max-width: 800px;
  margin: 0 auto;
}

.form-group {
  margin-bottom: 2rem;
}

.form-group label {
  display: block;
  margin-bottom: 1rem;
  font-weight: 600;
  color: #2c3e50;
  font-size: 1.1rem;
}

.priority-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.priority-option {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.priority-option:hover {
  border-color: #007bff;
  transform: translateY(-2px);
}

.priority-option.selected {
  border-color: #007bff;
  background: #f8f9fa;
}

.priority-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #e3f2fd;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
}

.priority-icon i {
  font-size: 1.5rem;
  color: #1976d2;
}

.priority-content h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.priority-content p {
  margin: 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.risk-slider {
  margin: 1rem 0;
}

.range-input {
  width: 100%;
  margin-bottom: 1rem;
}

.risk-labels {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.risk-label {
  font-size: 0.875rem;
  color: #6c757d;
}

.risk-value {
  font-weight: bold;
  color: #2c3e50;
}

.risk-description {
  margin-top: 0.5rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 4px;
}

.risk-description p {
  margin: 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.budget-flexibility {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.flexibility-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.flexibility-option input[type="radio"] {
  margin: 0;
}

.flexibility-option label {
  margin: 0;
  cursor: pointer;
  font-weight: normal;
}

.platform-preferences {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.platform-preference {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 6px;
}

.platform-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.platform-info i {
  font-size: 1.25rem;
}

.platform-preference .form-control {
  width: 150px;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.timeline-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.timeline-option {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.timeline-option:hover {
  border-color: #007bff;
  transform: translateY(-2px);
}

.timeline-option.selected {
  border-color: #007bff;
  background: #f8f9fa;
}

.timeline-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e8f5e8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
}

.timeline-icon i {
  color: #28a745;
}

.timeline-content h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.timeline-content p {
  margin: 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.generation-loading {
  text-align: center;
  padding: 3rem;
}

.loading-animation {
  margin-bottom: 2rem;
}

.ai-brain-icon {
  margin-bottom: 1rem;
  color: #007bff;
}

.generation-loading h3 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.generation-loading p {
  color: #6c757d;
  margin-bottom: 2rem;
}

.progress-dots {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.progress-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #007bff;
  animation: pulse 1.5s infinite;
}

.progress-dots span:nth-child(2) {
  animation-delay: 0.5s;
}

.progress-dots span:nth-child(3) {
  animation-delay: 1s;
}

@keyframes pulse {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

.generation-status {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 300px;
  margin: 0 auto;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-radius: 4px;
  opacity: 0.5;
  transition: opacity 0.3s;
}

.status-item.completed {
  opacity: 1;
  background: #d4edda;
  color: #155724;
}

.status-item i {
  font-size: 0.875rem;
}

.strategies-generated {
  text-align: center;
}

.generation-summary {
  margin-bottom: 2rem;
}

.generation-summary h4 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.strategies-preview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.strategy-preview-card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s;
  text-align: left;
}

.strategy-preview-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  border-color: #007bff;
}

.strategy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.strategy-header h5 {
  margin: 0;
  color: #2c3e50;
}

.strategy-score {
  text-align: right;
}

.score-value {
  font-weight: bold;
  color: #28a745;
  font-size: 0.875rem;
}

.score-bar {
  width: 60px;
  height: 4px;
  background: #e9ecef;
  border-radius: 2px;
  overflow: hidden;
  margin-top: 0.25rem;
}

.score-fill {
  height: 100%;
  background: #28a745;
  transition: width 0.3s;
}

.strategy-highlights {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.highlight-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.highlight-item i {
  width: 16px;
  color: #007bff;
}

.strategy-risk {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.risk-label {
  font-size: 0.875rem;
  color: #6c757d;
}

.risk-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: bold;
}

.risk-badge.low {
  background: #d4edda;
  color: #155724;
}

.risk-badge.medium {
  background: #fff3cd;
  color: #856404;
}

.risk-badge.high {
  background: #f8d7da;
  color: #721c24;
}

.comparison-section {
  max-width: 1200px;
  margin: 0 auto;
}

.strategy-selector {
  margin-bottom: 2rem;
}

.strategy-selector h4 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.selector-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.strategy-selector-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.strategy-selector-item:hover {
  border-color: #007bff;
}

.strategy-selector-item.selected {
  border-color: #007bff;
  background: #f8f9fa;
}

.selector-checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid #ddd;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
}

.strategy-selector-item.selected .selector-checkbox {
  background: #007bff;
  border-color: #007bff;
  color: white;
}

.selector-content h5 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.selector-content p {
  margin: 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.comparison-table {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.table-header {
  display: grid;
  grid-template-columns: 200px repeat(auto-fit, minmax(200px, 1fr));
  background: #f8f9fa;
  border-bottom: 1px solid #ddd;
}

.metric-column,
.strategy-column {
  padding: 1rem;
  font-weight: bold;
  color: #2c3e50;
  border-right: 1px solid #ddd;
}

.strategy-column:last-child {
  border-right: none;
}

.table-body {
  display: flex;
  flex-direction: column;
}

.table-row {
  display: grid;
  grid-template-columns: 200px repeat(auto-fit, minmax(200px, 1fr));
  border-bottom: 1px solid #eee;
}

.table-row:last-child {
  border-bottom: none;
}

.metric-cell,
.value-cell {
  padding: 1rem;
  border-right: 1px solid #eee;
  display: flex;
  align-items: center;
}

.value-cell:last-child {
  border-right: none;
}

.metric-cell {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
}

.metric-cell i {
  margin-right: 0.5rem;
  color: #007bff;
}

.roi-value {
  font-weight: bold;
  color: #28a745;
  margin-right: 0.5rem;
}

.roi-bar {
  flex: 1;
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}

.roi-fill {
  height: 100%;
  background: #28a745;
  transition: width 0.3s;
}

.platform-distribution {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.platform-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.risk-assessment {
  margin-bottom: 2rem;
}

.risk-assessment h4 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.risk-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.risk-card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1.5rem;
}

.risk-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.risk-card-header h5 {
  margin: 0;
  color: #2c3e50;
}

.overall-risk {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: bold;
}

.risk-factors {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.risk-factor {
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 6px;
}

.factor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.factor-name {
  font-weight: 600;
  color: #2c3e50;
}

.factor-score {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: bold;
}

.factor-score.low {
  background: #d4edda;
  color: #155724;
}

.factor-score.medium {
  background: #fff3cd;
  color: #856404;
}

.factor-score.high {
  background: #f8d7da;
  color: #721c24;
}

.factor-description {
  font-size: 0.875rem;
  color: #6c757d;
  margin-bottom: 0.5rem;
}

.factor-mitigation {
  font-size: 0.875rem;
  color: #28a745;
  font-style: italic;
}

.performance-predictions {
  margin-bottom: 2rem;
}

.performance-predictions h4 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.predictions-chart {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  text-align: center;
}

.predictions-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.prediction-summary {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1.5rem;
}

.prediction-summary h5 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
}

.prediction-metrics {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-label {
  font-size: 0.875rem;
  color: #6c757d;
}

.metric-value {
  font-weight: bold;
  color: #2c3e50;
}

.wizard-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-top: 1px solid #ddd;
}

.nav-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #0056b3;
}

.btn-success {
  background: #28a745;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #1e7e34;
}

.btn-outline-primary {
  background: transparent;
  color: #007bff;
  border: 1px solid #007bff;
}

.btn-outline-primary:hover:not(:disabled) {
  background: #007bff;
  color: white;
}

.btn-outline-secondary {
  background: transparent;
  color: #6c757d;
  border: 1px solid #6c757d;
}

.btn-outline-secondary:hover:not(:disabled) {
  background: #6c757d;
  color: white;
}
</style>


