// Role-specific store exports
export { useSuperAdminStore } from './superAdminStore'
export { useAgencyStore } from './agencyStore'
export { useMediaBuyerStore } from './mediaBuyerStore'
export { useTechSupportStore } from './techSupportStore'

// Type exports
export type {
  SystemHealth,
  SecurityAlert,
  FinancialOverview
} from './superAdminStore'

export type {
  TeamMember,
  TeamPerformance,
  ClientData,
  FinancialData,
  CampaignStrategy
} from './agencyStore'

export type {
  Campaign,
  Creative,
  OptimizationSuggestion,
  PlatformAccount,
  PerformanceMetrics
} from './mediaBuyerStore'

export type {
  SupportTicket,
  TicketComment,
  KnowledgeBaseArticle,
  SystemDiagnostics,
  CustomerHealthMetrics,
  Escalation
} from './techSupportStore'


