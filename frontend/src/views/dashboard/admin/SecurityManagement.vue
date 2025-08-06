<template>
  <div class="security-management">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">Security Management</h1>
        <p class="page-subtitle">Monitor security events, manage access controls, and configure security policies</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="exportSecurityReport">
          <i class="fas fa-download"></i>
          Export Report
        </button>
        <button class="btn btn-secondary" @click="runSecurityScan">
          <i class="fas fa-search"></i>
          Security Scan
        </button>
        <button class="btn btn-primary" @click="openIncidentResponse">
          <i class="fas fa-exclamation-triangle"></i>
          Incident Response
        </button>
      </div>
    </div>

    <!-- Security Overview -->
    <div class="security-overview">
      <div class="overview-cards">
        <div class="security-card" :class="securityMetrics.overall.status">
          <div class="card-icon">
            <i class="fas fa-shield-alt"></i>
          </div>
          <div class="card-content">
            <h3>Security Score</h3>
            <p class="metric-value">{{ securityMetrics.overall.score }}/100</p>
            <p class="metric-label">{{ securityMetrics.overall.description }}</p>
          </div>
        </div>
        
        <div class="security-card" :class="securityMetrics.threats.status">
          <div class="card-icon">
            <i class="fas fa-bug"></i>
          </div>
          <div class="card-content">
            <h3>Active Threats</h3>
            <p class="metric-value">{{ securityMetrics.threats.count }}</p>
            <p class="metric-label">{{ securityMetrics.threats.description }}</p>
          </div>
        </div>
        
        <div class="security-card" :class="securityMetrics.vulnerabilities.status">
          <div class="card-icon">
            <i class="fas fa-exclamation-circle"></i>
          </div>
          <div class="card-content">
            <h3>Vulnerabilities</h3>
            <p class="metric-value">{{ securityMetrics.vulnerabilities.count }}</p>
            <p class="metric-label">{{ securityMetrics.vulnerabilities.description }}</p>
          </div>
        </div>
        
        <div class="security-card" :class="securityMetrics.compliance.status">
          <div class="card-icon">
            <i class="fas fa-check-circle"></i>
          </div>
          <div class="card-content">
            <h3>Compliance</h3>
            <p class="metric-value">{{ securityMetrics.compliance.score }}%</p>
            <p class="metric-label">{{ securityMetrics.compliance.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Security Tabs -->
    <div class="security-tabs">
      <div class="tab-navigation">
        <button 
          v-for="tab in securityTabs" 
          :key="tab.id"
          class="tab-btn" 
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          <i :class="tab.icon"></i>
          <span>{{ tab.label }}</span>
          <span v-if="getTabBadgeCount(tab.id) > 0" class="tab-badge">{{ getTabBadgeCount(tab.id) }}</span>
        </button>
      </div>

      <!-- Security Events -->
      <div v-if="activeTab === 'events'" class="tab-content">
        <div class="content-header">
          <h2>Security Events</h2>
          <div class="event-filters">
            <select v-model="selectedEventType" class="form-control">
              <option value="all">All Events</option>
              <option value="authentication">Authentication</option>
              <option value="authorization">Authorization</option>
              <option value="intrusion">Intrusion Attempts</option>
              <option value="malware">Malware Detection</option>
              <option value="data_breach">Data Breach</option>
            </select>
            <select v-model="selectedSeverity" class="form-control">
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <input type="date" v-model="selectedDate" class="form-control">
          </div>
        </div>
        
        <div class="events-list">
          <div v-for="event in filteredEvents" :key="event.id" class="event-item" :class="event.severity">
            <div class="event-icon">
              <i :class="getEventIcon(event.type)"></i>
            </div>
            <div class="event-content">
              <div class="event-header">
                <h4>{{ event.title }}</h4>
                <span class="event-severity">{{ event.severity.toUpperCase() }}</span>
              </div>
              <p class="event-description">{{ event.description }}</p>
              <div class="event-meta">
                <span class="event-time">{{ formatDateTime(event.timestamp) }}</span>
                <span class="event-source">{{ event.source }}</span>
                <span class="event-ip">{{ event.ipAddress }}</span>
              </div>
            </div>
            <div class="event-actions">
              <button class="btn btn-secondary btn-sm" @click="investigateEvent(event)">
                <i class="fas fa-search"></i>
                Investigate
              </button>
              <button class="btn btn-secondary btn-sm" @click="blockSource(event)" v-if="event.type === 'intrusion'">
                <i class="fas fa-ban"></i>
                Block
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Access Control -->
      <div v-if="activeTab === 'access'" class="tab-content">
        <div class="content-header">
          <h2>Access Control</h2>
          <button class="btn btn-primary" @click="createAccessRule">
            <i class="fas fa-plus"></i>
            New Rule
          </button>
        </div>
        
        <div class="access-sections">
          <!-- Active Sessions -->
          <div class="access-section">
            <h3>Active Sessions</h3>
            <div class="sessions-table">
              <div class="table-header">
                <div class="header-cell">User</div>
                <div class="header-cell">Location</div>
                <div class="header-cell">Device</div>
                <div class="header-cell">Duration</div>
                <div class="header-cell">Actions</div>
              </div>
              <div v-for="session in activeSessions" :key="session.id" class="table-row">
                <div class="table-cell">
                  <div class="user-info">
                    <div class="user-avatar">
                      <img :src="session.user.avatar" :alt="session.user.name">
                    </div>
                    <div class="user-details">
                      <span class="user-name">{{ session.user.name }}</span>
                      <span class="user-role">{{ session.user.role }}</span>
                    </div>
                  </div>
                </div>
                <div class="table-cell">
                  <span class="location">{{ session.location }}</span>
                  <span class="ip-address">{{ session.ipAddress }}</span>
                </div>
                <div class="table-cell">
                  <span class="device">{{ session.device }}</span>
                  <span class="browser">{{ session.browser }}</span>
                </div>
                <div class="table-cell">
                  <span class="duration">{{ formatDuration(session.duration) }}</span>
                </div>
                <div class="table-cell">
                  <button class="btn btn-danger btn-sm" @click="terminateSession(session)">
                    <i class="fas fa-times"></i>
                    Terminate
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Access Rules -->
          <div class="access-section">
            <h3>Access Rules</h3>
            <div class="rules-list">
              <div v-for="rule in accessRules" :key="rule.id" class="rule-item">
                <div class="rule-content">
                  <div class="rule-header">
                    <h4>{{ rule.name }}</h4>
                    <span class="rule-status" :class="rule.status">{{ rule.status }}</span>
                  </div>
                  <p class="rule-description">{{ rule.description }}</p>
                  <div class="rule-details">
                    <span class="rule-type">{{ rule.type }}</span>
                    <span class="rule-scope">{{ rule.scope }}</span>
                    <span class="rule-priority">Priority: {{ rule.priority }}</span>
                  </div>
                </div>
                <div class="rule-actions">
                  <button class="btn btn-secondary btn-sm" @click="editRule(rule)">
                    <i class="fas fa-edit"></i>
                    Edit
                  </button>
                  <button class="btn btn-secondary btn-sm" @click="toggleRule(rule)">
                    <i :class="rule.status === 'active' ? 'fas fa-pause' : 'fas fa-play'"></i>
                    {{ rule.status === 'active' ? 'Disable' : 'Enable' }}
                  </button>
                  <button class="btn btn-danger btn-sm" @click="deleteRule(rule)">
                    <i class="fas fa-trash"></i>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Vulnerability Assessment -->
      <div v-if="activeTab === 'vulnerabilities'" class="tab-content">
        <div class="content-header">
          <h2>Vulnerability Assessment</h2>
          <div class="scan-controls">
            <button class="btn btn-secondary" @click="scheduleScan">
              <i class="fas fa-calendar"></i>
              Schedule Scan
            </button>
            <button class="btn btn-primary" @click="startVulnerabilityScan">
              <i class="fas fa-play"></i>
              Start Scan
            </button>
          </div>
        </div>
        
        <div class="vulnerability-dashboard">
          <!-- Scan Status -->
          <div class="scan-status">
            <div class="status-card">
              <h3>Last Scan</h3>
              <p class="scan-date">{{ lastScan.date }}</p>
              <p class="scan-result">{{ lastScan.result }}</p>
            </div>
            <div class="status-card">
              <h3>Next Scheduled</h3>
              <p class="scan-date">{{ nextScan.date }}</p>
              <p class="scan-type">{{ nextScan.type }}</p>
            </div>
            <div class="status-card">
              <h3>Scan Progress</h3>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: scanProgress + '%' }"></div>
              </div>
              <p class="progress-text">{{ scanProgress }}% Complete</p>
            </div>
          </div>

          <!-- Vulnerabilities List -->
          <div class="vulnerabilities-list">
            <div class="vulnerability-filters">
              <select v-model="selectedVulnSeverity" class="form-control">
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select v-model="selectedVulnStatus" class="form-control">
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            
            <div class="vulnerabilities-grid">
              <div v-for="vuln in filteredVulnerabilities" :key="vuln.id" class="vulnerability-card" :class="vuln.severity">
                <div class="vuln-header">
                  <div class="vuln-info">
                    <h4>{{ vuln.title }}</h4>
                    <span class="vuln-id">{{ vuln.cveId }}</span>
                  </div>
                  <div class="vuln-severity">
                    <span class="severity-badge" :class="vuln.severity">{{ vuln.severity.toUpperCase() }}</span>
                    <span class="cvss-score">CVSS: {{ vuln.cvssScore }}</span>
                  </div>
                </div>
                <p class="vuln-description">{{ vuln.description }}</p>
                <div class="vuln-details">
                  <div class="detail-item">
                    <label>Affected Component:</label>
                    <span>{{ vuln.component }}</span>
                  </div>
                  <div class="detail-item">
                    <label>Discovered:</label>
                    <span>{{ formatDate(vuln.discoveredDate) }}</span>
                  </div>
                  <div class="detail-item">
                    <label>Status:</label>
                    <span class="status-badge" :class="vuln.status">{{ formatStatus(vuln.status) }}</span>
                  </div>
                </div>
                <div class="vuln-actions">
                  <button class="btn btn-secondary btn-sm" @click="viewVulnerability(vuln)">
                    <i class="fas fa-eye"></i>
                    Details
                  </button>
                  <button class="btn btn-primary btn-sm" @click="remediateVulnerability(vuln)" v-if="vuln.status === 'open'">
                    <i class="fas fa-wrench"></i>
                    Remediate
                  </button>
                  <button class="btn btn-secondary btn-sm" @click="markResolved(vuln)" v-if="vuln.status === 'in_progress'">
                    <i class="fas fa-check"></i>
                    Mark Resolved
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Compliance -->
      <div v-if="activeTab === 'compliance'" class="tab-content">
        <div class="content-header">
          <h2>Compliance Management</h2>
          <button class="btn btn-primary" @click="generateComplianceReport">
            <i class="fas fa-file-alt"></i>
            Generate Report
          </button>
        </div>
        
        <div class="compliance-dashboard">
          <!-- Compliance Frameworks -->
          <div class="frameworks-section">
            <h3>Compliance Frameworks</h3>
            <div class="frameworks-grid">
              <div v-for="framework in complianceFrameworks" :key="framework.id" class="framework-card">
                <div class="framework-header">
                  <h4>{{ framework.name }}</h4>
                  <span class="compliance-score" :class="getComplianceScoreClass(framework.score)">
                    {{ framework.score }}%
                  </span>
                </div>
                <div class="framework-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: framework.score + '%' }"></div>
                  </div>
                </div>
                <div class="framework-details">
                  <div class="detail-row">
                    <span>Controls Implemented:</span>
                    <span>{{ framework.implementedControls }}/{{ framework.totalControls }}</span>
                  </div>
                  <div class="detail-row">
                    <span>Last Assessment:</span>
                    <span>{{ formatDate(framework.lastAssessment) }}</span>
                  </div>
                </div>
                <div class="framework-actions">
                  <button class="btn btn-secondary btn-sm" @click="viewFrameworkDetails(framework)">
                    <i class="fas fa-eye"></i>
                    View Details
                  </button>
                  <button class="btn btn-primary btn-sm" @click="runAssessment(framework)">
                    <i class="fas fa-play"></i>
                    Run Assessment
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Compliance Issues -->
          <div class="issues-section">
            <h3>Compliance Issues</h3>
            <div class="issues-list">
              <div v-for="issue in complianceIssues" :key="issue.id" class="issue-item" :class="issue.severity">
                <div class="issue-icon">
                  <i :class="getIssueIcon(issue.type)"></i>
                </div>
                <div class="issue-content">
                  <h4>{{ issue.title }}</h4>
                  <p>{{ issue.description }}</p>
                  <div class="issue-meta">
                    <span class="issue-framework">{{ issue.framework }}</span>
                    <span class="issue-control">Control: {{ issue.control }}</span>
                    <span class="issue-deadline">Due: {{ formatDate(issue.deadline) }}</span>
                  </div>
                </div>
                <div class="issue-actions">
                  <button class="btn btn-primary btn-sm" @click="resolveIssue(issue)">
                    <i class="fas fa-check"></i>
                    Resolve
                  </button>
                  <button class="btn btn-secondary btn-sm" @click="assignIssue(issue)">
                    <i class="fas fa-user"></i>
                    Assign
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Security Policies -->
      <div v-if="activeTab === 'policies'" class="tab-content">
        <div class="content-header">
          <h2>Security Policies</h2>
          <button class="btn btn-primary" @click="createPolicy">
            <i class="fas fa-plus"></i>
            New Policy
          </button>
        </div>
        
        <div class="policies-grid">
          <div v-for="policy in securityPolicies" :key="policy.id" class="policy-card">
            <div class="policy-header">
              <h3>{{ policy.name }}</h3>
              <span class="policy-status" :class="policy.status">{{ formatStatus(policy.status) }}</span>
            </div>
            <p class="policy-description">{{ policy.description }}</p>
            <div class="policy-details">
              <div class="detail-item">
                <label>Category:</label>
                <span>{{ policy.category }}</span>
              </div>
              <div class="detail-item">
                <label>Last Updated:</label>
                <span>{{ formatDate(policy.lastUpdated) }}</span>
              </div>
              <div class="detail-item">
                <label>Compliance:</label>
                <span>{{ policy.compliance.join(', ') }}</span>
              </div>
              <div class="detail-item">
                <label>Enforcement:</label>
                <span class="enforcement-level" :class="policy.enforcement">{{ formatEnforcement(policy.enforcement) }}</span>
              </div>
            </div>
            <div class="policy-actions">
              <button class="btn btn-secondary btn-sm" @click="editPolicy(policy)">
                <i class="fas fa-edit"></i>
                Edit
              </button>
              <button class="btn btn-secondary btn-sm" @click="viewPolicyDetails(policy)">
                <i class="fas fa-eye"></i>
                View
              </button>
              <button class="btn btn-secondary btn-sm" @click="togglePolicyStatus(policy)">
                <i :class="policy.status === 'active' ? 'fas fa-pause' : 'fas fa-play'"></i>
                {{ policy.status === 'active' ? 'Disable' : 'Enable' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useNotificationStore } from '@/stores/notifications'

const notificationStore = useNotificationStore()

// Reactive data
const activeTab = ref('events')
const selectedEventType = ref('all')
const selectedSeverity = ref('all')
const selectedDate = ref('')
const selectedVulnSeverity = ref('all')
const selectedVulnStatus = ref('all')
const scanProgress = ref(0)

// Security tabs
const securityTabs = [
  { id: 'events', label: 'Security Events', icon: 'fas fa-exclamation-triangle' },
  { id: 'access', label: 'Access Control', icon: 'fas fa-key' },
  { id: 'vulnerabilities', label: 'Vulnerabilities', icon: 'fas fa-bug' },
  { id: 'compliance', label: 'Compliance', icon: 'fas fa-clipboard-check' },
  { id: 'policies', label: 'Security Policies', icon: 'fas fa-shield-alt' }
]

// Security metrics
const securityMetrics = reactive({
  overall: {
    score: 87,
    status: 'warning',
    description: 'Good security posture with room for improvement'
  },
  threats: {
    count: 3,
    status: 'warning',
    description: 'Active threats detected'
  },
  vulnerabilities: {
    count: 12,
    status: 'critical',
    description: '2 critical, 4 high, 6 medium'
  },
  compliance: {
    score: 94,
    status: 'healthy',
    description: 'Meeting compliance requirements'
  }
})

// Mock data
const securityEvents = ref([
  {
    id: 1,
    title: 'Multiple Failed Login Attempts',
    description: 'User attempted to login 5 times with incorrect credentials',
    type: 'authentication',
    severity: 'medium',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    source: 'Authentication Service',
    ipAddress: '192.168.1.100'
  },
  {
    id: 2,
    title: 'Suspicious File Upload',
    description: 'Potentially malicious file uploaded to the system',
    type: 'malware',
    severity: 'high',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    source: 'File Scanner',
    ipAddress: '10.0.0.45'
  },
  {
    id: 3,
    title: 'Unauthorized API Access Attempt',
    description: 'API endpoint accessed without proper authorization',
    type: 'authorization',
    severity: 'critical',
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
    source: 'API Gateway',
    ipAddress: '203.0.113.15'
  },
  {
    id: 4,
    title: 'SQL Injection Attempt',
    description: 'Malicious SQL query detected in user input',
    type: 'intrusion',
    severity: 'high',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    source: 'Web Application Firewall',
    ipAddress: '198.51.100.25'
  }
])

const activeSessions = ref([
  {
    id: 1,
    user: {
      name: 'John Smith',
      role: 'Admin',
      avatar: '/images/avatars/john.jpg'
    },
    location: 'New York, US',
    ipAddress: '192.168.1.10',
    device: 'Desktop',
    browser: 'Chrome 120',
    duration: 3600000 // 1 hour in milliseconds
  },
  {
    id: 2,
    user: {
      name: 'Sarah Johnson',
      role: 'Manager',
      avatar: '/images/avatars/sarah.jpg'
    },
    location: 'London, UK',
    ipAddress: '10.0.0.25',
    device: 'Mobile',
    browser: 'Safari 17',
    duration: 1800000 // 30 minutes
  }
])

const accessRules = ref([
  {
    id: 1,
    name: 'Admin Access Restriction',
    description: 'Restrict admin access to specific IP ranges during business hours',
    type: 'IP Restriction',
    scope: 'Admin Users',
    priority: 'High',
    status: 'active'
  },
  {
    id: 2,
    name: 'API Rate Limiting',
    description: 'Limit API requests to 1000 per hour per user',
    type: 'Rate Limiting',
    scope: 'All Users',
    priority: 'Medium',
    status: 'active'
  }
])

const vulnerabilities = ref([
  {
    id: 1,
    title: 'Cross-Site Scripting (XSS)',
    cveId: 'CVE-2024-0001',
    description: 'Stored XSS vulnerability in user profile comments',
    severity: 'high',
    cvssScore: 7.5,
    component: 'Web Application',
    discoveredDate: new Date('2024-01-10'),
    status: 'open'
  },
  {
    id: 2,
    title: 'SQL Injection',
    cveId: 'CVE-2024-0002',
    description: 'SQL injection vulnerability in search functionality',
    severity: 'critical',
    cvssScore: 9.1,
    component: 'Database Layer',
    discoveredDate: new Date('2024-01-08'),
    status: 'in_progress'
  }
])

const lastScan = ref({
  date: '2024-01-15 14:30',
  result: '12 vulnerabilities found'
})

const nextScan = ref({
  date: '2024-01-22 02:00',
  type: 'Full System Scan'
})

const complianceFrameworks = ref([
  {
    id: 1,
    name: 'SOC 2 Type II',
    score: 94,
    implementedControls: 47,
    totalControls: 50,
    lastAssessment: new Date('2024-01-01')
  },
  {
    id: 2,
    name: 'GDPR',
    score: 89,
    implementedControls: 32,
    totalControls: 36,
    lastAssessment: new Date('2023-12-15')
  }
])

const complianceIssues = ref([
  {
    id: 1,
    title: 'Data Retention Policy Update Required',
    description: 'Update data retention policy to comply with new regulations',
    severity: 'medium',
    type: 'policy',
    framework: 'GDPR',
    control: 'Data Retention',
    deadline: new Date('2024-02-01')
  }
])

const securityPolicies = ref([
  {
    id: 1,
    name: 'Password Policy',
    description: 'Defines password complexity and rotation requirements',
    category: 'Authentication',
    status: 'active',
    enforcement: 'strict',
    compliance: ['SOC 2', 'ISO 27001'],
    lastUpdated: new Date('2024-01-01')
  },
  {
    id: 2,
    name: 'Data Classification Policy',
    description: 'Guidelines for classifying and handling sensitive data',
    category: 'Data Protection',
    status: 'active',
    enforcement: 'moderate',
    compliance: ['GDPR', 'SOC 2'],
    lastUpdated: new Date('2023-12-15')
  }
])

// Computed properties
const filteredEvents = computed(() => {
  let filtered = securityEvents.value
  
  if (selectedEventType.value !== 'all') {
    filtered = filtered.filter(event => event.type === selectedEventType.value)
  }
  
  if (selectedSeverity.value !== 'all') {
    filtered = filtered.filter(event => event.severity === selectedSeverity.value)
  }
  
  if (selectedDate.value) {
    const selectedDateObj = new Date(selectedDate.value)
    filtered = filtered.filter(event => {
      const eventDate = new Date(event.timestamp)
      return eventDate.toDateString() === selectedDateObj.toDateString()
    })
  }
  
  return filtered
})

const filteredVulnerabilities = computed(() => {
  let filtered = vulnerabilities.value
  
  if (selectedVulnSeverity.value !== 'all') {
    filtered = filtered.filter(vuln => vuln.severity === selectedVulnSeverity.value)
  }
  
  if (selectedVulnStatus.value !== 'all') {
    filtered = filtered.filter(vuln => vuln.status === selectedVulnStatus.value)
  }
  
  return filtered
})

// Methods
const getTabBadgeCount = (tabId) => {
  switch (tabId) {
    case 'events':
      return securityEvents.value.filter(e => e.severity === 'critical' || e.severity === 'high').length
    case 'vulnerabilities':
      return vulnerabilities.value.filter(v => v.status === 'open').length
    case 'compliance':
      return complianceIssues.value.length
    default:
      return 0
  }
}

const getEventIcon = (type) => {
  const icons = {
    authentication: 'fas fa-user-shield',
    authorization: 'fas fa-key',
    intrusion: 'fas fa-user-ninja',
    malware: 'fas fa-virus',
    data_breach: 'fas fa-database'
  }
  return icons[type] || 'fas fa-exclamation-triangle'
}

const getIssueIcon = (type) => {
  const icons = {
    policy: 'fas fa-file-alt',
    technical: 'fas fa-cog',
    process: 'fas fa-tasks'
  }
  return icons[type] || 'fas fa-exclamation-circle'
}

const getComplianceScoreClass = (score) => {
  if (score >= 90) return 'excellent'
  if (score >= 80) return 'good'
  if (score >= 70) return 'fair'
  return 'poor'
}

const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  })
}

const formatDuration = (milliseconds) => {
  const hours = Math.floor(milliseconds / (1000 * 60 * 60))
  const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60))
  return `${hours}h ${minutes}m`
}

const formatStatus = (status) => {
  return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const formatEnforcement = (level) => {
  const levels = {
    strict: 'Strict',
    moderate: 'Moderate',
    advisory: 'Advisory'
  }
  return levels[level] || level
}

// Action methods
const exportSecurityReport = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Exporting Report',
    message: 'Security report is being generated...'
  })
}

const runSecurityScan = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Security Scan Started',
    message: 'Comprehensive security scan is now running...'
  })
}

const openIncidentResponse = () => {
  notificationStore.addNotification({
    type: 'warning',
    title: 'Incident Response',
    message: 'Incident response protocol activated.'
  })
}

const investigateEvent = (event) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Investigation Started',
    message: `Investigating security event: ${event.title}`
  })
}

const blockSource = (event) => {
  if (confirm(`Block IP address ${event.ipAddress}?`)) {
    notificationStore.addNotification({
      type: 'success',
      title: 'IP Blocked',
      message: `IP address ${event.ipAddress} has been blocked.`
    })
  }
}

const terminateSession = (session) => {
  if (confirm(`Terminate session for ${session.user.name}?`)) {
    const index = activeSessions.value.findIndex(s => s.id === session.id)
    if (index > -1) {
      activeSessions.value.splice(index, 1)
      notificationStore.addNotification({
        type: 'success',
        title: 'Session Terminated',
        message: `Session for ${session.user.name} has been terminated.`
      })
    }
  }
}

const createAccessRule = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Create Access Rule',
    message: 'Access rule creation dialog would open here.'
  })
}

const editRule = (rule) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Edit Rule',
    message: `Editing rule: ${rule.name}`
  })
}

const toggleRule = (rule) => {
  rule.status = rule.status === 'active' ? 'inactive' : 'active'
  notificationStore.addNotification({
    type: 'success',
    title: 'Rule Updated',
    message: `Rule ${rule.name} has been ${rule.status}.`
  })
}

const deleteRule = (rule) => {
  if (confirm(`Delete rule: ${rule.name}?`)) {
    const index = accessRules.value.findIndex(r => r.id === rule.id)
    if (index > -1) {
      accessRules.value.splice(index, 1)
      notificationStore.addNotification({
        type: 'success',
        title: 'Rule Deleted',
        message: `Rule ${rule.name} has been deleted.`
      })
    }
  }
}

const startVulnerabilityScan = () => {
  scanProgress.value = 0
  const interval = setInterval(() => {
    scanProgress.value += 10
    if (scanProgress.value >= 100) {
      clearInterval(interval)
      notificationStore.addNotification({
        type: 'success',
        title: 'Scan Complete',
        message: 'Vulnerability scan completed successfully.'
      })
    }
  }, 500)
  
  notificationStore.addNotification({
    type: 'info',
    title: 'Scan Started',
    message: 'Vulnerability scan is now running...'
  })
}

const scheduleScan = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Schedule Scan',
    message: 'Scan scheduling dialog would open here.'
  })
}

const viewVulnerability = (vuln) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Vulnerability Details',
    message: `Viewing details for: ${vuln.title}`
  })
}

const remediateVulnerability = (vuln) => {
  vuln.status = 'in_progress'
  notificationStore.addNotification({
    type: 'info',
    title: 'Remediation Started',
    message: `Remediation started for: ${vuln.title}`
  })
}

const markResolved = (vuln) => {
  vuln.status = 'resolved'
  notificationStore.addNotification({
    type: 'success',
    title: 'Vulnerability Resolved',
    message: `${vuln.title} has been marked as resolved.`
  })
}

const generateComplianceReport = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Generating Report',
    message: 'Compliance report is being generated...'
  })
}

const viewFrameworkDetails = (framework) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Framework Details',
    message: `Viewing details for: ${framework.name}`
  })
}

const runAssessment = (framework) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Assessment Started',
    message: `Running assessment for: ${framework.name}`
  })
}

const resolveIssue = (issue) => {
  const index = complianceIssues.value.findIndex(i => i.id === issue.id)
  if (index > -1) {
    complianceIssues.value.splice(index, 1)
    notificationStore.addNotification({
      type: 'success',
      title: 'Issue Resolved',
      message: `${issue.title} has been resolved.`
    })
  }
}

const assignIssue = (issue) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Assign Issue',
    message: `Assignment dialog for: ${issue.title}`
  })
}

const createPolicy = () => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Create Policy',
    message: 'Policy creation dialog would open here.'
  })
}

const editPolicy = (policy) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Edit Policy',
    message: `Editing policy: ${policy.name}`
  })
}

const viewPolicyDetails = (policy) => {
  notificationStore.addNotification({
    type: 'info',
    title: 'Policy Details',
    message: `Viewing details for: ${policy.name}`
  })
}

const togglePolicyStatus = (policy) => {
  policy.status = policy.status === 'active' ? 'inactive' : 'active'
  notificationStore.addNotification({
    type: 'success',
    title: 'Policy Updated',
    message: `Policy ${policy.name} has been ${policy.status}.`
  })
}
</script>

<style scoped>
.security-management {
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

/* Security Overview */
.security-overview {
  margin-bottom: 32px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.security-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.2s;
}

.security-card.healthy {
  border-left: 4px solid #10b981;
}

.security-card.warning {
  border-left: 4px solid #f59e0b;
}

.security-card.critical {
  border-left: 4px solid #ef4444;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.security-card.healthy .card-icon {
  background: #d1fae5;
  color: #065f46;
}

.security-card.warning .card-icon {
  background: #fef3c7;
  color: #92400e;
}

.security-card.critical .card-icon {
  background: #fee2e2;
  color: #991b1b;
}

.card-content h3 {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  margin: 0 0 4px 0;
}

.metric-value {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0 0 4px 0;
}

.metric-label {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

/* Security Tabs */
.security-tabs {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.tab-navigation {
  display: flex;
  border-bottom: 1px solid #e5e7eb;
  overflow-x: auto;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  position: relative;
}

.tab-btn:hover {
  color: #374151;
  background-color: #f9fafb;
}

.tab-btn.active {
  color: #3b82f6;
  border-bottom: 2px solid #3b82f6;
}

.tab-badge {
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

.tab-content {
  padding: 32px;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.content-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

/* Event Filters */
.event-filters {
  display: flex;
  gap: 12px;
}

.event-filters .form-control {
  min-width: 150px;
}

/* Events List */
.events-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.event-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  transition: all 0.2s;
}

.event-item.critical {
  border-left: 4px solid #ef4444;
}

.event-item.high {
  border-left: 4px solid #f59e0b;
}

.event-item.medium {
  border-left: 4px solid #3b82f6;
}

.event-item.low {
  border-left: 4px solid #10b981;
}

.event-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.event-item.critical .event-icon {
  background: #fee2e2;
  color: #991b1b;
}

.event-item.high .event-icon {
  background: #fef3c7;
  color: #92400e;
}

.event-item.medium .event-icon {
  background: #dbeafe;
  color: #1e40af;
}

.event-item.low .event-icon {
  background: #d1fae5;
  color: #065f46;
}

.event-content {
  flex: 1;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.event-header h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.event-severity {
  background: #374151;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
}

.event-description {
  color: #6b7280;
  margin: 0 0 8px 0;
}

.event-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #9ca3af;
}

.event-actions {
  display: flex;
  gap: 8px;
}

/* Access Control */
.access-sections {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.access-section h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 16px 0;
}

/* Sessions Table */
.sessions-table {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1.5fr 1fr 1fr;
  background: #374151;
  color: white;
  font-weight: 600;
  font-size: 14px;
}

.header-cell {
  padding: 16px;
  border-right: 1px solid #4b5563;
}

.header-cell:last-child {
  border-right: none;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1.5fr 1.5fr 1fr 1fr;
  border-bottom: 1px solid #e5e7eb;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  padding: 16px;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.table-cell:last-child {
  border-right: none;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  color: #111827;
}

.user-role {
  font-size: 12px;
  color: #6b7280;
}

.location {
  font-weight: 500;
  color: #111827;
}

.ip-address {
  font-size: 12px;
  color: #6b7280;
}

.device {
  font-weight: 500;
  color: #111827;
}

.browser {
  font-size: 12px;
  color: #6b7280;
}

.duration {
  font-weight: 600;
  color: #111827;
}

/* Rules List */
.rules-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rule-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.rule-content {
  flex: 1;
}

.rule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.rule-header h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.rule-status {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
}

.rule-status.active {
  background: #d1fae5;
  color: #065f46;
}

.rule-status.inactive {
  background: #f3f4f6;
  color: #374151;
}

.rule-description {
  color: #6b7280;
  margin: 0 0 12px 0;
}

.rule-details {
  display: flex;
  gap: 16px;
  font-size: 12px;
}

.rule-type,
.rule-scope,
.rule-priority {
  background: #e5e7eb;
  color: #374151;
  padding: 2px 6px;
  border-radius: 4px;
}

.rule-actions {
  display: flex;
  gap: 8px;
}

/* Vulnerability Assessment */
.vulnerability-dashboard {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.scan-controls {
  display: flex;
  gap: 12px;
}

.scan-status {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.status-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
}

.status-card h3 {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  margin: 0 0 8px 0;
}

.scan-date {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.scan-result,
.scan-type {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #3b82f6);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: #6b7280;
  margin: 0;
}

/* Vulnerabilities */
.vulnerability-filters {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.vulnerabilities-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.vulnerability-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
}

.vulnerability-card.critical {
  border-left: 4px solid #ef4444;
}

.vulnerability-card.high {
  border-left: 4px solid #f59e0b;
}

.vulnerability-card.medium {
  border-left: 4px solid #3b82f6;
}

.vulnerability-card.low {
  border-left: 4px solid #10b981;
}

.vuln-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.vuln-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 4px 0;
}

.vuln-id {
  font-size: 12px;
  color: #6b7280;
  font-family: monospace;
}

.vuln-severity {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.severity-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.severity-badge.critical {
  background: #fee2e2;
  color: #991b1b;
}

.severity-badge.high {
  background: #fef3c7;
  color: #92400e;
}

.severity-badge.medium {
  background: #dbeafe;
  color: #1e40af;
}

.severity-badge.low {
  background: #d1fae5;
  color: #065f46;
}

.cvss-score {
  font-size: 11px;
  color: #6b7280;
}

.vuln-description {
  color: #6b7280;
  margin: 0 0 16px 0;
  line-height: 1.5;
}

.vuln-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
}

.detail-item label {
  color: #6b7280;
  font-weight: 500;
}

.detail-item span {
  color: #111827;
}

.status-badge {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.open {
  background: #fee2e2;
  color: #991b1b;
}

.status-badge.in_progress {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.resolved {
  background: #d1fae5;
  color: #065f46;
}

.vuln-actions {
  display: flex;
  gap: 8px;
}

/* Compliance */
.compliance-dashboard {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.frameworks-section h3,
.issues-section h3 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 16px 0;
}

.frameworks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.framework-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
}

.framework-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.framework-header h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.compliance-score {
  font-size: 18px;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 8px;
}

.compliance-score.excellent {
  background: #d1fae5;
  color: #065f46;
}

.compliance-score.good {
  background: #dbeafe;
  color: #1e40af;
}

.compliance-score.fair {
  background: #fef3c7;
  color: #92400e;
}

.compliance-score.poor {
  background: #fee2e2;
  color: #991b1b;
}

.framework-progress {
  margin-bottom: 16px;
}

.framework-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
}

.detail-row span:first-child {
  color: #6b7280;
}

.detail-row span:last-child {
  color: #111827;
  font-weight: 500;
}

.framework-actions {
  display: flex;
  gap: 8px;
}

/* Issues */
.issues-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.issue-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}

.issue-item.critical {
  border-left: 4px solid #ef4444;
}

.issue-item.high {
  border-left: 4px solid #f59e0b;
}

.issue-item.medium {
  border-left: 4px solid #3b82f6;
}

.issue-item.low {
  border-left: 4px solid #10b981;
}

.issue-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.issue-item.critical .issue-icon {
  background: #fee2e2;
  color: #991b1b;
}

.issue-item.high .issue-icon {
  background: #fef3c7;
  color: #92400e;
}

.issue-item.medium .issue-icon {
  background: #dbeafe;
  color: #1e40af;
}

.issue-item.low .issue-icon {
  background: #d1fae5;
  color: #065f46;
}

.issue-content {
  flex: 1;
}

.issue-content h4 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 8px 0;
}

.issue-content p {
  color: #6b7280;
  margin: 0 0 8px 0;
}

.issue-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #9ca3af;
}

.issue-framework,
.issue-control,
.issue-deadline {
  background: #e5e7eb;
  color: #374151;
  padding: 2px 6px;
  border-radius: 4px;
}

.issue-actions {
  display: flex;
  gap: 8px;
}

/* Security Policies */
.policies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
}

.policy-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
}

.policy-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.policy-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.policy-status {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
}

.policy-status.active {
  background: #d1fae5;
  color: #065f46;
}

.policy-status.inactive {
  background: #f3f4f6;
  color: #374151;
}

.policy-description {
  color: #6b7280;
  margin: 0 0 16px 0;
  line-height: 1.5;
}

.policy-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.enforcement-level {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
}

.enforcement-level.strict {
  background: #fee2e2;
  color: #991b1b;
}

.enforcement-level.moderate {
  background: #fef3c7;
  color: #92400e;
}

.enforcement-level.advisory {
  background: #dbeafe;
  color: #1e40af;
}

.policy-actions {
  display: flex;
  gap: 8px;
}

/* Common Styles */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-secondary {
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background-color: #e5e7eb;
}

.btn-danger {
  background-color: #ef4444;
  color: white;
}

.btn-danger:hover {
  background-color: #dc2626;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12px;
}

.form-control {
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background-color: white;
}

.form-control:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Responsive Design */
@media (max-width: 768px) {
  .security-management {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .overview-cards {
    grid-template-columns: 1fr;
  }
  
  .tab-navigation {
    flex-wrap: wrap;
  }
  
  .tab-content {
    padding: 20px;
  }
  
  .content-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .event-filters,
  .vulnerability-filters,
  .scan-controls {
    flex-direction: column;
  }
  
  .event-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .event-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  
  .table-cell {
    border-right: none;
    border-bottom: 1px solid #e5e7eb;
    padding: 8px 16px;
  }
  
  .vulnerabilities-grid,
  .frameworks-grid,
  .policies-grid {
    grid-template-columns: 1fr;
  }
  
  .scan-status {
    grid-template-columns: 1fr;
  }
}
</style>


