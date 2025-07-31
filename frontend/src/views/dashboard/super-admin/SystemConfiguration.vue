<template>
  <div class="system-configuration">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-cogs"></i>
          System Configuration
        </h1>
        <p class="page-description">
          Manage system-wide settings, integrations, and advanced configurations
        </p>
      </div>
      <div class="header-actions">
        <button @click="exportConfig" class="btn btn-outline-primary">
          <i class="fas fa-download me-2"></i>
          Export Config
        </button>
        <button @click="showImportModal = true" class="btn btn-outline-secondary">
          <i class="fas fa-upload me-2"></i>
          Import Config
        </button>
        <button @click="saveAllConfigurations" class="btn btn-success" :disabled="isSaving">
          <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-save me-2"></i>
          Save All Changes
        </button>
      </div>
    </div>

    <!-- Configuration Status Overview -->
    <div class="config-status-grid">
      <div class="status-card">
        <div class="status-icon healthy">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="status-content">
          <div class="status-value">{{ configStatus.healthy }}</div>
          <div class="status-label">Healthy Configs</div>
        </div>
      </div>

      <div class="status-card">
        <div class="status-icon warning">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <div class="status-content">
          <div class="status-value">{{ configStatus.warnings }}</div>
          <div class="status-label">Warnings</div>
        </div>
      </div>

      <div class="status-card">
        <div class="status-icon error">
          <i class="fas fa-times-circle"></i>
        </div>
        <div class="status-content">
          <div class="status-value">{{ configStatus.errors }}</div>
          <div class="status-label">Errors</div>
        </div>
      </div>

      <div class="status-card">
        <div class="status-icon pending">
          <i class="fas fa-clock"></i>
        </div>
        <div class="status-content">
          <div class="status-value">{{ configStatus.pending }}</div>
          <div class="status-label">Pending Changes</div>
        </div>
      </div>
    </div>

    <!-- Configuration Tabs -->
    <div class="config-tabs">
      <nav class="nav nav-tabs">
        <button 
          v-for="tab in configTabs" 
          :key="tab.id"
          class="nav-link" 
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <i :class="tab.icon"></i>
          {{ tab.name }}
          <span v-if="tab.hasChanges" class="change-indicator"></span>
        </button>
      </nav>

      <!-- Tab Content -->
      <div class="tab-content">
        <!-- General Settings -->
        <div v-if="activeTab === 'general'" class="tab-pane active">
          <div class="config-section">
            <h3>Platform Settings</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>Platform Name</label>
                <input v-model="configs.general.platformName" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>Platform URL</label>
                <input v-model="configs.general.platformUrl" type="url" class="form-control">
              </div>
              <div class="config-item">
                <label>Default Language</label>
                <select v-model="configs.general.defaultLanguage" class="form-select">
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                </select>
              </div>
              <div class="config-item">
                <label>Default Timezone</label>
                <select v-model="configs.general.defaultTimezone" class="form-select">
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                </select>
              </div>
              <div class="config-item">
                <label>Default Currency</label>
                <select v-model="configs.general.defaultCurrency" class="form-select">
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="CAD">CAD - Canadian Dollar</option>
                </select>
              </div>
              <div class="config-item">
                <label>Date Format</label>
                <select v-model="configs.general.dateFormat" class="form-select">
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>
          </div>

          <div class="config-section">
            <h3>Feature Flags</h3>
            <div class="feature-flags">
              <div v-for="flag in featureFlags" :key="flag.key" class="feature-flag">
                <div class="flag-info">
                  <div class="flag-name">{{ flag.name }}</div>
                  <div class="flag-description">{{ flag.description }}</div>
                </div>
                <div class="flag-toggle">
                  <label class="switch">
                    <input v-model="flag.enabled" type="checkbox">
                    <span class="slider"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Database Configuration -->
        <div v-if="activeTab === 'database'" class="tab-pane active">
          <div class="config-section">
            <h3>Database Connection</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>Database Type</label>
                <select v-model="configs.database.type" class="form-select">
                  <option value="postgresql">PostgreSQL</option>
                  <option value="mysql">MySQL</option>
                  <option value="mongodb">MongoDB</option>
                </select>
              </div>
              <div class="config-item">
                <label>Host</label>
                <input v-model="configs.database.host" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>Port</label>
                <input v-model="configs.database.port" type="number" class="form-control">
              </div>
              <div class="config-item">
                <label>Database Name</label>
                <input v-model="configs.database.name" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>Username</label>
                <input v-model="configs.database.username" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>Password</label>
                <input v-model="configs.database.password" type="password" class="form-control">
              </div>
            </div>
            <div class="config-actions">
              <button @click="testDatabaseConnection" class="btn btn-outline-primary" :disabled="isTestingDb">
                <span v-if="isTestingDb" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fas fa-plug me-2"></i>
                Test Connection
              </button>
              <div v-if="dbTestResult" class="test-result" :class="dbTestResult.type">
                <i :class="dbTestResult.type === 'success' ? 'fas fa-check' : 'fas fa-times'"></i>
                {{ dbTestResult.message }}
              </div>
            </div>
          </div>

          <div class="config-section">
            <h3>Database Performance</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>Connection Pool Size</label>
                <input v-model="configs.database.poolSize" type="number" class="form-control" min="1" max="100">
              </div>
              <div class="config-item">
                <label>Query Timeout (seconds)</label>
                <input v-model="configs.database.queryTimeout" type="number" class="form-control" min="1" max="300">
              </div>
              <div class="config-item">
                <label>Connection Timeout (seconds)</label>
                <input v-model="configs.database.connectionTimeout" type="number" class="form-control" min="1" max="60">
              </div>
              <div class="config-item">
                <label>Idle Timeout (minutes)</label>
                <input v-model="configs.database.idleTimeout" type="number" class="form-control" min="1" max="60">
              </div>
            </div>
          </div>
        </div>

        <!-- Security Configuration -->
        <div v-if="activeTab === 'security'" class="tab-pane active">
          <!-- <SecurityPolicyManager /> Component not found -->
          <div class="config-section">
            <h3>Security Configuration</h3>
            <p>Security policy management component will be implemented here.</p>
          </div>
        </div>

        <!-- Email Configuration -->
        <div v-if="activeTab === 'email'" class="tab-pane active">
          <div class="config-section">
            <h3>SMTP Configuration</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>SMTP Host</label>
                <input v-model="configs.email.smtpHost" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>SMTP Port</label>
                <input v-model="configs.email.smtpPort" type="number" class="form-control">
              </div>
              <div class="config-item">
                <label>From Email</label>
                <input v-model="configs.email.fromEmail" type="email" class="form-control">
              </div>
              <div class="config-item">
                <label>From Name</label>
                <input v-model="configs.email.fromName" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>Username</label>
                <input v-model="configs.email.username" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>Password</label>
                <input v-model="configs.email.password" type="password" class="form-control">
              </div>
            </div>
            <div class="config-options">
              <label class="checkbox-label">
                <input v-model="configs.email.useSSL" type="checkbox">
                Use SSL/TLS
              </label>
            </div>
            <div class="config-actions">
              <button @click="testEmailConnection" class="btn btn-outline-primary" :disabled="isTestingEmail">
                <span v-if="isTestingEmail" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fas fa-envelope me-2"></i>
                Send Test Email
              </button>
              <div v-if="emailTestResult" class="test-result" :class="emailTestResult.type">
                <i :class="emailTestResult.type === 'success' ? 'fas fa-check' : 'fas fa-times'"></i>
                {{ emailTestResult.message }}
              </div>
            </div>
          </div>
        </div>

        <!-- API Configuration -->
        <div v-if="activeTab === 'api'" class="tab-pane active">
          <div class="config-section">
            <h3>API Settings</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>API Rate Limit (requests/minute)</label>
                <input v-model="configs.api.rateLimit" type="number" class="form-control" min="1" max="10000">
              </div>
              <div class="config-item">
                <label>API Timeout (seconds)</label>
                <input v-model="configs.api.timeout" type="number" class="form-control" min="1" max="300">
              </div>
              <div class="config-item">
                <label>Max Request Size (MB)</label>
                <input v-model="configs.api.maxRequestSize" type="number" class="form-control" min="1" max="100">
              </div>
              <div class="config-item">
                <label>API Version</label>
                <select v-model="configs.api.version" class="form-select">
                  <option value="v1">v1</option>
                  <option value="v2">v2</option>
                  <option value="v3">v3</option>
                </select>
              </div>
            </div>
          </div>

          <div class="config-section">
            <h3>API Keys Management</h3>
            <div class="api-keys-list">
              <div v-for="key in apiKeys" :key="key.id" class="api-key-item">
                <div class="key-info">
                  <div class="key-name">{{ key.name }}</div>
                  <div class="key-details">
                    <span class="key-id">{{ key.id }}</span>
                    <span class="key-created">Created: {{ formatDate(key.createdAt) }}</span>
                    <span class="key-status" :class="key.status">{{ key.status }}</span>
                  </div>
                </div>
                <div class="key-actions">
                  <button @click="regenerateApiKey(key)" class="btn btn-sm btn-outline-warning">
                    <i class="fas fa-sync-alt"></i>
                    Regenerate
                  </button>
                  <button @click="revokeApiKey(key)" class="btn btn-sm btn-outline-danger">
                    <i class="fas fa-ban"></i>
                    Revoke
                  </button>
                </div>
              </div>
            </div>
            <button @click="generateNewApiKey" class="btn btn-primary">
              <i class="fas fa-plus me-2"></i>
              Generate New API Key
            </button>
          </div>
        </div>

        <!-- AI Providers -->
        <div v-if="activeTab === 'ai'" class="tab-pane active">
          <!-- <AIProviderConfig /> Component not found -->
          <div class="config-section">
            <h3>AI Provider Configuration</h3>
            <p>AI provider configuration component will be implemented here.</p>
          </div>
        </div>

        <!-- Integrations -->
        <div v-if="activeTab === 'integrations'" class="tab-pane active">
          <!-- <IntegrationSettings /> Component not found -->
          <div class="config-section">
            <h3>Integration Settings</h3>
            <p>Integration settings component will be implemented here.</p>
          </div>
        </div>

        <!-- Storage Configuration -->
        <div v-if="activeTab === 'storage'" class="tab-pane active">
          <div class="config-section">
            <h3>File Storage</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>Storage Provider</label>
                <select v-model="configs.storage.provider" class="form-select">
                  <option value="local">Local Storage</option>
                  <option value="aws-s3">AWS S3</option>
                  <option value="google-cloud">Google Cloud Storage</option>
                  <option value="azure">Azure Blob Storage</option>
                </select>
              </div>
              <div class="config-item">
                <label>Max File Size (MB)</label>
                <input v-model="configs.storage.maxFileSize" type="number" class="form-control" min="1" max="1000">
              </div>
              <div class="config-item">
                <label>Allowed File Types</label>
                <input v-model="configs.storage.allowedTypes" type="text" class="form-control" placeholder="jpg,png,pdf,doc">
              </div>
              <div class="config-item">
                <label>Storage Quota (GB)</label>
                <input v-model="configs.storage.quota" type="number" class="form-control" min="1" max="10000">
              </div>
            </div>
          </div>

          <div v-if="configs.storage.provider === 'aws-s3'" class="config-section">
            <h3>AWS S3 Configuration</h3>
            <div class="config-grid">
              <div class="config-item">
                <label>Access Key ID</label>
                <input v-model="configs.storage.aws.accessKeyId" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>Secret Access Key</label>
                <input v-model="configs.storage.aws.secretAccessKey" type="password" class="form-control">
              </div>
              <div class="config-item">
                <label>Bucket Name</label>
                <input v-model="configs.storage.aws.bucketName" type="text" class="form-control">
              </div>
              <div class="config-item">
                <label>Region</label>
                <select v-model="configs.storage.aws.region" class="form-select">
                  <option value="us-east-1">US East (N. Virginia)</option>
                  <option value="us-west-2">US West (Oregon)</option>
                  <option value="eu-west-1">Europe (Ireland)</option>
                  <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Configuration History -->
    <div class="config-history">
      <div class="section-header">
        <h3>Configuration History</h3>
        <button @click="refreshHistory" class="btn btn-sm btn-outline-primary">
          <i class="fas fa-sync-alt"></i>
          Refresh
        </button>
      </div>
      <div class="history-list">
        <div v-for="change in configHistory" :key="change.id" class="history-item">
          <div class="change-info">
            <div class="change-title">{{ change.title }}</div>
            <div class="change-details">
              <span class="change-user">{{ change.user }}</span>
              <span class="change-time">{{ formatDateTime(change.timestamp) }}</span>
              <span class="change-type" :class="change.type">{{ change.type }}</span>
            </div>
          </div>
          <div class="change-actions">
            <button @click="viewChangeDetails(change)" class="btn btn-sm btn-outline-info">
              <i class="fas fa-eye"></i>
              View
            </button>
            <button @click="revertChange(change)" class="btn btn-sm btn-outline-warning">
              <i class="fas fa-undo"></i>
              Revert
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Import Configuration Modal -->
    <div v-if="showImportModal" class="modal-overlay" @click="showImportModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h4>Import Configuration</h4>
          <button @click="showImportModal = false" class="btn-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="import-section">
            <label>Select Configuration File</label>
            <input @change="handleFileSelect" type="file" accept=".json" class="form-control">
            <div class="import-options">
              <label class="checkbox-label">
                <input v-model="importOptions.overwrite" type="checkbox">
                Overwrite existing configurations
              </label>
              <label class="checkbox-label">
                <input v-model="importOptions.backup" type="checkbox">
                Create backup before import
              </label>
            </div>
          </div>
          <div class="modal-actions">
            <button @click="showImportModal = false" class="btn btn-secondary">
              Cancel
            </button>
            <button @click="importConfiguration" class="btn btn-primary" :disabled="!selectedFile || isImporting">
              <span v-if="isImporting" class="spinner-border spinner-border-sm me-2"></span>
              Import
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
// import SecurityPolicyManager from '@/components/super-admin/SecurityPolicyManager.vue' // Component not found
// import AIProviderConfig from '@/components/super-admin/AIProviderConfig.vue' // Component not found
// import IntegrationSettings from '@/components/super-admin/IntegrationSettings.vue' // Component not found

const notificationStore = useNotificationStore()

// State
const activeTab = ref('general')
const isSaving = ref(false)
const isTestingDb = ref(false)
const isTestingEmail = ref(false)
const isImporting = ref(false)
const showImportModal = ref(false)
const selectedFile = ref(null)
const dbTestResult = ref(null)
const emailTestResult = ref(null)

// Configuration Status
const configStatus = ref({
  healthy: 24,
  warnings: 3,
  errors: 1,
  pending: 5
})

// Configuration Tabs
const configTabs = ref([
  { id: 'general', name: 'General', icon: 'fas fa-cog', hasChanges: false },
  { id: 'database', name: 'Database', icon: 'fas fa-database', hasChanges: true },
  { id: 'security', name: 'Security', icon: 'fas fa-shield-alt', hasChanges: false },
  { id: 'email', name: 'Email', icon: 'fas fa-envelope', hasChanges: false },
  { id: 'api', name: 'API', icon: 'fas fa-code', hasChanges: true },
  { id: 'ai', name: 'AI Providers', icon: 'fas fa-robot', hasChanges: false },
  { id: 'integrations', name: 'Integrations', icon: 'fas fa-plug', hasChanges: false },
  { id: 'storage', name: 'Storage', icon: 'fas fa-hdd', hasChanges: false }
])

// Configurations
const configs = ref({
  general: {
    platformName: 'AdSellers Platform',
    platformUrl: 'https://adsellers.com',
    defaultLanguage: 'en',
    defaultTimezone: 'UTC',
    defaultCurrency: 'USD',
    dateFormat: 'MM/DD/YYYY'
  },
  database: {
    type: 'postgresql',
    host: 'localhost',
    port: 5432,
    name: 'adsellers_db',
    username: 'adsellers_user',
    password: '',
    poolSize: 20,
    queryTimeout: 30,
    connectionTimeout: 10,
    idleTimeout: 30
  },
  email: {
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    fromEmail: 'noreply@adsellers.com',
    fromName: 'AdSellers Platform',
    username: '',
    password: '',
    useSSL: true
  },
  api: {
    rateLimit: 1000,
    timeout: 30,
    maxRequestSize: 10,
    version: 'v2'
  },
  storage: {
    provider: 'aws-s3',
    maxFileSize: 50,
    allowedTypes: 'jpg,png,gif,pdf,doc,docx,xls,xlsx',
    quota: 1000,
    aws: {
      accessKeyId: '',
      secretAccessKey: '',
      bucketName: 'adsellers-storage',
      region: 'us-east-1'
    }
  }
})

// Feature Flags
const featureFlags = ref([
  {
    key: 'ai_optimization',
    name: 'AI Campaign Optimization',
    description: 'Enable AI-powered campaign optimization features',
    enabled: true
  },
  {
    key: 'advanced_analytics',
    name: 'Advanced Analytics',
    description: 'Enable advanced analytics and reporting features',
    enabled: true
  },
  {
    key: 'real_time_bidding',
    name: 'Real-time Bidding',
    description: 'Enable real-time bidding capabilities',
    enabled: false
  },
  {
    key: 'multi_tenant',
    name: 'Multi-tenant Support',
    description: 'Enable multi-tenant architecture features',
    enabled: true
  },
  {
    key: 'api_v3',
    name: 'API v3 Beta',
    description: 'Enable access to API v3 beta features',
    enabled: false
  }
])

// API Keys
const apiKeys = ref([
  {
    id: 'ak_1234567890abcdef',
    name: 'Production API Key',
    status: 'active',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'ak_fedcba0987654321',
    name: 'Development API Key',
    status: 'active',
    createdAt: new Date('2024-01-05')
  },
  {
    id: 'ak_abcdef1234567890',
    name: 'Testing API Key',
    status: 'revoked',
    createdAt: new Date('2023-12-15')
  }
])

// Configuration History
const configHistory = ref([
  {
    id: 1,
    title: 'Updated database connection settings',
    user: 'John Admin',
    timestamp: new Date('2024-01-10T10:30:00'),
    type: 'update'
  },
  {
    id: 2,
    title: 'Enabled AI optimization feature flag',
    user: 'Sarah Manager',
    timestamp: new Date('2024-01-10T09:15:00'),
    type: 'feature'
  },
  {
    id: 3,
    title: 'Generated new API key for production',
    user: 'Mike Developer',
    timestamp: new Date('2024-01-09T16:45:00'),
    type: 'security'
  },
  {
    id: 4,
    title: 'Updated email SMTP configuration',
    user: 'John Admin',
    timestamp: new Date('2024-01-09T14:20:00'),
    type: 'update'
  }
])

// Import Options
const importOptions = ref({
  overwrite: false,
  backup: true
})

// Methods
const saveAllConfigurations = async () => {
  isSaving.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    notificationStore.addNotification({
      type: 'success',
      message: 'All configurations saved successfully'
    })
    
    // Reset change indicators
    configTabs.value.forEach(tab => {
      tab.hasChanges = false
    })
    
    configStatus.value.pending = 0
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to save configurations'
    })
  } finally {
    isSaving.value = false
  }
}

const testDatabaseConnection = async () => {
  isTestingDb.value = true
  dbTestResult.value = null
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    dbTestResult.value = {
      type: 'success',
      message: 'Database connection successful'
    }
    
  } catch (error) {
    dbTestResult.value = {
      type: 'error',
      message: 'Database connection failed'
    }
  } finally {
    isTestingDb.value = false
  }
}

const testEmailConnection = async () => {
  isTestingEmail.value = true
  emailTestResult.value = null
  
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    emailTestResult.value = {
      type: 'success',
      message: 'Test email sent successfully'
    }
    
  } catch (error) {
    emailTestResult.value = {
      type: 'error',
      message: 'Failed to send test email'
    }
  } finally {
    isTestingEmail.value = false
  }
}

const generateNewApiKey = () => {
  const newKey = {
    id: 'ak_' + Math.random().toString(36).substr(2, 16),
    name: 'New API Key',
    status: 'active',
    createdAt: new Date()
  }
  
  apiKeys.value.unshift(newKey)
  
  notificationStore.addNotification({
    type: 'success',
    message: `New API key generated: ${newKey.id}`
  })
}

const regenerateApiKey = (key) => {
  key.id = 'ak_' + Math.random().toString(36).substr(2, 16)
  key.createdAt = new Date()
  
  notificationStore.addNotification({
    type: 'success',
    message: `API key regenerated: ${key.id}`
  })
}

const revokeApiKey = (key) => {
  key.status = 'revoked'
  
  notificationStore.addNotification({
    type: 'warning',
    message: `API key revoked: ${key.id}`
  })
}

const exportConfig = () => {
  const configData = {
    general: configs.value.general,
    database: { ...configs.value.database, password: '[REDACTED]' },
    email: { ...configs.value.email, password: '[REDACTED]' },
    api: configs.value.api,
    storage: {
      ...configs.value.storage,
      aws: {
        ...configs.value.storage.aws,
        secretAccessKey: '[REDACTED]'
      }
    },
    featureFlags: featureFlags.value
  }
  
  const blob = new Blob([JSON.stringify(configData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `adsellers-config-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
  
  notificationStore.addNotification({
    type: 'success',
    message: 'Configuration exported successfully'
  })
}

const handleFileSelect = (event) => {
  selectedFile.value = event.target.files[0]
}

const importConfiguration = async () => {
  if (!selectedFile.value) return
  
  isImporting.value = true
  
  try {
    // Simulate file processing
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    notificationStore.addNotification({
      type: 'success',
      message: 'Configuration imported successfully'
    })
    
    showImportModal.value = false
    selectedFile.value = null
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to import configuration'
    })
  } finally {
    isImporting.value = false
  }
}

const refreshHistory = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Configuration history refreshed'
  })
}

const viewChangeDetails = (change) => {
  notificationStore.addNotification({
    type: 'info',
    message: `Viewing details for: ${change.title}`
  })
}

const revertChange = (change) => {
  notificationStore.addNotification({
    type: 'warning',
    message: `Reverting change: ${change.title}`
  })
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const formatDateTime = (date) => {
  return new Date(date).toLocaleString()
}

onMounted(() => {
  // Initialize component
})
</script>

<style scoped>
.system-configuration {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.header-content h1 {
  margin: 0;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
}

.header-content h1 i {
  margin-right: 0.75rem;
  color: #667eea;
}

.page-description {
  margin: 0.5rem 0 0 0;
  color: #6c757d;
  font-size: 1.1rem;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.config-status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.status-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
}

.status-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: white;
}

.status-icon.healthy {
  background: linear-gradient(135deg, #28a745, #20c997);
}

.status-icon.warning {
  background: linear-gradient(135deg, #ffc107, #fd7e14);
}

.status-icon.error {
  background: linear-gradient(135deg, #dc3545, #e83e8c);
}

.status-icon.pending {
  background: linear-gradient(135deg, #17a2b8, #6f42c1);
}

.status-content {
  flex: 1;
}

.status-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.status-label {
  color: #6c757d;
  font-size: 0.9rem;
}

.config-tabs {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.nav-tabs {
  border-bottom: 1px solid #e9ecef;
  padding: 0 1.5rem;
}

.nav-link {
  position: relative;
  padding: 1rem 1.5rem;
  border: none;
  background: none;
  color: #6c757d;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease;
}

.nav-link:hover {
  color: #495057;
}

.nav-link.active {
  color: #667eea;
  border-bottom: 2px solid #667eea;
}

.nav-link i {
  margin-right: 0.5rem;
}

.change-indicator {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 8px;
  height: 8px;
  background: #dc3545;
  border-radius: 50%;
}

.tab-content {
  padding: 2rem;
}

.config-section {
  margin-bottom: 2rem;
}

.config-section h3 {
  margin-bottom: 1.5rem;
  color: #2c3e50;
  font-weight: 600;
  font-size: 1.25rem;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.config-item label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.config-options {
  margin: 1rem 0;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  cursor: pointer;
}

.config-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-top: 1rem;
}

.test-result {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
}

.test-result.success {
  background: #d1edff;
  color: #0c63e4;
}

.test-result.error {
  background: #f8d7da;
  color: #721c24;
}

.feature-flags {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.feature-flag {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.flag-info {
  flex: 1;
}

.flag-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.flag-description {
  color: #6c757d;
  font-size: 0.875rem;
}

.switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.4s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #667eea;
}

input:checked + .slider:before {
  transform: translateX(26px);
}

.api-keys-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.api-key-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.key-info {
  flex: 1;
}

.key-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.key-details {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.key-id {
  font-family: monospace;
  background: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.key-status {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 500;
  text-transform: uppercase;
  font-size: 0.75rem;
}

.key-status.active {
  background: #d1edff;
  color: #0c63e4;
}

.key-status.revoked {
  background: #f8d7da;
  color: #721c24;
}

.key-actions {
  display: flex;
  gap: 0.5rem;
}

.config-history {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 1.5rem 0 1.5rem;
  margin-bottom: 1rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.history-list {
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.history-item:last-child {
  margin-bottom: 0;
}

.change-info {
  flex: 1;
}

.change-title {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.change-details {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.change-type {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 500;
  text-transform: uppercase;
  font-size: 0.75rem;
}

.change-type.update {
  background: #d1ecf1;
  color: #0c5460;
}

.change-type.feature {
  background: #d1edff;
  color: #0c63e4;
}

.change-type.security {
  background: #fff3cd;
  color: #856404;
}

.change-actions {
  display: flex;
  gap: 0.5rem;
}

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
  z-index: 1050;
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h4 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #6c757d;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.btn-close:hover {
  background: #f8f9fa;
  color: #495057;
}

.modal-body {
  padding: 1.5rem;
}

.import-section {
  margin-bottom: 1.5rem;
}

.import-section label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.import-options {
  margin-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

@media (max-width: 1200px) {
  .config-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .system-configuration {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  
  .config-status-grid {
    grid-template-columns: 1fr;
  }
  
  .nav-tabs {
    overflow-x: auto;
    white-space: nowrap;
  }
  
  .tab-content {
    padding: 1rem;
  }
  
  .config-grid {
    grid-template-columns: 1fr;
  }
  
  .config-actions {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .feature-flag,
  .api-key-item,
  .history-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .modal-content {
    width: 95%;
    margin: 1rem;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}
</style>


