import { PrismaClient } from '@prisma/client';
import { logger } from '../../utils/logger';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

interface ConsentRecord {
  id: string;
  userId: string;
  consentType: 'data_processing' | 'marketing' | 'analytics' | 'cookies' | 'third_party_sharing';
  granted: boolean;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
  version: string; // Privacy policy version
  withdrawnAt?: Date;
  legalBasis: 'consent' | 'contract' | 'legal_obligation' | 'vital_interests' | 'public_task' | 'legitimate_interests';
}

interface DataExportRequest {
  id: string;
  userId: string;
  requestedAt: Date;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  completedAt?: Date;
  downloadUrl?: string;
  expiresAt?: Date;
}

interface DataDeletionRequest {
  id: string;
  userId: string;
  requestedAt: Date;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  completedAt?: Date;
  deletionType: 'partial' | 'complete';
  retentionReason?: string;
  verificationToken: string;
}

interface PIIDetectionResult {
  field: string;
  value: string;
  piiType: 'email' | 'phone' | 'ssn' | 'credit_card' | 'ip_address' | 'name' | 'address';
  confidence: number;
  masked: boolean;
}

export class GDPRComplianceService {
  private prisma: PrismaClient;
  private readonly dataRetentionPeriods = {
    user_data: 365 * 2, // 2 years
    analytics_data: 365 * 3, // 3 years
    marketing_data: 365 * 1, // 1 year
    audit_logs: 365 * 7, // 7 years
    consent_records: 365 * 7 // 7 years
  };

  constructor() {
    this.prisma = new PrismaClient();
  }

  /**
   * Record user consent for data processing
   */
  async recordConsent(
    userId: string,
    consentType: ConsentRecord['consentType'],
    granted: boolean,
    metadata: {
      ipAddress?: string;
      userAgent?: string;
      policyVersion: string;
      legalBasis: ConsentRecord['legalBasis'];
    }
  ): Promise<ConsentRecord> {
    try {
      const consentRecord: ConsentRecord = {
        id: crypto.randomUUID(),
        userId,
        consentType,
        granted,
        timestamp: new Date(),
        ipAddress: metadata.ipAddress,
        userAgent: metadata.userAgent,
        version: metadata.policyVersion,
        legalBasis: metadata.legalBasis
      };

      // Store in database (you'll need to create the consent_records table)
      await this.prisma.$executeRaw`
        INSERT INTO consent_records (
          id, user_id, consent_type, granted, timestamp, 
          ip_address, user_agent, policy_version, legal_basis
        ) VALUES (
          ${consentRecord.id}, ${userId}, ${consentType}, ${granted}, 
          ${consentRecord.timestamp}, ${metadata.ipAddress}, 
          ${metadata.userAgent}, ${metadata.policyVersion}, ${metadata.legalBasis}
        )
      `;

      logger.info(`Consent recorded for user ${userId}: ${consentType} = ${granted}`);
      return consentRecord;
    } catch (error) {
      logger.error('Failed to record consent:', error);
      throw new Error('Failed to record consent');
    }
  }

  /**
   * Withdraw consent for a specific type
   */
  async withdrawConsent(
    userId: string,
    consentType: ConsentRecord['consentType'],
    metadata: {
      ipAddress?: string;
      userAgent?: string;
    }
  ): Promise<void> {
    try {
      const withdrawalTime = new Date();
      
      // Record the withdrawal
      await this.recordConsent(userId, consentType, false, {
        ...metadata,
        policyVersion: 'current',
        legalBasis: 'consent'
      });

      // Update existing consent records
      await this.prisma.$executeRaw`
        UPDATE consent_records 
        SET withdrawn_at = ${withdrawalTime}
        WHERE user_id = ${userId} 
        AND consent_type = ${consentType} 
        AND granted = true 
        AND withdrawn_at IS NULL
      `;

      // Trigger data processing changes based on withdrawal
      await this.handleConsentWithdrawal(userId, consentType);

      logger.info(`Consent withdrawn for user ${userId}: ${consentType}`);
    } catch (error) {
      logger.error('Failed to withdraw consent:', error);
      throw new Error('Failed to withdraw consent');
    }
  }

  /**
   * Get current consent status for a user
   */
  async getConsentStatus(userId: string): Promise<Record<string, boolean>> {
    try {
      const consents = await this.prisma.$queryRaw<Array<{
        consent_type: string;
        granted: boolean;
        timestamp: Date;
      }>>`
        SELECT DISTINCT ON (consent_type) 
          consent_type, granted, timestamp
        FROM consent_records 
        WHERE user_id = ${userId}
        ORDER BY consent_type, timestamp DESC
      `;

      const consentStatus: Record<string, boolean> = {};
      consents.forEach(consent => {
        consentStatus[consent.consent_type] = consent.granted;
      });

      return consentStatus;
    } catch (error) {
      logger.error('Failed to get consent status:', error);
      throw new Error('Failed to get consent status');
    }
  }

  /**
   * Request data export (Right to Data Portability)
   */
  async requestDataExport(userId: string): Promise<DataExportRequest> {
    try {
      const exportRequest: DataExportRequest = {
        id: crypto.randomUUID(),
        userId,
        requestedAt: new Date(),
        status: 'pending'
      };

      // Store export request
      await this.prisma.$executeRaw`
        INSERT INTO data_export_requests (
          id, user_id, requested_at, status
        ) VALUES (
          ${exportRequest.id}, ${userId}, ${exportRequest.requestedAt}, ${exportRequest.status}
        )
      `;

      // Process export asynchronously
      this.processDataExport(exportRequest.id).catch(error => {
        logger.error('Data export processing failed:', error);
      });

      logger.info(`Data export requested for user ${userId}`);
      return exportRequest;
    } catch (error) {
      logger.error('Failed to request data export:', error);
      throw new Error('Failed to request data export');
    }
  }

  /**
   * Process data export request
   */
  private async processDataExport(requestId: string): Promise<void> {
    try {
      // Update status to processing
      await this.prisma.$executeRaw`
        UPDATE data_export_requests 
        SET status = 'processing' 
        WHERE id = ${requestId}
      `;

      const request = await this.prisma.$queryRaw<Array<{
        user_id: string;
      }>>`
        SELECT user_id FROM data_export_requests WHERE id = ${requestId}
      `;

      if (!request.length) {
        throw new Error('Export request not found');
      }

      const userId = request[0].user_id;

      // Collect all user data
      const userData = await this.collectUserData(userId);

      // Generate export file
      const exportPath = await this.generateExportFile(userId, userData);
      const downloadUrl = `/api/v1/gdpr/export/${requestId}/download`;
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      // Update request with completion details
      await this.prisma.$executeRaw`
        UPDATE data_export_requests 
        SET status = 'completed', 
            completed_at = ${new Date()}, 
            download_url = ${downloadUrl},
            expires_at = ${expiresAt}
        WHERE id = ${requestId}
      `;

      logger.info(`Data export completed for request ${requestId}`);
    } catch (error) {
      // Update status to failed
      await this.prisma.$executeRaw`
        UPDATE data_export_requests 
        SET status = 'failed' 
        WHERE id = ${requestId}
      `;
      
      logger.error('Data export processing failed:', error);
      throw error;
    }
  }

  /**
   * Request data deletion (Right to be Forgotten)
   */
  async requestDataDeletion(
    userId: string,
    deletionType: 'partial' | 'complete' = 'complete'
  ): Promise<DataDeletionRequest> {
    try {
      const deletionRequest: DataDeletionRequest = {
        id: crypto.randomUUID(),
        userId,
        requestedAt: new Date(),
        status: 'pending',
        deletionType,
        verificationToken: crypto.randomBytes(32).toString('hex')
      };

      // Store deletion request
      await this.prisma.$executeRaw`
        INSERT INTO data_deletion_requests (
          id, user_id, requested_at, status, deletion_type, verification_token
        ) VALUES (
          ${deletionRequest.id}, ${userId}, ${deletionRequest.requestedAt}, 
          ${deletionRequest.status}, ${deletionType}, ${deletionRequest.verificationToken}
        )
      `;

      logger.info(`Data deletion requested for user ${userId}`);
      return deletionRequest;
    } catch (error) {
      logger.error('Failed to request data deletion:', error);
      throw new Error('Failed to request data deletion');
    }
  }

  /**
   * Verify and process data deletion
   */
  async processDataDeletion(requestId: string, verificationToken: string): Promise<void> {
    try {
      // Verify token
      const request = await this.prisma.$queryRaw<Array<{
        user_id: string;
        deletion_type: string;
        verification_token: string;
      }>>`
        SELECT user_id, deletion_type, verification_token 
        FROM data_deletion_requests 
        WHERE id = ${requestId} AND status = 'pending'
      `;

      if (!request.length || request[0].verification_token !== verificationToken) {
        throw new Error('Invalid verification token');
      }

      const userId = request[0].user_id;
      const deletionType = request[0].deletion_type;

      // Update status to processing
      await this.prisma.$executeRaw`
        UPDATE data_deletion_requests 
        SET status = 'processing' 
        WHERE id = ${requestId}
      `;

      // Perform deletion based on type
      if (deletionType === 'complete') {
        await this.performCompleteDeletion(userId);
      } else {
        await this.performPartialDeletion(userId);
      }

      // Update request status
      await this.prisma.$executeRaw`
        UPDATE data_deletion_requests 
        SET status = 'completed', completed_at = ${new Date()}
        WHERE id = ${requestId}
      `;

      logger.info(`Data deletion completed for user ${userId}`);
    } catch (error) {
      // Update status to failed
      await this.prisma.$executeRaw`
        UPDATE data_deletion_requests 
        SET status = 'failed' 
        WHERE id = ${requestId}
      `;
      
      logger.error('Data deletion processing failed:', error);
      throw error;
    }
  }

  /**
   * Detect PII in data
   */
  detectPII(data: Record<string, any>): PIIDetectionResult[] {
    const results: PIIDetectionResult[] = [];
    const patterns = {
      email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      phone: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g,
      ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
      credit_card: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
      ip_address: /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g
    };

    for (const [field, value] of Object.entries(data)) {
      if (typeof value === 'string') {
        for (const [piiType, pattern] of Object.entries(patterns)) {
          const matches = value.match(pattern);
          if (matches) {
            matches.forEach(match => {
              results.push({
                field,
                value: match,
                piiType: piiType as PIIDetectionResult['piiType'],
                confidence: 0.9,
                masked: false
              });
            });
          }
        }
      }
    }

    return results;
  }

  /**
   * Mask PII data
   */
  maskPII(data: Record<string, any>): Record<string, any> {
    const maskedData = { ...data };
    const piiResults = this.detectPII(data);

    piiResults.forEach(result => {
      if (maskedData[result.field]) {
        let maskedValue = maskedData[result.field];
        
        switch (result.piiType) {
          case 'email':
            maskedValue = maskedValue.replace(result.value, this.maskEmail(result.value));
            break;
          case 'phone':
            maskedValue = maskedValue.replace(result.value, this.maskPhone(result.value));
            break;
          case 'ssn':
            maskedValue = maskedValue.replace(result.value, 'XXX-XX-XXXX');
            break;
          case 'credit_card':
            maskedValue = maskedValue.replace(result.value, 'XXXX-XXXX-XXXX-XXXX');
            break;
          case 'ip_address':
            maskedValue = maskedValue.replace(result.value, 'XXX.XXX.XXX.XXX');
            break;
          default:
            maskedValue = maskedValue.replace(result.value, 'XXXXX');
        }
        
        maskedData[result.field] = maskedValue;
      }
    });

    return maskedData;
  }

  /**
   * Generate privacy policy automation
   */
  async generatePrivacyPolicy(options: {
    companyName: string;
    contactEmail: string;
    dataTypes: string[];
    purposes: string[];
    retentionPeriods: Record<string, number>;
    thirdParties: string[];
  }): Promise<string> {
    const template = `
# Privacy Policy for ${options.companyName}

## Data We Collect
We collect the following types of data:
${options.dataTypes.map(type => `- ${type}`).join('\n')}

## How We Use Your Data
We use your data for the following purposes:
${options.purposes.map(purpose => `- ${purpose}`).join('\n')}

## Data Retention
${Object.entries(options.retentionPeriods).map(([type, days]) => 
  `- ${type}: ${days} days`
).join('\n')}

## Third Party Sharing
${options.thirdParties.length > 0 ? 
  `We may share data with:\n${options.thirdParties.map(party => `- ${party}`).join('\n')}` :
  'We do not share your data with third parties.'
}

## Your Rights
- Right to access your data
- Right to rectify incorrect data
- Right to erase your data
- Right to data portability
- Right to object to processing

## Contact Us
For privacy-related inquiries, contact us at: ${options.contactEmail}

Last updated: ${new Date().toISOString().split('T')[0]}
    `;

    return template.trim();
  }

  // Helper methods
  private maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    const maskedLocal = local.length > 2 ? 
      local[0] + '*'.repeat(local.length - 2) + local[local.length - 1] : 
      '*'.repeat(local.length);
    return `${maskedLocal}@${domain}`;
  }

  private maskPhone(phone: string): string {
    return phone.replace(/\d/g, (match, index) => 
      index < 3 || index >= phone.length - 4 ? match : '*'
    );
  }

  private async collectUserData(userId: string): Promise<Record<string, any>> {
    // Collect all user-related data from various tables
    const userData = {
      profile: await this.prisma.user.findUnique({ where: { id: userId } }),
      campaigns: await this.prisma.campaign.findMany({ where: { userId } }),
      leads: await this.prisma.lead.findMany({ where: { userId } }),
      analytics: await this.prisma.$queryRaw`
        SELECT * FROM analytics WHERE user_id = ${userId}
      `,
      consents: await this.prisma.$queryRaw`
        SELECT * FROM consent_records WHERE user_id = ${userId}
      `
    };

    return userData;
  }

  private async generateExportFile(userId: string, userData: Record<string, any>): Promise<string> {
    const exportDir = path.join(process.cwd(), 'exports');
    await fs.mkdir(exportDir, { recursive: true });
    
    const filename = `user_data_${userId}_${Date.now()}.json`;
    const filepath = path.join(exportDir, filename);
    
    await fs.writeFile(filepath, JSON.stringify(userData, null, 2));
    return filepath;
  }

  private async performCompleteDeletion(userId: string): Promise<void> {
    // Delete all user data (implement based on your schema)
    await this.prisma.$transaction([
      this.prisma.lead.deleteMany({ where: { userId } }),
      this.prisma.campaign.deleteMany({ where: { userId } }),
      this.prisma.user.delete({ where: { id: userId } })
    ]);
  }

  private async performPartialDeletion(userId: string): Promise<void> {
    // Anonymize user data instead of complete deletion
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        email: `deleted_${crypto.randomUUID()}@example.com`,
        firstName: 'Deleted',
        lastName: 'User',
        phone: null
      }
    });
  }

  private async handleConsentWithdrawal(
    userId: string, 
    consentType: ConsentRecord['consentType']
  ): Promise<void> {
    switch (consentType) {
      case 'marketing':
        // Stop marketing communications
        await this.prisma.user.update({
          where: { id: userId },
          data: { marketingOptIn: false }
        });
        break;
      case 'analytics':
        // Stop analytics tracking
        await this.prisma.$executeRaw`
          UPDATE users SET analytics_enabled = false WHERE id = ${userId}
        `;
        break;
      // Add other consent type handlers
    }
  }
}

// Export singleton instance
export const gdprComplianceService = new GDPRComplianceService();