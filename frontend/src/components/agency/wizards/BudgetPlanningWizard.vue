<template>
  <div class="budget-planning-wizard">
    <!-- Header -->
    <div class="wizard-header">
      <h2 class="text-2xl font-bold text-gray-900">Budget Planning Wizard</h2>
      <p class="text-gray-600 mt-2">Plan and allocate your advertising budget across campaigns and platforms</p>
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
      <!-- Step 1: Budget Overview -->
      <div v-if="currentStep === 0" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Budget Overview</h3>
        
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Total Monthly Budget</label>
            <div class="budget-input">
              <span class="currency-symbol">$</span>
              <input type="number" 
                     v-model="budgetData.totalBudget" 
                     class="form-input" 
                     placeholder="0.00" 
                     step="0.01"
                     @input="calculateAllocations">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Budget Period</label>
            <select v-model="budgetData.period" class="form-select" @change="calculateAllocations">
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
              <option value="custom">Custom Period</option>
            </select>
          </div>

          <div v-if="budgetData.period === 'custom'" class="form-group">
            <label class="form-label">Start Date</label>
            <input type="date" 
                   v-model="budgetData.startDate" 
                   class="form-input">
          </div>

          <div v-if="budgetData.period === 'custom'" class="form-group">
            <label class="form-label">End Date</label>
            <input type="date" 
                   v-model="budgetData.endDate" 
                   class="form-input">
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Budget Goals</label>
            <div class="goals-grid">
              <label v-for="goal in budgetGoals" :key="goal.key" class="goal-item">
                <input type="checkbox" 
                       v-model="budgetData.goals" 
                       :value="goal.key" 
                       class="goal-checkbox">
                <div class="goal-content">
                  <span class="goal-name">{{ goal.name }}</span>
                  <span class="goal-description">{{ goal.description }}</span>
                </div>
              </label>
            </div>
          </div>

          <div class="form-group col-span-2">
            <label class="form-label">Budget Constraints</label>
            <div class="constraints-grid">
              <div class="constraint-item">
                <label class="constraint-label">Minimum Daily Spend</label>
                <div class="budget-input">
                  <span class="currency-symbol">$</span>
                  <input type="number" 
                         v-model="budgetData.constraints.minDailySpend" 
                         class="form-input" 
                         placeholder="0.00" 
                         step="0.01">
                </div>
              </div>
              <div class="constraint-item">
                <label class="constraint-label">Maximum Daily Spend</label>
                <div class="budget-input">
                  <span class="currency-symbol">$</span>
                  <input type="number" 
                         v-model="budgetData.constraints.maxDailySpend" 
                         class="form-input" 
                         placeholder="0.00" 
                         step="0.01">
                </div>
              </div>
              <div class="constraint-item">
                <label class="constraint-label">Emergency Reserve (%)</label>
                <input type="number" 
                       v-model="budgetData.constraints.emergencyReserve" 
                       class="form-input" 
                       placeholder="10" 
                       min="0" 
                       max="50">
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: Platform Allocation -->
      <div v-if="currentStep === 1" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Platform Allocation</h3>
        
        <div class="allocation-overview">
          <div class="total-budget-display">
            <span class="budget-label">Available Budget:</span>
            <span class="budget-amount">${{ formatCurrency(availableBudget) }}</span>
          </div>
          <div class="allocated-budget-display">
            <span class="budget-label">Allocated:</span>
            <span class="budget-amount" :class="{ 'over-budget': totalAllocated > availableBudget }">
              ${{ formatCurrency(totalAllocated) }}
            </span>
          </div>
          <div class="remaining-budget-display">
            <span class="budget-label">Remaining:</span>
            <span class="budget-amount" :class="{ 'negative': remainingBudget < 0 }">
              ${{ formatCurrency(remainingBudget) }}
            </span>
          </div>
        </div>

        <div class="platform-allocations">
          <div v-for="platform in platforms" :key="platform.key" class="platform-card">
            <div class="platform-header">
              <div class="platform-info">
                <img :src="platform.icon" :alt="platform.name" class="platform-icon">
                <div class="platform-details">
                  <h4 class="platform-name">{{ platform.name }}</h4>
                  <p class="platform-description">{{ platform.description }}</p>
                </div>
              </div>
              <div class="platform-toggle">
                <input type="checkbox" 
                       :id="platform.key" 
                       v-model="budgetData.platformAllocations[platform.key].enabled" 
                       class="platform-checkbox"
                       @change="updatePlatformAllocation(platform.key)">
                <label :for="platform.key" class="toggle-label">Enable</label>
              </div>
            </div>

            <div v-if="budgetData.platformAllocations[platform.key].enabled" class="platform-content">
              <div class="allocation-controls">
                <div class="percentage-control">
                  <label class="control-label">Percentage</label>
                  <div class="percentage-input">
                    <input type="range" 
                           v-model="budgetData.platformAllocations[platform.key].percentage" 
                           class="percentage-slider" 
                           min="0" 
                           max="100" 
                           @input="updatePlatformAllocation(platform.key)">
                    <span class="percentage-value">{{ budgetData.platformAllocations[platform.key].percentage }}%</span>
                  </div>
                </div>
                
                <div class="amount-control">
                  <label class="control-label">Amount</label>
                  <div class="budget-input">
                    <span class="currency-symbol">$</span>
                    <input type="number" 
                           v-model="budgetData.platformAllocations[platform.key].amount" 
                           class="form-input" 
                           step="0.01"
                           @input="updatePlatformPercentage(platform.key)">
                  </div>
                </div>
              </div>

              <div class="campaign-types">
                <label class="control-label">Campaign Types</label>
                <div class="campaign-type-grid">
                  <label v-for="type in platform.campaignTypes" :key="type.key" class="campaign-type-item">
                    <input type="checkbox" 
                           v-model="budgetData.platformAllocations[platform.key].campaignTypes" 
                           :value="type.key" 
                           class="campaign-type-checkbox">
                    <span class="campaign-type-label">{{ type.name }}</span>
                  </label>
                </div>
              </div>

              <div class="bidding-strategy">
                <label class="control-label">Bidding Strategy</label>
                <select v-model="budgetData.platformAllocations[platform.key].biddingStrategy" class="form-select">
                  <option v-for="strategy in platform.biddingStrategies" :key="strategy.key" :value="strategy.key">
                    {{ strategy.name }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Campaign Distribution -->
      <div v-if="currentStep === 2" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Campaign Distribution</h3>
        
        <div class="campaign-distribution">
          <div class="distribution-controls">
            <button @click="addCampaign" class="add-campaign-btn">
              <span class="plus-icon">+</span>
              Add Campaign
            </button>
            
            <div class="distribution-summary">
              <div class="summary-item">
                <span class="summary-label">Total Campaigns:</span>
                <span class="summary-value">{{ budgetData.campaigns.length }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Total Allocated:</span>
                <span class="summary-value">${{ formatCurrency(totalCampaignBudget) }}</span>
              </div>
            </div>
          </div>

          <div class="campaigns-list">
            <div v-for="(campaign, index) in budgetData.campaigns" :key="campaign.id" class="campaign-card">
              <div class="campaign-header">
                <input type="text" 
                       v-model="campaign.name" 
                       class="campaign-name-input" 
                       placeholder="Campaign Name">
                <button @click="removeCampaign(index)" class="remove-campaign-btn">×</button>
              </div>

              <div class="campaign-details">
                <div class="detail-group">
                  <label class="detail-label">Platform</label>
                  <select v-model="campaign.platform" class="form-select">
                    <option value="">Select Platform</option>
                    <option v-for="platform in enabledPlatforms" :key="platform.key" :value="platform.key">
                      {{ platform.name }}
                    </option>
                  </select>
                </div>

                <div class="detail-group">
                  <label class="detail-label">Objective</label>
                  <select v-model="campaign.objective" class="form-select">
                    <option value="">Select Objective</option>
                    <option v-for="objective in campaignObjectives" :key="objective.key" :value="objective.key">
                      {{ objective.name }}
                    </option>
                  </select>
                </div>

                <div class="detail-group">
                  <label class="detail-label">Budget</label>
                  <div class="budget-input">
                    <span class="currency-symbol">$</span>
                    <input type="number" 
                           v-model="campaign.budget" 
                           class="form-input" 
                           step="0.01" 
                           placeholder="0.00">
                  </div>
                </div>

                <div class="detail-group">
                  <label class="detail-label">Priority</label>
                  <select v-model="campaign.priority" class="form-select">
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div class="campaign-timeline">
                <div class="timeline-group">
                  <label class="timeline-label">Start Date</label>
                  <input type="date" 
                         v-model="campaign.startDate" 
                         class="form-input">
                </div>
                <div class="timeline-group">
                  <label class="timeline-label">End Date</label>
                  <input type="date" 
                         v-model="campaign.endDate" 
                         class="form-input">
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Optimization Rules -->
      <div v-if="currentStep === 3" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Optimization Rules</h3>
        
        <div class="optimization-rules">
          <div class="rules-section">
            <h4 class="section-title">Performance Thresholds</h4>
            <div class="thresholds-grid">
              <div class="threshold-item">
                <label class="threshold-label">Minimum ROAS</label>
                <input type="number" 
                       v-model="budgetData.optimizationRules.minROAS" 
                       class="form-input" 
                       step="0.1" 
                       placeholder="2.0">
              </div>
              <div class="threshold-item">
                <label class="threshold-label">Maximum CPA</label>
                <div class="budget-input">
                  <span class="currency-symbol">$</span>
                  <input type="number" 
                         v-model="budgetData.optimizationRules.maxCPA" 
                         class="form-input" 
                         step="0.01" 
                         placeholder="50.00">
                </div>
              </div>
              <div class="threshold-item">
                <label class="threshold-label">Minimum CTR (%)</label>
                <input type="number" 
                       v-model="budgetData.optimizationRules.minCTR" 
                       class="form-input" 
                       step="0.01" 
                       placeholder="1.0">
              </div>
              <div class="threshold-item">
                <label class="threshold-label">Maximum CPM</label>
                <div class="budget-input">
                  <span class="currency-symbol">$</span>
                  <input type="number" 
                         v-model="budgetData.optimizationRules.maxCPM" 
                         class="form-input" 
                         step="0.01" 
                         placeholder="10.00">
                </div>
              </div>
            </div>
          </div>

          <div class="rules-section">
            <h4 class="section-title">Auto-Optimization Settings</h4>
            <div class="optimization-settings">
              <label class="setting-item">
                <input type="checkbox" 
                       v-model="budgetData.optimizationRules.autoReallocation" 
                       class="setting-checkbox">
                <div class="setting-content">
                  <span class="setting-name">Auto Budget Reallocation</span>
                  <span class="setting-description">Automatically move budget from underperforming to high-performing campaigns</span>
                </div>
              </label>

              <label class="setting-item">
                <input type="checkbox" 
                       v-model="budgetData.optimizationRules.pauseUnderperforming" 
                       class="setting-checkbox">
                <div class="setting-content">
                  <span class="setting-name">Pause Underperforming Campaigns</span>
                  <span class="setting-description">Automatically pause campaigns that don't meet performance thresholds</span>
                </div>
              </label>

              <label class="setting-item">
                <input type="checkbox" 
                       v-model="budgetData.optimizationRules.scaleWinners" 
                       class="setting-checkbox">
                <div class="setting-content">
                  <span class="setting-name">Scale Winning Campaigns</span>
                  <span class="setting-description">Increase budget for campaigns exceeding performance targets</span>
                </div>
              </label>

              <label class="setting-item">
                <input type="checkbox" 
                       v-model="budgetData.optimizationRules.dailyBudgetCaps" 
                       class="setting-checkbox">
                <div class="setting-content">
                  <span class="setting-name">Daily Budget Caps</span>
                  <span class="setting-description">Enforce daily spending limits to prevent budget overruns</span>
                </div>
              </label>
            </div>
          </div>

          <div class="rules-section">
            <h4 class="section-title">Alert Conditions</h4>
            <div class="alert-conditions">
              <div class="condition-item">
                <label class="condition-label">Budget Utilization Alert (%)</label>
                <input type="number" 
                       v-model="budgetData.optimizationRules.budgetUtilizationAlert" 
                       class="form-input" 
                       min="50" 
                       max="100" 
                       placeholder="80">
              </div>
              <div class="condition-item">
                <label class="condition-label">Performance Drop Alert (%)</label>
                <input type="number" 
                       v-model="budgetData.optimizationRules.performanceDropAlert" 
                       class="form-input" 
                       min="10" 
                       max="50" 
                       placeholder="20">
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 5: Review & Finalize -->
      <div v-if="currentStep === 4" class="step-panel">
        <h3 class="text-xl font-semibold mb-6">Review & Finalize</h3>
        
        <div class="budget-summary">
          <div class="summary-overview">
            <div class="overview-card">
              <h4 class="card-title">Budget Overview</h4>
              <div class="card-content">
                <div class="overview-item">
                  <span class="overview-label">Total Budget:</span>
                  <span class="overview-value">${{ formatCurrency(budgetData.totalBudget) }}</span>
                </div>
                <div class="overview-item">
                  <span class="overview-label">Period:</span>
                  <span class="overview-value">{{ budgetData.period }}</span>
                </div>
                <div class="overview-item">
                  <span class="overview-label">Emergency Reserve:</span>
                  <span class="overview-value">{{ budgetData.constraints.emergencyReserve }}%</span>
                </div>
                <div class="overview-item">
                  <span class="overview-label">Available for Allocation:</span>
                  <span class="overview-value">${{ formatCurrency(availableBudget) }}</span>
                </div>
              </div>
            </div>

            <div class="overview-card">
              <h4 class="card-title">Platform Distribution</h4>
              <div class="card-content">
                <div v-for="platform in enabledPlatforms" :key="platform.key" class="platform-summary">
                  <div class="platform-summary-header">
                    <span class="platform-summary-name">{{ platform.name }}</span>
                    <span class="platform-summary-amount">
                      ${{ formatCurrency(budgetData.platformAllocations[platform.key].amount) }}
                    </span>
                  </div>
                  <div class="platform-summary-bar">
                    <div class="summary-bar-fill" 
                         :style="{ width: budgetData.platformAllocations[platform.key].percentage + '%' }"></div>
                  </div>
                  <span class="platform-summary-percentage">{{ budgetData.platformAllocations[platform.key].percentage }}%</span>
                </div>
              </div>
            </div>
          </div>

          <div class="campaigns-summary">
            <h4 class="summary-title">Campaign Summary</h4>
            <div class="campaigns-table">
              <div class="table-header">
                <span class="header-cell">Campaign</span>
                <span class="header-cell">Platform</span>
                <span class="header-cell">Objective</span>
                <span class="header-cell">Budget</span>
                <span class="header-cell">Priority</span>
              </div>
              <div v-for="campaign in budgetData.campaigns" :key="campaign.id" class="table-row">
                <span class="table-cell">{{ campaign.name || 'Unnamed Campaign' }}</span>
                <span class="table-cell">{{ getPlatformName(campaign.platform) }}</span>
                <span class="table-cell">{{ getObjectiveName(campaign.objective) }}</span>
                <span class="table-cell">${{ formatCurrency(campaign.budget) }}</span>
                <span class="table-cell">
                  <span class="priority-badge" :class="campaign.priority">{{ campaign.priority }}</span>
                </span>
              </div>
            </div>
          </div>

          <div class="optimization-summary">
            <h4 class="summary-title">Optimization Settings</h4>
            <div class="optimization-overview">
              <div class="optimization-item">
                <span class="optimization-label">Auto Reallocation:</span>
                <span class="optimization-status" :class="{ active: budgetData.optimizationRules.autoReallocation }">
                  {{ budgetData.optimizationRules.autoReallocation ? 'Enabled' : 'Disabled' }}
                </span>
              </div>
              <div class="optimization-item">
                <span class="optimization-label">Pause Underperforming:</span>
                <span class="optimization-status" :class="{ active: budgetData.optimizationRules.pauseUnderperforming }">
                  {{ budgetData.optimizationRules.pauseUnderperforming ? 'Enabled' : 'Disabled' }}
                </span>
              </div>
              <div class="optimization-item">
                <span class="optimization-label">Scale Winners:</span>
                <span class="optimization-status" :class="{ active: budgetData.optimizationRules.scaleWinners }">
                  {{ budgetData.optimizationRules.scaleWinners ? 'Enabled' : 'Disabled' }}
                </span>
              </div>
              <div class="optimization-item">
                <span class="optimization-label">Minimum ROAS:</span>
                <span class="optimization-value">{{ budgetData.optimizationRules.minROAS }}</span>
              </div>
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
              @click="finalizeBudget" 
              :disabled="!canFinalize" 
              class="nav-btn success">
        Finalize Budget Plan
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BudgetPlanningWizard',
  data() {
    return {
      currentStep: 0,
      steps: [
        { title: 'Overview', key: 'overview' },
        { title: 'Platforms', key: 'platforms' },
        { title: 'Campaigns', key: 'campaigns' },
        { title: 'Optimization', key: 'optimization' },
        { title: 'Review', key: 'review' }
      ],
      budgetData: {
        totalBudget: 0,
        period: 'monthly',
        startDate: '',
        endDate: '',
        goals: [],
        constraints: {
          minDailySpend: 0,
          maxDailySpend: 0,
          emergencyReserve: 10
        },
        platformAllocations: {
          facebook: {
            enabled: false,
            percentage: 0,
            amount: 0,
            campaignTypes: [],
            biddingStrategy: 'automatic'
          },
          instagram: {
            enabled: false,
            percentage: 0,
            amount: 0,
            campaignTypes: [],
            biddingStrategy: 'automatic'
          },
          google: {
            enabled: false,
            percentage: 0,
            amount: 0,
            campaignTypes: [],
            biddingStrategy: 'automatic'
          },
          tiktok: {
            enabled: false,
            percentage: 0,
            amount: 0,
            campaignTypes: [],
            biddingStrategy: 'automatic'
          },
          linkedin: {
            enabled: false,
            percentage: 0,
            amount: 0,
            campaignTypes: [],
            biddingStrategy: 'automatic'
          }
        },
        campaigns: [],
        optimizationRules: {
          minROAS: 2.0,
          maxCPA: 50,
          minCTR: 1.0,
          maxCPM: 10,
          autoReallocation: false,
          pauseUnderperforming: false,
          scaleWinners: false,
          dailyBudgetCaps: true,
          budgetUtilizationAlert: 80,
          performanceDropAlert: 20
        }
      },
      budgetGoals: [
        { key: 'awareness', name: 'Brand Awareness', description: 'Increase brand visibility and recognition' },
        { key: 'traffic', name: 'Website Traffic', description: 'Drive more visitors to your website' },
        { key: 'leads', name: 'Lead Generation', description: 'Generate qualified leads for sales' },
        { key: 'sales', name: 'Sales & Conversions', description: 'Maximize revenue and conversions' },
        { key: 'retention', name: 'Customer Retention', description: 'Retain and re-engage existing customers' }
      ],
      platforms: [
        {
          key: 'facebook',
          name: 'Facebook',
          description: 'Reach billions of users with targeted ads',
          icon: '/icons/facebook.svg',
          campaignTypes: [
            { key: 'awareness', name: 'Awareness' },
            { key: 'traffic', name: 'Traffic' },
            { key: 'engagement', name: 'Engagement' },
            { key: 'leads', name: 'Lead Generation' },
            { key: 'conversions', name: 'Conversions' }
          ],
          biddingStrategies: [
            { key: 'automatic', name: 'Automatic Bidding' },
            { key: 'manual_cpc', name: 'Manual CPC' },
            { key: 'target_cost', name: 'Target Cost' }
          ]
        },
        {
          key: 'instagram',
          name: 'Instagram',
          description: 'Visual storytelling for younger demographics',
          icon: '/icons/instagram.svg',
          campaignTypes: [
            { key: 'awareness', name: 'Awareness' },
            { key: 'traffic', name: 'Traffic' },
            { key: 'engagement', name: 'Engagement' },
            { key: 'leads', name: 'Lead Generation' }
          ],
          biddingStrategies: [
            { key: 'automatic', name: 'Automatic Bidding' },
            { key: 'manual_cpc', name: 'Manual CPC' }
          ]
        },
        {
          key: 'google',
          name: 'Google Ads',
          description: 'Capture high-intent search traffic',
          icon: '/icons/google.svg',
          campaignTypes: [
            { key: 'search', name: 'Search' },
            { key: 'display', name: 'Display' },
            { key: 'shopping', name: 'Shopping' },
            { key: 'video', name: 'Video' }
          ],
          biddingStrategies: [
            { key: 'maximize_clicks', name: 'Maximize Clicks' },
            { key: 'target_cpa', name: 'Target CPA' },
            { key: 'target_roas', name: 'Target ROAS' },
            { key: 'manual_cpc', name: 'Manual CPC' }
          ]
        },
        {
          key: 'tiktok',
          name: 'TikTok',
          description: 'Engage Gen Z with creative video content',
          icon: '/icons/tiktok.svg',
          campaignTypes: [
            { key: 'reach', name: 'Reach' },
            { key: 'traffic', name: 'Traffic' },
            { key: 'video_views', name: 'Video Views' },
            { key: 'conversions', name: 'Conversions' }
          ],
          biddingStrategies: [
            { key: 'automatic', name: 'Automatic Bidding' },
            { key: 'manual_cpm', name: 'Manual CPM' },
            { key: 'target_cpa', name: 'Target CPA' }
          ]
        },
        {
          key: 'linkedin',
          name: 'LinkedIn',
          description: 'Target professionals and B2B audiences',
          icon: '/icons/linkedin.svg',
          campaignTypes: [
            { key: 'awareness', name: 'Awareness' },
            { key: 'website_visits', name: 'Website Visits' },
            { key: 'engagement', name: 'Engagement' },
            { key: 'lead_generation', name: 'Lead Generation' }
          ],
          biddingStrategies: [
            { key: 'automatic', name: 'Automatic Bidding' },
            { key: 'manual_cpc', name: 'Manual CPC' },
            { key: 'target_cpa', name: 'Target CPA' }
          ]
        }
      ],
      campaignObjectives: [
        { key: 'awareness', name: 'Brand Awareness' },
        { key: 'traffic', name: 'Website Traffic' },
        { key: 'engagement', name: 'Engagement' },
        { key: 'leads', name: 'Lead Generation' },
        { key: 'conversions', name: 'Conversions' },
        { key: 'sales', name: 'Sales' },
        { key: 'app_installs', name: 'App Installs' },
        { key: 'video_views', name: 'Video Views' }
      ]
    }
  },
  computed: {
    availableBudget() {
      const reserveAmount = (this.budgetData.totalBudget * this.budgetData.constraints.emergencyReserve) / 100
      return this.budgetData.totalBudget - reserveAmount
    },
    totalAllocated() {
      return Object.values(this.budgetData.platformAllocations)
        .filter(platform => platform.enabled)
        .reduce((total, platform) => total + parseFloat(platform.amount || 0), 0)
    },
    remainingBudget() {
      return this.availableBudget - this.totalAllocated
    },
    enabledPlatforms() {
      return this.platforms.filter(platform => 
        this.budgetData.platformAllocations[platform.key].enabled
      )
    },
    totalCampaignBudget() {
      return this.budgetData.campaigns.reduce((total, campaign) => 
        total + parseFloat(campaign.budget || 0), 0
      )
    },
    canProceed() {
      switch (this.currentStep) {
        case 0:
          return this.budgetData.totalBudget > 0
        case 1:
          return this.enabledPlatforms.length > 0 && this.remainingBudget >= 0
        case 2:
          return this.budgetData.campaigns.length > 0
        case 3:
          return true
        default:
          return true
      }
    },
    canFinalize() {
      return this.budgetData.campaigns.length > 0 && 
             this.enabledPlatforms.length > 0 && 
             this.remainingBudget >= 0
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
    calculateAllocations() {
      // Recalculate platform amounts when total budget changes
      Object.keys(this.budgetData.platformAllocations).forEach(key => {
        const platform = this.budgetData.platformAllocations[key]
        if (platform.enabled && platform.percentage > 0) {
          platform.amount = (this.availableBudget * platform.percentage) / 100
        }
      })
    },
    updatePlatformAllocation(platformKey) {
      const platform = this.budgetData.platformAllocations[platformKey]
      if (platform.enabled) {
        platform.amount = (this.availableBudget * platform.percentage) / 100
      } else {
        platform.percentage = 0
        platform.amount = 0
      }
    },
    updatePlatformPercentage(platformKey) {
      const platform = this.budgetData.platformAllocations[platformKey]
      if (this.availableBudget > 0) {
        platform.percentage = Math.round((platform.amount / this.availableBudget) * 100)
      }
    },
    addCampaign() {
      const newCampaign = {
        id: Date.now(),
        name: '',
        platform: '',
        objective: '',
        budget: 0,
        priority: 'medium',
        startDate: '',
        endDate: ''
      }
      this.budgetData.campaigns.push(newCampaign)
    },
    removeCampaign(index) {
      this.budgetData.campaigns.splice(index, 1)
    },
    getPlatformName(platformKey) {
      const platform = this.platforms.find(p => p.key === platformKey)
      return platform ? platform.name : platformKey
    },
    getObjectiveName(objectiveKey) {
      const objective = this.campaignObjectives.find(o => o.key === objectiveKey)
      return objective ? objective.name : objectiveKey
    },
    formatCurrency(amount) {
      return parseFloat(amount || 0).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    },
    finalizeBudget() {
      // Emit event or call API to save budget plan
      this.$emit('budget-finalized', {
        budgetPlan: this.budgetData,
        summary: {
          totalBudget: this.budgetData.totalBudget,
          availableBudget: this.availableBudget,
          totalAllocated: this.totalAllocated,
          remainingBudget: this.remainingBudget,
          platformCount: this.enabledPlatforms.length,
          campaignCount: this.budgetData.campaigns.length
        }
      })
      
      // Show success message
      alert('Budget plan finalized successfully!')
    }
  }
}
</script>

<style scoped>
.budget-planning-wizard {
  max-width: 1400px;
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
.form-select {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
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

.goals-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.goal-item {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
}

.goal-checkbox {
  margin-right: 0.75rem;
  margin-top: 0.25rem;
}

.goal-content {
  display: flex;
  flex-direction: column;
}

.goal-name {
  font-weight: 500;
  color: #374151;
}

.goal-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.constraints-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.constraint-item {
  display: flex;
  flex-direction: column;
}

.constraint-label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.allocation-overview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
}

.budget-label {
  font-weight: 500;
  color: #6b7280;
  margin-right: 0.5rem;
}

.budget-amount {
  font-weight: 700;
  font-size: 1.25rem;
  color: #374151;
}

.budget-amount.over-budget {
  color: #ef4444;
}

.budget-amount.negative {
  color: #ef4444;
}

.platform-allocations {
  display: grid;
  gap: 1.5rem;
}

.platform-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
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
}

.platform-icon {
  width: 40px;
  height: 40px;
  margin-right: 1rem;
}

.platform-details {
  display: flex;
  flex-direction: column;
}

.platform-name {
  font-weight: 600;
  color: #374151;
  margin: 0;
}

.platform-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0.25rem 0 0 0;
}

.platform-toggle {
  display: flex;
  align-items: center;
}

.platform-checkbox {
  margin-right: 0.5rem;
}

.toggle-label {
  font-weight: 500;
  color: #374151;
}

.platform-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #f3f4f6;
}

.allocation-controls {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.percentage-control,
.amount-control {
  display: flex;
  flex-direction: column;
}

.control-label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.percentage-input {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.percentage-slider {
  flex: 1;
}

.percentage-value {
  font-weight: 600;
  color: #3b82f6;
  min-width: 40px;
}

.campaign-types {
  grid-column: span 2;
}

.campaign-type-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.campaign-type-item {
  display: flex;
  align-items: center;
  padding: 0.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  cursor: pointer;
}

.campaign-type-checkbox {
  margin-right: 0.5rem;
}

.campaign-type-label {
  font-size: 0.875rem;
  color: #374151;
}

.bidding-strategy {
  grid-column: span 2;
}

.distribution-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.add-campaign-btn {
  display: flex;
  align-items: center;
  padding: 0.75rem 1.5rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

.plus-icon {
  margin-right: 0.5rem;
  font-size: 1.25rem;
}

.distribution-summary {
  display: flex;
  gap: 2rem;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.summary-label {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.summary-value {
  font-weight: 600;
  color: #374151;
}

.campaigns-list {
  display: grid;
  gap: 1.5rem;
}

.campaign-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
}

.campaign-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.campaign-name-input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-weight: 500;
  font-size: 1.125rem;
}

.remove-campaign-btn {
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 4px;
  width: 32px;
  height: 32px;
  cursor: pointer;
  font-size: 1.25rem;
  margin-left: 1rem;
}

.campaign-details {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.detail-group {
  display: flex;
  flex-direction: column;
}

.detail-label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.campaign-timeline {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.timeline-group {
  display: flex;
  flex-direction: column;
}

.timeline-label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.optimization-rules {
  display: grid;
  gap: 2rem;
}

.rules-section {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.section-title {
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.thresholds-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.threshold-item {
  display: flex;
  flex-direction: column;
}

.threshold-label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.optimization-settings {
  display: grid;
  gap: 1rem;
}

.setting-item {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
}

.setting-checkbox {
  margin-right: 0.75rem;
  margin-top: 0.25rem;
}

.setting-content {
  display: flex;
  flex-direction: column;
}

.setting-name {
  font-weight: 500;
  color: #374151;
}

.setting-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.25rem;
}

.alert-conditions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.condition-item {
  display: flex;
  flex-direction: column;
}

.condition-label {
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
}

.budget-summary {
  display: grid;
  gap: 2rem;
}

.summary-overview {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
}

.overview-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
}

.card-title {
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.overview-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
}

.overview-label {
  font-weight: 500;
  color: #6b7280;
}

.overview-value {
  font-weight: 600;
  color: #374151;
}

.platform-summary {
  margin-bottom: 1rem;
}

.platform-summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.platform-summary-name {
  font-weight: 500;
  color: #374151;
}

.platform-summary-amount {
  font-weight: 600;
  color: #059669;
}

.platform-summary-bar {
  width: 100%;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.25rem;
}

.summary-bar-fill {
  height: 100%;
  background: #3b82f6;
  transition: width 0.3s ease;
}

.platform-summary-percentage {
  font-size: 0.875rem;
  color: #6b7280;
}

.campaigns-summary {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
}

.summary-title {
  font-weight: 600;
  color: #374151;
  margin-bottom: 1rem;
}

.campaigns-table {
  display: grid;
  gap: 0.5rem;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  gap: 1rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 6px;
  font-weight: 600;
  color: #374151;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  gap: 1rem;
  padding: 0.75rem;
  border: 1px solid #f3f4f6;
  border-radius: 6px;
  align-items: center;
}

.header-cell,
.table-cell {
  font-size: 0.875rem;
}

.priority-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.priority-badge.high {
  background: #fef2f2;
  color: #dc2626;
}

.priority-badge.medium {
  background: #fffbeb;
  color: #d97706;
}

.priority-badge.low {
  background: #f0fdf4;
  color: #16a34a;
}

.optimization-summary {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
}

.optimization-overview {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.optimization-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid #f3f4f6;
  border-radius: 6px;
}

.optimization-label {
  font-weight: 500;
  color: #374151;
}

.optimization-status {
  font-weight: 500;
  color: #6b7280;
}

.optimization-status.active {
  color: #059669;
}

.optimization-value {
  font-weight: 600;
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


