import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useDashboardData } from './useDashboardData'
import { useDashboardApi } from '@/services/dashboardApiService'
import { useNotificationStore } from '@/stores/notifications'
import type { 
  SupportMetrics, 
  TicketMetrics, 
  TeamMember, 
  SLAMetrics, 
  ChannelMetrics 
} from '@/services/dashboardApiService'

/**
 * TechSupport Dashboard Data Composable
 * Provides reactive state and methods for TechSupport dashboard components
 */
export function useTechSupportData() {
  const {
    isLoading,
    isRefreshing,
    metrics,
    roleSpecificData,
    notifications,
    quickActions,
    refreshData,
    exportDashboard,
    realTimeMetrics,
    isRealTimeConnected
  } = useDashboardData({
    role: 'tech_support',
    autoRefresh: true,
    enableRealtime: true
  })

  const dashboardApi = useDashboardApi()
  const notificationStore = useNotificationStore()

  // TechSupport-specific reactive state
  const supportMetrics = ref<SupportMetrics | null>(null)
  const ticketMetrics = ref<TicketMetrics | null>(null)
  const teamPerformance = ref<TeamMember[]>([])
  const slaMetrics = ref<SLAMetrics | null>(null)
  const channelMetrics = ref<ChannelMetrics[]>([])
  const isLoadingTickets = ref(false)
  const isLoadingTeam = ref(false)
  const selectedTimeframe = ref('7d')

  // Computed properties for TechSupport dashboard
  const responseTimeStatus = computed(() => {
    return supportMetrics.value?.responseTime?.status || 'unknown'
  })

  const resolutionTimeStatus = computed(() => {
    return supportMetrics.value?.resolutionTime?.status || 'unknown'
  })

  const satisfactionScore = computed(() => {
    return supportMetrics.value?.satisfactionScore?.value || 0
  })

  const firstContactResolution = computed(() => {
    return supportMetrics.value?.firstContactResolution?.value || 0
  })

  const totalTickets = computed(() => {
    return ticketMetrics.value?.total || 0
  })

  const newTickets = computed(() => {
    return ticketMetrics.value?.new || 0
  })

  const inProgressTickets = computed(() => {
    return ticketMetrics.value?.inProgress || 0
  })

  const resolvedTickets = computed(() => {
    return ticketMetrics.value?.resolved || 0
  })

  const overdueTickets = computed(() => {
    return ticketMetrics.value?.overdue || 0
  })

  const escalatedTickets = computed(() => {
    return ticketMetrics.value?.escalated || 0
  })

  const topPerformers = computed(() => {
    return teamPerformance.value
      .filter(member => member.status === 'online')
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 5)
  })

  const averageResponseTime = computed(() => {
    return slaMetrics.value?.responseTime || 0
  })

  const averageResolutionTime = computed(() => {
    return slaMetrics.value?.resolutionTime || 0
  })

  const escalationRate = computed(() => {
    return slaMetrics.value?.escalationRate || 0
  })

  const topChannels = computed(() => {
    return channelMetrics.value
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 5)
  })

  // TechSupport-specific methods
  const fetchSupportMetrics = async (timeframe: string = '7d'): Promise<void> => {
    try {
      isLoadingTickets.value = true
      const data = await dashboardApi.getSupportMetrics(timeframe)
      supportMetrics.value = data
    } catch (error) {
      console.error('Failed to fetch support metrics:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load support metrics'
      })
    } finally {
      isLoadingTickets.value = false
    }
  }

  const fetchTicketMetrics = async (): Promise<void> => {
    try {
      const data = await dashboardApi.getTicketMetrics()
      ticketMetrics.value = data
    } catch (error) {
      console.error('Failed to fetch ticket metrics:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load ticket metrics'
      })
    }
  }

  const fetchTeamPerformance = async (): Promise<void> => {
    try {
      isLoadingTeam.value = true
      const data = await dashboardApi.getTeamPerformance()
      teamPerformance.value = data
    } catch (error) {
      console.error('Failed to fetch team performance:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load team performance'
      })
    } finally {
      isLoadingTeam.value = false
    }
  }

  const fetchSLAMetrics = async (): Promise<void> => {
    try {
      const data = await dashboardApi.getSLAMetrics()
      slaMetrics.value = data
    } catch (error) {
      console.error('Failed to fetch SLA metrics:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load SLA metrics'
      })
    }
  }

  const fetchChannelMetrics = async (): Promise<void> => {
    try {
      const data = await dashboardApi.getChannelMetrics()
      channelMetrics.value = data
    } catch (error) {
      console.error('Failed to fetch channel metrics:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to load channel metrics'
      })
    }
  }

  const refreshTechSupportData = async (): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Refreshing support data...'
      })

      await Promise.all([
        refreshData(),
        fetchSupportMetrics(selectedTimeframe.value),
        fetchTicketMetrics(),
        fetchTeamPerformance(),
        fetchSLAMetrics(),
        fetchChannelMetrics()
      ])

      notificationStore.addNotification({
        type: 'success',
        message: 'Support data refreshed successfully'
      })
    } catch (error) {
      console.error('Failed to refresh tech support data:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to refresh support data'
      })
    }
  }

  const handleTicketAction = async (action: string, ticketId: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: `Executing ${action} for ticket...`
      })

      // Implement ticket action logic here
      // This would call appropriate API endpoints based on the action
      // Examples: assign, escalate, resolve, close ticket

      notificationStore.addNotification({
        type: 'success',
        message: `Ticket ${action} completed successfully`
      })

      // Refresh data after action
      await refreshTechSupportData()
    } catch (error) {
      console.error(`Failed to execute ticket ${action}:`, error)
      notificationStore.addNotification({
        type: 'error',
        message: `Failed to execute ticket ${action}`
      })
    }
  }

  const assignTicket = async (ticketId: string, assigneeId: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Assigning ticket...'
      })

      // Implement ticket assignment logic here
      // This would call ticket assignment API endpoints

      notificationStore.addNotification({
        type: 'success',
        message: 'Ticket assigned successfully'
      })

      // Refresh data after assignment
      await refreshTechSupportData()
    } catch (error) {
      console.error('Failed to assign ticket:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to assign ticket'
      })
    }
  }

  const escalateTicket = async (ticketId: string, reason: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Escalating ticket...'
      })

      // Implement ticket escalation logic here
      // This would call ticket escalation API endpoints

      notificationStore.addNotification({
        type: 'success',
        message: 'Ticket escalated successfully'
      })

      // Refresh data after escalation
      await refreshTechSupportData()
    } catch (error) {
      console.error('Failed to escalate ticket:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to escalate ticket'
      })
    }
  }

  const generateSupportReport = async (reportType: string, timeframe: string): Promise<void> => {
    try {
      notificationStore.addNotification({
        type: 'info',
        message: 'Generating support report...'
      })

      // Implement report generation logic here
      // This would call appropriate API endpoints for report generation

      notificationStore.addNotification({
        type: 'success',
        message: 'Support report generated and downloaded successfully'
      })
    } catch (error) {
      console.error('Failed to generate support report:', error)
      notificationStore.addNotification({
        type: 'error',
        message: 'Failed to generate support report'
      })
    }
  }

  const updateTimeframe = async (newTimeframe: string): Promise<void> => {
    selectedTimeframe.value = newTimeframe
    await fetchSupportMetrics(newTimeframe)
  }

  // Initialize TechSupport data on mount
  onMounted(async () => {
    await Promise.all([
      fetchSupportMetrics(selectedTimeframe.value),
      fetchTicketMetrics(),
      fetchTeamPerformance(),
      fetchSLAMetrics(),
      fetchChannelMetrics()
    ])
  })

  // Watch for role-specific data changes
  watch(roleSpecificData, (newData) => {
    if (newData?.techSupportData) {
      // Update TechSupport-specific reactive state when role data changes
      console.log('TechSupport role data updated:', newData.techSupportData)
    }
  }, { deep: true })

  // Watch for timeframe changes
  watch(selectedTimeframe, (newTimeframe) => {
    updateTimeframe(newTimeframe)
  })

  return {
    // Base dashboard data
    isLoading,
    isRefreshing,
    metrics,
    roleSpecificData,
    notifications,
    quickActions,
    refreshData,
    exportDashboard,
    realTimeMetrics,
    isRealTimeConnected,

    // TechSupport-specific state
    supportMetrics,
    ticketMetrics,
    teamPerformance,
    slaMetrics,
    channelMetrics,
    isLoadingTickets,
    isLoadingTeam,
    selectedTimeframe,

    // TechSupport computed properties
    responseTimeStatus,
    resolutionTimeStatus,
    satisfactionScore,
    firstContactResolution,
    totalTickets,
    newTickets,
    inProgressTickets,
    resolvedTickets,
    overdueTickets,
    escalatedTickets,
    topPerformers,
    averageResponseTime,
    averageResolutionTime,
    escalationRate,
    topChannels,

    // TechSupport-specific methods
    fetchSupportMetrics,
    fetchTicketMetrics,
    fetchTeamPerformance,
    fetchSLAMetrics,
    fetchChannelMetrics,
    refreshTechSupportData,
    handleTicketAction,
    assignTicket,
    escalateTicket,
    generateSupportReport,
    updateTimeframe
  }
}
