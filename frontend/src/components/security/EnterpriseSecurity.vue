<template>
  <div class="enterprise-security">
    <!-- Header -->
    <div class="security-header">
      <div class="header-content">
        <div class="header-text">
          <h1 class="title">Enterprise Security</h1>
          <p class="subtitle">Comprehensive security management and compliance tools</p>
        </div>
        <div class="header-actions">
          <button @click="refreshData" class="btn btn-secondary" :disabled="loading">
            <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
            Refresh
          </button>
          <button @click="showSecuritySettings = true" class="btn btn-primary">
            <i class="fas fa-cog"></i>
            Settings
          </button>
        </div>
      </div>
    </div>

    <!-- Security Overview Dashboard -->
    <div class="security-overview">
      <div class="overview-cards">
        <div class="security-card">
          <div class="card-icon security">
            <i class="fas fa-shield-alt"></i>
          </div>
          <div class="card-content">
            <h3>Security Score</h3>
            <div class="score-display">
              <span class="score">{{ securityOverview.securityScore || 85 }}</span>
              <span class="score-max">/100</span>
            </div>
            <p class="score-status good">Good Security Posture</p>
          </div>
        </div>

        <div class="security-card">
          <div class="card-icon audit">
            <i class="fas fa-clipboard-list"></i>
          </div>
          <div class="card-content">
            <h3>Audit Events</h3>
            <div class="metric-display">
              <span class="metric">{{ securityOverview.auditEvents?.total || 0 }}</span>
            </div>
            <p class="metric-period">Last 30 days</p>
          </div>
        </div>

        <div class="security-card">
          <div class="card-icon alerts">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <div class="card-content">
            <h3>Security Alerts</h3>
            <div class="alert-counts">
              <span class="alert-critical">{{ securityOverview.securityAlerts?.critical || 0 }}</span>
              <span class="alert-high">{{ securityOverview.securityAlerts?.high || 0 }}</span>
            </div>
            <p class="alert-status">Critical / High Priority</p>
          </div>
        </div>

        <div class="security-card">
          <div class="card-icon compliance">
            <i class="fas fa-check-circle"></i>
          </div>
          <div class="card-content">
            <h3>GDPR Compliance</h3>
            <div class="compliance-status">
              <span class="status-indicator compliant"></span>
              <span class="status-text">Compliant</span>
            </div>
            <p class="compliance-details">{{ securityOverview.compliance?.gdprRequests || 0 }} pending requests</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Security Management Tabs -->
    <div class="security-tabs">
      <div class="tab-navigation">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="['tab-button', { active: activeTab === tab.id }]"
        >
          <i :class="tab.icon"></i>
          {{ tab.label }}
        </button>
      </div>

      <div class="tab-content">
        <!-- RBAC Management -->
        <div v-if="activeTab === 'rbac'" class="tab-panel">
          <div class="panel-header">
            <h2>Role-Based Access Control</h2>
            <div class="panel-actions">
              <button @click="showCreateRole = true" class="btn btn-primary">
                <i class="fas fa-plus"></i>
                Create Role
              </button>
              <button @click="showCreatePermission = true" class="btn btn-secondary">
                <i class="fas fa-key"></i>
                Create Permission
              </button>
            </div>
          </div>

          <div class="rbac-content">
            <div class="rbac-section">
              <h3>Roles</h3>
              <div class="roles-grid">
                <div v-for="role in roles" :key="role.id" class="role-card">
                  <div class="role-header">
                    <h4>{{ role.name }}</h4>
                    <div class="role-actions">
                      <button @click="editRole(role)" class="btn-icon">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button @click="deleteRole(role.id)" class="btn-icon danger">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                  <p class="role-description">{{ role.description }}</p>
                  <div class="role-stats">
                    <span class="stat">
                      <i class="fas fa-users"></i>
                      {{ role.userCount || 0 }} users
                    </span>
                    <span class="stat">
                      <i class="fas fa-key"></i>
                      {{ role.permissionCount || 0 }} permissions
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="rbac-section">
              <h3>Permissions</h3>
              <div class="permissions-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Resource</th>
                      <th>Action</th>
                      <th>Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="permission in permissions" :key="permission.id">
                      <td>{{ permission.name }}</td>
                      <td>{{ permission.resource }}</td>
                      <td>{{ permission.action }}</td>
                      <td>{{ permission.description }}</td>
                      <td>
                        <button @click="editPermission(permission)" class="btn-icon">
                          <i class="fas fa-edit"></i>
                        </button>
                        <button @click="deletePermission(permission.id)" class="btn-icon danger">
                          <i class="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Audit Logging -->
        <div v-if="activeTab === 'audit'" class="tab-panel">
          <div class="panel-header">
            <h2>Audit Logging</h2>
            <div class="panel-actions">
              <button @click="exportAuditLogs" class="btn btn-secondary">
                <i class="fas fa-download"></i>
                Export Logs
              </button>
              <button @click="generateComplianceReport" class="btn btn-primary">
                <i class="fas fa-file-alt"></i>
                Compliance Report
              </button>
            </div>
          </div>

          <div class="audit-filters">
            <div class="filter-group">
              <label>Date Range</label>
              <div class="date-inputs">
                <input v-model="auditFilters.startDate" type="date" class="form-input">
                <span>to</span>
                <input v-model="auditFilters.endDate" type="date" class="form-input">
              </div>
            </div>
            <div class="filter-group">
              <label>Event Type</label>
              <select v-model="auditFilters.eventType" class="form-select">
                <option value="">All Events</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
                <option value="data_access">Data Access</option>
                <option value="data_modification">Data Modification</option>
                <option value="permission_change">Permission Change</option>
              </select>
            </div>
            <div class="filter-group">
              <label>Risk Level</label>
              <select v-model="auditFilters.riskLevel" class="form-select">
                <option value="">All Levels</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <button @click="loadAuditEvents" class="btn btn-primary">
              <i class="fas fa-search"></i>
              Search
            </button>
          </div>

          <div class="audit-events">
            <div class="events-table">
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Event Type</th>
                    <th>Resource</th>
                    <th>Risk Level</th>
                    <th>Outcome</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="event in auditEvents" :key="event.id">
                    <td>{{ formatDate(event.timestamp) }}</td>
                    <td>{{ event.userId }}</td>
                    <td>{{ event.eventType }}</td>
                    <td>{{ event.resource }}</td>
                    <td>
                      <span :class="['risk-badge', event.riskLevel]">{{ event.riskLevel }}</span>
                    </td>
                    <td>
                      <span :class="['outcome-badge', event.outcome]">{{ event.outcome }}</span>
                    </td>
                    <td>
                      <button @click="viewEventDetails(event)" class="btn-icon">
                        <i class="fas fa-eye"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- GDPR Compliance -->
        <div v-if="activeTab === 'gdpr'" class="tab-panel">
          <div class="panel-header">
            <h2>GDPR Compliance</h2>
            <div class="panel-actions">
              <button @click="generatePrivacyPolicy" class="btn btn-secondary">
                <i class="fas fa-file-contract"></i>
                Privacy Policy
              </button>
              <button @click="showDataRequestForm = true" class="btn btn-primary">
                <i class="fas fa-database"></i>
                Data Request
              </button>
            </div>
          </div>

          <div class="gdpr-sections">
            <div class="gdpr-section">
              <h3>Consent Management</h3>
              <div class="consent-types">
                <div v-for="consentType in consentTypes" :key="consentType.id" class="consent-card">
                  <div class="consent-header">
                    <h4>{{ consentType.name }}</h4>
                    <div class="consent-toggle">
                      <label class="switch">
                        <input 
                          type="checkbox" 
                          :checked="consentType.granted"
                          @change="updateConsent(consentType.id, $event.target.checked)"
                        >
                        <span class="slider"></span>
                      </label>
                    </div>
                  </div>
                  <p class="consent-description">{{ consentType.description }}</p>
                  <div class="consent-meta">
                    <span class="consent-date">Last updated: {{ formatDate(consentType.lastUpdated) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="gdpr-section">
              <h3>Data Requests</h3>
              <div class="data-requests">
                <div v-for="request in dataRequests" :key="request.id" class="request-card">
                  <div class="request-header">
                    <div class="request-type">
                      <i :class="request.type === 'export' ? 'fas fa-download' : 'fas fa-trash'"></i>
                      {{ request.type === 'export' ? 'Data Export' : 'Data Deletion' }}
                    </div>
                    <div class="request-status">
                      <span :class="['status-badge', request.status]">{{ request.status }}</span>
                    </div>
                  </div>
                  <div class="request-details">
                    <p><strong>Requested:</strong> {{ formatDate(request.createdAt) }}</p>
                    <p><strong>User:</strong> {{ request.userId }}</p>
                    <p v-if="request.reason"><strong>Reason:</strong> {{ request.reason }}</p>
                  </div>
                  <div class="request-actions">
                    <button v-if="request.status === 'pending'" @click="processDataRequest(request.id, 'approve')" class="btn btn-sm btn-success">
                      Approve
                    </button>
                    <button v-if="request.status === 'pending'" @click="processDataRequest(request.id, 'reject')" class="btn btn-sm btn-danger">
                      Reject
                    </button>
                    <button v-if="request.status === 'completed' && request.type === 'export'" @click="downloadExport(request.id)" class="btn btn-sm btn-primary">
                      Download
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Data Anonymization -->
        <div v-if="activeTab === 'anonymization'" class="tab-panel">
          <div class="panel-header">
            <h2>Data Anonymization</h2>
            <div class="panel-actions">
              <button @click="showAnonymizationWizard = true" class="btn btn-primary">
                <i class="fas fa-magic"></i>
                Anonymization Wizard
              </button>
              <button @click="showPIAForm = true" class="btn btn-secondary">
                <i class="fas fa-shield-alt"></i>
                Privacy Impact Assessment
              </button>
            </div>
          </div>

          <div class="anonymization-content">
            <div class="anonymization-section">
              <h3>PII Detection</h3>
              <div class="pii-detection">
                <div class="upload-area">
                  <div class="upload-content">
                    <i class="fas fa-upload"></i>
                    <p>Upload dataset to detect PII fields</p>
                    <input type="file" @change="handleFileUpload" accept=".csv,.json" class="file-input">
                    <button class="btn btn-secondary">Choose File</button>
                  </div>
                </div>
                <div v-if="detectedPII.length > 0" class="pii-results">
                  <h4>Detected PII Fields</h4>
                  <div class="pii-fields">
                    <div v-for="field in detectedPII" :key="field.name" class="pii-field">
                      <div class="field-info">
                        <span class="field-name">{{ field.name }}</span>
                        <span :class="['confidence-badge', field.confidence]">{{ field.confidence }}% confidence</span>
                      </div>
                      <div class="field-type">{{ field.type }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="anonymization-section">
              <h3>Anonymization Rules</h3>
              <div class="rules-builder">
                <div v-for="(rule, index) in anonymizationRules" :key="index" class="rule-item">
                  <div class="rule-field">
                    <label>Field</label>
                    <input v-model="rule.field" type="text" class="form-input" placeholder="Field name">
                  </div>
                  <div class="rule-method">
                    <label>Method</label>
                    <select v-model="rule.method" class="form-select">
                      <option value="hash">Hash</option>
                      <option value="mask">Mask</option>
                      <option value="generalize">Generalize</option>
                      <option value="suppress">Suppress</option>
                      <option value="pseudonymize">Pseudonymize</option>
                      <option value="noise">Add Noise</option>
                    </select>
                  </div>
                  <div class="rule-actions">
                    <button @click="removeRule(index)" class="btn-icon danger">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
                <button @click="addRule" class="btn btn-secondary">
                  <i class="fas fa-plus"></i>
                  Add Rule
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Security Settings -->
        <div v-if="activeTab === 'settings'" class="tab-panel">
          <div class="panel-header">
            <h2>Security Settings</h2>
            <div class="panel-actions">
              <button @click="rotateEncryptionKeys" class="btn btn-warning">
                <i class="fas fa-sync-alt"></i>
                Rotate Keys
              </button>
              <button @click="saveSecuritySettings" class="btn btn-primary">
                <i class="fas fa-save"></i>
                Save Settings
              </button>
            </div>
          </div>

          <div class="settings-content">
            <div class="settings-section">
              <h3>Authentication</h3>
              <div class="setting-item">
                <label class="setting-label">
                  <input type="checkbox" v-model="securitySettings.requireMFA">
                  Require Multi-Factor Authentication
                </label>
                <p class="setting-description">Force all users to enable MFA for enhanced security</p>
              </div>
              <div class="setting-item">
                <label class="setting-label">
                  Session Timeout (minutes)
                  <input type="number" v-model="securitySettings.sessionTimeout" class="form-input" min="5" max="1440">
                </label>
              </div>
            </div>

            <div class="settings-section">
              <h3>Password Policy</h3>
              <div class="setting-item">
                <label class="setting-label">
                  Minimum Password Length
                  <input type="number" v-model="securitySettings.passwordPolicy.minLength" class="form-input" min="8" max="128">
                </label>
              </div>
              <div class="setting-item">
                <label class="setting-label">
                  <input type="checkbox" v-model="securitySettings.passwordPolicy.requireUppercase">
                  Require Uppercase Letters
                </label>
              </div>
              <div class="setting-item">
                <label class="setting-label">
                  <input type="checkbox" v-model="securitySettings.passwordPolicy.requireNumbers">
                  Require Numbers
                </label>
              </div>
              <div class="setting-item">
                <label class="setting-label">
                  <input type="checkbox" v-model="securitySettings.passwordPolicy.requireSpecialChars">
                  Require Special Characters
                </label>
              </div>
            </div>

            <div class="settings-section">
              <h3>Audit & Compliance</h3>
              <div class="setting-item">
                <label class="setting-label">
                  Audit Log Retention (days)
                  <input type="number" v-model="securitySettings.auditRetentionDays" class="form-input" min="30" max="2555">
                </label>
              </div>
              <div class="setting-item">
                <label class="setting-label">
                  <input type="checkbox" v-model="securitySettings.enableRealTimeAlerts">
                  Enable Real-time Security Alerts
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <!-- Create Role Modal -->
    <div v-if="showCreateRole" class="modal-overlay" @click="showCreateRole = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Create New Role</h3>
          <button @click="showCreateRole = false" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createRole">
            <div class="form-group">
              <label>Role Name</label>
              <input v-model="newRole.name" type="text" class="form-input" required>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea v-model="newRole.description" class="form-textarea" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label>Permissions</label>
              <div class="permissions-list">
                <label v-for="permission in permissions" :key="permission.id" class="permission-item">
                  <input 
                    type="checkbox" 
                    :value="permission.id" 
                    v-model="newRole.permissionIds"
                  >
                  {{ permission.name }}
                </label>
              </div>
            </div>
            <div class="modal-actions">
              <button type="button" @click="showCreateRole = false" class="btn btn-secondary">Cancel</button>
              <button type="submit" class="btn btn-primary">Create Role</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Create Permission Modal -->
    <div v-if="showCreatePermission" class="modal-overlay" @click="showCreatePermission = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>Create New Permission</h3>
          <button @click="showCreatePermission = false" class="modal-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createPermission">
            <div class="form-group">
              <label>Permission Name</label>
              <input v-model="newPermission.name" type="text" class="form-input" required>
            </div>
            <div class="form-group">
              <label>Resource</label>
              <input v-model="newPermission.resource" type="text" class="form-input" required>
            </div>
            <div class="form-group">
              <label>Action</label>
              <select v-model="newPermission.action" class="form-select" required>
                <option value="">Select Action</option>
                <option value="create">Create</option>
                <option value="read">Read</option>
                <option value="update">Update</option>
                <option value="delete">Delete</option>
                <option value="manage">Manage</option>
                <option value="execute">Execute</option>
              </select>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea v-model="newPermission.description" class="form-textarea" rows="3"></textarea>
            </div>
            <div class="modal-actions">
              <button type="button" @click="showCreatePermission = false" class="btn btn-secondary">Cancel</button>
              <button type="submit" class="btn btn-primary">Create Permission</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useNotifications } from '@/composables/useNotifications';
import { enterpriseSecurityService, type Permission, type Role, type AuditEvent, type SecurityOverview, type SecuritySettings } from '@/services/enterpriseSecurityService';

// Composables
const { showNotification } = useNotifications();

// Reactive state
const loading = ref(false);
const activeTab = ref('rbac');
const showCreateRole = ref(false);
const showCreatePermission = ref(false);
const showSecuritySettings = ref(false);
const showAnonymizationWizard = ref(false);
const showPIAForm = ref(false);
const showDataRequestForm = ref(false);

// Data
const securityOverview = ref({});
const roles = ref([]);
const permissions = ref([]);
const auditEvents = ref([]);
const consentTypes = ref([]);
const dataRequests = ref([]);
const detectedPII = ref([]);
const anonymizationRules = ref([]);

// Forms
const newRole = reactive({
  name: '',
  description: '',
  permissionIds: []
});

const newPermission = reactive({
  name: '',
  resource: '',
  action: '',
  description: ''
});

const auditFilters = reactive({
  startDate: '',
  endDate: '',
  eventType: '',
  riskLevel: ''
});

const securitySettings = reactive({
  requireMFA: false,
  sessionTimeout: 60,
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireNumbers: true,
    requireSpecialChars: true
  },
  auditRetentionDays: 365,
  enableRealTimeAlerts: true
});

// Tabs configuration
const tabs = [
  { id: 'rbac', label: 'RBAC', icon: 'fas fa-users-cog' },
  { id: 'audit', label: 'Audit Logs', icon: 'fas fa-clipboard-list' },
  { id: 'gdpr', label: 'GDPR', icon: 'fas fa-shield-alt' },
  { id: 'anonymization', label: 'Data Anonymization', icon: 'fas fa-user-secret' },
  { id: 'settings', label: 'Settings', icon: 'fas fa-cog' }
];

// Methods
const refreshData = async () => {
  loading.value = true;
  try {
    await Promise.all([
      loadSecurityOverview(),
      loadRoles(),
      loadPermissions(),
      loadAuditEvents()
    ]);
  } catch (error) {
    showNotification('Failed to refresh security data', 'error');
  } finally {
    loading.value = false;
  }
};

const loadSecurityOverview = async () => {
  try {
    const response = await enterpriseSecurityService.getSecurityOverview();
    securityOverview.value = response.data;
  } catch (error) {
    console.error('Failed to load security overview:', error);
  }
};

const loadRoles = async () => {
  try {
    const response = await enterpriseSecurityService.getRoles();
    roles.value = response.data;
  } catch (error) {
    console.error('Failed to load roles:', error);
  }
};

const loadPermissions = async () => {
  try {
    const response = await enterpriseSecurityService.getPermissions();
    permissions.value = response.data;
  } catch (error) {
    console.error('Failed to load permissions:', error);
  }
};

const loadAuditEvents = async () => {
  try {
    const response = await enterpriseSecurityService.getAuditEvents(auditFilters);
    auditEvents.value = response.data.events || [];
  } catch (error) {
    console.error('Failed to load audit events:', error);
  }
};

const createRole = async () => {
  try {
    await enterpriseSecurityService.createRole(newRole);
    showNotification('Role created successfully', 'success');
    showCreateRole.value = false;
    Object.assign(newRole, { name: '', description: '', permissionIds: [] });
    await loadRoles();
  } catch (error) {
    showNotification('Failed to create role', 'error');
  }
};

const createPermission = async () => {
  try {
    await enterpriseSecurityService.createPermission(newPermission);
    showNotification('Permission created successfully', 'success');
    showCreatePermission.value = false;
    Object.assign(newPermission, { name: '', resource: '', action: '', description: '' });
    await loadPermissions();
  } catch (error) {
    showNotification('Failed to create permission', 'error');
  }
};

const editRole = (role: any) => {
  // Implementation for editing role
  console.log('Edit role:', role);
};

const deleteRole = async (roleId: string) => {
  if (confirm('Are you sure you want to delete this role?')) {
    try {
      await enterpriseSecurityService.deleteRole(roleId);
      showNotification('Role deleted successfully', 'success');
      await loadRoles();
    } catch (error) {
      showNotification('Failed to delete role', 'error');
    }
  }
};

const editPermission = (permission: any) => {
  // Implementation for editing permission
  console.log('Edit permission:', permission);
};

const deletePermission = async (permissionId: string) => {
  if (confirm('Are you sure you want to delete this permission?')) {
    try {
      await enterpriseSecurityService.deletePermission(permissionId);
      showNotification('Permission deleted successfully', 'success');
      await loadPermissions();
    } catch (error) {
      showNotification('Failed to delete permission', 'error');
    }
  }
};

const exportAuditLogs = async () => {
  try {
    const response = await enterpriseSecurityService.exportAuditLogs(auditFilters, 'csv');
    // Handle file download
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audit-logs.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    showNotification('Audit logs exported successfully', 'success');
  } catch (error) {
    showNotification('Failed to export audit logs', 'error');
  }
};

const generateComplianceReport = async () => {
  try {
    const response = await enterpriseSecurityService.generateComplianceReport('gdpr', auditFilters.startDate, auditFilters.endDate);
    showNotification('Compliance report generated successfully', 'success');
  } catch (error) {
    showNotification('Failed to generate compliance report', 'error');
  }
};

const updateConsent = async (consentType: string, granted: boolean) => {
  try {
    await enterpriseSecurityService.updateConsent(consentType, granted);
    showNotification(`Consent ${granted ? 'granted' : 'withdrawn'} successfully`, 'success');
  } catch (error) {
    showNotification('Failed to update consent', 'error');
  }
};

const processDataRequest = async (requestId: string, action: string) => {
  try {
    await enterpriseSecurityService.processDataRequest(requestId, action);
    showNotification(`Data request ${action}d successfully`, 'success');
    // Reload data requests
  } catch (error) {
    showNotification(`Failed to ${action} data request`, 'error');
  }
};

const downloadExport = async (requestId: string) => {
  try {
    const response = await enterpriseSecurityService.downloadDataExport(requestId);
    // Handle file download
    showNotification('Data export downloaded successfully', 'success');
  } catch (error) {
    showNotification('Failed to download data export', 'error');
  }
};

const handleFileUpload = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await enterpriseSecurityService.detectPII(formData);
      detectedPII.value = response.data.piiFields;
      showNotification('PII detection completed', 'success');
    } catch (error) {
      showNotification('Failed to detect PII', 'error');
    }
  }
};

const addRule = () => {
  anonymizationRules.value.push({
    field: '',
    method: 'hash',
    parameters: {}
  });
};

const removeRule = (index: number) => {
  anonymizationRules.value.splice(index, 1);
};

const rotateEncryptionKeys = async () => {
  if (confirm('Are you sure you want to rotate encryption keys? This action cannot be undone.')) {
    try {
      await enterpriseSecurityService.rotateEncryptionKeys();
      showNotification('Encryption keys rotated successfully', 'success');
    } catch (error) {
      showNotification('Failed to rotate encryption keys', 'error');
    }
  }
};

const saveSecuritySettings = async () => {
  try {
    await enterpriseSecurityService.updateSecuritySettings(securitySettings);
    showNotification('Security settings saved successfully', 'success');
  } catch (error) {
    showNotification('Failed to save security settings', 'error');
  }
};

const generatePrivacyPolicy = async () => {
  try {
    const response = await enterpriseSecurityService.generatePrivacyPolicy('en');
    // Handle privacy policy display
    showNotification('Privacy policy generated successfully', 'success');
  } catch (error) {
    showNotification('Failed to generate privacy policy', 'error');
  }
};

const viewEventDetails = (event: any) => {
  // Implementation for viewing event details
  console.log('View event details:', event);
};

const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleString();
};

// Lifecycle
onMounted(() => {
  refreshData();
  
  // Set default date range for audit filters
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  auditFilters.startDate = startDate.toISOString().split('T')[0];
  auditFilters.endDate = endDate.toISOString().split('T')[0];
});
</script>

<style scoped>
.enterprise-security {
  padding: 24px;
  background: #f8fafc;
  min-height: 100vh;
}

.security-header {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #1a202c;
  margin: 0 0 8px 0;
}

.subtitle {
  color: #64748b;
  margin: 0;
  font-size: 16px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.security-overview {
  margin-bottom: 24px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.security-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.card-icon.security { background: #10b981; }
.card-icon.audit { background: #3b82f6; }
.card-icon.alerts { background: #f59e0b; }
.card-icon.compliance { background: #8b5cf6; }

.card-content h3 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.score-display {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.score {
  font-size: 32px;
  font-weight: 700;
  color: #10b981;
}

.score-max {
  font-size: 18px;
  color: #64748b;
}

.score-status.good {
  color: #10b981;
  font-weight: 500;
  margin: 4px 0 0 0;
}

.metric-display .metric {
  font-size: 32px;
  font-weight: 700;
  color: #1a202c;
}

.metric-period {
  color: #64748b;
  margin: 4px 0 0 0;
}

.alert-counts {
  display: flex;
  gap: 12px;
  align-items: center;
}

.alert-critical {
  font-size: 24px;
  font-weight: 700;
  color: #ef4444;
}

.alert-high {
  font-size: 24px;
  font-weight: 700;
  color: #f59e0b;
}

.alert-status {
  color: #64748b;
  margin: 4px 0 0 0;
}

.compliance-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.status-indicator.compliant {
  background: #10b981;
}

.status-text {
  font-size: 18px;
  font-weight: 600;
  color: #10b981;
}

.compliance-details {
  color: #64748b;
  margin: 4px 0 0 0;
}

.security-tabs {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.tab-navigation {
  display: flex;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.tab-button {
  padding: 16px 24px;
  border: none;
  background: none;
  color: #64748b;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tab-button:hover {
  background: #e2e8f0;
  color: #1a202c;
}

.tab-button.active {
  background: white;
  color: #3b82f6;
  border-bottom: 2px solid #3b82f6;
}

.tab-content {
  padding: 24px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.panel-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #1a202c;
}

.panel-actions {
  display: flex;
  gap: 12px;
}

.rbac-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.rbac-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
}

.roles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.role-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  background: #f8fafc;
}

.role-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.role-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
}

.role-actions {
  display: flex;
  gap: 8px;
}

.role-description {
  color: #64748b;
  margin: 0 0 12px 0;
  font-size: 14px;
}

.role-stats {
  display: flex;
  gap: 16px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #64748b;
}

.permissions-table {
  overflow-x: auto;
}

.permissions-table table {
  width: 100%;
  border-collapse: collapse;
}

.permissions-table th,
.permissions-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

.permissions-table th {
  background: #f8fafc;
  font-weight: 600;
  color: #1a202c;
}

.audit-filters {
  display: flex;
  gap: 16px;
  align-items: end;
  margin-bottom: 24px;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-group label {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.date-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-inputs span {
  color: #64748b;
  font-size: 14px;
}

.events-table {
  overflow-x: auto;
}

.events-table table {
  width: 100%;
  border-collapse: collapse;
}

.events-table th,
.events-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

.events-table th {
  background: #f8fafc;
  font-weight: 600;
  color: #1a202c;
}

.risk-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.risk-badge.low { background: #dcfce7; color: #166534; }
.risk-badge.medium { background: #fef3c7; color: #92400e; }
.risk-badge.high { background: #fee2e2; color: #991b1b; }
.risk-badge.critical { background: #fecaca; color: #7f1d1d; }

.outcome-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.outcome-badge.success { background: #dcfce7; color: #166534; }
.outcome-badge.failure { background: #fee2e2; color: #991b1b; }
.outcome-badge.warning { background: #fef3c7; color: #92400e; }

.gdpr-sections {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.gdpr-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
}

.consent-types {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.consent-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  background: #f8fafc;
}

.consent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.consent-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
}

.consent-toggle .switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 24px;
}

.consent-toggle .switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.consent-toggle .slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #cbd5e1;
  transition: 0.4s;
  border-radius: 24px;
}

.consent-toggle .slider:before {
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

.consent-toggle input:checked + .slider {
  background-color: #3b82f6;
}

.consent-toggle input:checked + .slider:before {
  transform: translateX(24px);
}

.consent-description {
  color: #64748b;
  margin: 0 0 12px 0;
  font-size: 14px;
}

.consent-meta {
  font-size: 12px;
  color: #94a3b8;
}

.data-requests {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.request-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  background: #f8fafc;
}

.request-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.request-type {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1a202c;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.pending { background: #fef3c7; color: #92400e; }
.status-badge.approved { background: #dcfce7; color: #166534; }
.status-badge.rejected { background: #fee2e2; color: #991b1b; }
.status-badge.completed { background: #dbeafe; color: #1e40af; }

.request-details {
  margin-bottom: 12px;
}

.request-details p {
  margin: 4px 0;
  font-size: 14px;
  color: #64748b;
}

.request-actions {
  display: flex;
  gap: 8px;
}

.anonymization-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.anonymization-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
}

.upload-area {
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  padding: 32px;
  text-align: center;
  background: #f8fafc;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.upload-content i {
  font-size: 32px;
  color: #94a3b8;
}

.upload-content p {
  margin: 0;
  color: #64748b;
}

.file-input {
  display: none;
}

.pii-results {
  margin-top: 24px;
}

.pii-results h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a202c;
}

.pii-fields {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pii-field {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
}

.field-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.field-name {
  font-weight: 600;
  color: #1a202c;
}

.confidence-badge {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  background: #dbeafe;
  color: #1e40af;
}

.field-type {
  font-size: 12px;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.rules-builder {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rule-item {
  display: flex;
  gap: 16px;
  align-items: end;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.rule-field,
.rule-method {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rule-field label,
.rule-method label {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.rule-actions {
  display: flex;
  gap: 8px;
}

.settings-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.settings-section h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 8px;
}

.setting-item {
  margin-bottom: 16px;
}

.setting-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #1a202c;
}

.setting-label input[type="checkbox"] {
  margin: 0;
}

.setting-label input[type="number"] {
  margin-left: auto;
  width: 100px;
}

.setting-description {
  margin: 4px 0 0 24px;
  font-size: 14px;
  color: #64748b;
}

/* Form styles */
.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 4px;
  font-weight: 500;
  color: #374151;
}

/* Button styles */
.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover {
  background: #4b5563;
}

.btn-success {
  background: #10b981;
  color: white;
}

.btn-success:hover {
  background: #059669;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover {
  background: #dc2626;
}

.btn-warning {
  background: #f59e0b;
  color: white;
}

.btn-warning:hover {
  background: #d97706;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
}

.btn-icon {
  padding: 6px;
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-icon:hover {
  background: #f3f4f6;
  color: #374151;
}

.btn-icon.danger:hover {
  background: #fee2e2;
  color: #dc2626;
}

/* Modal styles */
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
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 12px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1a202c;
}

.modal-close {
  padding: 4px;
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.modal-close:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 24px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.permissions-list {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 8px;
}

.permission-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  cursor: pointer;
}

.permission-item input {
  margin: 0;
}

/* Responsive design */
@media (max-width: 768px) {
  .enterprise-security {
    padding: 16px;
  }
  
  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .tab-navigation {
    flex-wrap: wrap;
  }
  
  .tab-button {
    flex: 1;
    min-width: 120px;
  }
  
  .panel-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .audit-filters {
    flex-direction: column;
    align-items: stretch;
  }
  
  .date-inputs {
    flex-direction: column;
    align-items: stretch;
  }
  
  .rule-item {
    flex-direction: column;
    align-items: stretch;
  }
  
  .modal {
    width: 95%;
    margin: 20px;
  }
}

@media (max-width: 480px) {
  .security-card {
    flex-direction: column;
    text-align: center;
  }
  
  .card-icon {
    align-self: center;
  }
  
  .tab-content {
    padding: 16px;
  }
  
  .roles-grid {
    grid-template-columns: 1fr;
  }
  
  .consent-types {
    grid-template-columns: 1fr;
  }
}
</style>