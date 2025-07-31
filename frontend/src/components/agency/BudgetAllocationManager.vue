<template>
  <div class="budget-allocation-manager">
    <div class="manager-header">
      <div class="header-left">
        <h2 class="text-xl font-bold">Budget Allocation Manager</h2>
        <p class="text-sm text-gray-500">Optimize your agency's budget allocation across clients, campaigns, and channels</p>
      </div>
      <div class="header-right">
        <div class="time-filter">
          <select v-model="selectedTimeframe" class="select-input" @change="refreshData">
            <option value="currentMonth">Current Month</option>
            <option value="currentQuarter">Current Quarter</option>
            <option value="currentYear">Current Year</option>
            <option value="custom">Custom Range</option>
          </select>
          <div v-if="selectedTimeframe === 'custom'" class="date-range-picker">
            <input type="date" v-model="customDateRange.start" class="date-input" @change="refreshData" />
            <span class="mx-2">to</span>
            <input type="date" v-model="customDateRange.end" class="date-input" @change="refreshData" />
          </div>
        </div>
        <div class="action-buttons">
          <button class="btn-outline" @click="exportBudgetData">
            <i class="fas fa-download mr-2"></i>Export
          </button>
          <button class="btn-primary" @click="showBudgetPlanningModal = true">
            <i class="fas fa-plus mr-2"></i>New Budget Plan
          </button>
        </div>
      </div>
    </div>

    <div class="budget-overview">
      <div class="overview-cards">
        <div class="overview-card">
          <div class="card-icon">
            <i class="fas fa-wallet"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">Total Budget</h3>
            <p class="card-value">{{ formatCurrency(budgetSummary.totalBudget) }}</p>
            <p class="card-subtitle">{{ budgetSummary.totalBudgetChange }}</p>
          </div>
        </div>

        <div class="overview-card">
          <div class="card-icon">
            <i class="fas fa-chart-pie"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">Allocated</h3>
            <p class="card-value">{{ formatCurrency(budgetSummary.allocatedBudget) }}</p>
            <p class="card-subtitle">{{ getAllocationPercentage() }}% of total budget</p>
          </div>
        </div>

        <div class="overview-card">
          <div class="card-icon">
            <i class="fas fa-coins"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">Remaining</h3>
            <p class="card-value">{{ formatCurrency(budgetSummary.remainingBudget) }}</p>
            <p class="card-subtitle">{{ getRemainingPercentage() }}% of total budget</p>
          </div>
        </div>

        <div class="overview-card">
          <div class="card-icon">
            <i class="fas fa-chart-line"></i>
          </div>
          <div class="card-content">
            <h3 class="card-title">Projected ROI</h3>
            <p class="card-value">{{ budgetSummary.projectedROI }}x</p>
            <p class="card-subtitle">{{ budgetSummary.projectedROIChange }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="allocation-tabs">
      <div class="tabs-header">
        <button 
          v-for="tab in tabs" 
          :key="tab.id" 
          class="tab-button" 
          :class="{ 'active': activeTab === tab.id }" 
          @click="activeTab = tab.id"
        >
          <i :class="tab.icon"></i>
          {{ tab.label }}
        </button>
      </div>

      <div class="tab-content">
        <!-- Client Allocation Tab -->
        <div v-if="activeTab === 'clients'" class="allocation-section">
          <div class="section-header">
            <h3 class="text-lg font-semibold">Client Budget Allocation</h3>
            <div class="header-actions">
              <div class="search-box">
                <i class="fas fa-search search-icon"></i>
                <input type="text" v-model="clientSearchQuery" placeholder="Search clients..." class="search-input" />
              </div>
              <button class="btn-outline" @click="showClientAllocationModal = true">
                <i class="fas fa-sliders-h mr-1"></i>Adjust Allocations
              </button>
            </div>
          </div>

          <div class="allocation-chart-container">
            <div class="chart-wrapper">
              <canvas ref="clientAllocationChart"></canvas>
            </div>
            <div class="allocation-legend">
              <div v-for="(client, index) in filteredClientAllocations" :key="index" class="legend-item">
                <div class="color-indicator" :style="{ backgroundColor: getChartColor(index) }"></div>
                <div class="legend-content">
                  <div class="legend-title">{{ client.name }}</div>
                  <div class="legend-value">{{ formatCurrency(client.allocation) }} ({{ getPercentage(client.allocation, budgetSummary.allocatedBudget) }}%)</div>
                </div>
                <div class="legend-actions">
                  <button class="action-btn" @click="viewClientDetails(client)">
                    <i class="fas fa-eye"></i>
                  </button>
                  <button class="action-btn" @click="editClientAllocation(client)">
                    <i class="fas fa-pencil-alt"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Campaign Allocation Tab -->
        <div v-if="activeTab === 'campaigns'" class="allocation-section">
          <div class="section-header">
            <h3 class="text-lg font-semibold">Campaign Budget Allocation</h3>
            <div class="header-actions">
              <div class="search-box">
                <i class="fas fa-search search-icon"></i>
                <input type="text" v-model="campaignSearchQuery" placeholder="Search campaigns..." class="search-input" />
              </div>
              <div class="filter-dropdown">
                <select v-model="campaignClientFilter" class="select-input">
                  <option value="">All Clients</option>
                  <option v-for="client in clientAllocations" :key="client.id" :value="client.id">{{ client.name }}</option>
                </select>
              </div>
              <button class="btn-outline" @click="showCampaignAllocationModal = true">
                <i class="fas fa-sliders-h mr-1"></i>Adjust Allocations
              </button>
            </div>
          </div>

          <div class="allocation-table-container">
            <table class="allocation-table">
              <thead>
                <tr>
                  <th @click="sortCampaigns('name')">Campaign
                    <i class="fas" :class="getSortIconClass('name')"></i>
                  </th>
                  <th @click="sortCampaigns('client')">Client
                    <i class="fas" :class="getSortIconClass('client')"></i>
                  </th>
                  <th @click="sortCampaigns('status')">Status
                    <i class="fas" :class="getSortIconClass('status')"></i>
                  </th>
                  <th @click="sortCampaigns('allocation')">Budget
                    <i class="fas" :class="getSortIconClass('allocation')"></i>
                  </th>
                  <th @click="sortCampaigns('spent')">Spent
                    <i class="fas" :class="getSortIconClass('spent')"></i>
                  </th>
                  <th @click="sortCampaigns('remaining')">Remaining
                    <i class="fas" :class="getSortIconClass('remaining')"></i>
                  </th>
                  <th @click="sortCampaigns('performance')">Performance
                    <i class="fas" :class="getSortIconClass('performance')"></i>
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(campaign, index) in filteredCampaignAllocations" :key="index">
                  <td>{{ campaign.name }}</td>
                  <td>{{ campaign.client }}</td>
                  <td>
                    <span class="status-badge" :class="getStatusClass(campaign.status)">
                      {{ campaign.status }}
                    </span>
                  </td>
                  <td>{{ formatCurrency(campaign.allocation) }}</td>
                  <td>{{ formatCurrency(campaign.spent) }}</td>
                  <td>{{ formatCurrency(campaign.remaining) }}</td>
                  <td>
                    <div class="performance-indicator" :class="getPerformanceClass(campaign.performance)">
                      <i class="fas" :class="getPerformanceIcon(campaign.performance)"></i>
                      {{ campaign.performance }}
                    </div>
                  </td>
                  <td class="actions-cell">
                    <button class="action-btn" @click="viewCampaignDetails(campaign)">
                      <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn" @click="editCampaignAllocation(campaign)">
                      <i class="fas fa-pencil-alt"></i>
                    </button>
                  </td>
                </tr>
                <tr v-if="filteredCampaignAllocations.length === 0">
                  <td colspan="8" class="empty-state">No campaigns found</td>
                </tr>
              </tbody>
            </table>

            <div class="pagination">
              <button class="pagination-btn" :disabled="campaignPage === 1" @click="campaignPage--">
                <i class="fas fa-chevron-left"></i>
              </button>
              <span class="pagination-info">Page {{ campaignPage }} of {{ totalCampaignPages }}</span>
              <button class="pagination-btn" :disabled="campaignPage === totalCampaignPages" @click="campaignPage++">
                <i class="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Channel Allocation Tab -->
        <div v-if="activeTab === 'channels'" class="allocation-section">
          <div class="section-header">
            <h3 class="text-lg font-semibold">Channel Budget Allocation</h3>
            <div class="header-actions">
              <button class="btn-outline" @click="showChannelAllocationModal = true">
                <i class="fas fa-sliders-h mr-1"></i>Adjust Allocations
              </button>
              <button class="btn-outline" @click="showChannelRecommendationModal = true">
                <i class="fas fa-magic mr-1"></i>Get Recommendations
              </button>
            </div>
          </div>

          <div class="allocation-grid">
            <div class="allocation-chart-container">
              <div class="chart-wrapper">
                <canvas ref="channelAllocationChart"></canvas>
              </div>
            </div>

            <div class="channel-metrics">
              <h4 class="text-md font-semibold mb-3">Channel Performance Metrics</h4>
              <table class="metrics-table">
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th>Budget</th>
                    <th>ROI</th>
                    <th>CPA</th>
                    <th>Conversion Rate</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(channel, index) in channelAllocations" :key="index">
                    <td>
                      <div class="channel-name">
                        <i :class="getChannelIcon(channel.name)"></i>
                        {{ channel.name }}
                      </div>
                    </td>
                    <td>{{ formatCurrency(channel.allocation) }}</td>
                    <td :class="getMetricClass(channel.roi, 'roi')">{{ channel.roi }}x</td>
                    <td :class="getMetricClass(channel.cpa, 'cpa')">{{ formatCurrency(channel.cpa) }}</td>
                    <td :class="getMetricClass(channel.conversionRate, 'conversionRate')">{{ channel.conversionRate }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Budget History Tab -->
        <div v-if="activeTab === 'history'" class="allocation-section">
          <div class="section-header">
            <h3 class="text-lg font-semibold">Budget History & Forecasting</h3>
            <div class="header-actions">
              <div class="view-toggle">
                <button 
                  class="toggle-btn" 
                  :class="{ 'active': historyView === 'monthly' }" 
                  @click="historyView = 'monthly'"
                >
                  Monthly
                </button>
                <button 
                  class="toggle-btn" 
                  :class="{ 'active': historyView === 'quarterly' }" 
                  @click="historyView = 'quarterly'"
                >
                  Quarterly
                </button>
                <button 
                  class="toggle-btn" 
                  :class="{ 'active': historyView === 'yearly' }" 
                  @click="historyView = 'yearly'"
                >
                  Yearly
                </button>
              </div>
              <div class="forecast-toggle">
                <label class="toggle-switch">
                  <input type="checkbox" v-model="showForecast" @change="updateHistoryChart" />
                  <span class="toggle-slider"></span>
                </label>
                <span class="toggle-label">Show Forecast</span>
              </div>
            </div>
          </div>

          <div class="history-chart-container">
            <canvas ref="budgetHistoryChart"></canvas>
          </div>

          <div class="forecast-insights" v-if="showForecast">
            <h4 class="text-md font-semibold mb-3">Budget Forecast Insights</h4>
            <div class="insights-grid">
              <div class="insight-card" v-for="(insight, index) in forecastInsights" :key="index">
                <div class="insight-icon">
                  <i :class="insight.icon"></i>
                </div>
                <div class="insight-content">
                  <h5 class="insight-title">{{ insight.title }}</h5>
                  <p class="insight-description">{{ insight.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <!-- Client Allocation Modal -->
    <div v-if="showClientAllocationModal" class="modal-backdrop">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="text-xl font-bold">Adjust Client Budget Allocations</h3>
          <button class="close-btn" @click="showClientAllocationModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="allocation-form">
            <div class="form-header">
              <p>Total Budget: {{ formatCurrency(budgetSummary.totalBudget) }}</p>
              <p>Allocated: {{ formatCurrency(getTotalClientAllocation()) }} ({{ getAllocationPercentage() }}%)</p>
              <p>Remaining: {{ formatCurrency(budgetSummary.remainingBudget) }} ({{ getRemainingPercentage() }}%)</p>
            </div>

            <div class="allocation-sliders">
              <div v-for="(client, index) in clientAllocations" :key="index" class="allocation-slider">
                <div class="slider-header">
                  <span class="slider-label">{{ client.name }}</span>
                  <span class="slider-value">{{ formatCurrency(client.allocation) }} ({{ getPercentage(client.allocation, budgetSummary.totalBudget) }}%)</span>
                </div>
                <input 
                  type="range" 
                  v-model.number="client.allocation" 
                  :min="0" 
                  :max="budgetSummary.totalBudget" 
                  :step="1000" 
                  class="range-slider"
                  @input="updateClientAllocations"
                />
                <div class="slider-inputs">
                  <input 
                    type="number" 
                    v-model.number="client.allocation" 
                    :min="0" 
                    :max="budgetSummary.totalBudget" 
                    class="number-input"
                    @input="updateClientAllocations"
                  />
                  <input 
                    type="number" 
                    v-model.number="client.percentage" 
                    :min="0" 
                    :max="100" 
                    class="number-input"
                    @input="updateClientAllocationFromPercentage(client)"
                  />%
                </div>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-outline" @click="resetClientAllocations">Reset</button>
            <button class="btn-outline" @click="distributeEvenlyClients">Distribute Evenly</button>
            <button class="btn-primary" @click="saveClientAllocations">Save Allocations</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Allocation Modal -->
    <div v-if="showCampaignAllocationModal" class="modal-backdrop">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="text-xl font-bold">Adjust Campaign Budget Allocations</h3>
          <button class="close-btn" @click="showCampaignAllocationModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="allocation-form">
            <div class="form-header">
              <div class="client-filter">
                <label for="campaignClientFilterModal">Filter by Client:</label>
                <select id="campaignClientFilterModal" v-model="campaignClientFilterModal" class="select-input" @change="filterCampaignsByClient">
                  <option value="">All Clients</option>
                  <option v-for="client in clientAllocations" :key="client.id" :value="client.id">{{ client.name }}</option>
                </select>
              </div>
              <div class="allocation-summary">
                <p>Client Budget: {{ formatCurrency(getSelectedClientBudget()) }}</p>
                <p>Allocated: {{ formatCurrency(getTotalCampaignAllocation()) }} ({{ getCampaignAllocationPercentage() }}%)</p>
                <p>Remaining: {{ formatCurrency(getCampaignRemainingBudget()) }} ({{ getCampaignRemainingPercentage() }}%)</p>
              </div>
            </div>

            <div class="allocation-sliders">
              <div v-for="(campaign, index) in filteredCampaignsForModal" :key="index" class="allocation-slider">
                <div class="slider-header">
                  <span class="slider-label">{{ campaign.name }}</span>
                  <span class="slider-value">{{ formatCurrency(campaign.allocation) }} ({{ getPercentage(campaign.allocation, getSelectedClientBudget()) }}%)</span>
                </div>
                <input 
                  type="range" 
                  v-model.number="campaign.allocation" 
                  :min="0" 
                  :max="getSelectedClientBudget()" 
                  :step="500" 
                  class="range-slider"
                  @input="updateCampaignAllocations"
                />
                <div class="slider-inputs">
                  <input 
                    type="number" 
                    v-model.number="campaign.allocation" 
                    :min="0" 
                    :max="getSelectedClientBudget()" 
                    class="number-input"
                    @input="updateCampaignAllocations"
                  />
                  <input 
                    type="number" 
                    v-model.number="campaign.percentage" 
                    :min="0" 
                    :max="100" 
                    class="number-input"
                    @input="updateCampaignAllocationFromPercentage(campaign)"
                  />%
                </div>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-outline" @click="resetCampaignAllocations">Reset</button>
            <button class="btn-outline" @click="distributeEvenlyCampaigns">Distribute Evenly</button>
            <button class="btn-primary" @click="saveCampaignAllocations">Save Allocations</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Channel Allocation Modal -->
    <div v-if="showChannelAllocationModal" class="modal-backdrop">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="text-xl font-bold">Adjust Channel Budget Allocations</h3>
          <button class="close-btn" @click="showChannelAllocationModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="allocation-form">
            <div class="form-header">
              <p>Total Budget: {{ formatCurrency(budgetSummary.totalBudget) }}</p>
              <p>Allocated: {{ formatCurrency(getTotalChannelAllocation()) }} ({{ getChannelAllocationPercentage() }}%)</p>
              <p>Remaining: {{ formatCurrency(getChannelRemainingBudget()) }} ({{ getChannelRemainingPercentage() }}%)</p>
            </div>

            <div class="allocation-sliders">
              <div v-for="(channel, index) in channelAllocations" :key="index" class="allocation-slider">
                <div class="slider-header">
                  <span class="slider-label">
                    <i :class="getChannelIcon(channel.name)"></i>
                    {{ channel.name }}
                  </span>
                  <span class="slider-value">{{ formatCurrency(channel.allocation) }} ({{ getPercentage(channel.allocation, budgetSummary.totalBudget) }}%)</span>
                </div>
                <input 
                  type="range" 
                  v-model.number="channel.allocation" 
                  :min="0" 
                  :max="budgetSummary.totalBudget" 
                  :step="1000" 
                  class="range-slider"
                  @input="updateChannelAllocations"
                />
                <div class="slider-inputs">
                  <input 
                    type="number" 
                    v-model.number="channel.allocation" 
                    :min="0" 
                    :max="budgetSummary.totalBudget" 
                    class="number-input"
                    @input="updateChannelAllocations"
                  />
                  <input 
                    type="number" 
                    v-model.number="channel.percentage" 
                    :min="0" 
                    :max="100" 
                    class="number-input"
                    @input="updateChannelAllocationFromPercentage(channel)"
                  />%
                </div>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-outline" @click="resetChannelAllocations">Reset</button>
            <button class="btn-outline" @click="distributeEvenlyChannels">Distribute Evenly</button>
            <button class="btn-primary" @click="saveChannelAllocations">Save Allocations</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Channel Recommendation Modal -->
    <div v-if="showChannelRecommendationModal" class="modal-backdrop">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="text-xl font-bold">Channel Budget Recommendations</h3>
          <button class="close-btn" @click="showChannelRecommendationModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="recommendation-header">
            <p>Our AI has analyzed your channel performance and recommends the following budget allocation to maximize ROI:</p>
          </div>

          <div class="recommendation-comparison">
            <div class="comparison-column">
              <h4 class="text-md font-semibold mb-3">Current Allocation</h4>
              <div class="chart-wrapper small">
                <canvas ref="currentAllocationChart"></canvas>
              </div>
              <div class="metrics-summary">
                <div class="metric">
                  <span class="metric-label">Projected ROI:</span>
                  <span class="metric-value">{{ budgetSummary.projectedROI }}x</span>
                </div>
                <div class="metric">
                  <span class="metric-label">Avg. CPA:</span>
                  <span class="metric-value">{{ formatCurrency(getAverageCPA()) }}</span>
                </div>
                <div class="metric">
                  <span class="metric-label">Avg. Conversion Rate:</span>
                  <span class="metric-value">{{ getAverageConversionRate() }}%</span>
                </div>
              </div>
            </div>

            <div class="comparison-divider">
              <i class="fas fa-arrow-right"></i>
            </div>

            <div class="comparison-column">
              <h4 class="text-md font-semibold mb-3">Recommended Allocation</h4>
              <div class="chart-wrapper small">
                <canvas ref="recommendedAllocationChart"></canvas>
              </div>
              <div class="metrics-summary">
                <div class="metric">
                  <span class="metric-label">Projected ROI:</span>
                  <span class="metric-value improvement">{{ recommendedMetrics.projectedROI }}x</span>
                </div>
                <div class="metric">
                  <span class="metric-label">Avg. CPA:</span>
                  <span class="metric-value improvement">{{ formatCurrency(recommendedMetrics.averageCPA) }}</span>
                </div>
                <div class="metric">
                  <span class="metric-label">Avg. Conversion Rate:</span>
                  <span class="metric-value improvement">{{ recommendedMetrics.averageConversionRate }}%</span>
                </div>
              </div>
            </div>
          </div>

          <div class="recommendation-details">
            <h4 class="text-md font-semibold mb-3">Recommended Changes</h4>
            <table class="recommendation-table">
              <thead>
                <tr>
                  <th>Channel</th>
                  <th>Current Budget</th>
                  <th>Recommended Budget</th>
                  <th>Change</th>
                  <th>Reasoning</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(recommendation, index) in channelRecommendations" :key="index">
                  <td>
                    <div class="channel-name">
                      <i :class="getChannelIcon(recommendation.name)"></i>
                      {{ recommendation.name }}
                    </div>
                  </td>
                  <td>{{ formatCurrency(recommendation.currentAllocation) }}</td>
                  <td>{{ formatCurrency(recommendation.recommendedAllocation) }}</td>
                  <td :class="getBudgetChangeClass(recommendation)">
                    <i :class="getBudgetChangeIcon(recommendation)"></i>
                    {{ formatBudgetChange(recommendation) }}
                  </td>
                  <td>{{ recommendation.reasoning }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="form-actions">
            <button class="btn-outline" @click="showChannelRecommendationModal = false">Cancel</button>
            <button class="btn-primary" @click="applyRecommendedAllocations">Apply Recommendations</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Budget Planning Modal -->
    <div v-if="showBudgetPlanningModal" class="modal-backdrop">
      <div class="modal-content wide">
        <div class="modal-header">
          <h3 class="text-xl font-bold">Create New Budget Plan</h3>
          <button class="close-btn" @click="showBudgetPlanningModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="budget-planning-form">
            <div class="form-section">
              <h4 class="section-title">Budget Overview</h4>
              <div class="form-row">
                <div class="form-group">
                  <label for="budgetName">Budget Plan Name</label>
                  <input type="text" id="budgetName" v-model="budgetPlan.name" class="form-input" placeholder="Q3 2023 Marketing Budget" required />
                </div>
                <div class="form-group">
                  <label for="budgetTotal">Total Budget</label>
                  <input type="number" id="budgetTotal" v-model.number="budgetPlan.totalBudget" class="form-input" placeholder="100000" required />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="budgetStartDate">Start Date</label>
                  <input type="date" id="budgetStartDate" v-model="budgetPlan.startDate" class="form-input" required />
                </div>
                <div class="form-group">
                  <label for="budgetEndDate">End Date</label>
                  <input type="date" id="budgetEndDate" v-model="budgetPlan.endDate" class="form-input" required />
                </div>
              </div>
              <div class="form-group">
                <label for="budgetDescription">Description</label>
                <textarea id="budgetDescription" v-model="budgetPlan.description" class="form-textarea" placeholder="Describe the goals and focus of this budget plan"></textarea>
              </div>
            </div>

            <div class="form-section">
              <h4 class="section-title">Initial Allocation Strategy</h4>
              <div class="form-row">
                <div class="form-group">
                  <label for="allocationStrategy">Allocation Method</label>
                  <select id="allocationStrategy" v-model="budgetPlan.allocationStrategy" class="form-input">
                    <option value="manual">Manual Allocation</option>
                    <option value="historical">Based on Historical Performance</option>
                    <option value="equal">Equal Distribution</option>
                    <option value="weighted">Weighted by Client Size</option>
                    <option value="ai">AI Recommended</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="budgetReserve">Budget Reserve (%)</label>
                  <input type="number" id="budgetReserve" v-model.number="budgetPlan.reservePercentage" class="form-input" min="0" max="30" placeholder="10" />
                </div>
              </div>
            </div>

            <div class="form-section">
              <h4 class="section-title">Budget Goals</h4>
              <div class="form-row">
                <div class="form-group">
                  <label for="targetROI">Target ROI</label>
                  <input type="number" id="targetROI" v-model.number="budgetPlan.targetROI" class="form-input" step="0.1" placeholder="3.5" />
                </div>
                <div class="form-group">
                  <label for="targetCPA">Target CPA</label>
                  <input type="number" id="targetCPA" v-model.number="budgetPlan.targetCPA" class="form-input" placeholder="50" />
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="targetConversions">Target Conversions</label>
                  <input type="number" id="targetConversions" v-model.number="budgetPlan.targetConversions" class="form-input" placeholder="1000" />
                </div>
                <div class="form-group">
                  <label for="targetRevenue">Target Revenue</label>
                  <input type="number" id="targetRevenue" v-model.number="budgetPlan.targetRevenue" class="form-input" placeholder="350000" />
                </div>
              </div>
            </div>

            <div class="form-section">
              <h4 class="section-title">Budget Constraints</h4>
              <div class="constraints-list">
                <div v-for="(constraint, index) in budgetPlan.constraints" :key="index" class="constraint-item">
                  <div class="constraint-content">
                    <select v-model="constraint.type" class="form-input">
                      <option value="client_min">Client Minimum</option>
                      <option value="client_max">Client Maximum</option>
                      <option value="channel_min">Channel Minimum</option>
                      <option value="channel_max">Channel Maximum</option>
                      <option value="campaign_min">Campaign Minimum</option>
                      <option value="campaign_max">Campaign Maximum</option>
                    </select>
                    <select v-model="constraint.target" class="form-input">
                      <option v-if="constraint.type.startsWith('client')" v-for="client in clientAllocations" :key="client.id" :value="client.id">{{ client.name }}</option>
                      <option v-if="constraint.type.startsWith('channel')" v-for="channel in channelAllocations" :key="channel.id" :value="channel.id">{{ channel.name }}</option>
                      <option v-if="constraint.type.startsWith('campaign')" v-for="campaign in campaignAllocations" :key="campaign.id" :value="campaign.id">{{ campaign.name }}</option>
                    </select>
                    <input type="number" v-model.number="constraint.value" class="form-input" placeholder="Value" />
                    <select v-model="constraint.unit" class="form-input">
                      <option value="amount">Amount ($)</option>
                      <option value="percentage">Percentage (%)</option>
                    </select>
                  </div>
                  <button class="remove-btn" @click="removeConstraint(index)">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
                <button class="btn-outline add-constraint" @click="addConstraint">
                  <i class="fas fa-plus mr-1"></i>Add Constraint
                </button>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-outline" @click="showBudgetPlanningModal = false">Cancel</button>
            <button class="btn-outline" @click="previewBudgetPlan">Preview Allocation</button>
            <button class="btn-primary" @click="saveBudgetPlan">Create Budget Plan</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import Chart from 'chart.js/auto';

// State
const selectedTimeframe = ref('currentMonth');
const customDateRange = ref({
  start: '',
  end: ''
});
const activeTab = ref('clients');
const historyView = ref('monthly');
const showForecast = ref(true);

// Search and filter state
const clientSearchQuery = ref('');
const campaignSearchQuery = ref('');
const campaignClientFilter = ref('');
const campaignClientFilterModal = ref('');

// Pagination state
const campaignPage = ref(1);
const campaignsPerPage = ref(10);

// Sorting state
const campaignSortBy = ref('name');
const campaignSortDirection = ref('asc');

// Modal states
const showClientAllocationModal = ref(false);
const showCampaignAllocationModal = ref(false);
const showChannelAllocationModal = ref(false);
const showChannelRecommendationModal = ref(false);
const showBudgetPlanningModal = ref(false);

// Chart references
const clientAllocationChart = ref(null);
const channelAllocationChart = ref(null);
const budgetHistoryChart = ref(null);
const currentAllocationChart = ref(null);
const recommendedAllocationChart = ref(null);

// Chart instances
let clientChart = null;
let channelChart = null;
let historyChart = null;
let currentChart = null;
let recommendedChart = null;

// Mock data
const budgetSummary = ref({
  totalBudget: 500000,
  allocatedBudget: 425000,
  remainingBudget: 75000,
  totalBudgetChange: '+15% from last period',
  projectedROI: 3.2,
  projectedROIChange: '+0.5 from last period'
});

const clientAllocations = ref([
  { id: 1, name: 'Acme Corporation', allocation: 120000, percentage: 24 },
  { id: 2, name: 'TechStart Inc.', allocation: 85000, percentage: 17 },
  { id: 3, name: 'Global Retail', allocation: 95000, percentage: 19 },
  { id: 4, name: 'HealthPlus', allocation: 65000, percentage: 13 },
  { id: 5, name: 'EduSmart', allocation: 60000, percentage: 12 }
]);

const campaignAllocations = ref([
  { id: 1, name: 'Summer Sale Campaign', client: 'Acme Corporation', clientId: 1, status: 'Active', allocation: 45000, spent: 22500, remaining: 22500, performance: 'Excellent' },
  { id: 2, name: 'Product Launch', client: 'Acme Corporation', clientId: 1, status: 'Active', allocation: 35000, spent: 12000, remaining: 23000, performance: 'Good' },
  { id: 3, name: 'Brand Awareness', client: 'Acme Corporation', clientId: 1, status: 'Active', allocation: 40000, spent: 18000, remaining: 22000, performance: 'Average' },
  { id: 4, name: 'App Download Campaign', client: 'TechStart Inc.', clientId: 2, status: 'Active', allocation: 30000, spent: 15000, remaining: 15000, performance: 'Excellent' },
  { id: 5, name: 'Developer Conference', client: 'TechStart Inc.', clientId: 2, status: 'Planned', allocation: 25000, spent: 0, remaining: 25000, performance: 'Not Started' },
  { id: 6, name: 'Tech Blog Promotion', client: 'TechStart Inc.', clientId: 2, status: 'Active', allocation: 30000, spent: 10000, remaining: 20000, performance: 'Good' },
  { id: 7, name: 'Holiday Shopping', client: 'Global Retail', clientId: 3, status: 'Planned', allocation: 50000, spent: 0, remaining: 50000, performance: 'Not Started' },
  { id: 8, name: 'Loyalty Program', client: 'Global Retail', clientId: 3, status: 'Active', allocation: 45000, spent: 30000, remaining: 15000, performance: 'Good' },
  { id: 9, name: 'Health Awareness', client: 'HealthPlus', clientId: 4, status: 'Active', allocation: 35000, spent: 20000, remaining: 15000, performance: 'Average' },
  { id: 10, name: 'New Clinic Promotion', client: 'HealthPlus', clientId: 4, status: 'Active', allocation: 30000, spent: 15000, remaining: 15000, performance: 'Good' },
  { id: 11, name: 'Online Courses', client: 'EduSmart', clientId: 5, status: 'Active', allocation: 40000, spent: 25000, remaining: 15000, performance: 'Excellent' },
  { id: 12, name: 'Student Enrollment', client: 'EduSmart', clientId: 5, status: 'Paused', allocation: 20000, spent: 10000, remaining: 10000, performance: 'Poor' }
]);

const channelAllocations = ref([
  { id: 1, name: 'Google Ads', allocation: 120000, percentage: 24, roi: 3.5, cpa: 45, conversionRate: 4.2 },
  { id: 2, name: 'Facebook', allocation: 100000, percentage: 20, roi: 2.8, cpa: 52, conversionRate: 3.1 },
  { id: 3, name: 'Instagram', allocation: 75000, percentage: 15, roi: 3.2, cpa: 48, conversionRate: 3.8 },
  { id: 4, name: 'LinkedIn', allocation: 50000, percentage: 10, roi: 2.5, cpa: 65, conversionRate: 2.2 },
  { id: 5, name: 'Twitter', allocation: 30000, percentage: 6, roi: 1.8, cpa: 70, conversionRate: 1.5 },
  { id: 6, name: 'TikTok', allocation: 50000, percentage: 10, roi: 4.0, cpa: 40, conversionRate: 5.0 }
]);

const budgetHistory = ref({
  monthly: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Budget',
        data: [380000, 390000, 410000, 420000, 450000, 470000, 480000, 490000, 500000, null, null, null],
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true
      },
      {
        label: 'Actual Spend',
        data: [375000, 385000, 400000, 415000, 440000, 460000, 470000, 480000, 425000, null, null, null],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true
      },
      {
        label: 'Forecast',
        data: [null, null, null, null, null, null, null, null, null, 510000, 520000, 530000],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderDash: [5, 5],
        fill: true
      }
    ]
  },
  quarterly: {
    labels: ['Q1 2022', 'Q2 2022', 'Q3 2022', 'Q4 2022', 'Q1 2023', 'Q2 2023', 'Q3 2023', 'Q4 2023'],
    datasets: [
      {
        label: 'Budget',
        data: [1100000, 1200000, 1300000, 1350000, 1400000, 1450000, 1500000, null],
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true
      },
      {
        label: 'Actual Spend',
        data: [1080000, 1170000, 1280000, 1320000, 1380000, 1420000, 1275000, null],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true
      },
      {
        label: 'Forecast',
        data: [null, null, null, null, null, null, null, 1550000],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderDash: [5, 5],
        fill: true
      }
    ]
  },
  yearly: {
    labels: ['2019', '2020', '2021', '2022', '2023', '2024'],
    datasets: [
      {
        label: 'Budget',
        data: [4200000, 4500000, 4800000, 5100000, 5400000, null],
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true
      },
      {
        label: 'Actual Spend',
        data: [4150000, 4400000, 4750000, 5050000, 4250000, null],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true
      },
      {
        label: 'Forecast',
        data: [null, null, null, null, null, 5700000],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderDash: [5, 5],
        fill: true
      }
    ]
  }
});

const forecastInsights = ref([
  {
    icon: 'fas fa-chart-line',
    title: 'Budget Growth Trend',
    description: 'Your budget is projected to grow by 5.5% in the next period based on historical patterns.'
  },
  {
    icon: 'fas fa-bullseye',
    title: 'Optimal Allocation',
    description: 'Shifting 10% more budget to digital channels could increase overall ROI by 0.4 points.'
  },
  {
    icon: 'fas fa-calendar-alt',
    title: 'Seasonal Adjustments',
    description: 'Consider increasing Q4 budget by 15% to capitalize on holiday season opportunities.'
  },
  {
    icon: 'fas fa-exclamation-triangle',
    title: 'Risk Assessment',
    description: 'Current allocation may lead to 8% overspend in TikTok channel based on current performance.'
  }
]);

const channelRecommendations = ref([
  {
    name: 'Google Ads',
    currentAllocation: 120000,
    recommendedAllocation: 130000,
    reasoning: 'High ROI and conversion rate justify increased investment'
  },
  {
    name: 'Facebook',
    currentAllocation: 100000,
    recommendedAllocation: 90000,
    reasoning: 'Slight decrease to optimize for better performing channels'
  },
  {
    name: 'Instagram',
    currentAllocation: 75000,
    recommendedAllocation: 80000,
    reasoning: 'Growing engagement and improving conversion metrics'
  },
  {
    name: 'LinkedIn',
    currentAllocation: 50000,
    recommendedAllocation: 45000,
    reasoning: 'Maintain presence but shift budget to higher ROI channels'
  },
  {
    name: 'Twitter',
    currentAllocation: 30000,
    recommendedAllocation: 20000,
    reasoning: 'Underperforming compared to other channels'
  },
  {
    name: 'TikTok',
    currentAllocation: 50000,
    recommendedAllocation: 60000,
    reasoning: 'Excellent performance metrics and growing audience'
  }
]);

const recommendedMetrics = ref({
  projectedROI: 3.6,
  averageCPA: 42,
  averageConversionRate: 4.1
});

const budgetPlan = ref({
  name: '',
  totalBudget: 0,
  startDate: '',
  endDate: '',
  description: '',
  allocationStrategy: 'manual',
  reservePercentage: 10,
  targetROI: 3.5,
  targetCPA: 45,
  targetConversions: 10000,
  targetRevenue: 1750000,
  constraints: []
});

const tabs = ref([
  { id: 'clients', label: 'Clients', icon: 'fas fa-building mr-2' },
  { id: 'campaigns', label: 'Campaigns', icon: 'fas fa-bullhorn mr-2' },
  { id: 'channels', label: 'Channels', icon: 'fas fa-chart-pie mr-2' },
  { id: 'history', label: 'History & Forecast', icon: 'fas fa-history mr-2' }
]);

// Computed properties
const filteredClientAllocations = computed(() => {
  if (!clientSearchQuery.value) return clientAllocations.value;
  
  const query = clientSearchQuery.value.toLowerCase();
  return clientAllocations.value.filter(client => 
    client.name.toLowerCase().includes(query)
  );
});

const filteredCampaignAllocations = computed(() => {
  let result = [...campaignAllocations.value];
  
  // Apply search filter
  if (campaignSearchQuery.value) {
    const query = campaignSearchQuery.value.toLowerCase();
    result = result.filter(campaign => 
      campaign.name.toLowerCase().includes(query) ||
      campaign.client.toLowerCase().includes(query)
    );
  }
  
  // Apply client filter
  if (campaignClientFilter.value) {
    result = result.filter(campaign => campaign.clientId === parseInt(campaignClientFilter.value));
  }
  
  // Apply sorting
  result.sort((a, b) => {
    let comparison = 0;
    
    switch (campaignSortBy.value) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'client':
        comparison = a.client.localeCompare(b.client);
        break;
      case 'allocation':
      case 'spent':
      case 'remaining':
        comparison = a[campaignSortBy.value] - b[campaignSortBy.value];
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'performance':
        const performanceOrder = { 'Excellent': 1, 'Good': 2, 'Average': 3, 'Poor': 4, 'Not Started': 5 };
        comparison = performanceOrder[a.performance] - performanceOrder[b.performance];
        break;
      default:
        comparison = 0;
    }
    
    return campaignSortDirection.value === 'asc' ? comparison : -comparison;
  });
  
  // Apply pagination
  const startIndex = (campaignPage.value - 1) * campaignsPerPage.value;
  const endIndex = startIndex + campaignsPerPage.value;
  
  return result.slice(startIndex, endIndex);
});

const totalCampaignPages = computed(() => {
  let filteredCampaigns = campaignAllocations.value;
  
  // Apply search filter
  if (campaignSearchQuery.value) {
    const query = campaignSearchQuery.value.toLowerCase();
    filteredCampaigns = filteredCampaigns.filter(campaign => 
      campaign.name.toLowerCase().includes(query) ||
      campaign.client.toLowerCase().includes(query)
    );
  }
  
  // Apply client filter
  if (campaignClientFilter.value) {
    filteredCampaigns = filteredCampaigns.filter(campaign => campaign.clientId === parseInt(campaignClientFilter.value));
  }
  
  return Math.ceil(filteredCampaigns.length / campaignsPerPage.value);
});

const filteredCampaignsForModal = computed(() => {
  if (!campaignClientFilterModal.value) return campaignAllocations.value;
  
  return campaignAllocations.value.filter(campaign => 
    campaign.clientId === parseInt(campaignClientFilterModal.value)
  );
});

// Methods
const refreshData = () => {
  // In a real app, this would fetch data from an API
  console.log('Refreshing data for timeframe:', selectedTimeframe.value);
  if (selectedTimeframe.value === 'custom') {
    console.log('Custom date range:', customDateRange.value);
  }
  
  // Reinitialize charts
  initializeCharts();
};

const exportBudgetData = () => {
  // In a real app, this would generate and download a CSV/Excel file
  console.log('Exporting budget data...');
  alert('Budget data export started. The file will be downloaded shortly.');
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(amount);
};

const getPercentage = (part, total) => {
  return Math.round((part / total) * 100);
};

const getAllocationPercentage = () => {
  return getPercentage(budgetSummary.value.allocatedBudget, budgetSummary.value.totalBudget);
};

const getRemainingPercentage = () => {
  return getPercentage(budgetSummary.value.remainingBudget, budgetSummary.value.totalBudget);
};

const getChartColor = (index) => {
  const colors = [
    '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
    '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
  ];
  
  return colors[index % colors.length];
};

const getStatusClass = (status) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'status-active';
    case 'paused':
      return 'status-paused';
    case 'planned':
      return 'status-planned';
    case 'completed':
      return 'status-completed';
    default:
      return '';
  }
};

const getPerformanceClass = (performance) => {
  switch (performance.toLowerCase()) {
    case 'excellent':
      return 'performance-excellent';
    case 'good':
      return 'performance-good';
    case 'average':
      return 'performance-average';
    case 'poor':
      return 'performance-poor';
    case 'not started':
      return 'performance-not-started';
    default:
      return '';
  }
};

const getPerformanceIcon = (performance) => {
  switch (performance.toLowerCase()) {
    case 'excellent':
      return 'fa-arrow-up';
    case 'good':
      return 'fa-arrow-up';
    case 'average':
      return 'fa-equals';
    case 'poor':
      return 'fa-arrow-down';
    case 'not started':
      return 'fa-minus';
    default:
      return 'fa-minus';
  }
};

const getChannelIcon = (channel) => {
  switch (channel.toLowerCase()) {
    case 'google ads':
      return 'fab fa-google mr-1';
    case 'facebook':
      return 'fab fa-facebook mr-1';
    case 'instagram':
      return 'fab fa-instagram mr-1';
    case 'linkedin':
      return 'fab fa-linkedin mr-1';
    case 'twitter':
      return 'fab fa-twitter mr-1';
    case 'tiktok':
      return 'fab fa-tiktok mr-1';
    case 'youtube':
      return 'fab fa-youtube mr-1';
    case 'pinterest':
      return 'fab fa-pinterest mr-1';
    case 'snapchat':
      return 'fab fa-snapchat mr-1';
    default:
      return 'fas fa-ad mr-1';
  }
};

const getMetricClass = (value, metricType) => {
  if (metricType === 'roi') {
    if (value >= 3.5) return 'metric-excellent';
    if (value >= 2.5) return 'metric-good';
    if (value >= 1.5) return 'metric-average';
    return 'metric-poor';
  } else if (metricType === 'cpa') {
    if (value <= 40) return 'metric-excellent';
    if (value <= 55) return 'metric-good';
    if (value <= 65) return 'metric-average';
    return 'metric-poor';
  } else if (metricType === 'conversionRate') {
    if (value >= 4.0) return 'metric-excellent';
    if (value >= 3.0) return 'metric-good';
    if (value >= 2.0) return 'metric-average';
    return 'metric-poor';
  }
  return '';
};

const getBudgetChangeClass = (recommendation) => {
  const change = recommendation.recommendedAllocation - recommendation.currentAllocation;
  if (change > 0) return 'budget-increase';
  if (change < 0) return 'budget-decrease';
  return '';
};

const getBudgetChangeIcon = (recommendation) => {
  const change = recommendation.recommendedAllocation - recommendation.currentAllocation;
  if (change > 0) return 'fas fa-arrow-up';
  if (change < 0) return 'fas fa-arrow-down';
  return 'fas fa-equals';
};

const formatBudgetChange = (recommendation) => {
  const change = recommendation.recommendedAllocation - recommendation.currentAllocation;
  const percentage = Math.abs(Math.round((change / recommendation.currentAllocation) * 100));
  
  if (change > 0) return `+${formatCurrency(change)} (+${percentage}%)`;
  if (change < 0) return `-${formatCurrency(Math.abs(change))} (-${percentage}%)`;
  return 'No change';
};

const getSortIconClass = (column) => {
  if (campaignSortBy.value !== column) return 'fa-sort';
  return campaignSortDirection.value === 'asc' ? 'fa-sort-up' : 'fa-sort-down';
};

const sortCampaigns = (column) => {
  if (campaignSortBy.value === column) {
    campaignSortDirection.value = campaignSortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    campaignSortBy.value = column;
    campaignSortDirection.value = 'asc';
  }
};

const viewClientDetails = (client) => {
  console.log('Viewing client details:', client);
  // In a real app, this would navigate to client details page or open a modal
};

const editClientAllocation = (client) => {
  console.log('Editing client allocation:', client);
  showClientAllocationModal.value = true;
};

const viewCampaignDetails = (campaign) => {
  console.log('Viewing campaign details:', campaign);
  // In a real app, this would navigate to campaign details page or open a modal
};

const editCampaignAllocation = (campaign) => {
  console.log('Editing campaign allocation:', campaign);
  campaignClientFilterModal.value = campaign.clientId.toString();
  showCampaignAllocationModal.value = true;
};

// Client allocation methods
const getTotalClientAllocation = () => {
  return clientAllocations.value.reduce((total, client) => total + client.allocation, 0);
};

const updateClientAllocations = () => {
  // Update percentages based on allocations
  clientAllocations.value.forEach(client => {
    client.percentage = getPercentage(client.allocation, budgetSummary.value.totalBudget);
  });
  
  // Update budget summary
  const totalAllocated = getTotalClientAllocation();
  budgetSummary.value.allocatedBudget = totalAllocated;
  budgetSummary.value.remainingBudget = budgetSummary.value.totalBudget - totalAllocated;
};

const updateClientAllocationFromPercentage = (client) => {
  client.allocation = Math.round((client.percentage / 100) * budgetSummary.value.totalBudget);
  updateClientAllocations();
};

const resetClientAllocations = () => {
  // Reset to original values
  clientAllocations.value = JSON.parse(JSON.stringify(clientAllocations.value));
  updateClientAllocations();
};

const distributeEvenlyClients = () => {
  const evenAmount = Math.floor(budgetSummary.value.totalBudget / clientAllocations.value.length);
  clientAllocations.value.forEach(client => {
    client.allocation = evenAmount;
    client.percentage = getPercentage(evenAmount, budgetSummary.value.totalBudget);
  });
  updateClientAllocations();
};

const saveClientAllocations = () => {
  // In a real app, this would save to backend
  console.log('Saving client allocations:', clientAllocations.value);
  showClientAllocationModal.value = false;
  
  // Reinitialize client chart
  initializeClientChart();
};

// Campaign allocation methods
const getSelectedClientBudget = () => {
  if (!campaignClientFilterModal.value) return budgetSummary.value.totalBudget;
  
  const selectedClient = clientAllocations.value.find(
    client => client.id === parseInt(campaignClientFilterModal.value)
  );
  
  return selectedClient ? selectedClient.allocation : 0;
};

const getTotalCampaignAllocation = () => {
  if (!campaignClientFilterModal.value) {
    return campaignAllocations.value.reduce((total, campaign) => total + campaign.allocation, 0);
  }
  
  return filteredCampaignsForModal.value.reduce((total, campaign) => total + campaign.allocation, 0);
};

const getCampaignAllocationPercentage = () => {
  const clientBudget = getSelectedClientBudget();
  if (clientBudget === 0) return 0;
  
  return getPercentage(getTotalCampaignAllocation(), clientBudget);
};

const getCampaignRemainingBudget = () => {
  return getSelectedClientBudget() - getTotalCampaignAllocation();
};

const getCampaignRemainingPercentage = () => {
  const clientBudget = getSelectedClientBudget();
  if (clientBudget === 0) return 0;
  
  return getPercentage(getCampaignRemainingBudget(), clientBudget);
};

const filterCampaignsByClient = () => {
  // Reset campaign allocations when client filter changes
  updateCampaignAllocations();
};

const updateCampaignAllocations = () => {
  // Update percentages based on allocations
  const clientBudget = getSelectedClientBudget();
  
  filteredCampaignsForModal.value.forEach(campaign => {
    campaign.percentage = clientBudget > 0 ? getPercentage(campaign.allocation, clientBudget) : 0;
  });
};

const updateCampaignAllocationFromPercentage = (campaign) => {
  const clientBudget = getSelectedClientBudget();
  campaign.allocation = Math.round((campaign.percentage / 100) * clientBudget);
  updateCampaignAllocations();
};

const resetCampaignAllocations = () => {
  // Reset to original values
  campaignAllocations.value = JSON.parse(JSON.stringify(campaignAllocations.value));
  updateCampaignAllocations();
};

const distributeEvenlyCampaigns = () => {
  const clientBudget = getSelectedClientBudget();
  const campaigns = filteredCampaignsForModal.value;
  
  if (campaigns.length === 0 || clientBudget === 0) return;
  
  const evenAmount = Math.floor(clientBudget / campaigns.length);
  campaigns.forEach(campaign => {
    campaign.allocation = evenAmount;
    campaign.percentage = getPercentage(evenAmount, clientBudget);
  });
  
  updateCampaignAllocations();
};

const saveCampaignAllocations = () => {
  // In a real app, this would save to backend
  console.log('Saving campaign allocations:', filteredCampaignsForModal.value);
  showCampaignAllocationModal.value = false;
};

// Channel allocation methods
const getTotalChannelAllocation = () => {
  return channelAllocations.value.reduce((total, channel) => total + channel.allocation, 0);
};

const getChannelAllocationPercentage = () => {
  return getPercentage(getTotalChannelAllocation(), budgetSummary.value.totalBudget);
};

const getChannelRemainingBudget = () => {
  return budgetSummary.value.totalBudget - getTotalChannelAllocation();
};

const getChannelRemainingPercentage = () => {
  return getPercentage(getChannelRemainingBudget(), budgetSummary.value.totalBudget);
};

const updateChannelAllocations = () => {
  // Update percentages based on allocations
  channelAllocations.value.forEach(channel => {
    channel.percentage = getPercentage(channel.allocation, budgetSummary.value.totalBudget);
  });
};

const updateChannelAllocationFromPercentage = (channel) => {
  channel.allocation = Math.round((channel.percentage / 100) * budgetSummary.value.totalBudget);
  updateChannelAllocations();
};

const resetChannelAllocations = () => {
  // Reset to original values
  channelAllocations.value = JSON.parse(JSON.stringify(channelAllocations.value));
  updateChannelAllocations();
};

const distributeEvenlyChannels = () => {
  const evenAmount = Math.floor(budgetSummary.value.totalBudget / channelAllocations.value.length);
  channelAllocations.value.forEach(channel => {
    channel.allocation = evenAmount;
    channel.percentage = getPercentage(evenAmount, budgetSummary.value.totalBudget);
  });
  updateChannelAllocations();
};

const saveChannelAllocations = () => {
  // In a real app, this would save to backend
  console.log('Saving channel allocations:', channelAllocations.value);
  showChannelAllocationModal.value = false;
  
  // Reinitialize channel chart
  initializeChannelChart();
};

const getAverageCPA = () => {
  const totalCPA = channelAllocations.value.reduce((sum, channel) => sum + channel.cpa, 0);
  return Math.round(totalCPA / channelAllocations.value.length);
};

const getAverageConversionRate = () => {
  const totalRate = channelAllocations.value.reduce((sum, channel) => sum + channel.conversionRate, 0);
  return (totalRate / channelAllocations.value.length).toFixed(1);
};

const applyRecommendedAllocations = () => {
  // Apply recommended allocations to channel allocations
  channelRecommendations.value.forEach(recommendation => {
    const channel = channelAllocations.value.find(c => c.name === recommendation.name);
    if (channel) {
      channel.allocation = recommendation.recommendedAllocation;
      channel.percentage = getPercentage(recommendation.recommendedAllocation, budgetSummary.value.totalBudget);
    }
  });
  
  // Update budget summary
  budgetSummary.value.projectedROI = recommendedMetrics.value.projectedROI;
  
  // Close modal and update charts
  showChannelRecommendationModal.value = false;
  initializeChannelChart();
};

// Budget planning methods
const addConstraint = () => {
  budgetPlan.value.constraints.push({
    type: 'client_min',
    target: '',
    value: 0,
    unit: 'amount'
  });
};

const removeConstraint = (index) => {
  budgetPlan.value.constraints.splice(index, 1);
};

const previewBudgetPlan = () => {
  // In a real app, this would calculate and preview the budget allocation
  console.log('Previewing budget plan:', budgetPlan.value);
  alert('Budget plan preview generated. This would show a visualization of the proposed allocation.');
};

const saveBudgetPlan = () => {
  // In a real app, this would save the budget plan to backend
  console.log('Saving budget plan:', budgetPlan.value);
  showBudgetPlanningModal.value = false;
  
  // Update budget summary with new plan
  budgetSummary.value.totalBudget = budgetPlan.value.totalBudget;
  budgetSummary.value.remainingBudget = budgetPlan.value.totalBudget * (budgetPlan.value.reservePercentage / 100);
  budgetSummary.value.allocatedBudget = budgetPlan.value.totalBudget - budgetSummary.value.remainingBudget;
  
  // Reinitialize charts
  initializeCharts();
};

// Chart initialization
const initializeCharts = () => {
  initializeClientChart();
  initializeChannelChart();
  initializeHistoryChart();
  
  if (showChannelRecommendationModal.value) {
    initializeRecommendationCharts();
  }
};

const initializeClientChart = () => {
  if (clientChart) {
    clientChart.destroy();
  }
  
  if (!clientAllocationChart.value) return;
  
  const ctx = clientAllocationChart.value.getContext('2d');
  const data = {
    labels: filteredClientAllocations.value.map(client => client.name),
    datasets: [{
      data: filteredClientAllocations.value.map(client => client.allocation),
      backgroundColor: filteredClientAllocations.value.map((_, index) => getChartColor(index))
    }]
  };
  
  clientChart = new Chart(ctx, {
    type: 'doughnut',
    data: data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.raw || 0;
              const percentage = getPercentage(value, budgetSummary.value.allocatedBudget);
              return `${label}: ${formatCurrency(value)} (${percentage}%)`;
            }
          }
        }
      },
      cutout: '70%'
    }
  });
};

const initializeChannelChart = () => {
  if (channelChart) {
    channelChart.destroy();
  }
  
  if (!channelAllocationChart.value) return;
  
  const ctx = channelAllocationChart.value.getContext('2d');
  const data = {
    labels: channelAllocations.value.map(channel => channel.name),
    datasets: [{
      data: channelAllocations.value.map(channel => channel.allocation),
      backgroundColor: channelAllocations.value.map((_, index) => getChartColor(index))
    }]
  };
  
  channelChart = new Chart(ctx, {
    type: 'pie',
    data: data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            boxWidth: 15,
            padding: 15
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.raw || 0;
              const percentage = getPercentage(value, budgetSummary.value.allocatedBudget);
              return `${label}: ${formatCurrency(value)} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
};

const initializeHistoryChart = () => {
  if (historyChart) {
    historyChart.destroy();
  }
  
  if (!budgetHistoryChart.value) return;
  
  const ctx = budgetHistoryChart.value.getContext('2d');
  const historyData = budgetHistory.value[historyView.value];
  
  // If forecast is disabled, filter out forecast dataset
  const datasets = showForecast.value 
    ? historyData.datasets 
    : historyData.datasets.filter(dataset => dataset.label !== 'Forecast');
  
  historyChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: historyData.labels,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: function(value) {
              return formatCurrency(value);
            }
          }
        }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.dataset.label || '';
              const value = context.raw || 0;
              return `${label}: ${formatCurrency(value)}`;
            }
          }
        }
      }
    }
  });
};

const updateHistoryChart = () => {
  initializeHistoryChart();
};

const initializeRecommendationCharts = () => {
  // Initialize current allocation chart
  if (currentChart) {
    currentChart.destroy();
  }
  
  if (currentAllocationChart.value) {
    const ctx = currentAllocationChart.value.getContext('2d');
    const data = {
      labels: channelAllocations.value.map(channel => channel.name),
      datasets: [{
        data: channelAllocations.value.map(channel => channel.allocation),
        backgroundColor: channelAllocations.value.map((_, index) => getChartColor(index))
      }]
    };
    
    currentChart = new Chart(ctx, {
      type: 'doughnut',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        cutout: '60%'
      }
    });
  }
  
  // Initialize recommended allocation chart
  if (recommendedChart) {
    recommendedChart.destroy();
  }
  
  if (recommendedAllocationChart.value) {
    const ctx = recommendedAllocationChart.value.getContext('2d');
    const data = {
      labels: channelRecommendations.value.map(rec => rec.name),
      datasets: [{
        data: channelRecommendations.value.map(rec => rec.recommendedAllocation),
        backgroundColor: channelRecommendations.value.map((_, index) => getChartColor(index))
      }]
    };
    
    recommendedChart = new Chart(ctx, {
      type: 'doughnut',
      data: data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        cutout: '60%'
      }
    });
  }
};

// Initialize on mount
onMounted(() => {
  initializeCharts();
});

// Watch for changes that require chart updates
watch(activeTab, () => {
  // Delay chart initialization to ensure DOM is updated
  setTimeout(() => {
    initializeCharts();
  }, 0);
});

watch(historyView, () => {
  initializeHistoryChart();
});

watch(filteredClientAllocations, () => {
  if (activeTab.value === 'clients') {
    initializeClientChart();
  }
});
</script>

<style scoped>
.budget-allocation-manager {
  padding: 1.5rem;
  background-color: #f9fafb;
  min-height: 100vh;
}

.manager-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
}

.header-left h2 {
  margin-bottom: 0.5rem;
}

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.75rem;
}

.time-filter {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.select-input {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background-color: white;
  font-size: 0.875rem;
}

.date-range-picker {
  display: flex;
  align-items: center;
}

.date-input {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background-color: white;
  font-size: 0.875rem;
  width: 140px;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
}

.btn-outline {
  padding: 0.5rem 1rem;
  border: 1px solid #4f46e5;
  border-radius: 0.375rem;
  color: #4f46e5;
  background-color: transparent;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-outline:hover {
  background-color: rgba(79, 70, 229, 0.05);
}

.btn-primary {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.375rem;
  color: white;
  background-color: #4f46e5;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  background-color: #4338ca;
}

.budget-overview {
  margin-bottom: 1.5rem;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.overview-card {
  display: flex;
  align-items: center;
  padding: 1.25rem;
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 0.5rem;
  background-color: rgba(79, 70, 229, 0.1);
  color: #4f46e5;
  margin-right: 1rem;
}

.card-icon i {
  font-size: 1.25rem;
}

.card-title {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.card-value {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.card-subtitle {
  font-size: 0.75rem;
  color: #6b7280;
}

.allocation-tabs {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.tabs-header {
  display: flex;
  border-bottom: 1px solid #e5e7eb;
}

.tab-button {
  padding: 1rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  background-color: transparent;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-button:hover {
  color: #4f46e5;
}

.tab-button.active {
  color: #4f46e5;
  border-bottom: 2px solid #4f46e5;
}

.tab-content {
  padding: 1.5rem;
}

.allocation-section {
  margin-bottom: 1rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.search-input {
  padding: 0.5rem 0.75rem 0.5rem 2.25rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  width: 240px;
}

.filter-dropdown {
  min-width: 160px;
}

.allocation-chart-container {
  display: flex;
  gap: 2rem;
  margin-bottom: 1.5rem;
}

.chart-wrapper {
  flex: 1;
  height: 300px;
  position: relative;
}

.chart-wrapper.small {
  height: 200px;
}

.allocation-legend {
  flex: 1;
  max-height: 300px;
  overflow-y: auto;
}

.legend-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border-bottom: 1px solid #e5e7eb;
}

.color-indicator {
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  margin-right: 0.75rem;
}

.legend-content {
  flex: 1;
}

.legend-title {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.legend-value {
  font-size: 0.875rem;
  color: #6b7280;
}

.legend-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db;
  background-color: white;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  border-color: #4f46e5;
  color: #4f46e5;
}

.allocation-table-container {
  margin-bottom: 1.5rem;
}

.allocation-table {
  width: 100%;
  border-collapse: collapse;
}

.allocation-table th {
  padding: 0.75rem 1rem;
  text-align: left;
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
  cursor: pointer;
}

.allocation-table th:hover {
  color: #4f46e5;
}

.allocation-table td {
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  border-bottom: 1px solid #e5e7eb;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-active {
  background-color: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.status-paused {
  background-color: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.status-planned {
  background-color: rgba(99, 102, 241, 0.1);
  color: #6366f1;
}

.status-completed {
  background-color: rgba(107, 114, 128, 0.1);
  color: #6b7280;
}

.performance-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.performance-excellent {
  color: #10b981;
}

.performance-good {
  color: #3b82f6;
}

.performance-average {
  color: #f59e0b;
}

.performance-poor {
  color: #ef4444;
}

.performance-not-started {
  color: #6b7280;
}

.actions-cell {
  display: flex;
  gap: 0.5rem;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 1rem;
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db;
  background-color: white;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #4f46e5;
  color: #4f46e5;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  margin: 0 1rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.allocation-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.channel-metrics {
  background-color: #f9fafb;
  border-radius: 0.5rem;
  padding: 1.25rem;
}

.metrics-table {
  width: 100%;
  border-collapse: collapse;
}

.metrics-table th {
  padding: 0.75rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
}

.metrics-table td {
  padding: 0.75rem;
  font-size: 0.875rem;
  border-bottom: 1px solid #e5e7eb;
}

.channel-name {
  display: flex;
  align-items: center;
  font-weight: 500;
}

.metric-excellent {
  color: #10b981;
  font-weight: 500;
}

.metric-good {
  color: #3b82f6;
  font-weight: 500;
}

.metric-average {
  color: #f59e0b;
  font-weight: 500;
}

.metric-poor {
  color: #ef4444;
  font-weight: 500;
}

.view-toggle {
  display: flex;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  overflow: hidden;
}

.toggle-btn {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  background-color: white;
  border: none;
  cursor: pointer;
}

.toggle-btn.active {
  background-color: #4f46e5;
  color: white;
}

.forecast-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 20px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #e5e7eb;
  transition: .4s;
  border-radius: 34px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 2px;
  bottom: 2px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .toggle-slider {
  background-color: #4f46e5;
}

input:checked + .toggle-slider:before {
  transform: translateX(20px);
}

.toggle-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.history-chart-container {
  height: 400px;
  margin-bottom: 1.5rem;
}

.forecast-insights {
  background-color: #f9fafb;
  border-radius: 0.5rem;
  padding: 1.25rem;
}

.insights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.insight-card {
  display: flex;
  padding: 1rem;
  background-color: white;
  border-radius: 0.375rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.insight-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.375rem;
  background-color: rgba(79, 70, 229, 0.1);
  color: #4f46e5;
  margin-right: 1rem;
}

.insight-title {
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.insight-description {
  font-size: 0.75rem;
  color: #6b7280;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.modal-content {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.wide {
  max-width: 1000px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  border-bottom: 1px solid #e5e7eb;
}

.close-btn {
  background-color: transparent;
  border: none;
  color: #6b7280;
  cursor: pointer;
  font-size: 1.25rem;
}

.modal-body {
  padding: 1.25rem;
}

.allocation-form {
  margin-bottom: 1.5rem;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  padding: 1rem;
  background-color: #f9fafb;
  border-radius: 0.375rem;
}

.client-filter {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.allocation-summary {
  display: flex;
  gap: 1.5rem;
}

.allocation-sliders {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.allocation-slider {
  background-color: #f9fafb;
  padding: 1rem;
  border-radius: 0.375rem;
}

.slider-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.slider-label {
  font-weight: 500;
}

.range-slider {
  width: 100%;
  margin: 0.5rem 0;
}

.slider-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.number-input {
  padding: 0.375rem 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.25rem;
  width: 100px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.recommendation-header {
  margin-bottom: 1.25rem;
}

.recommendation-comparison {
  display: flex;
  align-items: center;
  margin-bottom: 1.5rem;
}

.comparison-column {
  flex: 1;
  text-align: center;
}

.comparison-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 1.5rem;
  color: #6b7280;
  font-size: 1.5rem;
}

.metrics-summary {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.metric {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  background-color: #f9fafb;
  border-radius: 0.25rem;
}

.metric-label {
  font-size: 0.875rem;
  color: #6b7280;
}

.metric-value {
  font-weight: 500;
}

.improvement {
  color: #10b981;
}

.recommendation-details {
  margin-bottom: 1.5rem;
}

.recommendation-table {
  width: 100%;
  border-collapse: collapse;
}

.recommendation-table th {
  padding: 0.75rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
}

.recommendation-table td {
  padding: 0.75rem;
  font-size: 0.875rem;
  border-bottom: 1px solid #e5e7eb;
}

.budget-increase {
  color: #10b981;
  font-weight: 500;
}

.budget-decrease {
  color: #ef4444;
  font-weight: 500;
}

.budget-planning-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-section {
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  padding: 1.25rem;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 500;
}

.form-input {
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
}

.form-textarea {
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  min-height: 100px;
  resize: vertical;
}

.constraints-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.constraint-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.constraint-content {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 0.75rem;
  flex: 1;
}

.remove-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.375rem;
  border: 1px solid #ef4444;
  background-color: white;
  color: #ef4444;
  cursor: pointer;
  transition: all 0.2s;
}

.remove-btn:hover {
  background-color: #ef4444;
  color: white;
}

.add-constraint {
  width: fit-content;
}

/* Responsive adjustments */
@media (max-width: 1024px) {
  .allocation-chart-container {
    flex-direction: column;
  }
  
  .allocation-grid {
    grid-template-columns: 1fr;
  }
  
  .recommendation-comparison {
    flex-direction: column;
    gap: 1.5rem;
  }
  
  .comparison-divider {
    transform: rotate(90deg);
    margin: 1rem 0;
  }
  
  .constraint-content {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 768px) {
  .manager-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .header-right {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
  }
  
  .time-filter {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
  }
  
  .action-buttons {
    width: 100%;
    justify-content: space-between;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
  
  .search-input {
    width: 100%;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>


