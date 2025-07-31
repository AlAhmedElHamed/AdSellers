<template>
  <div class="platform-configuration">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Platform Configuration</h1>
        <p class="page-subtitle">Manage system settings, integrations, and platform behavior</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="exportConfig">
          <i class="fas fa-download"></i>
          Export Config
        </button>
        <button class="btn btn-primary" @click="saveAllChanges" :disabled="!hasUnsavedChanges">
          <i class="fas fa-save"></i>
          Save Changes
        </button>
      </div>
    </div>

    <!-- Configuration Navigation -->
    <div class="config-navigation">
      <div class="nav-tabs">
        <button 
          v-for="tab in configTabs" 
          :key="tab.id"
          class="nav-tab" 
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <i :class="tab.icon"></i>
          <span>{{ tab.label }}</span>
          <span v-if="getTabChangeCount(tab.id) > 0" class="change-indicator">{{ getTabChangeCount(tab.id) }}</span>
        </button>
      </div>
    </div>

    <!-- Configuration Content -->
    <div class="config-content">
      <!-- General Settings -->
      <div v-if="activeTab === 'general'" class="config-section">
        <div class="section-header">
          <h2>General Settings</h2>
          <p>Basic platform configuration and system behavior</p>
        </div>
        
        <div class="config-grid">
          <div class="config-card">
            <h3>System Information</h3>
            <div class="form-group">
              <label>Platform Name</label>
              <input type="text" v-model="config.general.platformName" class="form-control">
            </div>
            <div class="form-group">
              <label>Environment</label>
              <select v-model="config.general.environment" class="form-control">
                <option value="development">Development</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
              </select>
            </div>
            <div class="form-group">
              <label>Platform URL</label>
              <input type="url" v-model="config.general.platformUrl" class="form-control">
            </div>
            <div class="form-group">
              <label>Support Email</label>
              <input type="email" v-model="config.general.supportEmail" class="form-control">
            </div>
          </div>

          <div class="config-card">
            <h3>Localization</h3>
            <div class="form-group">
              <label>Default Language</label>
              <select v-model="config.general.defaultLanguage" class="form-control">
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
              </select>
            </div>
            <div class="form-group">
              <label>Default Timezone</label>
              <select v-model="config.general.defaultTimezone" class="form-control">
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Chicago">Central Time</option>
                <option value="America/Denver">Mountain Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
              </select>
            </div>
            <div class="form-group">
              <label>Date Format</label>
              <select v-model="config.general.dateFormat" class="form-control">
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
            <div class="form-group">
              <label>Currency</label>
              <select v-model="config.general.currency" class="form-control">
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="CAD">CAD - Canadian Dollar</option>
              </select>
            </div>
          </div>

          <div class="config-card">
            <h3>System Behavior</h3>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.general.maintenanceMode">
                <span class="checkmark"></span>
                Maintenance Mode
              </label>
              <small>Enable to restrict access during maintenance</small>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.general.debugMode">
                <span class="checkmark"></span>
                Debug Mode
              </label>
              <small>Enable detailed error logging and debugging</small>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.general.autoBackup">
                <span class="checkmark"></span>
                Automatic Backups
              </label>
              <small>Enable daily automated system backups</small>
            </div>
            <div class="form-group">
              <label>Session Timeout (minutes)</label>
              <input type="number" v-model="config.general.sessionTimeout" class="form-control" min="5" max="1440">
            </div>
          </div>
        </div>
      </div>

      <!-- Security Settings -->
      <div v-if="activeTab === 'security'" class="config-section">
        <div class="section-header">
          <h2>Security Settings</h2>
          <p>Configure authentication, authorization, and security policies</p>
        </div>
        
        <div class="config-grid">
          <div class="config-card">
            <h3>Authentication</h3>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.security.twoFactorRequired">
                <span class="checkmark"></span>
                Require Two-Factor Authentication
              </label>
              <small>Force all users to enable 2FA</small>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.security.ssoEnabled">
                <span class="checkmark"></span>
                Enable Single Sign-On (SSO)
              </label>
              <small>Allow users to authenticate via SSO providers</small>
            </div>
            <div class="form-group">
              <label>Password Expiry (days)</label>
              <input type="number" v-model="config.security.passwordExpiry" class="form-control" min="0" max="365">
              <small>Set to 0 to disable password expiration</small>
            </div>
            <div class="form-group">
              <label>Max Login Attempts</label>
              <input type="number" v-model="config.security.maxLoginAttempts" class="form-control" min="3" max="10">
            </div>
          </div>

          <div class="config-card">
            <h3>Password Policy</h3>
            <div class="form-group">
              <label>Minimum Length</label>
              <input type="number" v-model="config.security.passwordPolicy.minLength" class="form-control" min="6" max="32">
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.security.passwordPolicy.requireUppercase">
                <span class="checkmark"></span>
                Require Uppercase Letters
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.security.passwordPolicy.requireLowercase">
                <span class="checkmark"></span>
                Require Lowercase Letters
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.security.passwordPolicy.requireNumbers">
                <span class="checkmark"></span>
                Require Numbers
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.security.passwordPolicy.requireSpecialChars">
                <span class="checkmark"></span>
                Require Special Characters
              </label>
            </div>
          </div>

          <div class="config-card">
            <h3>Access Control</h3>
            <div class="form-group">
              <label>IP Whitelist</label>
              <textarea 
                v-model="config.security.ipWhitelist" 
                class="form-control" 
                rows="4" 
                placeholder="Enter IP addresses or ranges, one per line"
              ></textarea>
              <small>Leave empty to allow all IPs</small>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.security.auditLogging">
                <span class="checkmark"></span>
                Enable Audit Logging
              </label>
              <small>Log all user actions and system changes</small>
            </div>
            <div class="form-group">
              <label>Session Security Level</label>
              <select v-model="config.security.sessionSecurity" class="form-control">
                <option value="standard">Standard</option>
                <option value="high">High Security</option>
                <option value="maximum">Maximum Security</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- API Settings -->
      <div v-if="activeTab === 'api'" class="config-section">
        <div class="section-header">
          <h2>API Configuration</h2>
          <p>Configure API settings, rate limiting, and external integrations</p>
        </div>
        
        <div class="config-grid">
          <div class="config-card">
            <h3>API Settings</h3>
            <div class="form-group">
              <label>API Version</label>
              <select v-model="config.api.version" class="form-control">
                <option value="v1">Version 1.0</option>
                <option value="v2">Version 2.0</option>
                <option value="v3">Version 3.0 (Beta)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Rate Limit (requests/minute)</label>
              <input type="number" v-model="config.api.rateLimit" class="form-control" min="10" max="10000">
            </div>
            <div class="form-group">
              <label>Request Timeout (seconds)</label>
              <input type="number" v-model="config.api.timeout" class="form-control" min="5" max="300">
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.api.enableCors">
                <span class="checkmark"></span>
                Enable CORS
              </label>
              <small>Allow cross-origin requests</small>
            </div>
          </div>

          <div class="config-card">
            <h3>API Keys</h3>
            <div class="api-keys-list">
              <div v-for="key in config.api.keys" :key="key.id" class="api-key-item">
                <div class="key-info">
                  <h4>{{ key.name }}</h4>
                  <p>{{ key.description }}</p>
                  <code>{{ key.key }}</code>
                </div>
                <div class="key-actions">
                  <button class="btn btn-secondary btn-sm" @click="regenerateKey(key)">
                    <i class="fas fa-sync"></i>
                    Regenerate
                  </button>
                  <button class="btn btn-danger btn-sm" @click="deleteKey(key)">
                    <i class="fas fa-trash"></i>
                    Delete
                  </button>
                </div>
              </div>
            </div>
            <button class="btn btn-primary" @click="createApiKey">
              <i class="fas fa-plus"></i>
              Create New API Key
            </button>
          </div>

          <div class="config-card">
            <h3>Webhooks</h3>
            <div class="webhooks-list">
              <div v-for="webhook in config.api.webhooks" :key="webhook.id" class="webhook-item">
                <div class="webhook-info">
                  <h4>{{ webhook.name }}</h4>
                  <p>{{ webhook.url }}</p>
                  <div class="webhook-events">
                    <span v-for="event in webhook.events" :key="event" class="event-tag">
                      {{ event }}
                    </span>
                  </div>
                </div>
                <div class="webhook-status">
                  <span class="status-badge" :class="webhook.status">
                    {{ webhook.status }}
                  </span>
                </div>
              </div>
            </div>
            <button class="btn btn-primary" @click="createWebhook">
              <i class="fas fa-plus"></i>
              Add Webhook
            </button>
          </div>
        </div>
      </div>

      <!-- Integrations -->
      <div v-if="activeTab === 'integrations'" class="config-section">
        <div class="section-header">
          <h2>Platform Integrations</h2>
          <p>Configure third-party services and platform connections</p>
        </div>
        
        <div class="integrations-grid">
          <div v-for="integration in integrations" :key="integration.id" class="integration-card">
            <div class="integration-header">
              <div class="integration-logo">
                <img :src="integration.logo" :alt="integration.name">
              </div>
              <div class="integration-info">
                <h3>{{ integration.name }}</h3>
                <p>{{ integration.description }}</p>
              </div>
              <div class="integration-status">
                <span class="status-indicator" :class="integration.status"></span>
                <span class="status-text">{{ formatStatus(integration.status) }}</span>
              </div>
            </div>
            <div class="integration-content">
              <div v-if="integration.status === 'connected'" class="connected-info">
                <div class="connection-details">
                  <div class="detail-item">
                    <label>Connected Account:</label>
                    <span>{{ integration.connectedAccount }}</span>
                  </div>
                  <div class="detail-item">
                    <label>Last Sync:</label>
                    <span>{{ formatDate(integration.lastSync) }}</span>
                  </div>
                  <div class="detail-item">
                    <label>Data Synced:</label>
                    <span>{{ integration.dataSynced }}</span>
                  </div>
                </div>
                <div class="integration-actions">
                  <button class="btn btn-secondary btn-sm" @click="syncIntegration(integration)">
                    <i class="fas fa-sync"></i>
                    Sync Now
                  </button>
                  <button class="btn btn-secondary btn-sm" @click="configureIntegration(integration)">
                    <i class="fas fa-cog"></i>
                    Configure
                  </button>
                  <button class="btn btn-danger btn-sm" @click="disconnectIntegration(integration)">
                    <i class="fas fa-unlink"></i>
                    Disconnect
                  </button>
                </div>
              </div>
              <div v-else class="disconnected-info">
                <p>{{ integration.setupInstructions }}</p>
                <button class="btn btn-primary" @click="connectIntegration(integration)">
                  <i class="fas fa-link"></i>
                  Connect {{ integration.name }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Performance -->
      <div v-if="activeTab === 'performance'" class="config-section">
        <div class="section-header">
          <h2>Performance Settings</h2>
          <p>Configure caching, optimization, and performance monitoring</p>
        </div>
        
        <div class="config-grid">
          <div class="config-card">
            <h3>Caching</h3>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.performance.cacheEnabled">
                <span class="checkmark"></span>
                Enable Caching
              </label>
            </div>
            <div class="form-group">
              <label>Cache Duration (minutes)</label>
              <input type="number" v-model="config.performance.cacheDuration" class="form-control" min="1" max="1440">
            </div>
            <div class="form-group">
              <label>Cache Size Limit (MB)</label>
              <input type="number" v-model="config.performance.cacheSizeLimit" class="form-control" min="10" max="1000">
            </div>
            <div class="cache-stats">
              <div class="stat-item">
                <label>Cache Hit Rate:</label>
                <span>{{ performanceStats.cacheHitRate }}%</span>
              </div>
              <div class="stat-item">
                <label>Cache Size:</label>
                <span>{{ performanceStats.cacheSize }} MB</span>
              </div>
            </div>
            <button class="btn btn-secondary" @click="clearCache">
              <i class="fas fa-trash"></i>
              Clear Cache
            </button>
          </div>

          <div class="config-card">
            <h3>Database Optimization</h3>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.performance.autoOptimize">
                <span class="checkmark"></span>
                Auto Database Optimization
              </label>
            </div>
            <div class="form-group">
              <label>Query Timeout (seconds)</label>
              <input type="number" v-model="config.performance.queryTimeout" class="form-control" min="5" max="300">
            </div>
            <div class="form-group">
              <label>Connection Pool Size</label>
              <input type="number" v-model="config.performance.connectionPoolSize" class="form-control" min="5" max="100">
            </div>
            <div class="db-stats">
              <div class="stat-item">
                <label>Active Connections:</label>
                <span>{{ performanceStats.activeConnections }}</span>
              </div>
              <div class="stat-item">
                <label>Avg Query Time:</label>
                <span>{{ performanceStats.avgQueryTime }}ms</span>
              </div>
            </div>
          </div>

          <div class="config-card">
            <h3>Monitoring</h3>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.performance.performanceMonitoring">
                <span class="checkmark"></span>
                Enable Performance Monitoring
              </label>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.performance.errorTracking">
                <span class="checkmark"></span>
                Enable Error Tracking
              </label>
            </div>
            <div class="form-group">
              <label>Log Retention (days)</label>
              <input type="number" v-model="config.performance.logRetention" class="form-control" min="1" max="365">
            </div>
            <div class="monitoring-stats">
              <div class="stat-item">
                <label>Uptime:</label>
                <span>{{ performanceStats.uptime }}</span>
              </div>
              <div class="stat-item">
                <label>Error Rate:</label>
                <span>{{ performanceStats.errorRate }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Notifications -->
      <div v-if="activeTab === 'notifications'" class="config-section">
        <div class="section-header">
          <h2>Notification Settings</h2>
          <p>Configure email, SMS, and in-app notification preferences</p>
        </div>
        
        <div class="config-grid">
          <div class="config-card">
            <h3>Email Notifications</h3>
            <div class="form-group">
              <label>SMTP Server</label>
              <input type="text" v-model="config.notifications.email.smtpServer" class="form-control">
            </div>
            <div class="form-group">
              <label>SMTP Port</label>
              <input type="number" v-model="config.notifications.email.smtpPort" class="form-control">
            </div>
            <div class="form-group">
              <label>From Email</label>
              <input type="email" v-model="config.notifications.email.fromEmail" class="form-control">
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="config.notifications.email.useSSL">
                <span class="checkmark"></span>
                Use SSL/TLS
              </label>
            </div>
            <button class="btn btn-secondary" @click="testEmailConfig">
              <i class="fas fa-paper-plane"></i>
              Send Test Email
            </button>
          </div>

          <div class="config-card">
            <h3>Notification Types</h3>
            <div class="notification-types">
              <div v-for="type in notificationTypes" :key="type.id" class="notification-type">
                <div class="type-info">
                  <h4>{{ type.name }}</h4>
                  <p>{{ type.description }}</p>
                </div>
                <div class="type-channels">
                  <label class="checkbox-label">
                    <input type="checkbox" v-model="type.email">
                    <span class="checkmark"></span>
                    Email
                  </label>
                  <label class="checkbox-label">
                    <input type="checkbox" v-model="type.inApp">
                    <span class="checkmark"></span>
                    In-App
                  </label>
                  <label class="checkbox-label">
                    <input type="checkbox" v-model="type.sms">
                    <span class="checkmark"></span>
                    SMS
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="config-card">
            <h3>Notification Templates</h3>
            <div class="template-list">
              <div v-for="template in notificationTemplates" :key="template.id" class="template-item">
                <div class="template-info">
                  <h4>{{ template.name }}</h4>
                  <p>{{ template.description }}</p>
                  <span class="template-type">{{ template.type }}</span>
                </div>
                <div class="template-actions">
                  <button class="btn btn-secondary btn-sm" @click="editTemplate(template)">
                    <i class="fas fa-edit"></i>
                    Edit
                  </button>
                  <button class="btn btn-secondary btn-sm" @click="previewTemplate(template)">
                    <i class="fas fa-eye"></i>
                    Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Unsaved Changes Warning -->
    <div v-if="hasUnsavedChanges" class="unsaved-changes-banner">
      <div class="banner-content">
        <i class="fas fa-exclamation-triangle"></i>
        <span>You have unsaved changes</span>
      </div>
      <div class="banner-actions">
        <button class="btn btn-text" @click="discardChanges">
          Discard
        </button>
        <button class="btn btn-primary" @click="saveAllChanges">
          Save Changes
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// Reactive data
const activeTab = ref('general')
const hasUnsavedChanges = ref(false)
const originalConfig = ref({})

// Configuration tabs
const configTabs = [
  { id: 'general', label: 'General', icon: 'fas fa-cog' },
  { id: 'security', label: 'Security', icon: 'fas fa-shield-alt' },
  { id: 'api', label: 'API', icon: 'fas fa-code' },
  { id: 'integrations', label: 'Integrations', icon: 'fas fa-plug' },
  { id: 'performance', label: 'Performance', icon: 'fas fa-tachometer-alt' },
  { id: 'notifications', label: 'Notifications', icon: 'fas fa-bell' }
]

// Configuration data
const config = reactive({
  general: {
    platformName: 'AdSellers Platform',
    environment: 'production',
    platformUrl: 'https://adsellers.com',
    supportEmail: 'support@adsellers.com',
    defaultLanguage: 'en',
    defaultTimezone: 'UTC',
    dateFormat: 'MM/DD/YYYY',
    currency: 'USD',
    maintenanceMode: false,
    debugMode: false,
    autoBackup: true,
    sessionTimeout: 60
  },
  security: {
    twoFactorRequired: false,
    ssoEnabled: true,
    passwordExpiry: 90,
    maxLoginAttempts: 5,
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true
    },
    ipWhitelist: '',
    auditLogging: true,
    sessionSecurity: 'high'
  },
  api: {
    version: 'v2',
    rateLimit: 1000,
    timeout: 30,
    enableCors: true,
    keys: [
      {
        id: 1,
        name: 'Production API Key',
        description: 'Main API key for production environment',
        key: 'ak_prod_1234567890abcdef'
      },
      {
        id: 2,
        name: 'Analytics API Key',
        description: 'API key for analytics and reporting',
        key: 'ak_analytics_abcdef1234567890'
      }
    ],
    webhooks: [
      {
        id: 1,
        name: 'Campaign Updates',
        url: 'https://external-service.com/webhooks/campaigns',
        events: ['campaign.created', 'campaign.updated', 'campaign.deleted'],
        status: 'active'
      },
      {
        id: 2,
        name: 'User Events',
        url: 'https://analytics.example.com/webhooks/users',
        events: ['user.created', 'user.login', 'user.logout'],
        status: 'inactive'
      }
    ]
  },
  performance: {
    cacheEnabled: true,
    cacheDuration: 60,
    cacheSizeLimit: 500,
    autoOptimize: true,
    queryTimeout: 30,
    connectionPoolSize: 20,
    performanceMonitoring: true,
    errorTracking: true,
    logRetention: 30
  },
  notifications: {
    email: {
      smtpServer: 'smtp.adsellers.com',
      smtpPort: 587,
      fromEmail: 'noreply@adsellers.com',
      useSSL: true
    }
  }
})

// Mock data
const integrations = ref([
  {
    id: 1,
    name: 'Facebook Ads',
    description: 'Connect to Facebook Ads Manager for campaign management',
    logo: '/images/facebook-logo.png',
    status: 'connected',
    connectedAccount: 'AdSellers Business Account',
    lastSync: new Date('2024-01-15T10:30:00'),
    dataSynced: '1,247 campaigns, 15,892 ads',
    setupInstructions: 'Click connect to authorize Facebook Ads access'
  },
  {
    id: 2,
    name: 'Google Ads',
    description: 'Integrate with Google Ads for comprehensive campaign management',
    logo: '/images/google-ads-logo.png',
    status: 'connected',
    connectedAccount: 'adsellers@gmail.com',
    lastSync: new Date('2024-01-15T09:45:00'),
    dataSynced: '892 campaigns, 12,456 keywords',
    setupInstructions: 'Connect your Google Ads account to sync campaigns'
  },
  {
    id: 3,
    name: 'TikTok Ads',
    description: 'Manage TikTok advertising campaigns and analytics',
    logo: '/images/tiktok-logo.png',
    status: 'disconnected',
    setupInstructions: 'Connect your TikTok Ads Manager account to get started'
  },
  {
    id: 4,
    name: 'Slack',
    description: 'Receive notifications and alerts in your Slack workspace',
    logo: '/images/slack-logo.png',
    status: 'connected',
    connectedAccount: 'AdSellers Workspace',
    lastSync: new Date('2024-01-15T11:00:00'),
    dataSynced: 'Notifications active',
    setupInstructions: 'Add AdSellers bot to your Slack workspace'
  }
])

const performanceStats = ref({
  cacheHitRate: 87,
  cacheSize: 245,
  activeConnections: 15,
  avgQueryTime: 45,
  uptime: '99.9%',
  errorRate: 0.02
})

const notificationTypes = ref([
  {
    id: 1,
    name: 'Campaign Alerts',
    description: 'Notifications about campaign performance and issues',
    email: true,
    inApp: true,
    sms: false
  },
  {
    id: 2,
    name: 'System Updates',
    description: 'Platform maintenance and system notifications',
    email: true,
    inApp: true,
    sms: true
  },
  {
    id: 3,
    name: 'Security Alerts',
    description: 'Security-related notifications and warnings',
    email: true,
    inApp: true,
    sms: true
  },
  {
    id: 4,
    name: 'Billing Notifications',
    description: 'Payment and billing related notifications',
    email: true,
    inApp: false,
    sms: false
  }
])

const notificationTemplates = ref([
  {
    id: 1,
    name: 'Welcome Email',
    description: 'Email sent to new users upon registration',
    type: 'Email'
  },
  {
    id: 2,
    name: 'Campaign Alert',
    description: 'Alert template for campaign performance issues',
    type: 'Email'
  },
  {
    id: 3,
    name: 'Password Reset',
    description: 'Email template for password reset requests',
    type: 'Email'
  },
  {
    id: 4,
    name: 'System Maintenance',
    description: 'Notification for scheduled maintenance',
    type: 'In-App'
  }
])

// Computed properties
const getTabChangeCount = (tabId) => {
  // Mock implementation - would track actual changes per tab
  return 0
}

// Watch for changes
watch(config, () => {
  hasUnsavedChanges.value = true
}, { deep: true })

// Methods
const saveAllChanges = () => {
  // Simulate API call to save configuration
  setTimeout(() => {
    hasUnsavedChanges.value = false
    originalConfig.value = JSON.parse(JSON.stringify(config))
    notificationStore.addNotification({
      type: 'success',
      title: 'Configuration Saved',
      message: 'All configuration changes have been saved successfully.'
    })
  }, 1000)
}

const discardChanges = () => {
  if (confirm('Are you sure you want to discard all unsaved changes?')) {
    Object.assign(config, originalConfig.value)
    hasUnsavedChanges.value = false
    notificationStore.addNotification({
      type: 'info',
      title: 'Changes Discarded',
      message: 'All unsaved changes have been discarded.'
    })
  }
}

const exportConfig = () => {
  const configData = JSON.stringify(config, null, 2)
  const blob = new Blob([configData], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'platform-config.json'
  a.click()
  URL.revokeObjectURL(url)
  
  notificationStore.addNotification({
    type: 'success',
    title: 'Configuration Exported',
    message: 'Configuration has been exported successfully.'
  })
}

const regenerateKey = (key) => {
  if (confirm(`Are you sure you want to regenerate the API key for ${key.name}?`)) {
    key.key = 'ak_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    notificationStore.addNotification({
      type: 'success',
      title: 'API Key Regenerated',
      message: `API key for ${key.name} has been regenerated.`
    })
  }
}

const deleteKey = (key) => {
  if (confirm(`Are you sure you want to delete the API key for ${key.name}?`)) {
    const index = config.api.keys.findIndex(k => k.id === key.id)
    if (index > -1) {
      config.api.keys.splice(index, 1)
      notificationStore.addNotification({
        type: 'success',
        title: 'API Key Deleted',
        message: `API key for ${key.name} has been deleted.`
      })
    }
  }
}

const createApiKey = () => {
  // Mock implementation
  notificationStore.addNotification({
    type: 'info',
    title: 'Create API Key',
    message: 'API key creation dialog would open here.'
  })
}

const createWebhook = () => {
  // Mock implementation
  notificationStore.addNotification({
    type: 'info',
    title: 'Create Webhook',
    message: 'Webhook creation dialog would open here.'
  })
}

const connectIntegration = (integration) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Connect Integration',
    message: `Connecting to ${integration.name}...`
  })
}

const disconnectIntegration = (integration) => {
  if (confirm(`Are you sure you want to disconnect ${integration.name}?`)) {
    integration.status = 'disconnected'
    notificationStore.addNotification({
      type: 'success',
      title: 'Integration Disconnected',
      message: `${integration.name} has been disconnected.`
    })
  }
}

const syncIntegration = (integration) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Sync Started',
    message: `Syncing data from ${integration.name}...`
  })
}

const configureIntegration = (integration) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Configure Integration',
    message: `Configuration dialog for ${integration.name} would open here.`
  })
}

const clearCache = () => {
  if (confirm('Are you sure you want to clear the cache?')) {
    notificationStore.addNotification({
      type: 'success',
      title: 'Cache Cleared',
      message: 'System cache has been cleared successfully.'
    })
  }
}

const testEmailConfig = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Test Email Sent',
    message: 'A test email has been sent to verify configuration.'
  })
}

const editTemplate = (template) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Edit Template',
    message: `Template editor for ${template.name} would open here.`
  })
}

const previewTemplate = (template) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Preview Template',
    message: `Preview for ${template.name} would open here.`
  })
}

const formatStatus = (status) => {
  const statusMap = {
    connected: 'Connected',
    disconnected: 'Disconnected',
    error: 'Error',
    active: 'Active',
    inactive: 'Inactive'
  }
  return statusMap[status] || status
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  // Store original configuration for discard functionality
  originalConfig.value = JSON.parse(JSON.stringify(config))
})
</script>

<style scoped>
.platform-configuration {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* Page Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.header-content p {
  color: #6b7280;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* Configuration Navigation */
.config-navigation {
  margin-bottom: 32px;
}

.nav-tabs {
  display: flex;
  border-bottom: 1px solid #e5e7eb;
  overflow-x: auto;
}

.nav-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  position: relative;
}

.nav-tab:hover {
  color: #374151;
  background-color: #f9fafb;
}

.nav-tab.active {
  color: #3b82f6;
  border-bottom: 2px solid #3b82f6;
}

.change-indicator {
  background-color: #ef4444;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
}

/* Configuration Content */
.config-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.config-section {
  padding: 32px;
}

.section-header {
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.section-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
}

.section-header p {
  color: #6b7280;
  margin: 0;
}

/* Configuration Grid */
.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 24px;
}

.config-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;
}

.config-card h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

/* Form Elements */
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.form-control {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background-color: white;
  transition: border-color 0.2s;
}

.form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group small {
  display: block;
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

/* Checkbox Styling */
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  margin-bottom: 8px;
}

.checkbox-label input[type="checkbox"] {
  display: none;
}

.checkmark {
  width: 18px;
  height: 18px;
  border: 2px solid #d1d5db;
  border-radius: 4px;
  position: relative;
  transition: all 0.2s;
}

.checkbox-label input[type="checkbox"]:checked + .checkmark {
  background-color: #3b82f6;
  border-color: #3b82f6;
}

.checkbox-label input[type="checkbox"]:checked + .checkmark::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: 600;
}

/* API Keys */
.api-keys-list {
  margin-bottom: 20px;
}

.api-key-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 12px;
}

.key-info h4 {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.key-info p {
  font-size: 12px;
  color: #6b7280;
  margin: 0 0 8px 0;
}

.key-info code {
  background: #f3f4f6;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  color: #374151;
}

.key-actions {
  display: flex;
  gap: 8px;
}

/* Webhooks */
.webhooks-list {
  margin-bottom: 20px;
}

.webhook-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 12px;
}

.webhook-info h4 {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.webhook-info p {
  font-size: 12px;
  color: #6b7280;
  margin: 0 0 8px 0;
}

.webhook-events {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.event-tag {
  background: #e0e7ff;
  color: #3730a3;
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
}

.webhook-status .status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.active {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.inactive {
  background: #f3f4f6;
  color: #374151;
}

/* Integrations */
.integrations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 24px;
}

.integration-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.integration-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.integration-logo {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.integration-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.integration-info {
  flex: 1;
}

.integration-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.integration-info p {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.integration-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.status-indicator.connected {
  background-color: #10b981;
}

.status-indicator.disconnected {
  background-color: #6b7280;
}

.status-indicator.error {
  background-color: #ef4444;
}

.status-text {
  font-size: 12px;
  font-weight: 500;
  color: #374151;
}

.integration-content {
  padding: 20px;
}

.connected-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.connection-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.detail-item label {
  color: #6b7280;
  font-weight: 500;
}

.detail-item span {
  color: #111827;
}

.integration-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.disconnected-info p {
  color: #6b7280;
  margin-bottom: 16px;
}

/* Performance Stats */
.cache-stats,
.db-stats,
.monitoring-stats {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  margin: 16px 0;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.stat-item:last-child {
  margin-bottom: 0;
}

.stat-item label {
  color: #6b7280;
  font-weight: 500;
}

.stat-item span {
  color: #111827;
  font-weight: 600;
}

/* Notification Types */
.notification-types {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.notification-type {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.type-info h4 {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.type-info p {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.type-channels {
  display: flex;
  gap: 16px;
}

/* Templates */
.template-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.template-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.template-info h4 {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.template-info p {
  font-size: 12px;
  color: #6b7280;
  margin: 0 0 4px 0;
}

.template-type {
  background: #e0e7ff;
  color: #3730a3;
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
}

.template-actions {
  display: flex;
  gap: 8px;
}

/* Unsaved Changes Banner */
.unsaved-changes-banner {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: #fef3c7;
  border: 1px solid #f59e0b;
  border-radius: 8px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.banner-content {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #92400e;
  font-weight: 500;
}

.banner-actions {
  display: flex;
  gap: 8px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .platform-configuration {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .config-grid {
    grid-template-columns: 1fr;
  }
  
  .integrations-grid {
    grid-template-columns: 1fr;
  }
  
  .integration-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .integration-actions {
    justify-content: stretch;
  }
  
  .integration-actions .btn {
    flex: 1;
  }
  
  .unsaved-changes-banner {
    left: 16px;
    right: 16px;
    transform: none;
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
}
</style>


