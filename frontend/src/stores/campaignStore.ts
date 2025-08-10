import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { CampaignFilters, Campaign, CampaignStatus, CampaignPlatform, CampaignObjective } from '../types/campaign';

interface CampaignState {
  // Filters
  filters: CampaignFilters;
  setFilters: (filters: CampaignFilters) => void;
  updateFilters: (updates: Partial<CampaignFilters>) => void;
  clearFilters: () => void;
  
  // Selected campaigns for bulk operations
  selectedCampaigns: string[];
  setSelectedCampaigns: (ids: string[]) => void;
  toggleCampaignSelection: (id: string) => void;
  selectAllCampaigns: (campaignIds: string[]) => void;
  clearSelection: () => void;
  
  // View preferences
  viewMode: 'list' | 'grid';
  setViewMode: (mode: 'list' | 'grid') => void;
  
  // Sorting
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  setSorting: (field: string, order: 'asc' | 'desc') => void;
  
  // Pagination
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  
  // Quick filters
  quickFilters: {
    showActive: boolean;
    showPaused: boolean;
    showDraft: boolean;
    showCompleted: boolean;
    showMyCampaigns: boolean;
  };
  setQuickFilters: (filters: Partial<CampaignState['quickFilters']>) => void;
  
  // Recently viewed campaigns
  recentlyViewed: string[];
  addToRecentlyViewed: (campaignId: string) => void;
  
  // Campaign creation wizard state
  wizardStep: number;
  setWizardStep: (step: number) => void;
  resetWizard: () => void;
}

const defaultFilters: CampaignFilters = {
  search: '',
  status: [],
  platform: [],
  objective: [],
  team: [],
  assignedTo: [],
  tags: [],
  startDateFrom: null,
  startDateTo: null,
  endDateFrom: null,
  endDateTo: null,
  minBudget: undefined,
  maxBudget: undefined,
  minImpressions: undefined,
  maxImpressions: undefined,
  minClicks: undefined,
  maxClicks: undefined,
  minSpend: undefined,
  maxSpend: undefined,
  minConversions: undefined,
  maxConversions: undefined,
  hasEndDate: undefined,
  isActive: undefined,
};

const defaultQuickFilters = {
  showActive: true,
  showPaused: true,
  showDraft: true,
  showCompleted: false,
  showMyCampaigns: false,
};

export const useCampaignStore = create<CampaignState>()()
  devtools(
    persist(
      (set, get) => ({
        // Filters
        filters: defaultFilters,
        setFilters: (filters) => set({ filters }, false, 'setFilters'),
        updateFilters: (updates) => 
          set(
            (state) => ({ filters: { ...state.filters, ...updates } }),
            false,
            'updateFilters'
          ),
        clearFilters: () => set({ filters: defaultFilters }, false, 'clearFilters'),
        
        // Selected campaigns
        selectedCampaigns: [],
        setSelectedCampaigns: (ids) => set({ selectedCampaigns: ids }, false, 'setSelectedCampaigns'),
        toggleCampaignSelection: (id) => 
          set(
            (state) => ({
              selectedCampaigns: state.selectedCampaigns.includes(id)
                ? state.selectedCampaigns.filter(campaignId => campaignId !== id)
                : [...state.selectedCampaigns, id]
            }),
            false,
            'toggleCampaignSelection'
          ),
        selectAllCampaigns: (campaignIds) => 
          set({ selectedCampaigns: campaignIds }, false, 'selectAllCampaigns'),
        clearSelection: () => set({ selectedCampaigns: [] }, false, 'clearSelection'),
        
        // View preferences
        viewMode: 'list',
        setViewMode: (mode) => set({ viewMode: mode }, false, 'setViewMode'),
        
        // Sorting
        sortBy: 'updatedAt',
        sortOrder: 'desc',
        setSorting: (field, order) => 
          set({ sortBy: field, sortOrder: order }, false, 'setSorting'),
        
        // Pagination
        page: 1,
        pageSize: 25,
        setPage: (page) => set({ page }, false, 'setPage'),
        setPageSize: (size) => set({ pageSize: size, page: 1 }, false, 'setPageSize'),
        
        // Quick filters
        quickFilters: defaultQuickFilters,
        setQuickFilters: (filters) => 
          set(
            (state) => ({ quickFilters: { ...state.quickFilters, ...filters } }),
            false,
            'setQuickFilters'
          ),
        
        // Recently viewed
        recentlyViewed: [],
        addToRecentlyViewed: (campaignId) => 
          set(
            (state) => {
              const filtered = state.recentlyViewed.filter(id => id !== campaignId);
              return {
                recentlyViewed: [campaignId, ...filtered].slice(0, 10) // Keep last 10
              };
            },
            false,
            'addToRecentlyViewed'
          ),
        
        // Wizard state
        wizardStep: 0,
        setWizardStep: (step) => set({ wizardStep: step }, false, 'setWizardStep'),
        resetWizard: () => set({ wizardStep: 0 }, false, 'resetWizard'),
      }),
      {
        name: 'campaign-store',
        partialize: (state) => ({
          filters: state.filters,
          viewMode: state.viewMode,
          sortBy: state.sortBy,
          sortOrder: state.sortOrder,
          pageSize: state.pageSize,
          quickFilters: state.quickFilters,
          recentlyViewed: state.recentlyViewed,
        }),
      }
    ),
    {
      name: 'campaign-store',
    }
  );

// Selectors
export const useCampaignFilters = () => useCampaignStore((state) => state.filters);
export const useCampaignSelection = () => useCampaignStore((state) => ({
  selectedCampaigns: state.selectedCampaigns,
  setSelectedCampaigns: state.setSelectedCampaigns,
  toggleCampaignSelection: state.toggleCampaignSelection,
  selectAllCampaigns: state.selectAllCampaigns,
  clearSelection: state.clearSelection,
}));
export const useCampaignViewMode = () => useCampaignStore((state) => ({
  viewMode: state.viewMode,
  setViewMode: state.setViewMode,
}));
export const useCampaignSorting = () => useCampaignStore((state) => ({
  sortBy: state.sortBy,
  sortOrder: state.sortOrder,
  setSorting: state.setSorting,
}));
export const useCampaignPagination = () => useCampaignStore((state) => ({
  page: state.page,
  pageSize: state.pageSize,
  setPage: state.setPage,
  setPageSize: state.setPageSize,
}));

// Helper functions
export const getActiveFiltersCount = (filters: CampaignFilters): number => {
  let count = 0;
  if (filters.search) count++;
  if (filters.status?.length) count++;
  if (filters.platform?.length) count++;
  if (filters.objective?.length) count++;
  if (filters.team?.length) count++;
  if (filters.assignedTo?.length) count++;
  if (filters.tags?.length) count++;
  if (filters.startDateFrom || filters.startDateTo) count++;
  if (filters.endDateFrom || filters.endDateTo) count++;
  if (filters.minBudget || filters.maxBudget) count++;
  if (filters.minImpressions || filters.maxImpressions || 
      filters.minClicks || filters.maxClicks ||
      filters.minSpend || filters.maxSpend ||
      filters.minConversions || filters.maxConversions) count++;
  if (filters.hasEndDate !== undefined) count++;
  if (filters.isActive !== undefined) count++;
  return count;
};

export const buildApiFilters = (filters: CampaignFilters, quickFilters: CampaignState['quickFilters']) => {
  const apiFilters: any = { ...filters };
  
  // Apply quick filters
  if (!quickFilters.showActive || !quickFilters.showPaused || 
      !quickFilters.showDraft || !quickFilters.showCompleted) {
    const allowedStatuses: CampaignStatus[] = [];
    if (quickFilters.showActive) allowedStatuses.push('active');
    if (quickFilters.showPaused) allowedStatuses.push('paused');
    if (quickFilters.showDraft) allowedStatuses.push('draft');
    if (quickFilters.showCompleted) allowedStatuses.push('completed');
    
    apiFilters.status = apiFilters.status?.length 
      ? apiFilters.status.filter((s: CampaignStatus) => allowedStatuses.includes(s))
      : allowedStatuses;
  }
  
  return apiFilters;
};