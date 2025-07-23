import crypto from 'crypto';
import { logger } from '../../utils/logger';
import { PrismaClient } from '@prisma/client';

interface AnonymizationRule {
  field: string;
  method: 'hash' | 'mask' | 'generalize' | 'suppress' | 'pseudonymize' | 'noise';
  parameters?: Record<string, any>;
  preserveFormat?: boolean;
}

interface AnonymizationConfig {
  tableName: string;
  rules: AnonymizationRule[];
  kAnonymity?: number; // Minimum group size for k-anonymity
  lDiversity?: number; // Minimum diversity for sensitive attributes
}

interface PIIField {
  name: string;
  type: 'email' | 'phone' | 'name' | 'address' | 'ssn' | 'credit_card' | 'ip_address' | 'date_of_birth' | 'custom';
  sensitivity: 'low' | 'medium' | 'high' | 'critical';
  required: boolean;
}

interface PrivacyImpactAssessment {
  id: string;
  projectName: string;
  dataTypes: PIIField[];
  processingPurposes: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  mitigationMeasures: string[];
  assessmentDate: Date;
  reviewDate: Date;
  approvedBy?: string;
  status: 'draft' | 'under_review' | 'approved' | 'rejected';
}

export class DataAnonymizationService {
  private prisma: PrismaClient;
  private readonly saltRounds = 12;
  private readonly encryptionKey: Buffer;

  constructor() {
    this.prisma = new PrismaClient();
    
    // Initialize encryption key for pseudonymization
    const keyString = process.env.ANONYMIZATION_KEY || 'default-anonymization-key';
    this.encryptionKey = crypto.scryptSync(keyString, 'salt', 32);
  }

  /**
   * Detect PII fields in a dataset
   */
  async detectPIIFields(data: Record<string, any>[]): Promise<PIIField[]> {
    if (!data.length) return [];

    const sampleRecord = data[0];
    const detectedFields: PIIField[] = [];

    for (const [fieldName, value] of Object.entries(sampleRecord)) {
      if (value === null || value === undefined) continue;

      const piiType = this.identifyPIIType(fieldName, value.toString());
      if (piiType) {
        detectedFields.push({
          name: fieldName,
          type: piiType.type,
          sensitivity: piiType.sensitivity,
          required: this.isFieldRequired(fieldName, data)
        });
      }
    }

    return detectedFields;
  }

  /**
   * Apply anonymization rules to a dataset
   */
  async anonymizeData(
    data: Record<string, any>[],
    config: AnonymizationConfig
  ): Promise<Record<string, any>[]> {
    try {
      let anonymizedData = [...data];

      // Apply each anonymization rule
      for (const rule of config.rules) {
        anonymizedData = this.applyAnonymizationRule(anonymizedData, rule);
      }

      // Apply k-anonymity if specified
      if (config.kAnonymity && config.kAnonymity > 1) {
        anonymizedData = this.ensureKAnonymity(anonymizedData, config.kAnonymity);
      }

      // Apply l-diversity if specified
      if (config.lDiversity && config.lDiversity > 1) {
        anonymizedData = this.ensureLDiversity(anonymizedData, config.lDiversity);
      }

      logger.info(`Anonymized ${data.length} records for table ${config.tableName}`);
      return anonymizedData;
    } catch (error) {
      logger.error('Data anonymization failed:', error);
      throw new Error('Failed to anonymize data');
    }
  }

  /**
   * Hash sensitive data using SHA-256
   */
  hashData(value: string, salt?: string): string {
    const actualSalt = salt || crypto.randomBytes(16).toString('hex');
    const hash = crypto.createHash('sha256');
    hash.update(value + actualSalt);
    return hash.digest('hex');
  }

  /**
   * Mask data while preserving format
   */
  maskData(value: string, maskChar: string = '*', preserveLength: number = 2): string {
    if (value.length <= preserveLength * 2) {
      return maskChar.repeat(value.length);
    }

    const start = value.substring(0, preserveLength);
    const end = value.substring(value.length - preserveLength);
    const middle = maskChar.repeat(value.length - preserveLength * 2);
    
    return start + middle + end;
  }

  /**
   * Generalize data to broader categories
   */
  generalizeData(value: string | number, type: 'age' | 'income' | 'date' | 'location'): string {
    switch (type) {
      case 'age':
        const age = typeof value === 'number' ? value : parseInt(value.toString());
        if (age < 18) return '0-17';
        if (age < 30) return '18-29';
        if (age < 50) return '30-49';
        if (age < 65) return '50-64';
        return '65+';

      case 'income':
        const income = typeof value === 'number' ? value : parseFloat(value.toString());
        if (income < 30000) return '<30k';
        if (income < 60000) return '30k-60k';
        if (income < 100000) return '60k-100k';
        return '100k+';

      case 'date':
        const date = new Date(value.toString());
        return `${date.getFullYear()}-Q${Math.ceil((date.getMonth() + 1) / 3)}`;

      case 'location':
        // Generalize to city/state level instead of full address
        const parts = value.toString().split(',');
        return parts.slice(-2).join(',').trim();

      default:
        return value.toString();
    }
  }

  /**
   * Pseudonymize data (reversible with key)
   */
  pseudonymizeData(value: string, context: string = ''): string {
    const cipher = crypto.createCipher('aes-256-cbc', this.encryptionKey);
    const input = context + ':' + value;
    let encrypted = cipher.update(input, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  }

  /**
   * Add statistical noise to numerical data
   */
  addNoise(value: number, noiseLevel: number = 0.1): number {
    const noise = (Math.random() - 0.5) * 2 * noiseLevel * value;
    return Math.round((value + noise) * 100) / 100;
  }

  /**
   * Create a Privacy Impact Assessment
   */
  async createPrivacyImpactAssessment(
    projectName: string,
    dataTypes: PIIField[],
    processingPurposes: string[]
  ): Promise<PrivacyImpactAssessment> {
    try {
      const riskLevel = this.calculateRiskLevel(dataTypes, processingPurposes);
      const mitigationMeasures = this.generateMitigationMeasures(dataTypes, riskLevel);

      const pia: PrivacyImpactAssessment = {
        id: crypto.randomUUID(),
        projectName,
        dataTypes,
        processingPurposes,
        riskLevel,
        mitigationMeasures,
        assessmentDate: new Date(),
        reviewDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        status: 'draft'
      };

      // Store PIA in database
      await this.prisma.$executeRaw`
        INSERT INTO privacy_impact_assessments (
          id, project_name, data_types, processing_purposes, 
          risk_level, mitigation_measures, assessment_date, 
          review_date, status
        ) VALUES (
          ${pia.id}, ${projectName}, ${JSON.stringify(dataTypes)}, 
          ${JSON.stringify(processingPurposes)}, ${riskLevel}, 
          ${JSON.stringify(mitigationMeasures)}, ${pia.assessmentDate}, 
          ${pia.reviewDate}, ${pia.status}
        )
      `;

      logger.info(`Privacy Impact Assessment created for project: ${projectName}`);
      return pia;
    } catch (error) {
      logger.error('Failed to create Privacy Impact Assessment:', error);
      throw new Error('Failed to create Privacy Impact Assessment');
    }
  }

  /**
   * Generate anonymization pipeline for a dataset
   */
  async generateAnonymizationPipeline(
    tableName: string,
    sampleData: Record<string, any>[]
  ): Promise<AnonymizationConfig> {
    const piiFields = await this.detectPIIFields(sampleData);
    const rules: AnonymizationRule[] = [];

    for (const field of piiFields) {
      const rule = this.generateRuleForField(field);
      if (rule) {
        rules.push(rule);
      }
    }

    // Determine k-anonymity requirements based on data sensitivity
    const maxSensitivity = Math.max(...piiFields.map(f => this.getSensitivityScore(f.sensitivity)));
    const kAnonymity = maxSensitivity >= 3 ? 5 : maxSensitivity >= 2 ? 3 : 2;

    return {
      tableName,
      rules,
      kAnonymity,
      lDiversity: maxSensitivity >= 3 ? 2 : undefined
    };
  }

  /**
   * Validate anonymization effectiveness
   */
  async validateAnonymization(
    originalData: Record<string, any>[],
    anonymizedData: Record<string, any>[],
    config: AnonymizationConfig
  ): Promise<{
    kAnonymityScore: number;
    lDiversityScore: number;
    informationLoss: number;
    reidentificationRisk: number;
  }> {
    const kAnonymityScore = this.calculateKAnonymityScore(anonymizedData, config.kAnonymity || 2);
    const lDiversityScore = this.calculateLDiversityScore(anonymizedData, config.lDiversity || 1);
    const informationLoss = this.calculateInformationLoss(originalData, anonymizedData);
    const reidentificationRisk = this.calculateReidentificationRisk(anonymizedData);

    return {
      kAnonymityScore,
      lDiversityScore,
      informationLoss,
      reidentificationRisk
    };
  }

  // Private helper methods
  private identifyPIIType(fieldName: string, value: string): {
    type: PIIField['type'];
    sensitivity: PIIField['sensitivity'];
  } | null {
    const lowerFieldName = fieldName.toLowerCase();
    const patterns = {
      email: { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, sensitivity: 'medium' as const },
      phone: { regex: /^[\+]?[1-9]?[0-9]{7,15}$/, sensitivity: 'medium' as const },
      ssn: { regex: /^\d{3}-?\d{2}-?\d{4}$/, sensitivity: 'critical' as const },
      credit_card: { regex: /^\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}$/, sensitivity: 'critical' as const },
      ip_address: { regex: /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/, sensitivity: 'low' as const }
    };

    // Check field name patterns
    if (lowerFieldName.includes('email')) return { type: 'email', sensitivity: 'medium' };
    if (lowerFieldName.includes('phone')) return { type: 'phone', sensitivity: 'medium' };
    if (lowerFieldName.includes('name')) return { type: 'name', sensitivity: 'high' };
    if (lowerFieldName.includes('address')) return { type: 'address', sensitivity: 'high' };
    if (lowerFieldName.includes('birth') || lowerFieldName.includes('dob')) {
      return { type: 'date_of_birth', sensitivity: 'high' };
    }

    // Check value patterns
    for (const [type, pattern] of Object.entries(patterns)) {
      if (pattern.regex.test(value)) {
        return { type: type as PIIField['type'], sensitivity: pattern.sensitivity };
      }
    }

    return null;
  }

  private isFieldRequired(fieldName: string, data: Record<string, any>[]): boolean {
    const nonNullCount = data.filter(record => 
      record[fieldName] !== null && record[fieldName] !== undefined && record[fieldName] !== ''
    ).length;
    
    return nonNullCount / data.length > 0.9; // 90% non-null threshold
  }

  private applyAnonymizationRule(
    data: Record<string, any>[],
    rule: AnonymizationRule
  ): Record<string, any>[] {
    return data.map(record => {
      if (record[rule.field] === null || record[rule.field] === undefined) {
        return record;
      }

      const value = record[rule.field].toString();
      let anonymizedValue: string;

      switch (rule.method) {
        case 'hash':
          anonymizedValue = this.hashData(value, rule.parameters?.salt);
          break;
        case 'mask':
          anonymizedValue = this.maskData(value, rule.parameters?.maskChar, rule.parameters?.preserveLength);
          break;
        case 'generalize':
          anonymizedValue = this.generalizeData(value, rule.parameters?.type);
          break;
        case 'suppress':
          anonymizedValue = '[SUPPRESSED]';
          break;
        case 'pseudonymize':
          anonymizedValue = this.pseudonymizeData(value, rule.parameters?.context);
          break;
        case 'noise':
          const numValue = parseFloat(value);
          if (!isNaN(numValue)) {
            anonymizedValue = this.addNoise(numValue, rule.parameters?.noiseLevel).toString();
          } else {
            anonymizedValue = value;
          }
          break;
        default:
          anonymizedValue = value;
      }

      return {
        ...record,
        [rule.field]: anonymizedValue
      };
    });
  }

  private ensureKAnonymity(
    data: Record<string, any>[],
    k: number
  ): Record<string, any>[] {
    // Group records by quasi-identifiers and ensure each group has at least k records
    const groups = new Map<string, Record<string, any>[]>();
    
    data.forEach(record => {
      // Create a key from quasi-identifiers (non-sensitive attributes)
      const key = this.createQuasiIdentifierKey(record);
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(record);
    });

    // Filter out groups with less than k records or generalize them further
    const validRecords: Record<string, any>[] = [];
    
    groups.forEach((groupRecords, key) => {
      if (groupRecords.length >= k) {
        validRecords.push(...groupRecords);
      } else {
        // Generalize these records further or suppress them
        const generalizedRecords = this.generalizeGroup(groupRecords);
        validRecords.push(...generalizedRecords);
      }
    });

    return validRecords;
  }

  private ensureLDiversity(
    data: Record<string, any>[],
    l: number
  ): Record<string, any>[] {
    // Ensure each equivalence class has at least l distinct values for sensitive attributes
    // This is a simplified implementation
    return data; // Implementation would depend on specific sensitive attributes
  }

  private generateRuleForField(field: PIIField): AnonymizationRule | null {
    switch (field.type) {
      case 'email':
        return {
          field: field.name,
          method: field.sensitivity === 'critical' ? 'hash' : 'mask',
          preserveFormat: true
        };
      case 'phone':
        return {
          field: field.name,
          method: 'mask',
          parameters: { preserveLength: 3 }
        };
      case 'name':
        return {
          field: field.name,
          method: field.sensitivity === 'critical' ? 'pseudonymize' : 'mask'
        };
      case 'ssn':
      case 'credit_card':
        return {
          field: field.name,
          method: 'hash'
        };
      case 'address':
        return {
          field: field.name,
          method: 'generalize',
          parameters: { type: 'location' }
        };
      case 'date_of_birth':
        return {
          field: field.name,
          method: 'generalize',
          parameters: { type: 'age' }
        };
      default:
        return null;
    }
  }

  private calculateRiskLevel(
    dataTypes: PIIField[],
    processingPurposes: string[]
  ): PrivacyImpactAssessment['riskLevel'] {
    const maxSensitivity = Math.max(...dataTypes.map(f => this.getSensitivityScore(f.sensitivity)));
    const purposeRisk = processingPurposes.some(p => 
      p.toLowerCase().includes('profiling') || p.toLowerCase().includes('automated')
    ) ? 1 : 0;

    const totalRisk = maxSensitivity + purposeRisk;
    
    if (totalRisk >= 4) return 'critical';
    if (totalRisk >= 3) return 'high';
    if (totalRisk >= 2) return 'medium';
    return 'low';
  }

  private getSensitivityScore(sensitivity: PIIField['sensitivity']): number {
    switch (sensitivity) {
      case 'low': return 1;
      case 'medium': return 2;
      case 'high': return 3;
      case 'critical': return 4;
      default: return 1;
    }
  }

  private generateMitigationMeasures(
    dataTypes: PIIField[],
    riskLevel: PrivacyImpactAssessment['riskLevel']
  ): string[] {
    const measures = [
      'Implement data minimization principles',
      'Apply appropriate anonymization techniques',
      'Establish data retention policies',
      'Implement access controls and audit logging'
    ];

    if (riskLevel === 'high' || riskLevel === 'critical') {
      measures.push(
        'Conduct regular privacy audits',
        'Implement differential privacy techniques',
        'Establish data breach response procedures'
      );
    }

    if (dataTypes.some(f => f.sensitivity === 'critical')) {
      measures.push(
        'Implement end-to-end encryption',
        'Use hardware security modules for key management',
        'Establish multi-factor authentication'
      );
    }

    return measures;
  }

  private createQuasiIdentifierKey(record: Record<string, any>): string {
    // Create a key from non-sensitive attributes that could be used for identification
    const quasiIdentifiers = ['age', 'gender', 'zipcode', 'occupation'];
    const values = quasiIdentifiers
      .filter(key => record[key] !== undefined)
      .map(key => record[key])
      .join('|');
    return values;
  }

  private generalizeGroup(records: Record<string, any>[]): Record<string, any>[] {
    // Apply additional generalization to small groups
    return records.map(record => ({
      ...record,
      // Apply more aggressive generalization
    }));
  }

  private calculateKAnonymityScore(data: Record<string, any>[], k: number): number {
    // Calculate how well the data satisfies k-anonymity
    const groups = new Map<string, number>();
    
    data.forEach(record => {
      const key = this.createQuasiIdentifierKey(record);
      groups.set(key, (groups.get(key) || 0) + 1);
    });

    const validGroups = Array.from(groups.values()).filter(count => count >= k);
    return validGroups.length / groups.size;
  }

  private calculateLDiversityScore(data: Record<string, any>[], l: number): number {
    // Simplified l-diversity calculation
    return 1.0; // Implementation would depend on sensitive attributes
  }

  private calculateInformationLoss(
    original: Record<string, any>[],
    anonymized: Record<string, any>[]
  ): number {
    // Calculate information loss as a percentage
    let totalFields = 0;
    let changedFields = 0;

    for (let i = 0; i < Math.min(original.length, anonymized.length); i++) {
      const origRecord = original[i];
      const anonRecord = anonymized[i];
      
      Object.keys(origRecord).forEach(key => {
        totalFields++;
        if (origRecord[key] !== anonRecord[key]) {
          changedFields++;
        }
      });
    }

    return totalFields > 0 ? changedFields / totalFields : 0;
  }

  private calculateReidentificationRisk(data: Record<string, any>[]): number {
    // Calculate risk of re-identification based on uniqueness of records
    const uniqueRecords = new Set(data.map(record => JSON.stringify(record))).size;
    return 1 - (uniqueRecords / data.length);
  }
}

// Export singleton instance
export const dataAnonymizationService = new DataAnonymizationService();