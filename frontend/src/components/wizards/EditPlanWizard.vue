<template>
  <div class="edit-plan-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2>Edit Campaign Plan</h2>
      <p>Modify your campaign strategy with AI-powered impact predictions</p>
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
      <!-- Step 1: Campaign Overview & Objectives -->
      <div v-if="currentStep === 0" class="wizard-step">
        <div class="step-header">
          <h3>Campaign Overview & Objectives</h3>
          <p>Review and modify your campaign's core objectives and settings</p>
        </div>

        <div class="edit-section">
          <!-- Campaign Name -->
          <div class="form-group">
            <label>Campaign Name</label>
            <input 
              v-model="editedPlan.campaignName" 
              type="text" 
              class="form-control"
              @input="onFieldChange('campaignName', $event.target.value)"
            >
            <div v-if="impactPredictions.campaignName" class="ai-impact">
              <i class="fas fa-brain"></i>
              <span>{{ impactPredictions.campaignName.message }}</span>
              <div class="impact-score" :class="impactPredictions.campaignName.impact">
                {{ impactPredictions.campaignName.score }}%
              </div>
            </div>
          </div>

          <!-- Campaign Objective -->
          <div class="form-group">
            <label>Primary Objective</label>
            <select 
              v-model="editedPlan.objective" 
              class="form-control"
              @change="onFieldChange('objective', $event.target.value)"
            >
              <option value="awareness">Brand Awareness</option>
              <option value="traffic">Website Traffic</option>
              <option value="engagement">Engagement</option>
              <option value="leads">Lead Generation</option>
              <option value="conversions">Conversions</option>
              <option value="sales">Sales</option>
            </select>
            <div v-if="impactPredictions.objective" class="ai-impact">
              <i class="fas fa-brain"></i>
              <span>{{ impactPredictions.objective.message }}</span>
              <div class="impact-score" :class="impactPredictions.objective.impact">
                {{ impactPredictions.objective.score }}%
              </div>
            </div>
          </div>

          <!-- Budget -->
          <div class="form-group">
            <label>Total Budget</label>
            <div class="budget-input">
              <span class="currency">$</span>
              <input 
                v-model.number="editedPlan.budget" 
                type="number" 
                class="form-control"
                min="1"
                @input="onFieldChange('budget', $event.target.value)"
              >
            </div>
            <div v-if="impactPredictions.budget" class="ai-impact">
              <i class="fas fa-brain"></i>
              <span>{{ impactPredictions.budget.message }}</span>
              <div class="impact-score" :class="impactPredictions.budget.impact">
                {{ impactPredictions.budget.score }}%
              </div>
            </div>
          </div>

          <!-- Campaign Duration -->
          <div class="form-group">
            <label>Campaign Duration</label>
            <div class="duration-inputs">
              <input 
                v-model="editedPlan.startDate" 
                type="date" 
                class="form-control"
                @change="onFieldChange('startDate', $event.target.value)"
              >
              <span class="to">to</span>
              <input 
                v-model="editedPlan.endDate" 
                type="date" 
                class="form-control"
                @change="onFieldChange('endDate', $event.target.value)"
              >
            </div>
            <div v-if="impactPredictions.duration" class="ai-impact">
              <i class="fas fa-brain"></i>
              <span>{{ impactPredictions.duration.message }}</span>
              <div class="impact-score" :class="impactPredictions.duration.impact">
                {{ impactPredictions.duration.score }}%
              </div>
            </div>
          </div>
        </div>

        <!-- AI Recommendations Panel -->
        <div class="ai-recommendations-panel">
          <h4>AI Recommendations</h4>
          <div class="recommendations-list">
            <div 
              v-for="recommendation in currentRecommendations" 
              :key="recommendation.id"
              class="recommendation-item"
              @click="applyRecommendation(recommendation)"
            >
              <div class="recommendation-icon">
                <i :class="recommendation.icon"></i>
              </div>
              <div class="recommendation-content">
                <h5>{{ recommendation.title }}</h5>
                <p>{{ recommendation.description }}</p>
                <div class="expected-impact">
                  <span class="impact-label">Expected Impact:</span>
                  <span class="impact-value" :class="recommendation.impactLevel">
                    {{ recommendation.expectedImpact }}
                  </span>
                </div>
              </div>
              <div class="recommendation-action">
                <button class="btn btn-sm btn-outline-primary">Apply</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: Audience & Targeting -->
      <div v-if="currentStep === 1" class="wizard-step">
        <div class="step-header">
          <h3>Audience & Targeting</h3>
          <p>Refine your target audience with AI-powered insights</p>
        </div>

        <div class="edit-section">
          <!-- Demographics -->
          <div class="form-group">
            <label>Age Range</label>
            <div class="age-range-slider">
              <input 
                v-model.number="editedPlan.demographics.ageMin" 
                type="range" 
                min="18" 
                max="65" 
                class="range-input"
                @input="onFieldChange('ageRange', [$event.target.value, editedPlan.demographics.ageMax])"
              >
              <input 
                v-model.number="editedPlan.demographics.ageMax" 
                type="range" 
                min="18" 
                max="65" 
                class="range-input"
                @input="onFieldChange('ageRange', [editedPlan.demographics.ageMin, $event.target.value])"
              >
              <div class="range-values">
                <span>{{ editedPlan.demographics.ageMin }}</span>
                <span>{{ editedPlan.demographics.ageMax }}</span>
              </div>
            </div>
            <div v-if="impactPredictions.ageRange" class="ai-impact">
              <i class="fas fa-brain"></i>
              <span>{{ impactPredictions.ageRange.message }}</span>
              <div class="impact-score" :class="impactPredictions.ageRange.impact">
                {{ impactPredictions.ageRange.score }}%
              </div>
            </div>
          </div>

          <!-- Gender -->
          <div class="form-group">
            <label>Gender</label>
            <div class="gender-options">
              <label class="checkbox-label">
                <input 
                  v-model="editedPlan.demographics.gender" 
                  type="checkbox" 
                  value="male"
                  @change="onFieldChange('gender', editedPlan.demographics.gender)"
                >
                <span>Male</span>
              </label>
              <label class="checkbox-label">
                <input 
                  v-model="editedPlan.demographics.gender" 
                  type="checkbox" 
                  value="female"
                  @change="onFieldChange('gender', editedPlan.demographics.gender)"
                >
                <span>Female</span>
              </label>
              <label class="checkbox-label">
                <input 
                  v-model="editedPlan.demographics.gender" 
                  type="checkbox" 
                  value="all"
                  @change="onFieldChange('gender', editedPlan.demographics.gender)"
                >
                <span>All</span>
              </label>
            </div>
          </div>

          <!-- Interests -->
          <div class="form-group">
            <label>Interests & Behaviors</label>
            <div class="interests-input">
              <input 
                v-model="newInterest" 
                type="text" 
                class="form-control" 
                placeholder="Add interest or behavior"
                @keyup.enter="addInterest"
              >
              <button @click="addInterest" class="btn btn-primary">Add</button>
            </div>
            <div class="interests-tags">
              <span 
                v-for="(interest, index) in editedPlan.demographics.interests" 
                :key="index"
                class="interest-tag"
              >
                {{ interest }}
                <i @click="removeInterest(index)" class="fas fa-times"></i>
              </span>
            </div>
            <div v-if="impactPredictions.interests" class="ai-impact">
              <i class="fas fa-brain"></i>
              <span>{{ impactPredictions.interests.message }}</span>
              <div class="impact-score" :class="impactPredictions.interests.impact">
                {{ impactPredictions.interests.score }}%
              </div>
            </div>
          </div>

          <!-- Locations -->
          <div class="form-group">
            <label>Geographic Targeting</label>
            <div class="location-input">
              <input 
                v-model="newLocation" 
                type="text" 
                class="form-control" 
                placeholder="Add city, state, or country"
                @keyup.enter="addLocation"
              >
              <button @click="addLocation" class="btn btn-primary">Add</button>
            </div>
            <div class="location-tags">
              <span 
                v-for="(location, index) in editedPlan.demographics.locations" 
                :key="index"
                class="location-tag"
              >
                {{ location }}
                <i @click="removeLocation(index)" class="fas fa-times"></i>
              </span>
            </div>
          </div>
        </div>

        <!-- Audience Insights Panel -->
        <div class="audience-insights-panel">
          <h4>AI Audience Insights</h4>
          <div class="insights-grid">
            <div class="insight-card">
              <h5>Estimated Reach</h5>
              <div class="insight-value">{{ formatNumber(audienceInsights.estimatedReach) }}</div>
              <div class="insight-trend" :class="audienceInsights.reachTrend">
                <i :class="audienceInsights.reachTrend === 'up' ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                {{ audienceInsights.reachChange }}%
              </div>
            </div>
            <div class="insight-card">
              <h5>Competition Level</h5>
              <div class="insight-value">{{ audienceInsights.competitionLevel }}</div>
              <div class="competition-bar">
                <div class="competition-fill" :style="{ width: audienceInsights.competitionScore + '%' }"></div>
              </div>
            </div>
            <div class="insight-card">
              <h5>Engagement Potential</h5>
              <div class="insight-value">{{ audienceInsights.engagementPotential }}</div>
              <div class="engagement-score">{{ audienceInsights.engagementScore }}/10</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Budget & Platform Distribution -->
      <div v-if="currentStep === 2" class="wizard-step">
        <div class="step-header">
          <h3>Budget & Platform Distribution</h3>
          <p>Optimize your budget allocation across platforms with AI recommendations</p>
        </div>

        <div class="edit-section">
          <!-- Platform Budget Allocation -->
          <div class="platform-allocation">
            <h4>Platform Budget Distribution</h4>
            <div class="allocation-controls">
              <div 
                v-for="platform in editedPlan.platforms" 
                :key="platform.name"
                class="platform-control"
              >
                <div class="platform-header">
                  <div class="platform-info">
                    <i :class="platform.icon"></i>
                    <span class="platform-name">{{ platform.name }}</span>
                  </div>
                  <div class="platform-budget">
                    ${{ formatNumber(platform.budget) }}
                  </div>
                </div>
                <div class="platform-slider">
                  <input 
                    v-model.number="platform.percentage" 
                    type="range" 
                    min="0" 
                    max="100" 
                    class="range-input"
                    @input="updatePlatformBudget(platform)"
                  >
                  <div class="percentage-display">{{ platform.percentage }}%</div>
                </div>
                <div v-if="platform.aiRecommendation" class="platform-recommendation">
                  <i class="fas fa-lightbulb"></i>
                  <span>{{ platform.aiRecommendation }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Budget Optimization Suggestions -->
          <div class="optimization-suggestions">
            <h4>AI Budget Optimization</h4>
            <div class="suggestions-list">
              <div 
                v-for="suggestion in budgetSuggestions" 
                :key="suggestion.id"
                class="suggestion-item"
                @click="applySuggestion(suggestion)"
              >
                <div class="suggestion-icon">
                  <i :class="suggestion.icon"></i>
                </div>
                <div class="suggestion-content">
                  <h5>{{ suggestion.title }}</h5>
                  <p>{{ suggestion.description }}</p>
                  <div class="expected-improvement">
                    <span class="improvement-label">Expected Improvement:</span>
                    <span class="improvement-value">{{ suggestion.expectedImprovement }}</span>
                  </div>
                </div>
                <div class="suggestion-action">
                  <button class="btn btn-sm btn-success">Apply</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Performance Predictions -->
        <div class="performance-predictions">
          <h4>Performance Predictions</h4>
          <div class="predictions-grid">
            <div class="prediction-card">
              <h5>Estimated Reach</h5>
              <div class="prediction-value">{{ formatNumber(performancePredictions.reach) }}</div>
              <div class="prediction-range">
                {{ formatNumber(performancePredictions.reachMin) }} - {{ formatNumber(performancePredictions.reachMax) }}
              </div>
            </div>
            <div class="prediction-card">
              <h5>Expected CTR</h5>
              <div class="prediction-value">{{ performancePredictions.ctr }}%</div>
              <div class="prediction-confidence">{{ performancePredictions.ctrConfidence }}% confidence</div>
            </div>
            <div class="prediction-card">
              <h5>Projected ROI</h5>
              <div class="prediction-value">{{ performancePredictions.roi }}%</div>
              <div class="prediction-trend" :class="performancePredictions.roiTrend">
                <i :class="performancePredictions.roiTrend === 'positive' ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
                {{ performancePredictions.roiChange }}%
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
          @click="saveProgress" 
          :disabled="isSaving"
          class="btn btn-outline-primary"
        >
          <i v-if="isSaving" class="fas fa-spinner fa-spin"></i>
          <i v-else class="fas fa-save"></i>
          {{ isSaving ? 'Saving...' : 'Save Progress' }}
        </button>
      </div>
      
      <button 
        v-if="currentStep < steps.length - 1"
        @click="nextStep" 
        class="btn btn-primary"
      >
        Next
        <i class="fas fa-arrow-right"></i>
      </button>
      
      <button 
        v-else
        @click="finishEditing" 
        :disabled="isFinishing"
        class="btn btn-success"
      >
        <i v-if="isFinishing" class="fas fa-spinner fa-spin"></i>
        <i v-else class="fas fa-check"></i>
        {{ isFinishing ? 'Applying Changes...' : 'Finish Editing' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { aiService } from '@/services/aiService'
import { useNotifications } from '@/composables/useNotifications'

interface EditPlanWizardProps {
  originalPlan: any
  onComplete: (editedPlan: any) => void
  onCancel: () => void
}

const props = defineProps<EditPlanWizardProps>()
const { showNotification } = useNotifications()

// Wizard state
const currentStep = ref(0)
const isSaving = ref(false)
const isFinishing = ref(false)

const steps = [
  { title: 'Overview', icon: 'fas fa-info-circle' },
  { title: 'Audience', icon: 'fas fa-users' },
  { title: 'Budget', icon: 'fas fa-dollar-sign' }
]

// Edited plan data
const editedPlan = reactive({
  ...JSON.parse(JSON.stringify(props.originalPlan)),
  demographics: {
    ageMin: 25,
    ageMax: 45,
    gender: ['all'],
    interests: [],
    locations: [],
    ...props.originalPlan.demographics
  },
  platforms: [
    { name: 'Facebook', icon: 'fab fa-facebook', percentage: 40, budget: 0, aiRecommendation: '' },
    { name: 'Instagram', icon: 'fab fa-instagram', percentage: 30, budget: 0, aiRecommendation: '' },
    { name: 'Google Ads', icon: 'fab fa-google', percentage: 30, budget: 0, aiRecommendation: '' }
  ]
})

// AI predictions and recommendations
const impactPredictions = ref({})
const currentRecommendations = ref([])
const audienceInsights = ref({
  estimatedReach: 0,
  reachTrend: 'up',
  reachChange: 0,
  competitionLevel: 'Medium',
  competitionScore: 60,
  engagementPotential: 'High',
  engagementScore: 8
})
const budgetSuggestions = ref([])
const performancePredictions = ref({
  reach: 0,
  reachMin: 0,
  reachMax: 0,
  ctr: 0,
  ctrConfidence: 0,
  roi: 0,
  roiTrend: 'positive',
  roiChange: 0
})

// Form inputs
const newInterest = ref('')
const newLocation = ref('')

// Methods
const onFieldChange = async (field: string, value: any) => {
  try {
    // Get AI impact prediction for this change
    const prediction = await aiService.predictImpact({
      field,
      value,
      currentPlan: editedPlan,
      originalPlan: props.originalPlan
    })
    
    impactPredictions.value[field] = prediction
    
    // Update recommendations based on changes
    await updateRecommendations()
  } catch (error) {
    console.error('Failed to get impact prediction:', error)
  }
}

const updateRecommendations = async () => {
  try {
    const recommendations = await aiService.getEditRecommendations({
      editedPlan,
      originalPlan: props.originalPlan,
      currentStep: currentStep.value
    })
    
    currentRecommendations.value = recommendations
  } catch (error) {
    console.error('Failed to update recommendations:', error)
  }
}

const applyRecommendation = (recommendation: any) => {
  // Apply the recommendation to the edited plan
  Object.assign(editedPlan, recommendation.changes)
  showNotification('Recommendation applied successfully', 'success')
  updateRecommendations()
}

const addInterest = () => {
  if (newInterest.value.trim()) {
    editedPlan.demographics.interests.push(newInterest.value.trim())
    newInterest.value = ''
    onFieldChange('interests', editedPlan.demographics.interests)
  }
}

const removeInterest = (index: number) => {
  editedPlan.demographics.interests.splice(index, 1)
  onFieldChange('interests', editedPlan.demographics.interests)
}

const addLocation = () => {
  if (newLocation.value.trim()) {
    editedPlan.demographics.locations.push(newLocation.value.trim())
    newLocation.value = ''
    onFieldChange('locations', editedPlan.demographics.locations)
  }
}

const removeLocation = (index: number) => {
  editedPlan.demographics.locations.splice(index, 1)
  onFieldChange('locations', editedPlan.demographics.locations)
}

const updatePlatformBudget = (platform: any) => {
  platform.budget = (editedPlan.budget * platform.percentage) / 100
  onFieldChange('platformDistribution', editedPlan.platforms)
}

const applySuggestion = (suggestion: any) => {
  // Apply budget optimization suggestion
  Object.assign(editedPlan, suggestion.changes)
  showNotification('Budget optimization applied', 'success')
  updatePerformancePredictions()
}

const updatePerformancePredictions = async () => {
  try {
    const predictions = await aiService.predictPerformance(editedPlan)
    performancePredictions.value = predictions
  } catch (error) {
    console.error('Failed to update performance predictions:', error)
  }
}

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const nextStep = () => {
  if (currentStep.value < steps.length - 1) {
    currentStep.value++
  }
}

const saveProgress = async () => {
  isSaving.value = true
  try {
    await aiService.saveEditProgress({
      planId: props.originalPlan.id,
      editedPlan,
      currentStep: currentStep.value
    })
    showNotification('Progress saved successfully', 'success')
  } catch (error) {
    showNotification('Failed to save progress', 'error')
  } finally {
    isSaving.value = false
  }
}

const finishEditing = async () => {
  isFinishing.value = true
  try {
    const finalPlan = await aiService.finalizeEditedPlan(editedPlan)
    props.onComplete(finalPlan)
    showNotification('Campaign plan updated successfully', 'success')
  } catch (error) {
    showNotification('Failed to update campaign plan', 'error')
  } finally {
    isFinishing.value = false
  }
}

const formatNumber = (num: number) => {
  return new Intl.NumberFormat().format(num)
}

// Initialize wizard
onMounted(async () => {
  // Update platform budgets based on total budget
  editedPlan.platforms.forEach(platform => {
    platform.budget = (editedPlan.budget * platform.percentage) / 100
  })
  
  // Load initial recommendations and predictions
  await updateRecommendations()
  await updatePerformancePredictions()
})

// Watch for step changes to update recommendations
watch(currentStep, () => {
  updateRecommendations()
})
</script>

<style scoped>
.edit-plan-wizard {
  max-width: 1200px;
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

.edit-section {
  margin-bottom: 2rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
}

.form-control {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.ai-impact {
  display: flex;
  align-items: center;
  margin-top: 0.5rem;
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 4px;
  font-size: 0.875rem;
}

.ai-impact i {
  color: #007bff;
  margin-right: 0.5rem;
}

.impact-score {
  margin-left: auto;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-weight: bold;
  font-size: 0.75rem;
}

.impact-score.positive {
  background: #d4edda;
  color: #155724;
}

.impact-score.negative {
  background: #f8d7da;
  color: #721c24;
}

.impact-score.neutral {
  background: #fff3cd;
  color: #856404;
}

.budget-input {
  display: flex;
  align-items: center;
}

.currency {
  padding: 0.75rem;
  background: #e9ecef;
  border: 1px solid #ddd;
  border-right: none;
  border-radius: 4px 0 0 4px;
}

.budget-input .form-control {
  border-radius: 0 4px 4px 0;
}

.duration-inputs {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.duration-inputs .to {
  color: #6c757d;
}

.ai-recommendations-panel {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  margin-top: 2rem;
}

.ai-recommendations-panel h4 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.recommendation-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: white;
  border-radius: 6px;
  margin-bottom: 1rem;
  cursor: pointer;
  transition: transform 0.2s;
}

.recommendation-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.recommendation-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e3f2fd;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
}

.recommendation-icon i {
  color: #1976d2;
}

.recommendation-content {
  flex: 1;
}

.recommendation-content h5 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.recommendation-content p {
  margin: 0 0 0.5rem 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.expected-impact {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.impact-label {
  font-size: 0.75rem;
  color: #6c757d;
}

.impact-value {
  font-size: 0.75rem;
  font-weight: bold;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
}

.impact-value.high {
  background: #d4edda;
  color: #155724;
}

.impact-value.medium {
  background: #fff3cd;
  color: #856404;
}

.impact-value.low {
  background: #f8d7da;
  color: #721c24;
}

.age-range-slider {
  position: relative;
  margin: 1rem 0;
}

.range-input {
  width: 100%;
  margin-bottom: 0.5rem;
}

.range-values {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  color: #6c757d;
}

.gender-options {
  display: flex;
  gap: 1rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.interests-input,
.location-input {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.interests-tags,
.location-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.interest-tag,
.location-tag {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 16px;
  font-size: 0.875rem;
}

.interest-tag i,
.location-tag i {
  cursor: pointer;
  opacity: 0.7;
}

.interest-tag i:hover,
.location-tag i:hover {
  opacity: 1;
}

.audience-insights-panel {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  margin-top: 2rem;
}

.insights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.insight-card {
  background: white;
  padding: 1rem;
  border-radius: 6px;
  text-align: center;
}

.insight-card h5 {
  margin: 0 0 0.5rem 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.insight-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.insight-trend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  font-size: 0.875rem;
}

.insight-trend.up {
  color: #28a745;
}

.insight-trend.down {
  color: #dc3545;
}

.competition-bar {
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}

.competition-fill {
  height: 100%;
  background: #ffc107;
  transition: width 0.3s;
}

.engagement-score {
  font-size: 0.875rem;
  color: #6c757d;
}

.platform-allocation {
  margin-bottom: 2rem;
}

.platform-control {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.platform-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.platform-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.platform-info i {
  font-size: 1.25rem;
}

.platform-name {
  font-weight: 600;
  color: #2c3e50;
}

.platform-budget {
  font-weight: bold;
  color: #28a745;
}

.platform-slider {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.platform-slider .range-input {
  flex: 1;
}

.percentage-display {
  min-width: 50px;
  text-align: center;
  font-weight: bold;
  color: #2c3e50;
}

.platform-recommendation {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.5rem;
  background: #fff3cd;
  border-radius: 4px;
  font-size: 0.875rem;
  color: #856404;
}

.optimization-suggestions {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.suggestion-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: white;
  border-radius: 6px;
  margin-bottom: 1rem;
  cursor: pointer;
  transition: transform 0.2s;
}

.suggestion-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.suggestion-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e8f5e8;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
}

.suggestion-icon i {
  color: #28a745;
}

.suggestion-content {
  flex: 1;
}

.expected-improvement {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.improvement-label {
  font-size: 0.75rem;
  color: #6c757d;
}

.improvement-value {
  font-size: 0.75rem;
  font-weight: bold;
  color: #28a745;
}

.performance-predictions {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
}

.predictions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.prediction-card {
  background: white;
  padding: 1rem;
  border-radius: 6px;
  text-align: center;
}

.prediction-card h5 {
  margin: 0 0 0.5rem 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.prediction-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.prediction-range {
  font-size: 0.875rem;
  color: #6c757d;
}

.prediction-confidence {
  font-size: 0.875rem;
  color: #6c757d;
}

.prediction-trend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  font-size: 0.875rem;
}

.prediction-trend.positive {
  color: #28a745;
}

.prediction-trend.negative {
  color: #dc3545;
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

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}
</style>


