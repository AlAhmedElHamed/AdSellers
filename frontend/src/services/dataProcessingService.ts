import { ref, computed } from 'vue'
import { useApi } from '@/plugins/api'
import { useAuth } from '@/stores/auth'
import { useNotification } from '@/stores/notifications'

// Types
export interface DataProcessor {
  id: string
  name: string
  type: 'aggregation' | 'transformation' | 'enrichment' | 'validation' | 'filtering'
  status: 'active' | 'inactive' | 'error'
  config: Record<string, any>
  inputSchema: DataSchema
  outputSchema: DataSchema
  createdAt: Date
  updatedAt: Date
}

export interface DataSchema {
  fields: DataField[]
  constraints: DataConstraint[]
  indexes: DataIndex[]
}

export interface DataField {
  name: string
  type: 'string' | 'number' | 'boolean' | 'date' | 'object' | 'array'
  required: boolean
  description?: string
  defaultValue?: any
  validation?: ValidationRule[]
}

export interface DataConstraint {
  type: 'unique' | 'foreign_key' | 'check' | 'not_null'
  fields: string[]
  reference?: string
  condition?: string
}

export interface DataIndex {
  name: string
  fields: string[]
  type: 'btree' | 'hash' | 'gin' | 'gist'
  unique: boolean
}

export interface ValidationRule {
  type: 'min' | 'max' | 'pattern' | 'enum' | 'custom'
  value: any
  message?: string
}

export interface ProcessingJob {
  id: string
  name: string
  type: 'batch' | 'stream' | 'scheduled'
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'
  processors: string[]
  inputSource: DataSource
  outputDestination: DataDestination
  config: ProcessingConfig
  metrics: ProcessingMetrics
  createdAt: Date
  startedAt?: Date
  completedAt?: Date
  error?: string
}

export interface DataSource {
  type: 'database' | 'api' | 'file' | 'stream' | 'queue'
  connection: string
  query?: string
  filters?: Record<string, any>
  pagination?: PaginationConfig
}

export interface DataDestination {
  type: 'database' | 'api' | 'file' | 'cache' | 'queue'
  connection: string
  table?: string
  format?: 'json' | 'csv' | 'parquet' | 'avro'
  compression?: 'gzip' | 'lz4' | 'snappy'
}

export interface PaginationConfig {
  page: number
  limit: number
  offset?: number
  cursor?: string
}

export interface ProcessingConfig {
  batchSize: number
  parallelism: number
  retryAttempts: number
  timeout: number
  errorHandling: 'skip' | 'retry' | 'fail'
  checkpoints: boolean
  monitoring: boolean
}

export interface ProcessingMetrics {
  recordsProcessed: number
  recordsSkipped: number
  recordsFailed: number
  processingTime: number
  throughput: number
  memoryUsage: number
  cpuUsage: number
  errors: ProcessingError[]
}

export interface ProcessingError {
  id: string
  type: 'validation' | 'transformation' | 'connection' | 'timeout' | 'memory'
  message: string
  record?: any
  processor?: string
  timestamp: Date
  severity: 'low' | 'medium' | 'high' | 'critical'
}

export interface DataPipeline {
  id: string
  name: string
  description?: string
  status: 'active' | 'inactive' | 'error'
  processors: DataProcessor[]
  schedule?: ScheduleConfig
  triggers: TriggerConfig[]
  monitoring: MonitoringConfig
  createdAt: Date
  updatedAt: Date
  lastRun?: Date
  nextRun?: Date
}

export interface ScheduleConfig {
  type: 'cron' | 'interval' | 'manual'
  expression: string
  timezone: string
  enabled: boolean
}

export interface TriggerConfig {
  type: 'data_change' | 'time_based' | 'event_based' | 'manual'
  condition: string
  enabled: boolean
}

export interface MonitoringConfig {
  alerts: AlertConfig[]
  metrics: string[]
  retention: number
  notifications: NotificationConfig[]
}

export interface AlertConfig {
  name: string
  condition: string
  threshold: number
  severity: 'info' | 'warning' | 'error' | 'critical'
  enabled: boolean
}

export interface NotificationConfig {
  type: 'email' | 'slack' | 'webhook' | 'sms'
  recipients: string[]
  template: string
  enabled: boolean
}

export interface DataQualityReport {
  id: string
  pipelineId: string
  jobId: string
  timestamp: Date
  metrics: QualityMetrics
  issues: QualityIssue[]
  recommendations: string[]
}

export interface QualityMetrics {
  completeness: number
  accuracy: number
  consistency: number
  validity: number
  uniqueness: number
  timeliness: number
  overall: number
}

export interface QualityIssue {
  type: 'missing_data' | 'invalid_format' | 'duplicate' | 'outlier' | 'inconsistent'
  field: string
  count: number
  percentage: number
  examples: any[]
  severity: 'low' | 'medium' | 'high' | 'critical'
}

class DataProcessingService {
  private api = useApi()
  private auth = useAuth()
  private notifications = useNotification()

  // Data Processors Management
  async getProcessors(filters?: Record<string, any>): Promise<DataProcessor[]> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<DataProcessor[]>(`/data-processing/processors?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load data processors')
      throw error
    }
  }

  async getProcessor(id: string): Promise<DataProcessor> {
    try {
      return await this.api.get<DataProcessor>(`/data-processing/processors/${id}`)
    } catch (error) {
      this.notifications.error('Failed to load processor')
      throw error
    }
  }

  async createProcessor(processor: Omit<DataProcessor, 'id' | 'createdAt' | 'updatedAt'>): Promise<DataProcessor> {
    try {
      const result = await this.api.post<DataProcessor>('/data-processing/processors', processor)
      this.notifications.success('Data processor created successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to create processor')
      throw error
    }
  }

  async updateProcessor(id: string, updates: Partial<DataProcessor>): Promise<DataProcessor> {
    try {
      const result = await this.api.put<DataProcessor>(`/data-processing/processors/${id}`, updates)
      this.notifications.success('Processor updated successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to update processor')
      throw error
    }
  }

  async deleteProcessor(id: string): Promise<void> {
    try {
      await this.api.delete(`/data-processing/processors/${id}`)
      this.notifications.success('Processor deleted successfully')
    } catch (error) {
      this.notifications.error('Failed to delete processor')
      throw error
    }
  }

  async testProcessor(id: string, sampleData: any[]): Promise<{ success: boolean; results: any[]; errors: ProcessingError[] }> {
    try {
      return await this.api.post(`/data-processing/processors/${id}/test`, { sampleData })
    } catch (error) {
      this.notifications.error('Failed to test processor')
      throw error
    }
  }

  // Processing Jobs Management
  async getJobs(filters?: Record<string, any>): Promise<ProcessingJob[]> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<ProcessingJob[]>(`/data-processing/jobs?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load processing jobs')
      throw error
    }
  }

  async getJob(id: string): Promise<ProcessingJob> {
    try {
      return await this.api.get<ProcessingJob>(`/data-processing/jobs/${id}`)
    } catch (error) {
      this.notifications.error('Failed to load job')
      throw error
    }
  }

  async createJob(job: Omit<ProcessingJob, 'id' | 'status' | 'metrics' | 'createdAt'>): Promise<ProcessingJob> {
    try {
      const result = await this.api.post<ProcessingJob>('/data-processing/jobs', job)
      this.notifications.success('Processing job created successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to create job')
      throw error
    }
  }

  async startJob(id: string): Promise<ProcessingJob> {
    try {
      const result = await this.api.post<ProcessingJob>(`/data-processing/jobs/${id}/start`)
      this.notifications.success('Job started successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to start job')
      throw error
    }
  }

  async stopJob(id: string): Promise<ProcessingJob> {
    try {
      const result = await this.api.post<ProcessingJob>(`/data-processing/jobs/${id}/stop`)
      this.notifications.success('Job stopped successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to stop job')
      throw error
    }
  }

  async cancelJob(id: string): Promise<ProcessingJob> {
    try {
      const result = await this.api.post<ProcessingJob>(`/data-processing/jobs/${id}/cancel`)
      this.notifications.success('Job cancelled successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to cancel job')
      throw error
    }
  }

  async retryJob(id: string): Promise<ProcessingJob> {
    try {
      const result = await this.api.post<ProcessingJob>(`/data-processing/jobs/${id}/retry`)
      this.notifications.success('Job retry initiated')
      return result
    } catch (error) {
      this.notifications.error('Failed to retry job')
      throw error
    }
  }

  async getJobLogs(id: string, filters?: { level?: string; limit?: number; offset?: number }): Promise<{ logs: any[]; total: number }> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get(`/data-processing/jobs/${id}/logs?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load job logs')
      throw error
    }
  }

  // Data Pipelines Management
  async getPipelines(filters?: Record<string, any>): Promise<DataPipeline[]> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<DataPipeline[]>(`/data-processing/pipelines?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load pipelines')
      throw error
    }
  }

  async getPipeline(id: string): Promise<DataPipeline> {
    try {
      return await this.api.get<DataPipeline>(`/data-processing/pipelines/${id}`)
    } catch (error) {
      this.notifications.error('Failed to load pipeline')
      throw error
    }
  }

  async createPipeline(pipeline: Omit<DataPipeline, 'id' | 'createdAt' | 'updatedAt'>): Promise<DataPipeline> {
    try {
      const result = await this.api.post<DataPipeline>('/data-processing/pipelines', pipeline)
      this.notifications.success('Pipeline created successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to create pipeline')
      throw error
    }
  }

  async updatePipeline(id: string, updates: Partial<DataPipeline>): Promise<DataPipeline> {
    try {
      const result = await this.api.put<DataPipeline>(`/data-processing/pipelines/${id}`, updates)
      this.notifications.success('Pipeline updated successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to update pipeline')
      throw error
    }
  }

  async deletePipeline(id: string): Promise<void> {
    try {
      await this.api.delete(`/data-processing/pipelines/${id}`)
      this.notifications.success('Pipeline deleted successfully')
    } catch (error) {
      this.notifications.error('Failed to delete pipeline')
      throw error
    }
  }

  async runPipeline(id: string, config?: Partial<ProcessingConfig>): Promise<ProcessingJob> {
    try {
      const result = await this.api.post<ProcessingJob>(`/data-processing/pipelines/${id}/run`, config)
      this.notifications.success('Pipeline execution started')
      return result
    } catch (error) {
      this.notifications.error('Failed to run pipeline')
      throw error
    }
  }

  async validatePipeline(id: string): Promise<{ valid: boolean; issues: string[] }> {
    try {
      return await this.api.post(`/data-processing/pipelines/${id}/validate`)
    } catch (error) {
      this.notifications.error('Failed to validate pipeline')
      throw error
    }
  }

  // Data Quality Management
  async getQualityReports(pipelineId?: string, filters?: Record<string, any>): Promise<DataQualityReport[]> {
    try {
      const params = new URLSearchParams()
      if (pipelineId) params.append('pipelineId', pipelineId)
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<DataQualityReport[]>(`/data-processing/quality/reports?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load quality reports')
      throw error
    }
  }

  async getQualityReport(id: string): Promise<DataQualityReport> {
    try {
      return await this.api.get<DataQualityReport>(`/data-processing/quality/reports/${id}`)
    } catch (error) {
      this.notifications.error('Failed to load quality report')
      throw error
    }
  }

  async runQualityCheck(pipelineId: string, jobId?: string): Promise<DataQualityReport> {
    try {
      const result = await this.api.post<DataQualityReport>('/data-processing/quality/check', {
        pipelineId,
        jobId
      })
      this.notifications.success('Quality check completed')
      return result
    } catch (error) {
      this.notifications.error('Failed to run quality check')
      throw error
    }
  }

  // Data Transformation Utilities
  async transformData(data: any[], transformations: any[]): Promise<{ success: boolean; data: any[]; errors: ProcessingError[] }> {
    try {
      return await this.api.post('/data-processing/transform', {
        data,
        transformations
      })
    } catch (error) {
      this.notifications.error('Failed to transform data')
      throw error
    }
  }

  async validateData(data: any[], schema: DataSchema): Promise<{ valid: boolean; errors: ProcessingError[] }> {
    try {
      return await this.api.post('/data-processing/validate', {
        data,
        schema
      })
    } catch (error) {
      this.notifications.error('Failed to validate data')
      throw error
    }
  }

  async enrichData(data: any[], enrichmentConfig: any): Promise<{ success: boolean; data: any[]; errors: ProcessingError[] }> {
    try {
      return await this.api.post('/data-processing/enrich', {
        data,
        enrichmentConfig
      })
    } catch (error) {
      this.notifications.error('Failed to enrich data')
      throw error
    }
  }

  // Monitoring and Metrics
  async getProcessingMetrics(timeRange?: { start: Date; end: Date }): Promise<{
    totalJobs: number
    successfulJobs: number
    failedJobs: number
    avgProcessingTime: number
    throughput: number
    errorRate: number
    topErrors: ProcessingError[]
  }> {
    try {
      const params = new URLSearchParams()
      if (timeRange) {
        params.append('start', timeRange.start.toISOString())
        params.append('end', timeRange.end.toISOString())
      }

      return await this.api.get(`/data-processing/metrics?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load processing metrics')
      throw error
    }
  }

  async getSystemHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy'
    components: Array<{
      name: string
      status: 'healthy' | 'degraded' | 'unhealthy'
      message?: string
      lastCheck: Date
    }>
    metrics: {
      cpuUsage: number
      memoryUsage: number
      diskUsage: number
      queueDepth: number
      activeJobs: number
    }
  }> {
    try {
      return await this.api.get('/data-processing/health')
    } catch (error) {
      this.notifications.error('Failed to load system health')
      throw error
    }
  }

  // Data Export and Import
  async exportData(query: string, format: 'json' | 'csv' | 'parquet' = 'json'): Promise<{ downloadUrl: string; expiresAt: Date }> {
    try {
      return await this.api.post('/data-processing/export', {
        query,
        format
      })
    } catch (error) {
      this.notifications.error('Failed to export data')
      throw error
    }
  }

  async importData(file: File, config: {
    format: 'json' | 'csv' | 'excel'
    destination: DataDestination
    mapping?: Record<string, string>
    validation?: DataSchema
  }): Promise<ProcessingJob> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('config', JSON.stringify(config))

      const result = await this.api.upload<ProcessingJob>('/data-processing/import', file)
      this.notifications.success('Data import started')
      return result
    } catch (error) {
      this.notifications.error('Failed to import data')
      throw error
    }
  }

  // Utility Methods
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    } else {
      return `${seconds}s`
    }
  }

  formatThroughput(recordsPerSecond: number): string {
    if (recordsPerSecond >= 1000000) {
      return `${(recordsPerSecond / 1000000).toFixed(1)}M/s`
    } else if (recordsPerSecond >= 1000) {
      return `${(recordsPerSecond / 1000).toFixed(1)}K/s`
    } else {
      return `${recordsPerSecond.toFixed(0)}/s`
    }
  }

  getStatusColor(status: string): string {
    const colors = {
      active: 'success',
      inactive: 'secondary',
      pending: 'warning',
      running: 'info',
      completed: 'success',
      failed: 'danger',
      cancelled: 'secondary',
      error: 'danger'
    }
    return colors[status] || 'secondary'
  }

  getSeverityColor(severity: string): string {
    const colors = {
      low: 'info',
      medium: 'warning',
      high: 'danger',
      critical: 'danger'
    }
    return colors[severity] || 'secondary'
  }
}

// Singleton instance
let dataProcessingInstance: DataProcessingService | null = null

export const useDataProcessing = () => {
  if (!dataProcessingInstance) {
    dataProcessingInstance = new DataProcessingService()
  }

  const dataProcessingService = dataProcessingInstance

  // Reactive state
  const loading = ref(false)
  const error = ref<string | null>(null)

  return {
    dataProcessingService,
    loading,
    error,

    // Processors
    getProcessors: dataProcessingService.getProcessors.bind(dataProcessingService),
    getProcessor: dataProcessingService.getProcessor.bind(dataProcessingService),
    createProcessor: dataProcessingService.createProcessor.bind(dataProcessingService),
    updateProcessor: dataProcessingService.updateProcessor.bind(dataProcessingService),
    deleteProcessor: dataProcessingService.deleteProcessor.bind(dataProcessingService),
    testProcessor: dataProcessingService.testProcessor.bind(dataProcessingService),

    // Jobs
    getJobs: dataProcessingService.getJobs.bind(dataProcessingService),
    getJob: dataProcessingService.getJob.bind(dataProcessingService),
    createJob: dataProcessingService.createJob.bind(dataProcessingService),
    startJob: dataProcessingService.startJob.bind(dataProcessingService),
    stopJob: dataProcessingService.stopJob.bind(dataProcessingService),
    cancelJob: dataProcessingService.cancelJob.bind(dataProcessingService),
    retryJob: dataProcessingService.retryJob.bind(dataProcessingService),
    getJobLogs: dataProcessingService.getJobLogs.bind(dataProcessingService),

    // Pipelines
    getPipelines: dataProcessingService.getPipelines.bind(dataProcessingService),
    getPipeline: dataProcessingService.getPipeline.bind(dataProcessingService),
    createPipeline: dataProcessingService.createPipeline.bind(dataProcessingService),
    updatePipeline: dataProcessingService.updatePipeline.bind(dataProcessingService),
    deletePipeline: dataProcessingService.deletePipeline.bind(dataProcessingService),
    runPipeline: dataProcessingService.runPipeline.bind(dataProcessingService),
    validatePipeline: dataProcessingService.validatePipeline.bind(dataProcessingService),

    // Quality
    getQualityReports: dataProcessingService.getQualityReports.bind(dataProcessingService),
    getQualityReport: dataProcessingService.getQualityReport.bind(dataProcessingService),
    runQualityCheck: dataProcessingService.runQualityCheck.bind(dataProcessingService),

    // Transformations
    transformData: dataProcessingService.transformData.bind(dataProcessingService),
    validateData: dataProcessingService.validateData.bind(dataProcessingService),
    enrichData: dataProcessingService.enrichData.bind(dataProcessingService),

    // Monitoring
    getProcessingMetrics: dataProcessingService.getProcessingMetrics.bind(dataProcessingService),
    getSystemHealth: dataProcessingService.getSystemHealth.bind(dataProcessingService),

    // Import/Export
    exportData: dataProcessingService.exportData.bind(dataProcessingService),
    importData: dataProcessingService.importData.bind(dataProcessingService),

    // Utilities
    formatBytes: dataProcessingService.formatBytes.bind(dataProcessingService),
    formatDuration: dataProcessingService.formatDuration.bind(dataProcessingService),
    formatThroughput: dataProcessingService.formatThroughput.bind(dataProcessingService),
    getStatusColor: dataProcessingService.getStatusColor.bind(dataProcessingService),
    getSeverityColor: dataProcessingService.getSeverityColor.bind(dataProcessingService)
  }
}

export default DataProcessingService


