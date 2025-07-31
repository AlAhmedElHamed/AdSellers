<template>
  <div class="meta-ads-connection">
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">
          <i class="fab fa-facebook-square text-primary me-2"></i>
          Meta Ads Integration
        </h3>
      </div>
      <div class="card-body">
        <!-- Connection Status -->
        <div v-if="connectionStatus" class="mb-4">
          <div class="d-flex align-items-center mb-3">
            <div class="status-indicator me-3">
              <i :class="statusIcon" :style="{ color: statusColor }"></i>
            </div>
            <div>
              <h5 class="mb-1">{{ statusTitle }}</h5>
              <p class="text-muted mb-0">{{ statusDescription }}</p>
            </div>
          </div>
        </div>

        <!-- Not Connected State -->
        <div v-if="!isConnected" class="text-center py-4">
          <div class="mb-4">
            <i class="fab fa-facebook-square fa-4x text-muted mb-3"></i>
            <h4>Connect Your Meta Ads Account</h4>
            <p class="text-muted">
              Connect your Meta Business account to create and manage Facebook and Instagram ad campaigns directly from AdSellers.
            </p>
          </div>
          
          <div class="benefits mb-4">
            <div class="row">
              <div class="col-md-4">
                <div class="benefit-item">
                  <i class="fas fa-rocket text-primary mb-2"></i>
                  <h6>Quick Campaign Creation</h6>
                  <small class="text-muted">Deploy AI-generated campaigns instantly</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="benefit-item">
                  <i class="fas fa-chart-line text-success mb-2"></i>
                  <h6>Real-time Performance</h6>
                  <small class="text-muted">Monitor campaign metrics in real-time</small>
                </div>
              </div>
              <div class="col-md-4">
                <div class="benefit-item">
                  <i class="fas fa-cogs text-info mb-2"></i>
                  <h6>Automated Optimization</h6>
                  <small class="text-muted">AI-powered campaign optimization</small>
                </div>
              </div>
            </div>
          </div>

          <button 
            @click="initializeConnection" 
            :disabled="isLoading"
            class="btn btn-primary btn-lg"
          >
            <i v-if="isLoading" class="fas fa-spinner fa-spin me-2"></i>
            <i v-else class="fab fa-facebook me-2"></i>
            {{ isLoading ? 'Connecting...' : 'Connect Meta Ads Account' }}
          </button>
        </div>

        <!-- Connected State -->
        <div v-else>
          <!-- Ad Account Selection -->
          <div v-if="!selectedAdAccount && adAccounts.length > 0" class="mb-4">
            <h5 class="mb-3">Select Ad Account</h5>
            <div class="row">
              <div 
                v-for="account in adAccounts" 
                :key="account.id"
                class="col-md-6 mb-3"
              >
                <div 
                  class="card account-card" 
                  :class="{ 'selected': selectedAccountId === account.id }"
                  @click="selectAdAccount(account)"
                  style="cursor: pointer;"
                >
                  <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                      <h6 class="card-title mb-0">{{ account.name }}</h6>
                      <span 
                        class="badge" 
                        :class="account.status === 'ACTIVE' ? 'bg-success' : 'bg-warning'"
                      >
                        {{ account.status }}
                      </span>
                    </div>
                    <p class="text-muted small mb-2">ID: {{ account.id }}</p>
                    <div class="account-details">
                      <div class="row text-center">
                        <div class="col-4">
                          <small class="text-muted d-block">Currency</small>
                          <strong>{{ account.currency }}</strong>
                        </div>
                        <div class="col-4">
                          <small class="text-muted d-block">Balance</small>
                          <strong>${{ formatCurrency(account.balance) }}</strong>
                        </div>
                        <div class="col-4">
                          <small class="text-muted d-block">Spent</small>
                          <strong>${{ formatCurrency(account.amountSpent) }}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="text-center mt-3" v-if="selectedAccountId">
              <button 
                @click="confirmAdAccount" 
                :disabled="isLoading"
                class="btn btn-success"
              >
                <i v-if="isLoading" class="fas fa-spinner fa-spin me-2"></i>
                Confirm Selection
              </button>
            </div>
          </div>

          <!-- Connected and Ready -->
          <div v-else-if="selectedAdAccount" class="connected-state">
            <div class="alert alert-success d-flex align-items-center">
              <i class="fas fa-check-circle me-3"></i>
              <div>
                <strong>Meta Ads Connected Successfully!</strong>
                <br>
                <small>Active Ad Account: {{ selectedAdAccount.name }} ({{ selectedAdAccount.id }})</small>
              </div>
            </div>

            <div class="row mt-4">
              <div class="col-md-6">
                <div class="card bg-light">
                  <div class="card-body text-center">
                    <i class="fas fa-bullhorn fa-2x text-primary mb-2"></i>
                    <h6>Ready to Deploy Campaigns</h6>
                    <p class="text-muted small mb-0">
                      Your AI-generated campaigns can now be deployed to Meta Ads
                    </p>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <div class="card bg-light">
                  <div class="card-body text-center">
                    <i class="fas fa-chart-bar fa-2x text-success mb-2"></i>
                    <h6>Performance Tracking</h6>
                    <p class="text-muted small mb-0">
                      Monitor your campaign performance in real-time
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-4 text-center">
              <button @click="testConnection" :disabled="isLoading" class="btn btn-outline-primary me-2">
                <i v-if="isLoading" class="fas fa-spinner fa-spin me-2"></i>
                <i v-else class="fas fa-plug me-2"></i>
                Test Connection
              </button>
              <button @click="disconnect" class="btn btn-outline-danger">
                <i class="fas fa-unlink me-2"></i>
                Disconnect
              </button>
            </div>
          </div>
        </div>

        <!-- Error State -->
        <div v-if="error" class="alert alert-danger mt-3">
          <i class="fas fa-exclamation-triangle me-2"></i>
          {{ error }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useToast } from 'vue-toastification';
import { metaAdsService } from '../services/metaAdsService';

const toast = useToast();

// Reactive state
const isLoading = ref(false);
const error = ref('');
const connectionStatus = ref(null);
const adAccounts = ref([]);
const selectedAccountId = ref('');
const selectedAdAccount = ref(null);

// Computed properties
const isConnected = computed(() => {
  return connectionStatus.value?.isConnected || false;
});

const statusIcon = computed(() => {
  if (!connectionStatus.value) return 'fas fa-circle text-muted';
  return connectionStatus.value.isConnected ? 'fas fa-check-circle' : 'fas fa-times-circle';
});

const statusColor = computed(() => {
  if (!connectionStatus.value) return '#6c757d';
  return connectionStatus.value.isConnected ? '#28a745' : '#dc3545';
});

const statusTitle = computed(() => {
  if (!connectionStatus.value) return 'Checking connection...';
  return connectionStatus.value.isConnected ? 'Connected' : 'Not Connected';
});

const statusDescription = computed(() => {
  if (!connectionStatus.value) return 'Please wait while we check your Meta Ads connection status.';
  if (connectionStatus.value.isConnected) {
    return connectionStatus.value.hasAdAccount 
      ? 'Your Meta Ads account is connected and ready to use.'
      : 'Connected to Meta Ads. Please select an ad account to continue.';
  }
  return 'Connect your Meta Ads account to start creating campaigns.';
});

// Methods
const checkConnectionStatus = async () => {
  try {
    isLoading.value = true;
    error.value = '';
    
    const response = await metaAdsService.getConnectionStatus();
    connectionStatus.value = response.status;
    
    if (response.status.isConnected) {
      await loadAdAccounts();
      
      if (response.status.hasAdAccount) {
        // Find and set the selected account
        const account = adAccounts.value.find(acc => acc.id === response.status.adAccountId);
        if (account) {
          selectedAdAccount.value = account;
        }
      }
    }
  } catch (err) {
    error.value = 'Failed to check connection status';
    console.error('Connection status error:', err);
  } finally {
    isLoading.value = false;
  }
};

const initializeConnection = async () => {
  try {
    isLoading.value = true;
    error.value = '';
    
    const response = await metaAdsService.initializeOAuth();
    
    if (response.oauthUrl) {
      // Open OAuth URL in a new window
      const popup = window.open(
        response.oauthUrl,
        'meta-oauth',
        'width=600,height=700,scrollbars=yes,resizable=yes'
      );
      
      // Listen for the popup to close
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          // Check connection status after OAuth
          setTimeout(() => {
            checkConnectionStatus();
          }, 1000);
        }
      }, 1000);
    }
  } catch (err) {
    error.value = 'Failed to initialize Meta Ads connection';
    console.error('OAuth initialization error:', err);
  } finally {
    isLoading.value = false;
  }
};

const loadAdAccounts = async () => {
  try {
    const response = await metaAdsService.getAdAccounts();
    adAccounts.value = response.accounts || [];
  } catch (err) {
    error.value = 'Failed to load ad accounts';
    console.error('Ad accounts error:', err);
  }
};

const selectAdAccount = (account: any) => {
  selectedAccountId.value = account.id;
};

const confirmAdAccount = async () => {
  try {
    isLoading.value = true;
    error.value = '';
    
    await metaAdsService.setAdAccount(selectedAccountId.value);
    
    const account = adAccounts.value.find(acc => acc.id === selectedAccountId.value);
    selectedAdAccount.value = account;
    
    toast.success('Ad account selected successfully!');
  } catch (err) {
    error.value = 'Failed to set ad account';
    console.error('Set ad account error:', err);
  } finally {
    isLoading.value = false;
  }
};

const testConnection = async () => {
  try {
    isLoading.value = true;
    error.value = '';
    
    await metaAdsService.testConnection();
    toast.success('Meta Ads connection is working properly!');
  } catch (err) {
    error.value = 'Connection test failed';
    toast.error('Meta Ads connection test failed');
    console.error('Connection test error:', err);
  } finally {
    isLoading.value = false;
  }
};

const disconnect = async () => {
  try {
    isLoading.value = true;
    error.value = '';
    
    await metaAdsService.disconnect();
    
    // Reset state
    connectionStatus.value = { isConnected: false, hasAdAccount: false };
    adAccounts.value = [];
    selectedAccountId.value = '';
    selectedAdAccount.value = null;
    
    toast.success('Meta Ads account disconnected successfully!');
  } catch (err) {
    error.value = 'Failed to disconnect account';
    console.error('Disconnect error:', err);
  } finally {
    isLoading.value = false;
  }
};

const formatCurrency = (amount: string | number) => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return (num / 100).toFixed(2);
};

// Lifecycle
onMounted(() => {
  checkConnectionStatus();
});
</script>

<style scoped>
.meta-ads-connection {
  max-width: 800px;
  margin: 0 auto;
}

.status-indicator {
  font-size: 1.5rem;
}

.benefit-item {
  text-align: center;
  padding: 1rem;
}

.benefit-item i {
  font-size: 2rem;
}

.account-card {
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.account-card:hover {
  border-color: #007bff;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.account-card.selected {
  border-color: #28a745;
  background-color: #f8f9fa;
}

.connected-state {
  animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-title {
  color: #495057;
  font-weight: 600;
}

.btn-lg {
  padding: 0.75rem 2rem;
  font-size: 1.1rem;
}

.alert {
  border-radius: 8px;
}

.bg-light {
  background-color: #f8f9fa !important;
}
</style>


