import { ref, computed, watch, onMounted } from 'vue'
import { useNotificationStore } from '../stores/notifications'
import { roleBasedApi } from '../services/api'
import { useDashboardData } from './useDashboardData'

// Types
interface SecurityAlert {
  id: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  title: string
  description: string
  timestamp: string
  status: 'open' | 'investigating' | 'resolved'
  affectedSystems: string[]
}

interface ComplianceStatus {
  framework: string
  status: 'compliant' | 'non-compliant' | 'pending'
  lastChecked: string
  score: number
  totalControls: number
  passedControls: number
  failedControls: number
  pendingControls: number
}

interface SecurityMetric {
  name: string
  value: number
  change: number
  target: number
  status: 'good' | 'warning' | 'critical'
}

interface VulnerabilityData {
  total: number
  critical: number
  high: number
  medium: number
  low: number
  patched: number
  patchedPercentage: number
}

interface AuditLog {
  id: string
  user: {
    name: string
    email: string
    avatar?: string
  }
  action: string
  resource: string
  timestamp: string
  ipAddress: string
  status: 'success' | 'failure'
}

export function useSecurityComplianceData() {
  // Initialize the base dashboard data composable
  const {
    isLoading,
    isRefreshing,
    refreshData: refreshBaseData
  } = useDashboardData({
    role: 'super_admin',
    autoRefresh: false,
    enableRealtime: true
  })

  const notificationStore = useNotificationStore()
  
  // State
  const securityAlerts = ref<SecurityAlert[]>([])
  const complianceStatuses = ref<ComplianceStatus[]>([])
  const securityMetrics = ref<SecurityMetric[]>([])
  const vulnerabilityData = ref<VulnerabilityData>({
    total: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    patched: 0,
    patchedPercentage: 0
  })
  const auditLogs = ref<AuditLog[]>([])
  const selectedTimeframe = ref('7d')
  const alertFilter = ref('all')
  const securityScore = ref(0)
  
  // Computed properties
  const filteredAlerts = computed(() => {
    if (alertFilter.value === 'all') {
      return securityAlerts.value
    }
    return securityAlerts.value.filter(alert => alert.severity === alertFilter.value)
  })
  
  const openAlertsCount = computed(() => {
    return securityAlerts.value.filter(alert => alert.status === 'open').length
  })
  
  const criticalAlertsCount = computed(() => {
    return securityAlerts.value.filter(alert => alert.severity === 'critical' && alert.status === 'open').length
  })
  
  const complianceScore = computed(() => {
    if (complianceStatuses.value.length === 0) return 0
    
    const totalScore = complianceStatuses.value.reduce((sum, status) => sum + status.score, 0)
    return Math.round(totalScore / complianceStatuses.value.length)
  })
  
  // Methods
  const fetchSecurityData = async () => {
    isLoading.value = true
    
    try {
      const response = await roleBasedApi.superAdmin.getSecurityAlerts()
      
      if (response.data && response.data.success) {
        const data = response.data.data
        
        // Update security alerts
        securityAlerts.value = data.alerts || []
        
        // Update compliance statuses
        complianceStatuses.value = data.compliance || []
        
        // Update security metrics
        securityMetrics.value = data.metrics || []
        
        // Update vulnerability data
        vulnerabilityData.value = data.vulnerabilities || {
          total: 0,
          critical: 0,
          high: 0,
          medium: 0,
          low: 0,
          patched: 0,
          patchedPercentage: 0
        }
        
        // Update audit logs
        auditLogs.value = data.auditLogs || []
        
        // Update security score
        securityScore.value = data.securityScore || 0
      }
    } catch (error) {
      console.error('Error fetching security data:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to load security and compliance data. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  const refreshData = async () => {
    await fetchSecurityData()
  }
  
  const updateAlertStatus = async (alertId: string, status: 'open' | 'investigating' | 'resolved') => {
    try {
      isLoading.value = true
      const response = await roleBasedApi.superAdmin.updateSecurityAlert(alertId, { status })
      
      if (response.data && response.data.success) {
        // Update local alert status
        const alertIndex = securityAlerts.value.findIndex(alert => alert.id === alertId)
        if (alertIndex !== -1) {
          securityAlerts.value[alertIndex].status = status
        }
        
        notificationStore.addNotification({
          title: 'Success',
          message: 'Alert status updated successfully',
          type: 'success',
          timeout: 3000
        })
      }
    } catch (error) {
      console.error('Error updating alert status:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to update alert status. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  const exportSecurityReport = async () => {
    try {
      isLoading.value = true
      const response = await roleBasedApi.superAdmin.exportSecurityReport(selectedTimeframe.value)
      
      if (response.data && response.data.success) {
        // Handle successful export (e.g., download file)
        const downloadUrl = response.data.data.downloadUrl
        
        // Create a temporary link to download the file
        const link = document.createElement('a')
        link.href = downloadUrl
        link.setAttribute('download', `security-report-${selectedTimeframe.value}.pdf`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        
        notificationStore.addNotification({
          title: 'Success',
          message: 'Security report exported successfully',
          type: 'success',
          timeout: 3000
        })
      }
    } catch (error) {
      console.error('Error exporting security report:', error)
      notificationStore.addNotification({
        title: 'Error',
        message: 'Failed to export security report. Please try again.',
        type: 'error',
        timeout: 5000
      })
    } finally {
      isLoading.value = false
    }
  }
  
  // Utility functions
  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'critical': return 'var(--danger)'
      case 'high': return 'var(--warning)'
      case 'medium': return 'var(--info)'
      case 'low': return 'var(--success)'
      default: return 'var(--primary)'
    }
  }
  
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'open': return 'var(--danger)'
      case 'investigating': return 'var(--warning)'
      case 'resolved': return 'var(--success)'
      default: return 'var(--primary)'
    }
  }
  
  const getComplianceStatusColor = (status: string): string => {
    switch (status) {
      case 'compliant': return 'var(--success)'
      case 'non-compliant': return 'var(--danger)'
      case 'pending': return 'var(--warning)'
      default: return 'var(--primary)'
    }
  }
  
  // Watch for timeframe changes to refresh data
  watch(selectedTimeframe, async () => {
    await fetchSecurityData()
  })
  
  // Lifecycle hooks
  onMounted(async () => {
    await fetchSecurityData()
  })
  
  return {
    // State
    isLoading,
    isRefreshing,
    securityAlerts,
    complianceStatuses,
    securityMetrics,
    vulnerabilityData,
    auditLogs,
    selectedTimeframe,
    alertFilter,
    securityScore,
    
    // Computed
    filteredAlerts,
    openAlertsCount,
    criticalAlertsCount,
    complianceScore,
    
    // Methods
    refreshData,
    updateAlertStatus,
    exportSecurityReport,
    
    // Utility functions
    getSeverityColor,
    getStatusColor,
    getComplianceStatusColor
  }
}
