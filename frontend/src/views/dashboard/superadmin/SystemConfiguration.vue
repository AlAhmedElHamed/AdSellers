<template>
  <div class="system-configuration">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>
          <i class="fas fa-cogs"></i>
          System Configuration
        </h1>
        <p class="page-description">
          Manage system-wide settings, integrations, and configuration options
        </p>
      </div>
      <div class="header-actions">
        <button @click="exportConfig" class="btn btn-outline-primary">
          <i class="fas fa-download"></i>
          Export Config
        </button>
        <button @click="showImportModal = true" class="btn btn-outline-secondary">
          <i class="fas fa-upload"></i>
          Import Config
        </button>
        <button @click="saveAllConfigurations" class="btn btn-primary" :disabled="isSaving">
          <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-save"></i>
          Save All
        </button>
      </div>
    </div>

    <!-- Configuration Status -->
    <div class="config-status-grid">
      <div class="status-card">
        <div class="status-icon">
          <i class="fas fa-check-circle text-success"></i>
        </div>
        <div class="status-info">
          <h3>Database</h3>
          <p>Connected</p>
        </div>
      </div>
      <div class="status-card">
        <div class="status-icon">
          <i class="fas fa-check-circle text-success"></i>
        </div>
        <div class="status-info">
          <h3>Email Service</h3>
          <p>Operational</p>
        </div>
      </div>
      <div class="status-card">
        <div class="status-icon">
          <i class="fas fa-check-circle text-success"></i>
        </div>
        <div class="status-info">
          <h3>Storage</h3>
          <p>Available</p>
        </div>
      </div>
      <div class="status-card">
        <div class="status-icon">
          <i class="fas fa-check-circle text-success"></i>
        </div>
        <div class="status-info">
          <h3>API Services</h3>
          <p>Running</p>
        </div>
      </div>
    </div>

    <!-- Configuration Tabs -->
    <div class="config-tabs">
      <nav class="nav-tabs">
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

      <div class="tab-content">
        <!-- General Configuration -->
        <div v-if="activeTab === 'general'" class="config-section">
          <h3>General Settings</h3>
          <div class="config-grid">
            <div class="config-item">
              <label>Platform Name</label>
              <input v-model="configs.general.platformName" type="text" class="form-control" />
            </div>
            <div class="config-item">
              <label>Platform URL</label>
              <input v-model="configs.general.platformUrl" type="url" class="form-control" />
            </div>
            <div class="config-item">
              <label>Default Language</label>
              <select v-model="configs.general.defaultLanguage" class="form-control">
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
              </select>
            </div>
            <div class="config-item">
              <label>Timezone</label>
              <select v-model="configs.general.timezone" class="form-control">
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Database Configuration -->
        <div v-if="activeTab === 'database'" class="config-section">
          <h3>Database Configuration</h3>
          <div class="config-grid">
            <div class="config-item">
              <label>Database Type</label>
              <select v-model="configs.database.type" class="form-control">
                <option value="postgresql">PostgreSQL</option>
                <option value="mysql">MySQL</option>
                <option value="mongodb">MongoDB</option>
              </select>
            </div>
            <div class="config-item">
              <label>Host</label>
              <input v-model="configs.database.host" type="text" class="form-control" />
            </div>
            <div class="config-item">
              <label>Port</label>
              <input v-model="configs.database.port" type="number" class="form-control" />
            </div>
            <div class="config-item">
              <label>Database Name</label>
              <input v-model="configs.database.database" type="text" class="form-control" />
            </div>
          </div>
          
          <div class="config-actions">
            <button @click="testDatabaseConnection" class="btn btn-outline-primary" :disabled="isTestingDb">
              <span v-if="isTestingDb" class="spinner-border spinner-border-sm me-2"></span>
              Test Connection
            </button>
            <div v-if="dbTestResult" class="test-result" :class="dbTestResult.type">
              <i :class="dbTestResult.type === 'success' ? 'fas fa-check' : 'fas fa-times'"></i>
              {{ dbTestResult.message }}
            </div>
          </div>
        </div>

        <!-- Email Configuration -->
        <div v-if="activeTab === 'email'" class="config-section">
          <h3>Email Configuration</h3>
          <div class="config-grid">
            <div class="config-item">
              <label>SMTP Host</label>
              <input v-model="configs.email.host" type="text" class="form-control" />
            </div>
            <div class="config-item">
              <label>SMTP Port</label>
              <input v-model="configs.email.port" type="number" class="form-control" />
            </div>
            <div class="config-item">
              <label>Username</label>
              <input v-model="configs.email.username" type="text" class="form-control" />
            </div>
            <div class="config-item">
              <label>From Address</label>
              <input v-model="configs.email.fromAddress" type="email" class="form-control" />
            </div>
          </div>

          <div class="config-actions">
            <button @click="testEmailConnection" class="btn btn-outline-primary" :disabled="isTestingEmail">
              <span v-if="isTestingEmail" class="spinner-border spinner-border-sm me-2"></span>
              Test Email
            </button>
            <div v-if="emailTestResult" class="test-result" :class="emailTestResult.type">
              <i :class="emailTestResult.type === 'success' ? 'fas fa-check' : 'fas fa-times'"></i>
              {{ emailTestResult.message }}
            </div>
          </div>
        </div>

        <!-- Security Configuration -->
        <div v-if="activeTab === 'security'" class="config-section">
          <h3>Security Settings</h3>
          <div class="config-grid">
            <div class="config-item">
              <label>Session Timeout (minutes)</label>
              <input v-model="configs.security.sessionTimeout" type="number" class="form-control" />
            </div>
            <div class="config-item">
              <label>Max Login Attempts</label>
              <input v-model="configs.security.maxLoginAttempts" type="number" class="form-control" />
            </div>
            <div class="config-item">
              <label>Password Policy</label>
              <select v-model="configs.security.passwordPolicy" class="form-control">
                <option value="basic">Basic</option>
                <option value="strong">Strong</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
          </div>

          <div class="config-options">
            <div class="checkbox-label">
              <input v-model="configs.security.twoFactorAuth" type="checkbox" />
              <span>Enable Two-Factor Authentication</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Import Modal -->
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
            <input @change="handleFileSelect" type="file" accept=".json" class="form-control" />
          </div>
          <div class="modal-actions">
            <button @click="showImportModal = false" class="btn btn-secondary">Cancel</button>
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

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

// Initialize the notification store
const notificationStore = useNotificationStore()

// Type definitions
interface EmailConfig {
  host: string;
  port: number;
  fromAddress: string;
  username: string;
  password: string;
  encryption: boolean;
}

interface DatabaseConfig {
  type: string;
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl: boolean;
}

interface SecurityConfig {
  sessionTimeout: number;
  maxLoginAttempts: number;
  passwordPolicy: string;
  twoFactorAuth: boolean;
}

interface GeneralConfig {
  platformName: string;
  platformUrl: string;
  defaultLanguage: string;
  timezone: string;
}

interface TestResult {
  type: string;
  message: string;
}

interface ConfigTab {
  id: string;
  name: string;
  icon: string;
  hasChanges: boolean;
}

// State
const activeTab = ref('general')
const isSaving = ref(false)
const isTestingDb = ref(false)
const isTestingEmail = ref(false)
const isImporting = ref(false)
const showImportModal = ref(false)
const selectedFile = ref<File | null>(null)
const dbTestResult = ref<TestResult | null>(null)
const emailTestResult = ref<TestResult | null>(null)

// Configuration data
const configs = ref({
  general: {
    platformName: 'AdSellers Platform',
    platformUrl: 'https://app.adsellers.com',
    defaultLanguage: 'en',
    timezone: 'UTC'
  } as GeneralConfig,
  database: {
    type: 'postgresql',
    host: 'localhost',
    port: 5432,
    database: 'adsellers',
    username: 'admin',
    password: '',
    ssl: true
  } as DatabaseConfig,
  email: {
    host: 'smtp.gmail.com',
    port: 587,
    fromAddress: 'no-reply@adsellers.com',
    username: '',
    password: '',
    encryption: true
  } as EmailConfig,
  security: {
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordPolicy: 'strong',
    twoFactorAuth: false
  } as SecurityConfig
})

// Computed
const configTabs = computed<ConfigTab[]>(() => [
  { id: 'general', name: 'General', icon: 'fas fa-cog', hasChanges: false },
  { id: 'database', name: 'Database', icon: 'fas fa-database', hasChanges: false },
  { id: 'email', name: 'Email', icon: 'fas fa-envelope', hasChanges: false },
  { id: 'security', name: 'Security', icon: 'fas fa-shield-alt', hasChanges: false }
])

// Methods
const saveAllConfigurations = async (): Promise<void> => {
  isSaving.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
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

const testDatabaseConnection = async (): Promise<void> => {
  isTestingDb.value = true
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

const testEmailConnection = async (): Promise<void> => {
  isTestingEmail.value = true
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    emailTestResult.value = {
      type: 'success',
      message: 'Email configuration is valid'
    }
  } catch (error) {
    emailTestResult.value = {
      type: 'error',
      message: 'Email configuration failed'
    }
  } finally {
    isTestingEmail.value = false
  }
}

const exportConfig = (): void => {
  const configData = {
    general: configs.value.general,
    database: { ...configs.value.database, password: '[REDACTED]' },
    email: { ...configs.value.email, password: '[REDACTED]' },
    security: configs.value.security
  }
  
  const blob = new Blob([JSON.stringify(configData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `adsellers-config-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  
  notificationStore.addNotification({
    type: 'success',
    message: 'Configuration exported successfully'
  })
}

const handleFileSelect = (event: Event): void => {
  const target = event.target as HTMLInputElement
  selectedFile.value = target.files ? target.files[0] : null
}

const importConfiguration = async (): Promise<void> => {
  if (!selectedFile.value) return
  
  isImporting.value = true
  try {
    // Simulate file processing
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    showImportModal.value = false
    selectedFile.value = null
    
    notificationStore.addNotification({
      type: 'success',
      message: 'Configuration imported successfully'
    })
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Failed to import configuration'
    })
  } finally {
    isImporting.value = false
  }
}

// Lifecycle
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
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.status-icon {
  font-size: 1.5rem;
}

.status-info h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #2c3e50;
}

.status-info p {
  margin: 0.25rem 0 0 0;
  color: #6c757d;
  font-size: 0.875rem;
}

.config-tabs {
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
}

.nav-tabs {
  border-bottom: 1px solid #e9ecef;
  padding: 0 1.5rem;
  display: flex;
  overflow-x: auto;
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
  white-space: nowrap;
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
  border-radius: 4px;
  font-size: 0.875rem;
}

.test-result.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.test-result.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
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

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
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
  
  .config-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-content {
    width: 95%;
    margin: 1rem;
  }
}
</style>
