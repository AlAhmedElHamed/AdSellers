/**
 * Enterprise Multi-Tenant Architecture TypeScript Interfaces
 * Defines types for comprehensive multi-tenancy with isolation, security, and scalability
 */

export interface TenantConfiguration {
  tenantId: string
  name: string
  plan: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE' | 'CUSTOM'
  status: 'ACTIVE' | 'SUSPENDED' | 'MIGRATING' | 'ARCHIVED'
  createdAt: string
  updatedAt: string
  isolation: TenantIsolation
  security: MultiTenantSecurity
  customization: TenantCustomization
  billing: TenantBilling
  resourceQuotas: ResourceQuota
  metrics: TenantMetrics
  compliance: ComplianceStatus
}

export interface TenantIsolation {
  level: 'SHARED' | 'DEDICATED' | 'HYBRID' | 'FULLY_ISOLATED'
  databaseIsolation: {
    type: 'SHARED_SCHEMA' | 'SEPARATE_SCHEMA' | 'SEPARATE_DATABASE' | 'DEDICATED_CLUSTER'
    encryption: boolean
    backupIsolation: boolean
  }
  networkIsolation: {
    type: 'SHARED' | 'VLAN' | 'VPC' | 'DEDICATED'
    firewallRules: any[]
    privateEndpoints: boolean
    vpnAccess: boolean
  }
  computeIsolation: {
    type: 'SHARED' | 'DEDICATED_NODES' | 'DEDICATED_CLUSTER'
    resourceLimits: ResourceQuota
    containerIsolation: boolean
    processIsolation: boolean
  }
  storageIsolation: {
    type: 'SHARED' | 'DEDICATED_VOLUMES' | 'DEDICATED_STORAGE'
    encryption: boolean
    accessControls: boolean
    dataClassification: boolean
  }
}

export interface MultiTenantSecurity {
  encryptionLevel: 'BASIC' | 'ADVANCED' | 'ENTERPRISE' | 'GOVERNMENT'
  accessControls: {
    mfa: boolean
    sso: boolean
    rbac: boolean
    abac: boolean
    zeroTrust: boolean
  }
  auditRequirements: {
    realTime: boolean
    retention: number
    immutable: boolean
    compliance: string[]
  }
  complianceFrameworks: string[]
  dataResidency: {
    regions: string[]
    restrictions: string[]
    sovereignty: boolean
  }
  threatProtection: {
    ddos: boolean
    waf: boolean
    intrusion: boolean
    malware: boolean
    behavioral: boolean
  }
}

export interface TenantCustomization {
  branding: {
    logo: string
    colors: Record<string, string>
    fonts: Record<string, string>
    favicon: string
    customCss: string
  }
  uiCustomization: {
    theme: 'LIGHT' | 'DARK' | 'AUTO' | 'CUSTOM'
    layout: 'STANDARD' | 'COMPACT' | 'CUSTOM'
    navigation: any
    dashboard: any
    widgets: any[]
  }
  featureFlags: Record<string, boolean>
  integrations: {
    sso: any
    analytics: any
    notifications: any
    apis: any
    webhooks: any[]
  }
  localization: {
    defaultLanguage: string
    supportedLanguages: string[]
    timezone: string
    dateFormat: string
    numberFormat: string
    currency: string
  }
}

export interface TenantBilling {
  model: 'SUBSCRIPTION' | 'USAGE_BASED' | 'HYBRID' | 'CUSTOM'
  currency: string
  paymentTerms: string
  usageTracking: {
    enabled: boolean
    metrics: string[]
    granularity: 'HOURLY' | 'DAILY' | 'MONTHLY'
    realTime: boolean
  }
  invoicing: {
    frequency: 'MONTHLY' | 'QUARTERLY' | 'ANNUALLY'
    autoGeneration: boolean
    customization: any
  }
  costOptimization: {
    enabled: boolean
    recommendations: boolean
    autoOptimization: boolean
  }
}

export interface ResourceQuota {
  cpuCores: number
  memoryGb: number
  storageGb: number
  networkBandwidthMbps: number
  apiRequestsPerHour: number
  concurrentUsers: number
  databaseConnections: number
  fileUploads: number
  emailsSent: number
  customLimits: Record<string, number>
}

export interface TenantMetrics {
  performance: {
    averageResponseTime: number
    throughput: number
    errorRate: number
    uptime: number
    availability: number
  }
  resourceUsage: {
    cpu: number
    memory: number
    storage: number
    network: number
    database: number
  }
  userActivity: {
    activeUsers: number
    sessionDuration: number
    pageViews: number
    apiCalls: number
    featureUsage: Record<string, number>
  }
  businessMetrics: {
    revenue: number
    costs: number
    roi: number
    customerSatisfaction: number
    churnRate: number
  }
  healthScore: number
  trends: {
    performance: 'IMPROVING' | 'STABLE' | 'DEGRADING'
    usage: 'GROWING' | 'STABLE' | 'DECLINING'
    costs: 'OPTIMIZED' | 'STABLE' | 'INCREASING'
    security: 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION'
  }
  calculatedAt: number
  predictions: {
    nextMonthUsage: Record<string, number>
    scalingNeeds: string[]
    costForecast: number
  }
}

export interface ComplianceStatus {
  frameworks: Record<string, {
    status: 'COMPLIANT' | 'NON_COMPLIANT' | 'PARTIAL' | 'UNKNOWN'
    lastAudit: string
    nextAudit: string
    findings: any[]
    remediation: any[]
  }>
  certifications: Array<{
    name: string
    status: 'ACTIVE' | 'EXPIRED' | 'PENDING'
    expiryDate: string
    renewalRequired: boolean
  }>
  dataGovernance: {
    classification: boolean
    retention: boolean
    anonymization: boolean
    rightToBeForgotten: boolean
    consentManagement: boolean
  }
  auditTrail: {
    enabled: boolean
    retention: number
    immutable: boolean
    realTimeMonitoring: boolean
  }
}

export interface TenantAnalytics {
  overview: {
    totalTenants: number
    activeTenants: number
    revenue: number
    costs: number
    profitMargin: number
  }
  performance: {
    averageHealthScore: number
    uptimeAcrossAllTenants: number
    averageResponseTime: number
    totalApiCalls: number
  }
  resourceUtilization: {
    cpu: number
    memory: number
    storage: number
    network: number
  }
  trends: {
    tenantGrowth: Array<{ date: string; count: number }>
    revenueGrowth: Array<{ date: string; revenue: number }>
    usageGrowth: Array<{ date: string; usage: number }>
  }
  topTenants: Array<{
    tenantId: string
    name: string
    revenue: number
    usage: number
    healthScore: number
  }>
  alerts: Array<{
    tenantId: string
    type: string
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    message: string
    timestamp: string
  }>
  recommendations: Array<{
    type: 'COST_OPTIMIZATION' | 'PERFORMANCE' | 'SECURITY' | 'SCALING'
    description: string
    impact: string
    effort: 'LOW' | 'MEDIUM' | 'HIGH'
  }>
}

export interface TenantMigration {
  migrationId: string
  tenantId: string
  sourceEnvironment: string
  targetEnvironment: string
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'ROLLED_BACK'
  strategy: 'BLUE_GREEN' | 'ROLLING' | 'CANARY' | 'BIG_BANG'
  phases: Array<{
    name: string
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
    startTime?: string
    endTime?: string
    duration?: number
  }>
  dataTransfer: {
    type: 'FULL' | 'INCREMENTAL' | 'DELTA'
    progress: number
    bytesTransferred: number
    totalBytes: number
    estimatedCompletion: string
  }
  validation: {
    preChecks: boolean
    dataIntegrity: boolean
    performanceTesting: boolean
    userAcceptanceTesting: boolean
  }
  rollbackPlan: {
    available: boolean
    automated: boolean
    estimatedTime: number
  }
}

export interface TenantBackup {
  backupId: string
  tenantId: string
  type: 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL'
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
  schedule: {
    frequency: 'CONTINUOUS' | 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY'
    time: string
    timezone: string
  }
  retention: {
    daily: number
    weekly: number
    monthly: number
    yearly: number
  }
  storage: {
    location: string
    encryption: boolean
    compression: boolean
    crossRegion: boolean
  }
  recovery: {
    rto: number // Recovery Time Objective in minutes
    rpo: number // Recovery Point Objective in minutes
    testingSchedule: string
    lastTest: string
    testResults: any
  }
}

export interface TenantAlert {
  alertId: string
  tenantId: string
  type: 'PERFORMANCE' | 'SECURITY' | 'RESOURCE' | 'BILLING' | 'COMPLIANCE'
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'SUPPRESSED'
  title: string
  description: string
  timestamp: string
  source: string
  metrics: any
  actions: Array<{
    type: 'NOTIFICATION' | 'AUTO_REMEDIATION' | 'ESCALATION'
    status: 'PENDING' | 'EXECUTED' | 'FAILED'
    details: any
  }>
  escalation: {
    level: number
    nextEscalation: string
    recipients: string[]
  }
}

export interface TenantAuditLog {
  logId: string
  tenantId: string
  timestamp: string
  action: string
  actor: {
    type: 'USER' | 'SYSTEM' | 'API'
    id: string
    name: string
    ipAddress: string
  }
  resource: {
    type: string
    id: string
    name: string
  }
  details: {
    before?: any
    after?: any
    metadata: any
  }
  compliance: {
    frameworks: string[]
    retention: number
    immutable: boolean
  }
  risk: {
    level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    factors: string[]
    mitigation: string[]
  }
}

export interface TenantScaling {
  scalingId: string
  tenantId: string
  type: 'MANUAL' | 'AUTO' | 'SCHEDULED' | 'PREDICTIVE'
  direction: 'UP' | 'DOWN'
  trigger: {
    metric: string
    threshold: number
    duration: number
  }
  resources: {
    cpu: { from: number; to: number }
    memory: { from: number; to: number }
    storage: { from: number; to: number }
  }
  status: 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  timeline: {
    startTime: string
    estimatedCompletion: string
    actualCompletion?: string
  }
  impact: {
    downtime: number
    performanceImpact: string
    costImpact: number
  }
}

export interface TenantGovernance {
  policies: Array<{
    id: string
    name: string
    type: 'DATA' | 'ACCESS' | 'SECURITY' | 'COMPLIANCE' | 'OPERATIONAL'
    rules: any[]
    enforcement: 'ADVISORY' | 'MANDATORY' | 'BLOCKING'
    exceptions: any[]
  }>
  dataClassification: {
    levels: string[]
    rules: any[]
    autoClassification: boolean
  }
  accessGovernance: {
    roleBasedAccess: boolean
    attributeBasedAccess: boolean
    privilegedAccess: boolean
    accessReviews: {
      frequency: string
      automated: boolean
    }
  }
  riskManagement: {
    riskAssessment: boolean
    threatModeling: boolean
    vulnerabilityManagement: boolean
    incidentResponse: any
  }
}

export interface TenantOptimization {
  costOptimization: {
    recommendations: Array<{
      type: 'RESOURCE_RIGHTSIZING' | 'RESERVED_CAPACITY' | 'USAGE_OPTIMIZATION'
      description: string
      potentialSavings: number
      effort: 'LOW' | 'MEDIUM' | 'HIGH'
      risk: 'LOW' | 'MEDIUM' | 'HIGH'
    }>
    autoOptimization: {
      enabled: boolean
      rules: any[]
      safeguards: any[]
    }
  }
  performanceOptimization: {
    recommendations: Array<{
      type: 'CACHING' | 'DATABASE' | 'NETWORK' | 'APPLICATION'
      description: string
      expectedImprovement: string
      implementation: any
    }>
    autoTuning: {
      enabled: boolean
      parameters: any[]
      monitoring: boolean
    }
  }
  securityOptimization: {
    recommendations: Array<{
      type: 'ACCESS_CONTROL' | 'ENCRYPTION' | 'MONITORING' | 'COMPLIANCE'
      description: string
      riskReduction: string
      priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    }>
    continuousImprovement: {
      enabled: boolean
      assessmentFrequency: string
      autoRemediation: boolean
    }
  }
}


