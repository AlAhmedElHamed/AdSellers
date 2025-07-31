<template>
  <div class="optimization-wizard">
    <!-- Wizard Header -->
    <div class="wizard-header">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Campaign Optimization
      </h2>
      <p class="text-gray-600 dark:text-gray-400 mb-6">
        Step {{ currentStep }} of {{ steps.length }}: {{ steps[currentStep - 1].title }}
      </p>
      
      <!-- Progress Bar -->
      <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-8">
        <div 
          class="bg-blue-600 h-2 rounded-full transition-all duration-300"
          :style="{ width: `${(currentStep / steps.length) * 100}%` }"
        ></div>
      </div>
    </div>

    <!-- Step Content -->
    <div class="wizard-content">
      <!-- Step 1: Campaign Selection -->
      <div v-if="currentStep === 1" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Select Campaign to Optimize</h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Campaign List -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Active Campaigns</h4>
            <div class="space-y-3">
              <div
                v-for="campaign in campaigns"
                :key="campaign.id"
                @click="optimizationData.selectedCampaign = campaign"
                class="campaign-card p-4 border rounded-lg cursor-pointer transition-all"
                :class="{
                  'border-blue-500 bg-blue-50 dark:bg-blue-900/20': optimizationData.selectedCampaign?.id === campaign.id,
                  'border-gray-300 dark:border-gray-600 hover:border-gray-400': optimizationData.selectedCampaign?.id !== campaign.id
                }"
              >
                <div class="flex items-center justify-between mb-2">
                  <h5 class="font-semibold">{{ campaign.name }}</h5>
                  <span class="px-2 py-1 text-xs rounded-full" :class="getStatusClass(campaign.status)">
                    {{ campaign.status }}
                  </span>
                </div>
                <div class="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <div>Budget: ${{ campaign.budget.toLocaleString() }}</div>
                  <div>Spent: ${{ campaign.spent.toLocaleString() }}</div>
                  <div>CTR: {{ campaign.ctr }}%</div>
                  <div>CPC: ${{ campaign.cpc }}</div>
                </div>
                <div class="mt-2">
                  <div class="flex items-center space-x-2">
                    <div class="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        class="h-2 rounded-full"
                        :class="getPerformanceColor(campaign.performance)"
                        :style="{ width: `${campaign.performance}%` }"
                      ></div>
                    </div>
                    <span class="text-xs text-gray-500">{{ campaign.performance }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Campaign Details -->
          <div v-if="optimizationData.selectedCampaign">
            <h4 class="text-lg font-semibold mb-4">Campaign Overview</h4>
            <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
              <h5 class="font-semibold mb-4">{{ optimizationData.selectedCampaign.name }}</h5>
              
              <!-- Key Metrics -->
              <div class="grid grid-cols-2 gap-4 mb-6">
                <div class="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded">
                  <div class="text-2xl font-bold text-blue-600">{{ optimizationData.selectedCampaign.impressions.toLocaleString() }}</div>
                  <div class="text-sm text-gray-600 dark:text-gray-400">Impressions</div>
                </div>
                <div class="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded">
                  <div class="text-2xl font-bold text-green-600">{{ optimizationData.selectedCampaign.clicks.toLocaleString() }}</div>
                  <div class="text-sm text-gray-600 dark:text-gray-400">Clicks</div>
                </div>
                <div class="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded">
                  <div class="text-2xl font-bold text-purple-600">{{ optimizationData.selectedCampaign.conversions }}</div>
                  <div class="text-sm text-gray-600 dark:text-gray-400">Conversions</div>
                </div>
                <div class="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded">
                  <div class="text-2xl font-bold text-orange-600">${{ optimizationData.selectedCampaign.roas }}</div>
                  <div class="text-sm text-gray-600 dark:text-gray-400">ROAS</div>
                </div>
              </div>
              
              <!-- Issues Detected -->
              <div v-if="optimizationData.selectedCampaign.issues.length > 0">
                <h6 class="font-medium mb-2 text-red-600">Issues Detected</h6>
                <div class="space-y-1">
                  <div
                    v-for="issue in optimizationData.selectedCampaign.issues"
                    :key="issue"
                    class="text-sm text-red-600 dark:text-red-400"
                  >
                    <i class="fas fa-exclamation-triangle mr-2"></i>
                    {{ issue }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 2: Performance Analysis -->
      <div v-if="currentStep === 2" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Performance Analysis</h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Performance Metrics -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Key Performance Indicators</h4>
            
            <div class="space-y-4">
              <!-- Metric Cards -->
              <div
                v-for="metric in performanceMetrics"
                :key="metric.key"
                class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <div class="flex items-center justify-between mb-2">
                  <h5 class="font-medium">{{ metric.label }}</h5>
                  <span class="text-sm" :class="metric.trend === 'up' ? 'text-green-600' : metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'">
                    <i :class="getTrendIcon(metric.trend)" class="mr-1"></i>
                    {{ metric.change }}
                  </span>
                </div>
                <div class="text-2xl font-bold mb-2" :class="getMetricColor(metric.status)">
                  {{ metric.value }}
                </div>
                <div class="text-sm text-gray-600 dark:text-gray-400">{{ metric.description }}</div>
                
                <!-- Progress Bar -->
                <div class="mt-3">
                  <div class="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Target: {{ metric.target }}</span>
                    <span>{{ metric.progress }}%</span>
                  </div>
                  <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      class="h-2 rounded-full transition-all duration-300"
                      :class="getProgressColor(metric.status)"
                      :style="{ width: `${metric.progress}%` }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Analysis Insights -->
          <div>
            <h4 class="text-lg font-semibold mb-4">AI Analysis & Insights</h4>
            
            <div class="space-y-4">
              <!-- Overall Score -->
              <div class="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 text-center">
                <div class="text-3xl font-bold text-blue-600 mb-2">{{ analysisData.overallScore }}/100</div>
                <div class="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">Campaign Health Score</div>
                <div class="text-sm text-blue-700 dark:text-blue-300">{{ getScoreDescription(analysisData.overallScore) }}</div>
              </div>
              
              <!-- Key Insights -->
              <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <h5 class="font-medium mb-3">Key Insights</h5>
                <div class="space-y-3">
                  <div
                    v-for="insight in analysisData.insights"
                    :key="insight.id"
                    class="flex items-start space-x-3 p-3 rounded-lg"
                    :class="getInsightClass(insight.type)"
                  >
                    <i :class="getInsightIcon(insight.type)" class="mt-1"></i>
                    <div>
                      <div class="font-medium text-sm">{{ insight.title }}</div>
                      <div class="text-xs opacity-90">{{ insight.description }}</div>
                      <div v-if="insight.impact" class="text-xs mt-1 font-medium">
                        Potential Impact: {{ insight.impact }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Recommendations -->
              <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h5 class="font-medium text-green-800 dark:text-green-200 mb-3">
                  <i class="fas fa-lightbulb mr-2"></i>
                  Top Recommendations
                </h5>
                <div class="space-y-2">
                  <div
                    v-for="(recommendation, index) in analysisData.recommendations"
                    :key="index"
                    class="text-sm text-green-700 dark:text-green-300"
                  >
                    <span class="font-medium">{{ index + 1 }}.</span> {{ recommendation }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Optimization Strategy -->
      <div v-if="currentStep === 3" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Optimization Strategy</h3>
        
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Optimization Areas -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Select Optimization Areas</h4>
            
            <div class="space-y-3">
              <div
                v-for="area in optimizationAreas"
                :key="area.key"
                class="optimization-area border rounded-lg p-4 cursor-pointer transition-all"
                :class="{
                  'border-blue-500 bg-blue-50 dark:bg-blue-900/20': optimizationData.selectedAreas.includes(area.key),
                  'border-gray-300 dark:border-gray-600 hover:border-gray-400': !optimizationData.selectedAreas.includes(area.key)
                }"
                @click="toggleOptimizationArea(area.key)"
              >
                <div class="flex items-center justify-between mb-2">
                  <div class="flex items-center space-x-3">
                    <i :class="area.icon" class="text-lg text-blue-600"></i>
                    <h5 class="font-semibold">{{ area.label }}</h5>
                  </div>
                  <div class="flex items-center space-x-2">
                    <span class="text-sm px-2 py-1 rounded-full" :class="getPriorityClass(area.priority)">
                      {{ area.priority }}
                    </span>
                    <input
                      type="checkbox"
                      :checked="optimizationData.selectedAreas.includes(area.key)"
                      class="form-checkbox"
                      @click.stop
                    />
                  </div>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">{{ area.description }}</p>
                <div class="text-xs text-gray-500">
                  Expected Impact: <span class="font-medium text-green-600">{{ area.impact }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Strategy Configuration -->
          <div>
            <h4 class="text-lg font-semibold mb-4">Strategy Configuration</h4>
            
            <div class="space-y-6">
              <!-- Optimization Goal -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Primary Optimization Goal
                </label>
                <select
                  v-model="optimizationData.goal"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Select goal</option>
                  <option v-for="goal in optimizationGoals" :key="goal.value" :value="goal.value">
                    {{ goal.label }}
                  </option>
                </select>
              </div>
              
              <!-- Budget Allocation -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Budget Adjustment
                </label>
                <div class="space-y-3">
                  <div class="flex items-center space-x-4">
                    <label class="flex items-center">
                      <input
                        v-model="optimizationData.budgetStrategy"
                        type="radio"
                        value="maintain"
                        class="mr-2"
                      />
                      Maintain current budget
                    </label>
                  </div>
                  <div class="flex items-center space-x-4">
                    <label class="flex items-center">
                      <input
                        v-model="optimizationData.budgetStrategy"
                        type="radio"
                        value="increase"
                        class="mr-2"
                      />
                      Increase budget for high-performing areas
                    </label>
                  </div>
                  <div class="flex items-center space-x-4">
                    <label class="flex items-center">
                      <input
                        v-model="optimizationData.budgetStrategy"
                        type="radio"
                        value="redistribute"
                        class="mr-2"
                      />
                      Redistribute budget based on performance
                    </label>
                  </div>
                </div>
              </div>
              
              <!-- Automation Level -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Automation Level
                </label>
                <div class="space-y-2">
                  <div
                    v-for="level in automationLevels"
                    :key="level.value"
                    @click="optimizationData.automationLevel = level.value"
                    class="p-3 border rounded-lg cursor-pointer transition-all"
                    :class="{
                      'border-blue-500 bg-blue-50 dark:bg-blue-900/20': optimizationData.automationLevel === level.value,
                      'border-gray-300 dark:border-gray-600 hover:border-gray-400': optimizationData.automationLevel !== level.value
                    }"
                  >
                    <div class="flex items-center justify-between">
                      <div>
                        <div class="font-medium">{{ level.label }}</div>
                        <div class="text-sm text-gray-600 dark:text-gray-400">{{ level.description }}</div>
                      </div>
                      <input
                        type="radio"
                        :checked="optimizationData.automationLevel === level.value"
                        class="form-radio"
                        @click.stop
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Schedule -->
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Implementation Schedule
                </label>
                <select
                  v-model="optimizationData.schedule"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="immediate">Implement immediately</option>
                  <option value="gradual">Gradual implementation (3-5 days)</option>
                  <option value="scheduled">Schedule for specific time</option>
                  <option value="test">A/B test first</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 4: Implementation Plan -->
      <div v-if="currentStep === 4" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Implementation Plan</h3>
        
        <div class="space-y-6">
          <!-- Plan Overview -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Optimization Plan Summary</h4>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div class="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div class="text-2xl font-bold text-blue-600 mb-2">{{ optimizationData.selectedAreas.length }}</div>
                <div class="text-sm text-blue-800 dark:text-blue-200">Areas to Optimize</div>
              </div>
              <div class="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div class="text-2xl font-bold text-green-600 mb-2">{{ estimatedImpact.improvement }}%</div>
                <div class="text-sm text-green-800 dark:text-green-200">Expected Improvement</div>
              </div>
              <div class="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div class="text-2xl font-bold text-purple-600 mb-2">{{ estimatedImpact.timeline }}</div>
                <div class="text-sm text-purple-800 dark:text-purple-200">Implementation Time</div>
              </div>
            </div>
            
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h5 class="font-medium mb-3">Selected Optimizations</h5>
                <div class="space-y-2">
                  <div
                    v-for="area in getSelectedOptimizationAreas()"
                    :key="area.key"
                    class="flex items-center space-x-3 p-2 bg-gray-50 dark:bg-gray-800 rounded"
                  >
                    <i :class="area.icon" class="text-blue-600"></i>
                    <span class="text-sm">{{ area.label }}</span>
                    <span class="text-xs px-2 py-1 rounded-full" :class="getPriorityClass(area.priority)">
                      {{ area.priority }}
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium mb-3">Configuration</h5>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Goal:</span>
                    <span class="font-medium">{{ getGoalLabel(optimizationData.goal) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Budget Strategy:</span>
                    <span class="font-medium">{{ getBudgetStrategyLabel(optimizationData.budgetStrategy) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Automation:</span>
                    <span class="font-medium">{{ getAutomationLabel(optimizationData.automationLevel) }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Schedule:</span>
                    <span class="font-medium">{{ getScheduleLabel(optimizationData.schedule) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Implementation Steps -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Implementation Steps</h4>
            
            <div class="space-y-4">
              <div
                v-for="(step, index) in implementationSteps"
                :key="index"
                class="flex items-start space-x-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
              >
                <div class="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  {{ index + 1 }}
                </div>
                <div class="flex-1">
                  <h5 class="font-medium mb-1">{{ step.title }}</h5>
                  <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">{{ step.description }}</p>
                  <div class="flex items-center space-x-4 text-xs text-gray-500">
                    <span><i class="fas fa-clock mr-1"></i>{{ step.duration }}</span>
                    <span><i class="fas fa-user mr-1"></i>{{ step.assignee }}</span>
                    <span class="px-2 py-1 rounded-full" :class="getStepStatusClass(step.status)">
                      {{ step.status }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Risk Assessment -->
          <div class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
            <h4 class="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-4">
              <i class="fas fa-exclamation-triangle mr-2"></i>
              Risk Assessment
            </h4>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 class="font-medium text-yellow-800 dark:text-yellow-200 mb-3">Potential Risks</h5>
                <div class="space-y-2">
                  <div
                    v-for="risk in riskAssessment.risks"
                    :key="risk.id"
                    class="text-sm text-yellow-700 dark:text-yellow-300"
                  >
                    <span class="font-medium">{{ risk.level }}:</span> {{ risk.description }}
                  </div>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium text-yellow-800 dark:text-yellow-200 mb-3">Mitigation Strategies</h5>
                <div class="space-y-2">
                  <div
                    v-for="strategy in riskAssessment.mitigations"
                    :key="strategy"
                    class="text-sm text-yellow-700 dark:text-yellow-300"
                  >
                    <i class="fas fa-shield-alt mr-2"></i>{{ strategy }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 5: Review & Execute -->
      <div v-if="currentStep === 5" class="step-content">
        <h3 class="text-xl font-semibold mb-6">Review & Execute</h3>
        
        <div class="space-y-6">
          <!-- Final Review -->
          <div class="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Final Review</h4>
            
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <!-- Campaign Info -->
              <div>
                <h5 class="font-medium mb-3">Campaign Information</h5>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Campaign:</span>
                    <span class="font-medium">{{ optimizationData.selectedCampaign?.name }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Current Performance:</span>
                    <span class="font-medium">{{ optimizationData.selectedCampaign?.performance }}%</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Health Score:</span>
                    <span class="font-medium">{{ analysisData.overallScore }}/100</span>
                  </div>
                </div>
              </div>
              
              <!-- Expected Results -->
              <div>
                <h5 class="font-medium mb-3">Expected Results</h5>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Performance Improvement:</span>
                    <span class="font-medium text-green-600">+{{ estimatedImpact.improvement }}%</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">Cost Reduction:</span>
                    <span class="font-medium text-green-600">-{{ estimatedImpact.costReduction }}%</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600 dark:text-gray-400">ROI Increase:</span>
                    <span class="font-medium text-green-600">+{{ estimatedImpact.roiIncrease }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Execution Options -->
          <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
            <h4 class="text-lg font-semibold mb-4">Execution Options</h4>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 class="font-medium mb-3">Monitoring & Alerts</h5>
                <div class="space-y-2">
                  <label class="flex items-center">
                    <input
                      v-model="executionOptions.enableMonitoring"
                      type="checkbox"
                      class="mr-2"
                    />
                    Enable real-time monitoring
                  </label>
                  <label class="flex items-center">
                    <input
                      v-model="executionOptions.enableAlerts"
                      type="checkbox"
                      class="mr-2"
                    />
                    Send performance alerts
                  </label>
                  <label class="flex items-center">
                    <input
                      v-model="executionOptions.enableReports"
                      type="checkbox"
                      class="mr-2"
                    />
                    Generate optimization reports
                  </label>
                </div>
              </div>
              
              <div>
                <h5 class="font-medium mb-3">Rollback Options</h5>
                <div class="space-y-2">
                  <label class="flex items-center">
                    <input
                      v-model="executionOptions.enableRollback"
                      type="checkbox"
                      class="mr-2"
                    />
                    Enable automatic rollback
                  </label>
                  <label class="flex items-center">
                    <input
                      v-model="executionOptions.backupSettings"
                      type="checkbox"
                      class="mr-2"
                    />
                    Backup current settings
                  </label>
                </div>
                
                <div class="mt-3">
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Rollback Trigger
                  </label>
                  <select
                    v-model="executionOptions.rollbackTrigger"
                    class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="performance_drop">Performance drop > 20%</option>
                    <option value="cost_increase">Cost increase > 30%</option>
                    <option value="manual">Manual trigger only</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Execution Status -->
          <div v-if="isExecuting" class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <div class="flex items-center justify-center space-x-3 mb-4">
              <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span class="text-blue-800 dark:text-blue-200">Executing optimization plan...</span>
            </div>
            
            <div class="space-y-3">
              <div
                v-for="(step, index) in executionProgress"
                :key="index"
                class="flex items-center justify-between p-3 bg-white dark:bg-gray-900 rounded"
              >
                <div class="flex items-center space-x-3">
                  <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs"
                       :class="getExecutionStatusClass(step.status)">
                    <i v-if="step.status === 'completed'" class="fas fa-check"></i>
                    <i v-else-if="step.status === 'running'" class="fas fa-spinner fa-spin"></i>
                    <span v-else>{{ index + 1 }}</span>
                  </div>
                  <span class="text-sm">{{ step.name }}</span>
                </div>
                <span class="text-xs px-2 py-1 rounded-full" :class="getStepStatusClass(step.status)">
                  {{ step.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Wizard Navigation -->
    <div class="wizard-navigation flex justify-between items-center mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
      <button
        @click="previousStep"
        :disabled="currentStep === 1"
        class="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <i class="fas fa-arrow-left mr-2"></i>
        Previous
      </button>
      
      <div class="flex space-x-2">
        <span
          v-for="(step, index) in steps"
          :key="index"
          class="w-3 h-3 rounded-full"
          :class="{
            'bg-blue-600': index + 1 <= currentStep,
            'bg-gray-300 dark:bg-gray-600': index + 1 > currentStep
          }"
        ></span>
      </div>
      
      <button
        v-if="currentStep < steps.length"
        @click="nextStep"
        :disabled="!canProceed"
        class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Next
        <i class="fas fa-arrow-right ml-2"></i>
      </button>
      
      <button
        v-else
        @click="executeOptimization"
        :disabled="!canExecute || isExecuting"
        class="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <i class="fas fa-rocket mr-2"></i>
        {{ isExecuting ? 'Executing...' : 'Execute Optimization' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'

// Wizard state
const currentStep = ref(1)
const isExecuting = ref(false)

const steps = [
  { title: 'Campaign Selection', description: 'Choose campaign to optimize' },
  { title: 'Performance Analysis', description: 'Analyze current performance' },
  { title: 'Optimization Strategy', description: 'Define optimization approach' },
  { title: 'Implementation Plan', description: 'Plan the implementation' },
  { title: 'Review & Execute', description: 'Review and execute optimization' }
]

// Optimization data
const optimizationData = reactive({
  selectedCampaign: null as any,
  selectedAreas: [] as string[],
  goal: '',
  budgetStrategy: 'maintain',
  automationLevel: 'semi',
  schedule: 'immediate'
})

const analysisData = reactive({
  overallScore: 72,
  insights: [
    {
      id: 1,
      type: 'warning',
      title: 'High Cost Per Click',
      description: 'CPC is 35% above industry average',
      impact: '+15% cost reduction potential'
    },
    {
      id: 2,
      type: 'opportunity',
      title: 'Audience Expansion Opportunity',
      description: 'Similar audiences showing high engagement',
      impact: '+25% reach potential'
    },
    {
      id: 3,
      type: 'success',
      title: 'Strong Creative Performance',
      description: 'Video creatives outperforming by 40%',
      impact: 'Continue current strategy'
    }
  ],
  recommendations: [
    'Reduce bids on underperforming keywords',
    'Expand to lookalike audiences',
    'Increase budget for video creatives',
    'Optimize ad scheduling for peak hours'
  ]
})

const executionOptions = reactive({
  enableMonitoring: true,
  enableAlerts: true,
  enableReports: true,
  enableRollback: true,
  backupSettings: true,
  rollbackTrigger: 'performance_drop'
})

// Mock data
const campaigns = [
  {
    id: 1,
    name: 'Summer Sale Campaign',
    status: 'Active',
    budget: 50000,
    spent: 32000,
    ctr: 2.4,
    cpc: 1.25,
    performance: 68,
    impressions: 1250000,
    clicks: 30000,
    conversions: 450,
    roas: 3.2,
    issues: ['High CPC', 'Low conversion rate']
  },
  {
    id: 2,
    name: 'Brand Awareness Q3',
    status: 'Active',
    budget: 75000,
    spent: 45000,
    ctr: 3.1,
    cpc: 0.95,
    performance: 82,
    impressions: 2100000,
    clicks: 65100,
    conversions: 780,
    roas: 4.1,
    issues: ['Audience fatigue']
  },
  {
    id: 3,
    name: 'Product Launch Campaign',
    status: 'Active',
    budget: 30000,
    spent: 18000,
    ctr: 1.8,
    cpc: 1.85,
    performance: 45,
    impressions: 850000,
    clicks: 15300,
    conversions: 180,
    roas: 2.1,
    issues: ['Poor targeting', 'Low CTR', 'High CPC']
  }
]

const performanceMetrics = [
  {
    key: 'ctr',
    label: 'Click-Through Rate',
    value: '2.4%',
    target: '3.0%',
    progress: 80,
    status: 'warning',
    trend: 'down',
    change: '-0.3%',
    description: 'Below target, needs improvement'
  },
  {
    key: 'cpc',
    label: 'Cost Per Click',
    value: '$1.25',
    target: '$0.95',
    progress: 65,
    status: 'danger',
    trend: 'up',
    change: '+$0.15',
    description: 'Above target, optimization needed'
  },
  {
    key: 'roas',
    label: 'Return on Ad Spend',
    value: '3.2x',
    target: '4.0x',
    progress: 80,
    status: 'warning',
    trend: 'up',
    change: '+0.2x',
    description: 'Improving but below target'
  },
  {
    key: 'conversion_rate',
    label: 'Conversion Rate',
    value: '1.5%',
    target: '2.5%',
    progress: 60,
    status: 'danger',
    trend: 'stable',
    change: '0%',
    description: 'Significantly below target'
  }
]

const optimizationAreas = [
  {
    key: 'bidding',
    label: 'Bid Optimization',
    description: 'Optimize bidding strategy and bid amounts',
    icon: 'fas fa-dollar-sign',
    priority: 'High',
    impact: '+20% cost efficiency'
  },
  {
    key: 'targeting',
    label: 'Audience Targeting',
    description: 'Refine audience targeting and expand reach',
    icon: 'fas fa-users',
    priority: 'High',
    impact: '+25% reach'
  },
  {
    key: 'creative',
    label: 'Creative Optimization',
    description: 'Optimize ad creatives and messaging',
    icon: 'fas fa-palette',
    priority: 'Medium',
    impact: '+15% engagement'
  },
  {
    key: 'scheduling',
    label: 'Ad Scheduling',
    description: 'Optimize ad delivery timing',
    icon: 'fas fa-clock',
    priority: 'Medium',
    impact: '+10% efficiency'
  },
  {
    key: 'budget',
    label: 'Budget Allocation',
    description: 'Redistribute budget across campaigns',
    icon: 'fas fa-chart-pie',
    priority: 'High',
    impact: '+18% ROI'
  },
  {
    key: 'keywords',
    label: 'Keyword Optimization',
    description: 'Optimize keyword strategy and negative keywords',
    icon: 'fas fa-search',
    priority: 'Medium',
    impact: '+12% relevance'
  }
]

const optimizationGoals = [
  { value: 'ctr', label: 'Improve Click-Through Rate' },
  { value: 'cpc', label: 'Reduce Cost Per Click' },
  { value: 'roas', label: 'Increase Return on Ad Spend' },
  { value: 'conversions', label: 'Increase Conversions' },
  { value: 'reach', label: 'Expand Reach' },
  { value: 'engagement', label: 'Improve Engagement' }
]

const automationLevels = [
  {
    value: 'manual',
    label: 'Manual',
    description: 'All changes require manual approval'
  },
  {
    value: 'semi',
    label: 'Semi-Automated',
    description: 'Minor adjustments automated, major changes require approval'
  },
  {
    value: 'full',
    label: 'Fully Automated',
    description: 'All optimizations applied automatically'
  }
]

const estimatedImpact = reactive({
  improvement: 25,
  costReduction: 15,
  roiIncrease: 30,
  timeline: '3-5 days'
})

const implementationSteps = [
  {
    title: 'Backup Current Settings',
    description: 'Create backup of current campaign configuration',
    duration: '5 minutes',
    assignee: 'System',
    status: 'Pending'
  },
  {
    title: 'Optimize Bidding Strategy',
    description: 'Implement new bidding rules and adjust bid amounts',
    duration: '15 minutes',
    assignee: 'AI Engine',
    status: 'Pending'
  },
  {
    title: 'Update Audience Targeting',
    description: 'Expand audience targeting and add lookalike audiences',
    duration: '10 minutes',
    assignee: 'AI Engine',
    status: 'Pending'
  },
  {
    title: 'Redistribute Budget',
    description: 'Reallocate budget based on performance data',
    duration: '5 minutes',
    assignee: 'System',
    status: 'Pending'
  },
  {
    title: 'Enable Monitoring',
    description: 'Set up performance monitoring and alerts',
    duration: '3 minutes',
    assignee: 'System',
    status: 'Pending'
  }
]

const riskAssessment = {
  risks: [
    {
      id: 1,
      level: 'Low',
      description: 'Temporary performance fluctuation during optimization'
    },
    {
      id: 2,
      level: 'Medium',
      description: 'Potential increase in CPC during audience expansion'
    },
    {
      id: 3,
      level: 'Low',
      description: 'Learning period may affect delivery for 24-48 hours'
    }
  ],
  mitigations: [
    'Gradual implementation to minimize impact',
    'Real-time monitoring with automatic rollback triggers',
    'Conservative budget adjustments initially',
    'A/B testing for major changes'
  ]
}

const executionProgress = ref([
  { name: 'Backup Current Settings', status: 'pending' },
  { name: 'Optimize Bidding Strategy', status: 'pending' },
  { name: 'Update Audience Targeting', status: 'pending' },
  { name: 'Redistribute Budget', status: 'pending' },
  { name: 'Enable Monitoring', status: 'pending' }
])

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return optimizationData.selectedCampaign !== null
    case 2:
      return true
    case 3:
      return optimizationData.selectedAreas.length > 0 && optimizationData.goal
    case 4:
    case 5:
      return true
    default:
      return false
  }
})

const canExecute = computed(() => {
  return optimizationData.selectedCampaign && optimizationData.selectedAreas.length > 0 && optimizationData.goal
})

// Methods
const nextStep = () => {
  if (canProceed.value && currentStep.value < steps.length) {
    currentStep.value++
  }
}

const previousStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const getStatusClass = (status: string) => {
  const classes = {
    'Active': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200',
    'Paused': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200',
    'Ended': 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getPerformanceColor = (performance: number) => {
  if (performance >= 80) return 'bg-green-500'
  if (performance >= 60) return 'bg-yellow-500'
  return 'bg-red-500'
}

const getTrendIcon = (trend: string) => {
  const icons = {
    'up': 'fas fa-arrow-up',
    'down': 'fas fa-arrow-down',
    'stable': 'fas fa-minus'
  }
  return icons[trend as keyof typeof icons] || 'fas fa-minus'
}

const getMetricColor = (status: string) => {
  const colors = {
    'success': 'text-green-600',
    'warning': 'text-yellow-600',
    'danger': 'text-red-600'
  }
  return colors[status as keyof typeof colors] || 'text-gray-600'
}

const getProgressColor = (status: string) => {
  const colors = {
    'success': 'bg-green-500',
    'warning': 'bg-yellow-500',
    'danger': 'bg-red-500'
  }
  return colors[status as keyof typeof colors] || 'bg-gray-500'
}

const getScoreDescription = (score: number) => {
  if (score >= 90) return 'Excellent performance'
  if (score >= 80) return 'Good performance with minor improvements needed'
  if (score >= 70) return 'Average performance with optimization opportunities'
  if (score >= 60) return 'Below average performance, optimization recommended'
  return 'Poor performance, immediate optimization required'
}

const getInsightClass = (type: string) => {
  const classes = {
    'success': 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200',
    'warning': 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200',
    'opportunity': 'bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200'
  }
  return classes[type as keyof typeof classes] || 'bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
}

const getInsightIcon = (type: string) => {
  const icons = {
    'success': 'fas fa-check-circle text-green-600',
    'warning': 'fas fa-exclamation-triangle text-yellow-600',
    'opportunity': 'fas fa-lightbulb text-blue-600'
  }
  return icons[type as keyof typeof icons] || 'fas fa-info-circle text-gray-600'
}

const getPriorityClass = (priority: string) => {
  const classes = {
    'High': 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200',
    'Medium': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200',
    'Low': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200'
  }
  return classes[priority as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getStepStatusClass = (status: string) => {
  const classes = {
    'Pending': 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200',
    'Running': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200',
    'Completed': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200',
    'pending': 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200',
    'running': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200',
    'completed': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getExecutionStatusClass = (status: string) => {
  const classes = {
    'pending': 'bg-gray-200 text-gray-600',
    'running': 'bg-blue-500 text-white',
    'completed': 'bg-green-500 text-white'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-200 text-gray-600'
}

const toggleOptimizationArea = (area: string) => {
  const index = optimizationData.selectedAreas.indexOf(area)
  if (index > -1) {
    optimizationData.selectedAreas.splice(index, 1)
  } else {
    optimizationData.selectedAreas.push(area)
  }
}

const getSelectedOptimizationAreas = () => {
  return optimizationAreas.filter(area => optimizationData.selectedAreas.includes(area.key))
}

const getGoalLabel = (goal: string) => {
  return optimizationGoals.find(g => g.value === goal)?.label || goal
}

const getBudgetStrategyLabel = (strategy: string) => {
  const labels = {
    'maintain': 'Maintain current budget',
    'increase': 'Increase budget for high-performing areas',
    'redistribute': 'Redistribute budget based on performance'
  }
  return labels[strategy as keyof typeof labels] || strategy
}

const getAutomationLabel = (level: string) => {
  return automationLevels.find(l => l.value === level)?.label || level
}

const getScheduleLabel = (schedule: string) => {
  const labels = {
    'immediate': 'Implement immediately',
    'gradual': 'Gradual implementation (3-5 days)',
    'scheduled': 'Schedule for specific time',
    'test': 'A/B test first'
  }
  return labels[schedule as keyof typeof labels] || schedule
}

const executeOptimization = async () => {
  isExecuting.value = true
  
  // Simulate execution progress
  for (let i = 0; i < executionProgress.value.length; i++) {
    executionProgress.value[i].status = 'running'
    await new Promise(resolve => setTimeout(resolve, 1000))
    executionProgress.value[i].status = 'completed'
  }
  
  isExecuting.value = false
  
  // Show success message
  alert(`Optimization executed successfully for "${optimizationData.selectedCampaign?.name}"!`)
  
  // Reset or redirect
  // router.push('/dashboard/media-buyer/campaigns')
}

// Initialize
onMounted(() => {
  // Set default values
  optimizationData.selectedAreas = ['bidding', 'targeting']
  optimizationData.goal = 'ctr'
})
</script>

<style scoped>
.optimization-wizard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.step-content {
  min-height: 500px;
}

.campaign-card {
  transition: all 0.2s ease;
}

.campaign-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.optimization-area {
  transition: all 0.2s ease;
}

.optimization-area:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.wizard-navigation {
  position: sticky;
  bottom: 0;
  background: white;
  z-index: 10;
}

.dark .wizard-navigation {
  background: rgb(17, 24, 39);
}

@media (max-width: 768px) {
  .optimization-wizard {
    padding: 1rem;
  }
  
  .step-content {
    min-height: 400px;
  }
}
</style>


