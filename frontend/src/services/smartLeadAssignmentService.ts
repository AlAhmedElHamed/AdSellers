/**
 * Smart Lead Assignment Service for AdSellers
 * Provides AI-powered lead routing and assignment optimization
 */

import { useApi } from '@/plugins/api'
import type { Lead } from '@/types/lead'
import type { User } from '@/types/user'

export interface AssignmentRule {
  id: string
  name: string
  priority: number
  enabled: boolean
  conditions: Array<{
    field: string
    operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'in' | 'not_in'
    value: any
  }>
  assignments: Array<{
    userId: string
    weight: number
    capacity?: number
  }>
  schedule?: {
    timezone: string
    workingHours: Array<{
      day: number // 0-6 (Sunday-Saturday)
      start: string // HH:MM
      end: string // HH:MM
    }>
    holidays: string[] // ISO date strings
  }
  createdAt: Date
  updatedAt: Date
}

export interface SalesRepProfile {
  userId: string
  name: string
  email: string
  skills: string[]
  specializations: string[]
  languages: string[]
  territories: string[]
  performance: {
    conversionRate: number
    averageResponseTime: number // minutes
    customerSatisfaction: number
    closingRate: number
    averageDealSize: number
  }
  capacity: {
    current: number
    maximum: number
    utilization: number
  }
  availability: {
    status: 'available' | 'busy' | 'away' | 'offline'
    workingHours: Array<{
      day: number
      start: string
      end: string
    }>
    timezone: string
    nextAvailable?: Date
  }
  preferences: {
    leadTypes: string[]
    industries: string[]
    dealSizes: Array<{ min: number; max: number }>
  }
}

export interface AssignmentScore {
  userId: string
  score: number
  factors: Array<{
    factor: string
    weight: number
    value: number
    explanation: string
  }>
  confidence: number
}

export interface LeadAssignment {
  id: string
  leadId: string
  userId: string
  assignedAt: Date
  assignedBy: 'system' | 'manual' | 'rule'
  ruleId?: string
  score?: number
  status: 'pending' | 'accepted' | 'rejected' | 'reassigned'
  metadata: {
    assignmentReason: string
    expectedResponseTime: number
    priority: 'high' | 'medium' | 'low'
  }
}

export interface AssignmentAnalytics {
  totalAssignments: number
  averageResponseTime: number
  conversionRate: number
  reassignmentRate: number
  distributionBalance: number
  performanceByRep: Array<{
    userId: string
    assignments: number
    conversions: number
    averageResponseTime: number
    satisfaction: number
  }>
  ruleEffectiveness: Array<{
    ruleId: string
    assignments: number
    successRate: number
    averageScore: number
  }>
}

class SmartLeadAssignmentService {
  private api = useApi()
  private salesReps = new Map<string, SalesRepProfile>()
  private assignmentRules: AssignmentRule[] = []
  private assignmentHistory = new Map<string, LeadAssignment>()

  /**
   * Initialize smart lead assignment service
   */
  async initialize(): Promise<void> {
    try {
      // Load sales reps and their profiles
      await this.loadSalesReps()
      
      // Load assignment rules
      await this.loadAssignmentRules()
      
      console.log('Smart Lead Assignment Service initialized')
    } catch (error) {
      console.error('Failed to initialize Smart Lead Assignment Service:', error)
    }
  }

  /**
   * Assign a lead to the best available sales rep
   */
  async assignLead(lead: Lead, options?: {
    forceReassign?: boolean
    excludeUsers?: string[]
    preferredUsers?: string[]
  }): Promise<LeadAssignment> {
    try {
      // Get available sales reps
      const availableReps = await this.getAvailableSalesReps(options?.excludeUsers)
      
      if (availableReps.length === 0) {
        throw new Error('No available sales representatives')
      }

      // Calculate assignment scores for each rep
      const scores = await this.calculateAssignmentScores(lead, availableReps)
      
      // Apply assignment rules
      const ruleBasedScores = await this.applyAssignmentRules(lead, scores)
      
      // Select best rep based on combined scoring
      const bestAssignment = this.selectBestAssignment(lead, ruleBasedScores, options?.preferredUsers)
      
      // Create assignment record
      const assignment: LeadAssignment = {
        id: `assign_${Date.now()}`,
        leadId: lead.id,
        userId: bestAssignment.userId,
        assignedAt: new Date(),
        assignedBy: 'system',
        ruleId: bestAssignment.ruleId,
        score: bestAssignment.score,
        status: 'pending',
        metadata: {
          assignmentReason: bestAssignment.reason,
          expectedResponseTime: bestAssignment.expectedResponseTime,
          priority: this.calculateLeadPriority(lead)
        }
      }

      // Save assignment
      await this.saveAssignment(assignment)
      
      // Update rep capacity
      await this.updateRepCapacity(bestAssignment.userId, 1)
      
      // Send notification to assigned rep
      await this.notifyAssignment(assignment)
      
      console.log(`Lead ${lead.id} assigned to ${bestAssignment.userId}`)
      return assignment

    } catch (error) {
      console.error('Failed to assign lead:', error)
      throw error
    }
  }

  /**
   * Batch assign multiple leads
   */
  async assignLeads(leads: Lead[]): Promise<LeadAssignment[]> {
    const assignments: LeadAssignment[] = []
    
    for (const lead of leads) {
      try {
        const assignment = await this.assignLead(lead)
        assignments.push(assignment)
      } catch (error) {
        console.error(`Failed to assign lead ${lead.id}:`, error)
      }
    }
    
    return assignments
  }

  /**
   * Reassign a lead to a different rep
   */
  async reassignLead(leadId: string, newUserId?: string, reason?: string): Promise<LeadAssignment> {
    try {
      // Get current assignment
      const currentAssignment = this.assignmentHistory.get(leadId)
      if (currentAssignment) {
        currentAssignment.status = 'reassigned'
        await this.updateRepCapacity(currentAssignment.userId, -1)
      }

      // Get lead data
      const lead = await this.getLeadById(leadId)
      
      // If specific user provided, assign directly
      if (newUserId) {
        const rep = this.salesReps.get(newUserId)
        if (!rep || !this.isRepAvailable(rep)) {
          throw new Error('Selected rep is not available')
        }

        const assignment: LeadAssignment = {
          id: `assign_${Date.now()}`,
          leadId,
          userId: newUserId,
          assignedAt: new Date(),
          assignedBy: 'manual',
          status: 'pending',
          metadata: {
            assignmentReason: reason || 'Manual reassignment',
            expectedResponseTime: rep.performance.averageResponseTime,
            priority: this.calculateLeadPriority(lead)
          }
        }

        await this.saveAssignment(assignment)
        await this.updateRepCapacity(newUserId, 1)
        await this.notifyAssignment(assignment)
        
        return assignment
      }

      // Otherwise, use smart assignment
      return await this.assignLead(lead, { forceReassign: true })

    } catch (error) {
      console.error('Failed to reassign lead:', error)
      throw error
    }
  }

  /**
   * Get assignment recommendations for a lead
   */
  async getAssignmentRecommendations(leadId: string, limit: number = 5): Promise<Array<{
    userId: string
    userName: string
    score: number
    confidence: number
    reasons: string[]
    expectedResponseTime: number
  }>> {
    try {
      const lead = await this.getLeadById(leadId)
      const availableReps = await this.getAvailableSalesReps()
      const scores = await this.calculateAssignmentScores(lead, availableReps)
      
      return scores
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map(score => {
          const rep = this.salesReps.get(score.userId)!
          return {
            userId: score.userId,
            userName: rep.name,
            score: score.score,
            confidence: score.confidence,
            reasons: score.factors.map(f => f.explanation),
            expectedResponseTime: rep.performance.averageResponseTime
          }
        })
    } catch (error) {
      console.error('Failed to get assignment recommendations:', error)
      return []
    }
  }

  /**
   * Create or update assignment rule
   */
  async saveAssignmentRule(rule: Omit<AssignmentRule, 'id' | 'createdAt' | 'updatedAt'> | AssignmentRule): Promise<AssignmentRule> {
    try {
      const isUpdate = 'id' in rule
      const endpoint = isUpdate 
        ? `/api/lead-assignment/rules/${rule.id}`
        : '/api/lead-assignment/rules'
      
      const savedRule = await this.api[isUpdate ? 'put' : 'post']<AssignmentRule>(endpoint, {
        ...rule,
        updatedAt: new Date(),
        ...(!isUpdate && { createdAt: new Date() })
      })

      // Update local cache
      const index = this.assignmentRules.findIndex(r => r.id === savedRule.id)
      if (index >= 0) {
        this.assignmentRules[index] = savedRule
      } else {
        this.assignmentRules.push(savedRule)
      }

      return savedRule
    } catch (error) {
      console.error('Failed to save assignment rule:', error)
      throw error
    }
  }

  /**
   * Get all assignment rules
   */
  async getAssignmentRules(): Promise<AssignmentRule[]> {
    try {
      const response = await this.api.get<AssignmentRule[]>('/api/lead-assignment/rules')
      this.assignmentRules = response
      return response
    } catch (error) {
      console.error('Failed to get assignment rules:', error)
      return this.assignmentRules
    }
  }

  /**
   * Delete assignment rule
   */
  async deleteAssignmentRule(ruleId: string): Promise<void> {
    try {
      await this.api.delete(`/api/lead-assignment/rules/${ruleId}`)
      this.assignmentRules = this.assignmentRules.filter(r => r.id !== ruleId)
    } catch (error) {
      console.error('Failed to delete assignment rule:', error)
      throw error
    }
  }

  /**
   * Get sales rep profiles
   */
  async getSalesReps(): Promise<SalesRepProfile[]> {
    return Array.from(this.salesReps.values())
  }

  /**
   * Update sales rep profile
   */
  async updateSalesRepProfile(userId: string, updates: Partial<SalesRepProfile>): Promise<SalesRepProfile> {
    try {
      const response = await this.api.put<SalesRepProfile>(`/api/users/${userId}/sales-profile`, updates)
      this.salesReps.set(userId, response)
      return response
    } catch (error) {
      console.error('Failed to update sales rep profile:', error)
      throw error
    }
  }

  /**
   * Get assignment analytics
   */
  async getAssignmentAnalytics(dateRange?: { start: Date; end: Date }): Promise<AssignmentAnalytics> {
    try {
      const params = dateRange ? {
        start: dateRange.start.toISOString(),
        end: dateRange.end.toISOString()
      } : {}
      
      const response = await this.api.get<AssignmentAnalytics>('/api/lead-assignment/analytics', { params })
      return response
    } catch (error) {
      console.error('Failed to get assignment analytics:', error)
      return this.getMockAnalytics()
    }
  }

  /**
   * Calculate assignment scores for available reps
   */
  private async calculateAssignmentScores(lead: Lead, availableReps: SalesRepProfile[]): Promise<AssignmentScore[]> {
    const scores: AssignmentScore[] = []

    for (const rep of availableReps) {
      const factors = []
      let totalScore = 0

      // Performance factor (30% weight)
      const performanceFactor = this.calculatePerformanceFactor(rep)
      factors.push({
        factor: 'Performance',
        weight: 0.3,
        value: performanceFactor,
        explanation: `Rep has ${rep.performance.conversionRate}% conversion rate`
      })
      totalScore += performanceFactor * 0.3

      // Availability factor (25% weight)
      const availabilityFactor = this.calculateAvailabilityFactor(rep)
      factors.push({
        factor: 'Availability',
        weight: 0.25,
        value: availabilityFactor,
        explanation: `Rep is ${rep.availability.status} with ${rep.capacity.utilization}% utilization`
      })
      totalScore += availabilityFactor * 0.25

      // Specialization match factor (20% weight)
      const specializationFactor = this.calculateSpecializationFactor(lead, rep)
      factors.push({
        factor: 'Specialization',
        weight: 0.2,
        value: specializationFactor,
        explanation: `Rep specializes in ${rep.specializations.join(', ')}`
      })
      totalScore += specializationFactor * 0.2

      // Territory match factor (15% weight)
      const territoryFactor = this.calculateTerritoryFactor(lead, rep)
      factors.push({
        factor: 'Territory',
        weight: 0.15,
        value: territoryFactor,
        explanation: `Rep covers ${rep.territories.join(', ')}`
      })
      totalScore += territoryFactor * 0.15

      // Workload balance factor (10% weight)
      const workloadFactor = this.calculateWorkloadFactor(rep)
      factors.push({
        factor: 'Workload',
        weight: 0.1,
        value: workloadFactor,
        explanation: `Rep has ${rep.capacity.current}/${rep.capacity.maximum} leads`
      })
      totalScore += workloadFactor * 0.1

      scores.push({
        userId: rep.userId,
        score: Math.round(totalScore * 100),
        factors,
        confidence: this.calculateConfidence(factors)
      })
    }

    return scores.sort((a, b) => b.score - a.score)
  }

  /**
   * Apply assignment rules to modify scores
   */
  private async applyAssignmentRules(lead: Lead, scores: AssignmentScore[]): Promise<AssignmentScore[]> {
    const activeRules = this.assignmentRules.filter(r => r.enabled)
    
    for (const rule of activeRules) {
      if (this.evaluateRuleConditions(lead, rule)) {
        // Boost scores for reps in this rule's assignments
        for (const assignment of rule.assignments) {
          const scoreIndex = scores.findIndex(s => s.userId === assignment.userId)
          if (scoreIndex >= 0) {
            scores[scoreIndex].score += assignment.weight * 10 // Boost by weight
            scores[scoreIndex].factors.push({
              factor: 'Assignment Rule',
              weight: assignment.weight,
              value: assignment.weight,
              explanation: `Matched rule: ${rule.name}`
            })
          }
        }
      }
    }

    return scores.sort((a, b) => b.score - a.score)
  }

  /**
   * Select the best assignment from scored options
   */
  private selectBestAssignment(
    lead: Lead, 
    scores: AssignmentScore[], 
    preferredUsers?: string[]
  ): {
    userId: string
    score: number
    ruleId?: string
    reason: string
    expectedResponseTime: number
  } {
    // Prefer users if specified
    if (preferredUsers && preferredUsers.length > 0) {
      const preferredScore = scores.find(s => preferredUsers.includes(s.userId))
      if (preferredScore) {
        const rep = this.salesReps.get(preferredScore.userId)!
        return {
          userId: preferredScore.userId,
          score: preferredScore.score,
          reason: 'Preferred user assignment',
          expectedResponseTime: rep.performance.averageResponseTime
        }
      }
    }

    // Select highest scoring available rep
    const bestScore = scores[0]
    const rep = this.salesReps.get(bestScore.userId)!
    
    return {
      userId: bestScore.userId,
      score: bestScore.score,
      reason: `Best match based on AI scoring (${bestScore.score}/100)`,
      expectedResponseTime: rep.performance.averageResponseTime
    }
  }

  /**
   * Calculate various scoring factors
   */
  private calculatePerformanceFactor(rep: SalesRepProfile): number {
    const weights = {
      conversionRate: 0.4,
      responseTime: 0.3,
      satisfaction: 0.2,
      closingRate: 0.1
    }

    const normalizedConversion = Math.min(rep.performance.conversionRate / 50, 1) // Normalize to 50% max
    const normalizedResponse = Math.max(1 - (rep.performance.averageResponseTime / 1440), 0) // 1440 min = 24h
    const normalizedSatisfaction = rep.performance.customerSatisfaction / 10 // Normalize to 10 max
    const normalizedClosing = Math.min(rep.performance.closingRate / 30, 1) // Normalize to 30% max

    return (
      normalizedConversion * weights.conversionRate +
      normalizedResponse * weights.responseTime +
      normalizedSatisfaction * weights.satisfaction +
      normalizedClosing * weights.closingRate
    )
  }

  private calculateAvailabilityFactor(rep: SalesRepProfile): number {
    if (rep.availability.status === 'offline') return 0
    if (rep.availability.status === 'away') return 0.3
    if (rep.availability.status === 'busy') return 0.6
    
    // Factor in capacity utilization
    const utilizationFactor = Math.max(1 - rep.capacity.utilization, 0.1)
    return utilizationFactor
  }

  private calculateSpecializationFactor(lead: Lead, rep: SalesRepProfile): number {
    let matchScore = 0
    
    // Industry match
    if (lead.industry && rep.specializations.includes(lead.industry)) {
      matchScore += 0.5
    }
    
    // Lead type match
    if (lead.type && rep.preferences.leadTypes.includes(lead.type)) {
      matchScore += 0.3
    }
    
    // Deal size match
    if (lead.estimatedValue) {
      const matchingRange = rep.preferences.dealSizes.find(
        range => lead.estimatedValue! >= range.min && lead.estimatedValue! <= range.max
      )
      if (matchingRange) {
        matchScore += 0.2
      }
    }
    
    return Math.min(matchScore, 1)
  }

  private calculateTerritoryFactor(lead: Lead, rep: SalesRepProfile): number {
    if (!lead.location || rep.territories.length === 0) return 0.5
    
    const locationMatch = rep.territories.some(territory => 
      lead.location!.toLowerCase().includes(territory.toLowerCase())
    )
    
    return locationMatch ? 1 : 0.2
  }

  private calculateWorkloadFactor(rep: SalesRepProfile): number {
    if (rep.capacity.current >= rep.capacity.maximum) return 0
    return 1 - (rep.capacity.current / rep.capacity.maximum)
  }

  private calculateConfidence(factors: Array<{ weight: number; value: number }>): number {
    const totalWeight = factors.reduce((sum, f) => sum + f.weight, 0)
    const weightedVariance = factors.reduce((sum, f) => sum + f.weight * Math.pow(f.value - 0.5, 2), 0)
    return Math.max(0.5, 1 - (weightedVariance / totalWeight))
  }

  /**
   * Helper methods
   */
  private async loadSalesReps(): Promise<void> {
    try {
      const response = await this.api.get<SalesRepProfile[]>('/api/users/sales-reps')
      response.forEach(rep => this.salesReps.set(rep.userId, rep))
    } catch (error) {
      console.error('Failed to load sales reps:', error)
      // Load mock data
      this.loadMockSalesReps()
    }
  }

  private async loadAssignmentRules(): Promise<void> {
    try {
      this.assignmentRules = await this.api.get<AssignmentRule[]>('/api/lead-assignment/rules')
    } catch (error) {
      console.error('Failed to load assignment rules:', error)
      this.assignmentRules = []
    }
  }

  private async getAvailableSalesReps(excludeUsers?: string[]): Promise<SalesRepProfile[]> {
    return Array.from(this.salesReps.values()).filter(rep => {
      if (excludeUsers && excludeUsers.includes(rep.userId)) return false
      return this.isRepAvailable(rep)
    })
  }

  private isRepAvailable(rep: SalesRepProfile): boolean {
    return rep.availability.status !== 'offline' && 
           rep.capacity.current < rep.capacity.maximum
  }

  private evaluateRuleConditions(lead: Lead, rule: AssignmentRule): boolean {
    return rule.conditions.every(condition => {
      const leadValue = (lead as any)[condition.field]
      
      switch (condition.operator) {
        case 'equals':
          return leadValue === condition.value
        case 'contains':
          return String(leadValue).toLowerCase().includes(String(condition.value).toLowerCase())
        case 'greater_than':
          return Number(leadValue) > Number(condition.value)
        case 'less_than':
          return Number(leadValue) < Number(condition.value)
        case 'in':
          return Array.isArray(condition.value) && condition.value.includes(leadValue)
        case 'not_in':
          return Array.isArray(condition.value) && !condition.value.includes(leadValue)
        default:
          return false
      }
    })
  }

  private calculateLeadPriority(lead: Lead): 'high' | 'medium' | 'low' {
    if (lead.score && lead.score > 80) return 'high'
    if (lead.score && lead.score > 60) return 'medium'
    return 'low'
  }

  private async saveAssignment(assignment: LeadAssignment): Promise<void> {
    try {
      await this.api.post('/api/lead-assignments', assignment)
      this.assignmentHistory.set(assignment.leadId, assignment)
    } catch (error) {
      console.error('Failed to save assignment:', error)
    }
  }

  private async updateRepCapacity(userId: string, change: number): Promise<void> {
    const rep = this.salesReps.get(userId)
    if (rep) {
      rep.capacity.current = Math.max(0, rep.capacity.current + change)
      rep.capacity.utilization = (rep.capacity.current / rep.capacity.maximum) * 100
    }
  }

  private async notifyAssignment(assignment: LeadAssignment): Promise<void> {
    try {
      await this.api.post('/api/notifications/assignment', {
        userId: assignment.userId,
        leadId: assignment.leadId,
        priority: assignment.metadata.priority
      })
    } catch (error) {
      console.error('Failed to send assignment notification:', error)
    }
  }

  private async getLeadById(leadId: string): Promise<Lead> {
    try {
      return await this.api.get<Lead>(`/api/leads/${leadId}`)
    } catch (error) {
      console.error('Failed to get lead:', error)
      throw error
    }
  }

  private loadMockSalesReps(): void {
    const mockReps: SalesRepProfile[] = [
      {
        userId: 'rep1',
        name: 'John Smith',
        email: 'john@example.com',
        skills: ['B2B Sales', 'Enterprise'],
        specializations: ['Technology', 'SaaS'],
        languages: ['English', 'Spanish'],
        territories: ['North America', 'EMEA'],
        performance: {
          conversionRate: 25,
          averageResponseTime: 30,
          customerSatisfaction: 8.5,
          closingRate: 18,
          averageDealSize: 15000
        },
        capacity: {
          current: 15,
          maximum: 25,
          utilization: 60
        },
        availability: {
          status: 'available',
          workingHours: [
            { day: 1, start: '09:00', end: '17:00' },
            { day: 2, start: '09:00', end: '17:00' },
            { day: 3, start: '09:00', end: '17:00' },
            { day: 4, start: '09:00', end: '17:00' },
            { day: 5, start: '09:00', end: '17:00' }
          ],
          timezone: 'America/New_York'
        },
        preferences: {
          leadTypes: ['Enterprise', 'Mid-Market'],
          industries: ['Technology', 'Healthcare'],
          dealSizes: [{ min: 10000, max: 100000 }]
        }
      }
    ]

    mockReps.forEach(rep => this.salesReps.set(rep.userId, rep))
  }

  private getMockAnalytics(): AssignmentAnalytics {
    return {
      totalAssignments: 150,
      averageResponseTime: 45,
      conversionRate: 22,
      reassignmentRate: 8,
      distributionBalance: 85,
      performanceByRep: [
        {
          userId: 'rep1',
          assignments: 50,
          conversions: 12,
          averageResponseTime: 30,
          satisfaction: 8.5
        }
      ],
      ruleEffectiveness: [
        {
          ruleId: 'rule1',
          assignments: 25,
          successRate: 80,
          averageScore: 85
        }
      ]
    }
  }
}

// Create singleton instance
export const smartLeadAssignmentService = new SmartLeadAssignmentService()

// Composable for using smart lead assignment
export function useSmartLeadAssignment() {
  return {
    service: smartLeadAssignmentService,
    
    initialize: () => smartLeadAssignmentService.initialize(),
    assignLead: (lead: Lead, options?: any) => smartLeadAssignmentService.assignLead(lead, options),
    assignLeads: (leads: Lead[]) => smartLeadAssignmentService.assignLeads(leads),
    reassignLead: (leadId: string, newUserId?: string, reason?: string) =>
      smartLeadAssignmentService.reassignLead(leadId, newUserId, reason),
    
    getAssignmentRecommendations: (leadId: string, limit?: number) =>
      smartLeadAssignmentService.getAssignmentRecommendations(leadId, limit),
    
    saveAssignmentRule: (rule: any) => smartLeadAssignmentService.saveAssignmentRule(rule),
    getAssignmentRules: () => smartLeadAssignmentService.getAssignmentRules(),
    deleteAssignmentRule: (ruleId: string) => smartLeadAssignmentService.deleteAssignmentRule(ruleId),
    
    getSalesReps: () => smartLeadAssignmentService.getSalesReps(),
    updateSalesRepProfile: (userId: string, updates: any) =>
      smartLeadAssignmentService.updateSalesRepProfile(userId, updates),
    
    getAssignmentAnalytics: (dateRange?: any) => smartLeadAssignmentService.getAssignmentAnalytics(dateRange)
  }
}
