<template>
  <footer class="media-buyer-footer">
    <div class="footer-container">
      <!-- Main Footer Content -->
      <div class="footer-main">
        <!-- Company Info -->
        <div class="footer-section">
          <div class="footer-brand">
            <img src="@/assets/logo.svg" alt="AdSellers" class="footer-logo" />
            <span class="footer-brand-text">AdSellers</span>
          </div>
          <p class="footer-description">
            Empowering media buyers with advanced tools and insights for successful advertising campaigns.
          </p>
          <div class="footer-version">
            <span class="version-info">v{{ version }} ({{ buildNumber }})</span>
          </div>
        </div>

        <!-- Performance Metrics -->
        <div class="footer-section">
          <h4 class="footer-title">Performance Overview</h4>
          <div class="footer-metrics">
            <div class="metric-item">
              <CIcon icon="cilTask" class="metric-icon" />
              <div class="metric-content">
                <span class="metric-value">{{ activeCampaigns }}</span>
                <span class="metric-label">Active Campaigns</span>
              </div>
            </div>
            <div class="metric-item">
              <CIcon icon="cilDollar" class="metric-icon" />
              <div class="metric-content">
                <span class="metric-value">${{ totalSpend }}</span>
                <span class="metric-label">Total Spend Today</span>
              </div>
            </div>
            <div class="metric-item">
              <CIcon icon="cilChart" class="metric-icon" />
              <div class="metric-content">
                <span class="metric-value">{{ averageCtr }}%</span>
                <span class="metric-label">Average CTR</span>
              </div>
            </div>
            <div class="metric-item">
              <CIcon icon="cilTarget" class="metric-icon" />
              <div class="metric-content">
                <span class="metric-value">{{ conversions }}</span>
                <span class="metric-label">Conversions Today</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="footer-section">
          <h4 class="footer-title">Quick Links</h4>
          <div class="footer-links">
            <router-link to="/media-buyer/tools/keyword-planner" class="footer-link">
              <CIcon icon="cilTag" />
              Keyword Planner
            </router-link>
            <router-link to="/media-buyer/optimization/recommendations" class="footer-link">
              <CIcon icon="cilLightbulb" />
              Optimization Tips
            </router-link>
            <router-link to="/media-buyer/reports/performance" class="footer-link">
              <CIcon icon="cilDescription" />
              Performance Reports
            </router-link>
            <router-link to="/media-buyer/tools/bid-calculator" class="footer-link">
              <CIcon icon="cilCalculator" />
              Bid Calculator
            </router-link>
          </div>
        </div>

        <!-- Account Actions -->
        <div class="footer-section">
          <h4 class="footer-title">Account</h4>
          <div class="footer-actions">
            <button 
              @click="exportCampaignData" 
              class="footer-action-btn"
              :disabled="isExporting"
            >
              <CIcon icon="cilCloudDownload" />
              <span>{{ isExporting ? 'Exporting...' : 'Export Campaign Data' }}</span>
            </button>
            <button 
              @click="downloadReports" 
              class="footer-action-btn"
              :disabled="isDownloading"
            >
              <CIcon icon="cilDescription" />
              <span>{{ isDownloading ? 'Preparing...' : 'Download Reports' }}</span>
            </button>
            <button 
              @click="openBulkEditor" 
              class="footer-action-btn"
            >
              <CIcon icon="cilSpreadsheet" />
              <span>Bulk Editor</span>
            </button>
            <button 
              @click="scheduleReport" 
              class="footer-action-btn"
            >
              <CIcon icon="cilCalendar" />
              <span>Schedule Report</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Footer Bottom -->
      <div class="footer-bottom">
        <div class="footer-bottom-left">
          <span class="copyright">
            © {{ currentYear }} AdSellers. All rights reserved.
          </span>
          <div class="footer-status">
            <span class="status-indicator" :class="systemStatus"></span>
            <span class="status-text">System {{ systemStatus }}</span>
          </div>
        </div>
        
        <div class="footer-bottom-right">
          <div class="footer-stats">
            <span class="stat-item">
              <CIcon icon="cilClock" />
              Last sync: {{ lastSyncTime }}
            </span>
            <span class="stat-item">
              <CIcon icon="cilWifi" />
              API Status: {{ apiStatus }}
            </span>
          </div>
          
          <div class="footer-legal">
            <a href="/privacy" class="legal-link">Privacy Policy</a>
            <a href="/terms" class="legal-link">Terms of Service</a>
            <a href="/support" class="legal-link">Support</a>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { CIcon } from '@coreui/icons-vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// Reactive state
const isExporting = ref(false)
const isDownloading = ref(false)
const lastSyncTime = ref('2 min ago')
const apiStatus = ref('Online')
const systemStatus = ref('operational')

// Mock performance data (in real app, this would come from a store or API)
const activeCampaigns = ref(12)
const totalSpend = ref('2,450')
const averageCtr = ref('3.2')
const conversions = ref(47)

// Computed properties
const currentYear = computed(() => new Date().getFullYear())
const version = computed(() => '2.1.0')
const buildNumber = computed(() => '20241201')

// Methods
const exportCampaignData = async () => {
  isExporting.value = true
  try {
    // Simulate export process
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // In real implementation, this would trigger a download
    console.log('Exporting campaign data...')
    
    // Show success message or trigger download
    alert('Campaign data exported successfully!')
  } catch (error) {
    console.error('Export failed:', error)
    alert('Export failed. Please try again.')
  } finally {
    isExporting.value = false
  }
}

const downloadReports = async () => {
  isDownloading.value = true
  try {
    // Simulate report preparation
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // In real implementation, this would trigger a download
    console.log('Preparing reports...')
    
    // Show success message or trigger download
    alert('Reports prepared successfully!')
  } catch (error) {
    console.error('Download failed:', error)
    alert('Download failed. Please try again.')
  } finally {
    isDownloading.value = false
  }
}

const openBulkEditor = () => {
  router.push('/media-buyer/tools/bulk-editor')
}

const scheduleReport = () => {
  router.push('/media-buyer/reports/schedule')
}

// Simulate real-time updates
const updateMetrics = () => {
  // Update last sync time
  const now = new Date()
  const minutes = Math.floor(Math.random() * 5) + 1
  lastSyncTime.value = `${minutes} min ago`
  
  // Randomly update some metrics to simulate real-time data
  if (Math.random() > 0.7) {
    totalSpend.value = (parseFloat(totalSpend.value.replace(',', '')) + Math.floor(Math.random() * 100)).toLocaleString()
  }
  
  if (Math.random() > 0.8) {
    conversions.value += Math.floor(Math.random() * 3)
  }
  
  if (Math.random() > 0.9) {
    averageCtr.value = (parseFloat(averageCtr.value) + (Math.random() - 0.5) * 0.1).toFixed(1)
  }
}

// Lifecycle
onMounted(() => {
  // Update metrics every 30 seconds
  const interval = setInterval(updateMetrics, 30000)
  
  // Cleanup on unmount
  return () => clearInterval(interval)
})
</script>

<style scoped>
.media-buyer-footer {
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  color: white;
  margin-top: auto;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem 1rem;
}

.footer-main {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.footer-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.footer-logo {
  height: 28px;
  width: auto;
}

.footer-brand-text {
  font-size: 1.25rem;
  font-weight: 600;
}

.footer-description {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.875rem;
  line-height: 1.5;
  margin: 0;
}

.footer-version {
  margin-top: 0.5rem;
}

.version-info {
  background: rgba(255, 255, 255, 0.1);
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-family: monospace;
}

.footer-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.75rem 0;
  color: #ecf0f1;
}

.footer-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.metric-icon {
  width: 20px;
  height: 20px;
  color: #3498db;
  flex-shrink: 0;
}

.metric-content {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.metric-value {
  font-size: 1.1rem;
  font-weight: 600;
  color: white;
  line-height: 1.2;
}

.metric-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.2;
}

.footer-links {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.footer-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-size: 0.875rem;
  padding: 0.5rem;
  border-radius: 0.25rem;
  transition: all 0.2s ease;
}

.footer-link:hover {
  color: white;
  background: rgba(255, 255, 255, 0.1);
  text-decoration: none;
  transform: translateX(4px);
}

.footer-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.footer-action-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: rgba(52, 152, 219, 0.2);
  border: 1px solid rgba(52, 152, 219, 0.3);
  border-radius: 0.5rem;
  color: white;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.footer-action-btn:hover:not(:disabled) {
  background: rgba(52, 152, 219, 0.3);
  border-color: rgba(52, 152, 219, 0.5);
  transform: translateY(-1px);
}

.footer-action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  flex-wrap: wrap;
  gap: 1rem;
}

.footer-bottom-left {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.copyright {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.875rem;
}

.footer-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #27ae60;
}

.status-indicator.warning {
  background: #f39c12;
}

.status-indicator.error {
  background: #e74c3c;
}

.status-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.875rem;
}

.footer-bottom-right {
  display: flex;
  align-items: center;
  gap: 2rem;
  flex-wrap: wrap;
}

.footer-stats {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.8rem;
}

.footer-legal {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.legal-link {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  font-size: 0.875rem;
  transition: color 0.2s ease;
}

.legal-link:hover {
  color: white;
  text-decoration: none;
}

/* Responsive design */
@media (max-width: 768px) {
  .footer-container {
    padding: 1.5rem 1rem 1rem;
  }
  
  .footer-main {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .footer-metrics {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .footer-bottom-right {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .footer-stats {
    flex-direction: column;
    gap: 0.5rem;
  }
}

@media (max-width: 480px) {
  .footer-metrics {
    grid-template-columns: 1fr;
  }
  
  .metric-item {
    padding: 0.5rem;
  }
  
  .footer-legal {
    flex-direction: column;
    gap: 0.5rem;
  }
}

/* Animation for metric updates */
.metric-value {
  transition: all 0.3s ease;
}

.metric-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-1px);
}

/* Dark mode adjustments */
@media (prefers-color-scheme: dark) {
  .footer-action-btn {
    background: rgba(52, 152, 219, 0.15);
    border-color: rgba(52, 152, 219, 0.25);
  }
  
  .metric-item {
    background: rgba(255, 255, 255, 0.03);
    border-color: rgba(255, 255, 255, 0.08);
  }
}
</style>


