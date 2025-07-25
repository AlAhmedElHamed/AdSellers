import express from 'express';
import { Request, Response } from 'express';
import { authenticate, authorize } from '../middleware/security';
import { logger } from '../utils/logger';
import { z } from 'zod';

// Lazy load services to avoid circular dependencies
const getRBACService = async () => {
  const { rbacService } = await import('../services/security/RBACService');
  return rbacService;
};

const getAuditLoggingService = async () => {
  const { auditLoggingService } = await import('../services/security/AuditLoggingService');
  return auditLoggingService;
};

const getTokenEncryptionService = async () => {
  const { tokenEncryptionService } = await import('../services/security/TokenEncryptionService');
  return tokenEncryptionService;
};

const getGDPRComplianceService = async () => {
  const { gdprComplianceService } = await import('../services/security/GDPRComplianceService');
  return gdprComplianceService;
};

const getDataAnonymizationService = async () => {
  const { dataAnonymizationService } = await import('../services/security/DataAnonymizationService');
  return dataAnonymizationService;
};

const router = express.Router();

// Validation schemas
const createPermissionSchema = z.object({
  name: z.string().min(1),
  resource: z.string().min(1),
  action: z.string().min(1),
  description: z.string().optional(),
  conditions: z.record(z.any()).optional()
});

const createRoleSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  permissionIds: z.array(z.string()).default([])
});

const assignRoleSchema = z.object({
  userId: z.string().uuid(),
  roleId: z.string().uuid(),
  expiresAt: z.string().datetime().optional()
});

const auditQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  userId: z.string().uuid().optional(),
  eventType: z.string().optional(),
  resource: z.string().optional(),
  outcome: z.enum(['success', 'failure', 'warning']).optional(),
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  limit: z.number().min(1).max(1000).default(100),
  offset: z.number().min(0).default(0)
});

const createPolicySchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  rules: z.array(z.object({
    effect: z.enum(['allow', 'deny']),
    subjects: z.array(z.string()),
    resources: z.array(z.string()),
    actions: z.array(z.string()),
    conditions: z.record(z.any()).optional(),
    timeRestrictions: z.object({
      startTime: z.string().optional(),
      endTime: z.string().optional(),
      daysOfWeek: z.array(z.number().min(0).max(6)).optional(),
      timezone: z.string().optional()
    }).optional()
  })),
  priority: z.number().default(100)
});

const consentSchema = z.object({
  consentType: z.string().min(1),
  granted: z.boolean(),
  metadata: z.record(z.any()).optional()
});

const dataRequestSchema = z.object({
  requestType: z.enum(['export', 'deletion']),
  dataTypes: z.array(z.string()).optional(),
  reason: z.string().optional()
});

const anonymizationConfigSchema = z.object({
  tableName: z.string().min(1),
  rules: z.array(z.object({
    field: z.string(),
    method: z.enum(['hash', 'mask', 'generalize', 'suppress', 'pseudonymize', 'noise']),
    parameters: z.record(z.any()).optional(),
    preserveFormat: z.boolean().optional()
  })),
  kAnonymity: z.number().min(2).optional(),
  lDiversity: z.number().min(1).optional()
});

// Apply authentication to all routes
router.use(authenticate());

// RBAC Management Routes

/**
 * @route GET /api/v1/security/permissions
 * @desc Get all permissions
 * @access Admin
 */
router.get('/permissions', authorize('security', 'read'), async (req: Request, res: Response) => {
  try {
    // This would require implementing a method to get all permissions
    // For now, return a placeholder response
    res.json({
      success: true,
      message: 'Permissions endpoint - implementation needed',
      data: []
    });
  } catch (error) {
    logger.error('Failed to get permissions:', error);
    res.status(500).json({ error: 'Failed to get permissions' });
  }
});

/**
 * @route POST /api/v1/security/permissions
 * @desc Create a new permission
 * @access Admin
 */
router.post('/permissions', authorize('security', 'create'), async (req: Request, res: Response) => {
  try {
    const validatedData = createPermissionSchema.parse(req.body);
    
    const rbacService = await getRBACService();
    const permission = await rbacService.createPermission(
      validatedData.name,
      validatedData.resource,
      validatedData.action,
      validatedData.description,
      validatedData.conditions
    );

    res.status(201).json({
      success: true,
      message: 'Permission created successfully',
      data: permission
    });
  } catch (error) {
    logger.error('Failed to create permission:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create permission' });
  }
});

/**
 * @route GET /api/v1/security/roles
 * @desc Get all roles
 * @access Admin
 */
router.get('/roles', authorize('security', 'read'), async (req: Request, res: Response) => {
  try {
    // This would require implementing a method to get all roles
    res.json({
      success: true,
      message: 'Roles endpoint - implementation needed',
      data: []
    });
  } catch (error) {
    logger.error('Failed to get roles:', error);
    res.status(500).json({ error: 'Failed to get roles' });
  }
});

/**
 * @route POST /api/v1/security/roles
 * @desc Create a new role
 * @access Admin
 */
router.post('/roles', authorize('security', 'create'), async (req: Request, res: Response) => {
  try {
    const validatedData = createRoleSchema.parse(req.body);
    
    const rbacService = await getRBACService();
    const role = await rbacService.createRole(
      validatedData.name,
      validatedData.description,
      validatedData.permissionIds
    );

    res.status(201).json({
      success: true,
      message: 'Role created successfully',
      data: role
    });
  } catch (error) {
    logger.error('Failed to create role:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create role' });
  }
});

/**
 * @route POST /api/v1/security/roles/assign
 * @desc Assign role to user
 * @access Admin
 */
router.post('/roles/assign', authorize('security', 'manage'), async (req: Request, res: Response) => {
  try {
    const validatedData = assignRoleSchema.parse(req.body);
    const assignedBy = (req as any).user.id;
    
    const rbacService = await getRBACService();
    await rbacService.assignRoleToUser(
      validatedData.userId,
      validatedData.roleId,
      assignedBy,
      validatedData.expiresAt ? new Date(validatedData.expiresAt) : undefined
    );

    res.json({
      success: true,
      message: 'Role assigned successfully'
    });
  } catch (error) {
    logger.error('Failed to assign role:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to assign role' });
  }
});

/**
 * @route DELETE /api/v1/security/roles/:roleId/users/:userId
 * @desc Remove role from user
 * @access Admin
 */
router.delete('/roles/:roleId/users/:userId', authorize('security', 'manage'), async (req: Request, res: Response) => {
  try {
    const { roleId, userId } = req.params;
    const removedBy = (req as any).user.id;
    
    const rbacService = await getRBACService();
    await rbacService.removeRoleFromUser(userId, roleId, removedBy);

    res.json({
      success: true,
      message: 'Role removed successfully'
    });
  } catch (error) {
    logger.error('Failed to remove role:', error);
    res.status(500).json({ error: 'Failed to remove role' });
  }
});

/**
 * @route GET /api/v1/security/users/:userId/permissions
 * @desc Get user permissions
 * @access Admin or Self
 */
router.get('/users/:userId/permissions', authorize('security', 'read', { allowOwner: true }), async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    const rbacService = await getRBACService();
    const permissions = await rbacService.getUserPermissions(userId);
    const roles = await rbacService.getUserRoles(userId);

    res.json({
      success: true,
      data: {
        permissions,
        roles
      }
    });
  } catch (error) {
    logger.error('Failed to get user permissions:', error);
    res.status(500).json({ error: 'Failed to get user permissions' });
  }
});

/**
 * @route POST /api/v1/security/policies
 * @desc Create access policy
 * @access Admin
 */
router.post('/policies', authorize('security', 'create'), async (req: Request, res: Response) => {
  try {
    const validatedData = createPolicySchema.parse(req.body);
    
    const policy = await rbacService.createAccessPolicy(
      validatedData.name,
      validatedData.description,
      validatedData.rules,
      validatedData.priority
    );

    res.status(201).json({
      success: true,
      message: 'Access policy created successfully',
      data: policy
    });
  } catch (error) {
    logger.error('Failed to create access policy:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to create access policy' });
  }
});

// Audit Logging Routes

/**
 * @route GET /api/v1/security/audit/events
 * @desc Query audit events
 * @access Admin
 */
router.get('/audit/events', authorize('security', 'read'), async (req: Request, res: Response) => {
  try {
    const query = auditQuerySchema.parse(req.query);
    
    const auditQuery = {
      ...query,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined
    };
    
    const auditLoggingService = await getAuditLoggingService();
    const result = await auditLoggingService.queryEvents(auditQuery);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Failed to query audit events:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid query parameters', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to query audit events' });
  }
});

/**
 * @route GET /api/v1/security/audit/export
 * @desc Export audit logs
 * @access Admin
 */
router.get('/audit/export', authorize('security', 'export'), async (req: Request, res: Response) => {
  try {
    const query = auditQuerySchema.parse(req.query);
    const format = (req.query.format as string) || 'json';
    
    if (!['json', 'csv', 'xml'].includes(format)) {
      return res.status(400).json({ error: 'Invalid export format' });
    }

    const auditQuery = {
      ...query,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined
    };
    
    const auditLoggingService = await getAuditLoggingService();
    const exportData = await auditLoggingService.exportAuditLogs(auditQuery, format as any);

    const contentType = {
      json: 'application/json',
      csv: 'text/csv',
      xml: 'application/xml'
    }[format];

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=audit-logs.${format}`);
    res.send(exportData);
  } catch (error) {
    logger.error('Failed to export audit logs:', error);
    res.status(500).json({ error: 'Failed to export audit logs' });
  }
});

/**
 * @route GET /api/v1/security/audit/reports/compliance
 * @desc Generate compliance report
 * @access Admin
 */
router.get('/audit/reports/compliance', authorize('security', 'read'), async (req: Request, res: Response) => {
  try {
    const { reportType, startDate, endDate } = req.query;
    
    if (!reportType || !startDate || !endDate) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const auditLoggingService = await getAuditLoggingService();
    const report = await auditLoggingService.generateComplianceReport(
      reportType as any,
      new Date(startDate as string),
      new Date(endDate as string)
    );

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    logger.error('Failed to generate compliance report:', error);
    res.status(500).json({ error: 'Failed to generate compliance report' });
  }
});

// Token Management Routes

/**
 * @route POST /api/v1/security/tokens/rotate-keys
 * @desc Rotate encryption keys
 * @access Super Admin
 */
router.post('/tokens/rotate-keys', authorize('security', 'configure'), async (req: Request, res: Response) => {
  try {
    const tokenEncryptionService = await getTokenEncryptionService();
    await tokenEncryptionService.rotateKeys();

    res.json({
      success: true,
      message: 'Encryption keys rotated successfully'
    });
  } catch (error) {
    logger.error('Failed to rotate encryption keys:', error);
    res.status(500).json({ error: 'Failed to rotate encryption keys' });
  }
});

/**
 * @route GET /api/v1/security/tokens/stats
 * @desc Get token encryption statistics
 * @access Admin
 */
router.get('/tokens/stats', authorize('security', 'read'), async (req: Request, res: Response) => {
  try {
    const tokenEncryptionService = await getTokenEncryptionService();
    const stats = await tokenEncryptionService.getEncryptionStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Failed to get token stats:', error);
    res.status(500).json({ error: 'Failed to get token stats' });
  }
});

// GDPR Compliance Routes

/**
 * @route POST /api/v1/security/gdpr/consent
 * @desc Record user consent
 * @access Authenticated
 */
router.post('/gdpr/consent', async (req: Request, res: Response) => {
  try {
    const validatedData = consentSchema.parse(req.body);
    const userId = (req as any).user.id;
    
    const gdprComplianceService = await getGDPRComplianceService();
    if (validatedData.granted) {
      await gdprComplianceService.recordConsent(
        userId,
        validatedData.consentType,
        validatedData.metadata
      );
    } else {
      await gdprComplianceService.withdrawConsent(
        userId,
        validatedData.consentType
      );
    }

    res.json({
      success: true,
      message: `Consent ${validatedData.granted ? 'granted' : 'withdrawn'} successfully`
    });
  } catch (error) {
    logger.error('Failed to process consent:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to process consent' });
  }
});

/**
 * @route GET /api/v1/security/gdpr/consent
 * @desc Get user consent status
 * @access Authenticated
 */
router.get('/gdpr/consent', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const consentType = req.query.consentType as string;
    
    if (!consentType) {
      return res.status(400).json({ error: 'Consent type is required' });
    }

    const gdprComplianceService = await getGDPRComplianceService();
    const hasConsent = await gdprComplianceService.hasUserConsent(userId, consentType);

    res.json({
      success: true,
      data: { hasConsent }
    });
  } catch (error) {
    logger.error('Failed to get consent status:', error);
    res.status(500).json({ error: 'Failed to get consent status' });
  }
});

/**
 * @route POST /api/v1/security/gdpr/data-request
 * @desc Submit data request (export/deletion)
 * @access Authenticated
 */
router.post('/gdpr/data-request', async (req: Request, res: Response) => {
  try {
    const validatedData = dataRequestSchema.parse(req.body);
    const userId = (req as any).user.id;
    
    const gdprComplianceService = await getGDPRComplianceService();
    if (validatedData.requestType === 'export') {
      const requestId = await gdprComplianceService.requestDataExport(
        userId,
        validatedData.dataTypes,
        validatedData.reason
      );
      
      res.json({
        success: true,
        message: 'Data export request submitted',
        data: { requestId }
      });
    } else {
      const requestId = await gdprComplianceService.requestDataDeletion(
        userId,
        validatedData.reason
      );
      
      res.json({
        success: true,
        message: 'Data deletion request submitted',
        data: { requestId }
      });
    }
  } catch (error) {
    logger.error('Failed to submit data request:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to submit data request' });
  }
});

/**
 * @route GET /api/v1/security/gdpr/privacy-policy
 * @desc Get privacy policy
 * @access Public
 */
router.get('/gdpr/privacy-policy', async (req: Request, res: Response) => {
  try {
    const language = (req.query.language as string) || 'en';
    const gdprComplianceService = await getGDPRComplianceService();
    const policy = await gdprComplianceService.generatePrivacyPolicy(language);

    res.json({
      success: true,
      data: policy
    });
  } catch (error) {
    logger.error('Failed to get privacy policy:', error);
    res.status(500).json({ error: 'Failed to get privacy policy' });
  }
});

// Data Anonymization Routes

/**
 * @route POST /api/v1/security/anonymization/detect-pii
 * @desc Detect PII in dataset
 * @access Admin
 */
router.post('/anonymization/detect-pii', authorize('security', 'read'), async (req: Request, res: Response) => {
  try {
    const { data } = req.body;
    
    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ error: 'Invalid data format' });
    }

    const dataAnonymizationService = await getDataAnonymizationService();
    const piiFields = await dataAnonymizationService.detectPIIFields(data);

    res.json({
      success: true,
      data: { piiFields }
    });
  } catch (error) {
    logger.error('Failed to detect PII:', error);
    res.status(500).json({ error: 'Failed to detect PII' });
  }
});

/**
 * @route POST /api/v1/security/anonymization/anonymize
 * @desc Anonymize dataset
 * @access Admin
 */
router.post('/anonymization/anonymize', authorize('security', 'execute'), async (req: Request, res: Response) => {
  try {
    const { data, config } = req.body;
    const validatedConfig = anonymizationConfigSchema.parse(config);
    
    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ error: 'Invalid data format' });
    }

    const dataAnonymizationService = await getDataAnonymizationService();
    const anonymizedData = await dataAnonymizationService.anonymizeData(data, validatedConfig);

    res.json({
      success: true,
      data: { anonymizedData }
    });
  } catch (error) {
    logger.error('Failed to anonymize data:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid configuration', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to anonymize data' });
  }
});

/**
 * @route POST /api/v1/security/anonymization/generate-pipeline
 * @desc Generate anonymization pipeline
 * @access Admin
 */
router.post('/anonymization/generate-pipeline', authorize('security', 'create'), async (req: Request, res: Response) => {
  try {
    const { tableName, sampleData } = req.body;
    
    if (!tableName || !Array.isArray(sampleData)) {
      return res.status(400).json({ error: 'Table name and sample data are required' });
    }

    const dataAnonymizationService = await getDataAnonymizationService();
    const pipeline = await dataAnonymizationService.generateAnonymizationPipeline(tableName, sampleData);

    res.json({
      success: true,
      data: { pipeline }
    });
  } catch (error) {
    logger.error('Failed to generate anonymization pipeline:', error);
    res.status(500).json({ error: 'Failed to generate anonymization pipeline' });
  }
});

/**
 * @route POST /api/v1/security/anonymization/validate
 * @desc Validate anonymization effectiveness
 * @access Admin
 */
router.post('/anonymization/validate', authorize('security', 'read'), async (req: Request, res: Response) => {
  try {
    const { originalData, anonymizedData, config } = req.body;
    const validatedConfig = anonymizationConfigSchema.parse(config);
    
    if (!Array.isArray(originalData) || !Array.isArray(anonymizedData)) {
      return res.status(400).json({ error: 'Invalid data format' });
    }

    const dataAnonymizationService = await getDataAnonymizationService();
    const validation = await dataAnonymizationService.validateAnonymization(
      originalData,
      anonymizedData,
      validatedConfig
    );

    res.json({
      success: true,
      data: { validation }
    });
  } catch (error) {
    logger.error('Failed to validate anonymization:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid configuration', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to validate anonymization' });
  }
});

/**
 * @route POST /api/v1/security/anonymization/privacy-impact-assessment
 * @desc Create Privacy Impact Assessment
 * @access Admin
 */
router.post('/anonymization/privacy-impact-assessment', authorize('security', 'create'), async (req: Request, res: Response) => {
  try {
    const { projectName, dataTypes, processingPurposes } = req.body;
    
    if (!projectName || !Array.isArray(dataTypes) || !Array.isArray(processingPurposes)) {
      return res.status(400).json({ error: 'Project name, data types, and processing purposes are required' });
    }

    const dataAnonymizationService = await getDataAnonymizationService();
    const pia = await dataAnonymizationService.createPrivacyImpactAssessment(
      projectName,
      dataTypes,
      processingPurposes
    );

    res.status(201).json({
      success: true,
      message: 'Privacy Impact Assessment created successfully',
      data: { pia }
    });
  } catch (error) {
    logger.error('Failed to create Privacy Impact Assessment:', error);
    res.status(500).json({ error: 'Failed to create Privacy Impact Assessment' });
  }
});

// Security Dashboard Routes

/**
 * @route GET /api/v1/security/dashboard/overview
 * @desc Get security dashboard overview
 * @access Admin
 */
router.get('/dashboard/overview', authorize('security', 'read'), async (req: Request, res: Response) => {
  try {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000); // Last 30 days

    // Get audit events summary
    const auditLoggingService = await getAuditLoggingService();
    const auditSummary = await auditLoggingService.queryEvents({
      startDate,
      endDate,
      limit: 1
    });

    // Get token encryption stats
    const tokenEncryptionService = await getTokenEncryptionService();
    const tokenStats = await tokenEncryptionService.getEncryptionStats();

    // This would be expanded with more security metrics
    const overview = {
      auditEvents: {
        total: auditSummary.total,
        period: { startDate, endDate }
      },
      tokenEncryption: tokenStats,
      securityAlerts: {
        open: 0, // Would be fetched from database
        critical: 0,
        high: 0
      },
      compliance: {
        gdprRequests: 0, // Would be fetched from database
        dataRetention: 'compliant'
      }
    };

    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    logger.error('Failed to get security overview:', error);
    res.status(500).json({ error: 'Failed to get security overview' });
  }
});

export default router;