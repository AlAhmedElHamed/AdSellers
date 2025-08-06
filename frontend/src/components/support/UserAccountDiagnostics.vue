<template>
  <div class="user-account-diagnostics">
    <div class="diagnostics-header">
      <h3><i class="fas fa-user-cog"></i> User Account Diagnostics</h3>
      <div class="header-actions">
        <button class="btn-primary" @click="runDiagnostics" :disabled="isRunning">
          <i class="fas fa-play"></i> Run Diagnostics
        </button>
        <button class="btn-outline" @click="exportResults" :disabled="!hasResults">
          <i class="fas fa-download"></i> Export Results
        </button>
      </div>
    </div>

    <!-- User Lookup Section -->
    <div class="user-lookup-section">
      <div class="search-container">
        <div class="search-input">
          <i class="fas fa-search"></i>
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Search by user ID, email, or name"
            @keyup.enter="searchUser"
          />
          <button class="clear-btn" @click="clearSearch" v-if="searchQuery">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <button class="btn-primary" @click="searchUser">
          <i class="fas fa-search"></i> Search
        </button>
      </div>

      <div class="recent-users">
        <h4>Recent Users</h4>
        <div class="user-chips">
          <div 
            v-for="(user, index) in recentUsers" 
            :key="index"
            class="user-chip"
            @click="selectRecentUser(user)"
          >
            <div class="user-avatar" :style="{ backgroundColor: getAvatarColor(user.email) }">
              {{ getInitials(user.name) }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ user.name }}</span>
              <span class="user-email">{{ user.email }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- User Account Details -->
    <div class="account-details" v-if="selectedUser">
      <div class="user-profile">
        <div class="user-avatar large" :style="{ backgroundColor: getAvatarColor(selectedUser.email) }">
          {{ getInitials(selectedUser.name) }}
        </div>
        <div class="user-info">
          <h3>{{ selectedUser.name }}</h3>
          <div class="user-meta">
            <div class="meta-item">
              <i class="fas fa-envelope"></i>
              <span>{{ selectedUser.email }}</span>
            </div>
            <div class="meta-item">
              <i class="fas fa-id-badge"></i>
              <span>ID: {{ selectedUser.id }}</span>
            </div>
            <div class="meta-item">
              <i class="fas fa-calendar-alt"></i>
              <span>Joined: {{ formatDate(selectedUser.joinDate) }}</span>
            </div>
            <div class="meta-item">
              <i class="fas fa-tag"></i>
              <span>Plan: {{ selectedUser.subscription.plan }}</span>
            </div>
          </div>
        </div>
        <div class="account-status" :class="selectedUser.status.toLowerCase()">
          {{ selectedUser.status }}
        </div>
      </div>

      <!-- Diagnostic Tools -->
      <div class="diagnostic-tools">
        <div class="tool-tabs">
          <button 
            v-for="tab in diagnosticTabs" 
            :key="tab.id"
            class="tab-button" 
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            <i :class="tab.icon"></i>
            {{ tab.name }}
          </button>
        </div>

        <div class="tab-content">
          <!-- Authentication Tab -->
          <div v-if="activeTab === 'auth'" class="auth-tab">
            <div class="section-header">
              <h4>Authentication Status</h4>
              <div class="status-indicator" :class="authStatus.status">
                {{ authStatus.status }}
              </div>
            </div>

            <div class="auth-details">
              <div class="detail-item">
                <div class="detail-label">Last Login</div>
                <div class="detail-value">{{ formatDateTime(authStatus.lastLogin) }}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Login Method</div>
                <div class="detail-value">{{ authStatus.loginMethod }}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">2FA Enabled</div>
                <div class="detail-value">
                  <span :class="authStatus.twoFactorEnabled ? 'status-enabled' : 'status-disabled'">
                    {{ authStatus.twoFactorEnabled ? 'Yes' : 'No' }}
                  </span>
                </div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Password Last Changed</div>
                <div class="detail-value">{{ formatDate(authStatus.passwordLastChanged) }}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Active Sessions</div>
                <div class="detail-value">{{ authStatus.activeSessions }}</div>
              </div>
            </div>

            <div class="auth-actions">
              <button class="btn-outline" @click="resetPassword">
                <i class="fas fa-key"></i> Reset Password
              </button>
              <button class="btn-outline" @click="toggleTwoFactor">
                <i class="fas fa-shield-alt"></i> 
                {{ authStatus.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA' }}
              </button>
              <button class="btn-outline danger" @click="invalidateSessions">
                <i class="fas fa-sign-out-alt"></i> Invalidate All Sessions
              </button>
            </div>

            <div class="login-history">
              <h4>Recent Login History</h4>
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>IP Address</th>
                    <th>Device / Browser</th>
                    <th>Location</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(login, index) in authStatus.loginHistory" :key="index">
                    <td>{{ formatDateTime(login.timestamp) }}</td>
                    <td>{{ login.ipAddress }}</td>
                    <td>{{ login.device }}</td>
                    <td>{{ login.location }}</td>
                    <td>
                      <span class="login-status" :class="login.status.toLowerCase()">
                        {{ login.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Permissions Tab -->
          <div v-if="activeTab === 'permissions'" class="permissions-tab">
            <div class="section-header">
              <h4>User Permissions</h4>
              <button class="btn-outline" @click="editPermissions">
                <i class="fas fa-edit"></i> Edit Permissions
              </button>
            </div>

            <div class="role-info">
              <div class="role-badge">
                <i class="fas fa-user-tag"></i>
                {{ permissionsData.role }}
              </div>
              <p class="role-description">{{ getRoleDescription(permissionsData.role) }}</p>
            </div>

            <div class="permissions-list">
              <div v-for="(group, groupName) in permissionsData.permissions" :key="groupName" class="permission-group">
                <h5>{{ groupName }}</h5>
                <div class="permission-items">
                  <div v-for="(permission, index) in group" :key="index" class="permission-item">
                    <div class="permission-status" :class="permission.granted ? 'granted' : 'denied'">
                      <i :class="permission.granted ? 'fas fa-check' : 'fas fa-times'"></i>
                    </div>
                    <div class="permission-info">
                      <div class="permission-name">{{ permission.name }}</div>
                      <div class="permission-description">{{ permission.description }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="custom-permissions" v-if="permissionsData.customPermissions.length > 0">
              <h4>Custom Permissions</h4>
              <div class="custom-permissions-list">
                <div v-for="(permission, index) in permissionsData.customPermissions" :key="index" class="custom-permission-item">
                  <div class="permission-name">{{ permission.name }}</div>
                  <div class="permission-value">{{ permission.value }}</div>
                  <button class="btn-icon" @click="removeCustomPermission(index)">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Subscription Tab -->
          <div v-if="activeTab === 'subscription'" class="subscription-tab">
            <div class="section-header">
              <h4>Subscription Details</h4>
              <div class="status-indicator" :class="subscriptionData.status.toLowerCase()">
                {{ subscriptionData.status }}
              </div>
            </div>

            <div class="subscription-details">
              <div class="detail-item">
                <div class="detail-label">Plan</div>
                <div class="detail-value">{{ subscriptionData.plan }}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Billing Cycle</div>
                <div class="detail-value">{{ subscriptionData.billingCycle }}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Next Billing Date</div>
                <div class="detail-value">{{ formatDate(subscriptionData.nextBillingDate) }}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Payment Method</div>
                <div class="detail-value">{{ subscriptionData.paymentMethod }}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Auto-Renew</div>
                <div class="detail-value">
                  <span :class="subscriptionData.autoRenew ? 'status-enabled' : 'status-disabled'">
                    {{ subscriptionData.autoRenew ? 'Enabled' : 'Disabled' }}
                  </span>
                </div>
              </div>
            </div>

            <div class="subscription-actions">
              <button class="btn-outline" @click="changePlan">
                <i class="fas fa-exchange-alt"></i> Change Plan
              </button>
              <button class="btn-outline" @click="updatePaymentMethod">
                <i class="fas fa-credit-card"></i> Update Payment Method
              </button>
              <button class="btn-outline" @click="toggleAutoRenew">
                <i class="fas fa-sync"></i> 
                {{ subscriptionData.autoRenew ? 'Disable Auto-Renew' : 'Enable Auto-Renew' }}
              </button>
            </div>

            <div class="billing-history">
              <h4>Billing History</h4>
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(transaction, index) in subscriptionData.billingHistory" :key="index">
                    <td>{{ formatDate(transaction.date) }}</td>
                    <td>{{ transaction.description }}</td>
                    <td>{{ formatCurrency(transaction.amount) }}</td>
                    <td>
                      <span class="transaction-status" :class="transaction.status.toLowerCase()">
                        {{ transaction.status }}
                      </span>
                    </td>
                    <td>
                      <button class="btn-icon" @click="viewInvoice(transaction)" title="View Invoice">
                        <i class="fas fa-file-invoice"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Usage Tab -->
          <div v-if="activeTab === 'usage'" class="usage-tab">
            <div class="section-header">
              <h4>Resource Usage</h4>
              <div class="date-range-selector">
                <button 
                  v-for="period in usagePeriods" 
                  :key="period.value"
                  class="period-btn" 
                  :class="{ active: selectedPeriod === period.value }"
                  @click="selectedPeriod = period.value"
                >
                  {{ period.label }}
                </button>
              </div>
            </div>

            <div class="usage-metrics">
              <div v-for="(metric, index) in usageData.metrics" :key="index" class="usage-metric-card">
                <div class="metric-header">
                  <div class="metric-name">{{ metric.name }}</div>
                  <div class="metric-limit">{{ metric.used }} / {{ metric.limit }}</div>
                </div>
                <div class="usage-bar-container">
                  <div class="usage-bar" :style="{ width: getUsagePercentage(metric) + '%', backgroundColor: getUsageColor(metric) }"></div>
                </div>
                <div class="metric-info">
                  <div class="usage-percentage">{{ getUsagePercentage(metric) }}% used</div>
                  <div class="reset-info">Resets on {{ formatDate(metric.resetDate) }}</div>
                </div>
              </div>
            </div>

            <div class="usage-charts">
              <div class="chart-container">
                <h4>Usage Trends</h4>
                <div class="chart-placeholder">
                  <!-- In a real app, this would be a chart component -->
                  <div class="chart-mock">
                    <div class="chart-bars">
                      <div v-for="(value, index) in [65, 48, 72, 53, 80, 65, 90]" :key="index" 
                           class="chart-bar" :style="{ height: value + '%' }"></div>
                    </div>
                    <div class="chart-labels">
                      <div v-for="(day, index) in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="index" 
                           class="chart-label">{{ day }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="usage-details">
              <h4>Detailed Usage</h4>
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Resource</th>
                    <th>Last Used</th>
                    <th>Total Usage</th>
                    <th>Limit</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(resource, index) in usageData.detailedUsage" :key="index">
                    <td>{{ resource.name }}</td>
                    <td>{{ formatDateTime(resource.lastUsed) }}</td>
                    <td>{{ resource.totalUsage }}</td>
                    <td>{{ resource.limit }}</td>
                    <td>
                      <span class="usage-status" :class="getUsageStatusClass(resource)">
                        {{ getUsageStatus(resource) }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Issues Tab -->
          <div v-if="activeTab === 'issues'" class="issues-tab">
            <div class="section-header">
              <h4>Account Issues</h4>
              <button class="btn-primary" @click="runIssuesScan" :disabled="isScanning">
                <i class="fas fa-sync"></i> Scan for Issues
              </button>
            </div>

            <div class="scan-status" v-if="isScanning">
              <div class="spinner"></div>
              <span>Scanning for issues...</span>
            </div>

            <div class="issues-summary" v-if="!isScanning">
              <div class="issue-count-card" :class="getIssueSeverityClass(issuesData.critical)">
                <div class="issue-count">{{ issuesData.critical }}</div>
                <div class="issue-label">Critical</div>
              </div>
              <div class="issue-count-card" :class="getIssueSeverityClass(issuesData.high)">
                <div class="issue-count">{{ issuesData.high }}</div>
                <div class="issue-label">High</div>
              </div>
              <div class="issue-count-card" :class="getIssueSeverityClass(issuesData.medium)">
                <div class="issue-count">{{ issuesData.medium }}</div>
                <div class="issue-label">Medium</div>
              </div>
              <div class="issue-count-card" :class="getIssueSeverityClass(issuesData.low)">
                <div class="issue-count">{{ issuesData.low }}</div>
                <div class="issue-label">Low</div>
              </div>
            </div>

            <div class="issues-list" v-if="!isScanning && issuesData.issues.length > 0">
              <div v-for="(issue, index) in issuesData.issues" :key="index" class="issue-item" :class="issue.severity.toLowerCase()">
                <div class="issue-severity">
                  <i :class="getIssueSeverityIcon(issue.severity)"></i>
                </div>
                <div class="issue-content">
                  <div class="issue-header">
                    <div class="issue-title">{{ issue.title }}</div>
                    <div class="issue-date">{{ formatDate(issue.detectedDate) }}</div>
                  </div>
                  <div class="issue-description">{{ issue.description }}</div>
                  <div class="issue-impact">{{ issue.impact }}</div>
                  <div class="issue-actions">
                    <button class="btn-outline" @click="fixIssue(issue)">
                      <i class="fas fa-wrench"></i> Fix Issue
                    </button>
                    <button class="btn-text" @click="ignoreIssue(issue)">
                      <i class="fas fa-eye-slash"></i> Ignore
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="no-issues" v-if="!isScanning && issuesData.issues.length === 0">
              <i class="fas fa-check-circle"></i>
              <p>No issues detected</p>
              <p class="hint">Last scan: {{ formatDateTime(issuesData.lastScan) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- No User Selected State -->
    <div class="no-user-selected" v-if="!selectedUser && !isLoading">
      <i class="fas fa-user-circle"></i>
      <p>Search for a user to view account diagnostics</p>
      <p class="hint">Enter user ID, email, or name in the search box above</p>
    </div>

    <!-- Loading State -->
    <div class="loading-state" v-if="isLoading">
      <div class="spinner"></div>
      <p>Loading user data...</p>
    </div>

    <!-- Reset Password Modal -->
    <div class="modal" v-if="showResetPasswordModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Reset Password</h3>
          <button class="btn-close" @click="showResetPasswordModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <p>Are you sure you want to reset the password for <strong>{{ selectedUser?.name }}</strong>?</p>
          <p>This will:</p>
          <ul>
            <li>Generate a temporary password</li>
            <li>Invalidate the current password</li>
            <li>Send a password reset email to {{ selectedUser?.email }}</li>
          </ul>
          <div class="form-group">
            <label for="resetReason">Reason for reset:</label>
            <select id="resetReason" v-model="resetReason">
              <option value="user_request">User Request</option>
              <option value="security_concern">Security Concern</option>
              <option value="account_recovery">Account Recovery</option>
              <option value="suspicious_activity">Suspicious Activity</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="form-group" v-if="resetReason === 'other'">
            <label for="resetReasonOther">Specify reason:</label>
            <input type="text" id="resetReasonOther" v-model="resetReasonOther" placeholder="Enter reason">
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showResetPasswordModal = false">Cancel</button>
          <button class="btn-primary" @click="confirmResetPassword">Reset Password</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue';

export default {
  name: 'UserAccountDiagnostics',
  setup() {
    // State
    const searchQuery = ref('');
    const selectedUser = ref(null);
    const isLoading = ref(false);
    const isRunning = ref(false);
    const isScanning = ref(false);
    const hasResults = ref(false);
    const activeTab = ref('auth');
    const showResetPasswordModal = ref(false);
    const resetReason = ref('user_request');
    const resetReasonOther = ref('');
    const selectedPeriod = ref('7d');

    // Mock data
    const recentUsers = ref([
      {
        id: 'USR12345',
        name: 'John Smith',
        email: 'john.smith@example.com',
        joinDate: new Date(2021, 5, 15),
        status: 'Active',
        subscription: {
          plan: 'Business Pro'
        }
      },
      {
        id: 'USR12346',
        name: 'Sarah Johnson',
        email: 'sarah.j@example.com',
        joinDate: new Date(2022, 2, 8),
        status: 'Active',
        subscription: {
          plan: 'Enterprise'
        }
      },
      {
        id: 'USR12347',
        name: 'Michael Brown',
        email: 'michael.b@example.com',
        joinDate: new Date(2020, 11, 3),
        status: 'Suspended',
        subscription: {
          plan: 'Business Basic'
        }
      }
    ]);

    // Diagnostic tabs
    const diagnosticTabs = [
      { id: 'auth', name: 'Authentication', icon: 'fas fa-lock' },
      { id: 'permissions', name: 'Permissions', icon: 'fas fa-user-shield' },
      { id: 'subscription', name: 'Subscription', icon: 'fas fa-credit-card' },
      { id: 'usage', name: 'Usage', icon: 'fas fa-chart-line' },
      { id: 'issues', name: 'Issues', icon: 'fas fa-exclamation-triangle' }
    ];

    // Usage periods
    const usagePeriods = [
      { label: '7 Days', value: '7d' },
      { label: '30 Days', value: '30d' },
      { label: '90 Days', value: '90d' },
      { label: 'All Time', value: 'all' }
    ];

    // Mock authentication data
    const authStatus = reactive({
      status: 'Active',
      lastLogin: new Date(Date.now() - 86400000), // 1 day ago
      loginMethod: 'Email/Password',
      twoFactorEnabled: true,
      passwordLastChanged: new Date(Date.now() - 30 * 86400000), // 30 days ago
      activeSessions: 2,
      loginHistory: [
        {
          timestamp: new Date(Date.now() - 86400000), // 1 day ago
          ipAddress: '192.168.1.1',
          device: 'Chrome / Windows',
          location: 'New York, USA',
          status: 'Success'
        },
        {
          timestamp: new Date(Date.now() - 3 * 86400000), // 3 days ago
          ipAddress: '192.168.1.1',
          device: 'Safari / macOS',
          location: 'New York, USA',
          status: 'Success'
        },
        {
          timestamp: new Date(Date.now() - 5 * 86400000), // 5 days ago
          ipAddress: '45.67.89.123',
          device: 'Firefox / Linux',
          location: 'Chicago, USA',
          status: 'Failed'
        },
        {
          timestamp: new Date(Date.now() - 5 * 86400000 + 3600000), // 5 days ago + 1 hour
          ipAddress: '192.168.1.1',
          device: 'Chrome / Windows',
          location: 'New York, USA',
          status: 'Success'
        }
      ]
    });

    // Mock permissions data
    const permissionsData = reactive({
      role: 'Admin',
      permissions: {
        'Campaign Management': [
          { name: 'Create Campaigns', granted: true, description: 'Create new advertising campaigns' },
          { name: 'Edit Campaigns', granted: true, description: 'Modify existing campaign settings' },
          { name: 'Delete Campaigns', granted: true, description: 'Remove campaigns from the system' },
          { name: 'View Analytics', granted: true, description: 'Access campaign performance metrics' }
        ],
        'User Management': [
          { name: 'Invite Users', granted: true, description: 'Invite new users to the platform' },
          { name: 'Manage Roles', granted: true, description: 'Assign and modify user roles' },
          { name: 'Remove Users', granted: true, description: 'Remove users from the platform' }
        ],
        'Billing': [
          { name: 'View Invoices', granted: true, description: 'Access billing history and invoices' },
          { name: 'Update Payment', granted: true, description: 'Update payment methods' },
          { name: 'Change Plan', granted: false, description: 'Upgrade or downgrade subscription plan' }
        ]
      },
      customPermissions: [
        { name: 'API Rate Limit', value: '1000 requests/hour' },
        { name: 'Max Team Size', value: '25 members' }
      ]
    });

    // Mock subscription data
    const subscriptionData = reactive({
      plan: 'Business Pro',
      status: 'Active',
      billingCycle: 'Monthly',
      nextBillingDate: new Date(Date.now() + 15 * 86400000), // 15 days from now
      paymentMethod: 'Visa ending in 4242',
      autoRenew: true,
      billingHistory: [
        {
          date: new Date(Date.now() - 15 * 86400000), // 15 days ago
          description: 'Business Pro - Monthly Subscription',
          amount: 99.99,
          status: 'Paid'
        },
        {
          date: new Date(Date.now() - 45 * 86400000), // 45 days ago
          description: 'Business Pro - Monthly Subscription',
          amount: 99.99,
          status: 'Paid'
        },
        {
          date: new Date(Date.now() - 75 * 86400000), // 75 days ago
          description: 'Business Basic - Monthly Subscription',
          amount: 49.99,
          status: 'Paid'
        },
        {
          date: new Date(Date.now() - 75 * 86400000), // 75 days ago
          description: 'Plan Upgrade: Basic to Pro',
          amount: 50.00,
          status: 'Paid'
        }
      ]
    });

    // Mock usage data
    const usageData = reactive({
      metrics: [
        {
          name: 'API Calls',
          used: 7500,
          limit: 10000,
          resetDate: new Date(Date.now() + 10 * 86400000) // 10 days from now
        },
        {
          name: 'Storage',
          used: 4.2,
          limit: 10,
          resetDate: null // No reset (continuous)
        },
        {
          name: 'Campaigns',
          used: 8,
          limit: 25,
          resetDate: null // No reset (continuous)
        },
        {
          name: 'Reports',
          used: 15,
          limit: 50,
          resetDate: new Date(Date.now() + 15 * 86400000) // 15 days from now
        }
      ],
      detailedUsage: [
        {
          name: 'API GET Requests',
          lastUsed: new Date(Date.now() - 3600000), // 1 hour ago
          totalUsage: '5,230 calls',
          limit: '7,000 calls',
          percentage: 75
        },
        {
          name: 'API POST Requests',
          lastUsed: new Date(Date.now() - 7200000), // 2 hours ago
          totalUsage: '2,270 calls',
          limit: '3,000 calls',
          percentage: 76
        },
        {
          name: 'Image Storage',
          lastUsed: new Date(Date.now() - 86400000), // 1 day ago
          totalUsage: '2.8 GB',
          limit: '5 GB',
          percentage: 56
        },
        {
          name: 'Video Storage',
          lastUsed: new Date(Date.now() - 3 * 86400000), // 3 days ago
          totalUsage: '1.4 GB',
          limit: '5 GB',
          percentage: 28
        },
        {
          name: 'Active Campaigns',
          lastUsed: new Date(Date.now() - 2 * 86400000), // 2 days ago
          totalUsage: '8 campaigns',
          limit: '25 campaigns',
          percentage: 32
        }
      ]
    });

    // Mock issues data
    const issuesData = reactive({
      critical: 0,
      high: 1,
      medium: 2,
      low: 1,
      lastScan: new Date(Date.now() - 12 * 3600000), // 12 hours ago
      issues: [
        {
          id: 'ISS001',
          title: 'Unusual Login Activity Detected',
          severity: 'High',
          description: 'Multiple login attempts from different geographic locations within a short time period.',
          impact: 'Potential security breach or account compromise.',
          detectedDate: new Date(Date.now() - 2 * 86400000) // 2 days ago
        },
        {
          id: 'ISS002',
          title: 'API Usage Approaching Limit',
          severity: 'Medium',
          description: 'Current API usage is at 75% of the monthly limit with 10 days remaining in the billing cycle.',
          impact: 'Potential service disruption if limit is reached.',
          detectedDate: new Date(Date.now() - 86400000) // 1 day ago
        },
        {
          id: 'ISS003',
          title: 'Incomplete Profile Information',
          severity: 'Medium',
          description: 'User profile is missing recommended security information (recovery email, phone number).',
          impact: 'Difficulty recovering account if access is lost.',
          detectedDate: new Date(Date.now() - 5 * 86400000) // 5 days ago
        },
        {
          id: 'ISS004',
          title: 'Unused Active Subscription Features',
          severity: 'Low',
          description: 'Several premium features included in the subscription have not been used in the last 90 days.',
          impact: 'Potential cost savings by downgrading to a more appropriate plan.',
          detectedDate: new Date(Date.now() - 7 * 86400000) // 7 days ago
        }
      ]
    });

    // Methods
    const searchUser = () => {
      if (!searchQuery.value.trim()) return;
      
      isLoading.value = true;
      
      // Simulate API call
      setTimeout(() => {
        // In a real app, this would be an API call
        const foundUser = recentUsers.value.find(user => 
          user.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
          user.id.toLowerCase().includes(searchQuery.value.toLowerCase())
        );
        
        if (foundUser) {
          selectedUser.value = foundUser;
          // Add to recent users if not already there
          if (!recentUsers.value.some(user => user.id === foundUser.id)) {
            recentUsers.value.unshift(foundUser);
            if (recentUsers.value.length > 5) {
              recentUsers.value.pop();
            }
          }
        } else {
          // Mock a new user for demo purposes
          selectedUser.value = {
            id: 'USR' + Math.floor(10000 + Math.random() * 90000),
            name: searchQuery.value,
            email: searchQuery.value.toLowerCase().replace(/\s+/g, '.') + '@example.com',
            joinDate: new Date(Date.now() - Math.floor(Math.random() * 365 * 86400000)),
            status: 'Active',
            subscription: {
              plan: 'Business Basic'
            }
          };
          
          recentUsers.value.unshift(selectedUser.value);
          if (recentUsers.value.length > 5) {
            recentUsers.value.pop();
          }
        }
        
        isLoading.value = false;
        hasResults.value = true;
      }, 1000);
    };

    const clearSearch = () => {
      searchQuery.value = '';
    };

    const selectRecentUser = (user) => {
      selectedUser.value = user;
      searchQuery.value = user.name;
      hasResults.value = true;
    };

    const runDiagnostics = () => {
      if (!selectedUser.value) return;
      
      isRunning.value = true;
      
      // Simulate running diagnostics
      setTimeout(() => {
        isRunning.value = false;
        hasResults.value = true;
        // In a real app, this would update the diagnostic data
      }, 2000);
    };

    const exportResults = () => {
      // In a real app, this would generate and download a report
      alert(`Exporting diagnostic results for ${selectedUser.value.name}`);
    };

    const resetPassword = () => {
      showResetPasswordModal.value = true;
    };

    const confirmResetPassword = () => {
      // In a real app, this would call an API to reset the password
      alert(`Password reset for ${selectedUser.value.name} initiated. A temporary password has been sent to ${selectedUser.value.email}`);
      showResetPasswordModal.value = false;
    };

    const toggleTwoFactor = () => {
      authStatus.twoFactorEnabled = !authStatus.twoFactorEnabled;
      // In a real app, this would call an API to toggle 2FA
      alert(`Two-factor authentication ${authStatus.twoFactorEnabled ? 'enabled' : 'disabled'} for ${selectedUser.value.name}`);
    };

    const invalidateSessions = () => {
      if (confirm(`Are you sure you want to invalidate all sessions for ${selectedUser.value.name}? This will log them out of all devices.`)) {
        // In a real app, this would call an API to invalidate sessions
        authStatus.activeSessions = 0;
        alert(`All sessions for ${selectedUser.value.name} have been invalidated`);
      }
    };

    const editPermissions = () => {
      // In a real app, this would open a permissions editor
      alert(`Editing permissions for ${selectedUser.value.name}`);
    };

    const removeCustomPermission = (index) => {
      permissionsData.customPermissions.splice(index, 1);
    };

    const changePlan = () => {
      // In a real app, this would open a plan selection modal
      alert(`Changing subscription plan for ${selectedUser.value.name}`);
    };

    const updatePaymentMethod = () => {
      // In a real app, this would open a payment method form
      alert(`Updating payment method for ${selectedUser.value.name}`);
    };

    const toggleAutoRenew = () => {
      subscriptionData.autoRenew = !subscriptionData.autoRenew;
      // In a real app, this would call an API to toggle auto-renew
      alert(`Auto-renew ${subscriptionData.autoRenew ? 'enabled' : 'disabled'} for ${selectedUser.value.name}`);
    };

    const viewInvoice = (transaction) => {
      // In a real app, this would open the invoice
      alert(`Viewing invoice for ${transaction.description} dated ${formatDate(transaction.date)}`);
    };

    const runIssuesScan = () => {
      isScanning.value = true;
      
      // Simulate scanning for issues
      setTimeout(() => {
        isScanning.value = false;
        issuesData.lastScan = new Date();
        // In a real app, this would update the issues data
      }, 2000);
    };

    const fixIssue = (issue) => {
      // In a real app, this would initiate the fix process
      alert(`Fixing issue: ${issue.title}`);
      
      // Remove the issue from the list for demo purposes
      const index = issuesData.issues.findIndex(i => i.id === issue.id);
      if (index !== -1) {
        const severity = issue.severity.toLowerCase();
        issuesData.issues.splice(index, 1);
        issuesData[severity] -= 1;
      }
    };

    const ignoreIssue = (issue) => {
      // In a real app, this would mark the issue as ignored
      alert(`Ignoring issue: ${issue.title}`);
      
      // Remove the issue from the list for demo purposes
      const index = issuesData.issues.findIndex(i => i.id === issue.id);
      if (index !== -1) {
        const severity = issue.severity.toLowerCase();
        issuesData.issues.splice(index, 1);
        issuesData[severity] -= 1;
      }
    };

    // Helper functions
    const getInitials = (name) => {
      return name
        .split(' ')
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase();
    };

    const getAvatarColor = (email) => {
      // Generate a consistent color based on email
      const colors = [
        '#4285F4', '#34A853', '#FBBC05', '#EA4335',
        '#9C27B0', '#3F51B5', '#00ACC1', '#FF5722'
      ];
      
      let hash = 0;
      for (let i = 0; i < email.length; i++) {
        hash = email.charCodeAt(i) + ((hash << 5) - hash);
      }
      
      return colors[Math.abs(hash) % colors.length];
    };

    const formatDate = (date) => {
      if (!date) return 'N/A';
      return new Date(date).toLocaleDateString();
    };

    const formatDateTime = (date) => {
      if (!date) return 'N/A';
      return new Date(date).toLocaleString();
    };

    const formatCurrency = (amount) => {
      return '$' + amount.toFixed(2);
    };

    const getUsagePercentage = (metric) => {
      return Math.round((metric.used / metric.limit) * 100);
    };

    const getUsageColor = (metric) => {
      const percentage = getUsagePercentage(metric);
      if (percentage >= 90) return '#EA4335'; // Red
      if (percentage >= 75) return '#FBBC05'; // Yellow
      return '#34A853'; // Green
    };

    const getUsageStatus = (resource) => {
      const percentage = resource.percentage;
      if (percentage >= 90) return 'Critical';
      if (percentage >= 75) return 'Warning';
      return 'Good';
    };

    const getUsageStatusClass = (resource) => {
      const percentage = resource.percentage;
      if (percentage >= 90) return 'critical';
      if (percentage >= 75) return 'warning';
      return 'good';
    };

    const getIssueSeverityClass = (count) => {
      if (count === 0) return 'no-issues';
      return count > 0 ? count > 2 ? 'critical' : 'warning' : 'good';
    };

    const getIssueSeverityIcon = (severity) => {
      const iconMap = {
        'Critical': 'fas fa-exclamation-circle',
        'High': 'fas fa-exclamation-triangle',
        'Medium': 'fas fa-exclamation',
        'Low': 'fas fa-info-circle'
      };
      
      return iconMap[severity] || 'fas fa-info-circle';
    };

    const getRoleDescription = (role) => {
      const descriptions = {
        'Admin': 'Full access to all system features and settings.',
        'Editor': 'Can create and manage content, but cannot modify system settings.',
        'Viewer': 'Read-only access to content and reports.',
        'Custom': 'Custom role with specific permissions.'
      };
      
      return descriptions[role] || 'Role with custom permissions.';
    };

    onMounted(() => {
      // Initialize component
    });

    return {
      searchQuery,
      selectedUser,
      isLoading,
      isRunning,
      isScanning,
      hasResults,
      activeTab,
      showResetPasswordModal,
      resetReason,
      resetReasonOther,
      selectedPeriod,
      recentUsers,
      diagnosticTabs,
      usagePeriods,
      authStatus,
      permissionsData,
      subscriptionData,
      usageData,
      issuesData,
      searchUser,
      clearSearch,
      selectRecentUser,
      runDiagnostics,
      exportResults,
      resetPassword,
      confirmResetPassword,
      toggleTwoFactor,
      invalidateSessions,
      editPermissions,
      removeCustomPermission,
      changePlan,
      updatePaymentMethod,
      toggleAutoRenew,
      viewInvoice,
      runIssuesScan,
      fixIssue,
      ignoreIssue,
      getInitials,
      getAvatarColor,
      formatDate,
      formatDateTime,
      formatCurrency,
      getUsagePercentage,
      getUsageColor,
      getUsageStatus,
      getUsageStatusClass,
      getIssueSeverityClass,
      getIssueSeverityIcon,
      getRoleDescription
    };
  }
};
</script>

<style scoped>
.user-account-diagnostics {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 20px;
  height: 100%;
  overflow: auto;
}

.diagnostics-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.diagnostics-header h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 20px;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 12px;
}

/* User Lookup Section */
.user-lookup-section {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.search-container {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.search-input {
  position: relative;
  flex: 1;
}

.search-input i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
}

.search-input input {
  width: 100%;
  padding: 12px 40px 12px 36px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.search-input input:focus {
  outline: none;
  border-color: #0066cc;
}

.clear-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
}

.recent-users h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #333;
}

.user-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background-color: #f5f5f5;
  border-radius: 20px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.user-chip:hover {
  background-color: #e0e0e0;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 500;
  font-size: 14px;
}

.user-avatar.large {
  width: 64px;
  height: 64px;
  font-size: 24px;
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 500;
  color: #333;
}

.user-email {
  font-size: 12px;
  color: #666;
}

/* Account Details */
.account-details {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.user-profile h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
  color: #333;
}

.user-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.account-status {
  padding: 6px 12px;
  border-radius: 16px;
  font-weight: 500;
  font-size: 14px;
  margin-left: auto;
}

.account-status.active {
  background-color: #e6f7e6;
  color: #34A853;
}

.account-status.suspended {
  background-color: #fef0e6;
  color: #FF5722;
}

.account-status.pending {
  background-color: #fff8e6;
  color: #FBBC05;
}

/* Diagnostic Tools */
.diagnostic-tools {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tool-tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid #eee;
}

.tab-button {
  padding: 12px 16px;
  background: none;
  border: none;
  border-bottom: 3px solid transparent;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}

.tab-button:hover {
  color: #333;
  background-color: #f9f9f9;
}

.tab-button.active {
  color: #0066cc;
  border-bottom-color: #0066cc;
}

.tab-content {
  padding: 20px 0;
}

/* Common Tab Styles */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h4 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.status-indicator {
  padding: 6px 12px;
  border-radius: 16px;
  font-weight: 500;
  font-size: 14px;
}

.status-indicator.active,
.status-enabled,
.login-status.success,
.transaction-status.paid,
.usage-status.good {
  background-color: #e6f7e6;
  color: #34A853;
}

.status-indicator.suspended,
.status-disabled,
.login-status.failed,
.transaction-status.failed,
.usage-status.critical {
  background-color: #fef0e6;
  color: #FF5722;
}

.status-indicator.pending,
.transaction-status.pending,
.usage-status.warning {
  background-color: #fff8e6;
  color: #FBBC05;
}

.detail-item {
  display: flex;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.detail-label {
  width: 180px;
  font-weight: 500;
  color: #666;
}

.detail-value {
  flex: 1;
  color: #333;
}

/* Auth Tab */
.auth-details {
  margin-bottom: 24px;
}

.auth-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.login-history h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

/* Permissions Tab */
.role-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.role-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background-color: #e6f0ff;
  color: #0066cc;
  border-radius: 16px;
  font-weight: 500;
}

.role-description {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.permissions-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 24px;
}

.permission-group h5 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #333;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
}

.permission-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.permission-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 6px;
}

.permission-status {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.permission-status.granted {
  background-color: #e6f7e6;
  color: #34A853;
}

.permission-status.denied {
  background-color: #fef0e6;
  color: #FF5722;
}

.permission-info {
  flex: 1;
}

.permission-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.permission-description {
  font-size: 13px;
  color: #666;
}

.custom-permissions h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.custom-permissions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.custom-permission-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background-color: #f9f9f9;
  border-radius: 6px;
}

.permission-name {
  font-weight: 500;
  color: #333;
}

.permission-value {
  margin-left: auto;
  color: #666;
}

/* Subscription Tab */
.subscription-details {
  margin-bottom: 24px;
}

.subscription-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.billing-history h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

/* Usage Tab */
.date-range-selector {
  display: flex;
  gap: 4px;
}

.period-btn {
  padding: 6px 12px;
  background-color: #f0f0f0;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.period-btn:hover {
  background-color: #e0e0e0;
  color: #333;
}

.period-btn.active {
  background-color: #0066cc;
  color: white;
}

.usage-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.usage-metric-card {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.metric-name {
  font-weight: 500;
  color: #333;
}

.metric-limit {
  color: #666;
  font-size: 14px;
}

.usage-bar-container {
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  margin-bottom: 8px;
  overflow: hidden;
}

.usage-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.metric-info {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #666;
}

.usage-charts {
  margin-bottom: 24px;
}

.chart-container h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

.chart-placeholder {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  height: 250px;
}

.chart-mock {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 200px;
  padding: 0 10px;
}

.chart-bar {
  width: 30px;
  background-color: #0066cc;
  border-radius: 4px 4px 0 0;
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  border-top: 1px solid #eee;
}

.chart-label {
  font-size: 12px;
  color: #666;
  text-align: center;
  width: 30px;
}

.usage-details h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #333;
}

/* Issues Tab */
.issues-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.issue-count-card {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  text-align: center;
  border-top: 4px solid transparent;
}

.issue-count-card.critical {
  border-top-color: #EA4335;
}

.issue-count-card.warning {
  border-top-color: #FBBC05;
}

.issue-count-card.good,
.issue-count-card.no-issues {
  border-top-color: #34A853;
}

.issue-count {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 8px;
}

.issue-label {
  color: #666;
  font-size: 14px;
}

.issues-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.issue-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border-left: 4px solid transparent;
}

.issue-item.critical {
  border-left-color: #EA4335;
}

.issue-item.high {
  border-left-color: #FF5722;
}

.issue-item.medium {
  border-left-color: #FBBC05;
}

.issue-item.low {
  border-left-color: #34A853;
}

.issue-severity {
  color: #666;
  font-size: 20px;
}

.issue-content {
  flex: 1;
}

.issue-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.issue-title {
  font-weight: 500;
  color: #333;
  font-size: 16px;
}

.issue-date {
  color: #666;
  font-size: 14px;
}

.issue-description {
  margin-bottom: 8px;
  color: #333;
}

.issue-impact {
  margin-bottom: 16px;
  color: #666;
  font-style: italic;
}

.issue-actions {
  display: flex;
  gap: 12px;
}

.scan-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px 0;
  color: #666;
}

.spinner {
  width: 24px;
  height: 24px;
  border: 3px solid rgba(0, 102, 204, 0.2);
  border-top-color: #0066cc;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.no-issues {
  text-align: center;
  padding: 40px 0;
  color: #34A853;
}

.no-issues i {
  font-size: 48px;
  margin-bottom: 16px;
}

.no-issues p {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 500;
}

.no-issues .hint {
  font-size: 14px;
  color: #666;
  font-weight: normal;
}

/* No User Selected State */
.no-user-selected {
  text-align: center;
  padding: 60px 0;
  color: #666;
}

.no-user-selected i {
  font-size: 64px;
  margin-bottom: 16px;
  color: #ddd;
}

.no-user-selected p {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 500;
}

.no-user-selected .hint {
  font-size: 14px;
  color: #999;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #666;
}

.loading-state .spinner {
  width: 40px;
  height: 40px;
  margin-bottom: 16px;
}

.loading-state p {
  margin: 0;
  font-size: 16px;
}

/* Data Table */
.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.data-table th {
  font-weight: 500;
  color: #333;
  background-color: #f9f9f9;
}

.data-table tr:last-child td {
  border-bottom: none;
}

.data-table tr:hover td {
  background-color: #f5f5f5;
}

/* Modal */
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
  background-color: white;
  border-radius: 8px;
  width: 500px;
  max-width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.btn-close {
  background: none;
  border: none;
  font-size: 18px;
  color: #666;
  cursor: pointer;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid #eee;
}

/* Form Elements */
.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

select,
input[type="text"] {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

select:focus,
input[type="text"]:focus {
  outline: none;
  border-color: #0066cc;
}

/* Buttons */
.btn-primary,
.btn-secondary,
.btn-outline,
.btn-text,
.btn-icon {
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}

.btn-primary {
  background-color: #0066cc;
  color: white;
  border: none;
}

.btn-primary:hover {
  background-color: #0055aa;
}

.btn-primary:disabled {
  background-color: #99c2e6;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
  border: none;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-outline {
  background-color: transparent;
  color: #0066cc;
  border: 1px solid #0066cc;
}

.btn-outline:hover {
  background-color: #f0f7ff;
}

.btn-outline.danger {
  color: #EA4335;
  border-color: #EA4335;
}

.btn-outline.danger:hover {
  background-color: #fef0f0;
}

.btn-text {
  background-color: transparent;
  color: #0066cc;
  border: none;
  padding: 8px;
}

.btn-text:hover {
  background-color: #f0f7ff;
}

.btn-icon {
  background-color: transparent;
  color: #666;
  border: none;
  padding: 8px;
  border-radius: 50%;
}

.btn-icon:hover {
  background-color: #f0f0f0;
  color: #333;
}

/* Responsive Adjustments */
@media (max-width: 768px) {
  .user-profile {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .account-status {
    margin-left: 0;
    margin-top: 12px;
  }
  
  .tool-tabs {
    flex-wrap: wrap;
  }
  
  .auth-actions,
  .subscription-actions {
    flex-direction: column;
  }
  
  .issues-summary {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .usage-metrics {
    grid-template-columns: 1fr;
  }
  
  .detail-item {
    flex-direction: column;
  }
  
  .detail-label {
    width: 100%;
    margin-bottom: 4px;
  }
}

@media (max-width: 480px) {
  .search-container {
    flex-direction: column;
  }
  
  .issues-summary {
    grid-template-columns: 1fr;
  }
  
  .data-table {
    font-size: 12px;
  }
  
  .data-table th,
  .data-table td {
    padding: 8px;
  }
}
</style>


