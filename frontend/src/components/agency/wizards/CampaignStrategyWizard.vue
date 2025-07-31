<template>
  <div class="campaign-strategy-wizard">
    <!-- Header -->
    <div class="wizard-header">
      <h2 class="text-2xl font-bold text-gray-900">Campaign Strategy Wizard</h2>
      <p class="text-gray-600 mt-2">Create a comprehensive campaign strategy for your client</p>
    </div>

    <!-- Progress Bar -->
    <div class="progress-bar mb-8">
      <div class="flex justify-between items-center">
        <div v-for="(step, index) in steps" :key="index" 
             class="flex items-center" 
             :class="{ 'flex-1': index < steps.length - 1 }">
          <div class="step-indicator" 
               :class="{
                 'completed': index < currentStep,
                 'active': index === currentStep,
                 'pending': index > currentStep
               }">
            <span v-if="index < currentStep" class="checkmark">✓</span>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <span class="step-label">{{ step.title }}</span>
          <div v-if="index < steps.length - 1" class="step-connector"></div>
        </div>
      </div>
    </div>

    <!-- Step Content -->
    <div class="step-content">
      <!-- Step 1: Campaign Objectives -->
      <div v-if="currentStep === 0" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Campaign Objectives</h3>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Primary Objective</label>
            <select v-model="formData.primaryObjective" class="form-select">
              <option value="">Select primary objective</option>
              <option v-for="objective in objectives" :key="objective.value" :value="objective.value">
                {{ objective.label }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Campaign Type</label>
            <select v-model="formData.campaignType" class="form-select">
              <option value="">Select campaign type</option>
              <option v-for="type in campaignTypes" :key="type.value" :value="type.value">
                {{ type.label }}
              </option>
            </select>
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Target KPIs</label>
            <div class="kpi-grid">
              <div v-for="kpi in kpis" :key="kpi.key" class="kpi-item">
                <input type="checkbox" 
                       :id="kpi.key" 
                       v-model="formData.targetKPIs" 
                       :value="kpi.key" 
                       class="kpi-checkbox">
                <label :for="kpi.key" class="kpi-label">
                  <span class="kpi-name">{{ kpi.name }}</span>
                  <span class="kpi-description">{{ kpi.description }}</span>
                </label>
              </div>
            </div>
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Campaign Description</label>
            <textarea v-model="formData.description" 
                      class="form-textarea" 
                      rows="4" 
                      placeholder="Describe the campaign goals and strategy..."></textarea>
          </div>
        </div>
      </div>

      <!-- Step 2: Target Audience -->
      <div v-if="currentStep === 1" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Target Audience</h3>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Age Range</label>
            <div class="age-range-inputs">
              <input type="number" 
                     v-model="formData.audience.ageMin" 
                     class="form-input" 
                     placeholder="Min age" 
                     min="13" 
                     max="65">
              <span class="range-separator">to</span>
              <input type="number" 
                     v-model="formData.audience.ageMax" 
                     class="form-input" 
                     placeholder="Max age" 
                     min="13" 
                     max="65">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Gender</label>
            <select v-model="formData.audience.gender" class="form-select">
              <option value="all">All</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Locations</label>
            <div class="location-selector">
              <input type="text" 
                     v-model="locationInput" 
                     @keyup.enter="addLocation" 
                     class="form-input" 
                     placeholder="Add location...">
              <button @click="addLocation" class="add-btn">Add</button>
            </div>
            <div class="selected-locations">
              <span v-for="(location, index) in formData.audience.locations" 
                    :key="index" 
                    class="location-tag">
                {{ location }}
                <button @click="removeLocation(index)" class="remove-btn">×</button>
              </span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Interests</label>
            <div class="interests-selector">
              <div class="interest-categories">
                <div v-for="category in interestCategories" :key="category.name" class="category-group">
                  <h4 class="category-title">{{ category.name }}</h4>
                  <div class="interests-grid">
                    <label v-for="interest in category.interests" :key="interest" class="interest-item">
                      <input type="checkbox" 
                             v-model="formData.audience.interests" 
                             :value="interest" 
                             class="interest-checkbox">
                      <span class="interest-label">{{ interest }}</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Custom Audiences</label>
            <div class="custom-audiences">
              <div v-for="audience in customAudiences" :key="audience.id" class="audience-option">
                <input type="checkbox" 
                       :id="audience.id" 
                       v-model="formData.audience.customAudiences" 
                       :value="audience.id" 
                       class="audience-checkbox">
                <label :for="audience.id" class="audience-label">
                  <span class="audience-name">{{ audience.name }}</span>
                  <span class="audience-size">{{ audience.size }} people</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Budget & Timeline -->
      <div v-if="currentStep === 2" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Budget & Timeline</h3>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Total Budget</label>
            <div class="budget-input">
              <span class="currency-symbol">$</span>
              <input type="number" 
                     v-model="formData.budget.total" 
                     class="form-input" 
                     placeholder="0.00" 
                     step="0.01">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Budget Type</label>
            <select v-model="formData.budget.type" class="form-select">
              <option value="daily">Daily Budget</option>
              <option value="lifetime">Lifetime Budget</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Start Date</label>
            <input type="date" 
                   v-model="formData.timeline.startDate" 
                   class="form-input">
          </div>

          <div class="form-group">
            <label class="form-label">End Date</label>
            <input type="date" 
                   v-model="formData.timeline.endDate" 
                   class="form-input">
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Platform Budget Allocation</label>
            <div class="platform-allocation">
              <div v-for="platform in platforms" :key="platform.key" class="platform-item">
                <div class="platform-info">
                  <span class="platform-name">{{ platform.name }}</span>
                  <span class="platform-percentage">{{ getPlatformPercentage(platform.key) }}%</span>
                </div>
                <input type="range" 
                       v-model="formData.budget.platformAllocation[platform.key]" 
                       class="platform-slider" 
                       min="0" 
                       max="100" 
                       @input="updateAllocation">
                <div class="platform-amount">
                  ${{ getPlatformAmount(platform.key) }}
                </div>
              </div>
            </div>
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Bidding Strategy</label>
            <div class="bidding-options">
              <label v-for="strategy in biddingStrategies" :key="strategy.value" class="bidding-option">
                <input type="radio" 
                       v-model="formData.budget.biddingStrategy" 
                       :value="strategy.value" 
                       class="bidding-radio">
                <div class="bidding-content">
                  <span class="bidding-name">{{ strategy.name }}</span>
                  <span class="bidding-description">{{ strategy.description }}</span>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Creative Strategy -->
      <div v-if="currentStep === 3" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Creative Strategy</h3>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Creative Format</label>
            <div class="format-options">
              <label v-for="format in creativeFormats" :key="format.value" class="format-option">
                <input type="checkbox" 
                       v-model="formData.creative.formats" 
                       :value="format.value" 
                       class="format-checkbox">
                <div class="format-content">
                  <span class="format-name">{{ format.name }}</span>
                  <span class="format-description">{{ format.description }}</span>
                </div>
              </label>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Brand Guidelines</label>
            <div class="brand-guidelines">
              <div class="guideline-item">
                <label class="guideline-label">Primary Color</label>
                <input type="color" 
                       v-model="formData.creative.brandGuidelines.primaryColor" 
                       class="color-input">
              </div>
              <div class="guideline-item">
                <label class="guideline-label">Secondary Color</label>
                <input type="color" 
                       v-model="formData.creative.brandGuidelines.secondaryColor" 
                       class="color-input">
              </div>
              <div class="guideline-item">
                <label class="guideline-label">Font Family</label>
                <select v-model="formData.creative.brandGuidelines.fontFamily" class="form-select">
                  <option value="Arial">Arial</option>
                  <option value="Helvetica">Helvetica</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Verdana">Verdana</option>
                </select>
              </div>
            </div>
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Key Messages</label>
            <div class="key-messages">
              <div v-for="(message, index) in formData.creative.keyMessages" :key="index" class="message-item">
                <input type="text" 
                       v-model="formData.creative.keyMessages[index]" 
                       class="form-input" 
                       placeholder="Enter key message...">
                <button @click="removeMessage(index)" class="remove-btn">Remove</button>
              </div>
              <button @click="addMessage" class="add-message-btn">Add Message</button>
            </div>
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Call-to-Action Options</label>
            <div class="cta-options">
              <label v-for="cta in ctaOptions" :key="cta.value" class="cta-option">
                <input type="checkbox" 
                       v-model="formData.creative.callToActions" 
                       :value="cta.value" 
                       class="cta-checkbox">
                <span class="cta-label">{{ cta.label }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 5: Review & Launch -->
      <div v-if="currentStep === 4" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Review & Launch</h3>
        
        <div class="strategy-summary">
          <div class="summary-section">
            <h4 class="summary-title">Campaign Overview</h4>
            <div class="summary-content">
              <div class="summary-item">
                <span class="summary-label">Objective:</span>
                <span class="summary-value">{{ getObjectiveLabel(formData.primaryObjective) }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Type:</span>
                <span class="summary-value">{{ getCampaignTypeLabel(formData.campaignType) }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Budget:</span>
                <span class="summary-value">${{ formData.budget.total }} ({{ formData.budget.type }})</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Duration:</span>
                <span class="summary-value">{{ formatDateRange() }}</span>
              </div>
            </div>
          </div>

          <div class="summary-section">
            <h4 class="summary-title">Target Audience</h4>
            <div class="summary-content">
              <div class="summary-item">
                <span class="summary-label">Age:</span>
                <span class="summary-value">{{ formData.audience.ageMin }} - {{ formData.audience.ageMax }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Gender:</span>
                <span class="summary-value">{{ formData.audience.gender }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Locations:</span>
                <span class="summary-value">{{ formData.audience.locations.join(', ') }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Interests:</span>
                <span class="summary-value">{{ formData.audience.interests.length }} selected</span>
              </div>
            </div>
          </div>

          <div class="summary-section">
            <h4 class="summary-title">Platform Allocation</h4>
            <div class="summary-content">
              <div v-for="platform in platforms" :key="platform.key" class="summary-item">
                <span class="summary-label">{{ platform.name }}:</span>
                <span class="summary-value">
                  {{ getPlatformPercentage(platform.key) }}% (${{ getPlatformAmount(platform.key) }})
                </span>
              </div>
            </div>
          </div>

          <div class="launch-checklist">
            <h4 class="checklist-title">Pre-Launch Checklist</h4>
            <div class="checklist-items">
              <label v-for="item in launchChecklist" :key="item.id" class="checklist-item">
                <input type="checkbox" 
                       v-model="item.completed" 
                       class="checklist-checkbox">
                <span class="checklist-label">{{ item.label }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <div class="wizard-navigation">
      <button @click="previousStep" 
              :disabled="currentStep === 0" 
              class="nav-btn secondary">
        Previous
      </button>
      
      <div class="nav-spacer"></div>
      
      <button v-if="currentStep < steps.length - 1" 
              @click="nextStep" 
              :disabled="!canProceed" 
              class="nav-btn primary">
        Next
      </button>
      
      <button v-else 
              @click="launchCampaign" 
              :disabled="!canLaunch" 
              class="nav-btn success">
        Launch Campaign
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CampaignStrategyWizard',
  data() {
    return {
      currentStep: 0,
      locationInput: '',
      steps: [
        { title: 'Objectives', key: 'objectives' },
        { title: 'Audience', key: 'audience' },
        { title: 'Budget', key: 'budget' },
        { title: 'Creative', key: 'creative' },
        { title: 'Review', key: 'review' }
      ],
      formData: {
        primaryObjective: '',
        campaignType: '',
        targetKPIs: [],
        description: '',
        audience: {
          ageMin: 18,
          ageMax: 65,
          gender: 'all',
          locations: [],
          interests: [],
          customAudiences: []
        },
        budget: {
          total: 0,
          type: 'daily',
          platformAllocation: {
            facebook: 40,
            instagram: 30,
            google: 20,
            tiktok: 10
          },
          biddingStrategy: 'automatic'
        },
        timeline: {
          startDate: '',
          endDate: ''
        },
        creative: {
          formats: [],
          brandGuidelines: {
            primaryColor: '#007bff',
            secondaryColor: '#6c757d',
            fontFamily: 'Arial'
          },
          keyMessages: [''],
          callToActions: []
        }
      },
      objectives: [
        { value: 'awareness', label: 'Brand Awareness' },
        { value: 'traffic', label: 'Website Traffic' },
        { value: 'engagement', label: 'Engagement' },
        { value: 'leads', label: 'Lead Generation' },
        { value: 'conversions', label: 'Conversions' },
        { value: 'sales', label: 'Sales' }
      ],
      campaignTypes: [
        { value: 'prospecting', label: 'Prospecting' },
        { value: 'retargeting', label: 'Retargeting' },
        { value: 'lookalike', label: 'Lookalike' },
        { value: 'custom', label: 'Custom Audience' }
      ],
      kpis: [
        { key: 'ctr', name: 'Click-Through Rate', description: 'Percentage of people who click your ad' },
        { key: 'cpc', name: 'Cost Per Click', description: 'Average cost for each click' },
        { key: 'cpm', name: 'Cost Per Mille', description: 'Cost per 1,000 impressions' },
        { key: 'cpa', name: 'Cost Per Acquisition', description: 'Cost to acquire a customer' },
        { key: 'roas', name: 'Return on Ad Spend', description: 'Revenue generated per dollar spent' },
        { key: 'reach', name: 'Reach', description: 'Number of unique people who see your ad' }
      ],
      interestCategories: [
        {
          name: 'Technology',
          interests: ['Software', 'Hardware', 'Mobile Apps', 'Gaming', 'AI/ML']
        },
        {
          name: 'Lifestyle',
          interests: ['Fashion', 'Travel', 'Food', 'Fitness', 'Home Decor']
        },
        {
          name: 'Business',
          interests: ['Entrepreneurship', 'Marketing', 'Finance', 'Real Estate', 'Consulting']
        }
      ],
      customAudiences: [
        { id: 'website_visitors', name: 'Website Visitors (30 days)', size: '12,500' },
        { id: 'email_subscribers', name: 'Email Subscribers', size: '8,200' },
        { id: 'app_users', name: 'Mobile App Users', size: '5,600' },
        { id: 'video_viewers', name: 'Video Viewers (75%)', size: '3,400' }
      ],
      platforms: [
        { key: 'facebook', name: 'Facebook' },
        { key: 'instagram', name: 'Instagram' },
        { key: 'google', name: 'Google Ads' },
        { key: 'tiktok', name: 'TikTok' }
      ],
      biddingStrategies: [
        {
          value: 'automatic',
          name: 'Automatic Bidding',
          description: 'Let the platform optimize bids automatically'
        },
        {
          value: 'manual_cpc',
          name: 'Manual CPC',
          description: 'Set maximum cost-per-click manually'
        },
        {
          value: 'target_cpa',
          name: 'Target CPA',
          description: 'Optimize for a target cost-per-acquisition'
        },
        {
          value: 'target_roas',
          name: 'Target ROAS',
          description: 'Optimize for a target return on ad spend'
        }
      ],
      creativeFormats: [
        { value: 'image', name: 'Single Image', description: 'Static image ads' },
        { value: 'carousel', name: 'Carousel', description: 'Multiple images in a swipeable format' },
        { value: 'video', name: 'Video', description: 'Video advertisements' },
        { value: 'collection', name: 'Collection', description: 'Showcase multiple products' },
        { value: 'stories', name: 'Stories', description: 'Full-screen vertical format' }
      ],
      ctaOptions: [
        { value: 'learn_more', label: 'Learn More' },
        { value: 'shop_now', label: 'Shop Now' },
        { value: 'sign_up', label: 'Sign Up' },
        { value: 'download', label: 'Download' },
        { value: 'contact_us', label: 'Contact Us' },
        { value: 'get_quote', label: 'Get Quote' }
      ],
      launchChecklist: [
        { id: 'creative_approved', label: 'Creative assets approved', completed: false },
        { id: 'tracking_setup', label: 'Tracking pixels installed', completed: false },
        { id: 'landing_page', label: 'Landing page optimized', completed: false },
        { id: 'budget_approved', label: 'Budget approved by client', completed: false },
        { id: 'compliance_check', label: 'Compliance guidelines reviewed', completed: false }
      ]
    }
  },
  computed: {
    canProceed() {
      switch (this.currentStep) {
        case 0:
          return this.formData.primaryObjective && this.formData.campaignType
        case 1:
          return this.formData.audience.locations.length > 0
        case 2:
          return this.formData.budget.total > 0 && this.formData.timeline.startDate
        case 3:
          return this.formData.creative.formats.length > 0
        default:
          return true
      }
    },
    canLaunch() {
      return this.launchChecklist.every(item => item.completed)
    }
  },
  methods: {
    nextStep() {
      if (this.currentStep < this.steps.length - 1) {
        this.currentStep++
      }
    },
    previousStep() {
      if (this.currentStep > 0) {
        this.currentStep--
      }
    },
    addLocation() {
      if (this.locationInput.trim()) {
        this.formData.audience.locations.push(this.locationInput.trim())
        this.locationInput = ''
      }
    },
    removeLocation(index) {
      this.formData.audience.locations.splice(index, 1)
    },
    addMessage() {
      this.formData.creative.keyMessages.push('')
    },
    removeMessage(index) {
      this.formData.creative.keyMessages.splice(index, 1)
    },
    updateAllocation() {
      // Ensure total allocation doesn't exceed 100%
      const total = Object.values(this.formData.budget.platformAllocation)
        .reduce((sum, val) => sum + parseInt(val), 0)
      
      if (total > 100) {
        // Proportionally adjust all values
        const factor = 100 / total
        Object.keys(this.formData.budget.platformAllocation).forEach(key => {
          this.formData.budget.platformAllocation[key] = 
            Math.round(this.formData.budget.platformAllocation[key] * factor)
        })
      }
    },
    getPlatformPercentage(platform) {
      return this.formData.budget.platformAllocation[platform] || 0
    },
    getPlatformAmount(platform) {
      const percentage = this.getPlatformPercentage(platform)
      const amount = (this.formData.budget.total * percentage) / 100
      return amount.toFixed(2)
    },
    getObjectiveLabel(value) {
      const objective = this.objectives.find(obj => obj.value === value)
      return objective ? objective.label : value
    },
    getCampaignTypeLabel(value) {
      const type = this.campaignTypes.find(type => type.value === value)
      return type ? type.label : value
    },
    formatDateRange() {
      if (this.formData.timeline.startDate && this.formData.timeline.endDate) {
        return `${this.formData.timeline.startDate} to ${this.formData.timeline.endDate}`
      }
      return 'Not specified'
    },
    launchCampaign() {
      // Emit event or call API to launch campaign
      this.$emit('campaign-created', {
        strategy: this.formData,
        checklist: this.launchChecklist
      })
      
      // Show success message
      alert('Campaign strategy created successfully!')
    }
  }
}
</script>

<style scoped>
.campaign-strategy-wizard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.wizard-header {
  text-align: center;
  margin-bottom: 2rem;
}

.progress-bar {
  margin-bottom: 2rem;
}

.step-indicator {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-right: 1rem;
}

.step-indicator.completed {
  background: #10b981;
  color: white;
}

.step-indicator.active {
  background: #3b82f6;
  color: white;
}

.step-indicator.pending {
  background: #e5e7eb;
  color: #6b7280;
}

.step-label {
  font-weight: 500;
  color: #374151;
}

.step-connector {
  flex: 1;
  height: 2px;
  background: #e5e7eb;
  margin: 0 1rem;
}

.step-panel {
  background: #f9fafb;
  padding: 2rem;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.col-span-2 {
  grid-column: span 2;
}

.form-label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.form-input,
.form-select,
.form-textarea {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.kpi-item {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}

.kpi-checkbox {
  margin-right: 0.75rem;
  margin-top: 0.25rem;
}

.kpi-label {
  display: flex;
  flex-direction: column;
}

.kpi-name {
  font-weight: 500;
  color: #374151;
}

.kpi-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.age-range-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.range-separator {
  color: #6b7280;
  font-weight: 500;
}

.location-selector {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.add-btn {
  padding: 0.75rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.selected-locations {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.location-tag {
  display: flex;
  align-items: center;
  padding: 0.5rem 0.75rem;
  background: #eff6ff;
  color: #1d4ed8;
  border-radius: 20px;
  font-size: 0.875rem;
}

.remove-btn {
  margin-left: 0.5rem;
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  font-weight: bold;
}

.interest-categories {
  max-height: 400px;
  overflow-y: auto;
}

.category-group {
  margin-bottom: 1.5rem;
}

.category-title {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.75rem;
}

.interests-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}

.interest-item {
  display: flex;
  align-items: center;
  padding: 0.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  cursor: pointer;
}

.interest-checkbox {
  margin-right: 0.5rem;
}

.interest-label {
  font-size: 0.875rem;
  color: #374151;
}

.custom-audiences {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.audience-option {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}

.audience-checkbox {
  margin-right: 0.75rem;
}

.audience-label {
  display: flex;
  flex-direction: column;
}

.audience-name {
  font-weight: 500;
  color: #374151;
}

.audience-size {
  font-size: 0.875rem;
  color: #6b7280;
}

.budget-input {
  position: relative;
  display: flex;
  align-items: center;
}

.currency-symbol {
  position: absolute;
  left: 0.75rem;
  color: #6b7280;
  font-weight: 500;
  z-index: 1;
}

.budget-input .form-input {
  padding-left: 2rem;
}

.platform-allocation {
  space-y: 1rem;
}

.platform-item {
  margin-bottom: 1rem;
}

.platform-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.platform-name {
  font-weight: 500;
  color: #374151;
}

.platform-percentage {
  font-weight: 600;
  color: #3b82f6;
}

.platform-slider {
  width: 100%;
  margin-bottom: 0.5rem;
}

.platform-amount {
  text-align: center;
  font-weight: 500;
  color: #059669;
}

.bidding-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.bidding-option {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
}

.bidding-radio {
  margin-right: 0.75rem;
  margin-top: 0.25rem;
}

.bidding-content {
  display: flex;
  flex-direction: column;
}

.bidding-name {
  font-weight: 500;
  color: #374151;
}

.bidding-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.format-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.format-option {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
}

.format-checkbox {
  margin-right: 0.75rem;
  margin-top: 0.25rem;
}

.format-content {
  display: flex;
  flex-direction: column;
}

.format-name {
  font-weight: 500;
  color: #374151;
}

.format-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.brand-guidelines {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.guideline-item {
  display: flex;
  flex-direction: column;
}

.guideline-label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.color-input {
  width: 100%;
  height: 40px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
}

.key-messages {
  space-y: 1rem;
}

.message-item {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 1rem;
}

.add-message-btn {
  padding: 0.75rem 1rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.cta-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.cta-option {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
}

.cta-checkbox {
  margin-right: 0.5rem;
}

.cta-label {
  font-weight: 500;
  color: #374151;
}

.strategy-summary {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
}

.summary-section {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.summary-title {
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.summary-content {
  space-y: 0.75rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
}

.summary-label {
  font-weight: 500;
  color: #6b7280;
}

.summary-value {
  font-weight: 500;
  color: #374151;
}

.launch-checklist {
  grid-column: span 2;
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  margin-top: 1rem;
}

.checklist-title {
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.checklist-items {
  space-y: 0.75rem;
}

.checklist-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
}

.checklist-checkbox {
  margin-right: 0.75rem;
}

.checklist-label {
  font-weight: 500;
  color: #374151;
}

.wizard-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 2rem;
  border-top: 1px solid #e5e7eb;
}

.nav-spacer {
  flex: 1;
}

.nav-btn {
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.nav-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nav-btn.secondary {
  background: #f3f4f6;
  color: #374151;
}

.nav-btn.primary {
  background: #3b82f6;
  color: white;
}

.nav-btn.success {
  background: #10b981;
  color: white;
}

.nav-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
</style>


