import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types/auth'
import DashboardApiService from '@/services/dashboardApiService'
import { teamService } from '@/services/teamService'
import { financialService } from '@/services/financialService'
import { campaignService } from '@/services/campaignService'

export interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  department: string
  avatar?: string
  status: 'active' | 'inactive' | 'pending'
  joinDate: Date
  lastActive: Date
  permissions: string[]
}

export interface TeamPerformance {
  totalMembers: number
  activeMembers: number
  averagePerformance: number
  topPerformers: TeamMember[]
  departmentBreakdown: Record<string, number>
  performanceTrend: number[]
}

export interface ClientData {
  id: string
  name: string
  email: string
  company: string
  status: 'active' | 'inactive' | 'pending'
  totalSpend: number
  activeCampaigns: number
  lastContact: Date
  assignedTo: string
  satisfaction: number
}

export interface FinancialData {
  totalRevenue: number
  monthlyRevenue: number
  expenses: number
  profit: number
  profitMargin: number
  outstandingInvoices: number
  recentTransactions: any[]
  budgetUtilization: number
}

export interface CampaignStrategy {
  id: string
  name: string
  status: 'draft' | 'active' | 'paused' | 'completed'
  budget: number
  spent: number
  performance: number
  startDate: Date
  endDate: Date
  platforms: string[]
  objectives: string[]
}

export const useAgencyStore = defineStore('agency', () => {
  // State
  const teamMembers = ref<TeamMember[]>([])
  const teamPerformance = ref<TeamPerformance | null>(null)
  const clients = ref<ClientData[]>([])
  const financialData = ref<FinancialData | null>(null)
  const campaignStrategies = ref<CampaignStrategy[]>([])
  const aiInsights = ref<any[]>([])
  const isLoading = ref(false)
  const lastUpdated = ref<Date | null>(null)

  // Computed
  const activeTeamMembers = computed(() => 
    teamMembers.value.filter(member => member.status === 'active')
  )
  
  const pendingTeamMembers = computed(() => 
    teamMembers.value.filter(member => member.status === 'pending')
  )
  
  const activeClients = computed(() => 
    clients.value.filter(client => client.status === 'active')
  )
  
  const totalClientSpend = computed(() => 
    clients.value.reduce((total, client) => total + client.totalSpend, 0)
  )
  
  const activeCampaigns = computed(() => 
    campaignStrategies.value.filter(campaign => campaign.status === 'active')
  )
  
  const totalCampaignBudget = computed(() => 
    campaignStrategies.value.reduce((total, campaign) => total + campaign.budget, 0)
  )
  
  const totalCampaignSpent = computed(() => 
    campaignStrategies.value.reduce((total, campaign) => total + campaign.spent, 0)
  )
  
  const averageCampaignPerformance = computed(() => {
    if (campaignStrategies.value.length === 0) return 0
    const total = campaignStrategies.value.reduce((sum, campaign) => sum + campaign.performance, 0)
    return total / campaignStrategies.value.length
  })
  
  const departmentDistribution = computed(() => {
    const distribution: Record<string, number> = {}
    teamMembers.value.forEach(member => {
      distribution[member.department] = (distribution[member.department] || 0) + 1
    })
    return distribution
  })

  // Actions
  const fetchTeamMembers = async () => {
    try {
      isLoading.value = true
      const response = await teamService.getMembers("")
      teamMembers.value = response
    } catch (error) {
      console.error('Failed to fetch team members:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchTeamPerformance = async () => {
    try {
      const dashboardApi = new DashboardApiService()
      const response = await dashboardApi.getTeamPerformance()
      teamPerformance.value = response
    } catch (error) {
      console.error('Failed to fetch team performance:', error)
      throw error
    }
  }

  const fetchClients = async () => {
    try {
      isLoading.value = true
      const dashboardApi = new DashboardApiService()
      const response = await dashboardApi.getClients()
      clients.value = response.data
    } catch (error) {
      console.error('Failed to fetch clients:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchFinancialData = async () => {
    try {
      const response = await financialService.getAgencyFinancials()
      financialData.value = response.data
    } catch (error) {
      console.error('Failed to fetch financial data:', error)
      throw error
    }
  }

  const fetchCampaignStrategies = async () => {
    try {
      const response = await campaignService.getCampaignStrategies()
      campaignStrategies.value = response.data
    } catch (error) {
      console.error('Failed to fetch campaign strategies:', error)
      throw error
    }
  }

  const fetchAIInsights = async () => {
    try {
      const dashboardApi = new DashboardApiService()
      const response = await dashboardApi.getAIInsights()
      aiInsights.value = response.data
    } catch (error) {
      console.error('Failed to fetch AI insights:', error)
      throw error
    }
  }

  const addTeamMember = async (memberData: Partial<TeamMember>) => {
    try {
      const response = await teamService.addTeamMember("", memberData)
      teamMembers.value.push(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to add team member:', error)
      throw error
    }
  }

  const updateTeamMember = async (memberId: string, updates: Partial<TeamMember>) => {
    try {
      const response = await teamService.updateMember("", memberId, updates)
      const index = teamMembers.value.findIndex(m => m.id === memberId)
      if (index !== -1) {
        teamMembers.value[index] = response
      }
      return response
    } catch (error) {
      console.error('Failed to update team member:', error)
      throw error
    }
  }

  const removeTeamMember = async (memberId: string) => {
    try {
      await teamService.removeMember("", memberId)
      teamMembers.value = teamMembers.value.filter(m => m.id !== memberId)
    } catch (error) {
      console.error('Failed to remove team member:', error)
      throw error
    }
  }

  const addClient = async (clientData: Partial<ClientData>) => {
    try {
      const dashboardApi = new DashboardApiService()
      const response = await dashboardApi.addClient(clientData)
      clients.value.push(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to add client:', error)
      throw error
    }
  }

  const updateClient = async (clientId: string, updates: Partial<ClientData>) => {
    try {
      const dashboardApi = new DashboardApiService()
      const response = await dashboardApi.updateClient(clientId, updates)
      const index = clients.value.findIndex(c => c.id === clientId)
      if (index !== -1) {
        clients.value[index] = { ...clients.value[index], ...response.data }
      }
      return response.data
    } catch (error) {
      console.error('Failed to update client:', error)
      throw error
    }
  }

  const createCampaignStrategy = async (strategyData: any) => {
    try {
      const response = await campaignService.createCampaignStrategy(strategyData)
      campaignStrategies.value.push(response.data)
      return response.data
    } catch (error) {
      console.error('Failed to create campaign strategy:', error)
      throw error
    }
  }

  const updateCampaignStrategy = async (strategyId: string, updates: any) => {
    try {
      const response = await campaignService.updateCampaignStrategy(strategyId, updates)
      const index = campaignStrategies.value.findIndex(s => s.id === strategyId)
      if (index !== -1) {
        campaignStrategies.value[index] = response.data
      }
      return response.data
    } catch (error) {
      console.error('Failed to update campaign strategy:', error)
      throw error
    }
  }

  const initializeDashboard = async () => {
    try {
      isLoading.value = true
      await Promise.all([
        fetchTeamMembers(),
        fetchTeamPerformance(),
        fetchClients(),
        fetchFinancialData(),
        fetchCampaignStrategies(),
        fetchAIInsights()
      ])
      lastUpdated.value = new Date()
    } catch (error) {
      console.error('Failed to initialize agency dashboard:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const refreshData = async () => {
    await initializeDashboard()
  }

  return {
    // State
    teamMembers: readonly(teamMembers),
    teamPerformance: readonly(teamPerformance),
    clients: readonly(clients),
    financialData: readonly(financialData),
    campaignStrategies: readonly(campaignStrategies),
    aiInsights: readonly(aiInsights),
    isLoading: readonly(isLoading),
    lastUpdated: readonly(lastUpdated),
    
    // Computed
    activeTeamMembers,
    pendingTeamMembers,
    activeClients,
    totalClientSpend,
    activeCampaigns,
    totalCampaignBudget,
    totalCampaignSpent,
    averageCampaignPerformance,
    departmentDistribution,
    
    // Actions
    fetchTeamMembers,
    fetchTeamPerformance,
    fetchClients,
    fetchFinancialData,
    fetchCampaignStrategies,
    fetchAIInsights,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    addClient,
    updateClient,
    createCampaignStrategy,
    updateCampaignStrategy,
    initializeDashboard,
    refreshData
  }
})


