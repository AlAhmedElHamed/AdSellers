<template>
  <div class="integration-testing-tools">
    <div class="testing-header">
      <h3><i class="fas fa-vial"></i> Integration Testing Tools</h3>
      <div class="header-actions">
        <button class="btn-primary" @click="runAllTests" :disabled="isRunningTests">
          <i class="fas fa-play"></i> Run All Tests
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

    <!-- Test Configuration -->
    <div class="test-configuration">
      <div class="config-section">
        <h4>Test Suites</h4>
        <div class="test-suites">
          <div 
            v-for="suite in testSuites" 
            :key="suite.id"
            class="test-suite-card"
            :class="{ selected: selectedSuites.includes(suite.id) }"
            @click="toggleSuite(suite.id)"
          >
            <div class="suite-icon">
              <i :class="suite.icon"></i>
            </div>
            <div class="suite-info">
              <div class="suite-name">{{ suite.name }}</div>
              <div class="suite-description">{{ suite.description }}</div>
              <div class="suite-meta">
                <span><i class="fas fa-code-branch"></i> {{ suite.testCount }} tests</span>
                <span><i class="fas fa-clock"></i> ~{{ suite.estimatedTime }}</span>
              </div>
            </div>
            <div class="suite-checkbox">
              <input 
                type="checkbox" 
                :checked="selectedSuites.includes(suite.id)"
                @click.stop
              >
            </div>
          </div>
        </div>
      </div>

      <div class="config-section">
        <h4>Test Options</h4>
        <div class="test-options">
          <div class="option-group">
            <h5>Test Mode</h5>
            <div class="radio-group">
              <label v-for="mode in testModes" :key="mode.id" class="radio-label">
                <input type="radio" :value="mode.id" v-model="selectedTestMode" name="test-mode">
                <span>{{ mode.name }}</span>
                <span class="tooltip">
                  <i class="fas fa-info-circle"></i>
                  <span class="tooltip-text">{{ mode.description }}</span>
                </span>
              </label>
            </div>
          </div>

          <div class="option-group">
            <h5>Test Data</h5>
            <div class="radio-group">
              <label v-for="data in testDataOptions" :key="data.id" class="radio-label">
                <input type="radio" :value="data.id" v-model="selectedTestData" name="test-data">
                <span>{{ data.name }}</span>
              </label>
            </div>
            <div v-if="selectedTestData === 'custom'" class="custom-data-section">
              <button class="btn-outline btn-sm" @click="showDataModal = true">
                <i class="fas fa-edit"></i> Configure Custom Data
              </button>
              <div v-if="customDataConfigured" class="custom-data-badge">
                <i class="fas fa-check-circle"></i> Custom data configured
              </div>
            </div>
          </div>

          <div class="option-group">
            <h5>Additional Options</h5>
            <div class="checkbox-group">
              <label v-for="option in additionalOptions" :key="option.id" class="checkbox-label">
                <input type="checkbox" v-model="option.selected">
                <span>{{ option.name }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Test Results -->
    <div class="test-results" v-if="hasResults">
      <div class="results-header">
        <h4>Test Results</h4>
        <div class="results-meta">
          <span><i class="fas fa-calendar-alt"></i> {{ formatDateTime(testResults.timestamp) }}</span>
          <span><i class="fas fa-server"></i> {{ getEnvironmentName(testResults.environment) }}</span>
          <span :class="getSuccessRateClass()">
            <i class="fas fa-chart-pie"></i> Success Rate: {{ testResults.successRate }}%
          </span>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="summary-cards">
        <div class="summary-card success">
          <div class="card-count">{{ testResults.passedCount }}</div>
          <div class="card-label">Passed</div>
        </div>
        <div class="summary-card warning">
          <div class="card-count">{{ testResults.failedCount }}</div>
          <div class="card-label">Failed</div>
        </div>
        <div class="summary-card info">
          <div class="card-count">{{ testResults.skippedCount }}</div>
          <div class="card-label">Skipped</div>
        </div>
        <div class="summary-card neutral">
          <div class="card-count">{{ testResults.totalDuration }}s</div>
          <div class="card-label">Total Duration</div>
        </div>
      </div>

      <!-- Suite Results -->
      <div class="suite-results">
        <div v-for="suite in testResults.suites" :key="suite.id" class="suite-result">
          <div class="suite-result-header" @click="toggleSuiteResults(suite.id)">
            <div class="suite-result-title">
              <i :class="suite.icon"></i>
              <span>{{ suite.name }}</span>
            </div>
            <div class="suite-result-meta">
              <span class="suite-result-status" :class="getSuiteStatusClass(suite)">
                {{ getSuiteStatusText(suite) }}
              </span>
              <span class="suite-result-time">
                <i class="fas fa-clock"></i> {{ suite.duration }}s
              </span>
              <button class="btn-icon">
                <i class="fas" :class="isSuiteExpanded(suite.id) ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
              </button>
            </div>
          </div>

          <div class="suite-result-body" v-if="isSuiteExpanded(suite.id)">
            <div class="test-case-list">
              <div 
                v-for="test in suite.tests" 
                :key="test.id"
                class="test-case"
                :class="test.status.toLowerCase()"
              >
                <div class="test-case-header" @click="toggleTestCase(suite.id, test.id)">
                  <div class="test-case-title">
                    <i :class="getTestStatusIcon(test.status)"></i>
                    <span>{{ test.name }}</span>
                  </div>
                  <div class="test-case-meta">
                    <span class="test-case-time">{{ test.duration }}ms</span>
                    <button class="btn-icon">
                      <i class="fas" :class="isTestCaseExpanded(suite.id, test.id) ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
                    </button>
                  </div>
                </div>

                <div class="test-case-details" v-if="isTestCaseExpanded(suite.id, test.id)">
                  <div class="test-case-description">{{ test.description }}</div>
                  
                  <div v-if="test.status === 'Failed'" class="test-case-error">
                    <div class="error-message">{{ test.error.message }}</div>
                    <div class="error-stack">
                      <pre><code>{{ test.error.stack }}</code></pre>
                    </div>
                  </div>

                  <div class="test-case-steps">
                    <h6>Test Steps</h6>
                    <div 
                      v-for="(step, index) in test.steps" 
                      :key="index"
                      class="test-step"
                      :class="step.status.toLowerCase()"
                    >
                      <div class="step-number">{{ index + 1 }}</div>
                      <div class="step-content">
                        <div class="step-description">{{ step.description }}</div>
                        <div v-if="step.status === 'Failed'" class="step-error">{{ step.error }}</div>
                      </div>
                      <div class="step-status">
                        <i :class="getTestStatusIcon(step.status)"></i>
                      </div>
                    </div>
                  </div>

                  <div class="test-case-data">
                    <div class="data-tabs">
                      <button 
                        v-for="tab in ['Request', 'Response', 'Expected', 'Diff']"
                        :key="tab"
                        class="data-tab"
                        :class="{ active: activeDataTab === tab }"
                        @click="activeDataTab = tab"
                      >
                        {{ tab }}
                      </button>
                    </div>
                    <div class="data-content">
                      <pre v-if="activeDataTab === 'Request'"><code>{{ formatJson(test.data.request) }}</code></pre>
                      <pre v-if="activeDataTab === 'Response'"><code>{{ formatJson(test.data.response) }}</code></pre>
                      <pre v-if="activeDataTab === 'Expected'"><code>{{ formatJson(test.data.expected) }}</code></pre>
                      <pre v-if="activeDataTab === 'Diff'"><code>{{ formatJson(test.data.diff) }}</code></pre>
                    </div>
                  </div>

                  <div class="test-case-actions">
                    <button class="btn-outline" @click="retryTest(suite.id, test.id)">
                      <i class="fas fa-redo"></i> Retry Test
                    </button>
                    <button class="btn-outline" @click="debugTest(suite.id, test.id)">
                      <i class="fas fa-bug"></i> Debug
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="suite-actions">
              <button class="btn-outline" @click="rerunSuite(suite.id)">
                <i class="fas fa-redo"></i> Rerun Suite
              </button>
              <button class="btn-outline" @click="showSuiteConfig(suite.id)">
                <i class="fas fa-cog"></i> Suite Configuration
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Integration Map -->
      <div class="integration-map">
        <h4>Integration Map</h4>
        <div class="map-container">
          <div class="map-legend">
            <div class="legend-item">
              <span class="status-dot success"></span>
              <span>Healthy</span>
            </div>
            <div class="legend-item">
              <span class="status-dot warning"></span>
              <span>Degraded</span>
            </div>
            <div class="legend-item">
              <span class="status-dot danger"></span>
              <span>Failed</span>
            </div>
            <div class="legend-item">
              <span class="status-dot neutral"></span>
              <span>Not Tested</span>
            </div>
          </div>
          <div class="map-visualization">
            <!-- This would be a visualization of integration points -->
            <!-- For now, we'll use a placeholder -->
            <div class="map-placeholder">
              <i class="fas fa-project-diagram"></i>
              <p>Integration map visualization would appear here</p>
              <p class="hint">Shows connections between tested systems and their health status</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div class="loading-state" v-if="isRunningTests">
      <div class="spinner"></div>
      <p>Running Integration Tests...</p>
      <div class="progress-bar">
        <div class="progress" :style="{ width: testProgress + '%' }"></div>
      </div>
      <p class="progress-status">{{ testStatus }}</p>
      <button class="btn-outline btn-sm" @click="cancelTests">
        <i class="fas fa-stop"></i> Cancel Tests
      </button>
    </div>

    <!-- No Results State -->
    <div class="no-results" v-if="!hasResults && !isRunningTests">
      <i class="fas fa-vial"></i>
      <p>Run tests to verify integration points</p>
      <p class="hint">Select test suites and options above, then click "Run All Tests"</p>
    </div>

    <!-- Custom Test Data Modal -->
    <div class="modal" v-if="showDataModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3><i class="fas fa-database"></i> Configure Custom Test Data</h3>
          <button class="btn-close" @click="showDataModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="data-config-tabs">
            <button 
              v-for="tab in customDataTabs" 
              :key="tab.id"
              class="data-config-tab"
              :class="{ active: activeCustomDataTab === tab.id }"
              @click="activeCustomDataTab = tab.id"
            >
              {{ tab.name }}
            </button>
          </div>

          <div class="data-config-content">
            <div v-if="activeCustomDataTab === 'users'" class="data-config-section">
              <h4>Test Users</h4>
              <p class="section-description">Configure test user accounts for authentication testing</p>
              
              <div class="data-items">
                <div v-for="(user, index) in customData.users" :key="index" class="data-item">
                  <div class="data-item-header">
                    <span class="data-item-title">User {{ index + 1 }}</span>
                    <button class="btn-icon" @click="removeDataItem('users', index)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                  <div class="data-item-fields">
                    <div class="form-group">
                      <label>Username</label>
                      <input type="text" v-model="user.username">
                    </div>
                    <div class="form-group">
                      <label>Role</label>
                      <select v-model="user.role">
                        <option value="admin">Admin</option>
                        <option value="manager">Manager</option>
                        <option value="user">User</option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label>Permissions</label>
                      <div class="checkbox-group">
                        <label v-for="perm in availablePermissions" :key="perm.id" class="checkbox-label">
                          <input type="checkbox" v-model="user.permissions" :value="perm.id">
                          <span>{{ perm.name }}</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <button class="btn-outline" @click="addDataItem('users')">
                <i class="fas fa-plus"></i> Add Test User
              </button>
            </div>

            <div v-if="activeCustomDataTab === 'products'" class="data-config-section">
              <h4>Test Products</h4>
              <p class="section-description">Configure test products for e-commerce integration testing</p>
              
              <div class="data-items">
                <div v-for="(product, index) in customData.products" :key="index" class="data-item">
                  <div class="data-item-header">
                    <span class="data-item-title">Product {{ index + 1 }}</span>
                    <button class="btn-icon" @click="removeDataItem('products', index)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                  <div class="data-item-fields">
                    <div class="form-group">
                      <label>Product Name</label>
                      <input type="text" v-model="product.name">
                    </div>
                    <div class="form-group">
                      <label>SKU</label>
                      <input type="text" v-model="product.sku">
                    </div>
                    <div class="form-group">
                      <label>Price</label>
                      <input type="number" v-model="product.price">
                    </div>
                    <div class="form-group">
                      <label>Inventory</label>
                      <input type="number" v-model="product.inventory">
                    </div>
                  </div>
                </div>
              </div>
              
              <button class="btn-outline" @click="addDataItem('products')">
                <i class="fas fa-plus"></i> Add Test Product
              </button>
            </div>

            <div v-if="activeCustomDataTab === 'payments'" class="data-config-section">
              <h4>Test Payment Methods</h4>
              <p class="section-description">Configure test payment methods for payment integration testing</p>
              
              <div class="data-items">
                <div v-for="(payment, index) in customData.payments" :key="index" class="data-item">
                  <div class="data-item-header">
                    <span class="data-item-title">Payment Method {{ index + 1 }}</span>
                    <button class="btn-icon" @click="removeDataItem('payments', index)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                  <div class="data-item-fields">
                    <div class="form-group">
                      <label>Type</label>
                      <select v-model="payment.type">
                        <option value="credit_card">Credit Card</option>
                        <option value="paypal">PayPal</option>
                        <option value="bank_transfer">Bank Transfer</option>
                      </select>
                    </div>
                    <div class="form-group" v-if="payment.type === 'credit_card'">
                      <label>Card Number</label>
                      <input type="text" v-model="payment.cardNumber" placeholder="Test card number">
                    </div>
                    <div class="form-group" v-if="payment.type === 'paypal'">
                      <label>Email</label>
                      <input type="email" v-model="payment.email" placeholder="Test PayPal email">
                    </div>
                    <div class="form-group">
                      <label>Test Scenario</label>
                      <select v-model="payment.scenario">
                        <option value="success">Success</option>
                        <option value="decline">Decline</option>
                        <option value="error">Error</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              
              <button class="btn-outline" @click="addDataItem('payments')">
                <i class="fas fa-plus"></i> Add Payment Method
              </button>
            </div>

            <div v-if="activeCustomDataTab === 'api'" class="data-config-section">
              <h4>API Configuration</h4>
              <p class="section-description">Configure API endpoints and authentication for integration testing</p>
              
              <div class="form-group">
                <label>Base URL</label>
                <input type="text" v-model="customData.api.baseUrl" placeholder="https://api.example.com">
              </div>
              
              <div class="form-group">
                <label>Authentication Type</label>
                <select v-model="customData.api.authType">
                  <option value="none">None</option>
                  <option value="basic">Basic Auth</option>
                  <option value="bearer">Bearer Token</option>
                  <option value="api_key">API Key</option>
                </select>
              </div>
              
              <div class="form-group" v-if="customData.api.authType === 'basic'">
                <label>Username</label>
                <input type="text" v-model="customData.api.username">
              </div>
              
              <div class="form-group" v-if="customData.api.authType === 'basic'">
                <label>Password</label>
                <input type="password" v-model="customData.api.password">
              </div>
              
              <div class="form-group" v-if="customData.api.authType === 'bearer'">
                <label>Token</label>
                <input type="text" v-model="customData.api.token">
              </div>
              
              <div class="form-group" v-if="customData.api.authType === 'api_key'">
                <label>API Key Name</label>
                <input type="text" v-model="customData.api.apiKeyName">
              </div>
              
              <div class="form-group" v-if="customData.api.authType === 'api_key'">
                <label>API Key Value</label>
                <input type="text" v-model="customData.api.apiKeyValue">
              </div>
              
              <div class="form-group">
                <label>Headers</label>
                <div v-for="(header, index) in customData.api.headers" :key="index" class="header-row">
                  <input type="text" v-model="header.name" placeholder="Header name">
                  <input type="text" v-model="header.value" placeholder="Header value">
                  <button class="btn-icon" @click="removeHeader(index)">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
                <button class="btn-outline btn-sm" @click="addHeader">
                  <i class="fas fa-plus"></i> Add Header
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showDataModal = false">Cancel</button>
          <button class="btn-primary" @click="saveCustomData">
            <i class="fas fa-save"></i> Save Configuration
          </button>
        </div>
      </div>
    </div>

    <!-- Suite Configuration Modal -->
    <div class="modal" v-if="showSuiteConfigModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3><i class="fas fa-cog"></i> Suite Configuration</h3>
          <button class="btn-close" @click="showSuiteConfigModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body" v-if="selectedSuiteConfig">
          <div class="suite-config">
            <div class="form-group">
              <label>Suite Name</label>
              <input type="text" v-model="selectedSuiteConfig.name" disabled>
            </div>
            
            <div class="form-group">
              <label>Description</label>
              <textarea v-model="selectedSuiteConfig.description" rows="3"></textarea>
            </div>
            
            <div class="form-group">
              <label>Timeout (ms)</label>
              <input type="number" v-model="selectedSuiteConfig.timeout">
            </div>
            
            <div class="form-group">
              <label>Retry Count</label>
              <input type="number" v-model="selectedSuiteConfig.retryCount" min="0" max="5">
            </div>
            
            <div class="form-group">
              <label>Test Order</label>
              <select v-model="selectedSuiteConfig.testOrder">
                <option value="sequential">Sequential</option>
                <option value="parallel">Parallel</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>Dependencies</label>
              <div class="checkbox-group">
                <label v-for="suite in testSuites" :key="suite.id" class="checkbox-label" v-if="suite.id !== selectedSuiteConfig.id">
                  <input 
                    type="checkbox" 
                    :value="suite.id" 
                    v-model="selectedSuiteConfig.dependencies"
                  >
                  <span>{{ suite.name }}</span>
                </label>
              </div>
            </div>
            
            <div class="form-group">
              <label>Before Suite Hook</label>
              <textarea v-model="selectedSuiteConfig.beforeSuiteHook" rows="3" placeholder="// JavaScript code to run before suite"></textarea>
            </div>
            
            <div class="form-group">
              <label>After Suite Hook</label>
              <textarea v-model="selectedSuiteConfig.afterSuiteHook" rows="3" placeholder="// JavaScript code to run after suite"></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showSuiteConfigModal = false">Cancel</button>
          <button class="btn-primary" @click="saveSuiteConfig">
            <i class="fas fa-save"></i> Save Configuration
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';

export default {
  name: 'IntegrationTestingTools',
  setup() {
    // State
    const isRunningTests = ref(false);
    const hasResults = ref(false);
    const testProgress = ref(0);
    const testStatus = ref('');
    const selectedEnvironment = ref('dev');
    const selectedSuites = ref([]);
    const selectedTestMode = ref('standard');
    const selectedTestData = ref('mock');
    const customDataConfigured = ref(false);
    const showDataModal = ref(false);
    const showSuiteConfigModal = ref(false);
    const activeDataTab = ref('Request');
    const activeCustomDataTab = ref('users');
    const expandedSuites = reactive({});
    const expandedTests = reactive({});
    const selectedSuiteConfig = ref(null);

    // Environments
    const environments = [
      { id: 'prod', name: 'Production' },
      { id: 'staging', name: 'Staging' },
      { id: 'dev', name: 'Development' },
      { id: 'local', name: 'Local' }
    ];

    // Test Suites
    const testSuites = [
      { 
        id: 'auth', 
        name: 'Authentication', 
        icon: 'fas fa-lock', 
        description: 'Tests for user authentication and authorization',
        testCount: 12,
        estimatedTime: '2 min'
      },
      { 
        id: 'api', 
        name: 'API Integration', 
        icon: 'fas fa-exchange-alt', 
        description: 'Tests for external API integrations',
        testCount: 24,
        estimatedTime: '4 min'
      },
      { 
        id: 'payment', 
        name: 'Payment Processing', 
        icon: 'fas fa-credit-card', 
        description: 'Tests for payment gateway integrations',
        testCount: 18,
        estimatedTime: '3 min'
      },
      { 
        id: 'data', 
        name: 'Data Synchronization', 
        icon: 'fas fa-database', 
        description: 'Tests for data sync between systems',
        testCount: 15,
        estimatedTime: '3 min'
      },
      { 
        id: 'notification', 
        name: 'Notification Services', 
        icon: 'fas fa-bell', 
        description: 'Tests for email, SMS, and push notification services',
        testCount: 9,
        estimatedTime: '2 min'
      },
      { 
        id: 'analytics', 
        name: 'Analytics Integration', 
        icon: 'fas fa-chart-line', 
        description: 'Tests for analytics tracking and reporting',
        testCount: 7,
        estimatedTime: '1 min'
      }
    ];

    // Test Modes
    const testModes = [
      { 
        id: 'quick', 
        name: 'Quick', 
        description: 'Runs essential tests only, skipping long-running tests'
      },
      { 
        id: 'standard', 
        name: 'Standard', 
        description: 'Runs all tests with standard timeout settings'
      },
      { 
        id: 'thorough', 
        name: 'Thorough', 
        description: 'Runs all tests with extended timeouts and additional edge cases'
      }
    ];

    // Test Data Options
    const testDataOptions = [
      { id: 'mock', name: 'Mock Data' },
      { id: 'sandbox', name: 'Sandbox Environment' },
      { id: 'custom', name: 'Custom Test Data' }
    ];

    // Additional Options
    const additionalOptions = [
      { id: 'screenshots', name: 'Capture Screenshots', selected: true },
      { id: 'logs', name: 'Detailed Logs', selected: true },
      { id: 'stopOnFailure', name: 'Stop On First Failure', selected: false },
      { id: 'cleanupAfter', name: 'Clean Up After Tests', selected: true },
      { id: 'notifications', name: 'Send Email Notifications', selected: false }
    ];

    // Custom Data Tabs
    const customDataTabs = [
      { id: 'users', name: 'Users' },
      { id: 'products', name: 'Products' },
      { id: 'payments', name: 'Payments' },
      { id: 'api', name: 'API Config' }
    ];

    // Available Permissions for User Configuration
    const availablePermissions = [
      { id: 'read', name: 'Read' },
      { id: 'write', name: 'Write' },
      { id: 'delete', name: 'Delete' },
      { id: 'admin', name: 'Admin' }
    ];

    // Custom Data
    const customData = reactive({
      users: [
        { 
          username: 'testadmin', 
          role: 'admin', 
          permissions: ['read', 'write', 'delete', 'admin'] 
        }
      ],
      products: [
        { 
          name: 'Test Product', 
          sku: 'TP-001', 
          price: 99.99, 
          inventory: 100 
        }
      ],
      payments: [
        { 
          type: 'credit_card', 
          cardNumber: '4111111111111111', 
          scenario: 'success' 
        }
      ],
      api: {
        baseUrl: 'https://api.example.com',
        authType: 'bearer',
        token: 'test_token_123',
        headers: [
          { name: 'Content-Type', value: 'application/json' }
        ]
      }
    });

    // Test Results (mock data)
    const testResults = reactive({
      timestamp: null,
      environment: '',
      successRate: 0,
      passedCount: 0,
      failedCount: 0,
      skippedCount: 0,
      totalDuration: 0,
      suites: []
    });

    // Methods
    const toggleSuite = (suiteId) => {
      const index = selectedSuites.value.indexOf(suiteId);
      if (index === -1) {
        selectedSuites.value.push(suiteId);
      } else {
        selectedSuites.value.splice(index, 1);
      }
    };

    const runAllTests = () => {
      if (selectedSuites.value.length === 0) {
        alert('Please select at least one test suite');
        return;
      }

      isRunningTests.value = true;
      testProgress.value = 0;
      testStatus.value = 'Initializing tests...';
      
      // Simulate test progress
      const interval = setInterval(() => {
        if (testProgress.value < 100) {
          testProgress.value += 1;
          
          if (testProgress.value < 10) {
            testStatus.value = 'Setting up test environment...';
          } else if (testProgress.value < 20) {
            testStatus.value = 'Preparing test data...';
          } else if (testProgress.value < 30) {
            testStatus.value = 'Running authentication tests...';
          } else if (testProgress.value < 50) {
            testStatus.value = 'Running API integration tests...';
          } else if (testProgress.value < 70) {
            testStatus.value = 'Running payment processing tests...';
          } else if (testProgress.value < 90) {
            testStatus.value = 'Running data synchronization tests...';
          } else {
            testStatus.value = 'Finalizing test results...';
          }
        } else {
          clearInterval(interval);
          isRunningTests.value = false;
          hasResults.value = true;
          generateMockResults();
        }
      }, 100);
    };

    const cancelTests = () => {
      // In a real app, this would cancel the running tests
      isRunningTests.value = false;
      testStatus.value = 'Tests cancelled';
      alert('Tests cancelled');
    };

    const generateMockResults = () => {
      // Reset results
      testResults.timestamp = new Date();
      testResults.environment = selectedEnvironment.value;
      testResults.suites = [];
      
      let passedCount = 0;
      let failedCount = 0;
      let skippedCount = 0;
      let totalDuration = 0;
      
      // Generate results for selected suites
      selectedSuites.value.forEach(suiteId => {
        const suite = testSuites.find(s => s.id === suiteId);
        if (!suite) return;
        
        const suiteTests = generateMockTests(suite);
        const suiteDuration = suiteTests.reduce((total, test) => total + (test.duration / 1000), 0);
        totalDuration += suiteDuration;
        
        // Count test results
        suiteTests.forEach(test => {
          if (test.status === 'Passed') passedCount++;
          else if (test.status === 'Failed') failedCount++;
          else if (test.status === 'Skipped') skippedCount++;
        });
        
        testResults.suites.push({
          id: suite.id,
          name: suite.name,
          icon: suite.icon,
          tests: suiteTests,
          duration: parseFloat(suiteDuration.toFixed(2))
        });
      });
      
      // Update summary counts
      testResults.passedCount = passedCount;
      testResults.failedCount = failedCount;
      testResults.skippedCount = skippedCount;
      testResults.totalDuration = parseFloat(totalDuration.toFixed(2));
      
      // Calculate success rate
      const totalTests = passedCount + failedCount + skippedCount;
      testResults.successRate = totalTests > 0 ? 
        Math.round((passedCount / (passedCount + failedCount)) * 100) : 0;
    };

    const generateMockTests = (suite) => {
      const tests = [];
      const testCount = suite.testCount;
      
      // Determine pass/fail rate based on test mode and environment
      let passRate = 0.9; // 90% pass rate by default
      
      if (selectedEnvironment.value === 'prod') {
        passRate = 0.95; // 95% pass rate in production
      } else if (selectedEnvironment.value === 'dev') {
        passRate = 0.8; // 80% pass rate in development
      }
      
      if (selectedTestMode.value === 'thorough') {
        passRate -= 0.1; // More tests fail in thorough mode due to edge cases
      } else if (selectedTestMode.value === 'quick') {
        passRate += 0.05; // Quick tests are usually more reliable
      }
      
      // Generate tests
      for (let i = 0; i < testCount; i++) {
        // Determine test status
        let status = 'Passed';
        if (Math.random() > passRate) {
          status = 'Failed';
        } else if (Math.random() > 0.95) {
          status = 'Skipped';
        }
        
        // Generate test details
        const test = {
          id: `${suite.id}-test-${i + 1}`,
          name: generateTestName(suite, i),
          description: generateTestDescription(suite, i),
          status: status,
          duration: Math.floor(Math.random() * 1000) + 100, // 100-1100ms
          steps: generateTestSteps(status),
          data: generateTestData(suite, status),
          error: status === 'Failed' ? generateTestError(suite) : null
        };
        
        tests.push(test);
      }
      
      return tests;
    };

    const generateTestName = (suite, index) => {
      const testNames = {
        'auth': [
          'User Login',
          'User Registration',
          'Password Reset',
          'Token Validation',
          'Permission Check',
          'Session Management',
          'OAuth Integration',
          'Two-Factor Authentication',
          'Role-Based Access',
          'Account Lockout',
          'SSO Authentication',
          'JWT Validation'
        ],
        'api': [
          'GET Endpoint',
          'POST Endpoint',
          'PUT Endpoint',
          'DELETE Endpoint',
          'Pagination',
          'Rate Limiting',
          'Error Handling',
          'Response Format',
          'Data Validation',
          'API Versioning',
          'Webhook Processing',
          'Batch Operations'
        ],
        'payment': [
          'Credit Card Processing',
          'PayPal Integration',
          'Refund Processing',
          'Subscription Creation',
          'Payment Verification',
          'Invoice Generation',
          'Tax Calculation',
          'Currency Conversion',
          'Discount Application',
          'Payment Gateway Failover',
          'Fraud Detection',
          'Payment Method Validation'
        ],
        'data': [
          'Database Sync',
          'File Import',
          'Data Export',
          'Real-time Updates',
          'Conflict Resolution',
          'Data Transformation',
          'Schema Validation',
          'Batch Processing',
          'Error Recovery',
          'Incremental Sync',
          'Data Integrity Check',
          'Archive Retrieval'
        ],
        'notification': [
          'Email Delivery',
          'SMS Sending',
          'Push Notification',
          'In-App Notification',
          'Template Rendering',
          'Delivery Status Tracking',
          'Notification Preferences',
          'Scheduled Notifications',
          'Notification Grouping'
        ],
        'analytics': [
          'Event Tracking',
          'User Identification',
          'Conversion Tracking',
          'Custom Dimensions',
          'Funnel Analysis',
          'Report Generation',
          'Data Sampling'
        ]
      };
      
      const names = testNames[suite.id] || ['Test'];
      return names[index % names.length] + ` ${Math.floor(index / names.length) + 1}`;
    };

    const generateTestDescription = (suite, index) => {
      const descriptions = {
        'auth': 'Verifies that authentication mechanisms work correctly and securely',
        'api': 'Ensures API endpoints respond correctly with valid data',
        'payment': 'Tests payment processing flow and transaction handling',
        'data': 'Validates data synchronization between systems',
        'notification': 'Checks that notifications are delivered correctly',
        'analytics': 'Verifies that analytics data is tracked and reported accurately'
      };
      
      return descriptions[suite.id] || 'Test description';
    };

    const generateTestSteps = (status) => {
      const steps = [
        { description: 'Initialize test environment', status: 'Passed' },
        { description: 'Prepare test data', status: 'Passed' },
        { description: 'Execute test operation', status: 'Passed' },
        { description: 'Validate results', status: 'Passed' },
        { description: 'Clean up test resources', status: 'Passed' }
      ];
      
      // If test failed, make one of the steps fail
      if (status === 'Failed') {
        const failedStepIndex = Math.floor(Math.random() * (steps.length - 1)) + 1;
        steps[failedStepIndex].status = 'Failed';
        steps[failedStepIndex].error = 'Step execution failed. See test error for details.';
        
        // Steps after the failed step might be skipped
        for (let i = failedStepIndex + 1; i < steps.length; i++) {
          if (Math.random() > 0.5) {
            steps[i].status = 'Skipped';
          }
        }
      }
      
      return steps;
    };

    const generateTestData = (suite, status) => {
      // Generate mock request/response data based on suite type
      let request, response, expected;
      
      switch (suite.id) {
        case 'auth':
          request = {
            method: 'POST',
            endpoint: '/api/auth/login',
            body: {
              username: 'testuser',
              password: '********'
            }
          };
          expected = {
            status: 200,
            body: {
              success: true,
              token: 'jwt_token_here',
              user: {
                id: 123,
                username: 'testuser',
                role: 'user'
              }
            }
          };
          break;
          
        case 'api':
          request = {
            method: 'GET',
            endpoint: '/api/products',
            params: {
              limit: 10,
              offset: 0
            }
          };
          expected = {
            status: 200,
            body: {
              products: [
                { id: 1, name: 'Product 1' },
                { id: 2, name: 'Product 2' }
              ],
              total: 2
            }
          };
          break;
          
        case 'payment':
          request = {
            method: 'POST',
            endpoint: '/api/payments',
            body: {
              amount: 99.99,
              currency: 'USD',
              paymentMethod: 'credit_card',
              cardToken: 'tok_visa'
            }
          };
          expected = {
            status: 200,
            body: {
              success: true,
              transactionId: 'txn_123456',
              amount: 99.99,
              status: 'completed'
            }
          };
          break;
          
        default:
          request = {
            method: 'GET',
            endpoint: '/api/test',
            params: {}
          };
          expected = {
            status: 200,
            body: {
              success: true
            }
          };
      }
      
      // Generate response based on status
      if (status === 'Passed') {
        response = expected;
      } else if (status === 'Failed') {
        // Create a failed response
        if (Math.random() > 0.5) {
          // Status code error
          response = {
            status: 500,
            body: {
              success: false,
              error: 'Internal server error'
            }
          };
        } else {
          // Data mismatch error
          response = {
            status: expected.status,
            body: {
              ...expected.body,
              success: false
            }
          };
        }
      } else {
        // Skipped test
        response = null;
      }
      
      // Generate diff for failed tests
      const diff = status === 'Failed' ? generateDiff(expected, response) : null;
      
      return {
        request,
        response,
        expected,
        diff
      };
    };

    const generateDiff = (expected, actual) => {
      // Simple mock diff generation
      const diff = {};
      
      if (expected.status !== actual.status) {
        diff.status = {
          expected: expected.status,
          actual: actual.status
        };
      }
      
      if (expected.body.success !== actual.body.success) {
        diff.success = {
          expected: expected.body.success,
          actual: actual.body.success
        };
      }
      
      // Add more diff items based on the specific response structure
      if (actual.body.error) {
        diff.error = {
          expected: 'No error',
          actual: actual.body.error
        };
      }
      
      return diff;
    };

    const generateTestError = (suite) => {
      const errors = {
        'auth': {
          message: 'Authentication failed: Invalid credentials or expired token',
          stack: `Error: Authentication failed\n    at AuthService.authenticate (auth.service.js:42:23)\n    at AuthController.login (auth.controller.js:28:35)\n    at processRequest (express.js:156:14)`
        },
        'api': {
          message: 'API request failed: 500 Internal Server Error',
          stack: `Error: API request failed\n    at ApiClient.request (api.client.js:87:19)\n    at ApiService.getProducts (api.service.js:53:22)\n    at ProductController.list (product.controller.js:15:41)`
        },
        'payment': {
          message: 'Payment processing failed: Transaction declined by payment provider',
          stack: `Error: Payment processing failed\n    at PaymentGateway.processPayment (payment.gateway.js:112:18)\n    at PaymentService.createTransaction (payment.service.js:76:24)\n    at PaymentController.processPayment (payment.controller.js:38:30)`
        },
        'data': {
          message: 'Data synchronization failed: Database connection timeout',
          stack: `Error: Data synchronization failed\n    at DataSyncService.syncData (data.sync.js:95:21)\n    at DataController.syncDatabase (data.controller.js:62:28)\n    at processRequest (express.js:156:14)`
        },
        'notification': {
          message: 'Notification delivery failed: SMTP server connection refused',
          stack: `Error: Notification delivery failed\n    at NotificationService.sendEmail (notification.service.js:73:22)\n    at NotificationController.sendNotification (notification.controller.js:41:35)\n    at processRequest (express.js:156:14)`
        },
        'analytics': {
          message: 'Analytics tracking failed: Invalid event format',
          stack: `Error: Analytics tracking failed\n    at AnalyticsService.trackEvent (analytics.service.js:58:20)\n    at AnalyticsController.recordEvent (analytics.controller.js:27:32)\n    at processRequest (express.js:156:14)`
        }
      };
      
      return errors[suite.id] || {
        message: 'Test failed: Unexpected error occurred',
        stack: 'Error: Test failed\n    at TestRunner.executeTest (test.runner.js:127:18)'
      };
    };

    const exportResults = () => {
      // In a real app, this would generate and download a report
      alert('Exporting test results');
    };

    const toggleSuiteResults = (suiteId) => {
      expandedSuites[suiteId] = !expandedSuites[suiteId];
    };

    const isSuiteExpanded = (suiteId) => {
      return expandedSuites[suiteId];
    };

    const toggleTestCase = (suiteId, testId) => {
      if (!expandedTests[suiteId]) {
        expandedTests[suiteId] = {};
      }
      
      expandedTests[suiteId][testId] = !expandedTests[suiteId][testId];
    };

    const isTestCaseExpanded = (suiteId, testId) => {
      return expandedTests[suiteId] && expandedTests[suiteId][testId];
    };

    const retryTest = (suiteId, testId) => {
      // In a real app, this would re-run the specific test
      alert(`Retrying test: ${testId}`);
      
      // Simulate test passing after retry
      const suiteIndex = testResults.suites.findIndex(s => s.id === suiteId);
      if (suiteIndex !== -1) {
        const testIndex = testResults.suites[suiteIndex].tests.findIndex(t => t.id === testId);
        if (testIndex !== -1) {
          const test = testResults.suites[suiteIndex].tests[testIndex];
          
          // 70% chance of test passing after retry
          if (Math.random() < 0.7) {
            // Update counts
            if (test.status === 'Failed') {
              testResults.failedCount--;
              testResults.passedCount++;
            } else if (test.status === 'Skipped') {
              testResults.skippedCount--;
              testResults.passedCount++;
            }
            
            // Update test
            test.status = 'Passed';
            test.error = null;
            test.steps = test.steps.map(step => ({ ...step, status: 'Passed', error: null }));
            test.data.response = test.data.expected;
            test.data.diff = null;
            
            // Recalculate success rate
            testResults.successRate = Math.round(
              (testResults.passedCount / (testResults.passedCount + testResults.failedCount)) * 100
            );
          }
        }
      }
    };

    const debugTest = (suiteId, testId) => {
      // In a real app, this would open a debug view for the test
      alert(`Opening debug view for test: ${testId}`);
    };

    const rerunSuite = (suiteId) => {
      // In a real app, this would re-run all tests in the suite
      alert(`Rerunning suite: ${suiteId}`);
      
      // Simulate some tests passing after rerun
      const suiteIndex = testResults.suites.findIndex(s => s.id === suiteId);
      if (suiteIndex !== -1) {
        const suite = testResults.suites[suiteIndex];
        
        suite.tests.forEach(test => {
          if (test.status !== 'Passed' && Math.random() < 0.6) {
            // Update counts
            if (test.status === 'Failed') {
              testResults.failedCount--;
              testResults.passedCount++;
            } else if (test.status === 'Skipped') {
              testResults.skippedCount--;
              testResults.passedCount++;
            }
            
            // Update test
            test.status = 'Passed';
            test.error = null;
            test.steps = test.steps.map(step => ({ ...step, status: 'Passed', error: null }));
            test.data.response = test.data.expected;
            test.data.diff = null;
          }
        });
        
        // Recalculate success rate
        testResults.successRate = Math.round(
          (testResults.passedCount / (testResults.passedCount + testResults.failedCount)) * 100
        );
      }
    };

    const showSuiteConfig = (suiteId) => {
      const suite = testSuites.find(s => s.id === suiteId);
      if (!suite) return;
      
      selectedSuiteConfig.value = {
        id: suite.id,
        name: suite.name,
        description: suite.description,
        timeout: 5000,
        retryCount: 2,
        testOrder: 'sequential',
        dependencies: [],
        beforeSuiteHook: '// Code to run before suite\nconsole.log("Before suite: ' + suite.name + '");',
        afterSuiteHook: '// Code to run after suite\nconsole.log("After suite: ' + suite.name + '");'
      };
      
      showSuiteConfigModal.value = true;
    };

    const saveSuiteConfig = () => {
      // In a real app, this would save the suite configuration
      alert('Suite configuration saved');
      showSuiteConfigModal.value = false;
    };

    const addDataItem = (type) => {
      if (type === 'users') {
        customData.users.push({ username: '', role: 'user', permissions: [] });
      } else if (type === 'products') {
        customData.products.push({ name: '', sku: '', price: 0, inventory: 0 });
      } else if (type === 'payments') {
        customData.payments.push({ type: 'credit_card', scenario: 'success' });
      }
    };

    const removeDataItem = (type, index) => {
      if (type === 'users') {
        customData.users.splice(index, 1);
      } else if (type === 'products') {
        customData.products.splice(index, 1);
      } else if (type === 'payments') {
        customData.payments.splice(index, 1);
      }
    };

    const addHeader = () => {
      customData.api.headers.push({ name: '', value: '' });
    };

    const removeHeader = (index) => {
      customData.api.headers.splice(index, 1);
    };

    const saveCustomData = () => {
      // In a real app, this would validate and save the custom data
      customDataConfigured.value = true;
      showDataModal.value = false;
      alert('Custom test data saved');
    };

    // Helper functions
    const getTestStatusIcon = (status) => {
      const icons = {
        'Passed': 'fas fa-check-circle',
        'Failed': 'fas fa-times-circle',
        'Skipped': 'fas fa-forward'
      };
      
      return icons[status] || 'fas fa-question-circle';
    };

    const getSuiteStatusClass = (suite) => {
      if (suite.tests.some(t => t.status === 'Failed')) {
        return 'danger';
      } else if (suite.tests.some(t => t.status === 'Skipped')) {
        return 'warning';
      } else {
        return 'success';
      }
    };

    const getSuiteStatusText = (suite) => {
      const failedCount = suite.tests.filter(t => t.status === 'Failed').length;
      const skippedCount = suite.tests.filter(t => t.status === 'Skipped').length;
      const passedCount = suite.tests.filter(t => t.status === 'Passed').length;
      
      if (failedCount > 0) {
        return `${failedCount} failed, ${passedCount} passed`;
      } else if (skippedCount > 0) {
        return `${passedCount} passed, ${skippedCount} skipped`;
      } else {
        return 'All passed';
      }
    };

    const getEnvironmentName = (envId) => {
      const env = environments.find(e => e.id === envId);
      return env ? env.name : envId;
    };

    const getSuccessRateClass = () => {
      if (testResults.successRate >= 90) {
        return 'success';
      } else if (testResults.successRate >= 70) {
        return 'warning';
      } else {
        return 'danger';
      }
    };

    const formatDateTime = (date) => {
      if (!date) return 'N/A';
      return new Date(date).toLocaleString();
    };

    const formatJson = (data) => {
      if (!data) return 'No data';
      try {
        return JSON.stringify(data, null, 2);
      } catch (e) {
        return 'Invalid JSON';
      }
    };

    // Initialize
    onMounted(() => {
      // Select first two suites by default
      if (testSuites.length > 0) {
        selectedSuites.value = [testSuites[0].id];
        if (testSuites.length > 1) {
          selectedSuites.value.push(testSuites[1].id);
        }
      }
    });

    return {
      // State
      isRunningTests,
      hasResults,
      testProgress,
      testStatus,
      selectedEnvironment,
      selectedSuites,
      selectedTestMode,
      selectedTestData,
      customDataConfigured,
      showDataModal,
      showSuiteConfigModal,
      activeDataTab,
      activeCustomDataTab,
      selectedSuiteConfig,
      
      // Data
      environments,
      testSuites,
      testModes,
      testDataOptions,
      additionalOptions,
      customDataTabs,
      availablePermissions,
      customData,
      testResults,
      
      // Methods
      toggleSuite,
      runAllTests,
      cancelTests,
      exportResults,
      toggleSuiteResults,
      isSuiteExpanded,
      toggleTestCase,
      isTestCaseExpanded,
      retryTest,
      debugTest,
      rerunSuite,
      showSuiteConfig,
      saveSuiteConfig,
      addDataItem,
      removeDataItem,
      addHeader,
      removeHeader,
      saveCustomData,
      
      // Helpers
      getTestStatusIcon,
      getSuiteStatusClass,
      getSuiteStatusText,
      getEnvironmentName,
      getSuccessRateClass,
      formatDateTime,
      formatJson
    };
  }
};
</script>

<style scoped>
/* General Layout */
.integration-testing-tools {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1rem;
  height: 100%;
  overflow-y: auto;
}

/* Header Styles */
.testing-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.testing-header h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: 1.5rem;
  color: var(--text-color-dark);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.environment-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.environment-selector label {
  font-weight: 500;
  color: var(--text-color-dark);
}

.environment-selector select {
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background-color: var(--bg-color-light);
}

/* Test Configuration */
.test-configuration {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.config-section {
  background-color: var(--bg-color-light);
  border-radius: 8px;
  padding: 1.25rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.config-section h4 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.1rem;
  color: var(--text-color-dark);
}

.test-suites {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
}

.test-suite-card {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background-color: var(--bg-color);
  cursor: pointer;
  transition: all 0.2s ease;
}

.test-suite-card:hover {
  border-color: var(--primary-color-light);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.test-suite-card.selected {
  border-color: var(--primary-color);
  background-color: var(--primary-color-lightest);
}

.suite-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background-color: var(--primary-color-lightest);
  border-radius: 8px;
  margin-right: 1rem;
  color: var(--primary-color);
  font-size: 1.2rem;
}

.test-suite-card.selected .suite-icon {
  background-color: var(--primary-color-light);
  color: var(--bg-color);
}

.suite-info {
  flex: 1;
}

.suite-name {
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: var(--text-color-dark);
}

.suite-description {
  font-size: 0.85rem;
  color: var(--text-color-light);
  margin-bottom: 0.5rem;
}

.suite-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
  color: var(--text-color-medium);
}

.suite-meta span {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.suite-checkbox {
  margin-left: 0.5rem;
}

/* Test Options */
.test-options {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.option-group {
  margin-bottom: 0.5rem;
}

.option-group h5 {
  margin-top: 0;
  margin-bottom: 0.75rem;
  font-size: 1rem;
  color: var(--text-color-dark);
}

.radio-group, .checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.radio-label, .checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.95rem;
  color: var(--text-color-medium);
}

.tooltip {
  position: relative;
  display: inline-block;
  margin-left: 0.25rem;
  color: var(--text-color-light);
}

.tooltip-text {
  visibility: hidden;
  width: 200px;
  background-color: var(--bg-color-dark);
  color: var(--text-color-inverse);
  text-align: center;
  border-radius: 4px;
  padding: 0.5rem;
  position: absolute;
  z-index: 1;
  bottom: 125%;
  left: 50%;
  transform: translateX(-50%);
  opacity: 0;
  transition: opacity 0.3s;
  font-size: 0.8rem;
  font-weight: normal;
}

.tooltip:hover .tooltip-text {
  visibility: visible;
  opacity: 1;
}

.custom-data-section {
  margin-top: 0.75rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.custom-data-badge {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.85rem;
  color: var(--success-color);
}

/* Test Results */
.test-results {
  background-color: var(--bg-color-light);
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.results-header h4 {
  margin: 0;
  font-size: 1.2rem;
  color: var(--text-color-dark);
}

.results-meta {
  display: flex;
  gap: 1.5rem;
  font-size: 0.9rem;
  color: var(--text-color-medium);
}

.results-meta span {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.results-meta span.success {
  color: var(--success-color);
}

.results-meta span.warning {
  color: var(--warning-color);
}

.results-meta span.danger {
  color: var(--danger-color);
}

/* Summary Cards */
.summary-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.summary-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  border-radius: 8px;
  text-align: center;
}

.summary-card.success {
  background-color: rgba(var(--success-color-rgb), 0.1);
  color: var(--success-color);
}

.summary-card.warning {
  background-color: rgba(var(--warning-color-rgb), 0.1);
  color: var(--warning-color);
}

.summary-card.danger {
  background-color: rgba(var(--danger-color-rgb), 0.1);
  color: var(--danger-color);
}

.summary-card.info {
  background-color: rgba(var(--info-color-rgb), 0.1);
  color: var(--info-color);
}

.summary-card.neutral {
  background-color: rgba(var(--text-color-light-rgb), 0.1);
  color: var(--text-color-medium);
}

.card-count {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.card-label {
  font-size: 0.9rem;
  font-weight: 500;
}

/* Suite Results */
.suite-results {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.suite-result {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;
}

.suite-result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  background-color: var(--bg-color);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.suite-result-header:hover {
  background-color: var(--bg-color-hover);
}

.suite-result-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-weight: 600;
  color: var(--text-color-dark);
}

.suite-result-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.9rem;
}

.suite-result-status {
  font-weight: 500;
}

.suite-result-status.success {
  color: var(--success-color);
}

.suite-result-status.warning {
  color: var(--warning-color);
}

.suite-result-status.danger {
  color: var(--danger-color);
}

.suite-result-time {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-color-medium);
}

.suite-result-body {
  padding: 1.25rem;
  background-color: var(--bg-color-light);
  border-top: 1px solid var(--border-color);
}

/* Test Cases */
.test-case-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

.test-case {
  border: 1px solid var(--border-color);
  border-radius: 6px;
  overflow: hidden;
}

.test-case.passed {
  border-left: 4px solid var(--success-color);
}

.test-case.failed {
  border-left: 4px solid var(--danger-color);
}

.test-case.skipped {
  border-left: 4px solid var(--warning-color);
}

.test-case-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: var(--bg-color);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.test-case-header:hover {
  background-color: var(--bg-color-hover);
}

.test-case-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.test-case.passed .test-case-title i {
  color: var(--success-color);
}

.test-case.failed .test-case-title i {
  color: var(--danger-color);
}

.test-case.skipped .test-case-title i {
  color: var(--warning-color);
}

.test-case-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.85rem;
  color: var(--text-color-medium);
}

.test-case-details {
  padding: 1rem;
  background-color: var(--bg-color-light);
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.test-case-description {
  font-size: 0.95rem;
  color: var(--text-color-medium);
  margin-bottom: 0.5rem;
}

.test-case-error {
  background-color: rgba(var(--danger-color-rgb), 0.05);
  border: 1px solid rgba(var(--danger-color-rgb), 0.2);
  border-radius: 4px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.error-message {
  color: var(--danger-color);
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.error-stack {
  font-size: 0.85rem;
  color: var(--text-color-medium);
  background-color: var(--bg-color);
  border-radius: 4px;
  padding: 0.75rem;
  overflow-x: auto;
}

.test-case-steps {
  margin-bottom: 1rem;
}

.test-case-steps h6 {
  margin-top: 0;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
  color: var(--text-color-dark);
}

.test-step {
  display: flex;
  align-items: flex-start;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  margin-bottom: 0.5rem;
}

.test-step.passed {
  background-color: rgba(var(--success-color-rgb), 0.05);
  border-color: rgba(var(--success-color-rgb), 0.2);
}

.test-step.failed {
  background-color: rgba(var(--danger-color-rgb), 0.05);
  border-color: rgba(var(--danger-color-rgb), 0.2);
}

.test-step.skipped {
  background-color: rgba(var(--warning-color-rgb), 0.05);
  border-color: rgba(var(--warning-color-rgb), 0.2);
}

.step-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background-color: var(--bg-color);
  border-radius: 50%;
  margin-right: 0.75rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-color-medium);
}

.step-content {
  flex: 1;
}

.step-description {
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.step-error {
  font-size: 0.85rem;
  color: var(--danger-color);
  margin-top: 0.25rem;
}

.step-status {
  margin-left: 0.5rem;
}

.test-step.passed .step-status i {
  color: var(--success-color);
}

.test-step.failed .step-status i {
  color: var(--danger-color);
}

.test-step.skipped .step-status i {
  color: var(--warning-color);
}

.test-case-data {
  margin-bottom: 1rem;
}

.data-tabs {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
}

.data-tab {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background-color: var(--bg-color);
  font-size: 0.85rem;
  color: var(--text-color-medium);
  cursor: pointer;
  transition: all 0.2s ease;
}

.data-tab:hover {
  background-color: var(--bg-color-hover);
}

.data-tab.active {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: var(--text-color-inverse);
}

.data-content {
  background-color: var(--bg-color);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 0.75rem;
  overflow-x: auto;
  font-size: 0.85rem;
  color: var(--text-color-medium);
}

.test-case-actions {
  display: flex;
  gap: 0.75rem;
}

.suite-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

/* Integration Map */
.integration-map {
  margin-top: 1.5rem;
}

.integration-map h4 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.2rem;
  color: var(--text-color-dark);
}

.map-container {
  background-color: var(--bg-color);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 1.25rem;
}

.map-legend {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 1.25rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--text-color-medium);
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.status-dot.success {
  background-color: var(--success-color);
}

.status-dot.warning {
  background-color: var(--warning-color);
}

.status-dot.danger {
  background-color: var(--danger-color);
}

.status-dot.neutral {
  background-color: var(--text-color-light);
}

.map-visualization {
  min-height: 200px;
}

.map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: var(--text-color-light);
  text-align: center;
}

.map-placeholder i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.map-placeholder .hint {
  font-size: 0.85rem;
  opacity: 0.7;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  text-align: center;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(var(--primary-color-rgb), 0.2);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  margin-bottom: 1.5rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.progress-bar {
  width: 100%;
  max-width: 400px;
  height: 8px;
  background-color: rgba(var(--primary-color-rgb), 0.1);
  border-radius: 4px;
  margin: 1rem 0;
  overflow: hidden;
}

.progress {
  height: 100%;
  background-color: var(--primary-color);
  transition: width 0.3s ease;
}

.progress-status {
  font-size: 0.9rem;
  color: var(--text-color-medium);
  margin-bottom: 1rem;
}

/* No Results State */
.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  text-align: center;
  color: var(--text-color-light);
}

.no-results i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.no-results .hint {
  font-size: 0.9rem;
  opacity: 0.7;
  margin-top: 0.5rem;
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
  background-color: var(--bg-color);
  border-radius: 8px;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
  margin: 0;
  font-size: 1.3rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-color-dark);
}

.modal-body {
  padding: 1.5rem;
  max-height: 60vh;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-top: 1px solid var(--border-color);
}

/* Data Configuration Modal */
.data-config-tabs {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 0.5rem;
}

.data-config-tab {
  padding: 0.5rem 1rem;
  border-radius: 4px 4px 0 0;
  font-size: 0.95rem;
  color: var(--text-color-medium);
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.data-config-tab:hover {
  color: var(--primary-color);
}

.data-config-tab.active {
  color: var(--primary-color);
  border-bottom: 2px solid var(--primary-color);
  font-weight: 500;
}

.data-config-section {
  margin-bottom: 1.5rem;
}

.data-config-section h4 {
  margin-top: 0;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
  color: var(--text-color-dark);
}

.section-description {
  font-size: 0.9rem;
  color: var(--text-color-light);
  margin-bottom: 1.25rem;
}

.data-items {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  margin-bottom: 1.25rem;
}

.data-item {
  border: 1px solid var(--border-color);
  border-radius: 6px;
  overflow: hidden;
}

.data-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: var(--bg-color-light);
  border-bottom: 1px solid var(--border-color);
}

.data-item-title {
  font-weight: 500;
  color: var(--text-color-dark);
}

.data-item-fields {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--text-color-dark);
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background-color: var(--bg-color);
  font-size: 0.95rem;
  color: var(--text-color-dark);
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.header-row {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.header-row input {
  flex: 1;
}

/* Responsive Adjustments */
@media (max-width: 992px) {
  .test-configuration {
    grid-template-columns: 1fr;
  }
  
  .summary-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .testing-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
  
  .environment-selector {
    width: 100%;
    margin-top: 0.5rem;
  }
  
  .test-suites {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 576px) {
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .suite-result-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
  
  .suite-result-meta {
    width: 100%;
    justify-content: space-between;
  }
  
  .data-tabs {
    flex-wrap: wrap;
  }
}
</style>


