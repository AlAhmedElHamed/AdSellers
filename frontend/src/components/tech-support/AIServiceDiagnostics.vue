<template>
  <div class="ai-service-diagnostics">
    <div class="diagnostics-header">
      <h3><i class="fas fa-robot"></i> AI Service Diagnostics</h3>
      <div class="header-actions">
        <button class="btn-primary" @click="runDiagnostics" :disabled="isRunningDiagnostics">
          <i class="fas fa-play"></i> Run Diagnostics
        </button>
        <button class="btn-outline" @click="exportResults" :disabled="!hasResults">
          <i class="fas fa-download"></i> Export Results
        </button>
        <div class="environment-selector">
          <label for="environment">Environment:</label>
          <select id="environment" v-model="selectedEnvironment">
            <option v-for="env in environments" :key="env.id" :value="env.id">{{ env.name }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Service Selection -->
    <div class="service-selection">
      <h4>AI Services</h4>
      <div class="service-grid">
        <div 
          v-for="service in aiServices" 
          :key="service.id"
          class="service-card"
          :class="{ selected: selectedServices.includes(service.id) }"
          @click="toggleService(service.id)"
        >
          <div class="service-icon">
            <i :class="service.icon"></i>
          </div>
          <div class="service-info">
            <div class="service-name">{{ service.name }}</div>
            <div class="service-status" :class="service.status.toLowerCase()">
              <i :class="getStatusIcon(service.status)"></i>
              {{ service.status }}
            </div>
          </div>
          <div class="service-checkbox">
            <input 
              type="checkbox" 
              :checked="selectedServices.includes(service.id)"
              @click.stop
            >
          </div>
        </div>
      </div>
    </div>

    <!-- Diagnostic Options -->
    <div class="diagnostic-options">
      <h4>Diagnostic Options</h4>
      <div class="options-grid">
        <div class="option-group">
          <h5>Test Types</h5>
          <div class="checkbox-group">
            <label v-for="(test, index) in testTypes" :key="index" class="checkbox-label">
              <input type="checkbox" v-model="test.selected">
              <span>{{ test.name }}</span>
              <span class="tooltip" v-if="test.description">
                <i class="fas fa-info-circle"></i>
                <span class="tooltip-text">{{ test.description }}</span>
              </span>
            </label>
          </div>
        </div>

        <div class="option-group">
          <h5>Test Depth</h5>
          <div class="radio-group">
            <label v-for="(depth, index) in testDepths" :key="index" class="radio-label">
              <input type="radio" :value="depth.value" v-model="selectedTestDepth" name="test-depth">
              <span>{{ depth.name }}</span>
              <span class="tooltip">
                <i class="fas fa-info-circle"></i>
                <span class="tooltip-text">{{ depth.description }}</span>
              </span>
            </label>
          </div>
        </div>

        <div class="option-group">
          <h5>Additional Options</h5>
          <div class="checkbox-group">
            <label v-for="(option, index) in additionalOptions" :key="index" class="checkbox-label">
              <input type="checkbox" v-model="option.selected">
              <span>{{ option.name }}</span>
            </label>
          </div>
        </div>

        <div class="option-group">
          <h5>Notification</h5>
          <div class="form-group">
            <label for="notification-email">Email Notification</label>
            <input 
              type="email" 
              id="notification-email" 
              v-model="notificationEmail" 
              placeholder="Enter email for results"
            >
          </div>
        </div>
      </div>
    </div>

    <!-- Results Section -->
    <div class="results-section" v-if="hasResults">
      <div class="results-header">
        <h4>Diagnostic Results</h4>
        <div class="results-meta">
          <span><i class="fas fa-calendar-alt"></i> {{ formatDateTime(diagnosticResults.timestamp) }}</span>
          <span><i class="fas fa-server"></i> {{ getEnvironmentName(diagnosticResults.environment) }}</span>
          <span :class="getOverallHealthClass()">
            <i class="fas fa-heartbeat"></i> Overall Health: {{ diagnosticResults.overallHealth }}%
          </span>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="summary-cards">
        <div class="summary-card" :class="getCountClass(diagnosticResults.criticalCount)">
          <div class="card-count">{{ diagnosticResults.criticalCount }}</div>
          <div class="card-label">Critical Issues</div>
        </div>
        <div class="summary-card" :class="getCountClass(diagnosticResults.warningCount)">
          <div class="card-count">{{ diagnosticResults.warningCount }}</div>
          <div class="card-label">Warnings</div>
        </div>
        <div class="summary-card success">
          <div class="card-count">{{ diagnosticResults.passedCount }}</div>
          <div class="card-label">Tests Passed</div>
        </div>
        <div class="summary-card info">
          <div class="card-count">{{ diagnosticResults.totalTests }}</div>
          <div class="card-label">Total Tests</div>
        </div>
      </div>

      <!-- Service Results -->
      <div class="service-results">
        <div v-for="service in diagnosticResults.services" :key="service.id" class="service-result-card">
          <div class="service-result-header">
            <div class="service-result-title">
              <i :class="service.icon"></i>
              <span>{{ service.name }}</span>
            </div>
            <div class="service-result-status" :class="service.status.toLowerCase()">
              <i :class="getStatusIcon(service.status)"></i>
              {{ service.status }}
            </div>
          </div>

          <div class="service-metrics">
            <div class="metric" v-for="(metric, index) in service.metrics" :key="index">
              <div class="metric-name">{{ metric.name }}</div>
              <div class="metric-value" :class="metric.status.toLowerCase()">{{ metric.value }}</div>
            </div>
          </div>

          <div class="test-results">
            <div 
              v-for="(test, index) in service.tests" 
              :key="index"
              class="test-result"
              :class="test.status.toLowerCase()"
            >
              <div class="test-result-header" @click="toggleTestDetails(service.id, index)">
                <div class="test-name">
                  <i :class="getTestStatusIcon(test.status)"></i>
                  <span>{{ test.name }}</span>
                </div>
                <div class="test-actions">
                  <span class="test-duration">{{ test.duration }}ms</span>
                  <button class="btn-icon">
                    <i class="fas" :class="isTestExpanded(service.id, index) ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
                  </button>
                </div>
              </div>
              <div class="test-details" v-if="isTestExpanded(service.id, index)">
                <div class="test-description">{{ test.description }}</div>
                <div class="test-message" v-if="test.message">{{ test.message }}</div>
                <div class="test-code" v-if="test.code">
                  <pre><code>{{ test.code }}</code></pre>
                </div>
                <div class="test-actions-detail" v-if="test.status !== 'Passed'">
                  <button class="btn-outline" @click="retryTest(service.id, index)">
                    <i class="fas fa-redo"></i> Retry Test
                  </button>
                  <button class="btn-outline" @click="showFixOptions(service.id, index)">
                    <i class="fas fa-wrench"></i> Fix Issue
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="service-actions">
            <button class="btn-outline" @click="retryServiceTests(service.id)">
              <i class="fas fa-redo"></i> Retry All Tests
            </button>
            <button class="btn-outline" @click="showServiceDetails(service.id)">
              <i class="fas fa-info-circle"></i> Service Details
            </button>
          </div>
        </div>
      </div>

      <!-- Recommendations -->
      <div class="recommendations" v-if="diagnosticResults.recommendations.length > 0">
        <h4>Recommendations</h4>
        <div class="recommendations-list">
          <div 
            v-for="(recommendation, index) in diagnosticResults.recommendations" 
            :key="index"
            class="recommendation-item"
            :class="recommendation.priority.toLowerCase()"
          >
            <div class="recommendation-header">
              <div class="recommendation-title">
                <i :class="getRecommendationIcon(recommendation.priority)"></i>
                <span>{{ recommendation.title }}</span>
              </div>
              <div class="recommendation-priority">{{ recommendation.priority }}</div>
            </div>
            <div class="recommendation-body">
              <p>{{ recommendation.description }}</p>
              <div class="recommendation-actions" v-if="recommendation.actions.length > 0">
                <button 
                  v-for="(action, actionIndex) in recommendation.actions" 
                  :key="actionIndex"
                  class="btn-outline"
                  @click="executeRecommendation(index, actionIndex)"
                >
                  <i :class="action.icon"></i> {{ action.label }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div class="loading-state" v-if="isRunningDiagnostics">
      <div class="spinner"></div>
      <p>Running AI Service Diagnostics...</p>
      <div class="progress-bar">
        <div class="progress" :style="{ width: diagnosticProgress + '%' }"></div>
      </div>
      <p class="progress-status">{{ diagnosticStatus }}</p>
    </div>

    <!-- No Results State -->
    <div class="no-results" v-if="!hasResults && !isRunningDiagnostics">
      <i class="fas fa-robot"></i>
      <p>Run diagnostics to check AI service health</p>
      <p class="hint">Select services and options above, then click "Run Diagnostics"</p>
    </div>

    <!-- Service Details Modal -->
    <div class="modal" v-if="showServiceModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>
            <i :class="selectedServiceDetails?.icon"></i>
            {{ selectedServiceDetails?.name }} Details
          </h3>
          <button class="btn-close" @click="showServiceModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="service-details" v-if="selectedServiceDetails">
            <div class="detail-group">
              <h4>Service Information</h4>
              <div class="detail-row">
                <div class="detail-label">Service ID:</div>
                <div class="detail-value">{{ selectedServiceDetails.id }}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Version:</div>
                <div class="detail-value">{{ selectedServiceDetails.version }}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Last Updated:</div>
                <div class="detail-value">{{ formatDateTime(selectedServiceDetails.lastUpdated) }}</div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Status:</div>
                <div class="detail-value" :class="selectedServiceDetails.status.toLowerCase()">
                  {{ selectedServiceDetails.status }}
                </div>
              </div>
              <div class="detail-row">
                <div class="detail-label">Endpoint:</div>
                <div class="detail-value">{{ selectedServiceDetails.endpoint }}</div>
              </div>
            </div>

            <div class="detail-group">
              <h4>Configuration</h4>
              <div class="code-block">
                <pre><code>{{ JSON.stringify(selectedServiceDetails.configuration, null, 2) }}</code></pre>
              </div>
            </div>

            <div class="detail-group">
              <h4>Dependencies</h4>
              <div class="dependencies-list">
                <div 
                  v-for="(dependency, index) in selectedServiceDetails.dependencies" 
                  :key="index"
                  class="dependency-item"
                >
                  <div class="dependency-name">{{ dependency.name }}</div>
                  <div class="dependency-version">v{{ dependency.version }}</div>
                  <div class="dependency-status" :class="dependency.status.toLowerCase()">
                    <i :class="getStatusIcon(dependency.status)"></i>
                    {{ dependency.status }}
                  </div>
                </div>
              </div>
            </div>

            <div class="detail-group">
              <h4>Recent Logs</h4>
              <div class="logs-container">
                <div 
                  v-for="(log, index) in selectedServiceDetails.logs" 
                  :key="index"
                  class="log-entry"
                  :class="log.level.toLowerCase()"
                >
                  <div class="log-timestamp">{{ formatDateTime(log.timestamp) }}</div>
                  <div class="log-level">{{ log.level }}</div>
                  <div class="log-message">{{ log.message }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-outline" @click="restartService(selectedServiceDetails?.id)">
            <i class="fas fa-redo"></i> Restart Service
          </button>
          <button class="btn-outline" @click="viewServiceLogs(selectedServiceDetails?.id)">
            <i class="fas fa-file-alt"></i> View Full Logs
          </button>
          <button class="btn-secondary" @click="showServiceModal = false">Close</button>
        </div>
      </div>
    </div>

    <!-- Fix Options Modal -->
    <div class="modal" v-if="showFixModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3><i class="fas fa-wrench"></i> Fix Options</h3>
          <button class="btn-close" @click="showFixModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="fix-options" v-if="selectedFixOptions">
            <div class="fix-issue">
              <h4>Issue</h4>
              <p>{{ selectedFixOptions.issue }}</p>
            </div>

            <div class="fix-actions">
              <h4>Available Actions</h4>
              <div class="fix-action-list">
                <div 
                  v-for="(action, index) in selectedFixOptions.actions" 
                  :key="index"
                  class="fix-action-item"
                >
                  <div class="fix-action-header">
                    <div class="fix-action-title">
                      <i :class="action.icon"></i>
                      <span>{{ action.title }}</span>
                    </div>
                    <div class="fix-action-complexity" :class="action.complexity.toLowerCase()">
                      {{ action.complexity }}
                    </div>
                  </div>
                  <div class="fix-action-description">{{ action.description }}</div>
                  <button class="btn-primary" @click="applyFix(index)">
                    <i class="fas fa-check"></i> Apply This Fix
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showFixModal = false">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';

export default {
  name: 'AIServiceDiagnostics',
  setup() {
    // State
    const isRunningDiagnostics = ref(false);
    const hasResults = ref(false);
    const diagnosticProgress = ref(0);
    const diagnosticStatus = ref('');
    const selectedEnvironment = ref('prod');
    const selectedServices = ref([]);
    const selectedTestDepth = ref('standard');
    const notificationEmail = ref('');
    const showServiceModal = ref(false);
    const showFixModal = ref(false);
    const selectedServiceDetails = ref(null);
    const selectedFixOptions = ref(null);
    const expandedTests = reactive({});

    // Environments
    const environments = [
      { id: 'prod', name: 'Production' },
      { id: 'staging', name: 'Staging' },
      { id: 'dev', name: 'Development' },
      { id: 'local', name: 'Local' }
    ];

    // AI Services
    const aiServices = [
      { 
        id: 'nlp-engine', 
        name: 'NLP Engine', 
        icon: 'fas fa-language', 
        status: 'Operational',
        description: 'Natural Language Processing service for text analysis and understanding'
      },
      { 
        id: 'recommendation-engine', 
        name: 'Recommendation Engine', 
        icon: 'fas fa-lightbulb', 
        status: 'Degraded',
        description: 'AI-powered recommendation system for personalized content'
      },
      { 
        id: 'image-recognition', 
        name: 'Image Recognition', 
        icon: 'fas fa-image', 
        status: 'Operational',
        description: 'Computer vision service for image analysis and object detection'
      },
      { 
        id: 'chatbot', 
        name: 'Chatbot Service', 
        icon: 'fas fa-comment-dots', 
        status: 'Operational',
        description: 'Conversational AI service for automated customer interactions'
      },
      { 
        id: 'sentiment-analysis', 
        name: 'Sentiment Analysis', 
        icon: 'fas fa-smile', 
        status: 'Operational',
        description: 'Text analysis service for detecting sentiment and emotions'
      },
      { 
        id: 'fraud-detection', 
        name: 'Fraud Detection', 
        icon: 'fas fa-shield-alt', 
        status: 'Critical',
        description: 'AI system for detecting fraudulent activities and transactions'
      },
      { 
        id: 'content-moderation', 
        name: 'Content Moderation', 
        icon: 'fas fa-filter', 
        status: 'Operational',
        description: 'AI service for detecting and filtering inappropriate content'
      },
      { 
        id: 'speech-recognition', 
        name: 'Speech Recognition', 
        icon: 'fas fa-microphone', 
        status: 'Operational',
        description: 'Voice-to-text conversion service using deep learning'
      }
    ];

    // Test Types
    const testTypes = [
      { name: 'Connectivity', selected: true, description: 'Tests network connectivity to AI services' },
      { name: 'Authentication', selected: true, description: 'Verifies authentication mechanisms are working properly' },
      { name: 'API Endpoints', selected: true, description: 'Tests all API endpoints for proper responses' },
      { name: 'Performance', selected: true, description: 'Measures response times and throughput' },
      { name: 'Data Processing', selected: true, description: 'Tests data processing capabilities with sample data' },
      { name: 'Error Handling', selected: true, description: 'Verifies proper error handling and reporting' },
      { name: 'Security', selected: false, description: 'Tests for common security vulnerabilities' },
      { name: 'Integration', selected: false, description: 'Tests integration with other system components' }
    ];

    // Test Depths
    const testDepths = [
      { 
        name: 'Basic', 
        value: 'basic', 
        description: 'Quick tests that verify basic functionality (30 seconds)' 
      },
      { 
        name: 'Standard', 
        value: 'standard', 
        description: 'Comprehensive tests that verify all core functionality (1-2 minutes)' 
      },
      { 
        name: 'Advanced', 
        value: 'advanced', 
        description: 'In-depth tests including edge cases and stress testing (3-5 minutes)' 
      }
    ];

    // Additional Options
    const additionalOptions = [
      { name: 'Include Detailed Logs', selected: true },
      { name: 'Test with Sample Data', selected: true },
      { name: 'Verify Model Versions', selected: true },
      { name: 'Check Resource Usage', selected: false },
      { name: 'Validate Configuration', selected: true }
    ];

    // Diagnostic Results (mock data)
    const diagnosticResults = reactive({
      timestamp: null,
      environment: '',
      overallHealth: 0,
      criticalCount: 0,
      warningCount: 0,
      passedCount: 0,
      totalTests: 0,
      services: [],
      recommendations: []
    });

    // Methods
    const toggleService = (serviceId) => {
      const index = selectedServices.value.indexOf(serviceId);
      if (index === -1) {
        selectedServices.value.push(serviceId);
      } else {
        selectedServices.value.splice(index, 1);
      }
    };

    const runDiagnostics = () => {
      if (selectedServices.value.length === 0) {
        alert('Please select at least one AI service to diagnose');
        return;
      }

      isRunningDiagnostics.value = true;
      diagnosticProgress.value = 0;
      diagnosticStatus.value = 'Initializing diagnostics...';
      
      // Simulate diagnostic progress
      const interval = setInterval(() => {
        if (diagnosticProgress.value < 100) {
          diagnosticProgress.value += 2;
          
          if (diagnosticProgress.value < 20) {
            diagnosticStatus.value = 'Connecting to AI services...';
          } else if (diagnosticProgress.value < 40) {
            diagnosticStatus.value = 'Testing API endpoints...';
          } else if (diagnosticProgress.value < 60) {
            diagnosticStatus.value = 'Analyzing performance metrics...';
          } else if (diagnosticProgress.value < 80) {
            diagnosticStatus.value = 'Validating data processing...';
          } else {
            diagnosticStatus.value = 'Generating recommendations...';
          }
        } else {
          clearInterval(interval);
          isRunningDiagnostics.value = false;
          hasResults.value = true;
          generateMockResults();
        }
      }, 100);
    };

    const generateMockResults = () => {
      // Reset results
      diagnosticResults.timestamp = new Date();
      diagnosticResults.environment = selectedEnvironment.value;
      diagnosticResults.services = [];
      diagnosticResults.recommendations = [];
      
      let criticalCount = 0;
      let warningCount = 0;
      let passedCount = 0;
      let totalTests = 0;
      
      // Generate results for selected services
      selectedServices.value.forEach(serviceId => {
        const service = aiServices.find(s => s.id === serviceId);
        if (!service) return;
        
        const serviceTests = generateMockTests(service);
        const serviceMetrics = generateMockMetrics(service);
        
        // Count test results
        serviceTests.forEach(test => {
          if (test.status === 'Passed') passedCount++;
          else if (test.status === 'Warning') warningCount++;
          else if (test.status === 'Failed') criticalCount++;
          totalTests++;
        });
        
        // Determine service status based on tests
        let serviceStatus = 'Operational';
        if (serviceTests.some(t => t.status === 'Failed')) {
          serviceStatus = 'Critical';
        } else if (serviceTests.some(t => t.status === 'Warning')) {
          serviceStatus = 'Degraded';
        }
        
        diagnosticResults.services.push({
          id: service.id,
          name: service.name,
          icon: service.icon,
          status: serviceStatus,
          tests: serviceTests,
          metrics: serviceMetrics
        });
      });
      
      // Generate recommendations based on test results
      if (criticalCount > 0 || warningCount > 0) {
        diagnosticResults.recommendations = generateMockRecommendations();
      }
      
      // Update summary counts
      diagnosticResults.criticalCount = criticalCount;
      diagnosticResults.warningCount = warningCount;
      diagnosticResults.passedCount = passedCount;
      diagnosticResults.totalTests = totalTests;
      
      // Calculate overall health percentage
      diagnosticResults.overallHealth = Math.round((passedCount / totalTests) * 100);
    };

    const generateMockTests = (service) => {
      const tests = [];
      const testCategories = testTypes.filter(t => t.selected).map(t => t.name);
      
      testCategories.forEach(category => {
        // Determine test status based on service status and some randomness
        let status = 'Passed';
        if (service.status === 'Critical' && Math.random() < 0.7) {
          status = 'Failed';
        } else if (service.status === 'Degraded' && Math.random() < 0.5) {
          status = 'Warning';
        } else if (Math.random() < 0.1) {
          status = 'Warning';
        }
        
        // Generate random duration based on test depth
        const durationBase = selectedTestDepth.value === 'basic' ? 50 : 
                            selectedTestDepth.value === 'standard' ? 150 : 300;
        const duration = durationBase + Math.floor(Math.random() * durationBase);
        
        // Generate test details
        const test = {
          name: `${category} Test`,
          status: status,
          duration: duration,
          description: `Tests ${category.toLowerCase()} for ${service.name}`,
          message: ''
        };
        
        // Add failure or warning messages for non-passing tests
        if (status === 'Failed') {
          test.message = generateFailureMessage(category, service);
          test.code = generateSampleCode(category, service);
        } else if (status === 'Warning') {
          test.message = generateWarningMessage(category, service);
        }
        
        tests.push(test);
      });
      
      return tests;
    };

    const generateMockMetrics = (service) => {
      // Generate random metrics based on service status
      const metrics = [
        {
          name: 'Response Time',
          value: service.status === 'Critical' ? '1250ms' : 
                 service.status === 'Degraded' ? '850ms' : '320ms',
          status: service.status === 'Critical' ? 'Critical' : 
                  service.status === 'Degraded' ? 'Warning' : 'Good'
        },
        {
          name: 'Success Rate',
          value: service.status === 'Critical' ? '78.5%' : 
                 service.status === 'Degraded' ? '92.3%' : '99.8%',
          status: service.status === 'Critical' ? 'Critical' : 
                  service.status === 'Degraded' ? 'Warning' : 'Good'
        },
        {
          name: 'Throughput',
          value: service.status === 'Critical' ? '45 req/s' : 
                 service.status === 'Degraded' ? '78 req/s' : '120 req/s',
          status: service.status === 'Critical' ? 'Critical' : 
                  service.status === 'Degraded' ? 'Warning' : 'Good'
        },
        {
          name: 'Error Rate',
          value: service.status === 'Critical' ? '21.5%' : 
                 service.status === 'Degraded' ? '7.7%' : '0.2%',
          status: service.status === 'Critical' ? 'Critical' : 
                  service.status === 'Degraded' ? 'Warning' : 'Good'
        }
      ];
      
      return metrics;
    };

    const generateMockRecommendations = () => {
      const recommendations = [];
      
      // Add recommendations based on failed tests
      diagnosticResults.services.forEach(service => {
        const failedTests = service.tests.filter(t => t.status === 'Failed');
        const warningTests = service.tests.filter(t => t.status === 'Warning');
        
        failedTests.forEach(test => {
          recommendations.push({
            title: `Fix ${test.name} for ${service.name}`,
            description: `${test.message} This is affecting overall system performance and reliability.`,
            priority: 'High',
            actions: [
              {
                label: 'Restart Service',
                icon: 'fas fa-redo',
                action: 'restart'
              },
              {
                label: 'Apply Patch',
                icon: 'fas fa-wrench',
                action: 'patch'
              },
              {
                label: 'View Documentation',
                icon: 'fas fa-book',
                action: 'docs'
              }
            ]
          });
        });
        
        if (warningTests.length > 0) {
          recommendations.push({
            title: `Optimize ${service.name} Performance`,
            description: `${service.name} is showing degraded performance. Consider optimizing configuration and resource allocation.`,
            priority: 'Medium',
            actions: [
              {
                label: 'Optimize Configuration',
                icon: 'fas fa-sliders-h',
                action: 'optimize'
              },
              {
                label: 'Scale Resources',
                icon: 'fas fa-server',
                action: 'scale'
              }
            ]
          });
        }
      });
      
      // Add general recommendations if needed
      if (recommendations.length === 0 && diagnosticResults.warningCount > 0) {
        recommendations.push({
          title: 'General System Optimization',
          description: 'Several AI services are showing minor performance issues. Consider a general system optimization.',
          priority: 'Low',
          actions: [
            {
              label: 'Run Optimization',
              icon: 'fas fa-magic',
              action: 'optimize'
            },
            {
              label: 'Schedule Maintenance',
              icon: 'fas fa-calendar-check',
              action: 'schedule'
            }
          ]
        });
      }
      
      return recommendations;
    };

    const generateFailureMessage = (category, service) => {
      const messages = {
        'Connectivity': `Unable to establish connection to ${service.name} endpoint. Connection timeout after 30 seconds.`,
        'Authentication': `Authentication failed for ${service.name}. Invalid credentials or expired token.`,
        'API Endpoints': `Multiple API endpoints for ${service.name} are returning 5xx errors.`,
        'Performance': `${service.name} response time exceeds threshold (1250ms > 500ms).`,
        'Data Processing': `${service.name} failed to process test data. Error in data transformation pipeline.`,
        'Error Handling': `${service.name} is not properly handling error conditions, causing cascading failures.`,
        'Security': `Security vulnerability detected in ${service.name} API. Potential data exposure risk.`,
        'Integration': `${service.name} integration with dependent services is failing.`
      };
      
      return messages[category] || `${category} test failed for ${service.name}.`;
    };

    const generateWarningMessage = (category, service) => {
      const messages = {
        'Connectivity': `Intermittent connection issues detected with ${service.name}. 15% packet loss observed.`,
        'Authentication': `${service.name} authentication is working but token refresh mechanism is slow.`,
        'API Endpoints': `Some ${service.name} API endpoints have high latency (>800ms).`,
        'Performance': `${service.name} performance is degraded. Response time: 850ms (threshold: 500ms).`,
        'Data Processing': `${service.name} occasionally produces inconsistent results with certain data patterns.`,
        'Error Handling': `${service.name} error reporting is incomplete, missing stack traces for debugging.`,
        'Security': `${service.name} security configuration could be improved. Using deprecated encryption methods.`,
        'Integration': `${service.name} integration occasionally times out when system load is high.`
      };
      
      return messages[category] || `${category} test shows warnings for ${service.name}.`;
    };

    const generateSampleCode = (category, service) => {
      if (category === 'API Endpoints') {
        return `// Failed request to ${service.name} API
const response = await fetch('https://api.example.com/${service.id}/process', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer ${service.id}_token', 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: 'test_query' })
});

// Response status: 503 Service Unavailable
// Response body: { "error": "Service temporarily unavailable" }`;
      }
      
      if (category === 'Authentication') {
        return `// Authentication failure
const authResponse = await fetch('https://api.example.com/auth', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    service: '${service.id}',
    apiKey: '********'
  })
});

// Response status: 401 Unauthorized
// Response body: { "error": "Invalid API key or expired token" }`;
      }
      
      return null;
    };

    const exportResults = () => {
      // In a real app, this would generate and download a report
      alert('Exporting diagnostic results');
    };

    const toggleTestDetails = (serviceId, testIndex) => {
      if (!expandedTests[serviceId]) {
        expandedTests[serviceId] = {};
      }
      
      expandedTests[serviceId][testIndex] = !expandedTests[serviceId][testIndex];
    };

    const isTestExpanded = (serviceId, testIndex) => {
      return expandedTests[serviceId] && expandedTests[serviceId][testIndex];
    };

    const retryTest = (serviceId, testIndex) => {
      // In a real app, this would re-run the specific test
      alert(`Retrying test for ${serviceId}`);
      
      // Simulate test passing after retry
      const serviceIndex = diagnosticResults.services.findIndex(s => s.id === serviceId);
      if (serviceIndex !== -1) {
        const test = diagnosticResults.services[serviceIndex].tests[testIndex];
        if (test) {
          // 50% chance of test passing after retry
          if (Math.random() > 0.5) {
            test.status = 'Passed';
            test.message = 'Test passed after retry';
            test.code = null;
            
            // Update counts
            if (test.status === 'Failed') diagnosticResults.criticalCount--;
            else if (test.status === 'Warning') diagnosticResults.warningCount--;
            diagnosticResults.passedCount++;
            
            // Recalculate overall health
            diagnosticResults.overallHealth = Math.round(
              (diagnosticResults.passedCount / diagnosticResults.totalTests) * 100
            );
            
            // Update service status if needed
            updateServiceStatus(serviceIndex);
          }
        }
      }
    };

    const retryServiceTests = (serviceId) => {
      // In a real app, this would re-run all tests for the service
      alert(`Retrying all tests for ${serviceId}`);
      
      // Simulate some tests passing after retry
      const serviceIndex = diagnosticResults.services.findIndex(s => s.id === serviceId);
      if (serviceIndex !== -1) {
        const service = diagnosticResults.services[serviceIndex];
        
        service.tests.forEach((test, index) => {
          if (test.status !== 'Passed' && Math.random() > 0.3) {
            // Update counts
            if (test.status === 'Failed') diagnosticResults.criticalCount--;
            else if (test.status === 'Warning') diagnosticResults.warningCount--;
            diagnosticResults.passedCount++;
            
            // Update test
            test.status = 'Passed';
            test.message = 'Test passed after retry';
            test.code = null;
          }
        });
        
        // Recalculate overall health
        diagnosticResults.overallHealth = Math.round(
          (diagnosticResults.passedCount / diagnosticResults.totalTests) * 100
        );
        
        // Update service status
        updateServiceStatus(serviceIndex);
      }
    };

    const updateServiceStatus = (serviceIndex) => {
      const service = diagnosticResults.services[serviceIndex];
      
      if (service.tests.some(t => t.status === 'Failed')) {
        service.status = 'Critical';
      } else if (service.tests.some(t => t.status === 'Warning')) {
        service.status = 'Degraded';
      } else {
        service.status = 'Operational';
      }
      
      // Update metrics based on new status
      service.metrics = generateMockMetrics({ status: service.status });
    };

    const showServiceDetails = (serviceId) => {
      const service = aiServices.find(s => s.id === serviceId);
      if (!service) return;
      
      // Generate detailed service information
      selectedServiceDetails.value = {
        ...service,
        version: '2.4.1',
        lastUpdated: new Date(Date.now() - Math.random() * 30 * 86400000), // Random date in last 30 days
        endpoint: `https://api.example.com/ai-services/${serviceId}`,
        configuration: {
          model: `${serviceId}-model-v3`,
          maxConcurrentRequests: 100,
          timeout: 5000,
          cacheEnabled: true,
          retryPolicy: {
            maxRetries: 3,
            backoffFactor: 1.5
          },
          resourceLimits: {
            cpu: '2 cores',
            memory: '4 GB',
            storage: '20 GB'
          }
        },
        dependencies: [
          { name: 'TensorFlow', version: '2.8.0', status: 'Operational' },
          { name: 'CUDA', version: '11.2', status: 'Operational' },
          { name: 'Redis Cache', version: '6.2.5', status: service.status === 'Critical' ? 'Critical' : 'Operational' },
          { name: 'Data Processing Pipeline', version: '1.5.2', status: service.status === 'Degraded' ? 'Degraded' : 'Operational' }
        ],
        logs: generateMockLogs(service)
      };
      
      showServiceModal.value = true;
    };

    const generateMockLogs = (service) => {
      const logs = [];
      const now = new Date();
      const logCount = 10;
      
      for (let i = 0; i < logCount; i++) {
        const timestamp = new Date(now.getTime() - (i * 60000)); // Each log 1 minute apart
        let level = 'INFO';
        let message = `${service.name} processed request successfully in 325ms`;
        
        // Add some warnings and errors based on service status
        if (service.status === 'Critical' && i < 3) {
          level = 'ERROR';
          message = `Failed to process request: Connection timeout to dependency service`;
        } else if (service.status === 'Degraded' && i < 2) {
          level = 'WARNING';
          message = `High latency detected: Request took 950ms to process (threshold: 500ms)`;
        } else if (i === 4) {
          level = 'DEBUG';
          message = `Request parameters: {"query": "sample_data", "options": {"language": "en", "confidence": 0.8}}`;
        }
        
        logs.push({
          timestamp,
          level,
          message
        });
      }
      
      return logs;
    };

    const restartService = (serviceId) => {
      // In a real app, this would restart the service
      alert(`Restarting ${serviceId} service`);
      
      // Simulate service restarting and fixing some issues
      const serviceIndex = diagnosticResults.services.findIndex(s => s.id === serviceId);
      if (serviceIndex !== -1) {
        const service = diagnosticResults.services[serviceIndex];
        
        // 70% chance of service improving after restart
        if (Math.random() < 0.7) {
          if (service.status === 'Critical') {
            service.status = 'Degraded';
          } else if (service.status === 'Degraded') {
            service.status = 'Operational';
          }
          
          // Update some tests to reflect improvement
          service.tests.forEach(test => {
            if (test.status === 'Failed' && Math.random() < 0.7) {
              test.status = 'Warning';
              test.message = 'Issue partially resolved after service restart';
              diagnosticResults.criticalCount--;
              diagnosticResults.warningCount++;
            } else if (test.status === 'Warning' && Math.random() < 0.5) {
              test.status = 'Passed';
              test.message = '';
              diagnosticResults.warningCount--;
              diagnosticResults.passedCount++;
            }
          });
          
          // Update metrics
          service.metrics = generateMockMetrics({ status: service.status });
          
          // Recalculate overall health
          diagnosticResults.overallHealth = Math.round(
            (diagnosticResults.passedCount / diagnosticResults.totalTests) * 100
          );
        }
      }
      
      // Close modal
      showServiceModal.value = false;
    };

    const viewServiceLogs = (serviceId) => {
      // In a real app, this would open a detailed logs view
      alert(`Viewing full logs for ${serviceId}`);
    };

    const showFixOptions = (serviceId, testIndex) => {
      const serviceIndex = diagnosticResults.services.findIndex(s => s.id === serviceId);
      if (serviceIndex === -1) return;
      
      const test = diagnosticResults.services[serviceIndex].tests[testIndex];
      if (!test) return;
      
      // Generate fix options based on the test
      selectedFixOptions.value = {
        issue: test.message,
        actions: [
          {
            title: 'Restart Service',
            icon: 'fas fa-redo',
            description: 'Restart the service to clear any temporary issues or stale connections.',
            complexity: 'Simple'
          },
          {
            title: 'Apply Configuration Fix',
            icon: 'fas fa-sliders-h',
            description: 'Apply optimized configuration settings to resolve performance issues.',
            complexity: 'Moderate'
          },
          {
            title: 'Update Dependencies',
            icon: 'fas fa-sync',
            description: 'Update service dependencies to latest compatible versions.',
            complexity: 'Complex'
          }
        ]
      };
      
      // Add specific actions based on test category
      if (test.name.includes('API Endpoints')) {
        selectedFixOptions.value.actions.push({
          title: 'Deploy API Hotfix',
          icon: 'fas fa-code',
          description: 'Deploy emergency hotfix to resolve API endpoint issues.',
          complexity: 'Complex'
        });
      } else if (test.name.includes('Performance')) {
        selectedFixOptions.value.actions.push({
          title: 'Scale Resources',
          icon: 'fas fa-server',
          description: 'Increase allocated resources to improve performance.',
          complexity: 'Moderate'
        });
      }
      
      showFixModal.value = true;
    };

    const applyFix = (actionIndex) => {
      // In a real app, this would apply the selected fix
      alert(`Applying fix: ${selectedFixOptions.value.actions[actionIndex].title}`);
      
      // Simulate fix being applied
      // 80% chance of simple fixes working, 60% for moderate, 40% for complex
      const complexity = selectedFixOptions.value.actions[actionIndex].complexity;
      const successChance = complexity === 'Simple' ? 0.8 : 
                           complexity === 'Moderate' ? 0.6 : 0.4;
      
      if (Math.random() < successChance) {
        alert('Fix applied successfully!');
        
        // Refresh diagnostics to show improvements
        runDiagnostics();
      } else {
        alert('Fix application failed. Please try another approach.');
      }
      
      showFixModal.value = false;
    };

    const executeRecommendation = (recommendationIndex, actionIndex) => {
      const recommendation = diagnosticResults.recommendations[recommendationIndex];
      const action = recommendation.actions[actionIndex];
      
      // In a real app, this would execute the recommended action
      alert(`Executing recommendation: ${recommendation.title} - ${action.label}`);
      
      // Simulate action being taken
      if (action.action === 'restart') {
        // Find affected services and restart them
        const affectedServices = diagnosticResults.services.filter(s => 
          recommendation.title.includes(s.name)
        );
        
        affectedServices.forEach(service => {
          restartService(service.id);
        });
      } else if (action.action === 'optimize' || action.action === 'patch') {
        // Simulate optimization or patch
        alert('Applying system optimization...');
        setTimeout(() => {
          alert('Optimization complete. Running diagnostics again...');
          runDiagnostics();
        }, 1500);
      }
    };

    // Helper functions
    const getStatusIcon = (status) => {
      const icons = {
        'Operational': 'fas fa-check-circle',
        'Degraded': 'fas fa-exclamation-triangle',
        'Critical': 'fas fa-times-circle'
      };
      
      return icons[status] || 'fas fa-question-circle';
    };

    const getTestStatusIcon = (status) => {
      const icons = {
        'Passed': 'fas fa-check-circle',
        'Warning': 'fas fa-exclamation-triangle',
        'Failed': 'fas fa-times-circle'
      };
      
      return icons[status] || 'fas fa-question-circle';
    };

    const getRecommendationIcon = (priority) => {
      const icons = {
        'High': 'fas fa-exclamation-circle',
        'Medium': 'fas fa-exclamation-triangle',
        'Low': 'fas fa-info-circle'
      };
      
      return icons[priority] || 'fas fa-info-circle';
    };

    const getEnvironmentName = (envId) => {
      const env = environments.find(e => e.id === envId);
      return env ? env.name : envId;
    };

    const getOverallHealthClass = () => {
      const health = diagnosticResults.overallHealth;
      if (health >= 90) return 'excellent';
      if (health >= 75) return 'good';
      if (health >= 50) return 'fair';
      return 'poor';
    };

    const getCountClass = (count) => {
      if (count === 0) return 'success';
      if (count <= 2) return 'warning';
      return 'danger';
    };

    const formatDateTime = (date) => {
      if (!date) return 'N/A';
      return new Date(date).toLocaleString();
    };

    onMounted(() => {
      // Initialize with some default selected services
      selectedServices.value = ['nlp-engine', 'recommendation-engine', 'chatbot'];
    });

    return {
      isRunningDiagnostics,
      hasResults,
      diagnosticProgress,
      diagnosticStatus,
      selectedEnvironment,
      selectedServices,
      selectedTestDepth,
      notificationEmail,
      showServiceModal,
      showFixModal,
      selectedServiceDetails,
      selectedFixOptions,
      environments,
      aiServices,
      testTypes,
      testDepths,
      additionalOptions,
      diagnosticResults,
      toggleService,
      runDiagnostics,
      exportResults,
      toggleTestDetails,
      isTestExpanded,
      retryTest,
      retryServiceTests,
      showServiceDetails,
      restartService,
      viewServiceLogs,
      showFixOptions,
      applyFix,
      executeRecommendation,
      getStatusIcon,
      getTestStatusIcon,
      getRecommendationIcon,
      getEnvironmentName,
      getOverallHealthClass,
      getCountClass,
      formatDateTime
    };
  }
};
</script>

<style scoped>
.ai-service-diagnostics {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 20px;
  height: 100%;
  overflow: auto;
}

.diagnostics-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.diagnostics-header h3 {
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
  align-items: center;
}

.environment-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #f5f5f5;
  padding: 6px 12px;
  border-radius: 4px;
}

.environment-selector label {
  font-size: 14px;
  color: #666;
}

.environment-selector select {
  border: none;
  background: transparent;
  font-size: 14px;
  color: #333;
  padding: 0;
  cursor: pointer;
}

/* Service Selection */
.service-selection h4,
.diagnostic-options h4,
.results-section h4 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #333;
}

.service-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
}

.service-card {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.service-card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.service-card.selected {
  border-color: #0066cc;
  background-color: rgba(0, 102, 204, 0.05);
}

.service-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: #0066cc;
}

.service-info {
  flex: 1;
}

.service-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.service-status {
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.service-status.operational {
  color: #34A853;
}

.service-status.degraded {
  color: #FBBC05;
}

.service-status.critical {
  color: #EA4335;
}

.service-checkbox {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Diagnostic Options */
.diagnostic-options {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.options-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 24px;
}

.option-group h5 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #333;
}

.checkbox-group,
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.checkbox-label,
.radio-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
}

.tooltip {
  position: relative;
  display: inline-block;
  color: #666;
}

.tooltip-text {
  visibility: hidden;
  width: 200px;
  background-color: #333;
  color: white;
  text-align: center;
  border-radius: 4px;
  padding: 8px;
  position: absolute;
  z-index: 1;
  bottom: 125%;
  left: 50%;
  transform: translateX(-50%);
  opacity: 0;
  transition: opacity 0.3s;
  font-size: 12px;
  pointer-events: none;
}

.tooltip:hover .tooltip-text {
  visibility: visible;
  opacity: 1;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #333;
}

.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
}

/* Results Section */
.results-section {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.results-meta {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.results-meta span {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #666;
}

.results-meta span.excellent {
  color: #34A853;
}

.results-meta span.good {
  color: #0066cc;
}

.results-meta span.fair {
  color: #FBBC05;
}

.results-meta span.poor {
  color: #EA4335;
}

/* Summary Cards */
.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.summary-card {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  text-align: center;
  border-top: 4px solid #ddd;
}

.summary-card.success {
  border-top-color: #34A853;
}

.summary-card.warning {
  border-top-color: #FBBC05;
}

.summary-card.danger {
  border-top-color: #EA4335;
}

.summary-card.info {
  border-top-color: #0066cc;
}

.card-count {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
  color: #333;
}

.card-label {
  font-size: 14px;
  color: #666;
}

/* Service Results */
.service-results {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 24px;
}

.service-result-card {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border-left: 4px solid #ddd;
}

.service-result-card:has(.service-result-status.operational) {
  border-left-color: #34A853;
}

.service-result-card:has(.service-result-status.degraded) {
  border-left-color: #FBBC05;
}

.service-result-card:has(.service-result-status.critical) {
  border-left-color: #EA4335;
}

.service-result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.service-result-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.service-result-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 16px;
}

.service-result-status.operational {
  background-color: rgba(52, 168, 83, 0.1);
  color: #34A853;
}

.service-result-status.degraded {
  background-color: rgba(251, 188, 5, 0.1);
  color: #FBBC05;
}

.service-result-status.critical {
  background-color: rgba(234, 67, 53, 0.1);
  color: #EA4335;
}

.service-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.metric {
  text-align: center;
}

.metric-name {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.metric-value {
  font-size: 16px;
  font-weight: 500;
}

.metric-value.good {
  color: #34A853;
}

.metric-value.warning {
  color: #FBBC05;
}

.metric-value.critical {
  color: #EA4335;
}

.test-results {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.test-result {
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #eee;
}

.test-result.passed {
  border-left: 4px solid #34A853;
}

.test-result.warning {
  border-left: 4px solid #FBBC05;
}

.test-result.failed {
  border-left: 4px solid #EA4335;
}

.test-result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #f9f9f9;
  cursor: pointer;
}

.test-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.test-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.test-duration {
  font-size: 12px;
  color: #666;
}

.test-details {
  padding: 16px;
  background-color: white;
  border-top: 1px solid #eee;
}

.test-description {
  font-size: 14px;
  color: #333;
  margin-bottom: 12px;
}

.test-message {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.test-code {
  margin-bottom: 16px;
}

.test-code pre {
  background-color: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 13px;
  color: #333;
}

.test-actions-detail {
  display: flex;
  gap: 12px;
}

.service-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* Recommendations */
.recommendations {
  margin-top: 24px;
}

.recommendations-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recommendation-item {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border-left: 4px solid #ddd;
}

.recommendation-item.high {
  border-left-color: #EA4335;
}

.recommendation-item.medium {
  border-left-color: #FBBC05;
}

.recommendation-item.low {
  border-left-color: #0066cc;
}

.recommendation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.recommendation-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.recommendation-priority {
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 4px;
  text-transform: uppercase;
}

.recommendation-item.high .recommendation-priority {
  background-color: rgba(234, 67, 53, 0.1);
  color: #EA4335;
}

.recommendation-item.medium .recommendation-priority {
  background-color: rgba(251, 188, 5, 0.1);
  color: #FBBC05;
}

.recommendation-item.low .recommendation-priority {
  background-color: rgba(0, 102, 204, 0.1);
  color: #0066cc;
}

.recommendation-body p {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

.recommendation-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
  text-align: center;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(0, 102, 204, 0.1);
  border-left-color: #0066cc;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 24px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.progress-bar {
  width: 300px;
  height: 8px;
  background-color: #f5f5f5;
  border-radius: 4px;
  overflow: hidden;
  margin: 16px 0;
}

.progress {
  height: 100%;
  background-color: #0066cc;
  transition: width 0.3s ease;
}

.progress-status {
  font-size: 14px;
  color: #666;
}

/* No Results State */
.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
  text-align: center;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.no-results i {
  font-size: 48px;
  color: #ddd;
  margin-bottom: 16px;
}

.no-results p {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.no-results .hint {
  font-size: 14px;
  color: #666;
}

/* Modal Styles */
.modal {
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
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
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
  gap: 10px;
}

.btn-close {
  background: none;
  border: none;
  font-size: 16px;
  color: #666;
  cursor: pointer;
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* Service Details Modal */
.service-details {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-group h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.detail-row {
  display: flex;
  margin-bottom: 12px;
}

.detail-label {
  width: 120px;
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.detail-value {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.code-block {
  background-color: #f5f5f5;
  padding: 16px;
  border-radius: 4px;
  overflow-x: auto;
}

.code-block pre {
  margin: 0;
  font-size: 13px;
  color: #333;
}

.dependencies-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dependency-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 4px;
}

.dependency-name {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.dependency-version {
  font-size: 12px;
  color: #666;
  margin-right: 16px;
}

.dependency-status {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.logs-container {
  max-height: 300px;
  overflow-y: auto;
  background-color: #f5f5f5;
  border-radius: 4px;
  padding: 8px;
}

.log-entry {
  display: flex;
  padding: 8px;
  border-bottom: 1px solid #eee;
  font-size: 12px;
  font-family: monospace;
}

.log-entry:last-child {
  border-bottom: none;
}

.log-entry.error {
  color: #EA4335;
}

.log-entry.warning {
  color: #FBBC05;
}

.log-entry.info {
  color: #0066cc;
}

.log-entry.debug {
  color: #666;
}

.log-timestamp {
  width: 160px;
  color: #666;
}

.log-level {
  width: 80px;
  font-weight: bold;
}

.log-message {
  flex: 1;
}

/* Fix Options Modal */
.fix-options {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.fix-issue {
  background-color: #f9f9f9;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.fix-issue h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #333;
}

.fix-issue p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.fix-actions h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.fix-action-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.fix-action-item {
  background-color: white;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 16px;
}

.fix-action-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.fix-action-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.fix-action-complexity {
  font-size: 12px;
  font-weight: 500;
  padding: 4px 8px;
  border-radius: 4px;
  text-transform: uppercase;
}

.fix-action-complexity.simple {
  background-color: rgba(52, 168, 83, 0.1);
  color: #34A853;
}

.fix-action-complexity.moderate {
  background-color: rgba(251, 188, 5, 0.1);
  color: #FBBC05;
}

.fix-action-complexity.complex {
  background-color: rgba(234, 67, 53, 0.1);
  color: #EA4335;
}

.fix-action-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

/* Button Styles */
.btn-primary,
.btn-secondary,
.btn-outline,
.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background-color: #0066cc;
  color: white;
}

.btn-primary:hover {
  background-color: #0055aa;
}

.btn-primary:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f5f5f5;
  color: #333;
}

.btn-secondary:hover {
  background-color: #e5e5e5;
}

.btn-outline {
  background-color: transparent;
  color: #0066cc;
  border: 1px solid #0066cc;
}

.btn-outline:hover {
  background-color: rgba(0, 102, 204, 0.05);
}

.btn-outline:disabled {
  color: #ccc;
  border-color: #ccc;
  cursor: not-allowed;
}

.btn-icon {
  padding: 6px;
  background: none;
  color: #666;
}

.btn-icon:hover {
  background-color: #f5f5f5;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .diagnostics-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
  
  .options-grid,
  .service-grid,
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .service-metrics {
    grid-template-columns: 1fr 1fr;
  }
  
  .results-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .modal-content {
    width: 95%;
    max-height: 95vh;
  }
}
</style>


