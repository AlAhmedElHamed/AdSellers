// Lead Types
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost' | 'nurturing' | 'unqualified';
export type LeadGrade = 'hot' | 'warm' | 'cold' | 'unqualified';
export type LeadSource = 'website' | 'social_media' | 'email_campaign' | 'paid_ads' | 'referral' | 'cold_outreach' | 'event' | 'organic_search' | 'direct' | 'other';
export type LeadActivityType = 'email' | 'call' | 'meeting' | 'note' | 'task' | 'status_change' | 'assignment' | 'form_submission' | 'website_visit' | 'document_view';
export type LeadAssignmentStatus = 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'transferred';

export interface Lead {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  company?: string;
  position?: string;
  source?: LeadSource;
  status: LeadStatus;
  score: number; // 0-100
  grade: LeadGrade;
  notes?: string;
  customFields?: Record<string, any>;
  
  // Relationships
  userId: string;
  teamId?: string;
  campaignId?: string;
  formId?: string;
  
  // Related data
  user?: {
    id: string;
    name: string;
    email: string;
  };
  team?: {
    id: string;
    name: string;
  };
  campaign?: {
    id: string;
    name: string;
    platform: string;
  };
  form?: {
    id: string;
    name: string;
  };
  
  // Activities and assignments
  activities?: LeadActivity[];
  assignments?: LeadAssignment[];
  
  createdAt: string;
  updatedAt: string;
}

export interface LeadActivity {
  id: string;
  leadId: string;
  type: LeadActivityType;
  description: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface LeadAssignment {
  id: string;
  leadId: string;
  userId: string;
  status: LeadAssignmentStatus;
  notes?: string;
  assignee?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface LeadForm {
  id: string;
  name: string;
  description?: string;
  fields: FormField[];
  settings?: FormSettings;
  status: 'active' | 'inactive' | 'draft';
  teamId?: string;
  campaignId?: string;
  
  // Statistics
  submissionCount?: number;
  conversionRate?: number;
  
  createdAt: string;
  updatedAt: string;
}

export interface FormField {
  id: string;
  type: 'text' | 'email' | 'phone' | 'select' | 'textarea' | 'checkbox' | 'radio' | 'date' | 'number';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[]; // For select, radio, checkbox
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
  };
}

export interface FormSettings {
  redirectUrl?: string;
  emailNotifications?: boolean;
  autoAssign?: boolean;
  assignToUserId?: string;
  leadScore?: number;
  tags?: string[];
}

// Lead Filters
export interface LeadFilters {
  search?: string;
  status?: LeadStatus[];
  grade?: LeadGrade[];
  source?: LeadSource[];
  teamId?: string[];
  assignedTo?: string[];
  campaignId?: string[];
  formId?: string[];
  scoreRange?: {
    min: number;
    max: number;
  };
  dateRange?: {
    start: string;
    end: string;
  };
  hasActivity?: boolean;
  isAssigned?: boolean;
  tags?: string[];
}

// Lead Creation and Update
export interface LeadCreateData {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  company?: string;
  position?: string;
  source?: LeadSource;
  status?: LeadStatus;
  score?: number;
  grade?: LeadGrade;
  notes?: string;
  customFields?: Record<string, any>;
  teamId?: string;
  campaignId?: string;
  formId?: string;
  tags?: string[];
}

export interface LeadUpdateData extends Partial<LeadCreateData> {
  id: string;
}

// Lead Analytics
export interface LeadMetrics {
  totalLeads: number;
  newLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  conversionRate: number;
  averageScore: number;
  averageTimeToConversion: number; // in days
  leadsBySource: Record<LeadSource, number>;
  leadsByStatus: Record<LeadStatus, number>;
  leadsByGrade: Record<LeadGrade, number>;
}

export interface LeadConversionFunnel {
  stage: string;
  count: number;
  percentage: number;
  conversionRate?: number; // to next stage
}

export interface LeadSourceAnalytics {
  source: LeadSource;
  totalLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  conversionRate: number;
  averageScore: number;
  cost?: number; // if available
  costPerLead?: number;
  costPerConversion?: number;
  roi?: number;
}

export interface LeadPerformanceData {
  date: string;
  newLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  totalScore: number;
  averageScore: number;
}

// Lead Scoring
export interface LeadScoringRule {
  id: string;
  name: string;
  description?: string;
  condition: {
    field: string;
    operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'in' | 'not_in';
    value: any;
  };
  points: number;
  isActive: boolean;
  priority: number;
}

export interface LeadScoringConfig {
  rules: LeadScoringRule[];
  maxScore: number;
  gradeThresholds: {
    hot: number;
    warm: number;
    cold: number;
  };
  autoQualifyThreshold?: number;
}

// Lead Nurturing
export interface LeadNurturingWorkflow {
  id: string;
  name: string;
  description?: string;
  triggers: {
    leadScore?: number;
    leadGrade?: LeadGrade;
    leadStatus?: LeadStatus;
    leadSource?: LeadSource;
    inactivityDays?: number;
  };
  actions: NurturingAction[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NurturingAction {
  id: string;
  type: 'email' | 'task' | 'call' | 'meeting' | 'status_change' | 'score_adjustment' | 'assignment';
  delay: number; // in hours
  config: {
    emailTemplateId?: string;
    taskDescription?: string;
    assignToUserId?: string;
    newStatus?: LeadStatus;
    scoreAdjustment?: number;
    notes?: string;
  };
}

// Lead Import/Export
export interface LeadImportMapping {
  csvColumn: string;
  leadField: keyof LeadCreateData;
  required: boolean;
  defaultValue?: any;
}

export interface LeadImportResult {
  totalRows: number;
  successfulImports: number;
  failedImports: number;
  errors: Array<{
    row: number;
    field: string;
    message: string;
  }>;
  duplicates: number;
}

export interface LeadExportConfig {
  fields: (keyof Lead)[];
  filters?: LeadFilters;
  format: 'csv' | 'xlsx' | 'json';
  includeActivities?: boolean;
  includeAssignments?: boolean;
}

// Lead Communication
export interface LeadEmail {
  id: string;
  leadId: string;
  templateId?: string;
  subject: string;
  content: string;
  status: 'draft' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'replied' | 'bounced';
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  clickedAt?: string;
  repliedAt?: string;
  createdAt: string;
}

export interface LeadCall {
  id: string;
  leadId: string;
  duration?: number; // in seconds
  status: 'scheduled' | 'completed' | 'missed' | 'cancelled';
  outcome?: 'interested' | 'not_interested' | 'callback' | 'voicemail' | 'no_answer';
  notes?: string;
  recordingUrl?: string;
  scheduledAt?: string;
  completedAt?: string;
  createdAt: string;
}

export interface LeadMeeting {
  id: string;
  leadId: string;
  title: string;
  description?: string;
  location?: string;
  meetingUrl?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  outcome?: 'qualified' | 'not_qualified' | 'follow_up' | 'proposal' | 'closed';
  notes?: string;
  attendees?: string[];
  scheduledAt: string;
  duration: number; // in minutes
  completedAt?: string;
  createdAt: string;
}

// Dashboard Types
export interface LeadDashboardData {
  metrics: LeadMetrics;
  conversionFunnel: LeadConversionFunnel[];
  sourceAnalytics: LeadSourceAnalytics[];
  performanceData: LeadPerformanceData[];
  recentLeads: Lead[];
  topPerformers: Array<{
    userId: string;
    userName: string;
    leadsConverted: number;
    conversionRate: number;
    totalScore: number;
  }>;
  upcomingTasks: Array<{
    id: string;
    leadId: string;
    leadName: string;
    type: LeadActivityType;
    description: string;
    dueAt: string;
  }>;
}

export default Lead;