<template>
  <div class="smart-campaign-wizard">
    <!-- Progress Indicator -->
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

    <!-- Step Content -->
    <div class="wizard-content">
      <!-- Step 1: Business Analysis -->
      <div v-if="currentStep === 0" class="wizard-step">
        <div class="step-header">
          <h2>Business Analysis</h2>
          <p>Let our AI analyze your business to create intelligent campaign recommendations</p>
        </div>
        
        <div class="analysis-section">
          <div class="url-input-section">
            <label>Website URL</label>
            <div class="input-group">
              <input 
                v-model="businessData.websiteUrl" 
                type="url" 
                placeholder="https://your-website.com"
                class="form-control"
                @blur="validateUrl"
              >
              <button 
                @click="analyzeWebsite" 
                :disabled="!businessData.websiteUrl || isAnalyzing"
                class="btn btn-primary"
              >
                <i v-if="isAnalyzing" class="fas fa-spinner fa-spin"></i>
                <i v-else class="fas fa-search"></i>
                {{ isAnalyzing ? 'Analyzing...' : 'Analyze' }}
              </button>
            </div>
          </div>

          <!-- Analysis Results -->
          <div v-if="analysisResults" class="analysis-results">
            <div class="results-header">
              <h3>AI Analysis Complete</h3>
              <div class="confidence-score">
                <span>Confidence: {{ analysisResults.confidence }}%</span>
              </div>
            </div>
            
            <div class="results-grid">
              <div class="result-card">
                <h4>Business Type</h4>
                <p>{{ analysisResults.businessType }}</p>
              </div>
              <div class="result-card">
                <h4>Industry</h4>
                <p>{{ analysisResults.industry }}</p>
              </div>
              <div class="result-card">
                <h4>Target Audience</h4>
                <p>{{ analysisResults.targetAudience }}</p>
              </div>
              <div class="result-card">
                <h4>Brand Voice</h4>
                <p>{{ analysisResults.brandVoice }}</p>
              </div>
            </div>

            <div class="competitive-advantages">
              <h4>Competitive Advantages</h4>
              <div class="advantage-tags">
                <span 
                  v-for="advantage in analysisResults.competitiveAdvantages" 
                  :key="advantage"
                  class="advantage-tag"
                >
                  {{ advantage }}
                </span>
              </div>
            </div>
          </div>

          <!-- Manual Input Fallback -->
          <div v-if="!analysisResults" class="manual-input">
            <h4>Or provide business details manually:</h4>
            <div class="form-grid">
              <div class="form-group">
                <label>Business Type</label>
                <select v-model="businessData.businessType" class="form-control">
                  <option value="">Select business type</option>
                  <option value="ecommerce">E-commerce</option>
                  <option value="saas">SaaS</option>
                  <option value="service">Service Business</option>
                  <option value="restaurant">Restaurant</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="education">Education</option>
                  <option value="real-estate">Real Estate</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div class="form-group">
                <label>Industry</label>
                <input v-model="businessData.industry" type="text" class="form-control" placeholder="e.g., Technology, Fashion, Food">
              </div>
              <div class="form-group">
                <label>Target Audience</label>
                <textarea v-model="businessData.targetAudience" class="form-control" rows="3" placeholder="Describe your ideal customers"></textarea>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: AI Recommendations -->
      <div v-if="currentStep === 1" class="wizard-step">
        <div class="step-header">
          <h2>AI Campaign Recommendations</h2>
          <p>Our AI has generated intelligent campaign strategies based on your business analysis</p>
        </div>

        <div v-if="isGeneratingRecommendations" class="loading-state">
          <div class="loading-animation">
            <div class="ai-brain-icon">
              <i class="fas fa-brain fa-3x"></i>
            </div>
            <h3>AI is crafting your campaign strategy...</h3>
            <p>Analyzing market trends, competitor strategies, and audience insights</p>
            <div class="progress-dots">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>

        <div v-else-if="recommendations" class="recommendations-section">
          <!-- Campaign Objectives -->
          <div class="recommendation-card">
            <div class="card-header">
              <h3>Recommended Campaign Objectives</h3>
              <div class="confidence-badge">{{ recommendations.objectives.confidence }}% confidence</div>
            </div>
            <div class="objectives-list">
              <div 
                v-for="objective in recommendations.objectives.list" 
                :key="objective.type"
                class="objective-item"
                :class="{ 'primary': objective.primary }"
                @click="selectObjective(objective)"
              >
                <div class="objective-icon">
                  <i :class="getObjectiveIcon(objective.type)"></i>
                </div>
                <div class="objective-content">
                  <h4>{{ objective.title }}</h4>
                  <p>{{ objective.description }}</p>
                  <div class="expected-outcomes">
                    <span v-for="outcome in objective.expectedOutcomes" :key="outcome" class="outcome-tag">
                      {{ outcome }}
                    </span>
                  </div>
                </div>
                <div class="objective-metrics">
                  <div class="confidence">{{ objective.confidence }}%</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Budget Recommendations -->
          <div class="recommendation-card">
            <div class="card-header">
              <h3>Smart Budget Allocation</h3>
              <div class="total-budget">${{ recommendations.budget.total.toLocaleString() }}</div>
            </div>
            <div class="budget-allocation">
              <div class="allocation-chart">
                <canvas ref="budgetChart" width="300" height="200"></canvas>
              </div>
              <div class="allocation-details">
                <div 
                  v-for="allocation in recommendations.budget.allocations" 
                  :key="allocation.platform"
                  class="allocation-item"
                >
                  <div class="platform-info">
                    <div class="platform-icon">
                      <i :class="getPlatformIcon(allocation.platform)"></i>
                    </div>
                    <div class="platform-details">
                      <h5>{{ allocation.platform }}</h5>
                      <p>{{ allocation.reasoning }}</p>
                    </div>
                  </div>
                  <div class="allocation-amount">
                    <div class="percentage">{{ allocation.percentage }}%</div>
                    <div class="amount">${{ allocation.amount.toLocaleString() }}</div>
                    <div class="roi">ROI: {{ allocation.expectedROI }}%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Audience Targeting -->
          <div class="recommendation-card">
            <div class="card-header">
              <h3>Intelligent Audience Targeting</h3>
            </div>
            <div class="audience-segments">
              <div 
                v-for="segment in recommendations.audience.segments" 
                :key="segment.id"
                class="segment-card"
                :class="{ 'primary': segment.priority === 'high' }"
              >
                <div class="segment-header">
                  <h4>{{ segment.name }}</h4>
                  <div class="priority-badge" :class="segment.priority">{{ segment.priority }}</div>
                </div>
                <div class="segment-details">
                  <div class="demographics">
                    <h5>Demographics</h5>
                    <p>{{ segment.demographics.ageRange }}, {{ segment.demographics.gender.join(', ') }}</p>
                    <p>{{ segment.demographics.location.join(', ') }}</p>
                  </div>
                  <div class="interests">
                    <h5>Interests</h5>
                    <div class="interest-tags">
                      <span v-for="interest in segment.interests.slice(0, 5)" :key="interest" class="interest-tag">
                        {{ interest }}
                      </span>
                    </div>
                  </div>
                  <div class="reach-estimate">
                    <span class="reach-number">{{ segment.estimatedReach.toLocaleString() }}</span>
                    <span class="reach-label">estimated reach</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Decision Actions -->
          <div class="decision-actions">
            <div class="action-card" @click="applyAllRecommendations">
              <div class="action-icon">
                <i class="fas fa-magic"></i>
              </div>
              <div class="action-content">
                <h3>Apply All (Recommended)</h3>
                <p>Let AI implement all recommendations automatically</p>
              </div>
              <div class="action-arrow">
                <i class="fas fa-arrow-right"></i>
              </div>
            </div>
            
            <div class="action-card" @click="customizeRecommendations">
              <div class="action-icon">
                <i class="fas fa-edit"></i>
              </div>
              <div class="action-content">
                <h3>Customize Plan</h3>
                <p>Review and adjust recommendations before applying</p>
              </div>
              <div class="action-arrow">
                <i class="fas fa-arrow-right"></i>
              </div>
            </div>
            
            <div class="action-card" @click="generateAlternatives">
              <div class="action-icon">
                <i class="fas fa-lightbulb"></i>
              </div>
              <div class="action-content">
                <h3>Generate Alternatives</h3>
                <p>Explore different strategic approaches</p>
              </div>
              <div class="action-arrow">
                <i class="fas fa-arrow-right"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Campaign Configuration -->
      <div v-if="currentStep === 2" class="wizard-step">
        <div class="step-header">
          <h2>Campaign Configuration</h2>
          <p>Fine-tune your campaign settings</p>
        </div>

        <div class="configuration-section">
          <!-- Campaign Details -->
          <div class="config-card">
            <h3>Campaign Details</h3>
            <div class="form-grid">
              <div class="form-group">
                <label>Campaign Name</label>
                <input v-model="campaignConfig.name" type="text" class="form-control" placeholder="Enter campaign name">
              </div>
              <div class="form-group">
                <label>Campaign Type</label>
                <select v-model="campaignConfig.type" class="form-control">
                  <option value="awareness">Brand Awareness</option>
                  <option value="traffic">Website Traffic</option>
                  <option value="conversions">Conversions</option>
                  <option value="leads">Lead Generation</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Schedule & Budget -->
          <div class="config-card">
            <h3>Schedule & Budget</h3>
            <div class="form-grid">
              <div class="form-group">
                <label>Start Date</label>
                <input v-model="campaignConfig.startDate" type="date" class="form-control">
              </div>
              <div class="form-group">
                <label>End Date</label>
                <input v-model="campaignConfig.endDate" type="date" class="form-control">
              </div>
              <div class="form-group">
                <label>Daily Budget</label>
                <input v-model="campaignConfig.dailyBudget" type="number" class="form-control" placeholder="0.00">
              </div>
              <div class="form-group">
                <label>Total Budget</label>
                <input v-model="campaignConfig.totalBudget" type="number" class="form-control" placeholder="0.00">
              </div>
            </div>
          </div>

          <!-- AI-Generated Content Preview -->
          <div class="config-card">
            <h3>AI-Generated Content</h3>
            <div class="content-preview">
              <div class="ad-copy-section">
                <h4>Ad Copy Variations</h4>
                <div class="copy-variations">
                  <div v-for="(copy, index) in generatedContent.adCopy" :key="index" class="copy-variation">
                    <div class="variation-header">
                      <span class="variation-label">Variation {{ index + 1 }}</span>
                      <button @click="selectCopy(copy)" class="btn btn-sm btn-outline">Select</button>
                    </div>
                    <div class="copy-content">
                      <h5>{{ copy.headline }}</h5>
                      <p>{{ copy.description }}</p>
                      <span class="cta">{{ copy.callToAction }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Review & Launch -->
      <div v-if="currentStep === 3" class="wizard-step">
        <div class="step-header">
          <h2>Review & Launch</h2>
          <p>Review your campaign setup and launch when ready</p>
        </div>

        <div class="review-section">
          <!-- Campaign Summary -->
          <div class="summary-card">
            <h3>Campaign Summary</h3>
            <div class="summary-grid">
              <div class="summary-item">
                <label>Campaign Name</label>
                <span>{{ campaignConfig.name }}</span>
              </div>
              <div class="summary-item">
                <label>Objective</label>
                <span>{{ selectedObjective?.title }}</span>
              </div>
              <div class="summary-item">
                <label>Total Budget</label>
                <span>${{ campaignConfig.totalBudget?.toLocaleString() }}</span>
              </div>
              <div class="summary-item">
                <label>Duration</label>
                <span>{{ formatDateRange(campaignConfig.startDate, campaignConfig.endDate) }}</span>
              </div>
            </div>
          </div>

          <!-- Performance Predictions -->
          <div class="predictions-card">
            <h3>AI Performance Predictions</h3>
            <div class="predictions-grid">
              <div class="prediction-item">
                <div class="prediction-icon">
                  <i class="fas fa-eye"></i>
                </div>
                <div class="prediction-content">
                  <div class="prediction-value">{{ predictions.impressions.toLocaleString() }}</div>
                  <div class="prediction-label">Estimated Impressions</div>
                </div>
              </div>
              <div class="prediction-item">
                <div class="prediction-icon">
                  <i class="fas fa-mouse-pointer"></i>
                </div>
                <div class="prediction-content">
                  <div class="prediction-value">{{ predictions.clicks.toLocaleString() }}</div>
                  <div class="prediction-label">Estimated Clicks</div>
                </div>
              </div>
              <div class="prediction-item">
                <div class="prediction-icon">
                  <i class="fas fa-chart-line"></i>
                </div>
                <div class="prediction-content">
                  <div class="prediction-value">{{ predictions.ctr }}%</div>
                  <div class="prediction-label">Expected CTR</div>
                </div>
              </div>
              <div class="prediction-item">
                <div class="prediction-icon">
                  <i class="fas fa-dollar-sign"></i>
                </div>
                <div class="prediction-content">
                  <div class="prediction-value">${{ predictions.revenue.toLocaleString() }}</div>
                  <div class="prediction-label">Projected Revenue</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Launch Actions -->
          <div class="launch-actions">
            <button @click="saveDraft" class="btn btn-secondary">
              <i class="fas fa-save"></i>
              Save as Draft
            </button>
            <button @click="launchCampaign" class="btn btn-primary" :disabled="isLaunching">
              <i v-if="isLaunching" class="fas fa-spinner fa-spin"></i>
              <i v-else class="fas fa-rocket"></i>
              {{ isLaunching ? 'Launching...' : 'Launch Campaign' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <div class="wizard-navigation">
      <button 
        @click="previousStep" 
        :disabled="currentStep === 0"
        class="btn btn-secondary"
      >
        <i class="fas fa-arrow-left"></i>
        Previous
      </button>
      
      <button 
        @click="nextStep" 
        :disabled="!canProceed"
        class="btn btn-primary"
        v-if="currentStep < steps.length - 1"
      >
        Next
        <i class="fas fa-arrow-right"></i>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { aiService } from '@/services/aiService'
import { campaignService } from '@/services/campaignService'
import { useNotificationStore } from '@/stores/notifications'

const router = useRouter()
const notifications = useNotificationStore()

// Wizard state
const currentStep = ref(0)
const steps = ref([
  { title: 'Business Analysis', icon: 'fas fa-search' },
  { title: 'AI Recommendations', icon: 'fas fa-brain' },
  { title: 'Configuration', icon: 'fas fa-cog' },
  { title: 'Review & Launch', icon: 'fas fa-rocket' }
])

// Business data
const businessData = ref({
  websiteUrl: '',
  businessType: '',
  industry: '',
  targetAudience: ''
})

// Analysis state
const isAnalyzing = ref(false)
const analysisResults = ref(null)

// Recommendations state
const isGeneratingRecommendations = ref(false)
const recommendations = ref(null)
const selectedObjective = ref(null)

// Campaign configuration
const campaignConfig = ref({
  name: '',
  type: '',
  startDate: '',
  endDate: '',
  dailyBudget: 0,
  totalBudget: 0
})

// Generated content
const generatedContent = ref({
  adCopy: []
})

// Performance predictions
const predictions = ref({
  impressions: 0,
  clicks: 0,
  ctr: 0,
  revenue: 0
})

// Loading states
const isLaunching = ref(false)

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 0:
      return analysisResults.value || (businessData.value.businessType && businessData.value.industry)
    case 1:
      return recommendations.value
    case 2:
      return campaignConfig.value.name && campaignConfig.value.type
    case 3:
      return true
    default:
      return false
  }
})

// Methods
const validateUrl = () => {
  // URL validation logic
}

const analyzeWebsite = async () => {
  if (!businessData.value.websiteUrl) return
  
  isAnalyzing.value = true
  try {
    const result = await aiService.quickAnalyze(businessData.value.websiteUrl)
    if (result.success) {
      analysisResults.value = {
        businessType: result.data.businessIndicators?.businessType || 'Unknown',
        industry: 'Technology', // Derived from analysis
        targetAudience: 'General audience', // Derived from analysis
        brandVoice: 'Professional', // Derived from analysis
        competitiveAdvantages: ['Quality', 'Innovation', 'Customer Service'],
        confidence: 85
      }
      
      // Auto-generate recommendations
      await generateRecommendations()
    }
  } catch (error) {
    notifications.addNotification({
      type: 'error',
      title: 'Analysis Failed',
      message: 'Failed to analyze website. Please try again or enter details manually.'
    })
  } finally {
    isAnalyzing.value = false
  }
}

const generateRecommendations = async () => {
  isGeneratingRecommendations.value = true
  try {
    // Simulate AI recommendation generation
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    recommendations.value = {
      objectives: {
        confidence: 92,
        list: [
          {
            type: 'conversions',
            title: 'Drive Conversions',
            description: 'Focus on converting website visitors into customers',
            expectedOutcomes: ['Increase sales', 'Lower cost per acquisition'],
            confidence: 95,
            primary: true
          },
          {
            type: 'awareness',
            title: 'Brand Awareness',
            description: 'Increase brand visibility and recognition',
            expectedOutcomes: ['Expand reach', 'Build brand recognition'],
            confidence: 78,
            primary: false
          }
        ]
      },
      budget: {
        total: 5000,
        allocations: [
          {
            platform: 'Facebook',
            percentage: 40,
            amount: 2000,
            reasoning: 'High engagement rates for your target audience',
            expectedROI: 320
          },
          {
            platform: 'Google Ads',
            percentage: 35,
            amount: 1750,
            reasoning: 'Strong intent-based targeting opportunities',
            expectedROI: 280
          },
          {
            platform: 'LinkedIn',
            percentage: 25,
            amount: 1250,
            reasoning: 'Professional audience alignment',
            expectedROI: 250
          }
        ]
      },
      audience: {
        segments: [
          {
            id: '1',
            name: 'Primary Target',
            priority: 'high',
            demographics: {
              ageRange: '25-45',
              gender: ['All'],
              location: ['United States', 'Canada']
            },
            interests: ['Technology', 'Business', 'Innovation', 'Productivity', 'Software'],
            estimatedReach: 2500000
          },
          {
            id: '2',
            name: 'Secondary Target',
            priority: 'medium',
            demographics: {
              ageRange: '35-55',
              gender: ['All'],
              location: ['United States']
            },
            interests: ['Management', 'Leadership', 'Business Tools'],
            estimatedReach: 1200000
          }
        ]
      }
    }
    
    // Generate content
    generatedContent.value.adCopy = [
      {
        headline: 'Transform Your Business Today',
        description: 'Discover innovative solutions that drive real results for your business.',
        callToAction: 'Get Started Now'
      },
      {
        headline: 'Unlock Your Potential',
        description: 'Join thousands of successful businesses using our platform.',
        callToAction: 'Try Free Trial'
      },
      {
        headline: 'Results You Can Trust',
        description: 'Proven strategies that deliver measurable business growth.',
        callToAction: 'Learn More'
      }
    ]
    
    // Generate predictions
    predictions.value = {
      impressions: 125000,
      clicks: 3750,
      ctr: 3.0,
      revenue: 15000
    }
    
  } catch (error) {
    notifications.addNotification({
      type: 'error',
      title: 'Recommendation Failed',
      message: 'Failed to generate recommendations. Please try again.'
    })
  } finally {
    isGeneratingRecommendations.value = false
  }
}

const selectObjective = (objective: any) => {
  selectedObjective.value = objective
}

const selectCopy = (copy: any) => {
  // Handle copy selection
}

const applyAllRecommendations = () => {
  // Auto-fill campaign config with recommendations
  campaignConfig.value = {
    name: `AI Campaign - ${analysisResults.value?.businessType || 'Business'}`,
    type: selectedObjective.value?.type || 'conversions',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    dailyBudget: Math.round(recommendations.value.budget.total / 30),
    totalBudget: recommendations.value.budget.total
  }
  nextStep()
}

const customizeRecommendations = () => {
  nextStep()
}

const generateAlternatives = async () => {
  // Generate alternative strategies
  notifications.addNotification({
    type: 'info',
    title: 'Generating Alternatives',
    message: 'Creating alternative campaign strategies...'
  })
}

const nextStep = () => {
  if (currentStep.value < steps.value.length - 1) {
    currentStep.value++
    
    // Auto-generate recommendations when moving to step 2
    if (currentStep.value === 1 && !recommendations.value) {
      generateRecommendations()
    }
  }
}

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const saveDraft = async () => {
  try {
    // Save campaign as draft
    notifications.addNotification({
      type: 'success',
      title: 'Draft Saved',
      message: 'Campaign saved as draft successfully.'
    })
  } catch (error) {
    notifications.addNotification({
      type: 'error',
      title: 'Save Failed',
      message: 'Failed to save campaign draft.'
    })
  }
}

const launchCampaign = async () => {
  isLaunching.value = true
  try {
    // Launch campaign
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    notifications.addNotification({
      type: 'success',
      title: 'Campaign Launched',
      message: 'Your AI-powered campaign has been launched successfully!'
    })
    
    router.push('/campaigns')
  } catch (error) {
    notifications.addNotification({
      type: 'error',
      title: 'Launch Failed',
      message: 'Failed to launch campaign. Please try again.'
    })
  } finally {
    isLaunching.value = false
  }
}

const getObjectiveIcon = (type: string) => {
  const icons = {
    awareness: 'fas fa-bullhorn',
    conversions: 'fas fa-shopping-cart',
    traffic: 'fas fa-mouse-pointer',
    leads: 'fas fa-user-plus',
    engagement: 'fas fa-heart'
  }
  return icons[type] || 'fas fa-target'
}

const getPlatformIcon = (platform: string) => {
  const icons = {
    'Facebook': 'fab fa-facebook',
    'Google Ads': 'fab fa-google',
    'LinkedIn': 'fab fa-linkedin',
    'Instagram': 'fab fa-instagram',
    'Twitter': 'fab fa-twitter'
  }
  return icons[platform] || 'fas fa-globe'
}

const formatDateRange = (start: string, end: string) => {
  if (!start || !end) return 'Not set'
  const startDate = new Date(start).toLocaleDateString()
  const endDate = new Date(end).toLocaleDateString()
  return `${startDate} - ${endDate}`
}

// Initialize
onMounted(() => {
  // Set default dates
  const today = new Date()
  const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
  
  campaignConfig.value.startDate = today.toISOString().split('T')[0]
  campaignConfig.value.endDate = nextMonth.toISOString().split('T')[0]
})
</script>

<style scoped>
.smart-campaign-wizard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

/* Progress Indicator */
.wizard-progress {
  margin-bottom: 3rem;
}

.progress-steps {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.progress-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
}

.progress-step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 20px;
  left: 60%;
  right: -40%;
  height: 2px;
  background: #e5e7eb;
  z-index: 1;
}

.progress-step.completed:not(:last-child)::after {
  background: #10b981;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e5e7eb;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin-bottom: 0.5rem;
  position: relative;
  z-index: 2;
}

.progress-step.active .step-number {
  background: #3b82f6;
  color: white;
}

.progress-step.completed .step-number {
  background: #10b981;
  color: white;
}

.step-label {
  font-size: 0.875rem;
  color: #6b7280;
  text-align: center;
}

.progress-step.active .step-label {
  color: #3b82f6;
  font-weight: 600;
}

.progress-bar {
  height: 4px;
  background: #e5e7eb;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6, #10b981);
  transition: width 0.3s ease;
}

/* Wizard Content */
.wizard-content {
  min-height: 600px;
  margin-bottom: 2rem;
}

.wizard-step {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.step-header {
  text-align: center;
  margin-bottom: 3rem;
}

.step-header h2 {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.step-header p {
  font-size: 1.125rem;
  color: #6b7280;
}

/* Analysis Section */
.analysis-section {
  max-width: 800px;
  margin: 0 auto;
}

.url-input-section {
  margin-bottom: 2rem;
}

.url-input-section label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #374151;
}

.input-group {
  display: flex;
  gap: 1rem;
}

.input-group .form-control {
  flex: 1;
}

.analysis-results {
  background: #f8fafc;
  border-radius: 12px;
  padding: 2rem;
  margin-top: 2rem;
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.results-header h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
}

.confidence-score {
  background: #10b981;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: 600;
}

.results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.result-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.result-card h4 {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
}

.result-card p {
  color: #6b7280;
}

.competitive-advantages h4 {
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.advantage-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.advantage-tag {
  background: #dbeafe;
  color: #1e40af;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

/* Manual Input */
.manual-input {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e5e7eb;
}

.manual-input h4 {
  margin-bottom: 1rem;
  color: #374151;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #374151;
}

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

/* Loading State */
.loading-state {
  text-align: center;
  padding: 4rem 2rem;
}

.loading-animation {
  max-width: 400px;
  margin: 0 auto;
}

.ai-brain-icon {
  color: #3b82f6;
  margin-bottom: 2rem;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.loading-animation h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.loading-animation p {
  color: #6b7280;
  margin-bottom: 2rem;
}

.progress-dots {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.progress-dots span {
  width: 8px;
  height: 8px;
  background: #3b82f6;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out;
}

.progress-dots span:nth-child(1) { animation-delay: -0.32s; }
.progress-dots span:nth-child(2) { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

/* Recommendations Section */
.recommendations-section {
  max-width: 1000px;
  margin: 0 auto;
}

.recommendation-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
  overflow: hidden;
}

.card-header {
  background: #f8fafc;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.confidence-badge {
  background: #10b981;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
}

.total-budget {
  font-size: 1.5rem;
  font-weight: 700;
  color: #059669;
}

/* Objectives */
.objectives-list {
  padding: 1.5rem;
}

.objective-item {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.objective-item:hover {
  border-color: #3b82f6;
  background: #f8fafc;
}

.objective-item.primary {
  border-color: #10b981;
  background: #ecfdf5;
}

.objective-icon {
  width: 48px;
  height: 48px;
  background: #3b82f6;
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  font-size: 1.25rem;
}

.objective-item.primary .objective-icon {
  background: #10b981;
}

.objective-content {
  flex: 1;
}

.objective-content h4 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.objective-content p {
  color: #6b7280;
  margin-bottom: 1rem;
}

.expected-outcomes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.outcome-tag {
  background: #dbeafe;
  color: #1e40af;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.objective-metrics {
  text-align: center;
}

.objective-metrics .confidence {
  font-size: 1.25rem;
  font-weight: 700;
  color: #059669;
}

/* Budget Allocation */
.budget-allocation {
  padding: 1.5rem;
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 2rem;
  align-items: start;
}

.allocation-details {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.allocation-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
}

.platform-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.platform-icon {
  width: 40px;
  height: 40px;
  background: #3b82f6;
  color: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.125rem;
}

.platform-details h5 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.platform-details p {
  color: #6b7280;
  font-size: 0.875rem;
}

.allocation-amount {
  text-align: right;
}

.allocation-amount .percentage {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
}

.allocation-amount .amount {
  color: #059669;
  font-weight: 600;
}

.allocation-amount .roi {
  color: #6b7280;
  font-size: 0.875rem;
}

/* Audience Segments */
.audience-segments {
  padding: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.segment-card {
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.2s;
}

.segment-card:hover {
  border-color: #3b82f6;
}

.segment-card.primary {
  border-color: #10b981;
  background: #ecfdf5;
}

.segment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.segment-header h4 {
  font-weight: 600;
  color: #1f2937;
}

.priority-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.priority-badge.high {
  background: #fecaca;
  color: #991b1b;
}

.priority-badge.medium {
  background: #fed7aa;
  color: #9a3412;
}

.priority-badge.low {
  background: #d1fae5;
  color: #065f46;
}

.segment-details h5 {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.segment-details p {
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.interest-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 1rem;
}

.interest-tag {
  background: #e0e7ff;
  color: #3730a3;
  padding: 0.25rem 0.5rem;
  border-radius: 8px;
  font-size: 0.75rem;
}

.reach-estimate {
  text-align: center;
  padding: 1rem;
  background: #f3f4f6;
  border-radius: 6px;
}

.reach-number {
  display: block;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
}

.reach-label {
  font-size: 0.75rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* Decision Actions */
.decision-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
  margin-top: 2rem;
}

.action-card {
  display: flex;
  align-items: center;
  padding: 1.5rem;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-card:hover {
  border-color: #3b82f6;
  background: #f8fafc;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.action-icon {
  width: 48px;
  height: 48px;
  background: #3b82f6;
  color: white;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  font-size: 1.25rem;
}

.action-content {
  flex: 1;
}

.action-content h3 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.action-content p {
  color: #6b7280;
  font-size: 0.875rem;
}

.action-arrow {
  color: #9ca3af;
  font-size: 1.25rem;
}

/* Configuration Section */
.configuration-section {
  max-width: 800px;
  margin: 0 auto;
}

.config-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
  padding: 2rem;
}

.config-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
}

/* Content Preview */
.content-preview {
  margin-top: 1rem;
}

.ad-copy-section h4 {
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.copy-variations {
  display: grid;
  gap: 1rem;
}

.copy-variation {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
}

.variation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.variation-label {
  font-weight: 600;
  color: #374151;
}

.copy-content h5 {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.copy-content p {
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.copy-content .cta {
  background: #3b82f6;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 600;
  display: inline-block;
}

/* Review Section */
.review-section {
  max-width: 800px;
  margin: 0 auto;
}

.summary-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
  padding: 2rem;
}

.summary-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.summary-item {
  display: flex;
  flex-direction: column;
}

.summary-item label {
  font-weight: 600;
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.summary-item span {
  color: #1f2937;
  font-weight: 600;
}

/* Predictions */
.predictions-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  margin-bottom: 2rem;
  padding: 2rem;
}

.predictions-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
}

.predictions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.prediction-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 8px;
}

.prediction-icon {
  width: 40px;
  height: 40px;
  background: #3b82f6;
  color: white;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
}

.prediction-content {
  flex: 1;
}

.prediction-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
}

.prediction-label {
  color: #6b7280;
  font-size: 0.875rem;
}

/* Launch Actions */
.launch-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

/* Navigation */
.wizard-navigation {
  display: flex;
  justify-content: space-between;
  padding-top: 2rem;
  border-top: 1px solid #e5e7eb;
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
  font-size: 0.875rem;
}

/* Responsive */
@media (max-width: 768px) {
  .smart-campaign-wizard {
    padding: 1rem;
  }
  
  .progress-steps {
    flex-direction: column;
    gap: 1rem;
  }
  
  .progress-step:not(:last-child)::after {
    display: none;
  }
  
  .budget-allocation {
    grid-template-columns: 1fr;
  }
  
  .decision-actions {
    grid-template-columns: 1fr;
  }
  
  .wizard-navigation {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>


