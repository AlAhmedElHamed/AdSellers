import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: (failureCount, error: any) => {
        // Don't retry on 401 (unauthorized) errors
        if (error?.response?.status === 401) return false;
        // Don't retry on 403 (forbidden) errors
        if (error?.response?.status === 403) return false;
        // Retry up to 3 times for other errors
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: (failureCount, error: any) => {
        // Don't retry mutations on client errors (4xx)
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        // Retry up to 2 times for server errors (5xx)
        return failureCount < 2;
      },
    },
  },
});

// Query key factories for consistent cache management
export const queryKeys = {
  // User queries
  users: ['users'] as const,
  user: (id: string) => ['users', id] as const,
  userProfile: () => ['users', 'profile'] as const,
  userTeams: () => ['users', 'teams'] as const,
  
  // Dashboard queries
  dashboard: (role: string) => ['dashboard', role] as const,
  dashboardMetrics: (role: string) => ['dashboard', role, 'metrics'] as const,
  dashboardOverview: (role: string) => ['dashboard', role, 'overview'] as const,
  
  // Campaign queries
  campaigns: ['campaigns'] as const,
  campaign: (id: string) => ['campaigns', id] as const,
  campaignsByTeam: (teamId: string) => ['campaigns', 'team', teamId] as const,
  campaignsByUser: (userId: string) => ['campaigns', 'user', userId] as const,
  
  // Analytics queries
  analytics: ['analytics'] as const,
  campaignAnalytics: (campaignId: string) => ['analytics', 'campaign', campaignId] as const,
  performanceMetrics: (filters: Record<string, any>) => ['analytics', 'performance', filters] as const,
  
  // AI queries
  aiRecommendations: ['ai', 'recommendations'] as const,
  aiRecommendation: (id: string) => ['ai', 'recommendations', id] as const,
  aiCreative: ['ai', 'creative'] as const,
  
  // Team queries
  teams: ['teams'] as const,
  team: (id: string) => ['teams', id] as const,
  teamMembers: (teamId: string) => ['teams', teamId, 'members'] as const,
  
  // Billing queries
  billing: ['billing'] as const,
  invoices: ['billing', 'invoices'] as const,
  paymentMethods: ['billing', 'payment-methods'] as const,
  
  // Support queries
  support: ['support'] as const,
  tickets: ['support', 'tickets'] as const,
  ticket: (id: string) => ['support', 'tickets', id] as const,
  
  // Notifications
  notifications: () => ['notifications'] as const,
  
  // System queries (for admin/super admin)
  system: ['system'] as const,
  systemHealth: () => ['system', 'health'] as const,
  systemMetrics: () => ['system', 'metrics'] as const,
} as const;

// Helper function to invalidate related queries
export const invalidateQueries = {
  user: () => queryClient.invalidateQueries({ queryKey: queryKeys.users }),
  campaigns: () => queryClient.invalidateQueries({ queryKey: queryKeys.campaigns }),
  analytics: () => queryClient.invalidateQueries({ queryKey: queryKeys.analytics }),
  dashboard: (role: string) => queryClient.invalidateQueries({ queryKey: queryKeys.dashboard(role) }),
  all: () => queryClient.invalidateQueries(),
};