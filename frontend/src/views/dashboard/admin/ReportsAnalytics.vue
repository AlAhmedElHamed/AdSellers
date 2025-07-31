<template>
  <div class="reports-analytics">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Reports & Analytics</h1>
        <p class="page-subtitle">Comprehensive platform insights and performance metrics</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="scheduleReport">
          <i class="fas fa-clock"></i>
          Schedule Report
        </button>
        <button class="btn btn-secondary" @click="exportData">
          <i class="fas fa-download"></i>
          Export Data
        </button>
        <button class="btn btn-primary" @click="generateReport">
          <i class="fas fa-chart-line"></i>
          Generate Report
        </button>
      </div>
    </div>

    <!-- Analytics Overview -->
    <div class="analytics-overview">
      <div class="overview-cards">
        <div class="analytics-card">
          <div class="card-header">
            <div class="card-icon">
              <i class="fas fa-users"></i>
            </div>
            <div class="card-title">
              <h3>Total Users</h3>
              <p class="metric-value">{{ analyticsData.totalUsers.toLocaleString() }}</p>
            </div>
          </div>
          <div class="card-chart">
            <div class="mini-chart">
              <div class="chart-bar" v-for="(value, index) in analyticsData.userGrowth" :key="index" 
                   :style="{ height: `${(value / Math.max(...analyticsData.userGrowth)) * 100}%` }">
              </div>
            </div>
            <p class="trend positive">+12.5% from last month</p>
          </div>
        </div>
        
        <div class="analytics-card">
          <div class="card-header">
            <div class="card-icon revenue">
              <i class="fas fa-dollar-sign"></i>
            </div>
            <div class="card-title">
              <h3>Total Revenue</h3>
              <p class="metric-value">${{ analyticsData.totalRevenue.toLocaleString() }}</p>
            </div>
          </div>
          <div class="card-chart">
            <div class="mini-chart">
              <div class="chart-bar" v-for="(value, index) in analyticsData.revenueGrowth" :key="index" 
                   :style="{ height: `${(value / Math.max(...analyticsData.revenueGrowth)) * 100}%` }">
              </div>
            </div>
            <p class="trend positive">+18.3% from last month</p>
          </div>
        </div>
        
        <div class="analytics-card">
          <div class="card-header">
            <div class="card-icon campaigns">
              <i class="fas fa-bullhorn"></i>
            </div>
            <div class="card-title">
              <h3>Active Campaigns</h3>
              <p class="metric-value">{{ analyticsData.activeCampaigns.toLocaleString() }}</p>
            </div>
          </div>
          <div class="card-chart">
            <div class="mini-chart">
              <div class="chart-bar" v-for="(value, index) in analyticsData.campaignGrowth" :key="index" 
                   :style="{ height: `${(value / Math.max(...analyticsData.campaignGrowth)) * 100}%` }">
              </div>
            </div>
            <p class="trend positive">+8.7% from last month</p>
          </div>
        </div>
        
        <div class="analytics-card">
          <div class="card-header">
            <div class="card-icon performance">
              <i class="fas fa-chart-line"></i>
            </div>
            <div class="card-title">
              <h3>Platform Performance</h3>
              <p class="metric-value">{{ analyticsData.performanceScore }}%</p>
            </div>
          </div>
          <div class="card-chart">
            <div class="performance-ring">
              <svg width="60" height="60" viewBox="0 0 60 60">
                <circle cx="30" cy="30" r="25" fill="none" stroke="#e5e7eb" stroke-width="4"/>
                <circle cx="30" cy="30" r="25" fill="none" stroke="#10b981" stroke-width="4"
                        stroke-dasharray="157" :stroke-dashoffset="157 - (157 * analyticsData.performanceScore / 100)"
                        transform="rotate(-90 30 30)"/>
              </svg>
              <span class="performance-text">{{ analyticsData.performanceScore }}%</span>
            </div>
            <p class="trend positive">+2.1% from last month</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Report Filters -->
    <div class="report-filters">
      <div class="filter-section">
        <div class="filter-group">
          <label>Report Type:</label>
          <select v-model="selectedReportType" class="form-control" @change="updateReport">
            <option value="overview">Platform Overview</option>
            <option value="users">User Analytics</option>
            <option value="revenue">Revenue Analysis</option>
            <option value="campaigns">Campaign Performance</option>
            <option value="traffic">Traffic Analysis</option>
            <option value="conversion">Conversion Metrics</option>
            <option value="custom">Custom Report</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>Time Period:</label>
          <select v-model="selectedTimePeriod" class="form-control" @change="updateReport">
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="last90days">Last 90 Days</option>
            <option value="thismonth">This Month</option>
            <option value="lastmonth">Last Month</option>
            <option value="thisyear">This Year</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
        
        <div class="filter-group" v-if="selectedTimePeriod === 'custom'">
          <label>Date Range:</label>
          <div class="date-range">
            <input type="date" v-model="customDateRange.start" class="form-control">
            <span class="date-separator">to</span>
            <input type="date" v-model="customDateRange.end" class="form-control">
          </div>
        </div>
        
        <div class="filter-group">
          <label>Group By:</label>
          <select v-model="selectedGroupBy" class="form-control" @change="updateReport">
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="quarter">Quarter</option>
            <option value="year">Year</option>
          </select>
        </div>
        
        <div class="filter-actions">
          <button class="btn btn-secondary" @click="resetFilters">
            <i class="fas fa-undo"></i>
            Reset
          </button>
          <button class="btn btn-primary" @click="applyFilters">
            <i class="fas fa-filter"></i>
            Apply Filters
          </button>
        </div>
      </div>
    </div>

    <!-- Main Charts Section -->
    <div class="charts-section">
      <div class="charts-grid">
        <!-- Primary Chart -->
        <div class="chart-container primary">
          <div class="chart-header">
            <h3>{{ getChartTitle() }}</h3>
            <div class="chart-controls">
              <div class="chart-type-selector">
                <button 
                  v-for="type in chartTypes" 
                  :key="type.value"
                  class="chart-type-btn"
                  :class="{ active: selectedChartType === type.value }"
                  @click="selectedChartType = type.value"
                >
                  <i :class="type.icon"></i>
                  {{ type.label }}
                </button>
              </div>
              <button class="btn btn-sm btn-secondary" @click="fullscreenChart">
                <i class="fas fa-expand"></i>
              </button>
            </div>
          </div>
          <div class="chart-content">
            <div class="chart-placeholder">
              <div class="chart-mock" :class="selectedChartType">
                <div v-if="selectedChartType === 'line'" class="line-chart">
                  <svg width="100%" height="300" viewBox="0 0 800 300">
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:0.3" />
                        <stop offset="100%" style="stop-color:#3b82f6;stop-opacity:0" />
                      </linearGradient>
                    </defs>
                    <polyline 
                      points="50,250 150,200 250,180 350,150 450,120 550,100 650,80 750,60"
                      fill="none" 
                      stroke="#3b82f6" 
                      stroke-width="3"
                    />
                    <polygon 
                      points="50,250 150,200 250,180 350,150 450,120 550,100 650,80 750,60 750,300 50,300"
                      fill="url(#gradient)"
                    />
                  </svg>
                </div>
                <div v-else-if="selectedChartType === 'bar'" class="bar-chart">
                  <div class="bars">
                    <div class="bar" v-for="(value, index) in mockBarData" :key="index" 
                         :style="{ height: `${value}%` }">
                    </div>
                  </div>
                </div>
                <div v-else-if="selectedChartType === 'pie'" class="pie-chart">
                  <svg width="300" height="300" viewBox="0 0 300 300">
                    <circle cx="150" cy="150" r="100" fill="#3b82f6" stroke="white" stroke-width="2"/>
                    <circle cx="150" cy="150" r="100" fill="#10b981" stroke="white" stroke-width="2"
                            stroke-dasharray="188 440" stroke-dashoffset="0" transform="rotate(0 150 150)"/>
                    <circle cx="150" cy="150" r="100" fill="#f59e0b" stroke="white" stroke-width="2"
                            stroke-dasharray="125 440" stroke-dashoffset="-188" transform="rotate(0 150 150)"/>
                    <circle cx="150" cy="150" r="100" fill="#ef4444" stroke="white" stroke-width="2"
                            stroke-dasharray="127 440" stroke-dashoffset="-313" transform="rotate(0 150 150)"/>
                  </svg>
                </div>
                <div v-else class="area-chart">
                  <svg width="100%" height="300" viewBox="0 0 800 300">
                    <defs>
                      <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style="stop-color:#10b981;stop-opacity:0.4" />
                        <stop offset="100%" style="stop-color:#10b981;stop-opacity:0.1" />
                      </linearGradient>
                    </defs>
                    <polygon 
                      points="50,200 150,180 250,160 350,140 450,120 550,110 650,100 750,90 750,300 50,300"
                      fill="url(#areaGradient)"
                      stroke="#10b981"
                      stroke-width="2"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Secondary Charts -->
        <div class="chart-container secondary">
          <div class="chart-header">
            <h4>User Engagement</h4>
          </div>
          <div class="chart-content">
            <div class="engagement-metrics">
              <div class="metric-item">
                <div class="metric-icon">
                  <i class="fas fa-eye"></i>
                </div>
                <div class="metric-data">
                  <span class="metric-value">{{ engagementData.pageViews.toLocaleString() }}</span>
                  <span class="metric-label">Page Views</span>
                  <span class="metric-change positive">+5.2%</span>
                </div>
              </div>
              <div class="metric-item">
                <div class="metric-icon">
                  <i class="fas fa-clock"></i>
                </div>
                <div class="metric-data">
                  <span class="metric-value">{{ engagementData.avgSessionDuration }}</span>
                  <span class="metric-label">Avg. Session</span>
                  <span class="metric-change positive">+8.1%</span>
                </div>
              </div>
              <div class="metric-item">
                <div class="metric-icon">
                  <i class="fas fa-mouse-pointer"></i>
                </div>
                <div class="metric-data">
                  <span class="metric-value">{{ engagementData.clickThroughRate }}%</span>
                  <span class="metric-label">Click Rate</span>
                  <span class="metric-change negative">-2.3%</span>
                </div>
              </div>
              <div class="metric-item">
                <div class="metric-icon">
                  <i class="fas fa-redo"></i>
                </div>
                <div class="metric-data">
                  <span class="metric-value">{{ engagementData.bounceRate }}%</span>
                  <span class="metric-label">Bounce Rate</span>
                  <span class="metric-change positive">-3.7%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="chart-container secondary">
          <div class="chart-header">
            <h4>Revenue Breakdown</h4>
          </div>
          <div class="chart-content">
            <div class="revenue-breakdown">
              <div class="revenue-item" v-for="item in revenueBreakdown" :key="item.source">
                <div class="revenue-bar">
                  <div class="bar-fill" :style="{ width: `${item.percentage}%`, backgroundColor: item.color }"></div>
                </div>
                <div class="revenue-details">
                  <span class="source-name">{{ item.source }}</span>
                  <span class="source-amount">${{ item.amount.toLocaleString() }}</span>
                  <span class="source-percentage">{{ item.percentage }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Tables Section -->
    <div class="tables-section">
      <div class="table-tabs">
        <button 
          v-for="tab in dataTabs" 
          :key="tab.id"
          class="tab-btn"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <i :class="tab.icon"></i>
          {{ tab.label }}
        </button>
      </div>
      
      <div class="table-container">
        <!-- Top Campaigns Table -->
        <div v-if="activeTab === 'campaigns'" class="data-table">
          <div class="table-header">
            <h3>Top Performing Campaigns</h3>
            <div class="table-actions">
              <button class="btn btn-sm btn-secondary" @click="exportTable('campaigns')">
                <i class="fas fa-download"></i>
                Export
              </button>
            </div>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Campaign Name</th>
                  <th>Impressions</th>
                  <th>Clicks</th>
                  <th>CTR</th>
                  <th>Conversions</th>
                  <th>Revenue</th>
                  <th>ROI</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="campaign in topCampaigns" :key="campaign.id">
                  <td>
                    <div class="campaign-info">
                      <span class="campaign-name">{{ campaign.name }}</span>
                      <span class="campaign-type">{{ campaign.type }}</span>
                    </div>
                  </td>
                  <td>{{ campaign.impressions.toLocaleString() }}</td>
                  <td>{{ campaign.clicks.toLocaleString() }}</td>
                  <td>{{ campaign.ctr }}%</td>
                  <td>{{ campaign.conversions.toLocaleString() }}</td>
                  <td>${{ campaign.revenue.toLocaleString() }}</td>
                  <td>
                    <span class="roi-badge" :class="{ positive: campaign.roi > 0, negative: campaign.roi < 0 }">
                      {{ campaign.roi > 0 ? '+' : '' }}{{ campaign.roi }}%
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" :class="campaign.status.toLowerCase()">
                      {{ campaign.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <!-- Top Users Table -->
        <div v-if="activeTab === 'users'" class="data-table">
          <div class="table-header">
            <h3>Top Active Users</h3>
            <div class="table-actions">
              <button class="btn btn-sm btn-secondary" @click="exportTable('users')">
                <i class="fas fa-download"></i>
                Export
              </button>
            </div>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Campaigns</th>
                  <th>Revenue Generated</th>
                  <th>Last Active</th>
                  <th>Performance Score</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in topUsers" :key="user.id">
                  <td>
                    <div class="user-info">
                      <div class="user-avatar">
                        <img :src="user.avatar" :alt="user.name" v-if="user.avatar">
                        <div v-else class="avatar-placeholder">
                          {{ user.name.charAt(0).toUpperCase() }}
                        </div>
                      </div>
                      <div class="user-details">
                        <span class="user-name">{{ user.name }}</span>
                        <span class="user-email">{{ user.email }}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="role-badge" :class="user.role.toLowerCase().replace(' ', '-')">
                      {{ user.role }}
                    </span>
                  </td>
                  <td>{{ user.campaignCount }}</td>
                  <td>${{ user.revenueGenerated.toLocaleString() }}</td>
                  <td>{{ formatRelativeTime(user.lastActive) }}</td>
                  <td>
                    <div class="performance-score">
                      <div class="score-bar">
                        <div class="score-fill" :style="{ width: `${user.performanceScore}%` }"></div>
                      </div>
                      <span class="score-text">{{ user.performanceScore }}%</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <!-- Revenue Sources Table -->
        <div v-if="activeTab === 'revenue'" class="data-table">
          <div class="table-header">
            <h3>Revenue Sources</h3>
            <div class="table-actions">
              <button class="btn btn-sm btn-secondary" @click="exportTable('revenue')">
                <i class="fas fa-download"></i>
                Export
              </button>
            </div>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Revenue</th>
                  <th>Percentage</th>
                  <th>Growth</th>
                  <th>Transactions</th>
                  <th>Avg. Value</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="source in revenueSources" :key="source.id">
                  <td>
                    <div class="source-info">
                      <div class="source-icon" :style="{ backgroundColor: source.color }">
                        <i :class="source.icon"></i>
                      </div>
                      <span class="source-name">{{ source.name }}</span>
                    </div>
                  </td>
                  <td>${{ source.revenue.toLocaleString() }}</td>
                  <td>{{ source.percentage }}%</td>
                  <td>
                    <span class="growth-badge" :class="{ positive: source.growth > 0, negative: source.growth < 0 }">
                      {{ source.growth > 0 ? '+' : '' }}{{ source.growth }}%
                    </span>
                  </td>
                  <td>{{ source.transactions.toLocaleString() }}</td>
                  <td>${{ source.avgValue.toLocaleString() }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        
        <!-- Traffic Sources Table -->
        <div v-if="activeTab === 'traffic'" class="data-table">
          <div class="table-header">
            <h3>Traffic Sources</h3>
            <div class="table-actions">
              <button class="btn btn-sm btn-secondary" @click="exportTable('traffic')">
                <i class="fas fa-download"></i>
                Export
              </button>
            </div>
          </div>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Visitors</th>
                  <th>Page Views</th>
                  <th>Bounce Rate</th>
                  <th>Avg. Session Duration</th>
                  <th>Conversion Rate</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="source in trafficSources" :key="source.id">
                  <td>
                    <div class="traffic-source">
                      <i :class="source.icon" :style="{ color: source.color }"></i>
                      <span>{{ source.name }}</span>
                    </div>
                  </td>
                  <td>{{ source.visitors.toLocaleString() }}</td>
                  <td>{{ source.pageViews.toLocaleString() }}</td>
                  <td>{{ source.bounceRate }}%</td>
                  <td>{{ source.avgSessionDuration }}</td>
                  <td>{{ source.conversionRate }}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Scheduled Reports -->
    <div class="scheduled-reports">
      <div class="section-header">
        <h3>Scheduled Reports</h3>
        <button class="btn btn-primary" @click="showScheduleModal = true">
          <i class="fas fa-plus"></i>
          New Schedule
        </button>
      </div>
      
      <div class="reports-grid">
        <div v-for="report in scheduledReports" :key="report.id" class="report-card">
          <div class="report-header">
            <div class="report-info">
              <h4>{{ report.name }}</h4>
              <p>{{ report.description }}</p>
            </div>
            <div class="report-actions">
              <button class="btn btn-sm btn-secondary" @click="editSchedule(report)">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn btn-sm btn-secondary" @click="deleteSchedule(report.id)">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div class="report-details">
            <div class="detail-item">
              <i class="fas fa-clock"></i>
              <span>{{ report.frequency }}</span>
            </div>
            <div class="detail-item">
              <i class="fas fa-envelope"></i>
              <span>{{ report.recipients.length }} recipients</span>
            </div>
            <div class="detail-item">
              <i class="fas fa-calendar"></i>
              <span>Next: {{ formatDate(report.nextRun) }}</span>
            </div>
          </div>
          <div class="report-status">
            <span class="status-badge" :class="report.status.toLowerCase()">
              {{ report.status }}
            </span>
            <span class="last-run">Last run: {{ formatRelativeTime(report.lastRun) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Schedule Report Modal -->
    <div v-if="showScheduleModal" class="modal-overlay" @click="closeScheduleModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ editingSchedule ? 'Edit' : 'Schedule New' }} Report</h3>
          <button class="modal-close" @click="closeScheduleModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveSchedule">
            <div class="form-group">
              <label>Report Name:</label>
              <input type="text" v-model="scheduleForm.name" class="form-control" required>
            </div>
            
            <div class="form-group">
              <label>Description:</label>
              <textarea v-model="scheduleForm.description" class="form-control" rows="3"></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>Report Type:</label>
                <select v-model="scheduleForm.type" class="form-control" required>
                  <option value="overview">Platform Overview</option>
                  <option value="users">User Analytics</option>
                  <option value="revenue">Revenue Analysis</option>
                  <option value="campaigns">Campaign Performance</option>
                  <option value="traffic">Traffic Analysis</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>Frequency:</label>
                <select v-model="scheduleForm.frequency" class="form-control" required>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                </select>
              </div>
            </div>
            
            <div class="form-group">
              <label>Recipients (comma-separated emails):</label>
              <textarea v-model="scheduleForm.recipients" class="form-control" rows="2" 
                        placeholder="admin@company.com, manager@company.com"></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>Start Date:</label>
                <input type="date" v-model="scheduleForm.startDate" class="form-control" required>
              </div>
              
              <div class="form-group">
                <label>Time:</label>
                <input type="time" v-model="scheduleForm.time" class="form-control" required>
              </div>
            </div>
            
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="scheduleForm.includeCharts">
                Include charts and visualizations
              </label>
            </div>
            
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="scheduleForm.includeRawData">
                Include raw data export
              </label>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="closeScheduleModal">
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" @click="saveSchedule">
            {{ editingSchedule ? 'Update' : 'Schedule' }} Report
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// Reactive data
const selectedReportType = ref('overview')
const selectedTimePeriod = ref('last30days')
const selectedGroupBy = ref('day')
const selectedChartType = ref('line')
const activeTab = ref('campaigns')
const showScheduleModal = ref(false)
const editingSchedule = ref(null)

const customDateRange = reactive({
  start: '',
  end: ''
})

const scheduleForm = reactive({
  name: '',
  description: '',
  type: 'overview',
  frequency: 'weekly',
  recipients: '',
  startDate: '',
  time: '09:00',
  includeCharts: true,
  includeRawData: false
})

// Chart types
const chartTypes = [
  { value: 'line', label: 'Line', icon: 'fas fa-chart-line' },
  { value: 'bar', label: 'Bar', icon: 'fas fa-chart-bar' },
  { value: 'area', label: 'Area', icon: 'fas fa-chart-area' },
  { value: 'pie', label: 'Pie', icon: 'fas fa-chart-pie' }
]

// Data tabs
const dataTabs = [
  { id: 'campaigns', label: 'Campaigns', icon: 'fas fa-bullhorn' },
  { id: 'users', label: 'Users', icon: 'fas fa-users' },
  { id: 'revenue', label: 'Revenue', icon: 'fas fa-dollar-sign' },
  { id: 'traffic', label: 'Traffic', icon: 'fas fa-globe' }
]

// Mock data
const analyticsData = reactive({
  totalUsers: 15847,
  totalRevenue: 2847593,
  activeCampaigns: 1247,
  performanceScore: 94,
  userGrowth: [85, 92, 78, 96, 89, 94, 87, 91, 88, 95, 92, 89],
  revenueGrowth: [120, 135, 128, 142, 138, 145, 132, 148, 141, 152, 147, 155],
  campaignGrowth: [45, 48, 42, 51, 47, 53, 49, 55, 52, 58, 54, 57]
})

const engagementData = reactive({
  pageViews: 847293,
  avgSessionDuration: '4m 32s',
  clickThroughRate: 3.7,
  bounceRate: 24.8
})

const revenueBreakdown = [
  { source: 'Facebook Ads', amount: 1247593, percentage: 44, color: '#1877f2' },
  { source: 'Google Ads', amount: 892847, percentage: 31, color: '#4285f4' },
  { source: 'TikTok Ads', amount: 456789, percentage: 16, color: '#000000' },
  { source: 'LinkedIn Ads', amount: 250364, percentage: 9, color: '#0077b5' }
]

const mockBarData = [65, 78, 82, 91, 76, 88, 94, 67, 85, 92, 79, 86]

const topCampaigns = [
  {
    id: 1,
    name: 'Summer Sale 2024',
    type: 'Facebook Ads',
    impressions: 2847593,
    clicks: 89472,
    ctr: 3.14,
    conversions: 4523,
    revenue: 247893,
    roi: 18.7,
    status: 'Active'
  },
  {
    id: 2,
    name: 'Holiday Campaign',
    type: 'Google Ads',
    impressions: 1923847,
    clicks: 67234,
    ctr: 3.49,
    conversions: 3891,
    revenue: 189472,
    roi: 22.3,
    status: 'Active'
  },
  {
    id: 3,
    name: 'Brand Awareness',
    type: 'TikTok Ads',
    impressions: 3847592,
    clicks: 92847,
    ctr: 2.41,
    conversions: 2847,
    revenue: 156789,
    roi: 15.2,
    status: 'Paused'
  },
  {
    id: 4,
    name: 'Product Launch',
    type: 'LinkedIn Ads',
    impressions: 847293,
    clicks: 23847,
    ctr: 2.81,
    conversions: 1247,
    revenue: 89472,
    roi: 12.8,
    status: 'Active'
  }
]

const topUsers = [
  {
    id: 1,
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    role: 'Media Buyer',
    avatar: '/images/avatars/sarah.jpg',
    campaignCount: 23,
    revenueGenerated: 847293,
    lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000),
    performanceScore: 94
  },
  {
    id: 2,
    name: 'Mike Wilson',
    email: 'mike.wilson@company.com',
    role: 'Campaign Manager',
    avatar: '/images/avatars/mike.jpg',
    campaignCount: 18,
    revenueGenerated: 623847,
    lastActive: new Date(Date.now() - 4 * 60 * 60 * 1000),
    performanceScore: 87
  },
  {
    id: 3,
    name: 'Emma Davis',
    email: 'emma.davis@company.com',
    role: 'Agency Manager',
    avatar: '/images/avatars/emma.jpg',
    campaignCount: 31,
    revenueGenerated: 1247593,
    lastActive: new Date(Date.now() - 1 * 60 * 60 * 1000),
    performanceScore: 96
  }
]

const revenueSources = [
  {
    id: 1,
    name: 'Facebook Ads',
    icon: 'fab fa-facebook',
    color: '#1877f2',
    revenue: 1247593,
    percentage: 44,
    growth: 18.7,
    transactions: 4523,
    avgValue: 276
  },
  {
    id: 2,
    name: 'Google Ads',
    icon: 'fab fa-google',
    color: '#4285f4',
    revenue: 892847,
    percentage: 31,
    growth: 22.3,
    transactions: 3891,
    avgValue: 229
  },
  {
    id: 3,
    name: 'TikTok Ads',
    icon: 'fab fa-tiktok',
    color: '#000000',
    revenue: 456789,
    percentage: 16,
    growth: 15.2,
    transactions: 2847,
    avgValue: 160
  },
  {
    id: 4,
    name: 'LinkedIn Ads',
    icon: 'fab fa-linkedin',
    color: '#0077b5',
    revenue: 250364,
    percentage: 9,
    growth: 12.8,
    transactions: 1247,
    avgValue: 201
  }
]

const trafficSources = [
  {
    id: 1,
    name: 'Direct',
    icon: 'fas fa-globe',
    color: '#10b981',
    visitors: 247593,
    pageViews: 847293,
    bounceRate: 24.8,
    avgSessionDuration: '4m 32s',
    conversionRate: 3.7
  },
  {
    id: 2,
    name: 'Google Search',
    icon: 'fab fa-google',
    color: '#4285f4',
    visitors: 189472,
    pageViews: 623847,
    bounceRate: 31.2,
    avgSessionDuration: '3m 45s',
    conversionRate: 2.9
  },
  {
    id: 3,
    name: 'Social Media',
    icon: 'fas fa-share-alt',
    color: '#8b5cf6',
    visitors: 156789,
    pageViews: 456789,
    bounceRate: 42.1,
    avgSessionDuration: '2m 18s',
    conversionRate: 1.8
  },
  {
    id: 4,
    name: 'Email',
    icon: 'fas fa-envelope',
    color: '#f59e0b',
    visitors: 89472,
    pageViews: 234567,
    bounceRate: 18.7,
    avgSessionDuration: '5m 12s',
    conversionRate: 4.2
  }
]

const scheduledReports = ref([
  {
    id: 1,
    name: 'Weekly Performance Report',
    description: 'Comprehensive weekly overview of platform performance',
    frequency: 'Weekly',
    recipients: ['admin@company.com', 'manager@company.com'],
    nextRun: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    lastRun: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    status: 'Active'
  },
  {
    id: 2,
    name: 'Monthly Revenue Analysis',
    description: 'Detailed monthly revenue breakdown and trends',
    frequency: 'Monthly',
    recipients: ['finance@company.com', 'ceo@company.com'],
    nextRun: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    lastRun: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
    status: 'Active'
  },
  {
    id: 3,
    name: 'Campaign Performance Summary',
    description: 'Daily summary of top performing campaigns',
    frequency: 'Daily',
    recipients: ['campaigns@company.com'],
    nextRun: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    lastRun: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    status: 'Paused'
  }
])

// Computed properties
const getChartTitle = () => {
  const titles = {
    overview: 'Platform Overview',
    users: 'User Analytics',
    revenue: 'Revenue Analysis',
    campaigns: 'Campaign Performance',
    traffic: 'Traffic Analysis',
    conversion: 'Conversion Metrics'
  }
  return titles[selectedReportType.value] || 'Analytics Dashboard'
}

// Methods
const updateReport = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Report Updated',
    message: 'Analytics data has been refreshed with new filters.'
  })
}

const resetFilters = () => {
  selectedReportType.value = 'overview'
  selectedTimePeriod.value = 'last30days'
  selectedGroupBy.value = 'day'
  customDateRange.start = ''
  customDateRange.end = ''
  updateReport()
}

const applyFilters = () => {
  updateReport()
}

const fullscreenChart = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Fullscreen Mode',
    message: 'Chart opened in fullscreen mode.'
  })
}

const exportTable = (tableType) => {
  notificationStore.addNotification({
    type: 'success',
    title: 'Export Started',
    message: `${tableType} data is being exported...`
  })
}

const exportData = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Export Started',
    message: 'Analytics data is being exported...'
  })
}

const generateReport = () => {
  notificationStore.addNotification({
    type: 'success',
    title: 'Report Generated',
    message: 'Custom report has been generated successfully.'
  })
}

const scheduleReport = () => {
  showScheduleModal.value = true
  editingSchedule.value = null
  resetScheduleForm()
}

const closeScheduleModal = () => {
  showScheduleModal.value = false
  editingSchedule.value = null
  resetScheduleForm()
}

const resetScheduleForm = () => {
  scheduleForm.name = ''
  scheduleForm.description = ''
  scheduleForm.type = 'overview'
  scheduleForm.frequency = 'weekly'
  scheduleForm.recipients = ''
  scheduleForm.startDate = ''
  scheduleForm.time = '09:00'
  scheduleForm.includeCharts = true
  scheduleForm.includeRawData = false
}

const editSchedule = (report) => {
  editingSchedule.value = report
  scheduleForm.name = report.name
  scheduleForm.description = report.description
  scheduleForm.type = report.type || 'overview'
  scheduleForm.frequency = report.frequency.toLowerCase()
  scheduleForm.recipients = report.recipients.join(', ')
  scheduleForm.startDate = new Date().toISOString().split('T')[0]
  scheduleForm.time = '09:00'
  scheduleForm.includeCharts = true
  scheduleForm.includeRawData = false
  showScheduleModal.value = true
}

const saveSchedule = () => {
  if (editingSchedule.value) {
    // Update existing schedule
    const index = scheduledReports.value.findIndex(r => r.id === editingSchedule.value.id)
    if (index !== -1) {
      scheduledReports.value[index] = {
        ...scheduledReports.value[index],
        name: scheduleForm.name,
        description: scheduleForm.description,
        frequency: scheduleForm.frequency.charAt(0).toUpperCase() + scheduleForm.frequency.slice(1),
        recipients: scheduleForm.recipients.split(',').map(email => email.trim())
      }
    }
    notificationStore.addNotification({
      type: 'success',
      title: 'Schedule Updated',
      message: 'Report schedule has been updated successfully.'
    })
  } else {
    // Create new schedule
    const newSchedule = {
      id: scheduledReports.value.length + 1,
      name: scheduleForm.name,
      description: scheduleForm.description,
      frequency: scheduleForm.frequency.charAt(0).toUpperCase() + scheduleForm.frequency.slice(1),
      recipients: scheduleForm.recipients.split(',').map(email => email.trim()),
      nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000),
      lastRun: null,
      status: 'Active'
    }
    scheduledReports.value.push(newSchedule)
    notificationStore.addNotification({
      type: 'success',
      title: 'Report Scheduled',
      message: 'New report has been scheduled successfully.'
    })
  }
  closeScheduleModal()
}

const deleteSchedule = (id) => {
  const index = scheduledReports.value.findIndex(r => r.id === id)
  if (index !== -1) {
    scheduledReports.value.splice(index, 1)
    notificationStore.addNotification({
      type: 'success',
      title: 'Schedule Deleted',
      message: 'Report schedule has been deleted.'
    })
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  })
}

const formatRelativeTime = (date) => {
  const now = new Date()
  const diff = now - new Date(date)
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else {
    return `${days}d ago`
  }
}

// Initialize
onMounted(() => {
  const today = new Date()
  customDateRange.end = today.toISOString().split('T')[0]
  customDateRange.start = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
})
</script>

<style scoped>
.reports-analytics {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.header-content p {
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Analytics Overview */
.analytics-overview {
  margin-bottom: 32px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.analytics-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #f3f4f6;
  transition: all 0.3s;
}

.analytics-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
}

.card-icon.revenue {
  background: linear-gradient(135deg, #10b981, #047857);
}

.card-icon.campaigns {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.card-icon.performance {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}

.card-title h3 {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  margin: 0 0 4px 0;
}

.metric-value {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.card-chart {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.mini-chart {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 40px;
  flex: 1;
}

.chart-bar {
  width: 8px;
  background: linear-gradient(to top, #3b82f6, #60a5fa);
  border-radius: 2px;
  min-height: 4px;
  transition: all 0.3s;
}

.performance-ring {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.performance-text {
  position: absolute;
  font-size: 12px;
  font-weight: 600;
  color: #111827;
}

.trend {
  font-size: 12px;
  font-weight: 500;
  margin-left: 12px;
}

.trend.positive {
  color: #10b981;
}

.trend.negative {
  color: #ef4444;
}

/* Report Filters */
.report-filters {
  background: white;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #f3f4f6;
}

.filter-section {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: flex-end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 150px;
}

.filter-group label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-separator {
  color: #6b7280;
  font-size: 14px;
}

.filter-actions {
  display: flex;
  gap: 12px;
  margin-left: auto;
}

/* Charts Section */
.charts-section {
  margin-bottom: 32px;
}

.charts-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  grid-template-rows: auto auto;
  gap: 24px;
}

.chart-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #f3f4f6;
  overflow: hidden;
}

.chart-container.primary {
  grid-row: span 2;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f3f4f6;
  background: #fafafa;
}

.chart-header h3,
.chart-header h4 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.chart-controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.chart-type-selector {
  display: flex;
  gap: 4px;
}

.chart-type-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  background: white;
  color: #6b7280;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 12px;
}

.chart-type-btn:hover {
  background: #f3f4f6;
}

.chart-type-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.chart-content {
  padding: 24px;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-mock {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.line-chart,
.area-chart {
  width: 100%;
  height: 100%;
}

.bar-chart {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 200px;
  width: 80%;
}

.bar {
  flex: 1;
  background: linear-gradient(to top, #3b82f6, #60a5fa);
  border-radius: 4px 4px 0 0;
  min-height: 20px;
  transition: all 0.3s;
}

.pie-chart {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Engagement Metrics */
.engagement-metrics {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 12px;
  border: 1px solid #f3f4f6;
}

.metric-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e5e7eb;
  color: #6b7280;
}

.metric-data {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.metric-data .metric-value {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.metric-data .metric-label {
  font-size: 12px;
  color: #6b7280;
}

.metric-change {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 6px;
  border-radius: 4px;
}

.metric-change.positive {
  background: #d1fae5;
  color: #065f46;
}

.metric-change.negative {
  background: #fee2e2;
  color: #991b1b;
}

/* Revenue Breakdown */
.revenue-breakdown {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.revenue-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.revenue-bar {
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s;
}

.revenue-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.source-name {
  font-weight: 500;
  color: #111827;
}

.source-amount {
  font-weight: 600;
  color: #374151;
}

.source-percentage {
  font-size: 12px;
  color: #6b7280;
}

/* Tables Section */
.tables-section {
  background: white;
  border-radius: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #f3f4f6;
  overflow: hidden;
  margin-bottom: 32px;
}

.table-tabs {
  display: flex;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 3px solid transparent;
}

.tab-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.tab-btn.active {
  background: white;
  color: #3b82f6;
  border-bottom-color: #3b82f6;
}

.table-container {
  overflow: hidden;
}

.data-table {
  width: 100%;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.table-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.table-actions {
  display: flex;
  gap: 12px;
}

.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  background: #f9fafb;
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;
}

td {
  padding: 16px;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: middle;
}

.campaign-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.campaign-name {
  font-weight: 500;
  color: #111827;
}

.campaign-type {
  font-size: 12px;
  color: #6b7280;
}

.roi-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.roi-badge.positive {
  background: #d1fae5;
  color: #065f46;
}

.roi-badge.negative {
  background: #fee2e2;
  color: #991b1b;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.active {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.paused {
  background: #fef3c7;
  color: #92400e;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #374151;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 500;
  color: #111827;
}

.user-email {
  font-size: 12px;
  color: #6b7280;
}

.role-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
}

.role-badge.media-buyer {
  background: #dbeafe;
  color: #1e40af;
}

.role-badge.campaign-manager {
  background: #d1fae5;
  color: #065f46;
}

.role-badge.agency-manager {
  background: #fef3c7;
  color: #92400e;
}

.performance-score {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-bar {
  width: 60px;
  height: 6px;
  background: #f3f4f6;
  border-radius: 3px;
  overflow: hidden;
}

.score-fill {
  height: 100%;
  background: linear-gradient(to right, #10b981, #34d399);
  border-radius: 3px;
  transition: width 0.3s;
}

.score-text {
  font-size: 12px;
  font-weight: 500;
  color: #374151;
}

.source-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.source-icon {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
}

.growth-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.growth-badge.positive {
  background: #d1fae5;
  color: #065f46;
}

.growth-badge.negative {
  background: #fee2e2;
  color: #991b1b;
}

.traffic-source {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Scheduled Reports */
.scheduled-reports {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.section-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.reports-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.report-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
}

.report-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.report-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.report-info p {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.report-actions {
  display: flex;
  gap: 8px;
}

.report-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #6b7280;
}

.detail-item i {
  color: #9ca3af;
  width: 16px;
}

.report-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
}

.last-run {
  font-size: 12px;
  color: #9ca3af;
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
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #f3f4f6;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #374151;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  margin: 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

/* Common Styles */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-secondary {
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background-color: #e5e7eb;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.form-control {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background-color: white;
}

.form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

textarea.form-control {
  resize: vertical;
  min-height: 80px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .reports-analytics {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .filter-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-actions {
    margin-left: 0;
    margin-top: 16px;
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-container.primary {
    grid-row: span 1;
  }
  
  .chart-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .chart-controls {
    width: 100%;
    justify-content: space-between;
  }
  
  .table-tabs {
    overflow-x: auto;
  }
  
  .tab-btn {
    white-space: nowrap;
  }
  
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .table-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .reports-grid {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .modal-content {
    margin: 10px;
    max-height: calc(100vh - 20px);
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .modal-footer {
    flex-direction: column;
  }
}
</style>


