import axios from 'axios';
import crypto from 'crypto';
import { logger } from '../utils/logger';
import { config } from '../config';

export interface FawryPaymentRequest {
  merchantCode: string;
  merchantRefNum: string;
  customerMobile: string;
  customerEmail?: string;
  customerName?: string;
  paymentAmount: number;
  currencyCode: string;
  description: string;
  paymentExpiry?: number;
  customerProfileId?: string;
  signature: string;
}

export interface FawryPaymentResponse {
  type: string;
  referenceNumber: string;
  merchantRefNumber: string;
  orderAmount: number;
  paymentAmount: number;
  fawryFees: number;
  orderStatus: string;
  paymentMethod: string;
  paymentTime?: string;
  customerMobile: string;
  customerMail?: string;
  customerName?: string;
  signature: string;
}

export interface FawryRefundRequest {
  merchantCode: string;
  referenceNumber: string;
  refundAmount: number;
  reason: string;
  signature: string;
}

export interface FawryRefundResponse {
  type: string;
  referenceNumber: string;
  merchantRefNumber: string;
  orderAmount: number;
  refundAmount: number;
  refundId: string;
  refundStatus: string;
  signature: string;
}

class FawryService {
  private readonly baseUrl: string;
  private readonly merchantCode: string;
  private readonly securityKey: string;
  private readonly environment: 'sandbox' | 'production';

  constructor() {
    this.environment = config.payment?.fawry?.environment || 'sandbox';
    this.merchantCode = config.payment?.fawry?.merchantCode || '';
    this.securityKey = config.payment?.fawry?.securityKey || '';
    
    this.baseUrl = this.environment === 'production' 
      ? 'https://www.atfawry.com/ECommerceWeb/Fawry'
      : 'https://atfawry.fawrystaging.com/ECommerceWeb/Fawry';

    if (!this.merchantCode || !this.securityKey) {
      logger.warn('Fawry credentials not configured');
    }

    logger.info(`Fawry service initialized in ${this.environment} mode`);
  }

  // Generate signature for Fawry API calls
  private generateSignature(data: Record<string, any>): string {
    // Sort keys alphabetically and concatenate values
    const sortedKeys = Object.keys(data).sort();
    const concatenatedValues = sortedKeys.map(key => data[key]).join('');
    const signatureString = concatenatedValues + this.securityKey;
    
    return crypto.createHash('sha256').update(signatureString).digest('hex');
  }

  // Create payment request
  async createPayment(params: {
    merchantRefNum: string;
    customerMobile: string;
    customerEmail?: string;
    customerName?: string;
    paymentAmount: number;
    currencyCode: string;
    description: string;
    paymentExpiry?: number;
    customerProfileId?: string;
  }): Promise<FawryPaymentResponse> {
    try {
      const paymentData = {
        merchantCode: this.merchantCode,
        merchantRefNum: params.merchantRefNum,
        customerMobile: params.customerMobile,
        customerEmail: params.customerEmail || '',
        customerName: params.customerName || '',
        paymentAmount: params.paymentAmount,
        currencyCode: params.currencyCode,
        description: params.description,
        paymentExpiry: params.paymentExpiry || 72, // 72 hours default
        customerProfileId: params.customerProfileId || ''
      };

      // Generate signature
      paymentData.signature = this.generateSignature(paymentData);

      const response = await axios.post(
        `${this.baseUrl}/payments/charge`,
        paymentData,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      logger.info(`Fawry payment created: ${params.merchantRefNum}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to create Fawry payment:', error);
      throw new Error('Failed to create Fawry payment');
    }
  }

  // Check payment status
  async getPaymentStatus(merchantRefNum: string): Promise<FawryPaymentResponse> {
    try {
      const queryData = {
        merchantCode: this.merchantCode,
        merchantRefNumber: merchantRefNum
      };

      queryData.signature = this.generateSignature(queryData);

      const response = await axios.get(
        `${this.baseUrl}/payments/status`,
        {
          params: queryData,
          timeout: 30000
        }
      );

      return response.data;
    } catch (error) {
      logger.error(`Failed to get Fawry payment status for ${merchantRefNum}:`, error);
      throw new Error('Failed to get payment status');
    }
  }

  // Process refund
  async processRefund(params: {
    referenceNumber: string;
    refundAmount: number;
    reason: string;
  }): Promise<FawryRefundResponse> {
    try {
      const refundData = {
        merchantCode: this.merchantCode,
        referenceNumber: params.referenceNumber,
        refundAmount: params.refundAmount,
        reason: params.reason
      };

      refundData.signature = this.generateSignature(refundData);

      const response = await axios.post(
        `${this.baseUrl}/payments/refund`,
        refundData,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      logger.info(`Fawry refund processed: ${params.referenceNumber}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to process Fawry refund:', error);
      throw new Error('Failed to process refund');
    }
  }

  // Verify webhook signature
  verifyWebhookSignature(payload: any, signature: string): boolean {
    try {
      const expectedSignature = this.generateSignature(payload);
      return expectedSignature === signature;
    } catch (error) {
      logger.error('Failed to verify Fawry webhook signature:', error);
      return false;
    }
  }

  // Get supported payment methods
  getSupportedPaymentMethods(): string[] {
    return [
      'CARD', // Credit/Debit Cards
      'WALLET', // Fawry Wallet
      'CASH', // Cash at Fawry locations
      'BANK_TRANSFER' // Bank transfer
    ];
  }

  // Get supported currencies
  getSupportedCurrencies(): string[] {
    return ['EGP']; // Egyptian Pound
  }

  // Get supported countries
  getSupportedCountries(): string[] {
    return ['EG']; // Egypt
  }

  // Calculate fees (example rates - check with Fawry for actual rates)
  calculateFees(amount: number): { percentage: number; fixedAmount: number; totalFees: number } {
    const percentage = 2.5; // 2.5% example rate
    const fixedAmount = 0; // No fixed fee example
    const totalFees = (amount * percentage) / 100 + fixedAmount;
    
    return {
      percentage,
      fixedAmount,
      totalFees
    };
  }
}

export const fawryService = new FawryService();