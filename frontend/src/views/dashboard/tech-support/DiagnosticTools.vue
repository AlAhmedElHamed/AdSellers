<template>
  <div class="diagnostic-tools">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Diagnostic Tools</h1>
        <p class="subtitle">Analyze and troubleshoot system performance and issues</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-outline" @click="refreshAllTools">
          <i class="fas fa-sync-alt"></i> Refresh All
        </button>
        <button class="btn btn-outline" @click="exportDiagnosticReport">
          <i class="fas fa-file-export"></i> Export Report
        </button>
      </div>
    </div>

    <!-- Tools Grid -->
    <div class="tools-grid">
      <!-- System Health Check -->
      <div class="tool-card">
        <div class="tool-header">
          <div class="tool-title">
            <i class="fas fa-heartbeat tool-icon"></i>
            <h2>System Health Check</h2>
          </div>
          <div class="tool-actions">
            <button class="btn-icon" @click="refreshTool('systemHealth')" :disabled="isLoading.systemHealth">
              <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading.systemHealth }"></i>
            </button>
            <button class="btn-icon" @click="toggleExpand('systemHealth')">
              <i :class="['fas', expanded.systemHealth ? 'fa-compress-alt' : 'fa-expand-alt']"></i>
            </button>
          </div>
        </div>
        <div class="tool-content" :class="{ 'expanded': expanded.systemHealth }">
          <div class="health-status">
            <div v-for="(item, index) in systemHealthData" :key="index" class="health-item">
              <div class="health-item-header">
                <span class="health-item-name">{{ item.name }}</span>
                <span class="health-status-badge" :class="item.status.toLowerCase()">
                  {{ item.status }}
                </span>
              </div>
              <div class="health-item-details">
                <div class="health-meter">
                  <div 
                    class="health-meter-fill" 
                    :style="{ width: `${item.value}%`, backgroundColor: getHealthColor(item.value) }"
                  ></div>
                </div>
                <span class="health-value">{{ item.value }}%</span>
              </div>
              <p class="health-description">{{ item.description }}</p>
            </div>
          </div>
          <div class="tool-footer">
            <span class="last-updated">Last updated: {{ formatDate(lastUpdated.systemHealth) }}</span>
            <button class="btn btn-sm btn-primary" @click="runFullHealthCheck">
              Run Full Health Check
            </button>
          </div>
        </div>
      </div>

      <!-- Network Diagnostics -->
      <div class="tool-card">
        <div class="tool-header">
          <div class="tool-title">
            <i class="fas fa-network-wired tool-icon"></i>
            <h2>Network Diagnostics</h2>
          </div>
          <div class="tool-actions">
            <button class="btn-icon" @click="refreshTool('network')" :disabled="isLoading.network">
              <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading.network }"></i>
            </button>
            <button class="btn-icon" @click="toggleExpand('network')">
              <i :class="['fas', expanded.network ? 'fa-compress-alt' : 'fa-expand-alt']"></i>
            </button>
          </div>
        </div>
        <div class="tool-content" :class="{ 'expanded': expanded.network }">
          <div class="network-stats">
            <div class="stat-group">
              <div class="stat-item">
                <div class="stat-label">API Response Time</div>
                <div class="stat-value" :class="getResponseTimeClass(networkData.apiResponseTime)">
                  {{ networkData.apiResponseTime }} ms
                </div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Connection Status</div>
                <div class="stat-value">
                  <span class="connection-status" :class="networkData.connectionStatus.toLowerCase()">
                    {{ networkData.connectionStatus }}
                  </span>
                </div>
              </div>
            </div>
            <div class="stat-group">
              <div class="stat-item">
                <div class="stat-label">Packet Loss</div>
                <div class="stat-value" :class="getPacketLossClass(networkData.packetLoss)">
                  {{ networkData.packetLoss }}%
                </div>
              </div>
              <div class="stat-item">
                <div class="stat-label">Bandwidth Usage</div>
                <div class="stat-value">
                  {{ networkData.bandwidthUsage }} Mbps
                </div>
              </div>
            </div>
          </div>
          
          <div class="network-test-results">
            <h3>Connection Tests</h3>
            <table class="test-results-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Latency</th>
                  <th>Last Checked</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(test, index) in networkData.connectionTests" :key="index">
                  <td>{{ test.service }}</td>
                  <td>
                    <span class="connection-status" :class="test.status.toLowerCase()">
                      {{ test.status }}
                    </span>
                  </td>
                  <td>{{ test.latency }} ms</td>
                  <td>{{ formatTime(test.lastChecked) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div class="tool-footer">
            <span class="last-updated">Last updated: {{ formatDate(lastUpdated.network) }}</span>
            <div class="footer-actions">
              <button class="btn btn-sm btn-outline" @click="runPingTest">
                Run Ping Test
              </button>
              <button class="btn btn-sm btn-primary" @click="runNetworkDiagnostic">
                Full Network Diagnostic
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Database Performance -->
      <div class="tool-card">
        <div class="tool-header">
          <div class="tool-title">
            <i class="fas fa-database tool-icon"></i>
            <h2>Database Performance</h2>
          </div>
          <div class="tool-actions">
            <button class="btn-icon" @click="refreshTool('database')" :disabled="isLoading.database">
              <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading.database }"></i>
            </button>
            <button class="btn-icon" @click="toggleExpand('database')">
              <i :class="['fas', expanded.database ? 'fa-compress-alt' : 'fa-expand-alt']"></i>
            </button>
          </div>
        </div>
        <div class="tool-content" :class="{ 'expanded': expanded.database }">
          <div class="db-performance-summary">
            <div class="performance-metric">
              <div class="metric-label">Query Response Time</div>
              <div class="metric-value">{{ databaseData.queryResponseTime }} ms</div>
              <div class="trend-indicator" :class="databaseData.queryResponseTrend">
                <i :class="['fas', getTrendIcon(databaseData.queryResponseTrend)]"></i>
                {{ databaseData.queryResponseChange }}%
              </div>
            </div>
            <div class="performance-metric">
              <div class="metric-label">Connection Pool</div>
              <div class="metric-value">{{ databaseData.connectionPool.used }} / {{ databaseData.connectionPool.total }}</div>
              <div class="pool-usage">
                <div 
                  class="pool-usage-bar" 
                  :style="{ width: `${(databaseData.connectionPool.used / databaseData.connectionPool.total) * 100}%` }"
                ></div>
              </div>
            </div>
            <div class="performance-metric">
              <div class="metric-label">Cache Hit Ratio</div>
              <div class="metric-value">{{ databaseData.cacheHitRatio }}%</div>
              <div class="trend-indicator" :class="databaseData.cacheHitTrend">
                <i :class="['fas', getTrendIcon(databaseData.cacheHitTrend)]"></i>
                {{ databaseData.cacheHitChange }}%
              </div>
            </div>
          </div>
          
          <div class="slow-queries">
            <h3>Slow Queries</h3>
            <div v-if="databaseData.slowQueries.length === 0" class="no-slow-queries">
              <i class="fas fa-check-circle"></i>
              <span>No slow queries detected</span>
            </div>
            <table v-else class="slow-queries-table">
              <thead>
                <tr>
                  <th>Query</th>
                  <th>Execution Time</th>
                  <th>Frequency</th>
                  <th>Last Occurred</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(query, index) in databaseData.slowQueries" :key="index">
                  <td class="query-text">{{ query.text }}</td>
                  <td>{{ query.executionTime }} ms</td>
                  <td>{{ query.frequency }}</td>
                  <td>{{ formatTime(query.lastOccurred) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div class="tool-footer">
            <span class="last-updated">Last updated: {{ formatDate(lastUpdated.database) }}</span>
            <div class="footer-actions">
              <button class="btn btn-sm btn-outline" @click="optimizeDatabase">
                Optimize Database
              </button>
              <button class="btn btn-sm btn-primary" @click="analyzeDatabasePerformance">
                Full Analysis
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- API Endpoint Tester -->
      <div class="tool-card">
        <div class="tool-header">
          <div class="tool-title">
            <i class="fas fa-plug tool-icon"></i>
            <h2>API Endpoint Tester</h2>
          </div>
          <div class="tool-actions">
            <button class="btn-icon" @click="refreshTool('api')" :disabled="isLoading.api">
              <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading.api }"></i>
            </button>
            <button class="btn-icon" @click="toggleExpand('api')">
              <i :class="['fas', expanded.api ? 'fa-compress-alt' : 'fa-expand-alt']"></i>
            </button>
          </div>
        </div>
        <div class="tool-content" :class="{ 'expanded': expanded.api }">
          <div class="api-tester-form">
            <div class="form-group">
              <label for="endpoint-select">Select Endpoint</label>
              <select id="endpoint-select" v-model="apiTester.selectedEndpoint" class="form-control">
                <option value="">-- Select an endpoint --</option>
                <option v-for="(endpoint, index) in apiTester.endpoints" :key="index" :value="endpoint.url">
                  {{ endpoint.name }} ({{ endpoint.method }} {{ endpoint.url }})
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="request-method">Method</label>
              <select id="request-method" v-model="apiTester.method" class="form-control">
                <option>GET</option>
                <option>POST</option>
                <option>PUT</option>
                <option>DELETE</option>
                <option>PATCH</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="request-url">URL</label>
              <input 
                type="text" 
                id="request-url" 
                v-model="apiTester.url" 
                class="form-control" 
                placeholder="Enter API endpoint URL"
              />
            </div>
            
            <div class="form-group">
              <label for="request-headers">Headers (JSON)</label>
              <textarea 
                id="request-headers" 
                v-model="apiTester.headers" 
                class="form-control" 
                rows="3" 
                placeholder="{\n  \"Content-Type\": \"application/json\"\n}"
              ></textarea>
            </div>
            
            <div class="form-group">
              <label for="request-body">Request Body (JSON)</label>
              <textarea 
                id="request-body" 
                v-model="apiTester.body" 
                class="form-control" 
                rows="5" 
                placeholder="{\n  \"key\": \"value\"\n}"
                :disabled="apiTester.method === 'GET'"
              ></textarea>
            </div>
            
            <div class="form-actions">
              <button 
                class="btn btn-primary" 
                @click="sendApiRequest" 
                :disabled="!apiTester.url || isLoading.apiRequest"
              >
                <i class="fas fa-paper-plane"></i>
                <span v-if="isLoading.apiRequest">Sending...</span>
                <span v-else>Send Request</span>
              </button>
              <button class="btn btn-outline" @click="clearApiForm">
                <i class="fas fa-eraser"></i> Clear
              </button>
            </div>
          </div>
          
          <div v-if="apiTester.response" class="api-response">
            <div class="response-header">
              <h3>Response</h3>
              <div class="response-meta">
                <span class="response-status" :class="getResponseStatusClass(apiTester.response.status)">
                  {{ apiTester.response.status }} {{ apiTester.response.statusText }}
                </span>
                <span class="response-time">
                  {{ apiTester.response.time }} ms
                </span>
              </div>
            </div>
            
            <div class="response-tabs">
              <button 
                class="tab-button" 
                :class="{ active: apiTester.activeTab === 'body' }" 
                @click="apiTester.activeTab = 'body'"
              >
                Body
              </button>
              <button 
                class="tab-button" 
                :class="{ active: apiTester.activeTab === 'headers' }" 
                @click="apiTester.activeTab = 'headers'"
              >
                Headers
              </button>
            </div>
            
            <div class="response-content">
              <pre v-if="apiTester.activeTab === 'body'" class="response-body">{{ formatJson(apiTester.response.body) }}</pre>
              <div v-if="apiTester.activeTab === 'headers'" class="response-headers">
                <div v-for="(value, key) in apiTester.response.headers" :key="key" class="header-item">
                  <span class="header-name">{{ key }}:</span>
                  <span class="header-value">{{ value }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="tool-footer">
            <span class="last-updated">Last updated: {{ formatDate(lastUpdated.api) }}</span>
            <button class="btn btn-sm btn-outline" @click="saveApiRequest">
              <i class="fas fa-save"></i> Save Request
            </button>
          </div>
        </div>
      </div>

      <!-- Log Analyzer -->
      <div class="tool-card">
        <div class="tool-header">
          <div class="tool-title">
            <i class="fas fa-clipboard-list tool-icon"></i>
            <h2>Log Analyzer</h2>
          </div>
          <div class="tool-actions">
            <button class="btn-icon" @click="refreshTool('logs')" :disabled="isLoading.logs">
              <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading.logs }"></i>
            </button>
            <button class="btn-icon" @click="toggleExpand('logs')">
              <i :class="['fas', expanded.logs ? 'fa-compress-alt' : 'fa-expand-alt']"></i>
            </button>
          </div>
        </div>
        <div class="tool-content" :class="{ 'expanded': expanded.logs }">
          <div class="log-filters">
            <div class="form-group">
              <label for="log-type">Log Type</label>
              <select id="log-type" v-model="logAnalyzer.selectedLogType" class="form-control" @change="filterLogs">
                <option value="all">All Logs</option>
                <option value="error">Error Logs</option>
                <option value="warning">Warning Logs</option>
                <option value="info">Info Logs</option>
                <option value="debug">Debug Logs</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="log-component">Component</label>
              <select id="log-component" v-model="logAnalyzer.selectedComponent" class="form-control" @change="filterLogs">
                <option value="all">All Components</option>
                <option v-for="(component, index) in logAnalyzer.components" :key="index" :value="component">
                  {{ component }}
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="log-search">Search</label>
              <div class="search-input-container">
                <input 
                  type="text" 
                  id="log-search" 
                  v-model="logAnalyzer.searchQuery" 
                  class="form-control" 
                  placeholder="Search logs..."
                  @input="filterLogs"
                />
                <button v-if="logAnalyzer.searchQuery" class="clear-search" @click="clearLogSearch">
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>
            
            <div class="form-group date-range">
              <label>Date Range</label>
              <div class="date-inputs">
                <input 
                  type="date" 
                  v-model="logAnalyzer.startDate" 
                  class="form-control" 
                  @change="filterLogs"
                />
                <span class="date-separator">to</span>
                <input 
                  type="date" 
                  v-model="logAnalyzer.endDate" 
                  class="form-control" 
                  @change="filterLogs"
                />
              </div>
            </div>
          </div>
          
          <div class="log-summary">
            <div class="log-count-item" :class="'level-all'">
              <div class="count-value">{{ logAnalyzer.filteredLogs.length }}</div>
              <div class="count-label">Total</div>
            </div>
            <div class="log-count-item" :class="'level-error'">
              <div class="count-value">{{ getLogCountByLevel('error') }}</div>
              <div class="count-label">Errors</div>
            </div>
            <div class="log-count-item" :class="'level-warning'">
              <div class="count-value">{{ getLogCountByLevel('warning') }}</div>
              <div class="count-label">Warnings</div>
            </div>
            <div class="log-count-item" :class="'level-info'">
              <div class="count-value">{{ getLogCountByLevel('info') }}</div>
              <div class="count-label">Info</div>
            </div>
            <div class="log-count-item" :class="'level-debug'">
              <div class="count-value">{{ getLogCountByLevel('debug') }}</div>
              <div class="count-label">Debug</div>
            </div>
          </div>
          
          <div class="log-entries">
            <div v-if="logAnalyzer.filteredLogs.length === 0" class="no-logs-found">
              <i class="fas fa-search"></i>
              <span>No logs found matching your criteria</span>
            </div>
            <div v-else class="log-table-container">
              <table class="log-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Level</th>
                    <th>Component</th>
                    <th>Message</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(log, index) in paginatedLogs" :key="index" :class="'level-' + log.level">
                    <td class="log-timestamp">{{ formatDateTime(log.timestamp) }}</td>
                    <td>
                      <span class="log-level" :class="'level-' + log.level">{{ log.level }}</span>
                    </td>
                    <td class="log-component">{{ log.component }}</td>
                    <td class="log-message">{{ log.message }}</td>
                    <td class="log-actions">
                      <button class="btn-icon" @click="viewLogDetails(log)">
                        <i class="fas fa-eye"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <!-- Log Pagination -->
            <div v-if="logAnalyzer.filteredLogs.length > 0" class="log-pagination">
              <div class="pagination-info">
                Showing {{ paginationStart }} to {{ paginationEnd }} of {{ logAnalyzer.filteredLogs.length }} logs
              </div>
              <div class="pagination-controls">
                <button 
                  class="btn-icon pagination-btn" 
                  :disabled="logAnalyzer.currentPage === 1" 
                  @click="goToPage(1)"
                >
                  <i class="fas fa-angle-double-left"></i>
                </button>
                <button 
                  class="btn-icon pagination-btn" 
                  :disabled="logAnalyzer.currentPage === 1" 
                  @click="goToPage(logAnalyzer.currentPage - 1)"
                >
                  <i class="fas fa-angle-left"></i>
                </button>
                
                <div class="pagination-pages">
                  <button 
                    v-for="page in visiblePageNumbers" 
                    :key="page" 
                    class="pagination-page" 
                    :class="{ active: logAnalyzer.currentPage === page }"
                    @click="goToPage(page)"
                  >
                    {{ page }}
                  </button>
                </div>
                
                <button 
                  class="btn-icon pagination-btn" 
                  :disabled="logAnalyzer.currentPage === totalPages" 
                  @click="goToPage(logAnalyzer.currentPage + 1)"
                >
                  <i class="fas fa-angle-right"></i>
                </button>
                <button 
                  class="btn-icon pagination-btn" 
                  :disabled="logAnalyzer.currentPage === totalPages" 
                  @click="goToPage(totalPages)"
                >
                  <i class="fas fa-angle-double-right"></i>
                </button>
              </div>
              <div class="pagination-size">
                <select v-model="logAnalyzer.pageSize" @change="handlePageSizeChange">
                  <option :value="10">10 per page</option>
                  <option :value="25">25 per page</option>
                  <option :value="50">50 per page</option>
                  <option :value="100">100 per page</option>
                </select>
              </div>
            </div>
          </div>
          
          <div class="tool-footer">
            <span class="last-updated">Last updated: {{ formatDate(lastUpdated.logs) }}</span>
            <div class="footer-actions">
              <button class="btn btn-sm btn-outline" @click="downloadLogs">
                <i class="fas fa-download"></i> Download Logs
              </button>
              <button class="btn btn-sm btn-primary" @click="analyzeLogPatterns">
                <i class="fas fa-chart-line"></i> Analyze Patterns
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Integration Status -->
      <div class="tool-card">
        <div class="tool-header">
          <div class="tool-title">
            <i class="fas fa-link tool-icon"></i>
            <h2>Integration Status</h2>
          </div>
          <div class="tool-actions">
            <button class="btn-icon" @click="refreshTool('integrations')" :disabled="isLoading.integrations">
              <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading.integrations }"></i>
            </button>
            <button class="btn-icon" @click="toggleExpand('integrations')">
              <i :class="['fas', expanded.integrations ? 'fa-compress-alt' : 'fa-expand-alt']"></i>
            </button>
          </div>
        </div>
        <div class="tool-content" :class="{ 'expanded': expanded.integrations }">
          <div class="integration-summary">
            <div class="summary-item">
              <div class="summary-value">{{ integrationData.totalCount }}</div>
              <div class="summary-label">Total Integrations</div>
            </div>
            <div class="summary-item">
              <div class="summary-value success">{{ integrationData.activeCount }}</div>
              <div class="summary-label">Active</div>
            </div>
            <div class="summary-item">
              <div class="summary-value warning">{{ integrationData.warningCount }}</div>
              <div class="summary-label">Warnings</div>
            </div>
            <div class="summary-item">
              <div class="summary-value error">{{ integrationData.errorCount }}</div>
              <div class="summary-label">Errors</div>
            </div>
          </div>
          
          <div class="integration-list">
            <div v-for="(integration, index) in integrationData.integrations" :key="index" class="integration-item">
              <div class="integration-icon">
                <img :src="integration.icon" :alt="integration.name" />
              </div>
              <div class="integration-info">
                <div class="integration-name">{{ integration.name }}</div>
                <div class="integration-type">{{ integration.type }}</div>
              </div>
              <div class="integration-status">
                <span class="status-indicator" :class="integration.status.toLowerCase()"></span>
                <span class="status-text">{{ integration.status }}</span>
              </div>
              <div class="integration-last-sync">
                <div class="sync-label">Last Sync</div>
                <div class="sync-value">{{ formatDateTime(integration.lastSync) }}</div>
              </div>
              <div class="integration-actions">
                <button class="btn-icon" @click="testIntegration(integration.id)" :disabled="isLoading.integrationTest === integration.id">
                  <i class="fas" :class="isLoading.integrationTest === integration.id ? 'fa-spinner fa-spin' : 'fa-vial'"></i>
                </button>
                <button class="btn-icon" @click="syncIntegration(integration.id)" :disabled="isLoading.integrationSync === integration.id">
                  <i class="fas" :class="isLoading.integrationSync === integration.id ? 'fa-spinner fa-spin' : 'fa-sync-alt'"></i>
                </button>
                <button class="btn-icon" @click="viewIntegrationDetails(integration)">
                  <i class="fas fa-cog"></i>
                </button>
              </div>
            </div>
          </div>
          
          <div class="tool-footer">
            <span class="last-updated">Last updated: {{ formatDate(lastUpdated.integrations) }}</span>
            <button class="btn btn-sm btn-primary" @click="syncAllIntegrations">
              <i class="fas fa-sync-alt"></i> Sync All
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Log Detail Modal -->
    <div v-if="showLogDetailModal" class="modal-overlay" @click="closeModal('logDetail')">
      <div class="modal-content log-detail-modal" @click.stop>
        <div class="modal-header">
          <h3>Log Details</h3>
          <button class="btn-icon close-btn" @click="closeModal('logDetail')">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="log-detail-header">
            <span class="log-level" :class="'level-' + selectedLog.level">{{ selectedLog.level }}</span>
            <span class="log-timestamp">{{ formatDateTime(selectedLog.timestamp) }}</span>
          </div>
          
          <div class="log-detail-meta">
            <div class="meta-item">
              <div class="meta-label">Component</div>
              <div class="meta-value">{{ selectedLog.component }}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">User</div>
              <div class="meta-value">{{ selectedLog.user || 'System' }}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Session ID</div>
              <div class="meta-value">{{ selectedLog.sessionId || 'N/A' }}</div>
            </div>
          </div>
          
          <div class="log-detail-section">
            <h4>Message</h4>
            <div class="log-message">{{ selectedLog.message }}</div>
          </div>
          
          <div v-if="selectedLog.details" class="log-detail-section">
            <h4>Details</h4>
            <pre class="log-details">{{ formatJson(selectedLog.details) }}</pre>
          </div>
          
          <div v-if="selectedLog.stackTrace" class="log-detail-section">
            <h4>Stack Trace</h4>
            <pre class="log-stack-trace">{{ selectedLog.stackTrace }}</pre>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeModal('logDetail')">
            Close
          </button>
          <button class="btn btn-primary" @click="createTicketFromLog">
            <i class="fas fa-ticket-alt"></i> Create Support Ticket
          </button>
        </div>
      </div>
    </div>

    <!-- Integration Detail Modal -->
    <div v-if="showIntegrationDetailModal" class="modal-overlay" @click="closeModal('integrationDetail')">
      <div class="modal-content integration-detail-modal" @click.stop>
        <div class="modal-header">
          <h3>{{ selectedIntegration.name }}</h3>
          <button class="btn-icon close-btn" @click="closeModal('integrationDetail')">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="integration-detail-header">
            <div class="integration-icon large">
              <img :src="selectedIntegration.icon" :alt="selectedIntegration.name" />
            </div>
            <div class="integration-overview">
              <div class="overview-item">
                <div class="overview-label">Status</div>
                <div class="overview-value">
                  <span class="status-indicator" :class="selectedIntegration.status.toLowerCase()"></span>
                  <span class="status-text">{{ selectedIntegration.status }}</span>
                </div>
              </div>
              <div class="overview-item">
                <div class="overview-label">Type</div>
                <div class="overview-value">{{ selectedIntegration.type }}</div>
              </div>
              <div class="overview-item">
                <div class="overview-label">Last Sync</div>
                <div class="overview-value">{{ formatDateTime(selectedIntegration.lastSync) }}</div>
              </div>
            </div>
          </div>
          
          <div class="integration-detail-tabs">
            <button 
              class="tab-button" 
              :class="{ active: integrationDetailTab === 'status' }" 
              @click="integrationDetailTab = 'status'"
            >
              Status
            </button>
            <button 
              class="tab-button" 
              :class="{ active: integrationDetailTab === 'settings' }" 
              @click="integrationDetailTab = 'settings'"
            >
              Settings
            </button>
            <button 
              class="tab-button" 
              :class="{ active: integrationDetailTab === 'logs' }" 
              @click="integrationDetailTab = 'logs'"
            >
              Logs
            </button>
          </div>
          
          <div class="integration-detail-content">
            <!-- Status Tab -->
            <div v-if="integrationDetailTab === 'status'" class="status-tab">
              <div class="status-metrics">
                <div class="metric-card">
                  <div class="metric-title">API Calls</div>
                  <div class="metric-value">{{ selectedIntegration.metrics.apiCalls.count }}</div>
                  <div class="metric-subtitle">Last 24 hours</div>
                  <div class="metric-chart">
                    <!-- Placeholder for chart -->
                    <div class="chart-placeholder">API Calls Chart</div>
                  </div>
                </div>
                
                <div class="metric-card">
                  <div class="metric-title">Success Rate</div>
                  <div class="metric-value">{{ selectedIntegration.metrics.successRate }}%</div>
                  <div class="metric-subtitle">Last 24 hours</div>
                  <div class="metric-chart">
                    <!-- Placeholder for chart -->
                    <div class="chart-placeholder">Success Rate Chart</div>
                  </div>
                </div>
                
                <div class="metric-card">
                  <div class="metric-title">Response Time</div>
                  <div class="metric-value">{{ selectedIntegration.metrics.responseTime }} ms</div>
                  <div class="metric-subtitle">Average</div>
                  <div class="metric-chart">
                    <!-- Placeholder for chart -->
                    <div class="chart-placeholder">Response Time Chart</div>
                  </div>
                </div>
              </div>
              
              <div class="recent-events">
                <h4>Recent Events</h4>
                <div class="events-list">
                  <div v-for="(event, index) in selectedIntegration.recentEvents" :key="index" class="event-item">
                    <div class="event-icon" :class="event.type">
                      <i :class="getEventIcon(event.type)"></i>
                    </div>
                    <div class="event-details">
                      <div class="event-message">{{ event.message }}</div>
                      <div class="event-time">{{ formatDateTime(event.timestamp) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Settings Tab -->
            <div v-if="integrationDetailTab === 'settings'" class="settings-tab">
              <div class="settings-form">
                <div class="form-group">
                  <label>API Key</label>
                  <div class="api-key-input">
                    <input 
                      type="password" 
                      v-model="selectedIntegration.settings.apiKey" 
                      class="form-control" 
                      :disabled="!isEditingSettings"
                    />
                    <button class="btn-icon" @click="toggleApiKeyVisibility">
                      <i :class="['fas', showApiKey ? 'fa-eye-slash' : 'fa-eye']"></i>
                    </button>
                  </div>
                </div>
                
                <div class="form-group">
                  <label>Endpoint URL</label>
                  <input 
                    type="text" 
                    v-model="selectedIntegration.settings.endpointUrl" 
                    class="form-control" 
                    :disabled="!isEditingSettings"
                  />
                </div>
                
                <div class="form-group">
                  <label>Sync Frequency</label>
                  <select 
                    v-model="selectedIntegration.settings.syncFrequency" 
                    class="form-control" 
                    :disabled="!isEditingSettings"
                  >
                    <option value="5">Every 5 minutes</option>
                    <option value="15">Every 15 minutes</option>
                    <option value="30">Every 30 minutes</option>
                    <option value="60">Every hour</option>
                    <option value="360">Every 6 hours</option>
                    <option value="720">Every 12 hours</option>
                    <option value="1440">Every 24 hours</option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label class="checkbox-label">
                    <input 
                      type="checkbox" 
                      v-model="selectedIntegration.settings.enableNotifications" 
                      :disabled="!isEditingSettings"
                    />
                    Enable Notifications
                  </label>
                </div>
                
                <div class="form-group">
                  <label class="checkbox-label">
                    <input 
                      type="checkbox" 
                      v-model="selectedIntegration.settings.enableErrorReporting" 
                      :disabled="!isEditingSettings"
                    />
                    Enable Error Reporting
                  </label>
                </div>
                
                <div class="form-actions">
                  <button 
                    v-if="!isEditingSettings" 
                    class="btn btn-primary" 
                    @click="startEditingSettings"
                  >
                    <i class="fas fa-edit"></i> Edit Settings
                  </button>
                  <template v-else>
                    <button class="btn btn-outline" @click="cancelEditingSettings">
                      Cancel
                    </button>
                    <button class="btn btn-primary" @click="saveIntegrationSettings">
                      <i class="fas fa-save"></i> Save Settings
                    </button>
                  </template>
                </div>
              </div>
            </div>
            
            <!-- Logs Tab -->
            <div v-if="integrationDetailTab === 'logs'" class="logs-tab">
              <div class="integration-logs">
                <div v-if="selectedIntegration.logs.length === 0" class="no-logs-found">
                  <i class="fas fa-search"></i>
                  <span>No logs found for this integration</span>
                </div>
                <table v-else class="log-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Level</th>
                      <th>Message</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(log, index) in selectedIntegration.logs" :key="index" :class="'level-' + log.level">
                      <td class="log-timestamp">{{ formatDateTime(log.timestamp) }}</td>
                      <td>
                        <span class="log-level" :class="'level-' + log.level">{{ log.level }}</span>
                      </td>
                      <td class="log-message">{{ log.message }}</td>
                      <td class="log-actions">
                        <button class="btn-icon" @click="viewIntegrationLogDetails(log)">
                          <i class="fas fa-eye"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeModal('integrationDetail')">
            Close
          </button>
          <button class="btn btn-primary" @click="testIntegrationFromModal">
            <i class="fas fa-vial"></i> Test Connection
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useNotificationStore } from '@/stores/notifications';

const notificationStore = useNotificationStore();

// State variables for tool expansion and loading states
const expanded = ref({
  systemHealth: false,
  network: false,
  database: false,
  api: false,
  logs: false,
  integrations: false
});

const isLoading = ref({
  systemHealth: false,
  network: false,
  database: false,
  api: false,
  logs: false,
  integrations: false,
  apiRequest: false,
  integrationTest: null,
  integrationSync: null
});

const lastUpdated = ref({
  systemHealth: new Date(),
  network: new Date(),
  database: new Date(),
  api: new Date(),
  logs: new Date(),
  integrations: new Date()
});

// Modal states
const showLogDetailModal = ref(false);
const showIntegrationDetailModal = ref(false);
const selectedLog = ref({});
const selectedIntegration = ref({});
const integrationDetailTab = ref('status');
const isEditingSettings = ref(false);
const showApiKey = ref(false);

// System Health Data
const systemHealthData = ref([
  {
    name: 'CPU Usage',
    status: 'Good',
    value: 32,
    description: 'Current CPU utilization is within normal range.'
  },
  {
    name: 'Memory Usage',
    status: 'Warning',
    value: 78,
    description: 'Memory usage is higher than recommended. Consider optimizing memory-intensive processes.'
  },
  {
    name: 'Disk Space',
    status: 'Good',
    value: 45,
    description: 'Sufficient disk space available.'
  },
  {
    name: 'API Response Time',
    status: 'Good',
    value: 25,
    description: 'API response times are within acceptable thresholds.'
  },
  {
    name: 'Error Rate',
    status: 'Critical',
    value: 8,
    description: 'Error rate has increased in the last hour. Investigate recent changes or deployments.'
  }
]);

// Network Diagnostics Data
const networkData = ref({
  apiResponseTime: 120,
  connectionStatus: 'Stable',
  packetLoss: 0.5,
  bandwidthUsage: 42.7,
  connectionTests: [
    {
      service: 'Main API',
      status: 'Connected',
      latency: 85,
      lastChecked: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
    },
    {
      service: 'Database',
      status: 'Connected',
      latency: 45,
      lastChecked: new Date(Date.now() - 6 * 60 * 1000) // 6 minutes ago
    },
    {
      service: 'Authentication Service',
      status: 'Connected',
      latency: 110,
      lastChecked: new Date(Date.now() - 4 * 60 * 1000) // 4 minutes ago
    },
    {
      service: 'Storage Service',
      status: 'Degraded',
      latency: 350,
      lastChecked: new Date(Date.now() - 3 * 60 * 1000) // 3 minutes ago
    },
    {
      service: 'Analytics Service',
      status: 'Connected',
      latency: 95,
      lastChecked: new Date(Date.now() - 7 * 60 * 1000) // 7 minutes ago
    }
  ]
});

// Initialize mock log data
onMounted(() => {
  // Generate mock log data
  const logTypes = ['error', 'warning', 'info', 'debug'];
  const mockLogs = [];
  
  for (let i = 0; i < 150; i++) {
    const logType = logTypes[Math.floor(Math.random() * logTypes.length)];
    const component = logAnalyzer.components[Math.floor(Math.random() * logAnalyzer.components.length)];
    const timestamp = new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)); // Random time in the last week
    
    const log = {
      timestamp,
      level: logType,
      component,
      message: `${logType.charAt(0).toUpperCase() + logType.slice(1)} message from ${component} component`,
      user: Math.random() > 0.7 ? 'admin@example.com' : (Math.random() > 0.5 ? 'support@example.com' : null),
      sessionId: Math.random() > 0.5 ? `sess_${Math.random().toString(36).substring(2, 10)}` : null,
      details: Math.random() > 0.3 ? {
        requestId: `req_${Math.random().toString(36).substring(2, 10)}`,
        path: `/api/${component.toLowerCase()}/${['get', 'create', 'update', 'delete'][Math.floor(Math.random() * 4)]}`,
        duration: Math.floor(Math.random() * 500)
      } : null,
      stackTrace: logType === 'error' ? `Error: Something went wrong\n    at ${component}Service.processRequest (/${component.toLowerCase()}/service.js:42:15)\n    at async Router.handleRequest (/core/router.js:105:23)` : null
    };
    
    mockLogs.push(log);
  }
  
  logAnalyzer.logs = mockLogs;
  filterLogs();
  
  // Set default dates for log filter (last 7 days)
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 7);
  
  logAnalyzer.startDate = sevenDaysAgo.toISOString().split('T')[0];
  logAnalyzer.endDate = today.toISOString().split('T')[0];
});

// Computed properties
const paginatedLogs = computed(() => {
  const startIndex = (logAnalyzer.currentPage - 1) * logAnalyzer.pageSize;
  const endIndex = startIndex + logAnalyzer.pageSize;
  return logAnalyzer.filteredLogs.slice(startIndex, endIndex);
});

const totalPages = computed(() => {
  return Math.ceil(logAnalyzer.filteredLogs.length / logAnalyzer.pageSize);
});

const paginationStart = computed(() => {
  if (logAnalyzer.filteredLogs.length === 0) return 0;
  return (logAnalyzer.currentPage - 1) * logAnalyzer.pageSize + 1;
});

const paginationEnd = computed(() => {
  if (logAnalyzer.filteredLogs.length === 0) return 0;
  return Math.min(logAnalyzer.currentPage * logAnalyzer.pageSize, logAnalyzer.filteredLogs.length);
});

const visiblePageNumbers = computed(() => {
  const pages = [];
  const maxVisiblePages = 5;
  
  if (totalPages.value <= maxVisiblePages) {
    // Show all pages if there are fewer than maxVisiblePages
    for (let i = 1; i <= totalPages.value; i++) {
      pages.push(i);
    }
  } else {
    // Always show first page
    pages.push(1);
    
    // Calculate range around current page
    let startPage = Math.max(2, logAnalyzer.currentPage - 1);
    let endPage = Math.min(totalPages.value - 1, logAnalyzer.currentPage + 1);
    
    // Adjust if at the beginning
    if (logAnalyzer.currentPage <= 2) {
      endPage = Math.min(totalPages.value - 1, 4);
    }
    
    // Adjust if at the end
    if (logAnalyzer.currentPage >= totalPages.value - 1) {
      startPage = Math.max(2, totalPages.value - 3);
    }
    
    // Add ellipsis if needed
    if (startPage > 2) {
      pages.push('...');
    }
    
    // Add pages in range
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    // Add ellipsis if needed
    if (endPage < totalPages.value - 1) {
      pages.push('...');
    }
    
    // Always show last page
    pages.push(totalPages.value);
  }
  
  return pages;
});

// Methods
function toggleExpand(tool) {
  expanded[tool] = !expanded[tool];
}

function refreshTool(tool) {
  isLoading[tool] = true;
  
  // Simulate API call
  setTimeout(() => {
    lastUpdated[tool] = new Date();
    isLoading[tool] = false;
    
    notificationStore.showNotification({
      title: 'Tool Refreshed',
      message: `${tool.charAt(0).toUpperCase() + tool.slice(1)} data has been refreshed.`,
      type: 'success',
      duration: 3000
    });
  }, 1500);
}

function refreshAllTools() {
  Object.keys(expanded).forEach(tool => {
    refreshTool(tool);
  });
}

function exportDiagnosticReport() {
  notificationStore.showNotification({
    title: 'Report Exported',
    message: 'Diagnostic report has been exported successfully.',
    type: 'success',
    duration: 3000
  });
}

function runFullHealthCheck() {
  isLoading.systemHealth = true;
  
  // Simulate API call
  setTimeout(() => {
    lastUpdated.systemHealth = new Date();
    isLoading.systemHealth = false;
    
    notificationStore.showNotification({
      title: 'Health Check Complete',
      message: 'Full system health check has been completed.',
      type: 'success',
      duration: 3000
    });
  }, 3000);
}

function getHealthColor(value) {
  if (value >= 80) return '#e74c3c'; // Red for high values (bad)
  if (value >= 60) return '#f39c12'; // Orange for medium-high values (warning)
  if (value >= 40) return '#3498db'; // Blue for medium values (ok)
  return '#2ecc71'; // Green for low values (good)
}

function getResponseTimeClass(time) {
  if (time < 100) return 'success';
  if (time < 200) return 'good';
  if (time < 300) return 'warning';
  return 'error';
}

function getPacketLossClass(loss) {
  if (loss < 0.1) return 'success';
  if (loss < 1) return 'good';
  if (loss < 5) return 'warning';
  return 'error';
}

function runPingTest() {
  isLoading.network = true;
  
  // Simulate API call
  setTimeout(() => {
    lastUpdated.network = new Date();
    isLoading.network = false;
    
    notificationStore.showNotification({
      title: 'Ping Test Complete',
      message: 'Ping test has been completed successfully.',
      type: 'success',
      duration: 3000
    });
  }, 2000);
}

function runNetworkDiagnostic() {
  isLoading.network = true;
  
  // Simulate API call
  setTimeout(() => {
    lastUpdated.network = new Date();
    isLoading.network = false;
    
    notificationStore.showNotification({
      title: 'Network Diagnostic Complete',
      message: 'Full network diagnostic has been completed.',
      type: 'success',
      duration: 3000
    });
  }, 4000);
}

function getTrendIcon(trend) {
  if (trend === 'improving') return 'fa-arrow-down';
  if (trend === 'worsening') return 'fa-arrow-up';
  return 'fa-equals';
}

function optimizeDatabase() {
  isLoading.database = true;
  
  // Simulate API call
  setTimeout(() => {
    lastUpdated.database = new Date();
    isLoading.database = false;
    
    notificationStore.showNotification({
      title: 'Database Optimized',
      message: 'Database optimization has been completed successfully.',
      type: 'success',
      duration: 3000
    });
  }, 2500);
}

function analyzeDatabasePerformance() {
  isLoading.database = true;
  
  // Simulate API call
  setTimeout(() => {
    lastUpdated.database = new Date();
    isLoading.database = false;
    
    notificationStore.showNotification({
      title: 'Database Analysis Complete',
      message: 'Full database performance analysis has been completed.',
      type: 'success',
      duration: 3000
    });
  }, 5000);
}

function sendApiRequest() {
  isLoading.apiRequest = true;
  
  // Simulate API call
  setTimeout(() => {
    isLoading.apiRequest = false;
    
    // Mock response
    apiTester.response = {
      status: 200,
      statusText: 'OK',
      time: Math.floor(Math.random() * 200) + 50,
      body: {
        success: true,
        data: {
          id: 12345,
          name: 'Test Response',
          timestamp: new Date().toISOString(),
          items: [
            { id: 1, value: 'Item 1' },
            { id: 2, value: 'Item 2' },
            { id: 3, value: 'Item 3' }
          ]
        },
        meta: {
          page: 1,
          total: 3,
          limit: 10
        }
      },
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': `req_${Math.random().toString(36).substring(2, 10)}`,
        'X-Response-Time': '125ms',
        'Cache-Control': 'no-cache',
        'X-API-Version': '1.0.0'
      }
    };
    
    notificationStore.showNotification({
      title: 'API Request Sent',
      message: `Request to ${apiTester.url} completed with status ${apiTester.response.status}.`,
      type: 'success',
      duration: 3000
    });
  }, 1500);
}

function clearApiForm() {
  apiTester.selectedEndpoint = '';
  apiTester.method = 'GET';
  apiTester.url = '';
  apiTester.headers = `{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_API_KEY"
}`;
  apiTester.body = `{
  "key": "value"
}`;
  apiTester.response = null;
}

function saveApiRequest() {
  notificationStore.showNotification({
    title: 'Request Saved',
    message: 'API request has been saved to your collection.',
    type: 'success',
    duration: 3000
  });
}

function formatJson(json) {
  if (typeof json === 'string') {
    try {
      json = JSON.parse(json);
    } catch (e) {
      return json;
    }
  }
  return JSON.stringify(json, null, 2);
}

function getResponseStatusClass(status) {
  if (status >= 200 && status < 300) return 'success';
  if (status >= 300 && status < 400) return 'info';
  if (status >= 400 && status < 500) return 'warning';
  return 'error';
}

function filterLogs() {
  let filtered = [...logAnalyzer.logs];
  
  // Filter by log type
  if (logAnalyzer.selectedLogType !== 'all') {
    filtered = filtered.filter(log => log.level === logAnalyzer.selectedLogType);
  }
  
  // Filter by component
  if (logAnalyzer.selectedComponent !== 'all') {
    filtered = filtered.filter(log => log.component === logAnalyzer.selectedComponent);
  }
  
  // Filter by search query
  if (logAnalyzer.searchQuery) {
    const query = logAnalyzer.searchQuery.toLowerCase();
    filtered = filtered.filter(log => 
      log.message.toLowerCase().includes(query) || 
      (log.details && JSON.stringify(log.details).toLowerCase().includes(query)) ||
      (log.stackTrace && log.stackTrace.toLowerCase().includes(query))
    );
  }
  
  // Filter by date range
  if (logAnalyzer.startDate) {
    const startDate = new Date(logAnalyzer.startDate);
    startDate.setHours(0, 0, 0, 0);
    filtered = filtered.filter(log => new Date(log.timestamp) >= startDate);
  }
  
  if (logAnalyzer.endDate) {
    const endDate = new Date(logAnalyzer.endDate);
    endDate.setHours(23, 59, 59, 999);
    filtered = filtered.filter(log => new Date(log.timestamp) <= endDate);
  }
  
  // Sort by timestamp (newest first)
  filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  
  logAnalyzer.filteredLogs = filtered;
  logAnalyzer.currentPage = 1; // Reset to first page when filter changes
}

function clearLogSearch() {
  logAnalyzer.searchQuery = '';
  filterLogs();
}

function getLogCountByLevel(level) {
  return logAnalyzer.filteredLogs.filter(log => log.level === level).length;
}

function goToPage(page) {
  if (typeof page === 'number') {
    logAnalyzer.currentPage = page;
  }
}

function handlePageSizeChange() {
  // Recalculate current page to maintain approximate position
  const currentFirstItem = (logAnalyzer.currentPage - 1) * logAnalyzer.pageSize + 1;
  logAnalyzer.currentPage = Math.ceil(currentFirstItem / logAnalyzer.pageSize);
}

function viewLogDetails(log) {
  selectedLog.value = log;
  showLogDetailModal.value = true;
}

function downloadLogs() {
  notificationStore.showNotification({
    title: 'Logs Downloaded',
    message: 'Log data has been downloaded successfully.',
    type: 'success',
    duration: 3000
  });
}

function analyzeLogPatterns() {
  notificationStore.showNotification({
    title: 'Analysis Started',
    message: 'Log pattern analysis has been initiated.',
    type: 'info',
    duration: 3000
  });
  
  // Simulate analysis completion
  setTimeout(() => {
    notificationStore.showNotification({
      title: 'Analysis Complete',
      message: 'Log pattern analysis has been completed.',
      type: 'success',
      duration: 3000
    });
  }, 5000);
}

function testIntegration(id) {
  isLoading.integrationTest = id;
  
  // Simulate API call
  setTimeout(() => {
    isLoading.integrationTest = null;
    
    const integration = integrationData.integrations.find(i => i.id === id);
    
    notificationStore.showNotification({
      title: 'Integration Test Complete',
      message: `Test for ${integration.name} completed successfully.`,
      type: 'success',
      duration: 3000
    });
  }, 2000);
}

function syncIntegration(id) {
  isLoading.integrationSync = id;
  
  // Simulate API call
  setTimeout(() => {
    isLoading.integrationSync = null;
    
    const integration = integrationData.integrations.find(i => i.id === id);
    integration.lastSync = new Date();
    
    notificationStore.showNotification({
      title: 'Integration Synced',
      message: `${integration.name} has been synced successfully.`,
      type: 'success',
      duration: 3000
    });
  }, 3000);
}

function syncAllIntegrations() {
  integrationData.integrations.forEach(integration => {
    syncIntegration(integration.id);
  });
}

function viewIntegrationDetails(integration) {
  selectedIntegration.value = JSON.parse(JSON.stringify(integration)); // Clone to avoid reference issues
  showIntegrationDetailModal.value = true;
  integrationDetailTab.value = 'status';
  isEditingSettings.value = false;
  showApiKey.value = false;
}

function getEventIcon(type) {
  if (type === 'success') return 'fas fa-check-circle';
  if (type === 'warning') return 'fas fa-exclamation-triangle';
  if (type === 'error') return 'fas fa-times-circle';
  return 'fas fa-info-circle'; // info
}

function toggleApiKeyVisibility() {
  showApiKey.value = !showApiKey.value;
}

function startEditingSettings() {
  isEditingSettings.value = true;
}

function cancelEditingSettings() {
  // Reset to original values
  const originalIntegration = integrationData.integrations.find(i => i.id === selectedIntegration.value.id);
  selectedIntegration.value = JSON.parse(JSON.stringify(originalIntegration));
  isEditingSettings.value = false;
  showApiKey.value = false;
}

function saveIntegrationSettings() {
  isEditingSettings.value = false;
  
  // Update the original integration with new settings
  const index = integrationData.integrations.findIndex(i => i.id === selectedIntegration.value.id);
  if (index !== -1) {
    integrationData.integrations[index].settings = selectedIntegration.value.settings;
  }
  
  notificationStore.showNotification({
    title: 'Settings Saved',
    message: `Settings for ${selectedIntegration.value.name} have been saved.`,
    type: 'success',
    duration: 3000
  });
}

function testIntegrationFromModal() {
  testIntegration(selectedIntegration.value.id);
}

function viewIntegrationLogDetails(log) {
  selectedLog.value = log;
  showLogDetailModal.value = true;
}

function createTicketFromLog() {
  closeModal('logDetail');
  
  notificationStore.showNotification({
    title: 'Ticket Created',
    message: 'Support ticket has been created from log entry.',
    type: 'success',
    duration: 3000
  });
}

function closeModal(modal) {
  if (modal === 'logDetail') {
    showLogDetailModal.value = false;
  } else if (modal === 'integrationDetail') {
    showIntegrationDetailModal.value = false;
  }
}

function formatDate(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString();
}

function formatTime(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleTimeString();
}

function formatDateTime(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString();
}

// Database Performance Data
const databaseData = ref({
  queryResponseTime: 45,
  queryResponseTrend: 'improving',
  queryResponseChange: 12,
  connectionPool: {
    used: 24,
    total: 100
  },
  cacheHitRatio: 85,
  cacheHitTrend: 'stable',
  cacheHitChange: 0,
  slowQueries: [
    {
      text: 'SELECT * FROM users JOIN user_preferences ON users.id = user_preferences.user_id WHERE last_login > ?',
      executionTime: 1250,
      frequency: '15/hour',
      lastOccurred: new Date(Date.now() - 15 * 60 * 1000) // 15 minutes ago
    },
    {
      text: 'SELECT campaigns.*, campaign_stats.* FROM campaigns JOIN campaign_stats ON campaigns.id = campaign_stats.campaign_id WHERE campaigns.status = "active" ORDER BY campaign_stats.impressions DESC',
      executionTime: 850,
      frequency: '8/hour',
      lastOccurred: new Date(Date.now() - 25 * 60 * 1000) // 25 minutes ago
    },
    {
      text: 'UPDATE ad_performance SET metrics = ? WHERE ad_id IN (SELECT id FROM ads WHERE campaign_id = ?)',
      executionTime: 750,
      frequency: '20/hour',
      lastOccurred: new Date(Date.now() - 10 * 60 * 1000) // 10 minutes ago
    }
  ]
});

// API Endpoint Tester Data
const apiTester = ref({
  selectedEndpoint: '',
  method: 'GET',
  url: '',
  headers: `{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_API_KEY"
}`,
  body: `{
  "key": "value"
}`,
  response: null,
  activeTab: 'body',
  endpoints: [
    {
      name: 'Get User Profile',
      method: 'GET',
      url: '/api/v1/users/profile'
    },
    {
      name: 'List Campaigns',
      method: 'GET',
      url: '/api/v1/campaigns'
    },
    {
      name: 'Create Campaign',
      method: 'POST',
      url: '/api/v1/campaigns'
    },
    {
      name: 'Update Ad',
      method: 'PUT',
      url: '/api/v1/ads/{id}'
    },
    {
      name: 'Get Analytics',
      method: 'GET',
      url: '/api/v1/analytics/dashboard'
    }
  ]
});

// Log Analyzer Data
const logAnalyzer = ref({
  logs: [],
  filteredLogs: [],
  selectedLogType: 'all',
  selectedComponent: 'all',
  searchQuery: '',
  startDate: '',
  endDate: '',
  currentPage: 1,
  pageSize: 10,
  components: ['API', 'Authentication', 'Database', 'Frontend', 'Campaign', 'Analytics', 'Billing', 'Integration']
});

// Integration Status Data
const integrationData = ref({
  totalCount: 8,
  activeCount: 5,
  warningCount: 2,
  errorCount: 1,
  integrations: [
    {
      id: 1,
      name: 'Google Ads',
      type: 'Advertising',
      status: 'Active',
      lastSync: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      icon: '/icons/google-ads.svg',
      metrics: {
        apiCalls: {
          count: 1245,
          trend: 'up'
        },
        successRate: 99.8,
        responseTime: 145
      },
      recentEvents: [
        {
          type: 'success',
          message: 'Sync completed successfully',
          timestamp: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
        },
        {
          type: 'info',
          message: 'API rate limit at 75%',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
        },
        {
          type: 'warning',
          message: 'Slow response time detected',
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000) // 5 hours ago
        }
      ],
      settings: {
        apiKey: 'gads_api_key_12345',
        endpointUrl: 'https://ads.googleapis.com/api/v10',
        syncFrequency: '60',
        enableNotifications: true,
        enableErrorReporting: true
      },
      logs: [
        {
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          level: 'info',
          message: 'Sync completed successfully',
          details: { itemsProcessed: 1245, errors: 0 }
        },
        {
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          level: 'warning',
          message: 'API rate limit approaching threshold',
          details: { currentUsage: '75%', resetTime: '2023-06-15T15:00:00Z' }
        }
      ]
    }
  ]
});
</script>

<style scoped>
.diagnostic-tools {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-content h1 {
  font-size: 1.8rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.subtitle {
  color: #6c757d;
  margin-top: 5px;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-outline {
  background-color: transparent;
  color: #4c6ef5;
  border: 1px solid #4c6ef5;
}

.btn-outline:hover {
  background-color: #4c6ef5;
  color: white;
}

.btn-icon {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.btn-icon:hover {
  color: #4c6ef5;
  background-color: rgba(76, 110, 245, 0.1);
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.tool-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.tool-card:hover {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.tool-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.tool-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tool-title h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #343a40;
  margin: 0;
}

.tool-icon {
  color: #4c6ef5;
}

.tool-actions {
  display: flex;
  gap: 8px;
}

.tool-content {
  padding: 0;
  max-height: 0;
  overflow: hidden;
  transition: all 0.3s ease;
}

.tool-content.expanded {
  padding: 20px;
  max-height: 2000px;
}

/* System Health Styles */
.health-status {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 15px;
}

.health-item {
  background-color: #f8f9fa;
  border-radius: 6px;
  padding: 15px;
}

.health-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.health-item-name {
  font-weight: 500;
  color: #343a40;
}

.health-status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.health-status-badge.good {
  background-color: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

.health-status-badge.warning {
  background-color: rgba(255, 193, 7, 0.1);
  color: #ffc107;
}

.health-status-badge.critical {
  background-color: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

.health-meter {
  height: 8px;
  background-color: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 10px;
}

.health-meter-fill {
  height: 100%;
  border-radius: 4px;
}

.health-item-details {
  margin-top: 10px;
}

.health-detail {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  margin-bottom: 5px;
}

.health-detail-label {
  color: #6c757d;
}

.health-detail-value {
  font-weight: 500;
  color: #343a40;
}

/* Network Diagnostics Styles */
.network-status {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.network-metric {
  background-color: #f8f9fa;
  border-radius: 6px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.network-metric-value {
  font-size: 1.8rem;
  font-weight: 600;
  color: #343a40;
  margin: 10px 0;
}

.network-metric-label {
  color: #6c757d;
  font-size: 0.9rem;
}

.ping-results {
  margin-top: 20px;
}

.ping-results h3 {
  font-size: 1rem;
  font-weight: 500;
  color: #343a40;
  margin-bottom: 15px;
}

.ping-table {
  width: 100%;
  border-collapse: collapse;
}

.ping-table th,
.ping-table td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

.ping-table th {
  font-weight: 500;
  color: #495057;
  background-color: #f8f9fa;
}

.ping-table tr:last-child td {
  border-bottom: none;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-badge.success {
  background-color: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

.status-badge.good {
  background-color: rgba(23, 162, 184, 0.1);
  color: #17a2b8;
}

.status-badge.warning {
  background-color: rgba(255, 193, 7, 0.1);
  color: #ffc107;
}

.status-badge.error {
  background-color: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

/* Database Performance Styles */
.db-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.db-metric {
  background-color: #f8f9fa;
  border-radius: 6px;
  padding: 15px;
  display: flex;
  flex-direction: column;
}

.db-metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.db-metric-label {
  color: #6c757d;
  font-size: 0.9rem;
}

.db-metric-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: #343a40;
  margin-bottom: 5px;
}

.db-metric-trend {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.85rem;
}

.db-metric-trend.improving {
  color: #28a745;
}

.db-metric-trend.stable {
  color: #17a2b8;
}

.db-metric-trend.worsening {
  color: #dc3545;
}

.query-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
}

.query-table th,
.query-table td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

.query-table th {
  font-weight: 500;
  color: #495057;
  background-color: #f8f9fa;
}

.query-table tr:last-child td {
  border-bottom: none;
}

.query-text {
  font-family: monospace;
  font-size: 0.85rem;
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* API Endpoint Tester Styles */
.api-form {
  display: grid;
  grid-template-columns: 1fr;
  gap: 15px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 500;
  color: #495057;
}

.form-group select,
.form-group input,
.form-group textarea {
  padding: 10px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 0.9rem;
  color: #495057;
  transition: border-color 0.2s ease;
}

.form-group select:focus,
.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #4c6ef5;
}

.form-group textarea {
  min-height: 100px;
  font-family: monospace;
}

.method-url-group {
  display: flex;
  gap: 10px;
}

.method-url-group select {
  width: 100px;
}

.method-url-group input {
  flex: 1;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.api-response {
  margin-top: 20px;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  overflow: hidden;
}

.response-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.response-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.response-time {
  font-size: 0.85rem;
  color: #6c757d;
}

.response-tabs {
  display: flex;
  border-bottom: 1px solid #e9ecef;
}

.response-tab {
  padding: 10px 15px;
  font-size: 0.9rem;
  font-weight: 500;
  color: #6c757d;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
}

.response-tab.active {
  color: #4c6ef5;
  border-bottom-color: #4c6ef5;
}

.response-content {
  padding: 15px;
  max-height: 400px;
  overflow: auto;
}

.response-code {
  font-family: monospace;
  font-size: 0.9rem;
  white-space: pre-wrap;
  color: #212529;
}

/* Log Analyzer Styles */
.log-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.filter-group label {
  font-size: 0.85rem;
  font-weight: 500;
  color: #495057;
}

.filter-group select,
.filter-group input {
  padding: 8px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 0.9rem;
  color: #495057;
  transition: border-color 0.2s ease;
}

.filter-group select:focus,
.filter-group input:focus {
  outline: none;
  border-color: #4c6ef5;
}

.search-group {
  flex: 1;
  min-width: 200px;
  position: relative;
}

.search-group input {
  width: 100%;
  padding-right: 30px;
}

.search-group button {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
}

.log-summary {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  overflow-x: auto;
}

.log-count {
  padding: 10px 15px;
  border-radius: 6px;
  min-width: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.log-count.error {
  background-color: rgba(220, 53, 69, 0.1);
}

.log-count.warning {
  background-color: rgba(255, 193, 7, 0.1);
}

.log-count.info {
  background-color: rgba(23, 162, 184, 0.1);
}

.log-count.debug {
  background-color: rgba(108, 117, 125, 0.1);
}

.log-count-value {
  font-size: 1.5rem;
  font-weight: 600;
}

.log-count-label {
  font-size: 0.85rem;
  font-weight: 500;
}

.log-count.error .log-count-value,
.log-count.error .log-count-label {
  color: #dc3545;
}

.log-count.warning .log-count-value,
.log-count.warning .log-count-label {
  color: #ffc107;
}

.log-count.info .log-count-value,
.log-count.info .log-count-label {
  color: #17a2b8;
}

.log-count.debug .log-count-value,
.log-count.debug .log-count-label {
  color: #6c757d;
}

.log-table-container {
  overflow-x: auto;
}

.log-table {
  width: 100%;
  border-collapse: collapse;
}

.log-table th,
.log-table td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

.log-table th {
  font-weight: 500;
  color: #495057;
  background-color: #f8f9fa;
  position: sticky;
  top: 0;
  z-index: 1;
}

.log-table tr:hover {
  background-color: #f8f9fa;
}

.log-level {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: uppercase;
}

.log-level.error {
  background-color: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

.log-level.warning {
  background-color: rgba(255, 193, 7, 0.1);
  color: #ffc107;
}

.log-level.info {
  background-color: rgba(23, 162, 184, 0.1);
  color: #17a2b8;
}

.log-level.debug {
  background-color: rgba(108, 117, 125, 0.1);
  color: #6c757d;
}

.log-message {
  max-width: 400px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.log-actions {
  display: flex;
  gap: 5px;
}

.log-actions button {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.log-actions button:hover {
  color: #4c6ef5;
  background-color: rgba(76, 110, 245, 0.1);
}

.log-pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding: 10px 0;
}

.pagination-info {
  font-size: 0.9rem;
  color: #6c757d;
}

.pagination-controls {
  display: flex;
  gap: 5px;
  align-items: center;
}

.page-size-control {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-right: 15px;
}

.page-size-control label {
  font-size: 0.9rem;
  color: #6c757d;
}

.page-size-control select {
  padding: 4px 8px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 0.9rem;
  color: #495057;
}

.pagination-button {
  padding: 6px 10px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  background-color: white;
  color: #495057;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-button:hover:not(:disabled) {
  background-color: #e9ecef;
}

.pagination-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-button.active {
  background-color: #4c6ef5;
  color: white;
  border-color: #4c6ef5;
}

/* Integration Status Styles */
.integration-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.integration-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.integration-card:hover {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.integration-header {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px 20px;
  border-bottom: 1px solid #e9ecef;
}

.integration-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.integration-icon.stripe {
  background-color: #6772e5;
  color: white;
}

.integration-icon.mailchimp {
  background-color: #ffe01b;
  color: #241c15;
}

.integration-icon.zendesk {
  background-color: #03363d;
  color: white;
}

.integration-icon.twilio {
  background-color: #f22f46;
  color: white;
}

.integration-info {
  flex: 1;
}

.integration-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: #343a40;
  margin: 0 0 5px 0;
}

.integration-meta {
  display: flex;
  align-items: center;
  gap: 15px;
}

.integration-type {
  font-size: 0.85rem;
  color: #6c757d;
}

.integration-status {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
}

.integration-status.active {
  background-color: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

.integration-status.warning {
  background-color: rgba(255, 193, 7, 0.1);
  color: #ffc107;
}

.integration-status.error {
  background-color: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

.integration-status.inactive {
  background-color: rgba(108, 117, 125, 0.1);
  color: #6c757d;
}

.integration-content {
  padding: 15px 20px;
}

.integration-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 15px;
}

.integration-metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.metric-name {
  font-size: 0.8rem;
  color: #6c757d;
  margin-bottom: 5px;
  text-align: center;
}

.metric-value {
  font-size: 1.2rem;
  font-weight: 600;
  color: #343a40;
}

.integration-events {
  margin-bottom: 15px;
}

.event-title {
  font-size: 0.9rem;
  font-weight: 500;
  color: #495057;
  margin-bottom: 10px;
}

.event-list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 120px;
  overflow-y: auto;
}

.event-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px solid #e9ecef;
  font-size: 0.85rem;
}

.event-item:last-child {
  border-bottom: none;
}

.event-icon {
  font-size: 0.9rem;
}

.event-icon.success {
  color: #28a745;
}

.event-icon.warning {
  color: #ffc107;
}

.event-icon.error {
  color: #dc3545;
}

.event-icon.info {
  color: #17a2b8;
}

.event-message {
  flex: 1;
  color: #495057;
}

.event-time {
  color: #6c757d;
  font-size: 0.8rem;
}

.integration-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #f8f9fa;
  border-top: 1px solid #e9ecef;
}

.last-sync {
  font-size: 0.85rem;
  color: #6c757d;
}

.integration-actions {
  display: flex;
  gap: 8px;
}

.integration-actions button {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-container {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #e9ecef;
}

.modal-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: #343a40;
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  color: #6c757d;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 5px;
  transition: color 0.2s ease;
}

.modal-close:hover {
  color: #dc3545;
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid #e9ecef;
}

/* Log Detail Modal Styles */
.log-detail-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.log-detail-meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.log-detail-level {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: uppercase;
}

.log-detail-timestamp {
  font-size: 0.9rem;
  color: #6c757d;
}

.log-detail-section {
  margin-bottom: 20px;
}

.log-detail-section-title {
  font-size: 1rem;
  font-weight: 500;
  color: #343a40;
  margin-bottom: 10px;
  padding-bottom: 5px;
  border-bottom: 1px solid #e9ecef;
}

.log-detail-message {
  font-size: 1rem;
  color: #212529;
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f8f9fa;
  border-radius: 4px;
  word-break: break-word;
}

.log-detail-info {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
  margin-bottom: 15px;
}

.log-detail-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.log-detail-label {
  font-size: 0.85rem;
  color: #6c757d;
}

.log-detail-value {
  font-size: 0.95rem;
  color: #343a40;
  font-weight: 500;
}

.log-detail-code {
  font-family: monospace;
  font-size: 0.9rem;
  white-space: pre-wrap;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 4px;
  border: 1px solid #e9ecef;
  overflow-x: auto;
  color: #212529;
}

/* Integration Detail Modal Styles */
.integration-detail-tabs {
  display: flex;
  border-bottom: 1px solid #e9ecef;
  margin-bottom: 20px;
}

.integration-detail-tab {
  padding: 10px 15px;
  font-size: 0.95rem;
  font-weight: 500;
  color: #6c757d;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
}

.integration-detail-tab.active {
  color: #4c6ef5;
  border-bottom-color: #4c6ef5;
}

.integration-detail-content {
  display: none;
}

.integration-detail-content.active {
  display: block;
}

.integration-detail-section {
  margin-bottom: 20px;
}

.integration-detail-section-title {
  font-size: 1rem;
  font-weight: 500;
  color: #343a40;
  margin-bottom: 15px;
}

.integration-metrics-detail {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.integration-metric-detail {
  background-color: #f8f9fa;
  border-radius: 6px;
  padding: 15px;
}

.integration-events-detail {
  margin-bottom: 20px;
}

.event-list-detail {
  max-height: none;
}

.settings-form {
  display: grid;
  grid-template-columns: 1fr;
  gap: 15px;
}

.settings-form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.settings-form-group label {
  font-size: 0.9rem;
  font-weight: 500;
  color: #495057;
  display: flex;
  align-items: center;
  gap: 5px;
}

.settings-form-group input,
.settings-form-group select,
.settings-form-group textarea {
  padding: 10px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 0.9rem;
  color: #495057;
  transition: border-color 0.2s ease;
}

.settings-form-group input:focus,
.settings-form-group select:focus,
.settings-form-group textarea:focus {
  outline: none;
  border-color: #4c6ef5;
}

.settings-form-group input[type="checkbox"] {
  width: auto;
  margin-right: 5px;
}

.settings-form-group .checkbox-label {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.api-key-field {
  position: relative;
}

.api-key-field input {
  padding-right: 40px;
}

.toggle-visibility {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
}

.integration-logs {
  margin-top: 20px;
}

.integration-logs-table {
  width: 100%;
  border-collapse: collapse;
}

.integration-logs-table th,
.integration-logs-table td {
  padding: 10px;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

.integration-logs-table th {
  font-weight: 500;
  color: #495057;
  background-color: #f8f9fa;
}

.integration-logs-table tr:hover {
  background-color: #f8f9fa;
}

/* Responsive Styles */
@media (max-width: 768px) {
  .tools-grid {
    grid-template-columns: 1fr;
  }
  
  .health-status,
  .network-status,
  .db-metrics,
  .integration-grid {
    grid-template-columns: 1fr;
  }
  
  .method-url-group {
    flex-direction: column;
  }
  
  .method-url-group select {
    width: 100%;
  }
  
  .log-filters {
    flex-direction: column;
  }
  
  .integration-metrics {
    grid-template-columns: 1fr 1fr;
  }
  
  .modal-container {
    width: 95%;
    max-height: 95vh;
  }
}
</style>,
    {
      id: 2,
      name: 'Facebook Ads',
      type: 'Advertising',
      status: 'Warning',
      lastSync: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      icon: '/icons/facebook-ads.svg',
      metrics: {
        apiCalls: {
          count: 876,
          trend: 'stable'
        },
        successRate: 94.2,
        responseTime: 210
      },
      recentEvents: [
        {
          type: 'warning',
          message: 'Token expiration in 2 days',
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) // 1 hour ago
        },
        {
          type: 'success',
          message: 'Sync completed with warnings',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
        }
      ],
      settings: {
        apiKey: 'fb_ads_token_67890',
        endpointUrl: 'https://graph.facebook.com/v16.0',
        syncFrequency: '30',
        enableNotifications: true,
        enableErrorReporting: true
      },
      logs: [
        {
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
          level: 'warning',
          message: 'Access token will expire in 2 days',
          details: { expirationDate: '2023-06-17T12:00:00Z' }
        },
        {
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          level: 'info',
          message: 'Sync completed with 3 warnings',
          details: { itemsProcessed: 876, warnings: 3, errors: 0 }
        }
      ]
    },
    {
      id: 3,
      name: 'Salesforce',
      type: 'CRM',
      status: 'Error',
      lastSync: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
      icon: '/icons/salesforce.svg',
      metrics: {
        apiCalls: {
          count: 542,
          trend: 'down'
        },
        successRate: 68.5,
        responseTime: 350
      },
      recentEvents: [
        {
          type: 'error',
          message: 'Authentication failed',
          timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000) // 12 hours ago
        },
        {
          type: 'warning',
          message: 'High API latency detected',
          timestamp: new Date(Date.now() - 14 * 60 * 60 * 1000) // 14 hours ago
        }
      ],
      settings: {
        apiKey: 'sf_oauth_token_abcde',
        endpointUrl: 'https://mycompany.salesforce.com/services/data/v56.0',
        syncFrequency: '60',
        enableNotifications: true,
        enableErrorReporting: true
      },
      logs: [
        {
          timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
          level: 'error',
          message: 'Authentication failed: Invalid session ID',
          details: { errorCode: 'INVALID_SESSION_ID', attemptCount: 3 }
        },
        {
          timestamp: new Date(Date.now() - 14 * 60 * 60 * 1000),
          level: 'warning',
          message: 'API response time exceeds threshold',
          details: { averageResponseTime: '350ms', threshold: '250ms' }
        }
      ]
    },
    {
      id: 4,
      name: 'HubSpot',
      type: 'Marketing',
      status: 'Active',
      lastSync: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
      icon: '/icons/hubspot.svg',
      metrics: {
        apiCalls: {
          count: 932,
          trend: 'up'
        },
        successRate: 99.1,
        responseTime: 180
      },
      recentEvents: [
        {
          type: 'success',
          message: 'Sync completed successfully',
          timestamp: new Date(Date.now() - 45 * 60 * 1000) // 45 minutes ago
        },
        {
          type: 'info',
          message: 'New API version available',
          timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000) // 8 hours ago
        }
      ],
      settings: {
        apiKey: 'hs_api_key_12345',
        endpointUrl: 'https://api.hubapi.com/crm/v3',
        syncFrequency: '30',
        enableNotifications: true,
        enableErrorReporting: false
      },
      logs: [
        {
          timestamp: new Date(Date.now() - 45 * 60 * 1000),
          level: 'info',
          message: 'Sync completed successfully',
          details: { itemsProcessed: 932, errors: 0 }
        },
        {
          timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
          level: 'info',
          message: 'New API version v4 is available',
          details: { currentVersion: 'v3', newVersion: 'v4', releaseNotes: 'https://developers.hubspot.com/changelog' }
        }
      ]
    },
    {
      id: 5,
      name: 'Mailchimp',
      type: 'Email Marketing',
      status: 'Active',
      lastSync: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
      icon: '/icons/mailchimp.svg',
      metrics: {
        apiCalls: {
          count: 654,
          trend: 'stable'
        },
        successRate: 99.5,
        responseTime: 120
      },
      recentEvents: [
        {
          type: 'success',
          message: 'Sync completed successfully',
          timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000) // 1.5 hours ago
        },
        {
          type: 'info',
          message: 'Campaign statistics updated',
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
        }
      ],
      settings: {
        apiKey: 'mc_api_key_67890',
        endpointUrl: 'https://us1.api.mailchimp.com/3.0',
        syncFrequency: '60',
        enableNotifications: true,
        enableErrorReporting: true
      },
      logs: [
        {
          timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
          level: 'info',
          message: 'Sync completed successfully',
          details: { itemsProcessed: 654, errors: 0 }
        },
        {
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
          level: 'info',
          message: 'Campaign statistics updated',
          details: { campaigns: 12, subscribers: 8540 }
        }
      ]
    },
    {
      id: 6,
      name: 'Stripe',
      type: 'Payment',
      status: 'Active',
      lastSync: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
      icon: '/icons/stripe.svg',
      metrics: {
        apiCalls: {
          count: 487,
          trend: 'up'
        },
        successRate: 100,
        responseTime: 95
      },
      recentEvents: [
        {
          type: 'success',
          message: 'Webhook received and processed',
          timestamp: new Date(Date.now() - 20 * 60 * 1000) // 20 minutes ago
        },
        {
          type: 'success',
          message: 'Sync completed successfully',
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000) // 1 hour ago
        }
      ],
      settings: {
        apiKey: 'sk_test_stripe123',
        endpointUrl: 'https://api.stripe.com/v1',
        syncFrequency: '15',
        enableNotifications: true,
        enableErrorReporting: true
      },
      logs: [
        {
          timestamp: new Date(Date.now() - 20 * 60 * 1000),
          level: 'info',
          message: 'Webhook received: invoice.payment_succeeded',
          details: { event: 'invoice.payment_succeeded', customerId: 'cus_12345' }
        },
        {
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
          level: 'info',
          message: 'Sync completed successfully',
          details: { itemsProcessed: 487, errors: 0 }
        }
      ]
    },
    {
      id: 7,
      name: 'Zendesk',
      type: 'Support',
      status: 'Warning',
      lastSync: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
      icon: '/icons/zendesk.svg',
      metrics: {
        apiCalls: {
          count: 325,
          trend: 'down'
        },
        successRate: 92.5,
        responseTime: 250
      },
      recentEvents: [
        {
          type: 'warning',
          message: 'Rate limit approaching',
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
        },
        {
          type: 'success',
          message: 'Sync completed with warnings',
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
        }
      ],
      settings: {
        apiKey: 'zendesk_token_12345',
        endpointUrl: 'https://company.zendesk.com/api/v2',
        syncFrequency: '60',
        enableNotifications: true,
        enableErrorReporting: true
      },
      logs: [
        {
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
          level: 'warning',
          message: 'API rate limit at 85%',
          details: { currentUsage: '85%', resetTime: '2023-06-15T18:00:00Z' }
        },
        {
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
          level: 'info',
          message: 'Sync completed with 5 warnings',
          details: { itemsProcessed: 325, warnings: 5, errors: 0 }
        }
      ]
    },
    {
      id: 8,
      name: 'Twilio',
      type: 'Communication',
      status: 'Active',
      lastSync: new Date(Date.now() - 50 * 60 * 1000), // 50 minutes ago
      icon: '/icons/twilio.svg',
      metrics: {
        apiCalls: {
          count: 215,
          trend: 'stable'
        },
        successRate: 99.8,
        responseTime: 110
      },
      recentEvents: [
        {
          type: 'success',
          message: 'Sync completed successfully',
          timestamp: new Date(Date.now() - 50 * 60 * 1000) // 50 minutes ago
        },
        {
          type: 'info',
          message: 'New message logs imported',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
        }
      ],
      settings: {
        apiKey: 'twilio_auth_token_12345',
        endpointUrl: 'https://api.twilio.com/2010-04-01',
        syncFrequency: '30',
        enableNotifications: false,
        enableErrorReporting: true
      },
      logs: [
        {
          timestamp: new Date(Date.now() - 50 * 60 * 1000),
          level: 'info',
          message: 'Sync completed successfully',
          details: { itemsProcessed: 215, errors: 0 }
        },
        {
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
          level: 'info',
          message: 'Imported 45 new message logs',
          details: { messages: 45, calls: 12, media: 8 }
        }
      ]
    }


