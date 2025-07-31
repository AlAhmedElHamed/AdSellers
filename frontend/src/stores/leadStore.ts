import { defineStore } from 'pinia';
import leadService, { 
  Lead, 
  LeadFilter, 
  LeadSort, 
  CreateLeadRequest, 
  UpdateLeadRequest,
  LeadNote,
  LeadActivity,
  LeadScoring
} from '@/services/leadService';
import { useNotificationStore } from './notificationStore';

export const useLeadStore = defineStore('lead', {
  state: () => ({
    leads: [] as Lead[],
    currentLead: null as Lead | null,
    leadScoring: null as LeadScoring | null,
    leadNotes: [] as LeadNote[],
    leadActivities: [] as LeadActivity[],
    loading: {
      leads: false,
      lead: false,
      scoring: false,
      notes: false,
      activities: false,
      create: false,
      update: false,
      delete: false
    },
    error: null as string | null,
    filters: {
      search: '',
      status: '',
      source: '',
      scoreRange: '',
      assignedTo: '',
      dateRange: null as { startDate: Date; endDate: Date } | null
    },
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0
    },
    stats: {
      totalLeads: 0,
      newLeads: 0,
      qualifiedLeads: 0,
      convertedLeads: 0,
      conversionRate: 0,
      averageScore: 0,
      leadGrowth: 0
    }
  }),
  
  getters: {
    isLoading: (state) => Object.values(state.loading).some(status => status),
    filteredLeads: (state) => {
      // Apply client-side filtering
      return state.leads.filter(lead => {
        // Search filter
        if (state.filters.search && !matchesSearch(lead, state.filters.search)) {
          return false;
        }
        
        // Status filter
        if (state.filters.status && lead.status !== state.filters.status) {
          return false;
        }
        
        // Source filter
        if (state.filters.source && lead.source !== state.filters.source) {
          return false;
        }
        
        // Score range filter
        if (state.filters.scoreRange) {
          const [min, max] = state.filters.scoreRange.split('-').map(Number);
          if (lead.score < min || lead.score > max) {
            return false;
          }
        }
        
        // Assigned to filter
        if (state.filters.assignedTo && lead.assignedTo !== state.filters.assignedTo) {
          return false;
        }
        
        // Date range filter
        if (state.filters.dateRange) {
          const leadDate = new Date(lead.createdAt);
          if (
            leadDate < state.filters.dateRange.startDate || 
            leadDate > state.filters.dateRange.endDate
          ) {
            return false;
          }
        }
        
        return true;
      });
    },
    
    paginatedLeads: (state) => {
      const startIndex = (state.pagination.page - 1) * state.pagination.limit;
      const endIndex = startIndex + state.pagination.limit;
      return state.leads.slice(startIndex, endIndex);
    }
  },
  
  actions: {
    // Fetch leads with optional filtering, sorting, and pagination
    async fetchLeads(teamId: string, filters?: LeadFilter, sort?: LeadSort) {
      this.loading.leads = true;
      this.error = null;
      
      try {
        const result = await leadService.getLeads(
          teamId, 
          filters, 
          sort, 
          this.pagination.page, 
          this.pagination.limit
        );
        
        this.leads = result.leads;
        this.pagination.total = result.total;
        this.pagination.totalPages = result.totalPages;
        this.updateStats();
        
        return result;
      } catch (error: any) {
        this.error = error.message || 'Failed to load leads';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to load leads', this.error);
        throw error;
      } finally {
        this.loading.leads = false;
      }
    },
    
    // Fetch a single lead by ID
    async fetchLeadById(teamId: string, leadId: string) {
      this.loading.lead = true;
      this.error = null;
      
      try {
        const lead = await leadService.getLead(teamId, leadId);
        this.currentLead = lead;
        return lead;
      } catch (error: any) {
        this.error = error.message || 'Failed to load lead details';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to load lead details', this.error);
        throw error;
      } finally {
        this.loading.lead = false;
      }
    },
    
    // Create a new lead
    async createLead(teamId: string, leadData: CreateLeadRequest) {
      this.loading.create = true;
      this.error = null;
      
      try {
        const lead = await leadService.createLead(teamId, leadData);
        this.leads = [lead, ...this.leads];
        this.updateStats();
        
        const notificationStore = useNotificationStore();
        notificationStore.success('Lead created successfully');
        
        return lead;
      } catch (error: any) {
        this.error = error.message || 'Failed to create lead';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to create lead', this.error);
        throw error;
      } finally {
        this.loading.create = false;
      }
    },
    
    // Update an existing lead
    async updateLead(teamId: string, leadId: string, leadData: UpdateLeadRequest) {
      this.loading.update = true;
      this.error = null;
      
      try {
        const updatedLead = await leadService.updateLead(teamId, leadId, leadData);
        
        // Update in leads array
        const index = this.leads.findIndex(lead => lead.id === leadId);
        if (index !== -1) {
          this.leads[index] = updatedLead;
        }
        
        // Update current lead if it's the one being viewed
        if (this.currentLead && this.currentLead.id === leadId) {
          this.currentLead = updatedLead;
        }
        
        this.updateStats();
        
        const notificationStore = useNotificationStore();
        notificationStore.success('Lead updated successfully');
        
        return updatedLead;
      } catch (error: any) {
        this.error = error.message || 'Failed to update lead';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to update lead', this.error);
        throw error;
      } finally {
        this.loading.update = false;
      }
    },
    
    // Delete a lead
    async deleteLead(teamId: string, leadId: string) {
      this.loading.delete = true;
      this.error = null;
      
      try {
        await leadService.deleteLead(teamId, leadId);
        
        // Remove from leads array
        this.leads = this.leads.filter(lead => lead.id !== leadId);
        
        // Clear current lead if it's the one being deleted
        if (this.currentLead && this.currentLead.id === leadId) {
          this.currentLead = null;
        }
        
        this.updateStats();
        
        const notificationStore = useNotificationStore();
        notificationStore.success('Lead deleted successfully');
      } catch (error: any) {
        this.error = error.message || 'Failed to delete lead';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to delete lead', this.error);
        throw error;
      } finally {
        this.loading.delete = false;
      }
    },
    
    // Fetch lead scoring
    async fetchLeadScoring(teamId: string, leadId: string) {
      this.loading.scoring = true;
      this.error = null;
      
      try {
        const scoring = await leadService.getLeadScoring(teamId, leadId);
        this.leadScoring = scoring;
        return scoring;
      } catch (error: any) {
        this.error = error.message || 'Failed to load lead scoring';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to load lead scoring', this.error);
        throw error;
      } finally {
        this.loading.scoring = false;
      }
    },
    
    // Recalculate lead score
    async recalculateLeadScore(teamId: string, leadId: string) {
      this.loading.scoring = true;
      this.error = null;
      
      try {
        const scoring = await leadService.recalculateLeadScore(teamId, leadId);
        this.leadScoring = scoring;
        
        // Update lead score in leads array and current lead
        const score = scoring.totalScore;
        
        const index = this.leads.findIndex(lead => lead.id === leadId);
        if (index !== -1) {
          this.leads[index].score = score;
        }
        
        if (this.currentLead && this.currentLead.id === leadId) {
          this.currentLead.score = score;
        }
        
        const notificationStore = useNotificationStore();
        notificationStore.success('Lead score recalculated successfully');
        
        return scoring;
      } catch (error: any) {
        this.error = error.message || 'Failed to recalculate lead score';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to recalculate lead score', this.error);
        throw error;
      } finally {
        this.loading.scoring = false;
      }
    },
    
    // Fetch lead notes
    async fetchLeadNotes(teamId: string, leadId: string) {
      this.loading.notes = true;
      this.error = null;
      
      try {
        const notes = await leadService.getLeadNotes(teamId, leadId);
        this.leadNotes = notes;
        return notes;
      } catch (error: any) {
        this.error = error.message || 'Failed to load lead notes';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to load lead notes', this.error);
        throw error;
      } finally {
        this.loading.notes = false;
      }
    },
    
    // Add a note to a lead
    async addLeadNote(teamId: string, leadId: string, content: string, type: string, isPrivate: boolean) {
      this.loading.notes = true;
      this.error = null;
      
      try {
        const note = await leadService.addLeadNote(teamId, leadId, {
          content,
          type,
          isPrivate
        });
        
        this.leadNotes = [note, ...this.leadNotes];
        
        const notificationStore = useNotificationStore();
        notificationStore.success('Note added successfully');
        
        return note;
      } catch (error: any) {
        this.error = error.message || 'Failed to add note';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to add note', this.error);
        throw error;
      } finally {
        this.loading.notes = false;
      }
    },
    
    // Fetch lead activities
    async fetchLeadActivities(teamId: string, leadId: string) {
      this.loading.activities = true;
      this.error = null;
      
      try {
        const activities = await leadService.getLeadActivities(teamId, leadId);
        this.leadActivities = activities;
        return activities;
      } catch (error: any) {
        this.error = error.message || 'Failed to load lead activities';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to load lead activities', this.error);
        throw error;
      } finally {
        this.loading.activities = false;
      }
    },
    
    // Assign a lead to a user
    async assignLead(teamId: string, leadId: string, userId: string) {
      this.loading.update = true;
      this.error = null;
      
      try {
        const updatedLead = await leadService.assignLead(teamId, leadId, userId);
        
        // Update in leads array
        const index = this.leads.findIndex(lead => lead.id === leadId);
        if (index !== -1) {
          this.leads[index] = updatedLead;
        }
        
        // Update current lead if it's the one being assigned
        if (this.currentLead && this.currentLead.id === leadId) {
          this.currentLead = updatedLead;
        }
        
        const notificationStore = useNotificationStore();
        notificationStore.success('Lead assigned successfully');
        
        return updatedLead;
      } catch (error: any) {
        this.error = error.message || 'Failed to assign lead';
        const notificationStore = useNotificationStore();
        notificationStore.error('Failed to assign lead', this.error);
        throw error;
      } finally {
        this.loading.update = false;
      }
    },
    
    // Clear filters
    clearFilters() {
      this.filters = {
        search: '',
        status: '',
        source: '',
        scoreRange: '',
        assignedTo: '',
        dateRange: null
      };
      this.pagination.page = 1;
    },
    
    // Update pagination
    updatePagination(page: number) {
      this.pagination.page = page;
    },
    
    // Update stats based on current leads
    updateStats() {
      if (!this.leads.length) {
        return;
      }
      
      this.stats.totalLeads = this.leads.length;
      this.stats.newLeads = this.leads.filter(l => l.status === 'new').length;
      this.stats.qualifiedLeads = this.leads.filter(l => l.status === 'qualified').length;
      this.stats.convertedLeads = this.leads.filter(l => l.status === 'won').length;
      this.stats.conversionRate = (this.stats.convertedLeads / this.stats.totalLeads) * 100;
      
      // Calculate average score
      const totalScore = this.leads.reduce((sum, lead) => sum + lead.score, 0);
      this.stats.averageScore = Math.round(totalScore / this.leads.length);
      
      // Placeholder for lead growth - would typically be calculated from historical data
      this.stats.leadGrowth = 5; // Default 5% growth
    }
  }
});

// Helper function to check if a lead matches the search query
function matchesSearch(lead: Lead, query: string): boolean {
  const searchLower = query.toLowerCase();
  
  // Check common searchable fields
  return (
    (lead.firstName?.toLowerCase().includes(searchLower) || false) ||
    (lead.lastName?.toLowerCase().includes(searchLower) || false) ||
    (lead.email.toLowerCase().includes(searchLower)) ||
    (lead.company?.toLowerCase().includes(searchLower) || false) ||
    (lead.phone?.toLowerCase().includes(searchLower) || false)
  );
}


