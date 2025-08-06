import { apiClient } from '@/plugins/api'
import type { User } from '@/types/auth'

export interface Team {
  id: string
  name: string
  slug: string
  description?: string
  logo?: string
  website?: string
  industry?: string
  size?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise'
  plan: 'free' | 'pro' | 'business' | 'enterprise'
  status: 'active' | 'suspended' | 'trial'
  settings: TeamSettings
  createdAt: Date
  updatedAt: Date
  ownerId: string
  memberCount: number
  maxMembers: number
}

export interface TeamSettings {
  allowInvitations: boolean
  requireApproval: boolean
  defaultRole: TeamRole
  allowGuestAccess: boolean
  dataRetentionDays: number
  twoFactorRequired: boolean
  ipWhitelist?: string[]
  allowedDomains?: string[]
  branding: {
    primaryColor?: string
    logo?: string
    customDomain?: string
  }
  integrations: {
    slack?: boolean
    discord?: boolean
    webhook?: string
  }
}

export interface TeamMember {
  id: string
  userId: string
  teamId: string
  user: User
  role: TeamRole
  permissions: TeamPermission[]
  status: 'active' | 'invited' | 'suspended'
  joinedAt: Date
  invitedAt?: Date
  invitedBy?: string
  lastActiveAt?: Date
}

export type TeamRole = 'owner' | 'admin' | 'manager' | 'member' | 'viewer' | 'guest'

export type TeamPermission = 
  | 'campaigns.create' | 'campaigns.edit' | 'campaigns.delete' | 'campaigns.view'
  | 'leads.create' | 'leads.edit' | 'leads.delete' | 'leads.view' | 'leads.export'
  | 'analytics.view' | 'analytics.export'
  | 'team.invite' | 'team.manage' | 'team.settings'
  | 'billing.view' | 'billing.manage'
  | 'integrations.manage'

export interface TeamInvitation {
  id: string
  teamId: string
  email: string
  role: TeamRole
  permissions: TeamPermission[]
  status: 'pending' | 'accepted' | 'declined' | 'expired'
  invitedBy: string
  invitedAt: Date
  expiresAt: Date
  acceptedAt?: Date
  token: string
}

export interface TeamActivity {
  id: string
  teamId: string
  userId: string
  user: User
  type: 'member_joined' | 'member_left' | 'member_role_changed' | 'settings_updated' | 'campaign_created' | 'lead_generated'
  description: string
  metadata?: Record<string, any>
  timestamp: Date
}

export interface CreateTeamRequest {
  name: string
  slug?: string
  description?: string
  industry?: string
  size?: Team['size']
  website?: string
}

export interface UpdateTeamRequest {
  name?: string
  description?: string
  industry?: string
  size?: Team['size']
  website?: string
  settings?: Partial<TeamSettings>
}

export interface InviteMemberRequest {
  email: string
  role: TeamRole
  permissions?: TeamPermission[]
  message?: string
}

export interface UpdateMemberRequest {
  role?: TeamRole
  permissions?: TeamPermission[]
  status?: TeamMember['status']
}

class TeamService {
  // Team Management
  async getTeams(): Promise<Team[]> {
    const response = await apiClient.get('/api/v1/teams')
    return response.data.map((team: any) => ({
      ...team,
      createdAt: new Date(team.createdAt),
      updatedAt: new Date(team.updatedAt)
    }))
  }

  async getTeam(teamId: string): Promise<Team> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}`)
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  async createTeam(data: CreateTeamRequest): Promise<Team> {
    const response = await apiClient.post('/api/v1/teams', data)
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  async updateTeam(teamId: string, data: UpdateTeamRequest): Promise<Team> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}`, data)
    return {
      ...response.data,
      createdAt: new Date(response.data.createdAt),
      updatedAt: new Date(response.data.updatedAt)
    }
  }

  async deleteTeam(teamId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}`)
  }

  async uploadTeamLogo(teamId: string, file: File): Promise<{ logo: string }> {
    const formData = new FormData()
    formData.append('logo', file)
    
    const response = await apiClient.post(`/api/v1/teams/${teamId}/logo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  }

  async removeTeamLogo(teamId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/logo`)
  }

  // Team Members
  async getMembers(teamId: string): Promise<TeamMember[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/members`)
    return response.data.map((member: any) => ({
      ...member,
      joinedAt: new Date(member.joinedAt),
      invitedAt: member.invitedAt ? new Date(member.invitedAt) : undefined,
      lastActiveAt: member.lastActiveAt ? new Date(member.lastActiveAt) : undefined
    }))
  }

  async getMember(teamId: string, userId: string): Promise<TeamMember> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/members/${userId}`)
    return {
      ...response.data,
      joinedAt: new Date(response.data.joinedAt),
      invitedAt: response.data.invitedAt ? new Date(response.data.invitedAt) : undefined,
      lastActiveAt: response.data.lastActiveAt ? new Date(response.data.lastActiveAt) : undefined
    }
  }

  async updateMember(teamId: string, userId: string, data: UpdateMemberRequest): Promise<TeamMember> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/members/${userId}`, data)
    return {
      ...response.data,
      joinedAt: new Date(response.data.joinedAt),
      invitedAt: response.data.invitedAt ? new Date(response.data.invitedAt) : undefined,
      lastActiveAt: response.data.lastActiveAt ? new Date(response.data.lastActiveAt) : undefined
    }
  }

  async removeMember(teamId: string, userId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/members/${userId}`)
  }

  async leaveTeam(teamId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/leave`)
  }

  // Team Invitations
  async getInvitations(teamId: string): Promise<TeamInvitation[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/invitations`)
    return response.data.map((invitation: any) => ({
      ...invitation,
      invitedAt: new Date(invitation.invitedAt),
      expiresAt: new Date(invitation.expiresAt),
      acceptedAt: invitation.acceptedAt ? new Date(invitation.acceptedAt) : undefined
    }))
  }

  async inviteMember(teamId: string, data: InviteMemberRequest): Promise<TeamInvitation> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/invitations`, data)
    return {
      ...response.data,
      invitedAt: new Date(response.data.invitedAt),
      expiresAt: new Date(response.data.expiresAt)
    }
  }

  async resendInvitation(teamId: string, invitationId: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/invitations/${invitationId}/resend`)
  }

  async cancelInvitation(teamId: string, invitationId: string): Promise<void> {
    await apiClient.delete(`/api/v1/teams/${teamId}/invitations/${invitationId}`)
  }

  async acceptInvitation(token: string): Promise<{ team: Team; member: TeamMember }> {
    const response = await apiClient.post('/api/v1/invitations/accept', { token })
    return {
      team: {
        ...response.data.team,
        createdAt: new Date(response.data.team.createdAt),
        updatedAt: new Date(response.data.team.updatedAt)
      },
      member: {
        ...response.data.member,
        joinedAt: new Date(response.data.member.joinedAt)
      }
    }
  }

  async declineInvitation(token: string): Promise<void> {
    await apiClient.post('/api/v1/invitations/decline', { token })
  }

  async getInvitationDetails(token: string): Promise<{
    invitation: TeamInvitation
    team: Team
  }> {
    const response = await apiClient.get(`/api/v1/invitations/${token}`)
    return {
      invitation: {
        ...response.data.invitation,
        invitedAt: new Date(response.data.invitation.invitedAt),
        expiresAt: new Date(response.data.invitation.expiresAt)
      },
      team: {
        ...response.data.team,
        createdAt: new Date(response.data.team.createdAt),
        updatedAt: new Date(response.data.team.updatedAt)
      }
    }
  }

  // Team Activity
  async getActivity(teamId: string, limit: number = 50, offset: number = 0): Promise<{
    activities: TeamActivity[]
    total: number
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/activity`, {
      params: { limit, offset }
    })
    
    return {
      activities: response.data.activities.map((activity: any) => ({
        ...activity,
        timestamp: new Date(activity.timestamp)
      })),
      total: response.data.total
    }
  }

  // Team Permissions & Roles
  async getAvailablePermissions(): Promise<{
    permission: TeamPermission
    description: string
    category: string
  }[]> {
    const response = await apiClient.get('/api/v1/teams/permissions')
    return response.data
  }

  async getAvailableRoles(): Promise<{
    role: TeamRole
    description: string
    defaultPermissions: TeamPermission[]
  }[]> {
    const response = await apiClient.get('/api/v1/teams/roles')
    return response.data
  }

  async checkPermission(teamId: string, permission: TeamPermission): Promise<boolean> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/permissions/${permission}`)
    return response.data.hasPermission
  }

  async getUserPermissions(teamId: string, userId?: string): Promise<TeamPermission[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/permissions`, {
      params: userId ? { userId } : {}
    })
    return response.data.permissions
  }

  // Team Statistics
  async getTeamStats(teamId: string): Promise<{
    memberCount: number
    activeMembersToday: number
    activeMembersWeek: number
    campaignCount: number
    leadCount: number
    totalRevenue: number
    growthRate: number
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/stats`)
    return response.data
  }

  // Team Settings
  async updateSettings(teamId: string, settings: Partial<TeamSettings>): Promise<TeamSettings> {
    const response = await apiClient.put(`/api/v1/teams/${teamId}/settings`, settings)
    return response.data
  }

  async getSettings(teamId: string): Promise<TeamSettings> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/settings`)
    return response.data
  }

  // Team Billing
  async getBillingInfo(teamId: string): Promise<{
    plan: Team['plan']
    status: Team['status']
    memberCount: number
    maxMembers: number
    billingCycle: 'monthly' | 'yearly'
    nextBillingDate: Date
    amount: number
    currency: string
  }> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/billing`)
    return {
      ...response.data,
      nextBillingDate: new Date(response.data.nextBillingDate)
    }
  }

  async upgradePlan(teamId: string, plan: Team['plan'], billingCycle: 'monthly' | 'yearly'): Promise<{
    paymentUrl: string
    sessionId: string
  }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/billing/upgrade`, {
      plan,
      billingCycle
    })
    return response.data
  }

  // Team Integrations
  async getIntegrations(teamId: string): Promise<{
    name: string
    enabled: boolean
    config: Record<string, any>
    lastSync?: Date
  }[]> {
    const response = await apiClient.get(`/api/v1/teams/${teamId}/integrations`)
    return response.data.map((integration: any) => ({
      ...integration,
      lastSync: integration.lastSync ? new Date(integration.lastSync) : undefined
    }))
  }

  async enableIntegration(teamId: string, integration: string, config: Record<string, any>): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/integrations/${integration}/enable`, config)
  }

  async disableIntegration(teamId: string, integration: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/integrations/${integration}/disable`)
  }

  async syncIntegration(teamId: string, integration: string): Promise<void> {
    await apiClient.post(`/api/v1/teams/${teamId}/integrations/${integration}/sync`)
  }

  // Add team member method
  async addTeamMember(teamId: string, memberData: any): Promise<{ data: TeamMember }> {
    const response = await apiClient.post(`/api/v1/teams/${teamId}/members`, memberData)
    return {
      data: {
        ...response.data,
        joinedAt: new Date(response.data.joinedAt),
        invitedAt: response.data.invitedAt ? new Date(response.data.invitedAt) : undefined,
        lastActiveAt: response.data.lastActiveAt ? new Date(response.data.lastActiveAt) : undefined
      }
    }
  }
}

export const teamService = new TeamService()
export default teamService


