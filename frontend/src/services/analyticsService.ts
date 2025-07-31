import { ref, computed } from 'vue'
import { useApi } from '@/plugins/api'
import { useAuth } from '@/stores/auth'
import { useNotification } from '@/stores/notifications'

// Types
export interface AnalyticsQuery {
  id?: string
  name: string
  description?: string
  query: string
  parameters: QueryParameter[]
  resultSchema: ResultSchema
  createdAt?: Date
  updatedAt?: Date
  createdBy?: string
}

export interface QueryParameter {
  name: string
  type: 'string' | 'number' | 'boolean' | 'date' | 'array'
  required: boolean
  defaultValue?: any
  description?: string
  validation?: ValidationRule[]
}

export interface ValidationRule {
  type: 'min' | 'max' | 'pattern' | 'enum' | 'custom'
  value: any
  message?: string
}

export interface ResultSchema {
  columns: ResultColumn[]
  totalRows?: number
  executionTime?: number
  cacheHit?: boolean
}

export interface ResultColumn {
  name: string
  type: 'string' | 'number' | 'boolean' | 'date' | 'object'
  description?: string
  format?: string
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max' | 'distinct'
}

export interface AnalyticsReport {
  id?: string
  name: string
  description?: string
  type: 'dashboard' | 'chart' | 'table' | 'kpi' | 'custom'
  config: ReportConfig
  queries: string[]
  schedule?: ScheduleConfig
  recipients?: string[]
  createdAt?: Date
  updatedAt?: Date
  lastGenerated?: Date
}

export interface ReportConfig {
  layout: 'grid' | 'tabs' | 'accordion' | 'single'
  theme: 'light' | 'dark' | 'auto'
  refreshInterval?: number
  filters: FilterConfig[]
  visualizations: VisualizationConfig[]
  exportFormats: ('pdf' | 'excel' | 'csv' | 'png')[]
}

export interface FilterConfig {
  name: string
  type: 'select' | 'multiselect' | 'date' | 'daterange' | 'text' | 'number'
  field: string
  options?: FilterOption[]
  defaultValue?: any
  required: boolean
}

export interface FilterOption {
  label: string
  value: any
}

export interface VisualizationConfig {
  id: string
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'area' | 'scatter' | 'table' | 'kpi' | 'gauge'
  title: string
  queryId: string
  position: { x: number; y: number; width: number; height: number }
  config: ChartConfig
}

export interface ChartConfig {
  xAxis?: string
  yAxis?: string[]
  groupBy?: string
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max'
  colors?: string[]
  showLegend?: boolean
  showGrid?: boolean
  showTooltip?: boolean
  responsive?: boolean
  animation?: boolean
}

export interface ScheduleConfig {
  type: 'once' | 'daily' | 'weekly' | 'monthly' | 'cron'
  time?: string
  timezone?: string
  enabled: boolean
  parameters?: Record<string, any>
}

export interface AnalyticsMetric {
  id: string
  name: string
  description?: string
  value: number
  unit?: string
  trend?: 'up' | 'down' | 'stable'
  trendPercentage?: number
  target?: number
  threshold?: MetricThreshold
  timestamp: Date
  dimensions?: Record<string, any>
}

export interface MetricThreshold {
  warning: number
  critical: number
  operator: 'gt' | 'lt' | 'gte' | 'lte' | 'eq' | 'ne'
}

export interface AnalyticsDashboard {
  id?: string
  name: string
  description?: string
  layout: DashboardLayout
  widgets: DashboardWidget[]
  filters: GlobalFilter[]
  permissions: DashboardPermission[]
  createdAt?: Date
  updatedAt?: Date
  isPublic?: boolean
}

export interface DashboardLayout {
  type: 'grid' | 'flex' | 'absolute'
  columns: number
  gap: number
  padding: number
}

export interface DashboardWidget {
  id: string
  type: 'chart' | 'table' | 'kpi' | 'text' | 'image' | 'iframe'
  title: string
  position: WidgetPosition
  config: WidgetConfig
  dataSource?: string
  refreshInterval?: number
}

export interface WidgetPosition {
  x: number
  y: number
  width: number
  height: number
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
}

export interface WidgetConfig {
  visualization?: VisualizationConfig
  table?: TableConfig
  kpi?: KpiConfig
  text?: TextConfig
  iframe?: IframeConfig
}

export interface TableConfig {
  columns: TableColumn[]
  pagination: boolean
  sorting: boolean
  filtering: boolean
  export: boolean
  rowsPerPage: number
}

export interface TableColumn {
  key: string
  label: string
  type: 'string' | 'number' | 'date' | 'boolean' | 'link' | 'image'
  sortable: boolean
  filterable: boolean
  width?: number
  format?: string
  align?: 'left' | 'center' | 'right'
}

export interface KpiConfig {
  value: string
  label: string
  unit?: string
  format?: string
  trend?: boolean
  target?: number
  color?: string
  icon?: string
}

export interface TextConfig {
  content: string
  format: 'plain' | 'markdown' | 'html'
  alignment: 'left' | 'center' | 'right'
  fontSize: number
  color?: string
}

export interface IframeConfig {
  url: string
  height: number
  sandbox?: string[]
}

export interface GlobalFilter {
  name: string
  type: 'select' | 'multiselect' | 'date' | 'daterange' | 'text'
  field: string
  options?: FilterOption[]
  defaultValue?: any
  applies: string[]
}

export interface DashboardPermission {
  userId?: string
  roleId?: string
  permission: 'view' | 'edit' | 'admin'
}

export interface AnalyticsInsight {
  id: string
  type: 'anomaly' | 'trend' | 'correlation' | 'forecast' | 'recommendation'
  title: string
  description: string
  confidence: number
  impact: 'low' | 'medium' | 'high' | 'critical'
  data: any
  timestamp: Date
  acknowledged: boolean
  actions?: InsightAction[]
}

export interface InsightAction {
  id: string
  label: string
  type: 'link' | 'api' | 'dashboard' | 'report'
  config: any
}

class AnalyticsService {
  private api = useApi()
  private auth = useAuth()
  private notifications = useNotification()

  // Query Management
  async getQueries(filters?: Record<string, any>): Promise<AnalyticsQuery[]> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<AnalyticsQuery[]>(`/analytics/queries?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load analytics queries')
      throw error
    }
  }

  async getQuery(id: string): Promise<AnalyticsQuery> {
    try {
      return await this.api.get<AnalyticsQuery>(`/analytics/queries/${id}`)
    } catch (error) {
      this.notifications.error('Failed to load query')
      throw error
    }
  }

  async createQuery(query: Omit<AnalyticsQuery, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>): Promise<AnalyticsQuery> {
    try {
      const result = await this.api.post<AnalyticsQuery>('/analytics/queries', query)
      this.notifications.success('Query created successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to create query')
      throw error
    }
  }

  async updateQuery(id: string, updates: Partial<AnalyticsQuery>): Promise<AnalyticsQuery> {
    try {
      const result = await this.api.put<AnalyticsQuery>(`/analytics/queries/${id}`, updates)
      this.notifications.success('Query updated successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to update query')
      throw error
    }
  }

  async deleteQuery(id: string): Promise<void> {
    try {
      await this.api.delete(`/analytics/queries/${id}`)
      this.notifications.success('Query deleted successfully')
    } catch (error) {
      this.notifications.error('Failed to delete query')
      throw error
    }
  }

  async executeQuery(id: string, parameters?: Record<string, any>): Promise<{
    data: any[]
    schema: ResultSchema
    executionTime: number
    cacheHit: boolean
  }> {
    try {
      return await this.api.post(`/analytics/queries/${id}/execute`, { parameters })
    } catch (error) {
      this.notifications.error('Failed to execute query')
      throw error
    }
  }

  async validateQuery(query: string): Promise<{ valid: boolean; errors: string[] }> {
    try {
      return await this.api.post('/analytics/queries/validate', { query })
    } catch (error) {
      this.notifications.error('Failed to validate query')
      throw error
    }
  }

  // Report Management
  async getReports(filters?: Record<string, any>): Promise<AnalyticsReport[]> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<AnalyticsReport[]>(`/analytics/reports?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load reports')
      throw error
    }
  }

  async getReport(id: string): Promise<AnalyticsReport> {
    try {
      return await this.api.get<AnalyticsReport>(`/analytics/reports/${id}`)
    } catch (error) {
      this.notifications.error('Failed to load report')
      throw error
    }
  }

  async createReport(report: Omit<AnalyticsReport, 'id' | 'createdAt' | 'updatedAt'>): Promise<AnalyticsReport> {
    try {
      const result = await this.api.post<AnalyticsReport>('/analytics/reports', report)
      this.notifications.success('Report created successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to create report')
      throw error
    }
  }

  async updateReport(id: string, updates: Partial<AnalyticsReport>): Promise<AnalyticsReport> {
    try {
      const result = await this.api.put<AnalyticsReport>(`/analytics/reports/${id}`, updates)
      this.notifications.success('Report updated successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to update report')
      throw error
    }
  }

  async deleteReport(id: string): Promise<void> {
    try {
      await this.api.delete(`/analytics/reports/${id}`)
      this.notifications.success('Report deleted successfully')
    } catch (error) {
      this.notifications.error('Failed to delete report')
      throw error
    }
  }

  async generateReport(id: string, parameters?: Record<string, any>): Promise<{
    reportUrl: string
    format: string
    expiresAt: Date
  }> {
    try {
      return await this.api.post(`/analytics/reports/${id}/generate`, { parameters })
    } catch (error) {
      this.notifications.error('Failed to generate report')
      throw error
    }
  }

  async scheduleReport(id: string, schedule: ScheduleConfig): Promise<void> {
    try {
      await this.api.post(`/analytics/reports/${id}/schedule`, schedule)
      this.notifications.success('Report scheduled successfully')
    } catch (error) {
      this.notifications.error('Failed to schedule report')
      throw error
    }
  }

  // Dashboard Management
  async getDashboards(filters?: Record<string, any>): Promise<AnalyticsDashboard[]> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<AnalyticsDashboard[]>(`/analytics/dashboards?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load dashboards')
      throw error
    }
  }

  async getDashboard(id: string): Promise<AnalyticsDashboard> {
    try {
      return await this.api.get<AnalyticsDashboard>(`/analytics/dashboards/${id}`)
    } catch (error) {
      this.notifications.error('Failed to load dashboard')
      throw error
    }
  }

  async createDashboard(dashboard: Omit<AnalyticsDashboard, 'id' | 'createdAt' | 'updatedAt'>): Promise<AnalyticsDashboard> {
    try {
      const result = await this.api.post<AnalyticsDashboard>('/analytics/dashboards', dashboard)
      this.notifications.success('Dashboard created successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to create dashboard')
      throw error
    }
  }

  async updateDashboard(id: string, updates: Partial<AnalyticsDashboard>): Promise<AnalyticsDashboard> {
    try {
      const result = await this.api.put<AnalyticsDashboard>(`/analytics/dashboards/${id}`, updates)
      this.notifications.success('Dashboard updated successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to update dashboard')
      throw error
    }
  }

  async deleteDashboard(id: string): Promise<void> {
    try {
      await this.api.delete(`/analytics/dashboards/${id}`)
      this.notifications.success('Dashboard deleted successfully')
    } catch (error) {
      this.notifications.error('Failed to delete dashboard')
      throw error
    }
  }

  async cloneDashboard(id: string, name: string): Promise<AnalyticsDashboard> {
    try {
      const result = await this.api.post<AnalyticsDashboard>(`/analytics/dashboards/${id}/clone`, { name })
      this.notifications.success('Dashboard cloned successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to clone dashboard')
      throw error
    }
  }

  async shareDashboard(id: string, permissions: DashboardPermission[]): Promise<void> {
    try {
      await this.api.post(`/analytics/dashboards/${id}/share`, { permissions })
      this.notifications.success('Dashboard shared successfully')
    } catch (error) {
      this.notifications.error('Failed to share dashboard')
      throw error
    }
  }

  // Metrics Management
  async getMetrics(filters?: Record<string, any>): Promise<AnalyticsMetric[]> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<AnalyticsMetric[]>(`/analytics/metrics?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load metrics')
      throw error
    }
  }

  async getMetric(id: string, timeRange?: { start: Date; end: Date }): Promise<{
    metric: AnalyticsMetric
    history: Array<{ timestamp: Date; value: number }>
  }> {
    try {
      const params = new URLSearchParams()
      if (timeRange) {
        params.append('start', timeRange.start.toISOString())
        params.append('end', timeRange.end.toISOString())
      }

      return await this.api.get(`/analytics/metrics/${id}?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load metric')
      throw error
    }
  }

  async createMetric(metric: Omit<AnalyticsMetric, 'id' | 'timestamp'>): Promise<AnalyticsMetric> {
    try {
      const result = await this.api.post<AnalyticsMetric>('/analytics/metrics', metric)
      this.notifications.success('Metric created successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to create metric')
      throw error
    }
  }

  async updateMetric(id: string, updates: Partial<AnalyticsMetric>): Promise<AnalyticsMetric> {
    try {
      const result = await this.api.put<AnalyticsMetric>(`/analytics/metrics/${id}`, updates)
      this.notifications.success('Metric updated successfully')
      return result
    } catch (error) {
      this.notifications.error('Failed to update metric')
      throw error
    }
  }

  async deleteMetric(id: string): Promise<void> {
    try {
      await this.api.delete(`/analytics/metrics/${id}`)
      this.notifications.success('Metric deleted successfully')
    } catch (error) {
      this.notifications.error('Failed to delete metric')
      throw error
    }
  }

  // Insights Management
  async getInsights(filters?: Record<string, any>): Promise<AnalyticsInsight[]> {
    try {
      const params = new URLSearchParams()
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString())
          }
        })
      }

      return await this.api.get<AnalyticsInsight[]>(`/analytics/insights?${params}`)
    } catch (error) {
      this.notifications.error('Failed to load insights')
      throw error
    }
  }

  async getInsight(id: string): Promise<AnalyticsInsight> {
    try {
      return await this.api.get<AnalyticsInsight>(`/analytics/insights/${id}`)
    } catch (error) {
      this.notifications.error('Failed to load insight')
      throw error
    }
  }

  async acknowledgeInsight(id: string): Promise<void> {
    try {
      await this.api.post(`/analytics/insights/${id}/acknowledge`)
      this.notifications.success('Insight acknowledged')
    } catch (error) {
      this.notifications.error('Failed to acknowledge insight')
      throw error
    }
  }

  async dismissInsight(id: string): Promise<void> {
    try {
      await this.api.post(`/analytics/insights/${id}/dismiss`)
      this.notifications.success('Insight dismissed')
    } catch (error) {
      this.notifications.error('Failed to dismiss insight')
      throw error
    }
  }

  // Data Export
  async exportData(config: {
    queryId?: string
    dashboardId?: string
    format: 'csv' | 'excel' | 'json' | 'pdf'
    parameters?: Record<string, any>
    filters?: Record<string, any>
  }): Promise<{ downloadUrl: string; expiresAt: Date }> {
    try {
      return await this.api.post('/analytics/export', config)
    } catch (error) {
      this.notifications.error('Failed to export data')
      throw error
    }
  }

  // Real-time Analytics
  async subscribeToMetric(metricId: string, callback: (metric: AnalyticsMetric) => void): Promise<() => void> {
    try {
      // This would typically use WebSocket or Server-Sent Events
      // For now, we'll simulate with polling
      const interval = setInterval(async () => {
        try {
          const result = await this.getMetric(metricId)
          callback(result.metric)
        } catch (error) {
          console.error('Failed to fetch real-time metric:', error)
        }
      }, 5000)

      return () => clearInterval(interval)
    } catch (error) {
      this.notifications.error('Failed to subscribe to metric')
      throw error
    }
  }

  async subscribeToInsights(callback: (insight: AnalyticsInsight) => void): Promise<() => void> {
    try {
      // This would typically use WebSocket or Server-Sent Events
      // For now, we'll simulate with polling
      const interval = setInterval(async () => {
        try {
          const insights = await this.getInsights({ acknowledged: false, limit: 10 })
          insights.forEach(callback)
        } catch (error) {
          console.error('Failed to fetch real-time insights:', error)
        }
      }, 10000)

      return () => clearInterval(interval)
    } catch (error) {
      this.notifications.error('Failed to subscribe to insights')
      throw error
    }
  }

  // Utility Methods
  formatNumber(value: number, decimals: number = 2): string {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value)
  }

  formatCurrency(value: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency
    }).format(value)
  }

  formatPercentage(value: number, decimals: number = 1): string {
    return new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value / 100)
  }

  formatDate(date: Date, format: 'short' | 'medium' | 'long' = 'medium'): string {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: format
    }).format(date)
  }

  formatDateTime(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date)
  }

  getStatusColor(status: string): string {
    const colors = {
      active: 'success',
      inactive: 'secondary',
      pending: 'warning',
      running: 'info',
      completed: 'success',
      failed: 'danger',
      error: 'danger'
    }
    return colors[status] || 'secondary'
  }

  getImpactColor(impact: string): string {
    const colors = {
      low: 'info',
      medium: 'warning',
      high: 'danger',
      critical: 'danger'
    }
    return colors[impact] || 'secondary'
  }

  getTrendIcon(trend: string): string {
    const icons = {
      up: 'fas fa-arrow-up text-success',
      down: 'fas fa-arrow-down text-danger',
      stable: 'fas fa-minus text-muted'
    }
    return icons[trend] || 'fas fa-minus text-muted'
  }
}

// Singleton instance
let analyticsInstance: AnalyticsService | null = null

export const useAnalytics = () => {
  if (!analyticsInstance) {
    analyticsInstance = new AnalyticsService()
  }

  const analyticsService = analyticsInstance

  // Reactive state
  const loading = ref(false)
  const error = ref<string | null>(null)

  return {
    analyticsService,
    loading,
    error,

    // Queries
    getQueries: analyticsService.getQueries.bind(analyticsService),
    getQuery: analyticsService.getQuery.bind(analyticsService),
    createQuery: analyticsService.createQuery.bind(analyticsService),
    updateQuery: analyticsService.updateQuery.bind(analyticsService),
    deleteQuery: analyticsService.deleteQuery.bind(analyticsService),
    executeQuery: analyticsService.executeQuery.bind(analyticsService),
    validateQuery: analyticsService.validateQuery.bind(analyticsService),

    // Reports
    getReports: analyticsService.getReports.bind(analyticsService),
    getReport: analyticsService.getReport.bind(analyticsService),
    createReport: analyticsService.createReport.bind(analyticsService),
    updateReport: analyticsService.updateReport.bind(analyticsService),
    deleteReport: analyticsService.deleteReport.bind(analyticsService),
    generateReport: analyticsService.generateReport.bind(analyticsService),
    scheduleReport: analyticsService.scheduleReport.bind(analyticsService),

    // Dashboards
    getDashboards: analyticsService.getDashboards.bind(analyticsService),
    getDashboard: analyticsService.getDashboard.bind(analyticsService),
    createDashboard: analyticsService.createDashboard.bind(analyticsService),
    updateDashboard: analyticsService.updateDashboard.bind(analyticsService),
    deleteDashboard: analyticsService.deleteDashboard.bind(analyticsService),
    cloneDashboard: analyticsService.cloneDashboard.bind(analyticsService),
    shareDashboard: analyticsService.shareDashboard.bind(analyticsService),

    // Metrics
    getMetrics: analyticsService.getMetrics.bind(analyticsService),
    getMetric: analyticsService.getMetric.bind(analyticsService),
    createMetric: analyticsService.createMetric.bind(analyticsService),
    updateMetric: analyticsService.updateMetric.bind(analyticsService),
    deleteMetric: analyticsService.deleteMetric.bind(analyticsService),

    // Insights
    getInsights: analyticsService.getInsights.bind(analyticsService),
    getInsight: analyticsService.getInsight.bind(analyticsService),
    acknowledgeInsight: analyticsService.acknowledgeInsight.bind(analyticsService),
    dismissInsight: analyticsService.dismissInsight.bind(analyticsService),

    // Export
    exportData: analyticsService.exportData.bind(analyticsService),

    // Real-time
    subscribeToMetric: analyticsService.subscribeToMetric.bind(analyticsService),
    subscribeToInsights: analyticsService.subscribeToInsights.bind(analyticsService),

    // Utilities
    formatNumber: analyticsService.formatNumber.bind(analyticsService),
    formatCurrency: analyticsService.formatCurrency.bind(analyticsService),
    formatPercentage: analyticsService.formatPercentage.bind(analyticsService),
    formatDate: analyticsService.formatDate.bind(analyticsService),
    formatDateTime: analyticsService.formatDateTime.bind(analyticsService),
    getStatusColor: analyticsService.getStatusColor.bind(analyticsService),
    getImpactColor: analyticsService.getImpactColor.bind(analyticsService),
    getTrendIcon: analyticsService.getTrendIcon.bind(analyticsService)
  }
}

export default AnalyticsService


