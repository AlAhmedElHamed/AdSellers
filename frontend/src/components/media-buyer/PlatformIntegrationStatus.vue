<template>
  <div class="platform-integration-status-card">
    <div class="card-header d-flex justify-content-between align-items-center">
      <h5 class="mb-0">Platform Integration Status</h5>
      <div class="header-actions">
        <CButton color="primary" size="sm" variant="ghost" @click="refreshStatus">
          <CIcon icon="cilReload" /> Refresh
        </CButton>
        <CDropdown variant="ghost" placement="bottom-end" class="ms-2">
          <CDropdownToggle color="transparent" caret class="p-0">
            <CIcon icon="cilOptions" size="lg" />
          </CDropdownToggle>
          <CDropdownMenu>
            <CDropdownItem @click="showAllPlatforms"><CIcon icon="cilList" /> Show All Platforms</CDropdownItem>
            <CDropdownItem @click="showConnectedOnly"><CIcon icon="cilCheckCircle" /> Show Connected Only</CDropdownItem>
            <CDropdownItem @click="showDisconnectedOnly"><CIcon icon="cilXCircle" /> Show Disconnected Only</CDropdownItem>
            <CDropdownDivider />
            <CDropdownItem @click="showIntegrationCenter"><CIcon icon="cilSettings" /> Integration Center</CDropdownItem>
          </CDropdownMenu>
        </CDropdown>
      </div>
    </div>

    <div class="card-body">
      <!-- Connection Summary -->
      <div class="connection-summary mb-4">
        <div class="row text-center">
          <div class="col-md-4">
            <div class="summary-item">
              <div class="summary-value">{{ connectedCount }}</div>
              <div class="summary-label text-success">Connected</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="summary-item">
              <div class="summary-value">{{ issuesCount }}</div>
              <div class="summary-label text-warning">With Issues</div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="summary-item">
              <div class="summary-value">{{ disconnectedCount }}</div>
              <div class="summary-label text-danger">Disconnected</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Platform List -->
      <div class="platform-list">
        <div v-for="platform in filteredPlatforms" :key="platform.id" class="platform-item mb-3">
          <div class="d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center">
              <div class="platform-icon me-3">
                <img :src="platform.iconUrl" :alt="platform.name" width="32" height="32" />
              </div>
              <div>
                <div class="platform-name fw-bold">{{ platform.name }}</div>
                <div class="platform-account small text-muted">{{ platform.accountName }}</div>
              </div>
            </div>
            <div class="d-flex align-items-center">
              <div class="status-badge me-3" :class="getStatusClass(platform.status)">
                {{ platform.status }}
              </div>
              <CButton 
                :color="getActionButtonColor(platform.status)" 
                size="sm" 
                @click="handlePlatformAction(platform)"
              >
                {{ getActionButtonText(platform.status) }}
              </CButton>
            </div>
          </div>
          
          <!-- Status Details (conditionally shown) -->
          <div v-if="platform.showDetails" class="platform-details mt-2 p-2 rounded">
            <div v-if="platform.status === 'Connected'" class="bg-success-subtle">
              <div class="d-flex justify-content-between mb-1">
                <span>Last Synced:</span>
                <span>{{ formatDateTime(platform.lastSynced) }}</span>
              </div>
              <div class="d-flex justify-content-between mb-1">
                <span>Account Type:</span>
                <span>{{ platform.accountType }}</span>
              </div>
              <div class="d-flex justify-content-between">
                <span>Data Access:</span>
                <span>{{ platform.dataAccess.join(', ') }}</span>
              </div>
            </div>
            
            <div v-else-if="platform.status === 'Issues'" class="bg-warning-subtle">
              <div class="mb-2"><strong>Issues Detected:</strong></div>
              <ul class="mb-0 ps-3">
                <li v-for="(issue, index) in platform.issues" :key="index">{{ issue }}</li>
              </ul>
            </div>
            
            <div v-else class="bg-danger-subtle">
              <div class="mb-1"><strong>Connection Required</strong></div>
              <p class="mb-0 small">Connect your {{ platform.name }} account to enable automated reporting and campaign management.</p>
            </div>
          </div>
          
          <!-- Divider -->
          <hr class="my-2" />
        </div>
      </div>
    </div>

    <div class="card-footer">
      <div class="d-flex justify-content-between">
        <div>
          <CButton color="primary" variant="ghost" size="sm" @click="showIntegrationGuide">
            <CIcon icon="cilLightbulb" /> Integration Guide
          </CButton>
        </div>
        <div>
          <CButton color="primary" size="sm" @click="addNewPlatform">
            <CIcon icon="cilPlus" /> Add Platform
          </CButton>
        </div>
      </div>
    </div>

    <!-- Connection Modal -->
    <CModal
      :visible="showConnectionModal"
      @close="() => { showConnectionModal = false }"
      title="Connect Platform"
      size="lg"
    >
      <CModalHeader>
        <CModalTitle>Connect {{ selectedPlatform?.name }}</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <div v-if="selectedPlatform" class="connection-form">
          <div class="mb-3 text-center">
            <img :src="selectedPlatform.iconUrl" :alt="selectedPlatform.name" width="64" height="64" class="mb-2" />
            <h5>{{ selectedPlatform.name }} Integration</h5>
            <p class="text-muted">Connect your {{ selectedPlatform.name }} account to enable automated reporting and campaign management.</p>
          </div>
          
          <div class="mb-3">
            <CFormLabel>Account Type</CFormLabel>
            <CFormSelect v-model="connectionForm.accountType">
              <option value="business">Business Account</option>
              <option value="personal">Personal Account</option>
              <option value="agency">Agency Account</option>
            </CFormSelect>
          </div>
          
          <div class="mb-3">
            <CFormLabel>Authentication Method</CFormLabel>
            <CFormSelect v-model="connectionForm.authMethod">
              <option value="oauth">OAuth (Recommended)</option>
              <option value="api_key">API Key</option>
            </CFormSelect>
          </div>
          
          <div v-if="connectionForm.authMethod === 'api_key'" class="mb-3">
            <CFormLabel>API Key</CFormLabel>
            <CFormInput v-model="connectionForm.apiKey" type="password" placeholder="Enter your API key" />
          </div>
          
          <div class="mb-3">
            <CFormLabel>Data Access Permissions</CFormLabel>
            <div class="permission-checkboxes">
              <CFormCheck 
                v-model="connectionForm.permissions.readCampaigns" 
                id="perm-read-campaigns" 
                label="Read Campaigns" 
              />
              <CFormCheck 
                v-model="connectionForm.permissions.writeCampaigns" 
                id="perm-write-campaigns" 
                label="Write Campaigns" 
              />
              <CFormCheck 
                v-model="connectionForm.permissions.readAnalytics" 
                id="perm-read-analytics" 
                label="Read Analytics" 
              />
              <CFormCheck 
                v-model="connectionForm.permissions.readAudience" 
                id="perm-read-audience" 
                label="Read Audience Data" 
              />
            </div>
          </div>
        </div>
      </CModalBody>
      <CModalFooter>
        <CButton color="secondary" @click="() => { showConnectionModal = false }">
          Cancel
        </CButton>
        <CButton v-if="connectionForm.authMethod === 'oauth'" color="primary" @click="initiateOAuth">
          Connect with {{ selectedPlatform?.name }}
        </CButton>
        <CButton v-else color="primary" @click="connectWithApiKey">
          Connect
        </CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import {
  CButton,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CDropdownDivider,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormLabel,
  CFormInput,
  CFormSelect,
  CFormCheck,
  CIcon
} from '@coreui/vue'
import {
  cilOptions,
  cilReload,
  cilList,
  cilCheckCircle,
  cilXCircle,
  cilSettings,
  cilLightbulb,
  cilPlus
} from '@coreui/icons'

export default {
  name: 'PlatformIntegrationStatus',
  components: {
    CButton,
    CDropdown,
    CDropdownToggle,
    CDropdownMenu,
    CDropdownItem,
    CDropdownDivider,
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CFormLabel,
    CFormInput,
    CFormSelect,
    CFormCheck,
    CIcon
  },
  setup() {
    // State
    const platforms = ref([
      {
        id: 1,
        name: 'Facebook',
        iconUrl: '/icons/facebook.svg',
        status: 'Connected',
        accountName: 'AdSellers Agency',
        accountType: 'Business',
        lastSynced: new Date(Date.now() - 35 * 60 * 1000), // 35 minutes ago
        dataAccess: ['Campaigns', 'Analytics', 'Audiences'],
        showDetails: false
      },
      {
        id: 2,
        name: 'Google Ads',
        iconUrl: '/icons/google-ads.svg',
        status: 'Connected',
        accountName: 'adsellers@gmail.com',
        accountType: 'Agency',
        lastSynced: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        dataAccess: ['Campaigns', 'Analytics', 'Keywords'],
        showDetails: false
      },
      {
        id: 3,
        name: 'Instagram',
        iconUrl: '/icons/instagram.svg',
        status: 'Issues',
        accountName: '@adsellersagency',
        accountType: 'Business',
        lastSynced: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        dataAccess: ['Campaigns', 'Analytics'],
        issues: ['Token expired', 'Permissions need update'],
        showDetails: false
      },
      {
        id: 4,
        name: 'TikTok',
        iconUrl: '/icons/tiktok.svg',
        status: 'Disconnected',
        accountName: '',
        showDetails: false
      },
      {
        id: 5,
        name: 'LinkedIn',
        iconUrl: '/icons/linkedin.svg',
        status: 'Disconnected',
        accountName: '',
        showDetails: false
      },
      {
        id: 6,
        name: 'Twitter',
        iconUrl: '/icons/twitter.svg',
        status: 'Issues',
        accountName: '@adsellers',
        accountType: 'Business',
        lastSynced: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        dataAccess: ['Campaigns'],
        issues: ['API rate limit exceeded', 'Campaign data sync failed'],
        showDetails: false
      }
    ])
    
    const filterMode = ref('all') // 'all', 'connected', 'disconnected'
    const showConnectionModal = ref(false)
    const selectedPlatform = ref(null)
    
    const connectionForm = ref({
      accountType: 'business',
      authMethod: 'oauth',
      apiKey: '',
      permissions: {
        readCampaigns: true,
        writeCampaigns: true,
        readAnalytics: true,
        readAudience: false
      }
    })
    
    // Computed properties
    const connectedCount = computed(() => {
      return platforms.value.filter(p => p.status === 'Connected').length
    })
    
    const issuesCount = computed(() => {
      return platforms.value.filter(p => p.status === 'Issues').length
    })
    
    const disconnectedCount = computed(() => {
      return platforms.value.filter(p => p.status === 'Disconnected').length
    })
    
    const filteredPlatforms = computed(() => {
      if (filterMode.value === 'all') return platforms.value
      if (filterMode.value === 'connected') return platforms.value.filter(p => p.status === 'Connected')
      if (filterMode.value === 'disconnected') return platforms.value.filter(p => p.status === 'Disconnected')
      if (filterMode.value === 'issues') return platforms.value.filter(p => p.status === 'Issues')
      return platforms.value
    })
    
    // Methods
    const refreshStatus = () => {
      console.log('Refreshing platform status...')
      // In a real app, this would fetch fresh data from the API
    }
    
    const showAllPlatforms = () => {
      filterMode.value = 'all'
    }
    
    const showConnectedOnly = () => {
      filterMode.value = 'connected'
    }
    
    const showDisconnectedOnly = () => {
      filterMode.value = 'disconnected'
    }
    
    const showIntegrationCenter = () => {
      console.log('Navigating to Integration Center...')
      // In a real app, this would navigate to the integration center
    }
    
    const handlePlatformAction = (platform) => {
      // Toggle details view
      platform.showDetails = !platform.showDetails
      
      // If disconnected, show connection modal
      if (platform.status === 'Disconnected') {
        selectedPlatform.value = platform
        showConnectionModal.value = true
      }
      
      // If has issues, show reconnection modal
      if (platform.status === 'Issues') {
        selectedPlatform.value = platform
        showConnectionModal.value = true
      }
    }
    
    const getStatusClass = (status) => {
      switch (status) {
        case 'Connected': return 'bg-success-subtle text-success'
        case 'Issues': return 'bg-warning-subtle text-warning'
        case 'Disconnected': return 'bg-danger-subtle text-danger'
        default: return ''
      }
    }
    
    const getActionButtonText = (status) => {
      switch (status) {
        case 'Connected': return 'Details'
        case 'Issues': return 'Fix Issues'
        case 'Disconnected': return 'Connect'
        default: return 'Action'
      }
    }
    
    const getActionButtonColor = (status) => {
      switch (status) {
        case 'Connected': return 'success'
        case 'Issues': return 'warning'
        case 'Disconnected': return 'primary'
        default: return 'primary'
      }
    }
    
    const formatDateTime = (date) => {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric'
      }).format(date)
    }
    
    const showIntegrationGuide = () => {
      console.log('Showing integration guide...')
      // In a real app, this would show a guide or documentation
    }
    
    const addNewPlatform = () => {
      console.log('Adding new platform...')
      // In a real app, this would show a modal to add a new platform
    }
    
    const initiateOAuth = () => {
      console.log('Initiating OAuth flow for', selectedPlatform.value.name)
      // In a real app, this would initiate the OAuth flow
      showConnectionModal.value = false
    }
    
    const connectWithApiKey = () => {
      console.log('Connecting with API key for', selectedPlatform.value.name)
      // In a real app, this would connect using the API key
      showConnectionModal.value = false
    }
    
    onMounted(() => {
      console.log('Platform Integration Status component mounted')
      // In a real app, this would fetch initial data
    })
    
    return {
      // State
      platforms,
      filterMode,
      showConnectionModal,
      selectedPlatform,
      connectionForm,
      
      // Computed
      connectedCount,
      issuesCount,
      disconnectedCount,
      filteredPlatforms,
      
      // Methods
      refreshStatus,
      showAllPlatforms,
      showConnectedOnly,
      showDisconnectedOnly,
      showIntegrationCenter,
      handlePlatformAction,
      getStatusClass,
      getActionButtonText,
      getActionButtonColor,
      formatDateTime,
      showIntegrationGuide,
      addNewPlatform,
      initiateOAuth,
      connectWithApiKey,
      
      // Icons
      cilOptions,
      cilReload,
      cilList,
      cilCheckCircle,
      cilXCircle,
      cilSettings,
      cilLightbulb,
      cilPlus
    }
  }
}
</script>

<style scoped>
.platform-integration-status-card {
  background-color: var(--cui-card-bg, #fff);
  border: 1px solid var(--cui-card-border-color, rgba(0, 0, 21, 0.125));
  border-radius: var(--cui-card-border-radius, 0.375rem);
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 21, 0.075);
}

.card-header {
  background-color: var(--cui-card-cap-bg, rgba(0, 0, 21, 0.03));
  border-bottom: 1px solid var(--cui-card-border-color, rgba(0, 0, 21, 0.125));
  padding: 0.75rem 1.25rem;
}

.card-body {
  padding: 1.25rem;
}

.card-footer {
  background-color: var(--cui-card-cap-bg, rgba(0, 0, 21, 0.03));
  border-top: 1px solid var(--cui-card-border-color, rgba(0, 0, 21, 0.125));
  padding: 0.75rem 1.25rem;
}

.summary-item {
  padding: 0.5rem;
}

.summary-value {
  font-size: 1.75rem;
  font-weight: 600;
}

.summary-label {
  font-size: 0.875rem;
}

.platform-item {
  padding: 0.75rem 0;
}

.platform-name {
  font-size: 1rem;
}

.status-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.platform-details {
  font-size: 0.875rem;
}

.permission-checkboxes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}
</style>


