export interface CustomReport {
  id: string
  name: string
  description?: string
  type: 'dashboard' | 'table' | 'chart' | 'kpi'
  templateId?: string
  ownerId: string
  teamId?: string
  isPublic: boolean
  widgets: ReportWidget[]
  filters: ReportFilter[]
  layout: ReportLayout
  schedule?: ReportSchedule
  createdAt: string
  updatedAt: string
  lastGenerated?: string
  tags: string[]
  category: string
}

export interface ReportTemplate {
  id: string
  name: string
  description: string
  category: 'marketing' | 'sales' | 'finance' | 'operations' | 'executive'
  industry?: string
  widgets: ReportWidget[]
  defaultFilters: ReportFilter[]
  layout: ReportLayout
  previewImage?: string
  isPopular: boolean
  usageCount: number
  createdAt: string
}

export interface ReportWidget {
  id: string
  type: 'chart' | 'table' | 'kpi' | 'text' | 'image' | 'map'
  title: string
  description?: string
  dataSource: string
  query: ReportQuery
  visualization: VisualizationConfig
  position: WidgetPosition
  size: WidgetSize
  filters: ReportFilter[]
  refreshInterval?: number
  isRealTime: boolean
  customizations: Record<string, any>
}

export interface ReportQuery {
  metrics: string[]
  dimensions: string[]
  filters: QueryFilter[]
  dateRange: DateRange
  groupBy?: string[]
  orderBy?: Array<{
    field: string
    direction: 'asc' | 'desc'
  }>
  limit?: number
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max'
}

export interface QueryFilter {
  field: string
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than' | 'between' | 'in' | 'not_in'
  value: any
  condition?: 'and' | 'or'
}

export interface VisualizationConfig {
  chartType?: 'line' | 'bar' | 'pie' | 'doughnut' | 'area' | 'scatter' | 'heatmap' | 'funnel' | 'gauge'
  colors?: string[]
  showLegend?: boolean
  showDataLabels?: boolean
  xAxis?: AxisConfig
  yAxis?: AxisConfig
  tableConfig?: TableConfig
  kpiConfig?: KPIConfig
  mapConfig?: MapConfig
}

export interface AxisConfig {
  title?: string
  showGrid?: boolean
  format?: string
  min?: number
  max?: number
  logarithmic?: boolean
}

export interface TableConfig {
  columns: Array<{
    field: string
    title: string
    width?: number
    format?: string
    sortable?: boolean
    filterable?: boolean
  }>
  pagination?: boolean
  pageSize?: number
  showSearch?: boolean
  exportable?: boolean
}

export interface KPIConfig {
  format: 'number' | 'currency' | 'percentage'
  showTrend?: boolean
  trendPeriod?: string
  target?: number
  thresholds?: Array<{
    value: number
    color: string
    label: string
  }>
}

export interface MapConfig {
  type: 'world' | 'country' | 'region'
  region?: string
  metric: string
  colorScale: string[]
  showTooltip: boolean
}

export interface WidgetPosition {
  x: number
  y: number
  z?: number
}

export interface WidgetSize {
  width: number
  height: number
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
}

export interface ReportLayout {
  type: 'grid' | 'freeform' | 'template'
  columns: number
  rows?: number
  gap: number
  responsive: boolean
  breakpoints?: Record<string, {
    columns: number
    gap: number
  }>
}

export interface ReportFilter {
  id: string
  field: string
  label: string
  type: 'select' | 'multiselect' | 'date' | 'daterange' | 'number' | 'text' | 'boolean'
  options?: Array<{
    value: any
    label: string
  }>
  defaultValue?: any
  required: boolean
  visible: boolean
  position: number
}

export interface DateRange {
  startDate: string
  endDate: string
  preset?: 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'last_90_days' | 'this_month' | 'last_month' | 'this_quarter' | 'last_quarter' | 'this_year' | 'last_year' | 'custom'
}

export interface ReportSchedule {
  id?: string
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly'
  dayOfWeek?: number
  dayOfMonth?: number
  time: string
  timezone: string
  recipients: Array<{
    email: string
    format: 'pdf' | 'excel' | 'link'
  }>
  isActive: boolean
  nextRun?: string
  lastRun?: string
}

export interface ReportExport {
  includeCharts: boolean
  includeData: boolean
  pageOrientation?: 'portrait' | 'landscape'
  pageSize?: 'a4' | 'letter' | 'legal'
  includeFilters: boolean
  includeMetadata: boolean
  customBranding?: {
    logo?: string
    companyName?: string
    colors?: string[]
  }
}

export interface AdvancedAnalytics {
  type: 'cohort' | 'funnel' | 'attribution' | 'segmentation'
  data: any
  insights: string[]
  recommendations: string[]
  metadata: {
    generatedAt: string
    dataPoints: number
    confidence: number
  }
}

export interface CohortAnalysis {
  cohorts: Array<{
    cohortDate: string
    cohortSize: number
    retentionData: Array<{
      period: number
      users: number
      percentage: number
    }>
  }>
  averageRetention: number[]
  insights: string[]
  recommendations: string[]
}

export interface FunnelAnalysis {
  funnel: Array<{
    step: string
    users: number
    conversionRate: number
    dropoffRate: number
  }>
  totalConversionRate: number
  bottlenecks: Array<{
    step: string
    dropoffRate: number
    recommendations: string[]
  }>
  insights: string[]
  segmentComparison?: Record<string, FunnelStep[]>
}

export interface FunnelStep {
  step: string
  users: number
  conversionRate: number
  dropoffRate: number
}

export interface AttributionAnalysis {
  attribution: Array<{
    channel: string
    touchpoints: number
    attributedConversions: number
    attributedRevenue: number
    attributionPercentage: number
  }>
  modelComparison: Record<string, any>
  insights: string[]
  recommendations: string[]
  journeyAnalysis: Array<{
    path: string[]
    conversions: number
    revenue: number
    avgTouchpoints: number
  }>
}

export interface SegmentationAnalysis {
  segments: Array<{
    name: string
    size: number
    metrics: Record<string, number>
    characteristics: string[]
    value: number
    growthRate: number
  }>
  insights: string[]
  recommendations: string[]
  segmentComparison: Record<string, number>
}

export interface ReportDrilldown {
  level: number
  dimension: string
  filters: QueryFilter[]
  breadcrumb: Array<{
    label: string
    filters: QueryFilter[]
  }>
}

export interface ReportAlert {
  id: string
  reportId: string
  widgetId?: string
  condition: {
    metric: string
    operator: 'greater_than' | 'less_than' | 'equals' | 'change_percentage'
    value: number
    timeframe?: string
  }
  notification: {
    email: boolean
    dashboard: boolean
    slack?: boolean
    webhook?: string
  }
  isActive: boolean
  lastTriggered?: string
  createdAt: string
}

export interface ReportComment {
  id: string
  reportId: string
  widgetId?: string
  userId: string
  userEmail: string
  comment: string
  mentions: string[]
  isResolved: boolean
  createdAt: string
  updatedAt?: string
  replies: ReportComment[]
}

export interface ReportVersion {
  id: string
  reportId: string
  version: number
  changes: Array<{
    type: 'widget_added' | 'widget_removed' | 'widget_modified' | 'filter_changed' | 'layout_changed'
    description: string
    timestamp: string
  }>
  createdBy: string
  createdAt: string
  isActive: boolean
}

export interface ReportUsageAnalytics {
  reportId: string
  views: number
  uniqueUsers: number
  avgViewDuration: number
  exportCount: number
  shareCount: number
  lastAccessed: string
  popularWidgets: Array<{
    widgetId: string
    interactions: number
  }>
  userEngagement: Record<string, number>
}


