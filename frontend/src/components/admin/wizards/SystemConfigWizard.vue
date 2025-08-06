<template>
  <div class="system-config-wizard">
    <div class="wizard-overlay" @click="closeWizard"></div>
    <div class="wizard-container">
      <div class="wizard-header">
        <div class="header-content">
          <h2 class="wizard-title">
            <i class="fas fa-cogs"></i>
            System Configuration Wizard
          </h2>
          <p class="wizard-subtitle">Configure system settings and preferences</p>
        </div>
        <button @click="closeWizard" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="wizard-progress">
        <div class="progress-steps">
          <div 
            v-for="(step, index) in steps" 
            :key="step.id" 
            class="progress-step"
            :class="{
              'active': currentStep === index + 1,
              'completed': currentStep > index + 1,
              'disabled': currentStep < index + 1
            }"
          >
            <div class="step-indicator">
              <i v-if="currentStep > index + 1" class="fas fa-check"></i>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <div class="step-info">
              <div class="step-title">{{ step.title }}</div>
              <div class="step-description">{{ step.description }}</div>
            </div>
          </div>
        </div>
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: `${(currentStep / steps.length) * 100}%` }"
          ></div>
        </div>
      </div>

      <div class="wizard-content">
        <!-- Step 1: General Settings -->
        <div v-if="currentStep === 1" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-sliders-h"></i>
              General Settings
            </h3>
            <p class="step-description">Configure basic system settings and preferences</p>
          </div>
          <div class="step-content">
            <div class="settings-section">
              <h4 class="section-title">System Information</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label required">System Name</label>
                  <input 
                    v-model="configData.general.systemName" 
                    type="text" 
                    class="form-input"
                    placeholder="Enter system name"
                    :class="{ 'error': errors.systemName }"
                  >
                  <span v-if="errors.systemName" class="error-message">{{ errors.systemName }}</span>
                </div>
                <div class="form-group">
                  <label class="form-label required">Environment</label>
                  <select v-model="configData.general.environment" class="form-select" :class="{ 'error': errors.environment }">
                    <option value="">Select environment</option>
                    <option value="development">Development</option>
                    <option value="staging">Staging</option>
                    <option value="production">Production</option>
                  </select>
                  <span v-if="errors.environment" class="error-message">{{ errors.environment }}</span>
                </div>
                <div class="form-group">
                  <label class="form-label">System URL</label>
                  <input 
                    v-model="configData.general.systemUrl" 
                    type="url" 
                    class="form-input"
                    placeholder="https://your-domain.com"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Admin Email</label>
                  <input 
                    v-model="configData.general.adminEmail" 
                    type="email" 
                    class="form-input"
                    placeholder="admin@company.com"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Time Zone</label>
                  <select v-model="configData.general.timezone" class="form-select">
                    <option value="">Select timezone</option>
                    <option v-for="tz in timezones" :key="tz.value" :value="tz.value">
                      {{ tz.label }}
                    </option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Default Language</label>
                  <select v-model="configData.general.defaultLanguage" class="form-select">
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="it">Italian</option>
                  </select>
                </div>
              </div>
            </div>

            <div class="settings-section">
              <h4 class="section-title">System Preferences</h4>
              <div class="preference-options">
                <label class="preference-toggle">
                  <input 
                    type="checkbox" 
                    v-model="configData.general.maintenanceMode"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="preference-info">
                    <div class="preference-name">Maintenance Mode</div>
                    <div class="preference-description">Enable maintenance mode to restrict system access</div>
                  </div>
                </label>
                <label class="preference-toggle">
                  <input 
                    type="checkbox" 
                    v-model="configData.general.debugMode"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="preference-info">
                    <div class="preference-name">Debug Mode</div>
                    <div class="preference-description">Enable debug mode for detailed error logging</div>
                  </div>
                </label>
                <label class="preference-toggle">
                  <input 
                    type="checkbox" 
                    v-model="configData.general.autoBackup"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="preference-info">
                    <div class="preference-name">Auto Backup</div>
                    <div class="preference-description">Automatically backup system data daily</div>
                  </div>
                </label>
                <label class="preference-toggle">
                  <input 
                    type="checkbox" 
                    v-model="configData.general.analyticsEnabled"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="preference-info">
                    <div class="preference-name">Analytics Tracking</div>
                    <div class="preference-description">Enable system usage analytics and tracking</div>
                  </div>
                </label>
              </div>
            </div>

            <div class="settings-section">
              <h4 class="section-title">Performance Settings</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Session Timeout (minutes)</label>
                  <input 
                    v-model.number="configData.general.sessionTimeout" 
                    type="number" 
                    class="form-input"
                    min="5"
                    max="1440"
                    placeholder="30"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Max Upload Size (MB)</label>
                  <input 
                    v-model.number="configData.general.maxUploadSize" 
                    type="number" 
                    class="form-input"
                    min="1"
                    max="1024"
                    placeholder="100"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Cache Duration (hours)</label>
                  <input 
                    v-model.number="configData.general.cacheDuration" 
                    type="number" 
                    class="form-input"
                    min="1"
                    max="168"
                    placeholder="24"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">API Rate Limit (requests/minute)</label>
                  <input 
                    v-model.number="configData.general.apiRateLimit" 
                    type="number" 
                    class="form-input"
                    min="10"
                    max="10000"
                    placeholder="1000"
                  >
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Security Settings -->
        <div v-if="currentStep === 2" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-shield-alt"></i>
              Security Settings
            </h3>
            <p class="step-description">Configure security policies and authentication settings</p>
          </div>
          <div class="step-content">
            <div class="settings-section">
              <h4 class="section-title">Authentication Settings</h4>
              <div class="security-options">
                <label class="security-toggle">
                  <input 
                    type="checkbox" 
                    v-model="configData.security.twoFactorRequired"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="security-info">
                    <div class="security-name">Require Two-Factor Authentication</div>
                    <div class="security-description">Force all users to enable 2FA for enhanced security</div>
                  </div>
                </label>
                <label class="security-toggle">
                  <input 
                    type="checkbox" 
                    v-model="configData.security.ssoEnabled"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="security-info">
                    <div class="security-name">Single Sign-On (SSO)</div>
                    <div class="security-description">Enable SSO integration for user authentication</div>
                  </div>
                </label>
                <label class="security-toggle">
                  <input 
                    type="checkbox" 
                    v-model="configData.security.passwordExpiry"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="security-info">
                    <div class="security-name">Password Expiry</div>
                    <div class="security-description">Require users to change passwords periodically</div>
                  </div>
                </label>
              </div>
            </div>

            <div class="settings-section">
              <h4 class="section-title">Password Policy</h4>
              <div class="form-grid">
                <div class="form-group">
                  <label class="form-label">Minimum Password Length</label>
                  <input 
                    v-model.number="configData.security.passwordPolicy.minLength" 
                    type="number" 
                    class="form-input"
                    min="6"
                    max="32"
                    placeholder="8"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Password Expiry (days)</label>
                  <input 
                    v-model.number="configData.security.passwordPolicy.expiryDays" 
                    type="number" 
                    class="form-input"
                    min="30"
                    max="365"
                    placeholder="90"
                    :disabled="!configData.security.passwordExpiry"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Max Login Attempts</label>
                  <input 
                    v-model.number="configData.security.passwordPolicy.maxAttempts" 
                    type="number" 
                    class="form-input"
                    min="3"
                    max="10"
                    placeholder="5"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Lockout Duration (minutes)</label>
                  <input 
                    v-model.number="configData.security.passwordPolicy.lockoutDuration" 
                    type="number" 
                    class="form-input"
                    min="5"
                    max="1440"
                    placeholder="30"
                  >
                </div>
              </div>

              <div class="password-requirements">
                <h5 class="requirements-title">Password Requirements</h5>
                <div class="requirements-list">
                  <label class="requirement-item">
                    <input 
                      type="checkbox" 
                      v-model="configData.security.passwordPolicy.requireUppercase"
                      class="checkbox-input"
                    >
                    <span class="checkbox-custom"></span>
                    <span class="requirement-text">Require uppercase letters</span>
                  </label>
                  <label class="requirement-item">
                    <input 
                      type="checkbox" 
                      v-model="configData.security.passwordPolicy.requireLowercase"
                      class="checkbox-input"
                    >
                    <span class="checkbox-custom"></span>
                    <span class="requirement-text">Require lowercase letters</span>
                  </label>
                  <label class="requirement-item">
                    <input 
                      type="checkbox" 
                      v-model="configData.security.passwordPolicy.requireNumbers"
                      class="checkbox-input"
                    >
                    <span class="checkbox-custom"></span>
                    <span class="requirement-text">Require numbers</span>
                  </label>
                  <label class="requirement-item">
                    <input 
                      type="checkbox" 
                      v-model="configData.security.passwordPolicy.requireSpecialChars"
                      class="checkbox-input"
                    >
                    <span class="checkbox-custom"></span>
                    <span class="requirement-text">Require special characters</span>
                  </label>
                </div>
              </div>
            </div>

            <div class="settings-section">
              <h4 class="section-title">Access Control</h4>
              <div class="access-controls">
                <div class="ip-whitelist">
                  <h5 class="control-title">IP Whitelist</h5>
                  <p class="control-description">Restrict access to specific IP addresses (optional)</p>
                  <div class="ip-list">
                    <div 
                      v-for="(ip, index) in configData.security.ipWhitelist" 
                      :key="index" 
                      class="ip-item"
                    >
                      <input 
                        v-model="ip.address" 
                        type="text" 
                        class="ip-input"
                        placeholder="192.168.1.1"
                      >
                      <input 
                        v-model="ip.description" 
                        type="text" 
                        class="ip-description"
                        placeholder="Description"
                      >
                      <button @click="removeIpAddress(index)" class="remove-ip">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                    <button @click="addIpAddress" class="add-ip-btn">
                      <i class="fas fa-plus"></i>
                      Add IP Address
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 3: Integration Settings -->
        <div v-if="currentStep === 3" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-plug"></i>
              Integration Settings
            </h3>
            <p class="step-description">Configure third-party integrations and API settings</p>
          </div>
          <div class="step-content">
            <div class="integration-categories">
              <div 
                v-for="category in integrationCategories" 
                :key="category.id" 
                class="integration-category"
              >
                <div class="category-header">
                  <h4 class="category-title">
                    <i :class="category.icon"></i>
                    {{ category.name }}
                  </h4>
                  <p class="category-description">{{ category.description }}</p>
                </div>
                <div class="category-integrations">
                  <div 
                    v-for="integration in category.integrations" 
                    :key="integration.id" 
                    class="integration-item"
                  >
                    <div class="integration-header">
                      <div class="integration-info">
                        <div class="integration-logo">
                          <i :class="integration.icon"></i>
                        </div>
                        <div class="integration-details">
                          <div class="integration-name">{{ integration.name }}</div>
                          <div class="integration-description">{{ integration.description }}</div>
                        </div>
                      </div>
                      <label class="integration-toggle">
                        <input 
                          type="checkbox" 
                          v-model="configData.integrations[integration.id].enabled"
                          class="toggle-input"
                        >
                        <span class="toggle-slider"></span>
                      </label>
                    </div>
                    <div 
                      v-if="configData.integrations[integration.id].enabled" 
                      class="integration-config"
                    >
                      <div class="config-fields">
                        <div 
                          v-for="field in integration.fields" 
                          :key="field.name" 
                          class="config-field"
                        >
                          <label class="field-label">{{ field.label }}</label>
                          <input 
                            v-if="field.type === 'text' || field.type === 'password'"
                            v-model="configData.integrations[integration.id].config[field.name]"
                            :type="field.type"
                            class="field-input"
                            :placeholder="field.placeholder"
                          >
                          <select 
                            v-else-if="field.type === 'select'"
                            v-model="configData.integrations[integration.id].config[field.name]"
                            class="field-select"
                          >
                            <option value="">{{ field.placeholder }}</option>
                            <option 
                              v-for="option in field.options" 
                              :key="option.value" 
                              :value="option.value"
                            >
                              {{ option.label }}
                            </option>
                          </select>
                        </div>
                      </div>
                      <div class="config-actions">
                        <button 
                          @click="testIntegration(integration.id)" 
                          class="test-btn"
                          :disabled="testingIntegration === integration.id"
                        >
                          <i v-if="testingIntegration === integration.id" class="fas fa-spinner fa-spin"></i>
                          <i v-else class="fas fa-vial"></i>
                          {{ testingIntegration === integration.id ? 'Testing...' : 'Test Connection' }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 4: Review & Apply -->
        <div v-if="currentStep === 4" class="wizard-step">
          <div class="step-header">
            <h3 class="step-title">
              <i class="fas fa-check-circle"></i>
              Review & Apply
            </h3>
            <p class="step-description">Review configuration settings before applying</p>
          </div>
          <div class="step-content">
            <div class="review-sections">
              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-sliders-h"></i>
                  General Settings
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">System Name:</span>
                    <span class="review-value">{{ configData.general.systemName }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Environment:</span>
                    <span class="review-value">{{ formatEnvironment(configData.general.environment) }}</span>
                  </div>
                  <div class="review-item" v-if="configData.general.systemUrl">
                    <span class="review-label">System URL:</span>
                    <span class="review-value">{{ configData.general.systemUrl }}</span>
                  </div>
                  <div class="review-item" v-if="configData.general.timezone">
                    <span class="review-label">Time Zone:</span>
                    <span class="review-value">{{ getTimezoneLabel(configData.general.timezone) }}</span>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Active Features:</span>
                    <div class="review-features">
                      <span v-if="configData.general.maintenanceMode" class="feature-tag warning">Maintenance Mode</span>
                      <span v-if="configData.general.debugMode" class="feature-tag info">Debug Mode</span>
                      <span v-if="configData.general.autoBackup" class="feature-tag success">Auto Backup</span>
                      <span v-if="configData.general.analyticsEnabled" class="feature-tag info">Analytics</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-shield-alt"></i>
                  Security Settings
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Security Features:</span>
                    <div class="review-features">
                      <span v-if="configData.security.twoFactorRequired" class="feature-tag success">2FA Required</span>
                      <span v-if="configData.security.ssoEnabled" class="feature-tag info">SSO Enabled</span>
                      <span v-if="configData.security.passwordExpiry" class="feature-tag warning">Password Expiry</span>
                    </div>
                  </div>
                  <div class="review-item">
                    <span class="review-label">Password Policy:</span>
                    <div class="review-policy">
                      <span class="policy-item">Min Length: {{ configData.security.passwordPolicy.minLength }}</span>
                      <span class="policy-item">Max Attempts: {{ configData.security.passwordPolicy.maxAttempts }}</span>
                      <span class="policy-item">Lockout: {{ configData.security.passwordPolicy.lockoutDuration }}min</span>
                    </div>
                  </div>
                  <div class="review-item" v-if="configData.security.ipWhitelist.length > 0">
                    <span class="review-label">IP Whitelist:</span>
                    <span class="review-value">{{ configData.security.ipWhitelist.length }} address(es)</span>
                  </div>
                </div>
              </div>

              <div class="review-section">
                <h4 class="review-title">
                  <i class="fas fa-plug"></i>
                  Integrations
                </h4>
                <div class="review-content">
                  <div class="review-item">
                    <span class="review-label">Enabled Integrations:</span>
                    <div class="review-integrations">
                      <span 
                        v-for="integration in enabledIntegrations" 
                        :key="integration.id" 
                        class="integration-badge"
                      >
                        <i :class="integration.icon"></i>
                        {{ integration.name }}
                      </span>
                      <span v-if="enabledIntegrations.length === 0" class="empty-text">No integrations enabled</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="apply-options">
              <h4 class="section-title">Apply Options</h4>
              <div class="options-grid">
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="applyOptions.restartServices"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Restart Services</div>
                    <div class="option-description">Restart system services to apply changes</div>
                  </div>
                </label>
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="applyOptions.clearCache"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Clear Cache</div>
                    <div class="option-description">Clear system cache after applying changes</div>
                  </div>
                </label>
                <label class="option-toggle">
                  <input 
                    type="checkbox" 
                    v-model="applyOptions.notifyUsers"
                    class="toggle-input"
                  >
                  <span class="toggle-slider"></span>
                  <div class="option-info">
                    <div class="option-name">Notify Users</div>
                    <div class="option-description">Send notification to users about system changes</div>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="wizard-footer">
        <div class="footer-actions">
          <button 
            v-if="currentStep > 1" 
            @click="previousStep" 
            class="btn-secondary"
          >
            <i class="fas fa-chevron-left"></i>
            Previous
          </button>
          <div class="spacer"></div>
          <button 
            v-if="currentStep < steps.length" 
            @click="nextStep" 
            class="btn-primary"
            :disabled="!canProceed"
          >
            Next
            <i class="fas fa-chevron-right"></i>
          </button>
          <button 
            v-if="currentStep === steps.length" 
            @click="applyConfiguration" 
            class="btn-success"
            :disabled="isApplying"
          >
            <i v-if="isApplying" class="fas fa-spinner fa-spin"></i>
            <i v-else class="fas fa-cogs"></i>
            {{ isApplying ? 'Applying...' : 'Apply Configuration' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import { api } from '@/services/api'

interface PasswordPolicy {
  minLength: number
  expiryDays: number
  maxAttempts: number
  lockoutDuration: number
  requireUppercase: boolean
  requireLowercase: boolean
  requireNumbers: boolean
  requireSpecialChars: boolean
}

interface IpAddress {
  address: string
  description: string
}

interface ConfigData {
  general: {
    systemName: string
    environment: string
    systemUrl: string
    adminEmail: string
    timezone: string
    defaultLanguage: string
    maintenanceMode: boolean
    debugMode: boolean
    autoBackup: boolean
    analyticsEnabled: boolean
    sessionTimeout: number
    maxUploadSize: number
    cacheDuration: number
    apiRateLimit: number
  }
  security: {
    twoFactorRequired: boolean
    ssoEnabled: boolean
    passwordExpiry: boolean
    passwordPolicy: PasswordPolicy
    ipWhitelist: IpAddress[]
  }
  integrations: Record<string, {
    enabled: boolean
    config: Record<string, any>
  }>
}

const emit = defineEmits(['close', 'config-applied'])
const notificationStore = useNotificationStore()

// Reactive data
const currentStep = ref(1)
const isApplying = ref(false)
const testingIntegration = ref<string | null>(null)
const errors = ref<Record<string, string>>({})
const loadingConfig = ref(false)

const configData = reactive<ConfigData>({
  general: {
    systemName: '',
    environment: '',
    systemUrl: '',
    adminEmail: '',
    timezone: '',
    defaultLanguage: 'en',
    maintenanceMode: false,
    debugMode: false,
    autoBackup: true,
    analyticsEnabled: true,
    sessionTimeout: 30,
    maxUploadSize: 100,
    cacheDuration: 24,
    apiRateLimit: 1000
  },
  security: {
    twoFactorRequired: false,
    ssoEnabled: false,
    passwordExpiry: false,
    passwordPolicy: {
      minLength: 8,
      expiryDays: 90,
      maxAttempts: 5,
      lockoutDuration: 30,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false
    },
    ipWhitelist: []
  },
  integrations: {}
})

const applyOptions = reactive({
  restartServices: true,
  clearCache: true,
  notifyUsers: false
})

// Mock data
const steps = [
  { id: 'general', title: 'General', description: 'Basic settings' },
  { id: 'security', title: 'Security', description: 'Security policies' },
  { id: 'integrations', title: 'Integrations', description: 'Third-party services' },
  { id: 'review', title: 'Review', description: 'Apply configuration' }
]

const timezones = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'Europe/London', label: 'Greenwich Mean Time (GMT)' },
  { value: 'Europe/Paris', label: 'Central European Time (CET)' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time (JST)' },
  { value: 'Australia/Sydney', label: 'Australian Eastern Time (AET)' }
]

const integrationCategories = [
  {
    id: 'advertising',
    name: 'Advertising Platforms',
    description: 'Connect with advertising platforms and networks',
    icon: 'fas fa-bullhorn',
    integrations: [
      {
        id: 'facebook_ads',
        name: 'Facebook Ads',
        description: 'Integrate with Facebook Ads Manager',
        icon: 'fab fa-facebook',
        fields: [
          { name: 'app_id', label: 'App ID', type: 'text', placeholder: 'Enter Facebook App ID' },
          { name: 'app_secret', label: 'App Secret', type: 'password', placeholder: 'Enter App Secret' },
          { name: 'access_token', label: 'Access Token', type: 'password', placeholder: 'Enter Access Token' }
        ]
      },
      {
        id: 'google_ads',
        name: 'Google Ads',
        description: 'Connect with Google Ads API',
        icon: 'fab fa-google',
        fields: [
          { name: 'client_id', label: 'Client ID', type: 'text', placeholder: 'Enter Google Client ID' },
          { name: 'client_secret', label: 'Client Secret', type: 'password', placeholder: 'Enter Client Secret' },
          { name: 'developer_token', label: 'Developer Token', type: 'password', placeholder: 'Enter Developer Token' }
        ]
      }
    ]
  },
  {
    id: 'analytics',
    name: 'Analytics & Tracking',
    description: 'Integrate analytics and tracking services',
    icon: 'fas fa-chart-line',
    integrations: [
      {
        id: 'google_analytics',
        name: 'Google Analytics',
        description: 'Track website and campaign performance',
        icon: 'fab fa-google',
        fields: [
          { name: 'tracking_id', label: 'Tracking ID', type: 'text', placeholder: 'UA-XXXXXXXXX-X' },
          { name: 'view_id', label: 'View ID', type: 'text', placeholder: 'Enter View ID' }
        ]
      },
      {
        id: 'mixpanel',
        name: 'Mixpanel',
        description: 'Advanced user analytics and tracking',
        icon: 'fas fa-chart-bar',
        fields: [
          { name: 'project_token', label: 'Project Token', type: 'password', placeholder: 'Enter Project Token' },
          { name: 'api_secret', label: 'API Secret', type: 'password', placeholder: 'Enter API Secret' }
        ]
      }
    ]
  },
  {
    id: 'communication',
    name: 'Communication',
    description: 'Email, SMS, and messaging integrations',
    icon: 'fas fa-comments',
    integrations: [
      {
        id: 'sendgrid',
        name: 'SendGrid',
        description: 'Email delivery service',
        icon: 'fas fa-envelope',
        fields: [
          { name: 'api_key', label: 'API Key', type: 'password', placeholder: 'Enter SendGrid API Key' },
          { name: 'from_email', label: 'From Email', type: 'text', placeholder: 'noreply@company.com' }
        ]
      },
      {
        id: 'slack',
        name: 'Slack',
        description: 'Team communication and notifications',
        icon: 'fab fa-slack',
        fields: [
          { name: 'webhook_url', label: 'Webhook URL', type: 'text', placeholder: 'https://hooks.slack.com/...' },
          { name: 'channel', label: 'Default Channel', type: 'text', placeholder: '#general' }
        ]
      }
    ]
  }
]

// Computed properties
const canProceed = computed(() => {
  switch (currentStep.value) {
    case 1:
      return configData.general.systemName && configData.general.environment
    case 2:
    case 3:
    case 4:
      return true
    default:
      return false
  }
})

const enabledIntegrations = computed(() => {
  const enabled: any[] = []
  integrationCategories.forEach(category => {
    category.integrations.forEach(integration => {
      if (configData.integrations[integration.id]?.enabled) {
        enabled.push(integration)
      }
    })
  })
  return enabled
})

// Methods
const closeWizard = () => {
  emit('close')
}

// Lifecycle hooks
onMounted(async () => {
  await fetchCurrentConfig()
})

const nextStep = () => {
  if (validateCurrentStep()) {
    currentStep.value++
  }
}

const previousStep = () => {
  currentStep.value--
  errors.value = {}
}

const validateCurrentStep = (): boolean => {
  errors.value = {}
  
  switch (currentStep.value) {
    case 1:
      if (!configData.general.systemName) errors.value.systemName = 'System name is required'
      if (!configData.general.environment) errors.value.environment = 'Environment is required'
      break
  }
  
  return Object.keys(errors.value).length === 0
}

// IP address management
const addIpAddress = () => {
  configData.security.ipWhitelist.push({ address: '', description: '' })
}

const removeIpAddress = (index: number) => {
  configData.security.ipWhitelist.splice(index, 1)
}

// API functions
const fetchCurrentConfig = async () => {
  loadingConfig.value = true
  try {
    const response = await api.get('/admin/system/config')
    if (response.data.success) {
      const config = response.data.data
      
      // Update configData with current system configuration
      Object.assign(configData.general, config.general || {})
      Object.assign(configData.security, config.security || {})
      
      // Update integrations if available
      if (config.integrations) {
        Object.assign(configData.integrations, config.integrations)
      }
    }
  } catch (error) {
    console.error('Failed to fetch system configuration:', error)
    // Use default values if API fails
  } finally {
    loadingConfig.value = false
  }
}

// Integration testing
const testIntegration = async (integrationId: string) => {
  testingIntegration.value = integrationId
  
  try {
    const integrationConfig = configData.integrations[integrationId]?.config || {}
    
    const response = await api.post('/admin/system/integrations/test', {
      integrationId,
      config: integrationConfig
    })
    
    if (response.data.success) {
      notificationStore.addNotification({
        type: 'success',
        title: 'Integration Test Successful',
        message: response.data.message || 'Connection established successfully'
      })
    } else {
      throw new Error(response.data.message || 'Test failed')
    }
  } catch (error: any) {
    console.error('Integration test failed:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Integration Test Failed',
      message: error.response?.data?.message || error.message || 'Failed to establish connection'
    })
  } finally {
    testingIntegration.value = null
  }
}

// Configuration application
const applyConfiguration = async () => {
  isApplying.value = true
  
  try {
    const configPayload = {
      general: configData.general,
      security: configData.security,
      integrations: configData.integrations,
      applyOptions: {
        restartServices: applyOptions.restartServices,
        clearCache: applyOptions.clearCache,
        notifyUsers: applyOptions.notifyUsers
      }
    }

    const response = await api.put('/admin/system/config', configPayload)
    
    if (response.data.success) {
      emit('config-applied', {
        config: configData,
        options: applyOptions
      })
      
      notificationStore.addNotification({
        type: 'success',
        title: 'Configuration Applied',
        message: response.data.message || 'System configuration has been updated successfully'
      })
      
      closeWizard()
    } else {
      throw new Error(response.data.message || 'Failed to apply configuration')
    }
  } catch (error: any) {
    console.error('Configuration application failed:', error)
    notificationStore.addNotification({
      type: 'error',
      title: 'Configuration Failed',
      message: error.response?.data?.message || error.message || 'Failed to apply system configuration'
    })
  } finally {
    isApplying.value = false
  }
}

// Utility functions
const formatEnvironment = (env: string): string => {
  return env.charAt(0).toUpperCase() + env.slice(1)
}

const getTimezoneLabel = (timezone: string): string => {
  const tz = timezones.find(t => t.value === timezone)
  return tz?.label || timezone
}

// Lifecycle
onMounted(() => {
  // Initialize integrations
  integrationCategories.forEach(category => {
    category.integrations.forEach(integration => {
      configData.integrations[integration.id] = {
        enabled: false,
        config: {}
      }
      
      // Initialize config fields
      integration.fields.forEach(field => {
        configData.integrations[integration.id].config[field.name] = ''
      })
    })
  })
})
</script>

<style scoped>
/* Base wizard styles */
.system-config-wizard {
  @apply fixed inset-0 z-50 flex items-center justify-center;
}

.wizard-overlay {
  @apply absolute inset-0 bg-black bg-opacity-50;
}

.wizard-container {
  @apply relative bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[95vh] overflow-hidden;
}

.wizard-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.header-content {
  @apply flex-1;
}

.wizard-title {
  @apply text-2xl font-bold text-gray-900 flex items-center gap-3;
}

.wizard-subtitle {
  @apply text-gray-600 mt-1;
}

.close-btn {
  @apply p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors;
}

/* Progress styles */
.wizard-progress {
  @apply p-6 bg-gray-50 border-b border-gray-200;
}

.progress-steps {
  @apply flex justify-between mb-4;
}

.progress-step {
  @apply flex items-center gap-3 flex-1;
}

.progress-step:not(:last-child)::after {
  content: '';
  @apply flex-1 h-px bg-gray-300 ml-4;
}

.progress-step.completed:not(:last-child)::after {
  @apply bg-blue-500;
}

.step-indicator {
  @apply w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium;
  @apply bg-gray-200 text-gray-600;
}

.progress-step.active .step-indicator {
  @apply bg-blue-500 text-white;
}

.progress-step.completed .step-indicator {
  @apply bg-green-500 text-white;
}

.step-info {
  @apply text-left;
}

.step-title {
  @apply font-medium text-gray-900;
}

.step-description {
  @apply text-sm text-gray-500;
}

.progress-bar {
  @apply w-full bg-gray-200 rounded-full h-2;
}

.progress-fill {
  @apply bg-blue-500 h-2 rounded-full transition-all duration-300;
}

/* Content styles */
.wizard-content {
  @apply p-6 overflow-y-auto max-h-[65vh];
}

.wizard-step {
  @apply space-y-6;
}

.step-header {
  @apply text-center;
}

.step-title {
  @apply text-xl font-semibold text-gray-900 flex items-center justify-center gap-2;
}

.step-description {
  @apply text-gray-600 mt-2;
}

.step-content {
  @apply space-y-8;
}

/* Settings sections */
.settings-section {
  @apply space-y-4;
}

.section-title {
  @apply text-lg font-semibold text-gray-900 mb-4;
}

/* Form styles */
.form-grid {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4;
}

.form-group {
  @apply space-y-2;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-label.required::after {
  content: '*';
  @apply text-red-500 ml-1;
}

.form-input, .form-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.form-input.error, .form-select.error {
  @apply border-red-500 focus:ring-red-500 focus:border-red-500;
}

.error-message {
  @apply text-sm text-red-600;
}

/* Preference toggles */
.preference-options {
  @apply space-y-3;
}

.preference-toggle {
  @apply flex items-center gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50;
}

.toggle-input {
  @apply sr-only;
}

.toggle-slider {
  @apply relative w-10 h-5 bg-gray-300 rounded-full transition-colors;
}

.toggle-input:checked + .toggle-slider {
  @apply bg-blue-500;
}

.toggle-slider::after {
  content: '';
  @apply absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform;
}

.toggle-input:checked + .toggle-slider::after {
  @apply transform translate-x-5;
}

.preference-info {
  @apply flex-1;
}

.preference-name {
  @apply font-medium text-gray-900;
}

.preference-description {
  @apply text-sm text-gray-600;
}

/* Security styles */
.security-options {
  @apply space-y-3;
}

.security-toggle {
  @apply flex items-center gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50;
}

.security-info {
  @apply flex-1;
}

.security-name {
  @apply font-medium text-gray-900;
}

.security-description {
  @apply text-sm text-gray-600;
}

/* Password requirements */
.password-requirements {
  @apply mt-6;
}

.requirements-title {
  @apply font-medium text-gray-800 mb-3;
}

.requirements-list {
  @apply space-y-2;
}

.requirement-item {
  @apply flex items-center gap-2 cursor-pointer;
}

.checkbox-input {
  @apply sr-only;
}

.checkbox-custom {
  @apply w-4 h-4 border border-gray-300 rounded flex items-center justify-center;
}

.checkbox-input:checked + .checkbox-custom {
  @apply bg-blue-500 border-blue-500;
}

.checkbox-input:checked + .checkbox-custom::after {
  content: '✓';
  @apply text-white text-xs;
}

.requirement-text {
  @apply text-sm text-gray-700;
}

/* IP whitelist */
.access-controls {
  @apply space-y-6;
}

.ip-whitelist {
  @apply space-y-3;
}

.control-title {
  @apply font-medium text-gray-800;
}

.control-description {
  @apply text-sm text-gray-600;
}

.ip-list {
  @apply space-y-2;
}

.ip-item {
  @apply flex items-center gap-2;
}

.ip-input {
  @apply flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.ip-description {
  @apply flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.remove-ip {
  @apply p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors;
}

.add-ip-btn {
  @apply flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors;
}

/* Integration styles */
.integration-categories {
  @apply space-y-8;
}

.integration-category {
  @apply border border-gray-200 rounded-lg p-6;
}

.category-header {
  @apply mb-6;
}

.category-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2;
}

.category-description {
  @apply text-sm text-gray-600 mt-1;
}

.category-integrations {
  @apply space-y-4;
}

.integration-item {
  @apply border border-gray-200 rounded-lg p-4;
}

.integration-header {
  @apply flex items-center justify-between;
}

.integration-info {
  @apply flex items-center gap-3;
}

.integration-logo {
  @apply w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg;
}

.integration-details {
  @apply flex-1;
}

.integration-name {
  @apply font-medium text-gray-900;
}

.integration-description {
  @apply text-sm text-gray-600;
}

.integration-toggle {
  @apply flex items-center;
}

.integration-config {
  @apply mt-4 pt-4 border-t border-gray-200;
}

.config-fields {
  @apply grid grid-cols-1 md:grid-cols-2 gap-4 mb-4;
}

.config-field {
  @apply space-y-1;
}

.field-label {
  @apply text-sm font-medium text-gray-700;
}

.field-input, .field-select {
  @apply w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500;
}

.config-actions {
  @apply flex justify-end;
}

.test-btn {
  @apply px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2;
}

/* Review styles */
.review-sections {
  @apply space-y-6;
}

.review-section {
  @apply border border-gray-200 rounded-lg p-4;
}

.review-title {
  @apply text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4;
}

.review-content {
  @apply space-y-3;
}

.review-item {
  @apply flex justify-between items-start;
}

.review-label {
  @apply font-medium text-gray-700 min-w-0 flex-shrink-0 mr-4;
}

.review-value {
  @apply text-gray-900 text-right;
}

.review-features {
  @apply flex flex-wrap gap-1 justify-end;
}

.feature-tag {
  @apply px-2 py-1 rounded text-xs font-medium;
}

.feature-tag.success {
  @apply bg-green-100 text-green-800;
}

.feature-tag.warning {
  @apply bg-yellow-100 text-yellow-800;
}

.feature-tag.info {
  @apply bg-blue-100 text-blue-800;
}

.review-policy {
  @apply flex flex-wrap gap-2 justify-end;
}

.policy-item {
  @apply px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs;
}

.review-integrations {
  @apply flex flex-wrap gap-2 justify-end;
}

.integration-badge {
  @apply flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs;
}

.empty-text {
  @apply text-gray-500 italic;
}

/* Apply options */
.apply-options {
  @apply space-y-4;
}

.options-grid {
  @apply space-y-3;
}

.option-toggle {
  @apply flex items-center gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50;
}

.option-info {
  @apply flex-1;
}

.option-name {
  @apply font-medium text-gray-900;
}

.option-description {
  @apply text-sm text-gray-600;
}

/* Footer styles */
.wizard-footer {
  @apply p-6 border-t border-gray-200 bg-gray-50;
}

.footer-actions {
  @apply flex items-center gap-3;
}

.spacer {
  @apply flex-1;
}

.btn-secondary {
  @apply px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2;
}

.btn-primary {
  @apply px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2;
}

.btn-success {
  @apply px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2;
}
</style>


