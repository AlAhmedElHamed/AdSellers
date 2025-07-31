<template>
  <div class="setup-wizard">
    <div class="wizard-header">
      <h3 class="wizard-title">
        <i class="fas fa-magic"></i>
        System Setup Wizard
      </h3>
      <div class="wizard-progress">
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: progressPercentage + '%' }"
          ></div>
        </div>
        <span class="progress-text">Step {{ currentStep }} of {{ totalSteps }}</span>
      </div>
    </div>

    <div class="wizard-content">
      <!-- Step Navigation -->
      <div class="step-navigation">
        <div 
          v-for="(step, index) in steps" 
          :key="step.id"
          class="step-indicator"
          :class="{
            'completed': index < currentStep - 1,
            'active': index === currentStep - 1,
            'disabled': index > currentStep - 1
          }"
        >
          <div class="step-number">
            <i v-if="index < currentStep - 1" class="fas fa-check"></i>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <div class="step-label">{{ step.title }}</div>
        </div>
      </div>

      <!-- Step Content -->
      <div class="step-content">
        <!-- Step 1: Welcome -->
        <div v-if="currentStep === 1" class="step-panel">
          <div class="welcome-content">
            <div class="welcome-icon">
              <i class="fas fa-rocket"></i>
            </div>
            <h4>Welcome to AdSellers Platform</h4>
            <p class="welcome-description">
              This setup wizard will guide you through the initial configuration of your AdSellers platform. 
              We'll help you set up essential settings, create your first admin account, and configure 
              basic system preferences.
            </p>
            <div class="setup-checklist">
              <h5>What we'll configure:</h5>
              <ul>
                <li><i class="fas fa-check-circle"></i> Basic system settings</li>
                <li><i class="fas fa-check-circle"></i> Database configuration</li>
                <li><i class="fas fa-check-circle"></i> Admin account creation</li>
                <li><i class="fas fa-check-circle"></i> Email settings</li>
                <li><i class="fas fa-check-circle"></i> Security preferences</li>
                <li><i class="fas fa-check-circle"></i> Initial data setup</li>
              </ul>
            </div>
            <div class="estimated-time">
              <i class="fas fa-clock"></i>
              Estimated time: 10-15 minutes
            </div>
          </div>
        </div>

        <!-- Step 2: System Settings -->
        <div v-if="currentStep === 2" class="step-panel">
          <h4>Basic System Settings</h4>
          <p>Configure the fundamental settings for your platform.</p>
          
          <div class="form-section">
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Platform Name *</label>
                <input 
                  v-model="setupData.system.platformName" 
                  type="text" 
                  class="form-control"
                  placeholder="Enter platform name"
                  required
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Platform URL *</label>
                <input 
                  v-model="setupData.system.platformUrl" 
                  type="url" 
                  class="form-control"
                  placeholder="https://your-domain.com"
                  required
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Default Language</label>
                <select v-model="setupData.system.defaultLanguage" class="form-select">
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Default Timezone</label>
                <select v-model="setupData.system.defaultTimezone" class="form-select">
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time (ET)</option>
                  <option value="America/Chicago">Central Time (CT)</option>
                  <option value="America/Denver">Mountain Time (MT)</option>
                  <option value="America/Los_Angeles">Pacific Time (PT)</option>
                </select>
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Default Currency</label>
                <select v-model="setupData.system.defaultCurrency" class="form-select">
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="CAD">CAD - Canadian Dollar</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Date Format</label>
                <select v-model="setupData.system.dateFormat" class="form-select">
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Database Configuration -->
        <div v-if="currentStep === 3" class="step-panel">
          <h4>Database Configuration</h4>
          <p>Configure your database connection settings.</p>
          
          <div class="form-section">
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Database Type</label>
                <select v-model="setupData.database.type" class="form-select">
                  <option value="postgresql">PostgreSQL</option>
                  <option value="mysql">MySQL</option>
                  <option value="sqlite">SQLite</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Database Host *</label>
                <input 
                  v-model="setupData.database.host" 
                  type="text" 
                  class="form-control"
                  placeholder="localhost"
                  required
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Database Port</label>
                <input 
                  v-model="setupData.database.port" 
                  type="number" 
                  class="form-control"
                  placeholder="5432"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Database Name *</label>
                <input 
                  v-model="setupData.database.name" 
                  type="text" 
                  class="form-control"
                  placeholder="adsellers_db"
                  required
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Username *</label>
                <input 
                  v-model="setupData.database.username" 
                  type="text" 
                  class="form-control"
                  placeholder="Database username"
                  required
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Password *</label>
                <input 
                  v-model="setupData.database.password" 
                  type="password" 
                  class="form-control"
                  placeholder="Database password"
                  required
                >
              </div>
            </div>
            <div class="database-test">
              <button @click="testDatabaseConnection" class="btn btn-outline-primary" :disabled="isTestingConnection">
                <span v-if="isTestingConnection" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fas fa-plug me-2"></i>
                {{ isTestingConnection ? 'Testing...' : 'Test Connection' }}
              </button>
              <div v-if="connectionTestResult" class="test-result" :class="connectionTestResult.type">
                <i :class="connectionTestResult.type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'"></i>
                {{ connectionTestResult.message }}
              </div>
            </div>
          </div>
        </div>

        <!-- Step 4: Admin Account -->
        <div v-if="currentStep === 4" class="step-panel">
          <h4>Create Admin Account</h4>
          <p>Set up your primary administrator account.</p>
          
          <div class="form-section">
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">First Name *</label>
                <input 
                  v-model="setupData.admin.firstName" 
                  type="text" 
                  class="form-control"
                  placeholder="Enter first name"
                  required
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Last Name *</label>
                <input 
                  v-model="setupData.admin.lastName" 
                  type="text" 
                  class="form-control"
                  placeholder="Enter last name"
                  required
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Email Address *</label>
                <input 
                  v-model="setupData.admin.email" 
                  type="email" 
                  class="form-control"
                  placeholder="admin@example.com"
                  required
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">Phone Number</label>
                <input 
                  v-model="setupData.admin.phone" 
                  type="tel" 
                  class="form-control"
                  placeholder="+1 (555) 123-4567"
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">Password *</label>
                <input 
                  v-model="setupData.admin.password" 
                  type="password" 
                  class="form-control"
                  placeholder="Enter secure password"
                  required
                >
                <div class="password-strength">
                  <div class="strength-bar">
                    <div 
                      class="strength-fill" 
                      :class="passwordStrength.class"
                      :style="{ width: passwordStrength.percentage + '%' }"
                    ></div>
                  </div>
                  <span class="strength-text">{{ passwordStrength.text }}</span>
                </div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Confirm Password *</label>
                <input 
                  v-model="setupData.admin.confirmPassword" 
                  type="password" 
                  class="form-control"
                  placeholder="Confirm password"
                  required
                >
                <div v-if="setupData.admin.confirmPassword && !passwordsMatch" class="password-mismatch">
                  <i class="fas fa-exclamation-triangle"></i>
                  Passwords do not match
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 5: Email Configuration -->
        <div v-if="currentStep === 5" class="step-panel">
          <h4>Email Configuration</h4>
          <p>Configure email settings for notifications and communications.</p>
          
          <div class="form-section">
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">SMTP Host *</label>
                <input 
                  v-model="setupData.email.smtpHost" 
                  type="text" 
                  class="form-control"
                  placeholder="smtp.gmail.com"
                  required
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">SMTP Port *</label>
                <input 
                  v-model="setupData.email.smtpPort" 
                  type="number" 
                  class="form-control"
                  placeholder="587"
                  required
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">From Email *</label>
                <input 
                  v-model="setupData.email.fromEmail" 
                  type="email" 
                  class="form-control"
                  placeholder="noreply@example.com"
                  required
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">From Name</label>
                <input 
                  v-model="setupData.email.fromName" 
                  type="text" 
                  class="form-control"
                  placeholder="AdSellers Platform"
                >
              </div>
            </div>
            <div class="row">
              <div class="col-md-6">
                <label class="form-label">SMTP Username</label>
                <input 
                  v-model="setupData.email.smtpUsername" 
                  type="text" 
                  class="form-control"
                  placeholder="SMTP username"
                >
              </div>
              <div class="col-md-6">
                <label class="form-label">SMTP Password</label>
                <input 
                  v-model="setupData.email.smtpPassword" 
                  type="password" 
                  class="form-control"
                  placeholder="SMTP password"
                >
              </div>
            </div>
            <div class="email-options">
              <div class="form-check">
                <input 
                  v-model="setupData.email.useSSL" 
                  type="checkbox" 
                  class="form-check-input"
                >
                <label class="form-check-label">Use SSL/TLS</label>
              </div>
            </div>
            <div class="email-test">
              <button @click="testEmailConfiguration" class="btn btn-outline-primary" :disabled="isTestingEmail">
                <span v-if="isTestingEmail" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else class="fas fa-envelope me-2"></i>
                {{ isTestingEmail ? 'Sending...' : 'Send Test Email' }}
              </button>
              <div v-if="emailTestResult" class="test-result" :class="emailTestResult.type">
                <i :class="emailTestResult.type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'"></i>
                {{ emailTestResult.message }}
              </div>
            </div>
          </div>
        </div>

        <!-- Step 6: Security Settings -->
        <div v-if="currentStep === 6" class="step-panel">
          <h4>Security Settings</h4>
          <p>Configure security preferences for your platform.</p>
          
          <div class="form-section">
            <div class="security-options">
              <div class="option-group">
                <h6>Authentication</h6>
                <div class="form-check">
                  <input 
                    v-model="setupData.security.requireTwoFactor" 
                    type="checkbox" 
                    class="form-check-input"
                  >
                  <label class="form-check-label">Require Two-Factor Authentication</label>
                </div>
                <div class="form-check">
                  <input 
                    v-model="setupData.security.enforcePasswordComplexity" 
                    type="checkbox" 
                    class="form-check-input"
                  >
                  <label class="form-check-label">Enforce Password Complexity</label>
                </div>
              </div>
              
              <div class="option-group">
                <h6>Session Management</h6>
                <div class="row">
                  <div class="col-md-6">
                    <label class="form-label">Session Timeout (minutes)</label>
                    <input 
                      v-model="setupData.security.sessionTimeout" 
                      type="number" 
                      class="form-control"
                      min="5"
                      max="480"
                    >
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Max Login Attempts</label>
                    <input 
                      v-model="setupData.security.maxLoginAttempts" 
                      type="number" 
                      class="form-control"
                      min="3"
                      max="10"
                    >
                  </div>
                </div>
              </div>
              
              <div class="option-group">
                <h6>Logging & Monitoring</h6>
                <div class="form-check">
                  <input 
                    v-model="setupData.security.enableAuditLogging" 
                    type="checkbox" 
                    class="form-check-input"
                  >
                  <label class="form-check-label">Enable Audit Logging</label>
                </div>
                <div class="form-check">
                  <input 
                    v-model="setupData.security.enableSecurityAlerts" 
                    type="checkbox" 
                    class="form-check-input"
                  >
                  <label class="form-check-label">Enable Security Alerts</label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 7: Review & Complete -->
        <div v-if="currentStep === 7" class="step-panel">
          <h4>Review & Complete Setup</h4>
          <p>Please review your configuration before completing the setup.</p>
          
          <div class="review-sections">
            <div class="review-section">
              <h6><i class="fas fa-cog"></i> System Settings</h6>
              <div class="review-item">
                <span class="label">Platform Name:</span>
                <span class="value">{{ setupData.system.platformName }}</span>
              </div>
              <div class="review-item">
                <span class="label">Platform URL:</span>
                <span class="value">{{ setupData.system.platformUrl }}</span>
              </div>
              <div class="review-item">
                <span class="label">Language:</span>
                <span class="value">{{ setupData.system.defaultLanguage }}</span>
              </div>
            </div>
            
            <div class="review-section">
              <h6><i class="fas fa-database"></i> Database</h6>
              <div class="review-item">
                <span class="label">Type:</span>
                <span class="value">{{ setupData.database.type }}</span>
              </div>
              <div class="review-item">
                <span class="label">Host:</span>
                <span class="value">{{ setupData.database.host }}:{{ setupData.database.port }}</span>
              </div>
              <div class="review-item">
                <span class="label">Database:</span>
                <span class="value">{{ setupData.database.name }}</span>
              </div>
            </div>
            
            <div class="review-section">
              <h6><i class="fas fa-user-shield"></i> Admin Account</h6>
              <div class="review-item">
                <span class="label">Name:</span>
                <span class="value">{{ setupData.admin.firstName }} {{ setupData.admin.lastName }}</span>
              </div>
              <div class="review-item">
                <span class="label">Email:</span>
                <span class="value">{{ setupData.admin.email }}</span>
              </div>
            </div>
            
            <div class="review-section">
              <h6><i class="fas fa-envelope"></i> Email Configuration</h6>
              <div class="review-item">
                <span class="label">SMTP Host:</span>
                <span class="value">{{ setupData.email.smtpHost }}:{{ setupData.email.smtpPort }}</span>
              </div>
              <div class="review-item">
                <span class="label">From Email:</span>
                <span class="value">{{ setupData.email.fromEmail }}</span>
              </div>
            </div>
          </div>
          
          <div class="setup-confirmation">
            <div class="form-check">
              <input 
                v-model="confirmSetup" 
                type="checkbox" 
                class="form-check-input"
                required
              >
              <label class="form-check-label">
                I confirm that the above configuration is correct and I want to complete the setup.
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation Buttons -->
      <div class="wizard-navigation">
        <button 
          v-if="currentStep > 1" 
          @click="previousStep" 
          class="btn btn-outline-secondary"
          :disabled="isProcessing"
        >
          <i class="fas fa-arrow-left me-2"></i>
          Previous
        </button>
        
        <div class="nav-spacer"></div>
        
        <button 
          v-if="currentStep < totalSteps" 
          @click="nextStep" 
          class="btn btn-primary"
          :disabled="!canProceed || isProcessing"
        >
          Next
          <i class="fas fa-arrow-right ms-2"></i>
        </button>
        
        <button 
          v-if="currentStep === totalSteps" 
          @click="completeSetup" 
          class="btn btn-success"
          :disabled="!canComplete || isProcessing"
        >
          <span v-if="isProcessing" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-check me-2"></i>
          {{ isProcessing ? 'Setting up...' : 'Complete Setup' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// State
const currentStep = ref(1)
const totalSteps = ref(7)
const isProcessing = ref(false)
const isTestingConnection = ref(false)
const isTestingEmail = ref(false)
const connectionTestResult = ref(null)
const emailTestResult = ref(null)
const confirmSetup = ref(false)

// Steps configuration
const steps = ref([
  { id: 1, title: 'Welcome' },
  { id: 2, title: 'System Settings' },
  { id: 3, title: 'Database' },
  { id: 4, title: 'Admin Account' },
  { id: 5, title: 'Email Config' },
  { id: 6, title: 'Security' },
  { id: 7, title: 'Review' }
])

// Setup data
const setupData = ref({
  system: {
    platformName: '',
    platformUrl: '',
    defaultLanguage: 'en',
    defaultTimezone: 'UTC',
    defaultCurrency: 'USD',
    dateFormat: 'MM/DD/YYYY'
  },
  database: {
    type: 'postgresql',
    host: 'localhost',
    port: 5432,
    name: '',
    username: '',
    password: ''
  },
  admin: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  },
  email: {
    smtpHost: '',
    smtpPort: 587,
    fromEmail: '',
    fromName: '',
    smtpUsername: '',
    smtpPassword: '',
    useSSL: true
  },
  security: {
    requireTwoFactor: false,
    enforcePasswordComplexity: true,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    enableAuditLogging: true,
    enableSecurityAlerts: true
  }
})

// Computed properties
const progressPercentage = computed(() => {
  return Math.round((currentStep.value / totalSteps.value) * 100)
})

const passwordStrength = computed(() => {
  const password = setupData.value.admin.password
  if (!password) return { percentage: 0, class: '', text: '' }
  
  let score = 0
  if (password.length >= 8) score += 25
  if (/[a-z]/.test(password)) score += 25
  if (/[A-Z]/.test(password)) score += 25
  if (/[0-9]/.test(password)) score += 25
  if (/[^A-Za-z0-9]/.test(password)) score += 25
  
  if (score <= 25) return { percentage: score, class: 'weak', text: 'Weak' }
  if (score <= 50) return { percentage: score, class: 'fair', text: 'Fair' }
  if (score <= 75) return { percentage: score, class: 'good', text: 'Good' }
  return { percentage: score, class: 'strong', text: 'Strong' }
})

const passwordsMatch = computed(() => {
  return setupData.value.admin.password === setupData.value.admin.confirmPassword
})

const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return true
    case 2:
      return setupData.value.system.platformName && setupData.value.system.platformUrl
    case 3:
      return setupData.value.database.host && setupData.value.database.name && 
             setupData.value.database.username && setupData.value.database.password
    case 4:
      return setupData.value.admin.firstName && setupData.value.admin.lastName && 
             setupData.value.admin.email && setupData.value.admin.password && 
             passwordsMatch.value
    case 5:
      return setupData.value.email.smtpHost && setupData.value.email.smtpPort && 
             setupData.value.email.fromEmail
    case 6:
      return true
    default:
      return false
  }
})

const canComplete = computed(() => {
  return confirmSetup.value && canProceed.value
})

// Methods
const nextStep = () => {
  if (currentStep.value < totalSteps.value && canProceed.value) {
    currentStep.value++
  }
}

const previousStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const testDatabaseConnection = async () => {
  isTestingConnection.value = true
  connectionTestResult.value = null
  
  try {
    // Simulate database connection test
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Simulate random success/failure for demo
    const success = Math.random() > 0.3
    
    if (success) {
      connectionTestResult.value = {
        type: 'success',
        message: 'Database connection successful!'
      }
    } else {
      connectionTestResult.value = {
        type: 'error',
        message: 'Failed to connect to database. Please check your settings.'
      }
    }
  } catch (error) {
    connectionTestResult.value = {
      type: 'error',
      message: 'Connection test failed'
    }
  } finally {
    isTestingConnection.value = false
  }
}

const testEmailConfiguration = async () => {
  isTestingEmail.value = true
  emailTestResult.value = null
  
  try {
    // Simulate email test
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Simulate random success/failure for demo
    const success = Math.random() > 0.3
    
    if (success) {
      emailTestResult.value = {
        type: 'success',
        message: 'Test email sent successfully!'
      }
    } else {
      emailTestResult.value = {
        type: 'error',
        message: 'Failed to send test email. Please check your SMTP settings.'
      }
    }
  } catch (error) {
    emailTestResult.value = {
      type: 'error',
      message: 'Email test failed'
    }
  } finally {
    isTestingEmail.value = false
  }
}

const completeSetup = async () => {
  if (!canComplete.value) return
  
  isProcessing.value = true
  
  try {
    // Simulate setup process
    await new Promise(resolve => setTimeout(resolve, 5000))
    
    notificationStore.addNotification({
      type: 'success',
      message: 'System setup completed successfully! Welcome to AdSellers Platform.'
    })
    
    // Redirect to dashboard or login
    // router.push('/dashboard')
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Setup failed. Please try again.'
    })
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => {
  // Initialize wizard
})
</script>

<style scoped>
.setup-wizard {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.wizard-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  text-align: center;
}

.wizard-title {
  margin: 0 0 1rem 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.wizard-title i {
  margin-right: 0.5rem;
}

.wizard-progress {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.progress-bar {
  width: 200px;
  height: 8px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: white;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.875rem;
  font-weight: 500;
}

.wizard-content {
  padding: 2rem;
}

.step-navigation {
  display: flex;
  justify-content: center;
  margin-bottom: 3rem;
  gap: 1rem;
}

.step-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  opacity: 0.5;
  transition: opacity 0.3s ease;
}

.step-indicator.active,
.step-indicator.completed {
  opacity: 1;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  border: 2px solid #e9ecef;
  background: white;
  color: #6c757d;
  transition: all 0.3s ease;
}

.step-indicator.active .step-number {
  border-color: #667eea;
  background: #667eea;
  color: white;
}

.step-indicator.completed .step-number {
  border-color: #28a745;
  background: #28a745;
  color: white;
}

.step-label {
  font-size: 0.875rem;
  font-weight: 500;
  text-align: center;
}

.step-content {
  min-height: 400px;
  margin-bottom: 2rem;
}

.step-panel {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.welcome-content {
  text-align: center;
  padding: 2rem 0;
}

.welcome-icon {
  font-size: 4rem;
  color: #667eea;
  margin-bottom: 1.5rem;
}

.welcome-content h4 {
  margin-bottom: 1rem;
  color: #495057;
}

.welcome-description {
  font-size: 1.1rem;
  color: #6c757d;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.setup-checklist {
  text-align: left;
  max-width: 400px;
  margin: 0 auto 2rem;
}

.setup-checklist h5 {
  margin-bottom: 1rem;
  color: #495057;
}

.setup-checklist ul {
  list-style: none;
  padding: 0;
}

.setup-checklist li {
  padding: 0.5rem 0;
  color: #6c757d;
}

.setup-checklist li i {
  color: #28a745;
  margin-right: 0.5rem;
}

.estimated-time {
  color: #6c757d;
  font-size: 0.875rem;
}

.estimated-time i {
  margin-right: 0.5rem;
}

.step-panel h4 {
  margin-bottom: 0.5rem;
  color: #495057;
}

.step-panel p {
  color: #6c757d;
  margin-bottom: 2rem;
}

.form-section {
  margin-bottom: 2rem;
}

.form-section .row {
  margin-bottom: 1rem;
}

.database-test,
.email-test {
  margin-top: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.test-result {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.test-result.success {
  background: #d1edff;
  color: #0c63e4;
}

.test-result.error {
  background: #f8d7da;
  color: #721c24;
}

.password-strength {
  margin-top: 0.5rem;
}

.strength-bar {
  height: 4px;
  background: #e9ecef;
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 0.25rem;
}

.strength-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.strength-fill.weak {
  background: #dc3545;
}

.strength-fill.fair {
  background: #fd7e14;
}

.strength-fill.good {
  background: #ffc107;
}

.strength-fill.strong {
  background: #28a745;
}

.strength-text {
  font-size: 0.75rem;
  font-weight: 500;
}

.password-mismatch {
  color: #dc3545;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.password-mismatch i {
  margin-right: 0.25rem;
}

.security-options {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.option-group h6 {
  margin-bottom: 1rem;
  color: #495057;
  font-weight: 600;
}

.option-group .form-check {
  margin-bottom: 0.75rem;
}

.email-options {
  margin-top: 1rem;
}

.review-sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.review-section {
  padding: 1.5rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  background: #f8f9fa;
}

.review-section h6 {
  margin-bottom: 1rem;
  color: #495057;
  font-weight: 600;
}

.review-section h6 i {
  margin-right: 0.5rem;
  color: #667eea;
}

.review-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e9ecef;
}

.review-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.review-item .label {
  font-weight: 500;
  color: #6c757d;
}

.review-item .value {
  color: #495057;
  text-align: right;
}

.setup-confirmation {
  padding: 1.5rem;
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  margin-top: 2rem;
}

.wizard-navigation {
  display: flex;
  align-items: center;
  padding-top: 2rem;
  border-top: 1px solid #e9ecef;
}

.nav-spacer {
  flex: 1;
}

@media (max-width: 768px) {
  .wizard-content {
    padding: 1rem;
  }
  
  .step-navigation {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  
  .step-indicator {
    flex: 1;
    min-width: 80px;
  }
  
  .step-label {
    font-size: 0.75rem;
  }
  
  .review-sections {
    grid-template-columns: 1fr;
  }
  
  .wizard-navigation {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-spacer {
    display: none;
  }
}
</style>


