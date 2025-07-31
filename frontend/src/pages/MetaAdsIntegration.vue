<template>
  <div class="meta-ads-integration">
    <!-- Header -->
    <div class="header">
      <h1>Meta Ads Integration</h1>
      <p class="subtitle">Connect your Meta Business account to deploy AI-generated campaigns</p>
    </div>

    <!-- Connection Status Card -->
    <div class="status-card">
      <div class="status-header">
        <h2>Connection Status</h2>
        <div class="status-indicator" :class="connectionStatusClass">
          <div class="status-dot"></div>
          <span>{{ connectionStatusText }}</span>
        </div>
      </div>
      
      <div v-if="!connectionStatus.isConnected" class="connection-setup">
        <p>Connect your Meta Business account to start deploying campaigns</p>
        <button 
          @click="connectMetaAds" 
          :disabled="isConnecting"
          class="btn btn-primary"
        >
          <span v-if="isConnecting">Connecting...</span>
          <span v-else>Connect Meta Ads</span>
        </button>
      </div>

      <div v-else class="connection-details">
        <div class="account-info">
          <h3>Connected Account</h3>
          <div v-if="selectedAccount" class="account-card">
            <div class="account-header">
              <h4>{{ selectedAccount.name }}</h4>
              <span class="account-id">ID: {{ selectedAccount.id }}</span>
            </div>
            <div class="account-stats">
              <div class="stat">
                <span class="label">Currency:</span>
                <span class="value">{{ selectedAccount.currency }}</span>
              </div>
              <div class="stat">
                <span class="label">Balance:</span>
                <span class="value">{{ formatCurrency(selectedAccount.balance, selectedAccount.currency) }}</span>
              </div>
              <div class="stat">
                <span class="label">Spent:</span>
                <span class="value">{{ formatCurrency(selectedAccount.amountSpent, selectedAccount.currency) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="actions">
          <button @click="testConnection" :disabled="isTesting" class="btn btn-secondary">
            <span v-if="isTesting">Testing...</span>
            <span v-else>Test Connection</span>
          </button>
          <button @click="refreshAccounts" :disabled="isRefreshing" class="btn btn-secondary">
            <span v-if="isRefreshing">Refreshing...</span>
            <span v-else>Refresh Accounts</span>
          </button>
          <button @click="disconnectAccount" class="btn btn-danger">
            Disconnect
          </button>
        </div>
      </div>
    </div>

    <!-- Ad Accounts Selection -->
    <div v-if="connectionStatus.isConnected && adAccounts.length > 0" class="accounts-section">
      <h2>Ad Accounts</h2>
      <div class="accounts-grid">
        <div 
          v-for="account in adAccounts" 
          :key="account.id"
          @click="selectAccount(account)"
          class="account-card"
          :class="{ active: selectedAccount?.id === account.id }"
        >
          <div class="account-header">
            <h4>{{ account.name }}</h4>
            <span class="account-status" :class="account.status.toLowerCase()">{{ account.status }}</span>
          </div>
          <div class="account-details">
            <p><strong>ID:</strong> {{ account.id }}</p>
            <p><strong>Currency:</strong> {{ account.currency }}</p>
            <p><strong>Timezone:</strong> {{ account.timezone }}</p>
          </div>
          <div class="account-stats">
            <div class="stat">
              <span class="label">Balance</span>
              <span class="value">{{ formatCurrency(account.balance, account.currency) }}</span>
            </div>
            <div class="stat">
              <span class="label">Spent</span>
              <span class="value">{{ formatCurrency(account.amountSpent, account.currency) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Campaign Deployment Section -->
    <div v-if="connectionStatus.isConnected && connectionStatus.hasAdAccount" class="deployment-section">
      <h2>Campaign Deployment</h2>
      
      <!-- AI Recommendations Input -->
      <div class="recommendations-input">
        <h3>AI Recommendations</h3>
        <p>Paste your AI-generated campaign recommendations here:</p>
        <textarea 
          v-model="aiRecommendations"
          placeholder="Paste AI recommendations JSON here..."
          class="recommendations-textarea"
        ></textarea>
        <button 
          @click="convertRecommendations" 
          :disabled="!aiRecommendations.trim() || isConverting"
          class="btn btn-primary"
        >
          <span v-if="isConverting">Converting...</span>
          <span v-else>Convert to Meta Ads</span>
        </button>
      </div>

      <!-- Campaign Previews -->
      <div v-if="campaignPreviews.length > 0" class="previews-section">
        <h3>Campaign Previews</h3>
        <div class="previews-grid">
          <div v-for="(preview, index) in campaignPreviews" :key="index" class="preview-card">
            <div class="preview-header">
              <h4>{{ preview.name }}</h4>
              <span class="objective">{{ preview.objective }}</span>
            </div>
            <div class="preview-details">
              <div class="budget-info">
                <p><strong>Budget:</strong> 
                  <span v-if="preview.budget.daily">${{ preview.budget.daily }}/day</span>
                  <span v-else-if="preview.budget.lifetime">${{ preview.budget.lifetime }} lifetime</span>
                </p>
              </div>
              <div class="targeting-info">
                <p><strong>Targeting:</strong></p>
                <ul>
                  <li>Age: {{ preview.targeting.ageRange }}</li>
                  <li>Gender: {{ preview.targeting.genders }}</li>
                  <li>Location: {{ preview.targeting.locations }}</li>
                  <li>Interests: {{ preview.targeting.interests }}</li>
                </ul>
              </div>
              <div class="adsets-info">
                <p><strong>Ad Sets:</strong> {{ preview.adSets.length }}</p>
                <p><strong>Total Ads:</strong> {{ preview.adSets.reduce((sum, adSet) => sum + adSet.ads.length, 0) }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div class="deployment-actions">
          <button 
            @click="deployCampaigns" 
            :disabled="isDeploying"
            class="btn btn-success"
          >
            <span v-if="isDeploying">Deploying...</span>
            <span v-else>Deploy All Campaigns</span>
          </button>
        </div>
      </div>

      <!-- Deployment Results -->
      <div v-if="deploymentResults.length > 0" class="results-section">
        <h3>Deployment Results</h3>
        <div class="results-summary">
          <div class="summary-stat">
            <span class="label">Total:</span>
            <span class="value">{{ deploymentSummary.total }}</span>
          </div>
          <div class="summary-stat success">
            <span class="label">Successful:</span>
            <span class="value">{{ deploymentSummary.successful }}</span>
          </div>
          <div class="summary-stat error">
            <span class="label">Failed:</span>
            <span class="value">{{ deploymentSummary.failed }}</span>
          </div>
        </div>
        
        <div class="results-list">
          <div 
            v-for="result in deploymentResults" 
            :key="result.campaignName"
            class="result-item"
            :class="{ success: result.success, error: !result.success }"
          >
            <div class="result-header">
              <h4>{{ result.campaignName }}</h4>
              <span class="status">{{ result.success ? 'Success' : 'Failed' }}</span>
            </div>
            <div v-if="result.success" class="result-details">
              <p><strong>Campaign ID:</strong> {{ result.campaignId }}</p>
              <p v-if="result.adSetIds"><strong>Ad Sets:</strong> {{ result.adSetIds.length }}</p>
              <p v-if="result.adIds"><strong>Ads:</strong> {{ result.adIds.length }}</p>
            </div>
            <div v-else class="result-error">
              <p><strong>Error:</strong> {{ result.error }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Performance Dashboard -->
    <div v-if="connectionStatus.isConnected && deployedCampaigns.length > 0" class="performance-section">
      <h2>Campaign Performance</h2>
      <div class="performance-grid">
        <div v-for="campaign in deployedCampaigns" :key="campaign.id" class="performance-card">
          <div class="performance-header">
            <h4>{{ campaign.name }}</h4>
            <button @click="refreshPerformance(campaign.id)" class="btn btn-sm btn-secondary">
              Refresh
            </button>
          </div>
          <div v-if="campaign.performance" class="performance-metrics">
            <div class="metric">
              <span class="label">Impressions</span>
              <span class="value">{{ campaign.performance.impressions.toLocaleString() }}</span>
            </div>
            <div class="metric">
              <span class="label">Clicks</span>
              <span class="value">{{ campaign.performance.clicks.toLocaleString() }}</span>
            </div>
            <div class="metric">
              <span class="label">CTR</span>
              <span class="value">{{ campaign.performance.formattedCtr }}</span>
            </div>
            <div class="metric">
              <span class="label">CPC</span>
              <span class="value">{{ campaign.performance.formattedCpc }}</span>
            </div>
            <div class="metric">
              <span class="label">Spend</span>
              <span class="value">{{ campaign.performance.formattedSpend }}</span>
            </div>
            <div v-if="campaign.performance.formattedRoas !== 'N/A'" class="metric">
              <span class="label">ROAS</span>
              <span class="value">{{ campaign.performance.formattedRoas }}</span>
            </div>
          </div>
          <div v-else class="performance-loading">
            <p>Loading performance data...</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Error Messages -->
    <div v-if="error" class="error-message">
      <p>{{ error }}</p>
      <button @click="clearError" class="btn btn-sm btn-secondary">Dismiss</button>
    </div>

    <!-- Success Messages -->
    <div v-if="successMessage" class="success-message">
      <p>{{ successMessage }}</p>
      <button @click="clearSuccess" class="btn btn-sm btn-secondary">Dismiss</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import metaAdsService, { 
  type MetaAdAccount, 
  type ConnectionStatus, 
  type CampaignPreview,
  type DeploymentResult
} from '../services/metaAdsService';

// Reactive state
const connectionStatus = ref<ConnectionStatus>({
  isConnected: false,
  hasAdAccount: false
});
const adAccounts = ref<MetaAdAccount[]>([]);
const selectedAccount = ref<MetaAdAccount | null>(null);
const aiRecommendations = ref('');
const campaignPreviews = ref<CampaignPreview[]>([]);
const convertedCampaigns = ref<any[]>([]);
const deploymentResults = ref<DeploymentResult[]>([]);
const deploymentSummary = ref({ total: 0, successful: 0, failed: 0 });
const deployedCampaigns = ref<any[]>([]);

// Loading states
const isConnecting = ref(false);
const isTesting = ref(false);
const isRefreshing = ref(false);
const isConverting = ref(false);
const isDeploying = ref(false);

// Messages
const error = ref('');
const successMessage = ref('');

// Computed properties
const connectionStatusClass = computed(() => {
  if (connectionStatus.value.isConnected && connectionStatus.value.hasAdAccount) {
    return 'connected';
  } else if (connectionStatus.value.isConnected) {
    return 'partial';
  }
  return 'disconnected';
});

const connectionStatusText = computed(() => {
  if (connectionStatus.value.isConnected && connectionStatus.value.hasAdAccount) {
    return 'Connected & Ready';
  } else if (connectionStatus.value.isConnected) {
    return 'Connected - Select Ad Account';
  }
  return 'Not Connected';
});

// Methods
const connectMetaAds = async () => {
  isConnecting.value = true;
  clearMessages();
  
  try {
    const result = await metaAdsService.initializeOAuth();
    if (result.success) {
      // Open OAuth popup
      const popup = window.open(
        result.oauthUrl,
        'meta-oauth',
        'width=600,height=700,scrollbars=yes,resizable=yes'
      );
      
      // Listen for popup completion
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          // Refresh connection status
          setTimeout(() => {
            checkConnectionStatus();
            loadAdAccounts();
          }, 1000);
        }
      }, 1000);
    } else {
      error.value = result.message;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to connect to Meta Ads';
  } finally {
    isConnecting.value = false;
  }
};

const checkConnectionStatus = async () => {
  try {
    const result = await metaAdsService.getConnectionStatus();
    if (result.success) {
      connectionStatus.value = result.status;
    }
  } catch (err) {
    console.error('Failed to check connection status:', err);
  }
};

const loadAdAccounts = async () => {
  if (!connectionStatus.value.isConnected) return;
  
  try {
    const result = await metaAdsService.getAdAccounts();
    if (result.success) {
      adAccounts.value = result.accounts;
      
      // Auto-select if only one account or if previously selected
      if (result.accounts.length === 1) {
        await selectAccount(result.accounts[0]);
      } else if (connectionStatus.value.adAccountId) {
        const account = result.accounts.find(acc => acc.id === connectionStatus.value.adAccountId);
        if (account) {
          selectedAccount.value = account;
        }
      }
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load ad accounts';
  }
};

const selectAccount = async (account: MetaAdAccount) => {
  try {
    const result = await metaAdsService.setAdAccount(account.id);
    if (result.success) {
      selectedAccount.value = account;
      connectionStatus.value.hasAdAccount = true;
      connectionStatus.value.adAccountId = account.id;
      successMessage.value = `Selected ad account: ${account.name}`;
    } else {
      error.value = result.message;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to select ad account';
  }
};

const testConnection = async () => {
  isTesting.value = true;
  clearMessages();
  
  try {
    const result = await metaAdsService.testConnection();
    if (result.success) {
      successMessage.value = result.message;
    } else {
      error.value = result.message;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Connection test failed';
  } finally {
    isTesting.value = false;
  }
};

const refreshAccounts = async () => {
  isRefreshing.value = true;
  await loadAdAccounts();
  isRefreshing.value = false;
};

const disconnectAccount = async () => {
  if (!confirm('Are you sure you want to disconnect your Meta Ads account?')) {
    return;
  }
  
  try {
    const result = await metaAdsService.disconnect();
    if (result.success) {
      connectionStatus.value = { isConnected: false, hasAdAccount: false };
      adAccounts.value = [];
      selectedAccount.value = null;
      campaignPreviews.value = [];
      deploymentResults.value = [];
      deployedCampaigns.value = [];
      successMessage.value = 'Meta Ads account disconnected successfully';
    } else {
      error.value = result.message;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to disconnect account';
  }
};

const convertRecommendations = async () => {
  isConverting.value = true;
  clearMessages();
  
  try {
    let recommendations;
    try {
      recommendations = JSON.parse(aiRecommendations.value);
    } catch {
      error.value = 'Invalid JSON format in AI recommendations';
      return;
    }
    
    const result = await metaAdsService.convertRecommendations(recommendations);
    if (result.success) {
      campaignPreviews.value = result.previews;
      convertedCampaigns.value = result.campaigns;
      successMessage.value = `Converted ${result.campaigns.length} campaigns successfully`;
    } else {
      error.value = result.message;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to convert recommendations';
  } finally {
    isConverting.value = false;
  }
};

const deployCampaigns = async () => {
  if (convertedCampaigns.value.length === 0) {
    error.value = 'No campaigns to deploy';
    return;
  }
  
  isDeploying.value = true;
  clearMessages();
  
  try {
    const result = await metaAdsService.deployCampaigns(convertedCampaigns.value);
    if (result.success) {
      deploymentResults.value = result.results;
      deploymentSummary.value = result.summary;
      
      // Add successful campaigns to deployed list
      const successfulCampaigns = result.results
        .filter(r => r.success)
        .map(r => ({ id: r.campaignId, name: r.campaignName, performance: null }));
      deployedCampaigns.value.push(...successfulCampaigns);
      
      successMessage.value = `Deployment completed: ${result.summary.successful}/${result.summary.total} campaigns successful`;
      
      // Load performance data for successful campaigns
      successfulCampaigns.forEach(campaign => {
        if (campaign.id) {
          refreshPerformance(campaign.id);
        }
      });
    } else {
      error.value = result.message;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to deploy campaigns';
  } finally {
    isDeploying.value = false;
  }
};

const refreshPerformance = async (campaignId: string) => {
  try {
    const result = await metaAdsService.getCampaignPerformance(campaignId);
    if (result.success) {
      const campaign = deployedCampaigns.value.find(c => c.id === campaignId);
      if (campaign) {
        campaign.performance = metaAdsService.formatPerformanceMetrics(result.performance);
      }
    }
  } catch (err) {
    console.error('Failed to refresh performance for campaign:', campaignId, err);
  }
};

const formatCurrency = (amount: string | number, currency: string = 'USD'): string => {
  return metaAdsService.formatCurrency(amount, currency);
};

const clearMessages = () => {
  error.value = '';
  successMessage.value = '';
};

const clearError = () => {
  error.value = '';
};

const clearSuccess = () => {
  successMessage.value = '';
};

// Lifecycle
onMounted(async () => {
  await checkConnectionStatus();
  if (connectionStatus.value.isConnected) {
    await loadAdAccounts();
  }
});
</script>

<style scoped>
.meta-ads-integration {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.header {
  text-align: center;
  margin-bottom: 3rem;
}

.header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 0.5rem;
}

.subtitle {
  font-size: 1.1rem;
  color: #718096;
  margin: 0;
}

.status-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.status-header h2 {
  margin: 0;
  color: #2d3748;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: 500;
}

.status-indicator.connected {
  background: #c6f6d5;
  color: #22543d;
}

.status-indicator.partial {
  background: #fef5e7;
  color: #c05621;
}

.status-indicator.disconnected {
  background: #fed7d7;
  color: #c53030;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}

.connection-setup {
  text-align: center;
}

.connection-setup p {
  margin-bottom: 1.5rem;
  color: #718096;
}

.connection-details {
  display: grid;
  gap: 2rem;
}

.account-info h3 {
  margin-bottom: 1rem;
  color: #2d3748;
}

.account-card {
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.account-card:hover {
  border-color: #4299e1;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.account-card.active {
  border-color: #3182ce;
  background: #ebf8ff;
}

.account-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.account-header h4 {
  margin: 0;
  color: #2d3748;
}

.account-id {
  font-size: 0.875rem;
  color: #718096;
}

.account-status {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.account-status.active {
  background: #c6f6d5;
  color: #22543d;
}

.account-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat .label {
  font-size: 0.875rem;
  color: #718096;
}

.stat .value {
  font-weight: 600;
  color: #2d3748;
}

.actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.accounts-section {
  margin-bottom: 2rem;
}

.accounts-section h2 {
  margin-bottom: 1.5rem;
  color: #2d3748;
}

.accounts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.deployment-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.deployment-section h2 {
  margin-bottom: 2rem;
  color: #2d3748;
}

.recommendations-input {
  margin-bottom: 2rem;
}

.recommendations-input h3 {
  margin-bottom: 0.5rem;
  color: #2d3748;
}

.recommendations-input p {
  margin-bottom: 1rem;
  color: #718096;
}

.recommendations-textarea {
  width: 100%;
  min-height: 200px;
  padding: 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 0.875rem;
  resize: vertical;
  margin-bottom: 1rem;
}

.recommendations-textarea:focus {
  outline: none;
  border-color: #4299e1;
}

.previews-section {
  margin-bottom: 2rem;
}

.previews-section h3 {
  margin-bottom: 1.5rem;
  color: #2d3748;
}

.previews-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.preview-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  background: #f7fafc;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.preview-header h4 {
  margin: 0;
  color: #2d3748;
}

.objective {
  padding: 0.25rem 0.75rem;
  background: #bee3f8;
  color: #2c5282;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.preview-details {
  display: grid;
  gap: 1rem;
}

.targeting-info ul {
  margin: 0.5rem 0 0 1rem;
  padding: 0;
}

.targeting-info li {
  margin-bottom: 0.25rem;
  color: #4a5568;
}

.deployment-actions {
  text-align: center;
}

.results-section {
  margin-top: 2rem;
}

.results-section h3 {
  margin-bottom: 1.5rem;
  color: #2d3748;
}

.results-summary {
  display: flex;
  gap: 2rem;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f7fafc;
  border-radius: 8px;
}

.summary-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.summary-stat .label {
  font-size: 0.875rem;
  color: #718096;
}

.summary-stat .value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2d3748;
}

.summary-stat.success .value {
  color: #38a169;
}

.summary-stat.error .value {
  color: #e53e3e;
}

.results-list {
  display: grid;
  gap: 1rem;
}

.result-item {
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid #e2e8f0;
}

.result-item.success {
  background: #f0fff4;
  border-left-color: #38a169;
}

.result-item.error {
  background: #fff5f5;
  border-left-color: #e53e3e;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.result-header h4 {
  margin: 0;
  color: #2d3748;
}

.result-header .status {
  font-size: 0.875rem;
  font-weight: 600;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
}

.result-item.success .status {
  background: #c6f6d5;
  color: #22543d;
}

.result-item.error .status {
  background: #fed7d7;
  color: #c53030;
}

.performance-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.performance-section h2 {
  margin-bottom: 2rem;
  color: #2d3748;
}

.performance-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.performance-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  background: #f7fafc;
}

.performance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.performance-header h4 {
  margin: 0;
  color: #2d3748;
}

.performance-metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.metric .label {
  font-size: 0.875rem;
  color: #718096;
}

.metric .value {
  font-weight: 600;
  color: #2d3748;
}

.performance-loading {
  text-align: center;
  color: #718096;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #4299e1;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #3182ce;
}

.btn-secondary {
  background: #e2e8f0;
  color: #4a5568;
}

.btn-secondary:hover:not(:disabled) {
  background: #cbd5e0;
}

.btn-success {
  background: #48bb78;
  color: white;
}

.btn-success:hover:not(:disabled) {
  background: #38a169;
}

.btn-danger {
  background: #f56565;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #e53e3e;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.error-message {
  background: #fed7d7;
  color: #c53030;
  padding: 1rem;
  border-radius: 8px;
  margin-top: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.success-message {
  background: #c6f6d5;
  color: #22543d;
  padding: 1rem;
  border-radius: 8px;
  margin-top: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

@media (max-width: 768px) {
  .meta-ads-integration {
    padding: 1rem;
  }
  
  .header h1 {
    font-size: 2rem;
  }
  
  .status-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .actions {
    flex-direction: column;
  }
  
  .accounts-grid,
  .previews-grid,
  .performance-grid {
    grid-template-columns: 1fr;
  }
  
  .results-summary {
    flex-direction: column;
    gap: 1rem;
  }
  
  .performance-metrics {
    grid-template-columns: 1fr;
  }
}
</style>


