import crypto from 'crypto';
import { logger } from '../../../utils/logger';
import { prisma } from '../../../config/database';

/**
 * Data anonymization service for GDPR compliance and AI learning
 */
export class DataAnonymizer {
  private static instance: DataAnonymizer;
  private readonly saltRounds = 10;
  private readonly hashAlgorithm = 'sha256';

  private constructor() {}

  static getInstance(): DataAnonymizer {
    if (!DataAnonymizer.instance) {
      DataAnonymizer.instance = new DataAnonymizer();
    }
    return DataAnonymizer.instance;
  }

  /**
   * Anonymize personally identifiable information (PII)
   */
  anonymizePII(data: any): any {
    if (!data || typeof data !== 'object') {
      return data;
    }

    const anonymized = JSON.parse(JSON.stringify(data));
    this.recursivelyAnonymize(anonymized);
    return anonymized;
  }

  /**
   * Recursively anonymize PII fields in nested objects
   */
  private recursivelyAnonymize(obj: any): void {
    if (!obj || typeof obj !== 'object') {
      return;
    }

    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];
        
        if (this.isPIIField(key)) {
          obj[key] = this.anonymizeValue(value, key);
        } else if (Array.isArray(value)) {
          value.forEach(item => this.recursivelyAnonymize(item));
        } else if (typeof value === 'object' && value !== null) {
          this.recursivelyAnonymize(value);
        }
      }
    }
  }

  /**
   * Check if a field contains PII
   */
  private isPIIField(fieldName: string): boolean {
    const piiFields = [
      'email', 'name', 'firstName', 'lastName', 'fullName',
      'phone', 'phoneNumber', 'address', 'street', 'city',
      'zipCode', 'postalCode', 'ssn', 'socialSecurityNumber',
      'creditCard', 'bankAccount', 'ip', 'ipAddress',
      'userId', 'customerId', 'accountId', 'companyName',
      'businessName', 'contactName', 'ownerName'
    ];
    
    const lowerFieldName = fieldName.toLowerCase();
    return piiFields.some(pii => lowerFieldName.includes(pii));
  }

  /**
   * Anonymize a specific value based on its type
   */
  private anonymizeValue(value: any, fieldType: string): any {
    if (!value) return value;
    
    const stringValue = String(value);
    const fieldLower = fieldType.toLowerCase();
    
    if (fieldLower.includes('email')) {
      return this.anonymizeEmail(stringValue);
    } else if (fieldLower.includes('phone')) {
      return this.anonymizePhone(stringValue);
    } else if (fieldLower.includes('name')) {
      return this.anonymizeName(stringValue);
    } else if (fieldLower.includes('address') || fieldLower.includes('street')) {
      return this.anonymizeAddress(stringValue);
    } else if (fieldLower.includes('ip')) {
      return this.anonymizeIP(stringValue);
    } else {
      return this.hashValue(stringValue);
    }
  }

  /**
   * Anonymize email addresses
   */
  private anonymizeEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (!domain) return this.hashValue(email);
    
    const anonymizedLocal = local.length > 2 
      ? local.substring(0, 2) + '*'.repeat(local.length - 2)
      : '**';
    
    const [domainName, tld] = domain.split('.');
    const anonymizedDomain = domainName.length > 2
      ? domainName.substring(0, 2) + '*'.repeat(domainName.length - 2)
      : '**';
    
    return `${anonymizedLocal}@${anonymizedDomain}.${tld || 'com'}`;
  }

  /**
   * Anonymize phone numbers
   */
  private anonymizePhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 4) return '***-***-****';
    
    const lastFour = digits.slice(-4);
    const masked = '*'.repeat(digits.length - 4) + lastFour;
    
    // Format as phone number
    if (digits.length === 10) {
      return `(${masked.substring(0, 3)}) ${masked.substring(3, 6)}-${masked.substring(6)}`;
    }
    return masked;
  }

  /**
   * Anonymize names
   */
  private anonymizeName(name: string): string {
    const words = name.trim().split(/\s+/);
    return words.map(word => {
      if (word.length <= 1) return '*';
      if (word.length <= 3) return word.charAt(0) + '*'.repeat(word.length - 1);
      return word.charAt(0) + '*'.repeat(word.length - 2) + word.charAt(word.length - 1);
    }).join(' ');
  }

  /**
   * Anonymize addresses
   */
  private anonymizeAddress(address: string): string {
    // Keep general location info but remove specific details
    const words = address.split(' ');
    return words.map((word, index) => {
      // Keep the last word (often city/state) and first word
      if (index === 0 || index === words.length - 1) {
        return word;
      }
      // Replace numbers and specific street names
      if (/\d/.test(word)) {
        return '***';
      }
      return word.length > 3 ? word.substring(0, 2) + '*'.repeat(word.length - 2) : '***';
    }).join(' ');
  }

  /**
   * Anonymize IP addresses
   */
  private anonymizeIP(ip: string): string {
    const parts = ip.split('.');
    if (parts.length === 4) {
      // Keep first two octets, anonymize last two
      return `${parts[0]}.${parts[1]}.xxx.xxx`;
    }
    return 'xxx.xxx.xxx.xxx';
  }

  /**
   * Hash a value for consistent anonymization
   */
  private hashValue(value: string): string {
    return crypto.createHash(this.hashAlgorithm)
      .update(value + process.env.ANONYMIZATION_SALT || 'default-salt')
      .digest('hex')
      .substring(0, 8);
  }

  /**
   * Create anonymized dataset for AI training
   */
  async createAnonymizedDataset(options: {
    includeWebsiteAnalyses?: boolean;
    includeCampaignData?: boolean;
    includePerformanceMetrics?: boolean;
    dateRange?: { start: Date; end: Date };
  } = {}): Promise<{
    websiteAnalyses: any[];
    campaignData: any[];
    performanceMetrics: any[];
    totalRecords: number;
  }> {
    try {
      const dataset = {
        websiteAnalyses: [],
        campaignData: [],
        performanceMetrics: [],
        totalRecords: 0
      };

      // Anonymize website analyses
      if (options.includeWebsiteAnalyses !== false) {
        const analyses = await prisma.aiWebsiteAnalysis.findMany({
          where: options.dateRange ? {
            createdAt: {
              gte: options.dateRange.start,
              lte: options.dateRange.end
            }
          } : undefined,
          select: {
            url: true,
            websiteContent: true,
            businessClassification: true,
            brandVoice: true,
            campaignRecommendations: true,
            advancedContentAnalysis: true,
            industryBenchmark: true,
            smartRecommendations: true,
            processingTime: true,
            createdAt: true
          }
        });

        dataset.websiteAnalyses = analyses.map(analysis => this.anonymizePII(analysis));
      }

      // Anonymize campaign data
      if (options.includeCampaignData !== false) {
        const campaigns = await prisma.campaign.findMany({
          where: options.dateRange ? {
            createdAt: {
              gte: options.dateRange.start,
              lte: options.dateRange.end
            }
          } : undefined,
          select: {
            name: true,
            platform: true,
            budget: true,
            status: true,
            settings: true,
            createdAt: true
          }
        });

        dataset.campaignData = campaigns.map(campaign => this.anonymizePII(campaign));
      }

      // Anonymize performance metrics
      if (options.includePerformanceMetrics !== false) {
        const metrics = await prisma.metaInsight.findMany({
          where: options.dateRange ? {
            dateStart: {
              gte: options.dateRange.start
            },
            dateEnd: {
              lte: options.dateRange.end
            }
          } : undefined,
          select: {
            objectType: true,
            impressions: true,
            clicks: true,
            spend: true,
            reach: true,
            cpm: true,
            cpc: true,
            dateStart: true,
            dateEnd: true
          }
        });

        dataset.performanceMetrics = metrics;
      }

      dataset.totalRecords = dataset.websiteAnalyses.length + 
                           dataset.campaignData.length + 
                           dataset.performanceMetrics.length;

      logger.info(`Created anonymized dataset with ${dataset.totalRecords} records`);
      return dataset;
    } catch (error) {
      logger.error('Failed to create anonymized dataset:', error);
      throw new Error('Failed to create anonymized dataset');
    }
  }

  /**
   * Export user data for GDPR compliance
   */
  async exportUserData(userId: string): Promise<{
    personalData: any;
    activityData: any;
    campaignData: any;
    aiData: any;
  }> {
    try {
      // Get user's personal data
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          userActivities: true,
          sessions: true,
          campaigns: true,
          aiWebsiteAnalyses: true,
          aiRecommendations: true,
          metaAdAccounts: true,
          metaCampaigns: true
        }
      });

      if (!user) {
        throw new Error('User not found');
      }

      const exportData = {
        personalData: {
          id: user.id,
          email: user.email,
          name: user.name,
          companyName: user.companyName,
          industry: user.industry,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        },
        activityData: user.userActivities,
        campaignData: user.campaigns,
        aiData: {
          websiteAnalyses: user.aiWebsiteAnalyses,
          recommendations: user.aiRecommendations
        }
      };

      logger.info(`Exported data for user ${userId}`);
      return exportData;
    } catch (error) {
      logger.error('Failed to export user data:', error);
      throw new Error('Failed to export user data');
    }
  }

  /**
   * Delete user data for GDPR compliance
   */
  async deleteUserData(userId: string, options: {
    anonymizeInsteadOfDelete?: boolean;
    retainAnalyticsData?: boolean;
  } = {}): Promise<void> {
    try {
      if (options.anonymizeInsteadOfDelete) {
        // Anonymize user data instead of deleting
        await prisma.user.update({
          where: { id: userId },
          data: {
            email: this.anonymizeEmail(await this.getUserEmail(userId)),
            name: this.anonymizeName(await this.getUserName(userId)),
            companyName: null,
            bio: null,
            avatar: null
          }
        });
        
        logger.info(`Anonymized data for user ${userId}`);
      } else {
        // Complete deletion (cascading deletes will handle related records)
        await prisma.user.delete({
          where: { id: userId }
        });
        
        logger.info(`Deleted all data for user ${userId}`);
      }
    } catch (error) {
      logger.error('Failed to delete user data:', error);
      throw new Error('Failed to delete user data');
    }
  }

  /**
   * Helper methods for getting user data
   */
  private async getUserEmail(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true }
    });
    return user?.email || 'unknown@example.com';
  }

  private async getUserName(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true }
    });
    return user?.name || 'Unknown User';
  }

  /**
   * Validate anonymization quality
   */
  validateAnonymization(originalData: any, anonymizedData: any): {
    isValid: boolean;
    issues: string[];
    score: number;
  } {
    const issues: string[] = [];
    let score = 100;

    // Check for remaining PII
    const piiPatterns = [
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, // Email
      /\b\d{3}-\d{3}-\d{4}\b/, // Phone
      /\b\d{1,5}\s\w+\s(Street|St|Avenue|Ave|Road|Rd|Drive|Dr)\b/i // Address
    ];

    const dataString = JSON.stringify(anonymizedData);
    piiPatterns.forEach((pattern, index) => {
      if (pattern.test(dataString)) {
        issues.push(`Potential PII detected: pattern ${index + 1}`);
        score -= 20;
      }
    });

    // Check anonymization coverage
    const originalString = JSON.stringify(originalData);
    const similarity = this.calculateSimilarity(originalString, dataString);
    if (similarity > 0.8) {
      issues.push('Data may not be sufficiently anonymized');
      score -= 30;
    }

    return {
      isValid: issues.length === 0,
      issues,
      score: Math.max(0, score)
    };
  }

  /**
   * Calculate similarity between two strings
   */
  private calculateSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance
   */
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }
}

export const dataAnonymizer = DataAnonymizer.getInstance();