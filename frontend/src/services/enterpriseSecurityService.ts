import { apiClient } from './api';

// Types and interfaces
export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
  conditions?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
  userCount?: number;
  permissionCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditEvent {
  id: string;
  userId: string;
  eventType: string;
  resource: string;
  action: string;
  outcome: 'success' | 'failure' | 'warning';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface AuditQuery {
  startDate?: string;
  endDate?: string;
  userId?: string;
  eventType?: string;
  resource?: string;
  outcome?: 'success' | 'failure' | 'warning';
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  limit?: number;
  offset?: number;
}

export interface SecurityOverview {
  securityScore: number;
  auditEvents: {
    total: number;
    period: {
      startDate: Date;
      endDate: Date;
    };
  };
  securityAlerts: {
    open: number;
    critical: number;
    high: number;
  };
  compliance: {
    gdprRequests: number;
    dataRetention: string;
  };
  tokenEncryption: {
    totalTokens: number;
    encryptedTokens: number;
    keyRotations: number;
    lastRotation: Date;
  };
}

export interface ConsentType {
  id: string;
  name: string;
  description: string;
  granted: boolean;
  lastUpdated: Date;
}

export interface DataRequest {
  id: string;
  userId: string;
  type: 'export' | 'deletion';
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  reason?: string;
  createdAt: Date;
  processedAt?: Date;
  dataTypes?: string[];
}

export interface PIIField {
  name: string;
  type: string;
  confidence: number;
  samples?: string[];
}

export interface AnonymizationRule {
  field: string;
  method: 'hash' | 'mask' | 'generalize' | 'suppress' | 'pseudonymize' | 'noise';
  parameters?: Record<string, any>;
  preserveFormat?: boolean;
}

export interface AnonymizationConfig {
  tableName: string;
  rules: AnonymizationRule[];
  kAnonymity?: number;
  lDiversity?: number;
}

export interface SecuritySettings {
  requireMFA: boolean;
  sessionTimeout: number;
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
  };
  auditRetentionDays: number;
  enableRealTimeAlerts: boolean;
}

export interface ComplianceReport {
  id: string;
  reportType: 'gdpr' | 'ccpa' | 'sox';
  period: {
    startDate: Date;
    endDate: Date;
  };
  summary: {
    totalEvents: number;
    complianceScore: number;
    violations: number;
    recommendations: string[];
  };
  sections: {
    name: string;
    status: 'compliant' | 'non-compliant' | 'warning';
    details: string;
    evidence: any[];
  }[];
  generatedAt: Date;
}

class EnterpriseSecurityService {
  private baseUrl = '/api/v1/security';

  // RBAC Management
  async getPermissions(): Promise<{ data: Permission[] }> {
    const response = await apiClient.get(`${this.baseUrl}/permissions`);
    return response.data;
  }

  async createPermission(permission: Omit<Permission, 'id' | 'createdAt' | 'updatedAt'>): Promise<{ data: Permission }> {
    const response = await apiClient.post(`${this.baseUrl}/permissions`, permission);
    return response.data;
  }

  async updatePermission(id: string, permission: Partial<Permission>): Promise<{ data: Permission }> {
    const response = await apiClient.put(`${this.baseUrl}/permissions/${id}`, permission);
    return response.data;
  }

  async deletePermission(id: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/permissions/${id}`);
  }

  async getRoles(): Promise<{ data: Role[] }> {
    const response = await apiClient.get(`${this.baseUrl}/roles`);
    return response.data;
  }

  async createRole(role: { name: string; description?: string; permissionIds: string[] }): Promise<{ data: Role }> {
    const response = await apiClient.post(`${this.baseUrl}/roles`, role);
    return response.data;
  }

  async updateRole(id: string, role: Partial<Role>): Promise<{ data: Role }> {
    const response = await apiClient.put(`${this.baseUrl}/roles/${id}`, role);
    return response.data;
  }

  async deleteRole(id: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/roles/${id}`);
  }

  async assignRole(userId: string, roleId: string, expiresAt?: string): Promise<void> {
    await apiClient.post(`${this.baseUrl}/roles/assign`, {
      userId,
      roleId,
      expiresAt
    });
  }

  async removeRole(userId: string, roleId: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/roles/${roleId}/users/${userId}`);
  }

  async getUserPermissions(userId: string): Promise<{ data: { permissions: Permission[]; roles: Role[] } }> {
    const response = await apiClient.get(`${this.baseUrl}/users/${userId}/permissions`);
    return response.data;
  }

  async createAccessPolicy(policy: {
    name: string;
    description: string;
    rules: any[];
    priority?: number;
  }): Promise<{ data: any }> {
    const response = await apiClient.post(`${this.baseUrl}/policies`, policy);
    return response.data;
  }

  // Audit Logging
  async getAuditEvents(query: AuditQuery): Promise<{ data: { events: AuditEvent[]; total: number } }> {
    const response = await apiClient.get(`${this.baseUrl}/audit/events`, { params: query });
    return response.data;
  }

  async exportAuditLogs(query: AuditQuery, format: 'json' | 'csv' | 'xml' = 'csv'): Promise<{ data: string }> {
    const response = await apiClient.get(`${this.baseUrl}/audit/export`, {
      params: { ...query, format },
      responseType: 'blob'
    });
    return response;
  }

  async generateComplianceReport(
    reportType: 'gdpr' | 'ccpa' | 'sox',
    startDate: string,
    endDate: string
  ): Promise<{ data: ComplianceReport }> {
    const response = await apiClient.get(`${this.baseUrl}/audit/reports/compliance`, {
      params: { reportType, startDate, endDate }
    });
    return response.data;
  }

  // Token Management
  async rotateEncryptionKeys(): Promise<void> {
    await apiClient.post(`${this.baseUrl}/tokens/rotate-keys`);
  }

  async getTokenStats(): Promise<{ data: any }> {
    const response = await apiClient.get(`${this.baseUrl}/tokens/stats`);
    return response.data;
  }

  // GDPR Compliance
  async updateConsent(consentType: string, granted: boolean, metadata?: Record<string, any>): Promise<void> {
    await apiClient.post(`${this.baseUrl}/gdpr/consent`, {
      consentType,
      granted,
      metadata
    });
  }

  async getConsentStatus(consentType: string): Promise<{ data: { hasConsent: boolean } }> {
    const response = await apiClient.get(`${this.baseUrl}/gdpr/consent`, {
      params: { consentType }
    });
    return response.data;
  }

  async requestDataExport(dataTypes?: string[], reason?: string): Promise<{ data: { requestId: string } }> {
    const response = await apiClient.post(`${this.baseUrl}/gdpr/data-request`, {
      requestType: 'export',
      dataTypes,
      reason
    });
    return response.data;
  }

  async requestDataDeletion(reason?: string): Promise<{ data: { requestId: string } }> {
    const response = await apiClient.post(`${this.baseUrl}/gdpr/data-request`, {
      requestType: 'deletion',
      reason
    });
    return response.data;
  }

  async processDataRequest(requestId: string, action: 'approve' | 'reject'): Promise<void> {
    await apiClient.post(`${this.baseUrl}/gdpr/data-request/${requestId}/${action}`);
  }

  async downloadDataExport(requestId: string): Promise<{ data: Blob }> {
    const response = await apiClient.get(`${this.baseUrl}/gdpr/data-request/${requestId}/download`, {
      responseType: 'blob'
    });
    return response;
  }

  async generatePrivacyPolicy(language: string = 'en'): Promise<{ data: any }> {
    const response = await apiClient.get(`${this.baseUrl}/gdpr/privacy-policy`, {
      params: { language }
    });
    return response.data;
  }

  // Data Anonymization
  async detectPII(data: FormData): Promise<{ data: { piiFields: PIIField[] } }> {
    const response = await apiClient.post(`${this.baseUrl}/anonymization/detect-pii`, data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }

  async anonymizeData(
    data: any[],
    config: AnonymizationConfig
  ): Promise<{ data: { anonymizedData: any[] } }> {
    const response = await apiClient.post(`${this.baseUrl}/anonymization/anonymize`, {
      data,
      config
    });
    return response.data;
  }

  async generateAnonymizationPipeline(
    tableName: string,
    sampleData: any[]
  ): Promise<{ data: { pipeline: AnonymizationConfig } }> {
    const response = await apiClient.post(`${this.baseUrl}/anonymization/generate-pipeline`, {
      tableName,
      sampleData
    });
    return response.data;
  }

  async validateAnonymization(
    originalData: any[],
    anonymizedData: any[],
    config: AnonymizationConfig
  ): Promise<{ data: { validation: any } }> {
    const response = await apiClient.post(`${this.baseUrl}/anonymization/validate`, {
      originalData,
      anonymizedData,
      config
    });
    return response.data;
  }

  async createPrivacyImpactAssessment(
    projectName: string,
    dataTypes: string[],
    processingPurposes: string[]
  ): Promise<{ data: { pia: any } }> {
    const response = await apiClient.post(`${this.baseUrl}/anonymization/privacy-impact-assessment`, {
      projectName,
      dataTypes,
      processingPurposes
    });
    return response.data;
  }

  // Security Dashboard
  async getSecurityOverview(): Promise<{ data: SecurityOverview }> {
    const response = await apiClient.get(`${this.baseUrl}/dashboard/overview`);
    return response.data;
  }

  // Security Settings
  async getSecuritySettings(): Promise<{ data: SecuritySettings }> {
    const response = await apiClient.get(`${this.baseUrl}/settings`);
    return response.data;
  }

  async updateSecuritySettings(settings: SecuritySettings): Promise<void> {
    await apiClient.put(`${this.baseUrl}/settings`, settings);
  }

  // Security Alerts
  async getSecurityAlerts(query?: {
    severity?: 'low' | 'medium' | 'high' | 'critical';
    status?: 'open' | 'acknowledged' | 'resolved';
    limit?: number;
    offset?: number;
  }): Promise<{ data: any[] }> {
    const response = await apiClient.get(`${this.baseUrl}/alerts`, { params: query });
    return response.data;
  }

  async acknowledgeAlert(alertId: string): Promise<void> {
    await apiClient.post(`${this.baseUrl}/alerts/${alertId}/acknowledge`);
  }

  async resolveAlert(alertId: string, resolution?: string): Promise<void> {
    await apiClient.post(`${this.baseUrl}/alerts/${alertId}/resolve`, { resolution });
  }

  // Security Monitoring
  async getSecurityMetrics(timeRange: '1h' | '24h' | '7d' | '30d' = '24h'): Promise<{ data: any }> {
    const response = await apiClient.get(`${this.baseUrl}/metrics`, {
      params: { timeRange }
    });
    return response.data;
  }

  async getLoginAttempts(query?: {
    userId?: string;
    success?: boolean;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<{ data: any[] }> {
    const response = await apiClient.get(`${this.baseUrl}/login-attempts`, { params: query });
    return response.data;
  }

  // Vulnerability Management
  async scanForVulnerabilities(): Promise<{ data: { scanId: string } }> {
    const response = await apiClient.post(`${this.baseUrl}/vulnerabilities/scan`);
    return response.data;
  }

  async getVulnerabilities(query?: {
    severity?: 'low' | 'medium' | 'high' | 'critical';
    status?: 'open' | 'fixed' | 'ignored';
    limit?: number;
  }): Promise<{ data: any[] }> {
    const response = await apiClient.get(`${this.baseUrl}/vulnerabilities`, { params: query });
    return response.data;
  }

  async updateVulnerabilityStatus(
    vulnerabilityId: string,
    status: 'fixed' | 'ignored',
    notes?: string
  ): Promise<void> {
    await apiClient.patch(`${this.baseUrl}/vulnerabilities/${vulnerabilityId}`, {
      status,
      notes
    });
  }

  // Backup and Recovery
  async createSecurityBackup(): Promise<{ data: { backupId: string } }> {
    const response = await apiClient.post(`${this.baseUrl}/backup/create`);
    return response.data;
  }

  async getBackups(): Promise<{ data: any[] }> {
    const response = await apiClient.get(`${this.baseUrl}/backup/list`);
    return response.data;
  }

  async restoreFromBackup(backupId: string): Promise<void> {
    await apiClient.post(`${this.baseUrl}/backup/restore/${backupId}`);
  }

  async deleteBackup(backupId: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/backup/${backupId}`);
  }
}

export const enterpriseSecurityService = new EnterpriseSecurityService();
export default enterpriseSecurityService;


