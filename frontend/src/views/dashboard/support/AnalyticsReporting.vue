<template>
  <div class="analytics-reporting">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Support Analytics & Reporting</h1>
        <p class="subtitle">Monitor support performance, track KPIs, and generate custom reports</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-outline" @click="exportData">
          <i class="fas fa-download"></i> Export Data
        </button>
        <button class="btn btn-primary" @click="refreshAllData">
          <i class="fas fa-sync-alt"></i> Refresh All
        </button>
      </div>
    </div>

    <!-- Date Range Selector -->
    <div class="date-range-selector">
      <div class="date-inputs">
        <div class="form-group">
          <label for="start-date">Start Date</label>
          <input 
            type="date" 
            id="start-date" 
            v-model="dateRange.startDate" 
            @change="updateDateRange"
          >
        </div>
        <div class="form-group">
          <label for="end-date">End Date</label>
          <input 
            type="date" 
            id="end-date" 
            v-model="dateRange.endDate" 
            @change="updateDateRange"
          >
        </div>
      </div>
      <div class="date-presets">
        <button 
          v-for="preset in datePresets" 
          :key="preset.label" 
          @click="applyDatePreset(preset.value)" 
          :class="{ 'active': preset.value === currentDatePreset }"
          class="btn-preset"
        >
          {{ preset.label }}
        </button>
      </div>
    </div>

    <!-- KPI Summary Cards -->
    <div class="kpi-summary">
      <div class="kpi-card" v-for="kpi in kpiData" :key="kpi.id">
        <div class="kpi-icon" :class="kpi.trend">
          <i :class="kpi.icon"></i>
        </div>
        <div class="kpi-content">
          <h3>{{ kpi.label }}</h3>
          <div class="kpi-value">{{ kpi.value }}</div>
          <div class="kpi-trend" :class="kpi.trend">
            <i :class="getTrendIcon(kpi.trend)"></i>
            <span>{{ kpi.change }}</span>
            <span class="period">vs previous period</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Dashboard Grid -->
    <div class="dashboard-grid">
      <!-- Ticket Volume Trends -->
      <div class="dashboard-card ticket-volume">
        <div class="card-header">
          <h2>Ticket Volume Trends</h2>
          <div class="card-actions">
            <button class="btn-icon" @click="refreshChart('ticketVolume')">
              <i class="fas fa-sync-alt"></i>
            </button>
            <div class="view-selector">
              <button 
                v-for="view in ['daily', 'weekly', 'monthly']" 
                :key="view"
                @click="changeChartView('ticketVolume', view)"
                :class="{ 'active': chartViews.ticketVolume === view }"
                class="btn-view"
              >
                {{ view.charAt(0).toUpperCase() + view.slice(1) }}
              </button>
            </div>
          </div>
        </div>
        <div class="chart-container">
          <!-- Chart would be rendered here using a chart library -->
          <div class="chart-placeholder">
            <div class="chart-legend">
              <div class="legend-item">
                <span class="color-dot new"></span>
                <span>New</span>
              </div>
              <div class="legend-item">
                <span class="color-dot resolved"></span>
                <span>Resolved</span>
              </div>
              <div class="legend-item">
                <span class="color-dot backlog"></span>
                <span>Backlog</span>
              </div>
            </div>
            <div class="mock-chart ticket-volume-chart">
              <!-- Mock chart bars -->
              <div class="chart-y-axis">
                <span>100</span>
                <span>75</span>
                <span>50</span>
                <span>25</span>
                <span>0</span>
              </div>
              <div class="chart-bars">
                <div class="chart-bar-group" v-for="(day, index) in 7" :key="index">
                  <div class="chart-bar new" :style="{ height: getRandomHeight() }"></div>
                  <div class="chart-bar resolved" :style="{ height: getRandomHeight() }"></div>
                  <div class="chart-bar backlog" :style="{ height: getRandomHeight() }"></div>
                  <div class="chart-x-label">{{ getDayLabel(index) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Response Time Analysis -->
      <div class="dashboard-card response-time">
        <div class="card-header">
          <h2>Response Time Analysis</h2>
          <div class="card-actions">
            <button class="btn-icon" @click="refreshChart('responseTime')">
              <i class="fas fa-sync-alt"></i>
            </button>
            <div class="view-selector">
              <button 
                v-for="view in ['priority', 'category', 'agent']" 
                :key="view"
                @click="changeChartView('responseTime', view)"
                :class="{ 'active': chartViews.responseTime === view }"
                class="btn-view"
              >
                {{ view.charAt(0).toUpperCase() + view.slice(1) }}
              </button>
            </div>
          </div>
        </div>
        <div class="chart-container">
          <!-- Chart would be rendered here using a chart library -->
          <div class="chart-placeholder">
            <div class="mock-chart response-time-chart">
              <!-- Mock horizontal bars for response time -->
              <div class="horizontal-bars">
                <div class="horizontal-bar-group" v-for="(item, index) in responseTimeData" :key="index">
                  <div class="bar-label">{{ item.label }}</div>
                  <div class="bar-container">
                    <div class="horizontal-bar" :style="{ width: item.percentage + '%', backgroundColor: item.color }"></div>
                    <span class="bar-value">{{ item.value }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Customer Satisfaction -->
      <div class="dashboard-card satisfaction">
        <div class="card-header">
          <h2>Customer Satisfaction</h2>
          <div class="card-actions">
            <button class="btn-icon" @click="refreshChart('satisfaction')">
              <i class="fas fa-sync-alt"></i>
            </button>
          </div>
        </div>
        <div class="chart-container">
          <div class="satisfaction-summary">
            <div class="satisfaction-score">
              <div class="score-circle">
                <span class="score-value">{{ satisfactionData.average }}</span>
                <span class="score-max">/5</span>
              </div>
              <div class="score-label">Average Rating</div>
            </div>
            <div class="satisfaction-distribution">
              <div 
                v-for="(rating, index) in satisfactionData.distribution" 
                :key="index"
                class="rating-bar-container"
              >
                <div class="rating-label">{{ 5 - index }} ★</div>
                <div class="rating-bar-wrapper">
                  <div 
                    class="rating-bar" 
                    :style="{ width: rating + '%', backgroundColor: getRatingColor(5 - index) }"
                  ></div>
                </div>
                <div class="rating-percentage">{{ rating }}%</div>
              </div>
            </div>
          </div>
          <div class="satisfaction-trend">
            <h3>Satisfaction Trend</h3>
            <div class="trend-chart">
              <!-- Mock line chart for satisfaction trend -->
              <svg class="trend-line" viewBox="0 0 300 100" preserveAspectRatio="none">
                <polyline 
                  points="0,50 50,45 100,60 150,40 200,30 250,35 300,25" 
                  fill="none" 
                  stroke="#4CAF50" 
                  stroke-width="2"
                />
              </svg>
              <div class="trend-points">
                <div class="trend-point" v-for="(point, index) in 7" :key="index" :style="{ left: (index * 16.66) + '%' }">
                  <div class="point-date">{{ getTrendDate(index) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Support Channel Distribution -->
      <div class="dashboard-card channel-distribution">
        <div class="card-header">
          <h2>Support Channel Distribution</h2>
          <div class="card-actions">
            <button class="btn-icon" @click="refreshChart('channelDistribution')">
              <i class="fas fa-sync-alt"></i>
            </button>
          </div>
        </div>
        <div class="chart-container">
          <div class="chart-placeholder">
            <div class="donut-chart-container">
              <div class="donut-chart">
                <!-- Mock donut chart segments -->
                <div class="donut-segment" style="--start: 0; --end: 0.45; --color: #4285F4;"></div>
                <div class="donut-segment" style="--start: 0.45; --end: 0.7; --color: #EA4335;"></div>
                <div class="donut-segment" style="--start: 0.7; --end: 0.85; --color: #FBBC05;"></div>
                <div class="donut-segment" style="--start: 0.85; --end: 1; --color: #34A853;"></div>
                <div class="donut-hole"></div>
              </div>
              <div class="donut-legend">
                <div class="legend-item">
                  <span class="color-dot" style="background-color: #4285F4;"></span>
                  <span>Email (45%)</span>
                </div>
                <div class="legend-item">
                  <span class="color-dot" style="background-color: #EA4335;"></span>
                  <span>Chat (25%)</span>
                </div>
                <div class="legend-item">
                  <span class="color-dot" style="background-color: #FBBC05;"></span>
                  <span>Phone (15%)</span>
                </div>
                <div class="legend-item">
                  <span class="color-dot" style="background-color: #34A853;"></span>
                  <span>Social (15%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Agent Performance -->
      <div class="dashboard-card agent-performance">
        <div class="card-header">
          <h2>Agent Performance</h2>
          <div class="card-actions">
            <button class="btn-icon" @click="refreshChart('agentPerformance')">
              <i class="fas fa-sync-alt"></i>
            </button>
            <div class="view-selector">
              <button 
                v-for="view in ['tickets', 'response', 'satisfaction']" 
                :key="view"
                @click="changeChartView('agentPerformance', view)"
                :class="{ 'active': chartViews.agentPerformance === view }"
                class="btn-view"
              >
                {{ getAgentMetricLabel(view) }}
              </button>
            </div>
          </div>
        </div>
        <div class="chart-container">
          <div class="agent-table">
            <table>
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Tickets Resolved</th>
                  <th>Avg. Response</th>
                  <th>Satisfaction</th>
                  <th>Efficiency</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="agent in agentPerformanceData" :key="agent.id">
                  <td class="agent-name">
                    <div class="agent-avatar" :style="{ backgroundColor: agent.avatarColor }">
                      {{ agent.initials }}
                    </div>
                    <span>{{ agent.name }}</span>
                  </td>
                  <td>{{ agent.ticketsResolved }}</td>
                  <td>{{ agent.avgResponse }}</td>
                  <td>
                    <div class="star-rating">
                      <i 
                        v-for="star in 5" 
                        :key="star" 
                        :class="[star <= Math.round(agent.satisfaction) ? 'fas' : 'far', 'fa-star']"
                      ></i>
                      <span>{{ agent.satisfaction }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="efficiency-bar">
                      <div 
                        class="efficiency-fill" 
                        :style="{ width: agent.efficiency + '%', backgroundColor: getEfficiencyColor(agent.efficiency) }"
                      ></div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Ticket Category Analysis -->
      <div class="dashboard-card ticket-categories">
        <div class="card-header">
          <h2>Ticket Category Analysis</h2>
          <div class="card-actions">
            <button class="btn-icon" @click="refreshChart('ticketCategories')">
              <i class="fas fa-sync-alt"></i>
            </button>
            <div class="view-selector">
              <button 
                v-for="view in ['volume', 'time']" 
                :key="view"
                @click="changeChartView('ticketCategories', view)"
                :class="{ 'active': chartViews.ticketCategories === view }"
                class="btn-view"
              >
                {{ view === 'volume' ? 'Volume' : 'Resolution Time' }}
              </button>
            </div>
          </div>
        </div>
        <div class="chart-container">
          <div class="chart-placeholder">
            <div class="treemap-chart">
              <!-- Mock treemap chart for ticket categories -->
              <div 
                v-for="category in ticketCategoryData" 
                :key="category.id"
                class="treemap-item"
                :style="{ 
                  width: category.percentage + '%', 
                  height: getTreemapHeight(category.percentage),
                  backgroundColor: category.color
                }"
              >
                <div class="treemap-content">
                  <div class="treemap-label">{{ category.name }}</div>
                  <div class="treemap-value">{{ category.count }} tickets</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Custom Report Builder -->
    <div class="report-builder">
      <div class="section-header">
        <h2>Custom Report Builder</h2>
        <button class="btn btn-outline" @click="toggleReportBuilder">
          <i :class="isReportBuilderExpanded ? 'fas fa-chevron-up' : 'fas fa-chevron-down'"></i>
          {{ isReportBuilderExpanded ? 'Collapse' : 'Expand' }}
        </button>
      </div>
      
      <div class="report-builder-content" v-if="isReportBuilderExpanded">
        <div class="report-form">
          <div class="form-row">
            <div class="form-group">
              <label for="report-name">Report Name</label>
              <input type="text" id="report-name" v-model="reportBuilder.name" placeholder="Enter report name">
            </div>
            <div class="form-group">
              <label for="report-type">Report Type</label>
              <select id="report-type" v-model="reportBuilder.type">
                <option value="">Select report type</option>
                <option value="performance">Agent Performance</option>
                <option value="volume">Ticket Volume</option>
                <option value="satisfaction">Customer Satisfaction</option>
                <option value="response">Response Time</option>
                <option value="categories">Ticket Categories</option>
                <option value="custom">Custom Metrics</option>
              </select>
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Date Range</label>
              <div class="date-inputs inline">
                <input 
                  type="date" 
                  v-model="reportBuilder.startDate" 
                  placeholder="Start date"
                >
                <span class="date-separator">to</span>
                <input 
                  type="date" 
                  v-model="reportBuilder.endDate" 
                  placeholder="End date"
                >
              </div>
            </div>
            <div class="form-group">
              <label>Format</label>
              <div class="format-options">
                <label class="radio-label">
                  <input type="radio" v-model="reportBuilder.format" value="pdf">
                  <span>PDF</span>
                </label>
                <label class="radio-label">
                  <input type="radio" v-model="reportBuilder.format" value="excel">
                  <span>Excel</span>
                </label>
                <label class="radio-label">
                  <input type="radio" v-model="reportBuilder.format" value="csv">
                  <span>CSV</span>
                </label>
              </div>
            </div>
          </div>
          
          <div class="form-group">
            <label>Metrics to Include</label>
            <div class="metrics-selection">
              <label class="checkbox-label" v-for="metric in availableMetrics" :key="metric.id">
                <input 
                  type="checkbox" 
                  :value="metric.id" 
                  v-model="reportBuilder.selectedMetrics"
                >
                <span>{{ metric.label }}</span>
              </label>
            </div>
          </div>
          
          <div class="form-group" v-if="reportBuilder.type === 'custom'">
            <label>Grouping</label>
            <div class="grouping-options">
              <label class="radio-label">
                <input type="radio" v-model="reportBuilder.grouping" value="daily">
                <span>Daily</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="reportBuilder.grouping" value="weekly">
                <span>Weekly</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="reportBuilder.grouping" value="monthly">
                <span>Monthly</span>
              </label>
              <label class="radio-label">
                <input type="radio" v-model="reportBuilder.grouping" value="none">
                <span>No Grouping</span>
              </label>
            </div>
          </div>
          
          <div class="form-actions">
            <button class="btn btn-secondary" @click="resetReportBuilder">Reset</button>
            <button class="btn btn-primary" @click="generateReport" :disabled="!isReportFormValid">
              <i class="fas fa-file-export"></i> Generate Report
            </button>
          </div>
        </div>
        
        <div class="saved-reports">
          <h3>Saved Reports</h3>
          <div class="reports-list">
            <div class="report-item" v-for="report in savedReports" :key="report.id">
              <div class="report-info">
                <div class="report-name">{{ report.name }}</div>
                <div class="report-meta">
                  <span>{{ report.type }}</span>
                  <span>{{ formatDate(report.created) }}</span>
                </div>
              </div>
              <div class="report-actions">
                <button class="btn-icon" @click="runSavedReport(report.id)" title="Run Report">
                  <i class="fas fa-play"></i>
                </button>
                <button class="btn-icon" @click="editSavedReport(report.id)" title="Edit Report">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon" @click="deleteSavedReport(report.id)" title="Delete Report">
                  <i class="fas fa-trash-alt"></i>
                </button>
              </div>
            </div>
            <div class="no-reports" v-if="savedReports.length === 0">
              <i class="fas fa-file-alt"></i>
              <p>No saved reports yet</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Scheduled Reports -->
    <div class="scheduled-reports">
      <div class="section-header">
        <h2>Scheduled Reports</h2>
        <button class="btn btn-outline" @click="showScheduleReportModal">
          <i class="fas fa-calendar-plus"></i> Schedule New Report
        </button>
      </div>
      
      <div class="scheduled-reports-table">
        <table>
          <thead>
            <tr>
              <th>Report Name</th>
              <th>Recipients</th>
              <th>Frequency</th>
              <th>Next Delivery</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="report in scheduledReports" :key="report.id">
              <td>{{ report.name }}</td>
              <td>
                <div class="recipients-list">
                  <div class="recipient-count" v-if="report.recipients.length > 2">
                    {{ report.recipients.slice(0, 2).join(', ') }} +{{ report.recipients.length - 2 }} more
                  </div>
                  <div v-else>{{ report.recipients.join(', ') }}</div>
                </div>
              </td>
              <td>{{ report.frequency }}</td>
              <td>{{ formatDate(report.nextDelivery) }}</td>
              <td>
                <span class="status-badge" :class="report.status">{{ report.status }}</span>
              </td>
              <td>
                <div class="table-actions">
                  <button class="btn-icon" @click="editScheduledReport(report.id)" title="Edit Schedule">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="btn-icon" @click="sendReportNow(report.id)" title="Send Now">
                    <i class="fas fa-paper-plane"></i>
                  </button>
                  <button class="btn-icon" @click="toggleReportStatus(report.id)" title="Toggle Status">
                    <i :class="report.status === 'active' ? 'fas fa-pause' : 'fas fa-play'"></i>
                  </button>
                  <button class="btn-icon" @click="deleteScheduledReport(report.id)" title="Delete Schedule">
                    <i class="fas fa-trash-alt"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="scheduledReports.length === 0">
              <td colspan="6" class="no-data">
                <div class="no-data-message">
                  <i class="fas fa-calendar-times"></i>
                  <p>No scheduled reports configured</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Schedule Report Modal -->
    <div class="modal-overlay" v-if="showScheduleModal">
      <div class="modal-container schedule-modal">
        <div class="modal-header">
          <h2 class="modal-title">Schedule Report</h2>
          <button class="btn-icon" @click="closeScheduleModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="schedule-form">
            <div class="form-group">
              <label for="schedule-report">Report</label>
              <select id="schedule-report" v-model="scheduleForm.reportId">
                <option value="">Select a report</option>
                <option v-for="report in savedReports" :key="report.id" :value="report.id">
                  {{ report.name }}
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="schedule-name">Schedule Name</label>
              <input type="text" id="schedule-name" v-model="scheduleForm.name" placeholder="Enter a name for this schedule">
            </div>
            
            <div class="form-group">
              <label>Recipients</label>
              <div class="recipients-input">
                <div class="selected-recipients">
                  <div 
                    v-for="(recipient, index) in scheduleForm.recipients" 
                    :key="index"
                    class="recipient-tag"
                  >
                    <span>{{ recipient }}</span>
                    <button class="remove-recipient" @click="removeRecipient(index)">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>
                </div>
                <div class="add-recipient">
                  <input 
                    type="email" 
                    v-model="newRecipient" 
                    placeholder="Enter email address"
                    @keyup.enter="addRecipient"
                  >
                  <button class="btn-add" @click="addRecipient">
                    <i class="fas fa-plus"></i>
                  </button>
                </div>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label for="schedule-frequency">Frequency</label>
                <select id="schedule-frequency" v-model="scheduleForm.frequency">
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              
              <div class="form-group" v-if="scheduleForm.frequency === 'weekly'">
                <label>Day of Week</label>
                <select v-model="scheduleForm.dayOfWeek">
                  <option value="1">Monday</option>
                  <option value="2">Tuesday</option>
                  <option value="3">Wednesday</option>
                  <option value="4">Thursday</option>
                  <option value="5">Friday</option>
                  <option value="6">Saturday</option>
                  <option value="0">Sunday</option>
                </select>
              </div>
              
              <div class="form-group" v-if="scheduleForm.frequency === 'monthly'">
                <label>Day of Month</label>
                <select v-model="scheduleForm.dayOfMonth">
                  <option v-for="day in 31" :key="day" :value="day">{{ day }}</option>
                </select>
              </div>
            </div>
            
            <div class="form-group">
              <label>Time of Day</label>
              <input type="time" v-model="scheduleForm.timeOfDay">
            </div>
            
            <div class="form-group">
              <label>Format</label>
              <div class="format-options">
                <label class="radio-label">
                  <input type="radio" v-model="scheduleForm.format" value="pdf">
                  <span>PDF</span>
                </label>
                <label class="radio-label">
                  <input type="radio" v-model="scheduleForm.format" value="excel">
                  <span>Excel</span>
                </label>
                <label class="radio-label">
                  <input type="radio" v-model="scheduleForm.format" value="csv">
                  <span>CSV</span>
                </label>
              </div>
            </div>
            
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="scheduleForm.includeAttachment">
                <span>Include report as attachment</span>
              </label>
            </div>
            
            <div class="form-group">
              <label for="schedule-message">Email Message (Optional)</label>
              <textarea 
                id="schedule-message" 
                v-model="scheduleForm.message"
                placeholder="Enter an optional message to include in the email"
                rows="3"
              ></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeScheduleModal">Cancel</button>
          <button 
            class="btn btn-primary" 
            @click="saveSchedule"
            :disabled="!isScheduleFormValid"
          >
            Save Schedule
          </button>
        </div>
      </div>
    </div>

    <!-- Report Generation Modal -->
    <div class="modal-overlay" v-if="showReportModal">
      <div class="modal-container report-modal">
        <div class="modal-header">
          <h2 class="modal-title">Report Generated</h2>
          <button class="btn-icon" @click="closeReportModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="report-success">
            <div class="success-icon">
              <i class="fas fa-check-circle"></i>
            </div>
            <h3>{{ generatedReport.name }}</h3>
            <p>Your report has been successfully generated.</p>
            
            <div class="report-preview">
              <div class="preview-header">
                <img src="/logo.png" alt="Company Logo" class="report-logo">
                <div class="report-info">
                  <h2>{{ generatedReport.name }}</h2>
                  <div class="report-meta">
                    <span>{{ generatedReport.type }}</span>
                    <span>{{ formatDateRange(generatedReport.startDate, generatedReport.endDate) }}</span>
                    <span>Generated: {{ formatDateTime(generatedReport.generated) }}</span>
                  </div>
                </div>
              </div>
              
              <div class="preview-content">
                <div class="preview-placeholder">
                  <i class="fas fa-file-alt"></i>
                  <p>Preview not available</p>
                  <p class="preview-note">Download the report to view full content</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="emailReport">
            <i class="fas fa-envelope"></i> Email Report
          </button>
          <button class="btn btn-primary" @click="downloadReport">
            <i class="fas fa-download"></i> Download Report
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';

export default {
  name: 'AnalyticsReporting',
  setup() {
    // Date Range State
    const dateRange = reactive({
      startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().substr(0, 10),
      endDate: new Date().toISOString().substr(0, 10)
    });

    const currentDatePreset = ref('30d');
    
    const datePresets = [
      { label: 'Today', value: 'today' },
      { label: 'Yesterday', value: 'yesterday' },
      { label: 'This Week', value: 'week' },
      { label: 'This Month', value: 'month' },
      { label: 'Last 7 Days', value: '7d' },
      { label: 'Last 30 Days', value: '30d' },
      { label: 'Last 90 Days', value: '90d' },
    ];

    // KPI Data
    const kpiData = [
      {
        id: 'tickets',
        label: 'Total Tickets',
        value: '1,248',
        change: '+12.5%',
        trend: 'up',
        icon: 'fas fa-ticket-alt'
      },
      {
        id: 'response',
        label: 'Avg. Response Time',
        value: '2h 14m',
        change: '-18.3%',
        trend: 'down',
        icon: 'fas fa-clock'
      },
      {
        id: 'resolution',
        label: 'Avg. Resolution Time',
        value: '1d 4h',
        change: '-8.7%',
        trend: 'down',
        icon: 'fas fa-check-circle'
      },
      {
        id: 'satisfaction',
        label: 'Customer Satisfaction',
        value: '4.7/5',
        change: '+0.3',
        trend: 'up',
        icon: 'fas fa-smile'
      },
      {
        id: 'backlog',
        label: 'Ticket Backlog',
        value: '87',
        change: '-23.5%',
        trend: 'down',
        icon: 'fas fa-tasks'
      }
    ];

    // Chart Views State
    const chartViews = reactive({
      ticketVolume: 'daily',
      responseTime: 'priority',
      agentPerformance: 'tickets',
      ticketCategories: 'volume'
    });

    // Response Time Data
    const responseTimeData = [
      { label: 'High Priority', value: '45m', percentage: 30, color: '#EA4335' },
      { label: 'Medium Priority', value: '1h 32m', percentage: 60, color: '#FBBC05' },
      { label: 'Low Priority', value: '3h 15m', percentage: 90, color: '#34A853' },
      { label: 'Technical Issues', value: '1h 10m', percentage: 45, color: '#4285F4' },
      { label: 'Billing Questions', value: '55m', percentage: 35, color: '#9C27B0' }
    ];

    // Satisfaction Data
    const satisfactionData = {
      average: 4.7,
      distribution: [65, 20, 10, 3, 2] // 5 stars to 1 star
    };

    // Agent Performance Data
    const agentPerformanceData = [
      {
        id: 1,
        name: 'Sarah Johnson',
        initials: 'SJ',
        avatarColor: '#4285F4',
        ticketsResolved: 187,
        avgResponse: '28m',
        satisfaction: 4.9,
        efficiency: 94
      },
      {
        id: 2,
        name: 'Michael Chen',
        initials: 'MC',
        avatarColor: '#EA4335',
        ticketsResolved: 156,
        avgResponse: '32m',
        satisfaction: 4.7,
        efficiency: 88
      },
      {
        id: 3,
        name: 'Jessica Williams',
        initials: 'JW',
        avatarColor: '#FBBC05',
        ticketsResolved: 142,
        avgResponse: '45m',
        satisfaction: 4.5,
        efficiency: 82
      },
      {
        id: 4,
        name: 'David Rodriguez',
        initials: 'DR',
        avatarColor: '#34A853',
        ticketsResolved: 128,
        avgResponse: '38m',
        satisfaction: 4.6,
        efficiency: 85
      },
      {
        id: 5,
        name: 'Emily Taylor',
        initials: 'ET',
        avatarColor: '#9C27B0',
        ticketsResolved: 112,
        avgResponse: '42m',
        satisfaction: 4.4,
        efficiency: 78
      }
    ];

    // Ticket Category Data
    const ticketCategoryData = [
      { id: 1, name: 'Technical Issues', count: 425, percentage: 35, color: '#4285F4' },
      { id: 2, name: 'Billing Questions', count: 312, percentage: 25, color: '#EA4335' },
      { id: 3, name: 'Account Management', count: 186, percentage: 15, color: '#FBBC05' },
      { id: 4, name: 'Feature Requests', count: 162, percentage: 13, color: '#34A853' },
      { id: 5, name: 'General Inquiries', count: 98, percentage: 8, color: '#9C27B0' },
      { id: 6, name: 'Other', count: 65, percentage: 4, color: '#607D8B' }
    ];

    // Report Builder State
    const isReportBuilderExpanded = ref(false);
    
    const reportBuilder = reactive({
      name: '',
      type: '',
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      format: 'pdf',
      selectedMetrics: [],
      grouping: 'daily'
    });

    const availableMetrics = [
      { id: 'ticket_volume', label: 'Ticket Volume' },
      { id: 'response_time', label: 'Response Time' },
      { id: 'resolution_time', label: 'Resolution Time' },
      { id: 'satisfaction', label: 'Customer Satisfaction' },
      { id: 'channel_distribution', label: 'Channel Distribution' },
      { id: 'agent_performance', label: 'Agent Performance' },
      { id: 'category_breakdown', label: 'Category Breakdown' },
      { id: 'first_contact_resolution', label: 'First Contact Resolution' },
      { id: 'sla_compliance', label: 'SLA Compliance' }
    ];

    // Saved Reports
    const savedReports = ref([
      {
        id: 1,
        name: 'Monthly Performance Summary',
        type: 'Performance',
        created: new Date(2023, 5, 15)
      },
      {
        id: 2,
        name: 'Customer Satisfaction Analysis',
        type: 'Satisfaction',
        created: new Date(2023, 6, 2)
      },
      {
        id: 3,
        name: 'Response Time by Category',
        type: 'Response Time',
        created: new Date(2023, 6, 10)
      }
    ]);

    // Scheduled Reports
    const scheduledReports = ref([
      {
        id: 1,
        name: 'Weekly Performance Report',
        recipients: ['manager@example.com', 'team@example.com'],
        frequency: 'Weekly (Monday)',
        nextDelivery: new Date(2023, 6, 17),
        status: 'active'
      },
      {
        id: 2,
        name: 'Monthly Executive Summary',
        recipients: ['ceo@example.com', 'cto@example.com', 'coo@example.com'],
        frequency: 'Monthly (1st)',
        nextDelivery: new Date(2023, 7, 1),
        status: 'active'
      },
      {
        id: 3,
        name: 'Daily Ticket Volume Alert',
        recipients: ['support-manager@example.com'],
        frequency: 'Daily (8:00 AM)',
        nextDelivery: new Date(2023, 6, 11),
        status: 'paused'
      }
    ]);

    // Schedule Modal State
    const showScheduleModal = ref(false);
    const newRecipient = ref('');
    
    const scheduleForm = reactive({
      reportId: '',
      name: '',
      recipients: [],
      frequency: 'weekly',
      dayOfWeek: '1',
      dayOfMonth: '1',
      timeOfDay: '08:00',
      format: 'pdf',
      includeAttachment: true,
      message: ''
    });

    // Report Generation Modal State
    const showReportModal = ref(false);
    const generatedReport = reactive({
      name: '',
      type: '',
      startDate: '',
      endDate: '',
      generated: null,
      format: 'pdf'
    });

    // Computed Properties
    const isReportFormValid = computed(() => {
      return reportBuilder.name && 
             reportBuilder.type && 
             reportBuilder.startDate && 
             reportBuilder.endDate && 
             reportBuilder.selectedMetrics.length > 0;
    });

    const isScheduleFormValid = computed(() => {
      return scheduleForm.reportId && 
             scheduleForm.name && 
             scheduleForm.recipients.length > 0 && 
             scheduleForm.timeOfDay;
    });

    // Methods
    const updateDateRange = () => {
      // Reset the preset when manually changing dates
      currentDatePreset.value = '';
      // Additional logic to validate and process date range
    };

    const applyDatePreset = (preset) => {
      currentDatePreset.value = preset;
      const today = new Date();
      let start = new Date();
      
      switch(preset) {
        case 'today':
          start = new Date(today);
          break;
        case 'yesterday':
          start = new Date(today);
          start.setDate(start.getDate() - 1);
          today.setDate(today.getDate() - 1);
          break;
        case 'week':
          start = new Date(today);
          start.setDate(start.getDate() - start.getDay());
          break;
        case 'month':
          start = new Date(today.getFullYear(), today.getMonth(), 1);
          break;
        case '7d':
          start = new Date(today);
          start.setDate(start.getDate() - 7);
          break;
        case '30d':
          start = new Date(today);
          start.setDate(start.getDate() - 30);
          break;
        case '90d':
          start = new Date(today);
          start.setDate(start.getDate() - 90);
          break;
      }
      
      dateRange.startDate = start.toISOString().substr(0, 10);
      dateRange.endDate = today.toISOString().substr(0, 10);
    };

    const getTrendIcon = (trend) => {
      return trend === 'up' ? 'fas fa-arrow-up' : 'fas fa-arrow-down';
    };

    const refreshChart = (chartId) => {
      console.log(`Refreshing chart: ${chartId}`);
      // Logic to refresh specific chart data
    };

    const refreshAllData = () => {
      console.log('Refreshing all dashboard data');
      // Logic to refresh all charts and KPIs
    };

    const changeChartView = (chartId, view) => {
      chartViews[chartId] = view;
      refreshChart(chartId);
    };

    const getAgentMetricLabel = (metric) => {
      switch(metric) {
        case 'tickets': return 'Tickets';
        case 'response': return 'Response';
        case 'satisfaction': return 'Satisfaction';
        default: return '';
      }
    };

    const getEfficiencyColor = (efficiency) => {
      if (efficiency >= 90) return '#34A853';
      if (efficiency >= 75) return '#FBBC05';
      return '#EA4335';
    };

    const getRatingColor = (rating) => {
      switch(rating) {
        case 5: return '#34A853';
        case 4: return '#4CAF50';
        case 3: return '#FBBC05';
        case 2: return '#FF9800';
        case 1: return '#EA4335';
        default: return '#CCCCCC';
      }
    };

    const getTreemapHeight = (percentage) => {
      // Calculate height based on percentage to create a balanced treemap
      if (percentage > 30) return '200px';
      if (percentage > 20) return '150px';
      if (percentage > 10) return '100px';
      return '80px';
    };

    const getRandomHeight = () => {
      // Helper for mock chart data
      return Math.floor(Math.random() * 70 + 10) + '%';
    };

    const getDayLabel = (index) => {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      return days[index];
    };

    const getTrendDate = (index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      return `${date.getMonth() + 1}/${date.getDate()}`;
    };

    const toggleReportBuilder = () => {
      isReportBuilderExpanded.value = !isReportBuilderExpanded.value;
    };

    const resetReportBuilder = () => {
      reportBuilder.name = '';
      reportBuilder.type = '';
      reportBuilder.startDate = dateRange.startDate;
      reportBuilder.endDate = dateRange.endDate;
      reportBuilder.format = 'pdf';
      reportBuilder.selectedMetrics = [];
      reportBuilder.grouping = 'daily';
    };

    const generateReport = () => {
      console.log('Generating report:', reportBuilder);
      
      // Mock report generation
      generatedReport.name = reportBuilder.name;
      generatedReport.type = reportBuilder.type;
      generatedReport.startDate = reportBuilder.startDate;
      generatedReport.endDate = reportBuilder.endDate;
      generatedReport.generated = new Date();
      generatedReport.format = reportBuilder.format;
      
      showReportModal.value = true;
    };

    const runSavedReport = (reportId) => {
      console.log(`Running saved report: ${reportId}`);
      const report = savedReports.value.find(r => r.id === reportId);
      
      if (report) {
        generatedReport.name = report.name;
        generatedReport.type = report.type;
        generatedReport.startDate = dateRange.startDate;
        generatedReport.endDate = dateRange.endDate;
        generatedReport.generated = new Date();
        generatedReport.format = 'pdf';
        
        showReportModal.value = true;
      }
    };

    const editSavedReport = (reportId) => {
      console.log(`Editing saved report: ${reportId}`);
      // Logic to populate report builder with saved report data
    };

    const deleteSavedReport = (reportId) => {
      console.log(`Deleting saved report: ${reportId}`);
      savedReports.value = savedReports.value.filter(r => r.id !== reportId);
    };

    const showScheduleReportModal = () => {
      showScheduleModal.value = true;
    };

    const closeScheduleModal = () => {
      showScheduleModal.value = false;
      // Reset form
      scheduleForm.reportId = '';
      scheduleForm.name = '';
      scheduleForm.recipients = [];
      scheduleForm.frequency = 'weekly';
      scheduleForm.dayOfWeek = '1';
      scheduleForm.dayOfMonth = '1';
      scheduleForm.timeOfDay = '08:00';
      scheduleForm.format = 'pdf';
      scheduleForm.includeAttachment = true;
      scheduleForm.message = '';
      newRecipient.value = '';
    };

    const addRecipient = () => {
      if (newRecipient.value && isValidEmail(newRecipient.value)) {
        scheduleForm.recipients.push(newRecipient.value);
        newRecipient.value = '';
      }
    };

    const removeRecipient = (index) => {
      scheduleForm.recipients.splice(index, 1);
    };

    const isValidEmail = (email) => {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email);
    };

    const saveSchedule = () => {
      console.log('Saving schedule:', scheduleForm);
      
      // Mock saving schedule
      const newSchedule = {
        id: scheduledReports.value.length + 1,
        name: scheduleForm.name,
        recipients: [...scheduleForm.recipients],
        frequency: getFrequencyLabel(scheduleForm),
        nextDelivery: getNextDeliveryDate(scheduleForm),
        status: 'active'
      };
      
      scheduledReports.value.push(newSchedule);
      closeScheduleModal();
    };

    const getFrequencyLabel = (form) => {
      switch(form.frequency) {
        case 'daily':
          return `Daily (${form.timeOfDay})`;
        case 'weekly':
          const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
          return `Weekly (${days[form.dayOfWeek]})`;
        case 'monthly':
          return `Monthly (${form.dayOfMonth}${getOrdinalSuffix(form.dayOfMonth)})`;
        default:
          return 'Custom';
      }
    };

    const getOrdinalSuffix = (day) => {
      if (day > 3 && day < 21) return 'th';
      switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };

    const getNextDeliveryDate = (form) => {
      const now = new Date();
      let next = new Date();
      
      switch(form.frequency) {
        case 'daily':
          next.setDate(next.getDate() + 1);
          break;
        case 'weekly':
          const dayOfWeek = parseInt(form.dayOfWeek);
          const diff = dayOfWeek - now.getDay();
          if (diff <= 0) next.setDate(next.getDate() + 7 + diff);
          else next.setDate(next.getDate() + diff);
          break;
        case 'monthly':
          const dayOfMonth = parseInt(form.dayOfMonth);
          next = new Date(now.getFullYear(), now.getMonth() + 1, dayOfMonth);
          break;
      }
      
      return next;
    };

    const editScheduledReport = (reportId) => {
      console.log(`Editing scheduled report: ${reportId}`);
      // Logic to populate schedule form with scheduled report data
      showScheduleModal.value = true;
    };

    const sendReportNow = (reportId) => {
      console.log(`Sending report now: ${reportId}`);
      // Logic to send report immediately
    };

    const toggleReportStatus = (reportId) => {
      const report = scheduledReports.value.find(r => r.id === reportId);
      if (report) {
        report.status = report.status === 'active' ? 'paused' : 'active';
      }
    };

    const deleteScheduledReport = (reportId) => {
      console.log(`Deleting scheduled report: ${reportId}`);
      scheduledReports.value = scheduledReports.value.filter(r => r.id !== reportId);
    };

    const closeReportModal = () => {
      showReportModal.value = false;
    };

    const downloadReport = () => {
      console.log('Downloading report:', generatedReport);
      // Logic to download report
    };

    const emailReport = () => {
      console.log('Emailing report:', generatedReport);
      // Logic to email report
    };

    const exportData = () => {
      console.log('Exporting dashboard data');
      // Logic to export all dashboard data
    };

    const formatDate = (date) => {
      if (!date) return '';
      const d = new Date(date);
      return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
    };

    const formatDateTime = (date) => {
      if (!date) return '';
      const d = new Date(date);
      return `${formatDate(d)} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    };

    const formatDateRange = (start, end) => {
      return `${formatDate(start)} - ${formatDate(end)}`;
    };

    onMounted(() => {
      // Initialize with default 30-day view
      applyDatePreset('30d');
    });

    return {
      // State
      dateRange,
      currentDatePreset,
      datePresets,
      kpiData,
      chartViews,
      responseTimeData,
      satisfactionData,
      agentPerformanceData,
      ticketCategoryData,
      isReportBuilderExpanded,
      reportBuilder,
      availableMetrics,
      savedReports,
      scheduledReports,
      showScheduleModal,
      scheduleForm,
      newRecipient,
      showReportModal,
      generatedReport,
      
      // Computed
      isReportFormValid,
      isScheduleFormValid,
      
      // Methods
      updateDateRange,
      applyDatePreset,
      getTrendIcon,
      refreshChart,
      refreshAllData,
      changeChartView,
      getAgentMetricLabel,
      getEfficiencyColor,
      getRatingColor,
      getTreemapHeight,
      getRandomHeight,
      getDayLabel,
      getTrendDate,
      toggleReportBuilder,
      resetReportBuilder,
      generateReport,
      runSavedReport,
      editSavedReport,
      deleteSavedReport,
      showScheduleReportModal,
      closeScheduleModal,
      addRecipient,
      removeRecipient,
      saveSchedule,
      editScheduledReport,
      sendReportNow,
      toggleReportStatus,
      deleteScheduledReport,
      closeReportModal,
      downloadReport,
      emailReport,
      exportData,
      formatDate,
      formatDateTime,
      formatDateRange
    };
  }
};
</script>

<style scoped>
.analytics-reporting {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  gap: 16px;
}

.date-inputs.inline {
  flex-direction: row;
  align-items: center;
}

.date-separator {
  margin: 0 8px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.form-group label {
  font-weight: 500;
  color: #555;
  font-size: 14px;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.date-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.btn-preset {
  background-color: #f0f0f0;
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.btn-preset:hover {
  background-color: #e0e0e0;
}

.btn-preset.active {
  background-color: #e6f0ff;
  color: #0066cc;
  font-weight: 500;
}

/* KPI Summary Cards */
.kpi-summary {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.kpi-card {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.kpi-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #e6f0ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #0066cc;
}

.kpi-icon.up {
  background-color: #e6f7e6;
  color: #34A853;
}

.kpi-icon.down {
  background-color: #fef2f2;
  color: #EA4335;
}

.kpi-content {
  flex: 1;
}

.kpi-content h3 {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
  font-weight: 500;
}

.kpi-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.kpi-trend {
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.kpi-trend.up {
  color: #34A853;
}

.kpi-trend.down {
  color: #EA4335;
}

.kpi-trend .period {
  color: #999;
  margin-left: 4px;
}

/* Dashboard Grid */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.dashboard-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.ticket-volume,
.response-time,
.agent-performance,
.ticket-categories {
  grid-column: span 2;
}

.satisfaction,
.channel-distribution {
  grid-column: span 1;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header h2 {
  font-size: 18px;
  margin: 0;
  color: #333;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-icon {
  background: none;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-icon:hover {
  background-color: #f0f0f0;
  color: #333;
}

.view-selector {
  display: flex;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.btn-view {
  background: none;
  border: none;
  padding: 6px 10px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.btn-view:not(:last-child) {
  border-right: 1px solid #ddd;
}

.btn-view:hover {
  background-color: #f5f5f5;
}

.btn-view.active {
  background-color: #e6f0ff;
  color: #0066cc;
  font-weight: 500;
}

.chart-container {
  padding: 20px;
  min-height: 300px;
}

/* Mock Charts */
.chart-placeholder {
  width: 100%;
  height: 100%;
  min-height: 260px;
}

.chart-legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 16px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #666;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.color-dot.new {
  background-color: #4285F4;
}

.color-dot.resolved {
  background-color: #34A853;
}

.color-dot.backlog {
  background-color: #FBBC05;
}

.mock-chart {
  width: 100%;
  height: 240px;
  position: relative;
}

.ticket-volume-chart {
  display: flex;
  align-items: flex-end;
}

.chart-y-axis {
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
  padding-right: 10px;
  height: 100%;
  color: #999;
  font-size: 12px;
}

.chart-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex: 1;
  height: 100%;
}

.chart-bar-group {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 2px;
  width: 100%;
  position: relative;
}

.chart-bar {
  width: 20px;
  background-color: #ccc;
  border-radius: 2px 2px 0 0;
}

.chart-bar.new {
  background-color: #4285F4;
}

.chart-bar.resolved {
  background-color: #34A853;
}

.chart-bar.backlog {
  background-color: #FBBC05;
}

.chart-x-label {
  position: absolute;
  bottom: -24px;
  font-size: 12px;
  color: #999;
}

/* Response Time Chart */
.response-time-chart {
  padding: 10px 0;
}

.horizontal-bars {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
}

.horizontal-bar-group {
  display: flex;
  align-items: center;
  gap: 16px;
}

.bar-label {
  width: 120px;
  font-size: 14px;
  color: #666;
  text-align: right;
}

.bar-container {
  flex: 1;
  height: 24px;
  background-color: #f0f0f0;
  border-radius: 4px;
  position: relative;
}

.horizontal-bar {
  height: 100%;
  border-radius: 4px;
  background-color: #4285F4;
}

.bar-value {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 12px;
  font-weight: 500;
  color: #333;
}

/* Satisfaction Chart */
.satisfaction-summary {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
}

.satisfaction-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.score-circle {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background-color: #e6f7e6;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #34A853;
}

.score-value {
  font-size: 32px;
  font-weight: 600;
  line-height: 1;
}

.score-max {
  font-size: 16px;
  opacity: 0.8;
}

.score-label {
  font-size: 14px;
  color: #666;
}

.satisfaction-distribution {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
}

.rating-bar-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rating-label {
  width: 40px;
  font-size: 14px;
  color: #666;
}

.rating-bar-wrapper {
  flex: 1;
  height: 16px;
  background-color: #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
}

.rating-bar {
  height: 100%;
  background-color: #34A853;
}

.rating-percentage {
  width: 40px;
  font-size: 14px;
  color: #666;
  text-align: right;
}

.satisfaction-trend {
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
}

.satisfaction-trend h3 {
  font-size: 16px;
  margin: 0 0 16px 0;
  color: #333;
}

.trend-chart {
  height: 100px;
  position: relative;
}

.trend-line {
  width: 100%;
  height: 100%;
}

.trend-points {
  position: absolute;
  bottom: -24px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
}

.trend-point {
  position: relative;
  width: 1px;
}

.point-date {
  position: absolute;
  top: 4px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  color: #999;
  white-space: nowrap;
}

/* Donut Chart */
.donut-chart-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  height: 100%;
}

.donut-chart {
  width: 180px;
  height: 180px;
  position: relative;
  border-radius: 50%;
}

.donut-segment {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  clip-path: polygon(50% 50%, 50% 0%, calc(50% + 50% * cos(calc(var(--start) * 360deg))) calc(50% - 50% * sin(calc(var(--start) * 360deg))), calc(50% + 50% * cos(calc(var(--end) * 360deg))) calc(50% - 50% * sin(calc(var(--end) * 360deg))));
  background-color: var(--color);
}

.donut-hole {
  position: absolute;
  width: 60%;
  height: 60%;
  top: 20%;
  left: 20%;
  background-color: white;
  border-radius: 50%;
}

.donut-legend {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Treemap Chart */
.treemap-chart {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  height: 100%;
  min-height: 300px;
}

.treemap-item {
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  border: 2px solid white;
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.treemap-content {
  color: white;
}

.treemap-label {
  font-weight: 500;
  font-size: 16px;
  margin-bottom: 4px;
}

.treemap-value {
  font-size: 14px;
  opacity: 0.9;
}

/* Agent Performance Table */
.agent-table {
  width: 100%;
  overflow-x: auto;
}

.agent-table table {
  width: 100%;
  border-collapse: collapse;
}

.agent-table th {
  text-align: left;
  padding: 12px 16px;
  font-weight: 500;
  color: #555;
  border-bottom: 1px solid #e0e0e0;
  white-space: nowrap;
}

.agent-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  color: #333;
}

.agent-name {
  display: flex;
  align-items: center;
  gap: 12px;
}

.agent-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 500;
  font-size: 14px;
}

.star-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #FBBC05;
}

.star-rating span {
  margin-left: 4px;
  color: #333;
}

.efficiency-bar {
  width: 100%;
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.efficiency-fill {
  height: 100%;
  background-color: #34A853;
}

/* Report Builder */
.report-builder,
.scheduled-reports {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 32px;
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.section-header h2 {
  font-size: 18px;
  margin: 0;
  color: #333;
}

.report-builder-content {
  padding: 20px;
  display: flex;
  gap: 32px;
}

.report-form {
  flex: 2;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-row .form-group {
  flex: 1;
}

.format-options,
.grouping-options {
  display: flex;
  gap: 16px;
}

.radio-label,
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.metrics-selection {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

.saved-reports {
  flex: 1;
  border-left: 1px solid #f0f0f0;
  padding-left: 32px;
}

.saved-reports h3 {
  font-size: 16px;
  margin: 0 0 16px 0;
  color: #333;
}

.reports-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.report-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 6px;
  transition: background-color 0.2s;
}

.report-item:hover {
  background-color: #f0f0f0;
}

.report-info {
  flex: 1;
}

.report-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.report-meta {
  font-size: 13px;
  color: #888;
  display: flex;
  gap: 12px;
}

.report-actions {
  display: flex;
  gap: 8px;
}

.no-reports {
  text-align: center;
  padding: 32px 0;
  color: #888;
}

.no-reports i {
  font-size: 32px;
  margin-bottom: 12px;
  opacity: 0.5;
}

/* Scheduled Reports */
.scheduled-reports-table {
  padding: 20px;
  overflow-x: auto;
}

.scheduled-reports-table table {
  width: 100%;
  border-collapse: collapse;
}

.scheduled-reports-table th {
  text-align: left;
  padding: 12px 16px;
  font-weight: 500;
  color: #555;
  border-bottom: 1px solid #e0e0e0;
  white-space: nowrap;
}

.scheduled-reports-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  color: #333;
}

.recipients-list {
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.active {
  background-color: #e6f7e6;
  color: #34A853;
}

.status-badge.paused {
  background-color: #fff8e6;
  color: #FBBC05;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.no-data {
  text-align: center;
  padding: 32px 0;
}

.no-data-message {
  color: #888;
}

.no-data-message i {
  font-size: 32px;
  margin-bottom: 12px;
  opacity: 0.5;
}

/* Modals */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.schedule-modal {
  max-width: 700px;
}

.report-modal {
  max-width: 800px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-title {
  font-size: 20px;
  margin: 0;
  color: #333;
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e0e0e0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.schedule-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.recipients-input {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.selected-recipients {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-height: 42px;
}

.recipient-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: #e6f0ff;
  color: #0066cc;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 14px;
}

.remove-recipient {
  background: none;
  border: none;
  color: #0066cc;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.add-recipient {
  display: flex;
  gap: 8px;
}

.add-recipient input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.btn-add {
  background-color: #f0f0f0;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-add:hover {
  background-color: #e0e0e0;
}

.report-success {
  text-align: center;
}

.success-icon {
  font-size: 48px;
  color: #34A853;
  margin-bottom: 16px;
}

.report-success h3 {
  font-size: 20px;
  margin: 0 0 8px 0;
  color: #333;
}

.report-success p {
  color: #666;
  margin: 0 0 24px 0;
}

.report-preview {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  margin-top: 24px;
}

.preview-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background-color: #f9f9f9;
  border-bottom: 1px solid #ddd;
}

.report-logo {
  height: 40px;
}

.report-info {
  flex: 1;
}

.report-info h2 {
  font-size: 18px;
  margin: 0 0 4px 0;
  color: #333;
}

.report-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #888;
}

.preview-content {
  padding: 24px;
  min-height: 200px;
}

.preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #888;
  padding: 32px 0;
}

.preview-placeholder i {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.preview-note {
  font-size: 13px;
  opacity: 0.7;
  margin-top: 8px;
}

/* Buttons */
.btn {
  padding: 10px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s, border-color 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.btn-primary {
  background-color: #0066cc;
  color: white;
  border: none;
}

.btn-primary:hover {
  background-color: #0055aa;
}

.btn-primary:disabled {
  background-color: #b3d1ff;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
  border: none;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-outline {
  background-color: transparent;
  color: #0066cc;
  border: 1px solid #0066cc;
}

.btn-outline:hover {
  background-color: #e6f0ff;
}

/* Responsive Adjustments */
@media (max-width: 1024px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  
  .ticket-volume,
  .response-time,
  .agent-performance,
  .ticket-categories,
  .satisfaction,
  .channel-distribution {
    grid-column: span 1;
  }
  
  .report-builder-content {
    flex-direction: column;
  }
  
  .saved-reports {
    border-left: none;
    border-top: 1px solid #f0f0f0;
    padding-left: 0;
    padding-top: 20px;
    margin-top: 20px;
  }
}

@media (max-width: 768px) {
  .page-header,
  .date-inputs,
  .form-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions,
  .date-presets {
    width: 100%;
  }
  
  .kpi-summary {
    grid-template-columns: 1fr;
  }
  
  .satisfaction-summary {
    flex-direction: column;
    align-items: center;
  }
  
  .donut-chart-container {
    flex-direction: column;
  }
}
</style>
justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e0e0e0;
}

.header-content h1 {
  font-size: 28px;
  margin: 0 0 8px 0;
  color: #333;
}

.subtitle {
  color: #666;
  font-size: 16px;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Date Range Selector */
.date-range-selector {
  background-color: #f9f9f9;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.date-inputs {
  display: flex;


