<template>
  <div class="security-compliance">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">
          <i class="fas fa-shield-alt"></i>
          Security & Compliance
        </h1>
        <p class="page-description">
          Monitor security posture, compliance status, and threat detection
        </p>
      </div>
      <div class="header-actions">
        <button @click="runSecurityScan" class="btn btn-outline-warning" :disabled="isScanning">
          <span v-if="isScanning" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-search me-2"></i>
          Security Scan
        </button>
        <button @click="generateComplianceReport" class="btn btn-outline-primary">
          <i class="fas fa-file-alt me-2"></i>
          Compliance Report
        </button>
        <button @click="refreshSecurityData" class="btn btn-primary">
          <i class="fas fa-sync-alt me-2"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- Security Status Overview -->
    <div class="security-overview">
      <div class="security-card overall" :class="securityStatus.overall.level">
        <div class="card-icon">
          <i :class="securityStatus.overall.icon"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ securityStatus.overall.score }}/100</div>
          <div class="card-label">Security Score</div>
          <div class="card-status">{{ securityStatus.overall.status }}</div>
        </div>
      </div>

      <div class="security-card threats">
        <div class="card-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ securityStatus.threats.active }}</div>
          <div class="card-label">Active Threats</div>
          <div class="card-change" :class="securityStatus.threats.trend">
            <i :class="securityStatus.threats.trend === 'down' ? 'fas fa-arrow-down' : 'fas fa-arrow-up'"></i>
            {{ securityStatus.threats.change }}% vs yesterday
          </div>
        </div>
      </div>

      <div class="security-card vulnerabilities">
        <div class="card-icon">
          <i class="fas fa-bug"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ securityStatus.vulnerabilities.total }}</div>
          <div class="card-label">Vulnerabilities</div>
          <div class="vulnerability-breakdown">
            <span class="critical">{{ securityStatus.vulnerabilities.critical }} Critical</span>
            <span class="high">{{ securityStatus.vulnerabilities.high }} High</span>
          </div>
        </div>
      </div>

      <div class="security-card compliance">
        <div class="card-icon">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="card-content">
          <div class="card-value">{{ securityStatus.compliance.percentage }}%</div>
          <div class="card-label">Compliance Rate</div>
          <div class="card-change positive">
            <i class="fas fa-arrow-up"></i>
            +{{ securityStatus.compliance.improvement }}% this month
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="content-grid">
      <!-- Security Monitoring -->
      <div class="security-monitoring">
        <div class="section-header">
          <h3>Real-time Security Monitoring</h3>
          <div class="monitoring-status" :class="monitoringStatus">
            <i class="fas fa-circle"></i>
            {{ monitoringStatus === 'active' ? 'Active' : 'Inactive' }}
          </div>
        </div>
        <div class="monitoring-metrics">
          <div class="metric-item">
            <div class="metric-icon">
              <i class="fas fa-eye"></i>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ monitoringMetrics.eventsPerHour.toLocaleString() }}</div>
              <div class="metric-label">Events/Hour</div>
            </div>
          </div>
          <div class="metric-item">
            <div class="metric-icon">
              <i class="fas fa-shield-alt"></i>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ monitoringMetrics.blockedAttacks }}</div>
              <div class="metric-label">Blocked Attacks</div>
            </div>
          </div>
          <div class="metric-item">
            <div class="metric-icon">
              <i class="fas fa-user-shield"></i>
            </div>
            <div class="metric-content">
              <div class="metric-value">{{ monitoringMetrics.authenticatedUsers.toLocaleString() }}</div>
              <div class="metric-label">Authenticated Users</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Compliance Dashboard -->
      <div class="compliance-dashboard">
        <div class="section-header">
          <h3>Compliance Standards</h3>
          <button @click="updateCompliance" class="btn btn-sm btn-outline-primary">
            <i class="fas fa-sync-alt"></i>
            Update
          </button>
        </div>
        <div class="compliance-standards">
          <div v-for="standard in complianceStandards" :key="standard.name" class="compliance-item">
            <div class="compliance-info">
              <div class="compliance-name">{{ standard.name }}</div>
              <div class="compliance-description">{{ standard.description }}</div>
            </div>
            <div class="compliance-status" :class="standard.status">
              <i :class="getComplianceIcon(standard.status)"></i>
              <span>{{ standard.percentage }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Security Incidents -->
    <div class="security-incidents">
      <div class="section-header">
        <h3>Recent Security Incidents</h3>
        <div class="incident-filters">
          <select v-model="incidentFilter" class="form-select form-select-sm">
            <option value="all">All Incidents</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select v-model="incidentStatus" class="form-select form-select-sm">
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>
      <div class="incidents-list">
        <div v-for="incident in filteredIncidents" :key="incident.id" class="incident-item" :class="incident.severity">
          <div class="incident-icon">
            <i :class="getIncidentIcon(incident.type)"></i>
          </div>
          <div class="incident-content">
            <div class="incident-title">{{ incident.title }}</div>
            <div class="incident-details">
              <span class="incident-type">{{ incident.type }}</span>
              <span class="incident-time">{{ formatDateTime(incident.timestamp) }}</span>
              <span class="incident-source">{{ incident.source }}</span>
            </div>
            <div class="incident-description">{{ incident.description }}</div>
          </div>
          <div class="incident-actions">
            <span class="incident-severity" :class="incident.severity">
              {{ incident.severity }}
            </span>
            <span class="incident-status" :class="incident.status">
              {{ incident.status }}
            </span>
            <div class="action-buttons">
              <button @click="investigateIncident(incident)" class="btn btn-sm btn-outline-primary">
                <i class="fas fa-search"></i>
                Investigate
              </button>
              <button v-if="incident.status !== 'resolved'" @click="resolveIncident(incident)" class="btn btn-sm btn-outline-success">
                <i class="fas fa-check"></i>
                Resolve
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Vulnerability Assessment -->
    <div class="vulnerability-assessment">
      <div class="section-header">
        <h3>Vulnerability Assessment</h3>
        <button @click="runVulnerabilityAssessment" class="btn btn-sm btn-outline-warning" :disabled="isAssessing">
          <span v-if="isAssessing" class="spinner-border spinner-border-sm me-2"></span>
          <i v-else class="fas fa-bug me-2"></i>
          Run Assessment
        </button>
      </div>
      <div class="vulnerability-grid">
        <div v-for="vulnerability in vulnerabilities" :key="vulnerability.id" class="vulnerability-item" :class="vulnerability.severity">
          <div class="vulnerability-header">
            <div class="vulnerability-title">{{ vulnerability.title }}</div>
            <div class="vulnerability-severity" :class="vulnerability.severity">
              {{ vulnerability.severity }}
            </div>
          </div>
          <div class="vulnerability-details">
            <div class="vulnerability-description">{{ vulnerability.description }}</div>
            <div class="vulnerability-meta">
              <span class="vulnerability-cve">{{ vulnerability.cve }}</span>
              <span class="vulnerability-score">CVSS: {{ vulnerability.cvssScore }}</span>
              <span class="vulnerability-discovered">Discovered: {{ formatDate(vulnerability.discoveredAt) }}</span>
            </div>
          </div>
          <div class="vulnerability-actions">
            <button @click="viewVulnerabilityDetails(vulnerability)" class="btn btn-sm btn-outline-info">
              <i class="fas fa-eye"></i>
              Details
            </button>
            <button @click="patchVulnerability(vulnerability)" class="btn btn-sm btn-outline-success">
              <i class="fas fa-wrench"></i>
              Patch
            </button>
            <button v-if="vulnerability.severity === 'critical'" @click="escalateVulnerability(vulnerability)" class="btn btn-sm btn-outline-danger">
              <i class="fas fa-exclamation-triangle"></i>
              Escalate
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Access Control Audit -->
    <div class="access-control-audit">
      <div class="section-header">
        <h3>Access Control Audit</h3>
        <div class="audit-controls">
          <select v-model="auditPeriod" class="form-select form-select-sm">
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
          <button @click="exportAuditLog" class="btn btn-sm btn-outline-primary">
            <i class="fas fa-download"></i>
            Export
          </button>
        </div>
      </div>
      <div class="audit-summary">
        <div class="audit-metric">
          <div class="metric-value">{{ auditMetrics.totalLogins.toLocaleString() }}</div>
          <div class="metric-label">Total Logins</div>
        </div>
        <div class="audit-metric">
          <div class="metric-value">{{ auditMetrics.failedLogins }}</div>
          <div class="metric-label">Failed Logins</div>
        </div>
        <div class="audit-metric">
          <div class="metric-value">{{ auditMetrics.suspiciousActivities }}</div>
          <div class="metric-label">Suspicious Activities</div>
        </div>
        <div class="audit-metric">
          <div class="metric-value">{{ auditMetrics.privilegeEscalations }}</div>
          <div class="metric-label">Privilege Escalations</div>
        </div>
      </div>
      <div class="audit-events">
        <div v-for="event in auditEvents" :key="event.id" class="audit-event" :class="event.riskLevel">
          <div class="event-icon">
            <i :class="getAuditIcon(event.type)"></i>
          </div>
          <div class="event-content">
            <div class="event-title">{{ event.title }}</div>
            <div class="event-details">
              <span class="event-user">{{ event.user }}</span>
              <span class="event-ip">{{ event.ipAddress }}</span>
              <span class="event-time">{{ formatDateTime(event.timestamp) }}</span>
            </div>
          </div>
          <div class="event-risk" :class="event.riskLevel">
            {{ event.riskLevel }} Risk
          </div>
        </div>
      </div>
    </div>

    <!-- Security Policies -->
    <div class="security-policies">
      <div class="section-header">
        <h3>Security Policies</h3>
        <button @click="showPolicyModal = true" class="btn btn-sm btn-primary">
          <i class="fas fa-plus me-2"></i>
          Add Policy
        </button>
      </div>
      <div class="policies-grid">
        <div v-for="policy in securityPolicies" :key="policy.id" class="policy-item">
          <div class="policy-header">
            <div class="policy-name">{{ policy.name }}</div>
            <div class="policy-status" :class="policy.status">
              <i :class="policy.status === 'active' ? 'fas fa-check-circle' : 'fas fa-pause-circle'"></i>
              {{ policy.status }}
            </div>
          </div>
          <div class="policy-description">{{ policy.description }}</div>
          <div class="policy-meta">
            <span class="policy-category">{{ policy.category }}</span>
            <span class="policy-updated">Updated: {{ formatDate(policy.updatedAt) }}</span>
          </div>
          <div class="policy-actions">
            <button @click="editPolicy(policy)" class="btn btn-sm btn-outline-primary">
              <i class="fas fa-edit"></i>
              Edit
            </button>
            <button @click="togglePolicy(policy)" class="btn btn-sm" :class="policy.status === 'active' ? 'btn-outline-warning' : 'btn-outline-success'">
              <i :class="policy.status === 'active' ? 'fas fa-pause' : 'fas fa-play'"></i>
              {{ policy.status === 'active' ? 'Disable' : 'Enable' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Policy Modal -->
    <div v-if="showPolicyModal" class="modal-overlay" @click="showPolicyModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h4>Add Security Policy</h4>
          <button @click="showPolicyModal = false" class="btn-close">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="addPolicy">
            <div class="form-group">
              <label>Policy Name</label>
              <input v-model="newPolicy.name" type="text" class="form-control" required>
            </div>
            <div class="form-group">
              <label>Category</label>
              <select v-model="newPolicy.category" class="form-select" required>
                <option value="">Select Category</option>
                <option value="authentication">Authentication</option>
                <option value="authorization">Authorization</option>
                <option value="data_protection">Data Protection</option>
                <option value="network_security">Network Security</option>
                <option value="compliance">Compliance</option>
              </select>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea v-model="newPolicy.description" class="form-control" rows="3" required></textarea>
            </div>
            <div class="form-group">
              <label>Policy Rules (JSON)</label>
              <textarea v-model="newPolicy.rules" class="form-control" rows="5" placeholder='{"rule": "value"}' required></textarea>
            </div>
            <div class="modal-actions">
              <button type="button" @click="showPolicyModal = false" class="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary">
                Add Policy
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// State
const isScanning = ref(false)
const isAssessing = ref(false)
const monitoringStatus = ref('active')
const incidentFilter = ref('all')
const incidentStatus = ref('all')
const auditPeriod = ref('24h')
const showPolicyModal = ref(false)

// Security Status
const securityStatus = ref({
  overall: {
    score: 87,
    status: 'Good',
    level: 'good',
    icon: 'fas fa-shield-alt'
  },
  threats: {
    active: 3,
    change: 25,
    trend: 'down'
  },
  vulnerabilities: {
    total: 12,
    critical: 2,
    high: 4,
    medium: 6
  },
  compliance: {
    percentage: 94,
    improvement: 3
  }
})

// Monitoring Metrics
const monitoringMetrics = ref({
  eventsPerHour: 15420,
  blockedAttacks: 47,
  authenticatedUsers: 8947
})

// Compliance Standards
const complianceStandards = ref([
  {
    name: 'GDPR',
    description: 'General Data Protection Regulation',
    status: 'compliant',
    percentage: 98
  },
  {
    name: 'SOC 2',
    description: 'Service Organization Control 2',
    status: 'compliant',
    percentage: 95
  },
  {
    name: 'ISO 27001',
    description: 'Information Security Management',
    status: 'partial',
    percentage: 87
  },
  {
    name: 'PCI DSS',
    description: 'Payment Card Industry Data Security Standard',
    status: 'non_compliant',
    percentage: 72
  }
])

// Security Incidents
const securityIncidents = ref([
  {
    id: 1,
    title: 'Suspicious Login Activity Detected',
    type: 'authentication',
    severity: 'high',
    status: 'investigating',
    source: 'Authentication System',
    description: 'Multiple failed login attempts from unusual IP addresses',
    timestamp: new Date('2024-01-10T10:30:00')
  },
  {
    id: 2,
    title: 'Potential SQL Injection Attempt',
    type: 'web_attack',
    severity: 'critical',
    status: 'open',
    source: 'Web Application Firewall',
    description: 'Malicious SQL queries detected in user input',
    timestamp: new Date('2024-01-10T09:45:00')
  },
  {
    id: 3,
    title: 'Unauthorized API Access',
    type: 'api_abuse',
    severity: 'medium',
    status: 'resolved',
    source: 'API Gateway',
    description: 'API calls made with revoked authentication token',
    timestamp: new Date('2024-01-10T08:20:00')
  },
  {
    id: 4,
    title: 'Data Exfiltration Attempt',
    type: 'data_breach',
    severity: 'critical',
    status: 'investigating',
    source: 'Data Loss Prevention',
    description: 'Large volume of sensitive data accessed by single user',
    timestamp: new Date('2024-01-10T07:15:00')
  }
])

// Vulnerabilities
const vulnerabilities = ref([
  {
    id: 1,
    title: 'Cross-Site Scripting (XSS) in User Profile',
    description: 'Stored XSS vulnerability allows malicious script execution',
    severity: 'high',
    cve: 'CVE-2024-0001',
    cvssScore: 7.2,
    discoveredAt: new Date('2024-01-08')
  },
  {
    id: 2,
    title: 'Outdated SSL/TLS Configuration',
    description: 'Server supports deprecated TLS 1.0 protocol',
    severity: 'medium',
    cve: 'CVE-2024-0002',
    cvssScore: 5.3,
    discoveredAt: new Date('2024-01-07')
  },
  {
    id: 3,
    title: 'Privilege Escalation in Admin Panel',
    description: 'Users can gain elevated privileges through parameter manipulation',
    severity: 'critical',
    cve: 'CVE-2024-0003',
    cvssScore: 9.1,
    discoveredAt: new Date('2024-01-06')
  }
])

// Audit Metrics
const auditMetrics = ref({
  totalLogins: 45892,
  failedLogins: 234,
  suspiciousActivities: 12,
  privilegeEscalations: 3
})

// Audit Events
const auditEvents = ref([
  {
    id: 1,
    title: 'Admin privilege granted to user',
    type: 'privilege_escalation',
    user: 'john.admin@company.com',
    ipAddress: '192.168.1.100',
    riskLevel: 'high',
    timestamp: new Date('2024-01-10T10:30:00')
  },
  {
    id: 2,
    title: 'Multiple failed login attempts',
    type: 'failed_authentication',
    user: 'unknown@attacker.com',
    ipAddress: '203.0.113.45',
    riskLevel: 'medium',
    timestamp: new Date('2024-01-10T09:45:00')
  },
  {
    id: 3,
    title: 'Sensitive data accessed',
    type: 'data_access',
    user: 'sarah.analyst@company.com',
    ipAddress: '10.0.0.50',
    riskLevel: 'low',
    timestamp: new Date('2024-01-10T08:20:00')
  }
])

// Security Policies
const securityPolicies = ref([
  {
    id: 1,
    name: 'Password Complexity Policy',
    description: 'Enforces strong password requirements for all users',
    category: 'authentication',
    status: 'active',
    updatedAt: new Date('2024-01-05')
  },
  {
    id: 2,
    name: 'Multi-Factor Authentication',
    description: 'Requires MFA for admin and privileged accounts',
    category: 'authentication',
    status: 'active',
    updatedAt: new Date('2024-01-03')
  },
  {
    id: 3,
    name: 'Data Encryption at Rest',
    description: 'Encrypts all sensitive data stored in databases',
    category: 'data_protection',
    status: 'active',
    updatedAt: new Date('2024-01-01')
  },
  {
    id: 4,
    name: 'Session Timeout Policy',
    description: 'Automatically logs out inactive users after 30 minutes',
    category: 'authentication',
    status: 'inactive',
    updatedAt: new Date('2023-12-28')
  }
])

// New Policy Form
const newPolicy = ref({
  name: '',
  category: '',
  description: '',
  rules: ''
})

// Computed
const filteredIncidents = computed(() => {
  let filtered = securityIncidents.value
  
  if (incidentFilter.value !== 'all') {
    filtered = filtered.filter(incident => incident.severity === incidentFilter.value)
  }
  
  if (incidentStatus.value !== 'all') {
    filtered = filtered.filter(incident => incident.status === incidentStatus.value)
  }
  
  return filtered
})

// Methods
const runSecurityScan = async () => {
  isScanning.value = true
  
  notificationStore.addNotification({
    type: 'info',
    message: 'Starting comprehensive security scan...'
  })
  
  try {
    // Simulate scan
    await new Promise(resolve => setTimeout(resolve, 5000))
    
    notificationStore.addNotification({
      type: 'success',
      message: 'Security scan completed. 3 new issues found.'
    })
    
    // Update security status
    securityStatus.value.threats.active += 1
    securityStatus.value.vulnerabilities.total += 2
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Security scan failed'
    })
  } finally {
    isScanning.value = false
  }
}

const generateComplianceReport = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Generating compliance report...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Compliance report generated and downloaded'
    })
  }, 2000)
}

const refreshSecurityData = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Refreshing security data...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Security data refreshed'
    })
  }, 1000)
}

const updateCompliance = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Updating compliance status...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Compliance status updated'
    })
  }, 1500)
}

const runVulnerabilityAssessment = async () => {
  isAssessing.value = true
  
  notificationStore.addNotification({
    type: 'info',
    message: 'Running vulnerability assessment...'
  })
  
  try {
    await new Promise(resolve => setTimeout(resolve, 4000))
    
    notificationStore.addNotification({
      type: 'warning',
      message: 'Vulnerability assessment completed. 1 critical vulnerability found.'
    })
    
  } finally {
    isAssessing.value = false
  }
}

const investigateIncident = (incident) => {
  incident.status = 'investigating'
  notificationStore.addNotification({
    type: 'info',
    message: `Investigation started for incident: ${incident.title}`
  })
}

const resolveIncident = (incident) => {
  incident.status = 'resolved'
  notificationStore.addNotification({
    type: 'success',
    message: `Incident resolved: ${incident.title}`
  })
}

const viewVulnerabilityDetails = (vulnerability) => {
  notificationStore.addNotification({
    type: 'info',
    message: `Viewing details for: ${vulnerability.title}`
  })
}

const patchVulnerability = (vulnerability) => {
  notificationStore.addNotification({
    type: 'success',
    message: `Patch applied for: ${vulnerability.title}`
  })
}

const escalateVulnerability = (vulnerability) => {
  notificationStore.addNotification({
    type: 'warning',
    message: `Vulnerability escalated: ${vulnerability.title}`
  })
}

const exportAuditLog = () => {
  notificationStore.addNotification({
    type: 'info',
    message: 'Exporting audit log...'
  })
  
  setTimeout(() => {
    notificationStore.addNotification({
      type: 'success',
      message: 'Audit log exported successfully'
    })
  }, 1500)
}

const addPolicy = () => {
  try {
    JSON.parse(newPolicy.value.rules) // Validate JSON
    
    const policy = {
      id: securityPolicies.value.length + 1,
      ...newPolicy.value,
      status: 'active',
      updatedAt: new Date()
    }
    
    securityPolicies.value.unshift(policy)
    
    notificationStore.addNotification({
      type: 'success',
      message: `Security policy "${policy.name}" added successfully`
    })
    
    // Reset form
    newPolicy.value = {
      name: '',
      category: '',
      description: '',
      rules: ''
    }
    
    showPolicyModal.value = false
    
  } catch (error) {
    notificationStore.addNotification({
      type: 'error',
      message: 'Invalid JSON in policy rules'
    })
  }
}

const editPolicy = (policy) => {
  notificationStore.addNotification({
    type: 'info',
    message: `Editing policy: ${policy.name}`
  })
}

const togglePolicy = (policy) => {
  policy.status = policy.status === 'active' ? 'inactive' : 'active'
  policy.updatedAt = new Date()
  
  notificationStore.addNotification({
    type: 'info',
    message: `Policy "${policy.name}" ${policy.status === 'active' ? 'enabled' : 'disabled'}`
  })
}

const getComplianceIcon = (status) => {
  const icons = {
    compliant: 'fas fa-check-circle',
    partial: 'fas fa-exclamation-triangle',
    non_compliant: 'fas fa-times-circle'
  }
  return icons[status] || 'fas fa-question-circle'
}

const getIncidentIcon = (type) => {
  const icons = {
    authentication: 'fas fa-user-shield',
    web_attack: 'fas fa-globe',
    api_abuse: 'fas fa-code',
    data_breach: 'fas fa-database'
  }
  return icons[type] || 'fas fa-exclamation-triangle'
}

const getAuditIcon = (type) => {
  const icons = {
    privilege_escalation: 'fas fa-user-cog',
    failed_authentication: 'fas fa-user-times',
    data_access: 'fas fa-eye'
  }
  return icons[type] || 'fas fa-info-circle'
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
.security-compliance {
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

.security-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.security-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.security-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.security-card.overall.good {
  border-left: 4px solid #28a745;
}

.security-card.overall.warning {
  border-left: 4px solid #ffc107;
}

.security-card.overall.danger {
  border-left: 4px solid #dc3545;
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.security-card.overall .card-icon {
  background: linear-gradient(135deg, #28a745, #20c997);
}

.security-card.threats .card-icon {
  background: linear-gradient(135deg, #ffc107, #fd7e14);
}

.security-card.vulnerabilities .card-icon {
  background: linear-gradient(135deg, #dc3545, #e83e8c);
}

.security-card.compliance .card-icon {
  background: linear-gradient(135deg, #17a2b8, #6f42c1);
}

.card-content {
  flex: 1;
}

.card-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.card-label {
  color: #6c757d;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.card-status {
  font-weight: 600;
  color: #28a745;
}

.card-change {
  font-size: 0.875rem;
  font-weight: 600;
}

.card-change.positive {
  color: #28a745;
}

.card-change.down {
  color: #28a745;
}

.card-change.up {
  color: #dc3545;
}

.card-change i {
  margin-right: 0.25rem;
}

.vulnerability-breakdown {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
}

.vulnerability-breakdown .critical {
  color: #dc3545;
  font-weight: 600;
}

.vulnerability-breakdown .high {
  color: #fd7e14;
  font-weight: 600;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.security-monitoring,
.compliance-dashboard {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.monitoring-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
}

.monitoring-status.active {
  color: #28a745;
}

.monitoring-status.inactive {
  color: #dc3545;
}

.monitoring-status i {
  font-size: 0.75rem;
}

.monitoring-metrics {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.metric-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.metric-content {
  flex: 1;
}

.metric-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.metric-label {
  color: #6c757d;
  font-size: 0.875rem;
}

.compliance-standards {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.compliance-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.compliance-info {
  flex: 1;
}

.compliance-name {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.compliance-description {
  color: #6c757d;
  font-size: 0.875rem;
}

.compliance-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

.compliance-status.compliant {
  color: #28a745;
}

.compliance-status.partial {
  color: #ffc107;
}

.compliance-status.non_compliant {
  color: #dc3545;
}

.security-incidents,
.vulnerability-assessment,
.access-control-audit,
.security-policies {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.incident-filters,
.audit-controls {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.incidents-list {
  padding: 0 1.5rem 1.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.incident-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  border-left-width: 4px;
}

.incident-item.critical {
  border-left-color: #dc3545;
}

.incident-item.high {
  border-left-color: #fd7e14;
}

.incident-item.medium {
  border-left-color: #ffc107;
}

.incident-item.low {
  border-left-color: #28a745;
}

.incident-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.incident-content {
  flex: 1;
}

.incident-title {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.incident-details {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.incident-description {
  color: #495057;
  font-size: 0.875rem;
}

.incident-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: flex-end;
}

.incident-severity,
.incident-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.incident-severity.critical {
  background: #f8d7da;
  color: #721c24;
}

.incident-severity.high {
  background: #ffeaa7;
  color: #856404;
}

.incident-severity.medium {
  background: #fff3cd;
  color: #856404;
}

.incident-severity.low {
  background: #d1edff;
  color: #0c63e4;
}

.incident-status.open {
  background: #f8d7da;
  color: #721c24;
}

.incident-status.investigating {
  background: #fff3cd;
  color: #856404;
}

.incident-status.resolved {
  background: #d1edff;
  color: #0c63e4;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.vulnerability-grid {
  padding: 0 1.5rem 1.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.vulnerability-item {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
  border-left-width: 4px;
}

.vulnerability-item.critical {
  border-left-color: #dc3545;
}

.vulnerability-item.high {
  border-left-color: #fd7e14;
}

.vulnerability-item.medium {
  border-left-color: #ffc107;
}

.vulnerability-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.vulnerability-title {
  font-weight: 600;
  color: #2c3e50;
}

.vulnerability-severity {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.vulnerability-severity.critical {
  background: #f8d7da;
  color: #721c24;
}

.vulnerability-severity.high {
  background: #ffeaa7;
  color: #856404;
}

.vulnerability-severity.medium {
  background: #fff3cd;
  color: #856404;
}

.vulnerability-description {
  color: #495057;
  margin-bottom: 1rem;
}

.vulnerability-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.vulnerability-cve {
  font-family: monospace;
  background: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.vulnerability-actions {
  display: flex;
  gap: 0.5rem;
}

.audit-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  padding: 0 1.5rem;
  margin-bottom: 1.5rem;
}

.audit-metric {
  text-align: center;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.audit-events {
  padding: 0 1.5rem 1.5rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.audit-event {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  border-left-width: 4px;
}

.audit-event.high {
  border-left-color: #dc3545;
}

.audit-event.medium {
  border-left-color: #ffc107;
}

.audit-event.low {
  border-left-color: #28a745;
}

.event-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.event-content {
  flex: 1;
}

.event-title {
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.event-details {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.event-risk {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.event-risk.high {
  background: #f8d7da;
  color: #721c24;
}

.event-risk.medium {
  background: #fff3cd;
  color: #856404;
}

.event-risk.low {
  background: #d1edff;
  color: #0c63e4;
}

.policies-grid {
  padding: 0 1.5rem 1.5rem 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.policy-item {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 1.5rem;
}

.policy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.policy-name {
  font-weight: 600;
  color: #2c3e50;
}

.policy-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
}

.policy-status.active {
  color: #28a745;
}

.policy-status.inactive {
  color: #6c757d;
}

.policy-description {
  color: #495057;
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.policy-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  font-size: 0.875rem;
  color: #6c757d;
}

.policy-category {
  background: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  text-transform: capitalize;
}

.policy-actions {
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

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #495057;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .policies-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .security-compliance {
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
  
  .security-overview {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .incident-filters,
  .audit-controls {
    width: 100%;
    justify-content: flex-start;
  }
  
  .incident-item,
  .audit-event {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .incident-actions {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
  
  .vulnerability-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .vulnerability-meta {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .vulnerability-actions {
    flex-wrap: wrap;
  }
  
  .audit-summary {
    grid-template-columns: 1fr 1fr;
  }
  
  .policy-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .policy-meta {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .policy-actions {
    flex-direction: column;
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
