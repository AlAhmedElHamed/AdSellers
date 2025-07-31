/**
 * Optimized Data Synchronization TypeScript Interfaces
 * Defines types for high-performance data sync with intelligent optimization
 */

export interface SyncConfiguration {
  name: string
  source: {
    type: 'DATABASE' | 'API' | 'FILE' | 'STREAM'
    connectionString: string
    credentials: any
    options: Record<string, any>
  }
  target: {
    type: 'DATABASE' | 'API' | 'FILE' | 'STREAM'
    connectionString: string
    credentials: any
    options: Record<string, any>
  }
  entities: string[]
  syncMode: 'FULL' | 'INCREMENTAL' | 'DELTA' | 'REAL_TIME'
  schedule: {
    type: 'MANUAL' | 'SCHEDULED' | 'EVENT_DRIVEN' | 'CONTINUOUS'
    cronExpression?: string
    interval?: number
    triggers?: string[]
  }
  conflictResolution: ConflictResolutionRule[]
  transformations: DataTransformation[]
  validation: ValidationRule[]
  performance: {
    batchSize: number
    parallelWorkers: number
    timeout: number
    retryPolicy: RetryPolicy
    caching: CachingConfig
  }
  monitoring: {
    enabled: boolean
    alertThresholds: AlertThreshold[]
    notifications: NotificationConfig[]
  }
  minThroughput: number
  maxLatency: number
}

export interface DataSyncJob {
  id: string
  name: string
  status: 'INITIALIZING' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  config: SyncConfiguration
  startTime: number
  endTime?: number
  progress: number
  estimatedCompletion: number
  metrics: SyncMetrics
  pipeline: SyncPipeline
  result?: SyncResult
  errors?: SyncError[]
}

export interface SyncMetrics {
  recordsProcessed: number
  recordsPerSecond: number
  errorRate: number
  conflictsDetected: number
  conflictsResolved: number
  autoResolvedConflicts: number
  throughput: number
  latency: number
  progress: number
  estimatedTimeRemaining: number
  bandwidthUsage: number
  cpuUsage: number
  memoryUsage: number
  cacheHitRate: number
  compressionRatio: number
  efficiency: number
  calculatedAt: number
  recommendations: string[]
}

export interface ConflictResolutionRule {
  id: string
  name: string
  entityType: string
  conflictType: 'VALUE_MISMATCH' | 'CONCURRENT_UPDATE' | 'SCHEMA_CHANGE' | 'DELETION_CONFLICT'
  strategy: 'SOURCE_WINS' | 'TARGET_WINS' | 'LATEST_TIMESTAMP' | 'MERGE_VALUES' | 'MANUAL_REVIEW' | 'ML_SUGGESTION'
  conditions: Array<{
    field: string
    operator: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS' | 'REGEX'
    value: any
  }>
  priority: number
  autoApply: boolean
  confidenceThreshold?: number
}

export interface DataTransformation {
  id: string
  name: string
  type: 'FIELD_MAPPING' | 'VALUE_TRANSFORMATION' | 'AGGREGATION' | 'FILTERING' | 'ENRICHMENT' | 'VALIDATION'
  sourceField?: string
  targetField?: string
  transformation: {
    function: string
    parameters: Record<string, any>
    conditions?: Array<{
      field: string
      operator: string
      value: any
    }>
  }
  order: number
  enabled: boolean
  errorHandling: 'SKIP' | 'FAIL' | 'DEFAULT_VALUE' | 'LOG_AND_CONTINUE'
}

export interface SyncPipeline {
  id: string
  stages: Array<{
    name: string
    type: 'EXTRACT' | 'TRANSFORM' | 'VALIDATE' | 'LOAD' | 'CONFLICT_RESOLUTION'
    config: any
    dependencies: string[]
    parallelizable: boolean
    estimatedDuration: number
  }>
  optimization: {
    parallelExecution: boolean
    intelligentBatching: boolean
    adaptiveThrottling: boolean
    resourceOptimization: boolean
  }
  monitoring: {
    realTimeMetrics: boolean
    performanceAlerts: boolean
    bottleneckDetection: boolean
  }
}

export interface RealTimeSync {
  id: string
  syncId: string
  status: 'ACTIVE' | 'PAUSED' | 'DISCONNECTED' | 'ERROR'
  websocketUrl: string
  entities: string[]
  conflictResolution: 'AUTO' | 'MANUAL' | 'HYBRID'
  metrics: {
    messagesProcessed: number
    averageLatency: number
    conflictsDetected: number
    throughput: number
    errorRate: number
  }
  lastActivity: number
}

export interface BatchSyncConfig {
  batchSize?: number
  maxBatchSize?: number
  minBatchSize?: number
  adaptiveBatching?: boolean
  parallelWorkers?: number
  timeout?: number
  retryPolicy?: RetryPolicy
  compressionLevel?: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH'
  estimatedRecordSize?: number
  networkLatency?: number
  processingPower?: number
}

export interface ValidationRule {
  id: string
  name: string
  field: string
  rules: Array<{
    type: 'REQUIRED' | 'TYPE_CHECK' | 'RANGE' | 'PATTERN' | 'CUSTOM' | 'BUSINESS_RULE'
    parameters: any
    errorMessage: string
  }>
  severity: 'ERROR' | 'WARNING' | 'INFO'
  autoCorrect: boolean
  correctionStrategy?: {
    type: 'DEFAULT_VALUE' | 'CALCULATION' | 'LOOKUP' | 'ML_PREDICTION'
    parameters: any
  }
}

export interface RetryPolicy {
  maxRetries: number
  backoffStrategy: 'LINEAR' | 'EXPONENTIAL' | 'FIXED' | 'ADAPTIVE'
  baseDelay: number
  maxDelay: number
  jitter: boolean
  retryableErrors: string[]
}

export interface CachingConfig {
  enabled: boolean
  strategy: 'LRU' | 'LFU' | 'TTL' | 'ADAPTIVE'
  maxSize: number
  ttl: number
  compressionEnabled: boolean
  distributedCache: boolean
  cacheWarmup: boolean
}

export interface AlertThreshold {
  metric: string
  operator: 'GREATER_THAN' | 'LESS_THAN' | 'EQUALS' | 'PERCENTAGE_CHANGE'
  value: number
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  duration: number
  cooldown: number
}

export interface NotificationConfig {
  type: 'EMAIL' | 'SMS' | 'WEBHOOK' | 'SLACK' | 'TEAMS'
  recipients: string[]
  template: string
  conditions: Array<{
    severity: string
    events: string[]
  }>
  rateLimiting: {
    enabled: boolean
    maxNotifications: number
    timeWindow: number
  }
}

export interface SyncResult {
  recordsProcessed: number
  recordsSuccessful: number
  recordsFailed: number
  conflictsDetected: number
  conflictsResolved: number
  transformationsApplied: number
  validationErrors: number
  duration: number
  throughput: number
  efficiency: number
  summary: string
  details: {
    entityResults: Record<string, {
      processed: number
      successful: number
      failed: number
      conflicts: number
    }>
    performanceMetrics: SyncMetrics
    errors: SyncError[]
    warnings: string[]
  }
}

export interface SyncError {
  id: string
  timestamp: number
  severity: 'ERROR' | 'WARNING' | 'INFO'
  stage: string
  entityType?: string
  entityId?: string
  errorCode: string
  message: string
  details: any
  stackTrace?: string
  recoverable: boolean
  retryCount: number
  resolution?: {
    strategy: string
    applied: boolean
    result: string
  }
}

export interface DeltaSyncConfig {
  changeDetectionStrategy: 'TIMESTAMP' | 'CHECKSUM' | 'FIELD_COMPARISON' | 'LOG_BASED'
  timestampField?: string
  checksumField?: string
  comparisonFields?: string[]
  lastSyncTimestamp: number
  incrementalKey: string
  deletionHandling: 'SOFT_DELETE' | 'HARD_DELETE' | 'IGNORE' | 'ARCHIVE'
  conflictDetection: 'OPTIMISTIC' | 'PESSIMISTIC' | 'HYBRID'
}

export interface SyncPerformanceOptimization {
  connectionPooling: {
    enabled: boolean
    maxConnections: number
    minConnections: number
    idleTimeout: number
    connectionTimeout: number
    validationQuery?: string
  }
  queryOptimization: {
    enabled: boolean
    indexHints: boolean
    queryPlanning: boolean
    statisticsUpdate: boolean
    parallelQueries: boolean
  }
  networkOptimization: {
    compression: boolean
    keepAlive: boolean
    pipelining: boolean
    multiplexing: boolean
    bufferSize: number
  }
  memoryOptimization: {
    streamingEnabled: boolean
    bufferManagement: 'AUTO' | 'MANUAL'
    garbageCollection: 'AGGRESSIVE' | 'CONSERVATIVE'
    memoryThreshold: number
  }
}

export interface ConflictAnalysis {
  conflictId: string
  entityType: string
  entityId: string
  conflictType: string
  detectedAt: number
  sourceValue: any
  targetValue: any
  metadata: {
    sourceTimestamp?: number
    targetTimestamp?: number
    sourceVersion?: string
    targetVersion?: string
    userContext?: any
  }
  mlSuggestion?: {
    recommendedResolution: string
    confidence: number
    reasoning: string
    alternativeOptions: Array<{
      resolution: string
      confidence: number
      pros: string[]
      cons: string[]
    }>
  }
  businessImpact: {
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    affectedEntities: string[]
    estimatedCost: number
    riskAssessment: string
  }
}

export interface SyncHealthCheck {
  syncId: string
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY' | 'UNKNOWN'
  lastCheck: number
  checks: Array<{
    name: string
    status: 'PASS' | 'FAIL' | 'WARNING'
    message: string
    duration: number
    details?: any
  }>
  performance: {
    throughput: number
    latency: number
    errorRate: number
    resourceUsage: {
      cpu: number
      memory: number
      network: number
      storage: number
    }
  }
  recommendations: Array<{
    type: 'PERFORMANCE' | 'RELIABILITY' | 'SECURITY' | 'MAINTENANCE'
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    description: string
    action: string
    estimatedImpact: string
  }>
}

export interface SyncAuditLog {
  id: string
  syncId: string
  timestamp: number
  action: 'START' | 'STOP' | 'PAUSE' | 'RESUME' | 'CONFIG_CHANGE' | 'CONFLICT_RESOLUTION' | 'ERROR'
  user: string
  details: {
    before?: any
    after?: any
    reason?: string
    metadata?: any
  }
  impact: {
    recordsAffected: number
    entitiesAffected: string[]
    performanceImpact: string
  }
}

export interface SyncScheduler {
  scheduleId: string
  syncId: string
  schedule: {
    type: 'CRON' | 'INTERVAL' | 'EVENT'
    expression: string
    timezone: string
    enabled: boolean
  }
  nextExecution: number
  lastExecution?: {
    timestamp: number
    status: 'SUCCESS' | 'FAILURE' | 'PARTIAL'
    duration: number
    recordsProcessed: number
  }
  dependencies: Array<{
    syncId: string
    condition: 'SUCCESS' | 'COMPLETION' | 'CUSTOM'
    timeout: number
  }>
  notifications: {
    onSuccess: boolean
    onFailure: boolean
    onDelay: boolean
    recipients: string[]
  }
}


