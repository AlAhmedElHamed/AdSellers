<template>
  <div class="system-performance-analyzer">
    <div class="analyzer-header">
      <h3><i class="fas fa-tachometer-alt"></i> System Performance Analyzer</h3>
      <div class="header-actions">
        <button class="btn-primary" @click="runAnalysis" :disabled="isAnalyzing">
          <i class="fas fa-play"></i> Run Analysis
        </button>
        <button class="btn-outline" @click="exportResults" :disabled="!hasResults">
          <i class="fas fa-download"></i> Export Results
        </button>
        <button class="btn-outline" @click="scheduleAnalysis" :disabled="isAnalyzing">
          <i class="fas fa-clock"></i> Schedule
        </button>
      </div>
    </div>

    <!-- Analysis Options -->
    <div class="analysis-options">
      <div class="option-group">
        <h4>Analysis Scope</h4>
        <div class="option-toggles">
          <div 
            v-for="(option, index) in analysisOptions.scope" 
            :key="'scope-' + index"
            class="option-toggle"
            :class="{ active: option.selected }"
            @click="toggleOption('scope', index)"
          >
            <i :class="option.icon"></i>
            <span>{{ option.label }}</span>
          </div>
        </div>
      </div>

      <div class="option-group">
        <h4>Analysis Depth</h4>
        <div class="depth-slider">
          <div class="depth-labels">
            <span>Basic</span>
            <span>Standard</span>
            <span>Advanced</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="3" 
            v-model="analysisOptions.depth" 
            class="slider"
          />
        </div>
      </div>

      <div class="option-group">
        <h4>Time Period</h4>
        <div class="time-period-selector">
          <button 
            v-for="period in timePeriods" 
            :key="period.value"
            class="period-btn" 
            :class="{ active: selectedPeriod === period.value }"
            @click="selectedPeriod = period.value"
          >
            {{ period.label }}
          </button>
          <button 
            class="period-btn custom" 
            :class="{ active: selectedPeriod === 'custom' }"
            @click="showCustomPeriodModal = true"
          >
            <i class="fas fa-calendar-alt"></i> Custom
          </button>
        </div>
      </div>
    </div>

    <!-- System Overview -->
    <div class="system-overview" v-if="hasResults">
      <h4>System Overview</h4>
      <div class="overview-cards">
        <div class="overview-card" :class="getHealthClass(systemOverview.overall)">
          <div class="card-icon">
            <i class="fas fa-server"></i>
          </div>
          <div class="card-content">
            <div class="card-title">Overall Health</div>
            <div class="card-value">{{ systemOverview.overall }}%</div>
            <div class="card-status">{{ getHealthStatus(systemOverview.overall) }}</div>
          </div>
        </div>

        <div class="overview-card" :class="getHealthClass(systemOverview.cpu)">
          <div class="card-icon">
            <i class="fas fa-microchip"></i>
          </div>
          <div class="card-content">
            <div class="card-title">CPU</div>
            <div class="card-value">{{ systemOverview.cpu }}%</div>
            <div class="card-status">{{ getHealthStatus(systemOverview.cpu) }}</div>
          </div>
        </div>

        <div class="overview-card" :class="getHealthClass(systemOverview.memory)">
          <div class="card-icon">
            <i class="fas fa-memory"></i>
          </div>
          <div class="card-content">
            <div class="card-title">Memory</div>
            <div class="card-value">{{ systemOverview.memory }}%</div>
            <div class="card-status">{{ getHealthStatus(systemOverview.memory) }}</div>
          </div>
        </div>

        <div class="overview-card" :class="getHealthClass(systemOverview.disk)">
          <div class="card-icon">
            <i class="fas fa-hdd"></i>
          </div>
          <div class="card-content">
            <div class="card-title">Disk</div>
            <div class="card-value">{{ systemOverview.disk }}%</div>
            <div class="card-status">{{ getHealthStatus(systemOverview.disk) }}</div>
          </div>
        </div>

        <div class="overview-card" :class="getHealthClass(systemOverview.network)">
          <div class="card-icon">
            <i class="fas fa-network-wired"></i>
          </div>
          <div class="card-content">
            <div class="card-title">Network</div>
            <div class="card-value">{{ systemOverview.network }}%</div>
            <div class="card-status">{{ getHealthStatus(systemOverview.network) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Metrics -->
    <div class="performance-metrics" v-if="hasResults">
      <div class="metrics-header">
        <h4>Performance Metrics</h4>
        <div class="view-selector">
          <button 
            v-for="view in viewOptions" 
            :key="view.value"
            class="view-btn" 
            :class="{ active: selectedView === view.value }"
            @click="selectedView = view.value"
          >
            <i :class="view.icon"></i>
            {{ view.label }}
          </button>
        </div>
      </div>

      <!-- Metrics Grid -->
      <div class="metrics-grid">
        <!-- CPU Metrics -->
        <div class="metric-panel" v-if="selectedView === 'all' || selectedView === 'cpu'">
          <div class="panel-header">
            <h5><i class="fas fa-microchip"></i> CPU Performance</h5>
            <div class="panel-actions">
              <button class="btn-icon" @click="expandPanel('cpu')" title="Expand">
                <i class="fas fa-expand-alt"></i>
              </button>
            </div>
          </div>
          <div class="panel-content">
            <div class="chart-container">
              <!-- In a real app, this would be a chart component -->
              <div class="chart-placeholder">
                <div class="chart-mock line-chart">
                  <div class="chart-line"></div>
                  <div class="chart-line secondary"></div>
                </div>
              </div>
            </div>
            <div class="metrics-table">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(metric, index) in cpuMetrics" :key="index">
                    <td>{{ metric.name }}</td>
                    <td>{{ metric.value }}</td>
                    <td>
                      <span class="status-badge" :class="metric.status.toLowerCase()">
                        {{ metric.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Memory Metrics -->
        <div class="metric-panel" v-if="selectedView === 'all' || selectedView === 'memory'">
          <div class="panel-header">
            <h5><i class="fas fa-memory"></i> Memory Usage</h5>
            <div class="panel-actions">
              <button class="btn-icon" @click="expandPanel('memory')" title="Expand">
                <i class="fas fa-expand-alt"></i>
              </button>
            </div>
          </div>
          <div class="panel-content">
            <div class="chart-container">
              <!-- In a real app, this would be a chart component -->
              <div class="chart-placeholder">
                <div class="chart-mock area-chart">
                  <div class="chart-area"></div>
                </div>
              </div>
            </div>
            <div class="metrics-table">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(metric, index) in memoryMetrics" :key="index">
                    <td>{{ metric.name }}</td>
                    <td>{{ metric.value }}</td>
                    <td>
                      <span class="status-badge" :class="metric.status.toLowerCase()">
                        {{ metric.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Disk Metrics -->
        <div class="metric-panel" v-if="selectedView === 'all' || selectedView === 'disk'">
          <div class="panel-header">
            <h5><i class="fas fa-hdd"></i> Disk Performance</h5>
            <div class="panel-actions">
              <button class="btn-icon" @click="expandPanel('disk')" title="Expand">
                <i class="fas fa-expand-alt"></i>
              </button>
            </div>
          </div>
          <div class="panel-content">
            <div class="chart-container">
              <!-- In a real app, this would be a chart component -->
              <div class="chart-placeholder">
                <div class="chart-mock bar-chart">
                  <div class="chart-bars">
                    <div v-for="(value, index) in [65, 48, 72, 53, 80, 65, 90]" :key="index" 
                         class="chart-bar" :style="{ height: value + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>
            <div class="metrics-table">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(metric, index) in diskMetrics" :key="index">
                    <td>{{ metric.name }}</td>
                    <td>{{ metric.value }}</td>
                    <td>
                      <span class="status-badge" :class="metric.status.toLowerCase()">
                        {{ metric.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Network Metrics -->
        <div class="metric-panel" v-if="selectedView === 'all' || selectedView === 'network'">
          <div class="panel-header">
            <h5><i class="fas fa-network-wired"></i> Network Performance</h5>
            <div class="panel-actions">
              <button class="btn-icon" @click="expandPanel('network')" title="Expand">
                <i class="fas fa-expand-alt"></i>
              </button>
            </div>
          </div>
          <div class="panel-content">
            <div class="chart-container">
              <!-- In a real app, this would be a chart component -->
              <div class="chart-placeholder">
                <div class="chart-mock line-chart">
                  <div class="chart-line"></div>
                  <div class="chart-line secondary"></div>
                </div>
              </div>
            </div>
            <div class="metrics-table">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(metric, index) in networkMetrics" :key="index">
                    <td>{{ metric.name }}</td>
                    <td>{{ metric.value }}</td>
                    <td>
                      <span class="status-badge" :class="metric.status.toLowerCase()">
                        {{ metric.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Database Metrics -->
        <div class="metric-panel" v-if="selectedView === 'all' || selectedView === 'database'">
          <div class="panel-header">
            <h5><i class="fas fa-database"></i> Database Performance</h5>
            <div class="panel-actions">
              <button class="btn-icon" @click="expandPanel('database')" title="Expand">
                <i class="fas fa-expand-alt"></i>
              </button>
            </div>
          </div>
          <div class="panel-content">
            <div class="chart-container">
              <!-- In a real app, this would be a chart component -->
              <div class="chart-placeholder">
                <div class="chart-mock mixed-chart">
                  <div class="chart-line"></div>
                  <div class="chart-bars">
                    <div v-for="(value, index) in [35, 28, 42, 33, 50, 45, 60]" :key="index" 
                         class="chart-bar" :style="{ height: value + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>
            <div class="metrics-table">
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Value</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(metric, index) in databaseMetrics" :key="index">
                    <td>{{ metric.name }}</td>
                    <td>{{ metric.value }}</td>
                    <td>
                      <span class="status-badge" :class="metric.status.toLowerCase()">
                        {{ metric.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottlenecks & Recommendations -->
    <div class="bottlenecks-recommendations" v-if="hasResults">
      <h4>Bottlenecks & Recommendations</h4>
      <div class="recommendations-list">
        <div v-for="(recommendation, index) in recommendations" :key="index" class="recommendation-item" :class="recommendation.severity.toLowerCase()">
          <div class="recommendation-icon">
            <i :class="getRecommendationIcon(recommendation.severity)"></i>
          </div>
          <div class="recommendation-content">
            <div class="recommendation-header">
              <div class="recommendation-title">{{ recommendation.title }}</div>
              <div class="recommendation-severity">{{ recommendation.severity }}</div>
            </div>
            <div class="recommendation-description">{{ recommendation.description }}</div>
            <div class="recommendation-actions">
              <button class="btn-outline" @click="applyRecommendation(recommendation)">
                <i class="fas fa-wrench"></i> Apply Fix
              </button>
              <button class="btn-text" @click="dismissRecommendation(index)">
                <i class="fas fa-times"></i> Dismiss
              </button>
            </div>
          </div>
        </div>

        <div class="no-recommendations" v-if="recommendations.length === 0">
          <i class="fas fa-check-circle"></i>
          <p>No performance issues detected</p>
          <p class="hint">Your system is running optimally</p>
        </div>
      </div>
    </div>

    <!-- Analysis History -->
    <div class="analysis-history" v-if="analysisHistory.length > 0">
      <h4>Analysis History</h4>
      <table class="history-table">
        <thead>
          <tr>
            <th>Date & Time</th>
            <th>Scope</th>
            <th>Depth</th>
            <th>Overall Health</th>
            <th>Issues Found</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(history, index) in analysisHistory" :key="index">
            <td>{{ formatDateTime(history.timestamp) }}</td>
            <td>{{ history.scope }}</td>
            <td>{{ getDepthLabel(history.depth) }}</td>
            <td>
              <span class="health-indicator" :class="getHealthClass(history.overallHealth)">
                {{ history.overallHealth }}%
              </span>
            </td>
            <td>{{ history.issuesCount }}</td>
            <td>
              <button class="btn-icon" @click="viewHistoryDetails(history)" title="View Details">
                <i class="fas fa-eye"></i>
              </button>
              <button class="btn-icon" @click="compareWithCurrent(history)" title="Compare with Current">
                <i class="fas fa-exchange-alt"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Loading State -->
    <div class="loading-state" v-if="isAnalyzing">
      <div class="spinner"></div>
      <p>Running system performance analysis...</p>
      <div class="progress-bar">
        <div class="progress" :style="{ width: analysisProgress + '%' }"></div>
      </div>
      <p class="progress-status">{{ analysisStatus }}</p>
    </div>

    <!-- No Results State -->
    <div class="no-results" v-if="!hasResults && !isAnalyzing">
      <i class="fas fa-tachometer-alt"></i>
      <p>Run a system performance analysis to view results</p>
      <p class="hint">Configure your analysis options above and click "Run Analysis"</p>
    </div>

    <!-- Schedule Analysis Modal -->
    <div class="modal" v-if="showScheduleModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Schedule Performance Analysis</h3>
          <button class="btn-close" @click="showScheduleModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="scheduleFrequency">Frequency</label>
            <select id="scheduleFrequency" v-model="scheduleForm.frequency">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          <div class="form-group" v-if="scheduleForm.frequency === 'weekly'">
            <label>Day of Week</label>
            <div class="day-selector">
              <button 
                v-for="(day, index) in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" 
                :key="index"
                class="day-btn" 
                :class="{ active: scheduleForm.dayOfWeek === index }"
                @click="scheduleForm.dayOfWeek = index"
              >
                {{ day }}
              </button>
            </div>
          </div>

          <div class="form-group" v-if="scheduleForm.frequency === 'monthly'">
            <label for="scheduleDay">Day of Month</label>
            <select id="scheduleDay" v-model="scheduleForm.dayOfMonth">
              <option v-for="day in 31" :key="day" :value="day">{{ day }}</option>
              <option value="last">Last Day</option>
            </select>
          </div>

          <div class="form-group">
            <label for="scheduleTime">Time</label>
            <input type="time" id="scheduleTime" v-model="scheduleForm.time">
          </div>

          <div class="form-group">
            <label for="scheduleScope">Analysis Scope</label>
            <select id="scheduleScope" v-model="scheduleForm.scope">
              <option value="full">Full System</option>
              <option value="cpu">CPU Only</option>
              <option value="memory">Memory Only</option>
              <option value="disk">Disk Only</option>
              <option value="network">Network Only</option>
              <option value="database">Database Only</option>
            </select>
          </div>

          <div class="form-group">
            <label for="scheduleDepth">Analysis Depth</label>
            <select id="scheduleDepth" v-model="scheduleForm.depth">
              <option value="1">Basic</option>
              <option value="2">Standard</option>
              <option value="3">Advanced</option>
            </select>
          </div>

          <div class="form-group">
            <label for="scheduleNotify">Notification</label>
            <select id="scheduleNotify" v-model="scheduleForm.notify">
              <option value="always">Always</option>
              <option value="issues">Only When Issues Found</option>
              <option value="critical">Only For Critical Issues</option>
              <option value="never">Never</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showScheduleModal = false">Cancel</button>
          <button class="btn-primary" @click="saveSchedule">Schedule</button>
        </div>
      </div>
    </div>

    <!-- Custom Period Modal -->
    <div class="modal" v-if="showCustomPeriodModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Custom Time Period</h3>
          <button class="btn-close" @click="showCustomPeriodModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="startDate">Start Date</label>
            <input type="date" id="startDate" v-model="customPeriod.startDate">
          </div>
          <div class="form-group">
            <label for="endDate">End Date</label>
            <input type="date" id="endDate" v-model="customPeriod.endDate">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showCustomPeriodModal = false">Cancel</button>
          <button class="btn-primary" @click="applyCustomPeriod">Apply</button>
        </div>
      </div>
    </div>

    <!-- Expanded Panel Modal -->
    <div class="modal full-screen" v-if="showExpandedPanel">
      <div class="modal-content expanded-panel">
        <div class="modal-header">
          <h3>
            <i :class="getExpandedPanelIcon()"></i>
            {{ getExpandedPanelTitle() }}
          </h3>
          <button class="btn-close" @click="showExpandedPanel = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="expanded-chart">
            <!-- In a real app, this would be a detailed chart component -->
            <div class="chart-placeholder large">
              <div class="chart-mock" :class="getExpandedPanelChartType()">
                <div class="chart-line" v-if="['line-chart', 'mixed-chart'].includes(getExpandedPanelChartType())"></div>
                <div class="chart-line secondary" v-if="['line-chart', 'mixed-chart'].includes(getExpandedPanelChartType())"></div>
                <div class="chart-area" v-if="getExpandedPanelChartType() === 'area-chart'"></div>
                <div class="chart-bars" v-if="['bar-chart', 'mixed-chart'].includes(getExpandedPanelChartType())">
                  <div v-for="(value, index) in [65, 48, 72, 53, 80, 65, 90, 75, 60, 85]" :key="index" 
                       class="chart-bar" :style="{ height: value + '%' }"></div>
                </div>
              </div>
            </div>

            <div class="expanded-metrics">
              <div class="metrics-filters">
                <div class="filter-group">
                  <label>Time Range:</label>
                  <select v-model="expandedPanelTimeRange">
                    <option value="1h">Last Hour</option>
                    <option value="6h">Last 6 Hours</option>
                    <option value="24h">Last 24 Hours</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                  </select>
                </div>
                <div class="filter-group">
                  <label>Granularity:</label>
                  <select v-model="expandedPanelGranularity">
                    <option value="1m">1 Minute</option>
                    <option value="5m">5 Minutes</option>
                    <option value="1h">1 Hour</option>
                    <option value="1d">1 Day</option>
                  </select>
                </div>
                <div class="filter-group">
                  <label>View:</label>
                  <select v-model="expandedPanelView">
                    <option value="chart">Chart</option>
                    <option value="table">Table</option>
                    <option value="both">Both</option>
                  </select>
                </div>
              </div>

              <div class="expanded-table" v-if="expandedPanelView !== 'chart'">
                <table>
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Metric</th>
                      <th>Value</th>
                      <th>Change</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, index) in getExpandedPanelData()" :key="index">
                      <td>{{ formatDateTime(row.timestamp) }}</td>
                      <td>{{ row.metric }}</td>
                      <td>{{ row.value }}</td>
                      <td>
                        <span :class="row.change > 0 ? 'increase' : row.change < 0 ? 'decrease' : ''">
                          {{ row.change > 0 ? '+' : '' }}{{ row.change }}%
                        </span>
                      </td>
                      <td>
                        <span class="status-badge" :class="row.status.toLowerCase()">
                          {{ row.status }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-outline" @click="exportExpandedPanelData">
            <i class="fas fa-download"></i> Export Data
          </button>
          <button class="btn-secondary" @click="showExpandedPanel = false">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';

export default {
  name: 'SystemPerformanceAnalyzer',
  setup() {
    // State
    const isAnalyzing = ref(false);
    const hasResults = ref(false);
    const analysisProgress = ref(0);
    const analysisStatus = ref('');
    const selectedPeriod = ref('24h');
    const selectedView = ref('all');
    const showScheduleModal = ref(false);
    const showCustomPeriodModal = ref(false);
    const showExpandedPanel = ref(false);
    const expandedPanel = ref(null);
    const expandedPanelTimeRange = ref('24h');
    const expandedPanelGranularity = ref('5m');
    const expandedPanelView = ref('both');

    // Analysis options
    const analysisOptions = reactive({
      scope: [
        { label: 'CPU', icon: 'fas fa-microchip', selected: true },
        { label: 'Memory', icon: 'fas fa-memory', selected: true },
        { label: 'Disk', icon: 'fas fa-hdd', selected: true },
        { label: 'Network', icon: 'fas fa-network-wired', selected: true },
        { label: 'Database', icon: 'fas fa-database', selected: true }
      ],
      depth: 2 // 1: Basic, 2: Standard, 3: Advanced
    });

    // Time periods
    const timePeriods = [
      { label: '1 Hour', value: '1h' },
      { label: '6 Hours', value: '6h' },
      { label: '24 Hours', value: '24h' },
      { label: '7 Days', value: '7d' },
      { label: '30 Days', value: '30d' }
    ];

    // View options
    const viewOptions = [
      { label: 'All', icon: 'fas fa-th-large', value: 'all' },
      { label: 'CPU', icon: 'fas fa-microchip', value: 'cpu' },
      { label: 'Memory', icon: 'fas fa-memory', value: 'memory' },
      { label: 'Disk', icon: 'fas fa-hdd', value: 'disk' },
      { label: 'Network', icon: 'fas fa-network-wired', value: 'network' },
      { label: 'Database', icon: 'fas fa-database', value: 'database' }
    ];

    // Custom period
    const customPeriod = reactive({
      startDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0], // 7 days ago
      endDate: new Date().toISOString().split('T')[0] // today
    });

    // Schedule form
    const scheduleForm = reactive({
      frequency: 'daily',
      dayOfWeek: 1, // Monday
      dayOfMonth: 1,
      time: '03:00',
      scope: 'full',
      depth: '2',
      notify: 'issues'
    });

    // Mock data
    const systemOverview = reactive({
      overall: 87,
      cpu: 92,
      memory: 78,
      disk: 95,
      network: 88
    });

    // CPU metrics
    const cpuMetrics = ref([
      { name: 'Utilization', value: '32%', status: 'Good' },
      { name: 'Load Average (1m)', value: '1.25', status: 'Good' },
      { name: 'Load Average (5m)', value: '1.42', status: 'Good' },
      { name: 'Load Average (15m)', value: '1.65', status: 'Good' },
      { name: 'Process Count', value: '128', status: 'Good' },
      { name: 'Thread Count', value: '512', status: 'Good' },
      { name: 'Context Switches', value: '12,450/s', status: 'Good' }
    ]);

    // Memory metrics
    const memoryMetrics = ref([
      { name: 'Total Memory', value: '32 GB', status: 'Good' },
      { name: 'Used Memory', value: '18.5 GB (58%)', status: 'Warning' },
      { name: 'Free Memory', value: '13.5 GB (42%)', status: 'Good' },
      { name: 'Swap Used', value: '2.1 GB (10%)', status: 'Good' },
      { name: 'Page Faults', value: '245/s', status: 'Good' },
      { name: 'Cache Size', value: '8.2 GB', status: 'Good' }
    ]);

    // Disk metrics
    const diskMetrics = ref([
      { name: 'Read Throughput', value: '25 MB/s', status: 'Good' },
      { name: 'Write Throughput', value: '18 MB/s', status: 'Good' },
      { name: 'Disk Utilization', value: '45%', status: 'Good' },
      { name: 'I/O Wait', value: '3.2%', status: 'Good' },
      { name: 'Free Space', value: '235 GB (25%)', status: 'Warning' },
      { name: 'Inode Usage', value: '42%', status: 'Good' }
    ]);

    // Network metrics
    const networkMetrics = ref([
      { name: 'Inbound Traffic', value: '45 Mbps', status: 'Good' },
      { name: 'Outbound Traffic', value: '32 Mbps', status: 'Good' },
      { name: 'Packet Loss', value: '0.05%', status: 'Good' },
      { name: 'Latency', value: '12 ms', status: 'Good' },
      { name: 'Active Connections', value: '1,245', status: 'Good' },
      { name: 'Connection Rate', value: '85/s', status: 'Good' }
    ]);

    // Database metrics
    const databaseMetrics = ref([
      { name: 'Query Response Time', value: '45 ms', status: 'Good' },
      { name: 'Active Connections', value: '125', status: 'Good' },
      { name: 'Connection Utilization', value: '62%', status: 'Warning' },
      { name: 'Cache Hit Ratio', value: '92%', status: 'Good' },
      { name: 'Transaction Rate', value: '350/s', status: 'Good' },
      { name: 'Deadlocks', value: '0', status: 'Good' }
    ]);

    // Recommendations
    const recommendations = ref([
      {
        title: 'High Memory Usage',
        severity: 'Warning',
        description: 'Memory usage is consistently above 75% during peak hours. Consider increasing available memory or optimizing application memory usage.',
        component: 'memory'
      },
      {
        title: 'Low Disk Space',
        severity: 'Warning',
        description: 'System disk is running low on free space (25% remaining). Clean up unnecessary files or expand storage capacity.',
        component: 'disk'
      },
      {
        title: 'Database Connection Pool Saturation',
        severity: 'Warning',
        description: 'Database connection pool utilization regularly exceeds 60%. Consider increasing the connection pool size or optimizing connection usage.',
        component: 'database'
      }
    ]);

    // Analysis history
    const analysisHistory = ref([
      {
        timestamp: new Date(Date.now() - 86400000), // 1 day ago
        scope: 'Full System',
        depth: 2,
        overallHealth: 85,
        issuesCount: 3
      },
      {
        timestamp: new Date(Date.now() - 3 * 86400000), // 3 days ago
        scope: 'Full System',
        depth: 2,
        overallHealth: 82,
        issuesCount: 4
      },
      {
        timestamp: new Date(Date.now() - 7 * 86400000), // 7 days ago
        scope: 'Full System',
        depth: 3,
        overallHealth: 78,
        issuesCount: 5
      }
    ]);

    // Mock expanded panel data
    const expandedPanelData = reactive({
      cpu: [
        { timestamp: new Date(Date.now() - 3600000), metric: 'CPU Utilization', value: '32%', change: 2.5, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 2), metric: 'CPU Utilization', value: '30%', change: -1.2, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 3), metric: 'CPU Utilization', value: '31%', change: 1.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 4), metric: 'Load Average (1m)', value: '1.25', change: 0.3, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 5), metric: 'Load Average (5m)', value: '1.42', change: 0.1, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 6), metric: 'Process Count', value: '128', change: 5.0, status: 'Good' }
      ],
      memory: [
        { timestamp: new Date(Date.now() - 3600000), metric: 'Used Memory', value: '18.5 GB (58%)', change: 3.0, status: 'Warning' },
        { timestamp: new Date(Date.now() - 3600000 * 2), metric: 'Used Memory', value: '17.8 GB (56%)', change: -1.5, status: 'Warning' },
        { timestamp: new Date(Date.now() - 3600000 * 3), metric: 'Free Memory', value: '13.5 GB (42%)', change: 1.5, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 4), metric: 'Swap Used', value: '2.1 GB (10%)', change: 0.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 5), metric: 'Page Faults', value: '245/s', change: 12.0, status: 'Good' }
      ],
      disk: [
        { timestamp: new Date(Date.now() - 3600000), metric: 'Disk Utilization', value: '45%', change: 2.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 2), metric: 'Read Throughput', value: '25 MB/s', change: 5.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 3), metric: 'Write Throughput', value: '18 MB/s', change: -2.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 4), metric: 'Free Space', value: '235 GB (25%)', change: -1.0, status: 'Warning' },
        { timestamp: new Date(Date.now() - 3600000 * 5), metric: 'I/O Wait', value: '3.2%', change: 0.2, status: 'Good' }
      ],
      network: [
        { timestamp: new Date(Date.now() - 3600000), metric: 'Inbound Traffic', value: '45 Mbps', change: 10.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 2), metric: 'Outbound Traffic', value: '32 Mbps', change: 5.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 3), metric: 'Packet Loss', value: '0.05%', change: 0.01, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 4), metric: 'Latency', value: '12 ms', change: -1.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 5), metric: 'Active Connections', value: '1,245', change: 3.0, status: 'Good' }
      ],
      database: [
        { timestamp: new Date(Date.now() - 3600000), metric: 'Query Response Time', value: '45 ms', change: -2.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 2), metric: 'Active Connections', value: '125', change: 5.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 3), metric: 'Connection Utilization', value: '62%', change: 3.0, status: 'Warning' },
        { timestamp: new Date(Date.now() - 3600000 * 4), metric: 'Cache Hit Ratio', value: '92%', change: 1.0, status: 'Good' },
        { timestamp: new Date(Date.now() - 3600000 * 5), metric: 'Transaction Rate', value: '350/s', change: 8.0, status: 'Good' }
      ]
    });

    // Methods
    const toggleOption = (type, index) => {
      if (type === 'scope') {
        analysisOptions.scope[index].selected = !analysisOptions.scope[index].selected;
      }
    };

    const runAnalysis = () => {
      isAnalyzing.value = true;
      analysisProgress.value = 0;
      analysisStatus.value = 'Initializing analysis...';
      
      // Simulate analysis progress
      const interval = setInterval(() => {
        if (analysisProgress.value < 100) {
          analysisProgress.value += 5;
          
          if (analysisProgress.value < 20) {
            analysisStatus.value = 'Collecting system metrics...';
          } else if (analysisProgress.value < 40) {
            analysisStatus.value = 'Analyzing CPU performance...';
          } else if (analysisProgress.value < 60) {
            analysisStatus.value = 'Analyzing memory usage...';
          } else if (analysisProgress.value < 80) {
            analysisStatus.value = 'Analyzing disk and network performance...';
          } else {
            analysisStatus.value = 'Generating recommendations...';
          }
        } else {
          clearInterval(interval);
          isAnalyzing.value = false;
          hasResults.value = true;
          
          // Add to history
          const selectedScopes = analysisOptions.scope
            .filter(scope => scope.selected)
            .map(scope => scope.label);
          
          analysisHistory.value.unshift({
            timestamp: new Date(),
            scope: selectedScopes.length === 5 ? 'Full System' : selectedScopes.join(', '),
            depth: analysisOptions.depth,
            overallHealth: systemOverview.overall,
            issuesCount: recommendations.value.length
          });
        }
      }, 200);
    };

    const exportResults = () => {
      // In a real app, this would generate and download a report
      alert('Exporting performance analysis results');
    };

    const scheduleAnalysis = () => {
      showScheduleModal.value = true;
    };

    const saveSchedule = () => {
      // In a real app, this would save the schedule to the backend
      alert(`Analysis scheduled: ${scheduleForm.frequency} at ${scheduleForm.time}`);
      showScheduleModal.value = false;
    };

    const applyCustomPeriod = () => {
      selectedPeriod = 'custom';
      showCustomPeriodModal.value = false;
      // In a real app, this would update the data based on the custom period
    };

    const expandPanel = (panel) => {
      expandedPanel.value = panel;
      showExpandedPanel.value = true;
    };

    const applyRecommendation = (recommendation) => {
      // In a real app, this would apply the recommended fix
      alert(`Applying recommendation: ${recommendation.title}`);
      
      // Remove the recommendation for demo purposes
      const index = recommendations.value.findIndex(r => r.title === recommendation.title);
      if (index !== -1) {
        recommendations.value.splice(index, 1);
      }
    };

    const dismissRecommendation = (index) => {
      recommendations.value.splice(index, 1);
    };

    const viewHistoryDetails = (history) => {
      // In a real app, this would show detailed results from a past analysis
      alert(`Viewing analysis from ${formatDateTime(history.timestamp)}`);
    };

    const compareWithCurrent = (history) => {
      // In a real app, this would compare past and current results
      alert(`Comparing analysis from ${formatDateTime(history.timestamp)} with current results`);
    };

    const exportExpandedPanelData = () => {
      // In a real app, this would export the detailed data
      alert(`Exporting ${getExpandedPanelTitle()} data`);
    };

    // Helper functions
    const getHealthStatus = (value) => {
      if (value >= 90) return 'Excellent';
      if (value >= 80) return 'Good';
      if (value >= 70) return 'Fair';
      if (value >= 60) return 'Poor';
      return 'Critical';
    };

    const getHealthClass = (value) => {
      if (value >= 90) return 'excellent';
      if (value >= 80) return 'good';
      if (value >= 70) return 'fair';
      if (value >= 60) return 'poor';
      return 'critical';
    };

    const getRecommendationIcon = (severity) => {
      const iconMap = {
        'Critical': 'fas fa-exclamation-circle',
        'Warning': 'fas fa-exclamation-triangle',
        'Info': 'fas fa-info-circle'
      };
      
      return iconMap[severity] || 'fas fa-info-circle';
    };

    const getDepthLabel = (depth) => {
      const labels = ['Basic', 'Standard', 'Advanced'];
      return labels[depth - 1] || 'Unknown';
    };

    const formatDateTime = (date) => {
      if (!date) return 'N/A';
      return new Date(date).toLocaleString();
    };

    const getExpandedPanelTitle = () => {
      const titles = {
        'cpu': 'CPU Performance',
        'memory': 'Memory Usage',
        'disk': 'Disk Performance',
        'network': 'Network Performance',
        'database': 'Database Performance'
      };
      
      return titles[expandedPanel.value] || 'Performance Details';
    };

    const getExpandedPanelIcon = () => {
      const icons = {
        'cpu': 'fas fa-microchip',
        'memory': 'fas fa-memory',
        'disk': 'fas fa-hdd',
        'network': 'fas fa-network-wired',
        'database': 'fas fa-database'
      };
      
      return icons[expandedPanel.value] || 'fas fa-chart-line';
    };

    const getExpandedPanelChartType = () => {
      const types = {
        'cpu': 'line-chart',
        'memory': 'area-chart',
        'disk': 'bar-chart',
        'network': 'line-chart',
        'database': 'mixed-chart'
      };
      
      return types[expandedPanel.value] || 'line-chart';
    };

    const getExpandedPanelData = () => {
      return expandedPanelData[expandedPanel.value] || [];
    };

    onMounted(() => {
      // Initialize component
    });

    return {
      isAnalyzing,
      hasResults,
      analysisProgress,
      analysisStatus,
      selectedPeriod,
      selectedView,
      showScheduleModal,
      showCustomPeriodModal,
      showExpandedPanel,
      expandedPanel,
      expandedPanelTimeRange,
      expandedPanelGranularity,
      expandedPanelView,
      analysisOptions,
      timePeriods,
      viewOptions,
      customPeriod,
      scheduleForm,
      systemOverview,
      cpuMetrics,
      memoryMetrics,
      diskMetrics,
      networkMetrics,
      databaseMetrics,
      recommendations,
      analysisHistory,
      toggleOption,
      runAnalysis,
      exportResults,
      scheduleAnalysis,
      saveSchedule,
      applyCustomPeriod,
      expandPanel,
      applyRecommendation,
      dismissRecommendation,
      viewHistoryDetails,
      compareWithCurrent,
      exportExpandedPanelData,
      getHealthStatus,
      getHealthClass,
      getRecommendationIcon,
      getDepthLabel,
      formatDateTime,
      getExpandedPanelTitle,
      getExpandedPanelIcon,
      getExpandedPanelChartType,
      getExpandedPanelData
    };
  }
};
</script>

<style scoped>
.system-performance-analyzer {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 20px;
  height: 100%;
  overflow: auto;
}

.analyzer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.analyzer-header h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 20px;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Analysis Options */
.analysis-options {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.option-group {
  flex: 1;
  min-width: 250px;
}

.option-group h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.option-toggles {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.option-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background-color: #f5f5f5;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.option-toggle:hover {
  background-color: #e0e0e0;
}

.option-toggle.active {
  background-color: #e6f0ff;
  color: #0066cc;
}

.depth-slider {
  padding: 0 10px;
}

.depth-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  color: #666;
  font-size: 14px;
}

.slider {
  width: 100%;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: #ddd;
  outline: none;
  border-radius: 3px;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #0066cc;
  cursor: pointer;
}

.time-period-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.period-btn {
  padding: 8px 12px;
  background-color: #f0f0f0;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.period-btn:hover {
  background-color: #e0e0e0;
  color: #333;
}

.period-btn.active {
  background-color: #0066cc;
  color: white;
}

.period-btn.custom {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* System Overview */
.system-overview h4,
.performance-metrics h4,
.bottlenecks-recommendations h4,
.analysis-history h4 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #333;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.overview-card {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  gap: 16px;
  border-left: 4px solid transparent;
}

.overview-card.excellent {
  border-left-color: #34A853;
}

.overview-card.good {
  border-left-color: #4285F4;
}

.overview-card.fair {
  border-left-color: #FBBC05;
}

.overview-card.poor {
  border-left-color: #FF5722;
}

.overview-card.critical {
  border-left-color: #EA4335;
}

.card-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #666;
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.card-value {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.card-status {
  font-size: 14px;
  color: #666;
}

.overview-card.excellent .card-status {
  color: #34A853;
}

.overview-card.good .card-status {
  color: #4285F4;
}

.overview-card.fair .card-status {
  color: #FBBC05;
}

.overview-card.poor .card-status {
  color: #FF5722;
}

.overview-card.critical .card-status {
  color: #EA4335;
}

/* Performance Metrics */
.metrics-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.view-selector {
  display: flex;
  gap: 4px;
  background-color: #f0f0f0;
  border-radius: 4px;
  padding: 4px;
}

.view-btn {
  padding: 6px 12px;
  background: none;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.view-btn:hover {
  color: #333;
}

.view-btn.active {
  background-color: white;
  color: #0066cc;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
  gap: 20px;
}

.metric-panel {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #eee;
}

.panel-header h5 {
  margin: 0;
  font-size: 16px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-icon:hover {
  background-color: #f0f0f0;
  color: #333;
}

.panel-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chart-container {
  height: 200px;
  position: relative;
}

.chart-placeholder {
  width: 100%;
  height: 100%;
  background-color: #f9f9f9;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.chart-mock {
  width: 100%;
  height: 100%;
  position: relative;
  padding: 20px;
}

.chart-line {
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent 0%, #4285F4 20%, #4285F4 80%, transparent 100%);
  animation: pulse 3s infinite;
}

.chart-line.secondary {
  top: 70%;
  background: linear-gradient(90deg, transparent 0%, #34A853 20%, #34A853 80%, transparent 100%);
  animation: pulse 3s infinite 1s;
}

.chart-area {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 70%;
  background: linear-gradient(to bottom, rgba(66, 133, 244, 0.2) 0%, rgba(66, 133, 244, 0) 100%);
  clip-path: polygon(0% 100%, 0% 30%, 10% 40%, 20% 38%, 30% 50%, 40% 30%, 50% 45%, 60% 30%, 70% 35%, 80% 45%, 90% 35%, 100% 30%, 100% 100%);
}

.chart-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 100%;
  width: 100%;
}

.chart-bar {
  width: 8%;
  background-color: #4285F4;
  border-radius: 3px 3px 0 0;
  animation: grow 1s ease-out;
}

@keyframes pulse {
  0% { transform: translateY(0); }
  50% { transform: translateY(5px); }
  100% { transform: translateY(0); }
}

@keyframes grow {
  from { height: 0; }
}

.metrics-table {
  overflow-x: auto;
}

.metrics-table table {
  width: 100%;
  border-collapse: collapse;
}

.metrics-table th {
  text-align: left;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  border-bottom: 1px solid #eee;
}

.metrics-table td {
  padding: 8px 16px;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #eee;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.good {
  background-color: rgba(52, 168, 83, 0.1);
  color: #34A853;
}

.status-badge.warning {
  background-color: rgba(251, 188, 5, 0.1);
  color: #FBBC05;
}

.status-badge.critical {
  background-color: rgba(234, 67, 53, 0.1);
  color: #EA4335;
}

/* Bottlenecks & Recommendations */
.recommendations-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommendation-item {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 16px;
  display: flex;
  gap: 16px;
  border-left: 4px solid transparent;
}

.recommendation-item.critical {
  border-left-color: #EA4335;
}

.recommendation-item.warning {
  border-left-color: #FBBC05;
}

.recommendation-item.info {
  border-left-color: #4285F4;
}

.recommendation-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.recommendation-item.critical .recommendation-icon {
  color: #EA4335;
}

.recommendation-item.warning .recommendation-icon {
  color: #FBBC05;
}

.recommendation-item.info .recommendation-icon {
  color: #4285F4;
}

.recommendation-content {
  flex: 1;
}

.recommendation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.recommendation-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.recommendation-severity {
  font-size: 14px;
  font-weight: 500;
}

.recommendation-item.critical .recommendation-severity {
  color: #EA4335;
}

.recommendation-item.warning .recommendation-severity {
  color: #FBBC05;
}

.recommendation-item.info .recommendation-severity {
  color: #4285F4;
}

.recommendation-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  line-height: 1.5;
}

.recommendation-actions {
  display: flex;
  gap: 12px;
}

.no-recommendations {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.no-recommendations i {
  font-size: 48px;
  color: #34A853;
  margin-bottom: 16px;
}

.no-recommendations p {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.no-recommendations .hint {
  margin-top: 8px;
  font-size: 14px;
  color: #666;
}

/* Analysis History */
.history-table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.history-table th {
  text-align: left;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  background-color: #f9f9f9;
  border-bottom: 1px solid #eee;
}

.history-table td {
  padding: 12px 16px;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #eee;
}

.health-indicator {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.health-indicator.excellent {
  background-color: rgba(52, 168, 83, 0.1);
  color: #34A853;
}

.health-indicator.good {
  background-color: rgba(66, 133, 244, 0.1);
  color: #4285F4;
}

.health-indicator.fair {
  background-color: rgba(251, 188, 5, 0.1);
  color: #FBBC05;
}

.health-indicator.poor {
  background-color: rgba(255, 87, 34, 0.1);
  color: #FF5722;
}

.health-indicator.critical {
  background-color: rgba(234, 67, 53, 0.1);
  color: #EA4335;
}

/* Loading State */
.loading-state {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(0, 102, 204, 0.1);
  border-left-color: #0066cc;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.progress-bar {
  width: 100%;
  max-width: 400px;
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress {
  height: 100%;
  background-color: #0066cc;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-status {
  font-size: 14px;
  color: #666;
}

/* No Results State */
.no-results {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.no-results i {
  font-size: 48px;
  color: #666;
  margin-bottom: 16px;
}

.no-results p {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.no-results .hint {
  margin-top: 8px;
  font-size: 14px;
  color: #666;
}

/* Modal */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.modal.full-screen .modal-content {
  max-width: 90%;
  height: 90vh;
}

.modal-content.expanded-panel {
  max-width: 90%;
  height: 90vh;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-close {
  background: none;
  border: none;
  font-size: 18px;
  color: #666;
  cursor: pointer;
}

.modal-body {
  padding: 20px;
  flex: 1;
  overflow-y: auto;
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #333;
}

.form-group select,
.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
}

.day-selector {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.day-btn {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  background-color: #f0f0f0;
  border: none;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.day-btn:hover {
  background-color: #e0e0e0;
}

.day-btn.active {
  background-color: #0066cc;
  color: white;
}

/* Expanded Panel */
.expanded-chart {
  display: flex;
  flex-direction: column;
  gap: 20px;
  height: 100%;
}

.chart-placeholder.large {
  height: 400px;
}

.metrics-filters {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-group label {
  font-size: 14px;
  color: #666;
}

.filter-group select {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
}

.expanded-table {
  flex: 1;
  overflow-y: auto;
}

.expanded-table table {
  width: 100%;
  border-collapse: collapse;
}

.expanded-table th {
  position: sticky;
  top: 0;
  background-color: #f9f9f9;
  z-index: 1;
}

.increase {
  color: #34A853;
}

.decrease {
  color: #EA4335;
}

/* Buttons */
.btn-primary {
  padding: 8px 16px;
  background-color: #0066cc;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-primary:hover {
  background-color: #0055aa;
}

.btn-primary:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  padding: 8px 16px;
  background-color: #f0f0f0;
  color: #333;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-outline {
  padding: 8px 16px;
  background-color: transparent;
  color: #0066cc;
  border: 1px solid #0066cc;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-outline:hover {
  background-color: rgba(0, 102, 204, 0.05);
}

.btn-outline:disabled {
  color: #ccc;
  border-color: #ccc;
  cursor: not-allowed;
}

.btn-text {
  padding: 8px 16px;
  background-color: transparent;
  color: #666;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-text:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: #333;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .analyzer-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .overview-cards {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  
  .modal-content.expanded-panel {
    width: 95%;
    max-width: none;
  }
  
  .expanded-chart {
    flex-direction: column;
  }
  
  .chart-placeholder.large {
    height: 300px;
  }
}
</style>


