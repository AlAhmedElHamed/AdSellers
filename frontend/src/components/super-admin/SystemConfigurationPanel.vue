<template>
  <div class="system-configuration-panel">
    <div class="widget-header">
      <h3 class="widget-title">
        <i class="fas fa-cogs"></i>
        System Configuration Panel
      </h3>
      <div class="header-actions">
        <button @click="refreshConfigurations" class="btn btn-sm btn-outline-light" :disabled="isLoading">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': isLoading }"></i>
          Refresh
        </button>
        <button @click="exportConfiguration" class="btn btn-sm btn-outline-light">
          <i class="fas fa-download"></i>
          Export
        </button>
      </div>
    </div>

    <div class="widget-content">
      <!-- Configuration Tabs -->
      <div class="config-tabs">
        <nav class="nav nav-tabs">
          <button 
            v-for="tab in configTabs" 
            :key="tab.id"
            @click="activeTab = tab.id"
            class="nav-link"
            :class="{ active: activeTab === tab.id }"
          >
            <i :class="tab.icon"></i>
            {{ tab.name }}
            <span v-if="tab.hasChanges" class="change-indicator"></span>
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      <div class="tab-content">
        <!-- General Settings -->
        <div v-if="activeTab === 'general'" class="tab-pane active">
          <div class="config-section">
            <h5>Application Settings</h5>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Application Name</label>
                <input 
                  v-model="configurations.general.appName" 
                  type="text" 
                  class="form-control"
                  @input="markTabChanged('general')"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Application URL</label>
                <input 
                  v-model="configurations.general.appUrl" 
                  type="url" 
                  class="form-control"
                  @input="markTabChanged('general')"
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Default Language</label>
                <select 
                  v-model="configurations.general.defaultLanguage" 
                  class="form-select"
                  @change="markTabChanged('general')"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Default Timezone</label>
                <select 
                  v-model="configurations.general.defaultTimezone" 
                  class="form-select"
                  @change="markTabChanged('general')"
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Chicago">Central Time</option>
                  <option value="America/Denver">Mountain Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                </select>
              </div>
            </div>
            <div class="form-check">
              <input 
                v-model="configurations.general.maintenanceMode" 
                type="checkbox" 
                class="form-check-input"
                @change="markTabChanged('general')"
              >
              <label class="form-check-label">Maintenance Mode</label>
            </div>
          </div>
        </div>

        <!-- Database Settings -->
        <div v-if="activeTab === 'database'" class="tab-pane active">
          <div class="config-section">
            <h5>Database Configuration</h5>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Database Host</label>
                <input 
                  v-model="configurations.database.host" 
                  type="text" 
                  class="form-control"
                  @input="markTabChanged('database')"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Database Port</label>
                <input 
                  v-model="configurations.database.port" 
                  type="number" 
                  class="form-control"
                  @input="markTabChanged('database')"
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Database Name</label>
                <input 
                  v-model="configurations.database.name" 
                  type="text" 
                  class="form-control"
                  @input="markTabChanged('database')"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Connection Pool Size</label>
                <input 
                  v-model="configurations.database.poolSize" 
                  type="number" 
                  class="form-control"
                  @input="markTabChanged('database')"
                >
              </div>
            </div>
            <div class="database-actions">
              <button @click="testDatabaseConnection" class="btn btn-outline-primary">
                <i class="fas fa-plug"></i>
                Test Connection
              </button>
              <button @click="optimizeDatabase" class="btn btn-outline-success">
                <i class="fas fa-rocket"></i>
                Optimize Database
              </button>
            </div>
          </div>
        </div>

        <!-- Security Settings -->
        <div v-if="activeTab === 'security'" class="tab-pane active">
          <div class="config-section">
            <h5>Authentication & Security</h5>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Session Timeout (minutes)</label>
                <input 
                  v-model="configurations.security.sessionTimeout" 
                  type="number" 
                  class="form-control"
                  @input="markTabChanged('security')"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Max Login Attempts</label>
                <input 
                  v-model="configurations.security.maxLoginAttempts" 
                  type="number" 
                  class="form-control"
                  @input="markTabChanged('security')"
                >
              </div>
            </div>
            <div class="security-options">
              <div class="form-check">
                <input 
                  v-model="configurations.security.twoFactorRequired" 
                  type="checkbox" 
                  class="form-check-input"
                  @change="markTabChanged('security')"
                >
                <label class="form-check-label">Require Two-Factor Authentication</label>
              </div>
              <div class="form-check">
                <input 
                  v-model="configurations.security.passwordComplexity" 
                  type="checkbox" 
                  class="form-check-input"
                  @change="markTabChanged('security')"
                >
                <label class="form-check-label">Enforce Password Complexity</label>
              </div>
              <div class="form-check">
                <input 
                  v-model="configurations.security.auditLogging" 
                  type="checkbox" 
                  class="form-check-input"
                  @change="markTabChanged('security')"
                >
                <label class="form-check-label">Enable Audit Logging</label>
              </div>
            </div>
          </div>
        </div>

        <!-- Email Settings -->
        <div v-if="activeTab === 'email'" class="tab-pane active">
          <div class="config-section">
            <h5>Email Configuration</h5>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">SMTP Host</label>
                <input 
                  v-model="configurations.email.smtpHost" 
                  type="text" 
                  class="form-control"
                  @input="markTabChanged('email')"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">SMTP Port</label>
                <input 
                  v-model="configurations.email.smtpPort" 
                  type="number" 
                  class="form-control"
                  @input="markTabChanged('email')"
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">From Email</label>
                <input 
                  v-model="configurations.email.fromEmail" 
                  type="email" 
                  class="form-control"
                  @input="markTabChanged('email')"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">From Name</label>
                <input 
                  v-model="configurations.email.fromName" 
                  type="text" 
                  class="form-control"
                  @input="markTabChanged('email')"
                >
              </div>
            </div>
            <div class="email-actions">
              <button @click="testEmailConfiguration" class="btn btn-outline-primary">
                <i class="fas fa-envelope"></i>
                Send Test Email
              </button>
            </div>
          </div>
        </div>

        <!-- API Settings -->
        <div v-if="activeTab === 'api'" class="tab-pane active">
          <div class="config-section">
            <h5>API Configuration</h5>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Rate Limit (requests/minute)</label>
                <input 
                  v-model="configurations.api.rateLimit" 
                  type="number" 
                  class="form-control"
                  @input="markTabChanged('api')"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">API Version</label>
                <select 
                  v-model="configurations.api.version" 
                  class="form-select"
                  @change="markTabChanged('api')"
                >
                  <option value="v1">Version 1.0</option>
                  <option value="v2">Version 2.0</option>
                  <option value="v3">Version 3.0</option>
                </select>
              </div>
            </div>
            <div class="api-keys-section">
              <h6>API Keys</h6>
              <div class="api-key-list">
                <div v-for="key in configurations.api.keys" :key="key.id" class="api-key-item">
                  <div class="key-info">
                    <strong>{{ key.name }}</strong>
                    <span class="key-value">{{ key.masked }}</span>
                    <span class="key-status" :class="key.status">{{ key.status }}</span>
                  </div>
                  <div class="key-actions">
                    <button @click="regenerateApiKey(key)" class="btn btn-sm btn-outline-warning">
                      <i class="fas fa-sync-alt"></i>
                    </button>
                    <button @click="revokeApiKey(key)" class="btn btn-sm btn-outline-danger">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
              <button @click="generateNewApiKey" class="btn btn-outline-success">
                <i class="fas fa-plus"></i>
                Generate New API Key
              </button>
            </div>
          </div>
        </div>

        <!-- Storage Settings -->
        <div v-if="activeTab === 'storage'" class="tab-pane active">
          <div class="config-section">
            <h5>Storage Configuration</h5>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Storage Provider</label>
                <select 
                  v-model="configurations.storage.provider" 
                  class="form-select"
                  @change="markTabChanged('storage')"
                >
                  <option value="local">Local Storage</option>
                  <option value="s3">Amazon S3</option>
                  <option value="gcs">Google Cloud Storage</option>
                  <option value="azure">Azure Blob Storage</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Max File Size (MB)</label>
                <input 
                  v-model="configurations.storage.maxFileSize" 
                  type="number" 
                  class="form-control"
                  @input="markTabChanged('storage')"
                >
              </div>
            </div>
            <div class="storage-stats">
              <div class="stat-card">
                <div class="stat-value">{{ formatBytes(configurations.storage.usedSpace) }}</div>
                <div class="stat-label">Used Space</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ formatBytes(configurations.storage.totalSpace) }}</div>
                <div class="stat-label">Total Space</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ configurations.storage.fileCount }}</div>
                <div class="stat-label">Total Files</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="config-actions">
        <div class="action-group">
          <button @click="saveConfiguration" class="btn btn-primary" :disabled="!hasUnsavedChanges || isSaving">
            <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
            <i v-else class="fas fa-save me-2"></i>
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </button>
          <button @click="resetConfiguration" class="btn btn-outline-secondary" :disabled="!hasUnsavedChanges">
            <i class="fas fa-undo me-2"></i>
            Reset Changes
          </button>
        </div>
        <div class="action-group">
          <button @click="createBackup" class="btn btn-outline-info">
            <i class="fas fa-archive me-2"></i>
            Create Backup
          </button>
          <button @click="restoreFromBackup" class="btn btn-outline-warning">
            <i class="fas fa-upload me-2"></i>
            Restore Backup
          </button>
        </div>
      </div>

      <!-- Configuration History -->
      <div class="config-history">
        <h5>Recent Configuration Changes</h5>
        <div class="history-list">
          <div v-for="change in configurationHistory" :key="change.id" class="history-item">
            <div class="change-info">
              <div class="change-title">{{ change.description }}</div>
              <div class="change-meta">
                <span class="change-user">{{ change.user }}</span>
                <span class="change-date">{{ formatDate(change.timestamp) }}</span>
              </div>
            </div>
            <div class="change-actions">
              <button @click="viewChangeDetails(change)" class="btn btn-sm btn-outline-primary">
                <i class="fas fa-eye"></i>
              </button>
              <button @click="revertChange(change)" class="btn btn-sm btn-outline-danger">
                <i class="fas fa-undo"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// State
const activeTab = ref('general')
const isLoading = ref(false)
const isSaving = ref(false)
const changedTabs = ref(new Set())

// Configuration tabs
const configTabs = computed(() => [
  { id: 'general', name: 'General', icon: 'fas fa-cog', hasChanges: changedTabs.value.has('general') },
  { id: 'database', name: 'Database', icon: 'fas fa-database', hasChanges: changedTabs.value.has('database') },
  { id: 'security', name: 'Security', icon: 'fas fa-shield-alt', hasChanges: changedTabs.value.has('security') },
  { id: 'email', name: 'Email', icon: 'fas fa-envelope', hasChanges: changedTabs.value.has('email') },
  { id: 'api', name: 'API', icon: 'fas fa-code', hasChanges: changedTabs.value.has('api') },
  { id: 'storage', name: 'Storage', icon: 'fas fa-hdd', hasChanges: changedTabs.value.has('storage') }
])

// Configuration data
const configurations = ref({
  general: {
    appName: 'AdSellers Platform',
    appUrl: 'https://adsellers.com',
    defaultLanguage: 'en',
    defaultTimezone: 'UTC',
    maintenanceMode: false
  },
  database: {
    host: 'localhost',
    port: 5432,
    name: 'adsellers_db',
    poolSize: 20
  },
  security: {
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    twoFactorRequired: false,
    passwordComplexity: true,
    auditLogging: true
  },
  email: {
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    fromEmail: 'noreply@adsellers.com',
    fromName: 'AdSellers Platform'
  },
  api: {
    rateLimit: 1000,
    version: 'v2',
    keys: [
      {
        id: 1,
        name: 'Production API Key',
        masked: 'ak_live_**********************1234',
        status: 'active'
      },
      {
        id: 2,
        name: 'Development API Key',
        masked: 'ak_test_**********************5678',
        status: 'active'
      }
    ]
  },
  storage: {
    provider: 's3',
    maxFileSize: 100,
    usedSpace: 2147483648, // 2GB in bytes
    totalSpace: 10737418240, // 10GB in bytes
    fileCount: 15420
  }
})

// Configuration history
const configurationHistory = ref([
  {
    id: 1,
    description: 'Updated email SMTP settings',
    user: 'John Doe',
    timestamp: new Date('2024-01-10T10:30:00'),
    changes: ['email.smtpHost', 'email.smtpPort']
  },
  {
    id: 2,
    description: 'Enabled two-factor authentication requirement',
    user: 'Jane Smith',
    timestamp: new Date('2024-01-09T15:45:00'),
    changes: ['security.twoFactorRequired']
  },
  {
    id: 3,
    description: 'Increased API rate limit',
    user: 'Mike Johnson',
    timestamp: new Date('2024-01-08T09:15:00'),
    changes: ['api.rateLimit']
  }
])

// Computed properties
const hasUnsavedChanges = computed(() => changedTabs.value.size > 0)

// Methods
const markTabChanged = (tabId) => {
  changedTabs.value.add(tabId)
}

const refreshConfigurations = async () => {
  isLoading.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    notificationStore.addNotification({
      type: 'success',
      message: 'Configuration refreshed successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to refresh configuration'
    })
  } finally {
    isLoading.value = false
  }
}

const saveConfiguration = async () => {
  isSaving.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    changedTabs.value.clear()
    notificationStore.addNotification({
      type: 'success',
      message: 'Configuration saved successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to save configuration'
    })
  } finally {
    isSaving.value = false
  }
}

const resetConfiguration = () => {
  if (confirm('Are you sure you want to reset all unsaved changes?')) {
    // Reset to original values
    changedTabs.value.clear()
    notificationStore.addNotification({
      type: 'info',
      message: 'Configuration changes reset'
    })
  }
}

const exportConfiguration = () => {
  const configData = JSON.stringify(configurations.value, null, 2)
  const blob = new Blob([configData], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `system-config-${new Date().toISOString().split('T')[0]}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const testDatabaseConnection = async () => {
  try {
    // Simulate database connection test
    await new Promise(resolve => setTimeout(resolve, 1500))
    notificationStore.addNotification({
      type: 'success',
      message: 'Database connection successful'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Database connection failed'
    })
  }
}

const optimizeDatabase = async () => {
  if (confirm('This will optimize the database. Continue?')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 3000))
      notificationStore.addNotification({
        type: 'success',
        message: 'Database optimization completed'
      })
    } catch (error) {
      notificationStore.addNotification({
        type: 'error',
        message: 'Database optimization failed'
      })
    }
  }
}

const testEmailConfiguration = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    notificationStore.addNotification({
      type: 'success',
      message: 'Test email sent successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to send test email'
    })
  }
}

const generateNewApiKey = () => {
  const newKey = {
    id: Date.now(),
    name: 'New API Key',
    masked: 'ak_live_**********************' + Math.random().toString(36).substr(2, 4),
    status: 'active'
  }
  configurations.value.api.keys.push(newKey)
  markTabChanged('api')
  notificationStore.addNotification({
    type: 'success',
    message: 'New API key generated'
  })
}

const regenerateApiKey = (key) => {
  if (confirm(`Regenerate API key "${key.name}"? This will invalidate the current key.`)) {
    key.masked = 'ak_live_**********************' + Math.random().toString(36).substr(2, 4)
    markTabChanged('api')
    notificationStore.addNotification({
      type: 'success',
      message: 'API key regenerated'
    })
  }
}

const revokeApiKey = (key) => {
  if (confirm(`Revoke API key "${key.name}"? This action cannot be undone.`)) {
    const index = configurations.value.api.keys.findIndex(k => k.id === key.id)
    if (index > -1) {
      configurations.value.api.keys.splice(index, 1)
      markTabChanged('api')
      notificationStore.addNotification({
        type: 'success',
        message: 'API key revoked'
      })
    }
  }
}

const createBackup = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    notificationStore.addNotification({
      type: 'success',
      message: 'Configuration backup created successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to create backup'
    })
  }
}

const restoreFromBackup = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const config = JSON.parse(e.target.result)
          // Validate and restore configuration
          notificationStore.addNotification({
            type: 'success',
            message: 'Configuration restored from backup'
          })
        } catch (error) {
          notificationStore.addNotification({
            type: 'error',
            message: 'Invalid backup file'
          })
        }
      }
      reader.readAsText(file)
    }
  }
  input.click()
}

const viewChangeDetails = (change) => {
  // Show change details modal
  console.log('View change details:', change)
}

const revertChange = (change) => {
  if (confirm(`Revert change: "${change.description}"?`)) {
    notificationStore.addNotification({
      type: 'success',
      message: 'Change reverted successfully'
    })
  }
}

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

onMounted(() => {
  // Initialize component
})
</script>

<style scoped>
.system-configuration-panel {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.widget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.widget-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.widget-title i {
  margin-right: 0.5rem;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

.widget-content {
  padding: 0;
}

.config-tabs {
  border-bottom: 1px solid #e9ecef;
}

.nav-tabs {
  border: none;
  padding: 0 1.5rem;
}

.nav-link {
  border: none;
  border-radius: 0;
  color: #6c757d;
  padding: 1rem 1.5rem;
  position: relative;
  background: none;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
}

.nav-link:hover {
  color: #495057;
  background: #f8f9fa;
}

.nav-link.active {
  color: #667eea;
  background: white;
  border-bottom-color: #667eea;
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
  padding: 2rem 1.5rem;
}

.config-section {
  margin-bottom: 2rem;
}

.config-section h5 {
  margin-bottom: 1.5rem;
  color: #495057;
  font-weight: 600;
}

.config-section .row {
  margin-bottom: 1rem;
}

.security-options {
  margin-top: 1.5rem;
}

.security-options .form-check {
  margin-bottom: 0.75rem;
}

.database-actions,
.email-actions {
  margin-top: 1.5rem;
  display: flex;
  gap: 0.75rem;
}

.api-keys-section {
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.api-keys-section h6 {
  margin-bottom: 1rem;
  font-weight: 600;
}

.api-key-list {
  margin-bottom: 1rem;
}

.api-key-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 0.5rem;
}

.key-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.key-value {
  font-family: monospace;
  font-size: 0.875rem;
  color: #6c757d;
}

.key-status {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  text-transform: uppercase;
  font-weight: 600;
}

.key-status.active {
  background: #d1edff;
  color: #0c63e4;
}

.key-actions {
  display: flex;
  gap: 0.5rem;
}

.storage-stats {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.stat-card {
  flex: 1;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  text-align: center;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: #495057;
  margin-bottom: 0.25rem;
}

.stat-label {
  font-size: 0.875rem;
  color: #6c757d;
}

.config-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-top: 1px solid #e9ecef;
  background: #f8f9fa;
}

.action-group {
  display: flex;
  gap: 0.75rem;
}

.config-history {
  padding: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.config-history h5 {
  margin-bottom: 1rem;
  font-weight: 600;
}

.history-list {
  max-height: 300px;
  overflow-y: auto;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 0.5rem;
}

.change-info {
  flex: 1;
}

.change-title {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.change-meta {
  font-size: 0.875rem;
  color: #6c757d;
}

.change-user {
  margin-right: 1rem;
}
.change-actions {
  display: flex;
  gap: 0.5rem;
}

@media (max-width: 768px) {
  .nav-tabs {
    flex-wrap: wrap;
    padding: 0 1rem;
  }
  
  .nav-link {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }
  
  .tab-content {
    padding: 1.5rem 1rem;
  }
  
  .config-actions {
    flex-direction: column;
    gap: 1rem;
  }
  
  .action-group {
    width: 100%;
    justify-content: center;
  }
  
  .storage-stats {
    flex-direction: column;
  }
  
  .history-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .change-actions {
    align-self: flex-end;
  }
}
</style>


