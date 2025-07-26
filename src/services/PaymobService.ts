import axios from 'axios';
import crypto from 'crypto';
import { logger } from '../utils/logger';
import { config } from '../config';

export interface PaymobAuthResponse {
  token: string;
  profile: {
    id: number;
    user: {
      id: number;
      username: string;
      first_name: string;
      last_name: string;
      email: string;
    };
  };
}

export interface PaymobOrderRequest {
  auth_token: string;
  delivery_needed: boolean;
  amount_cents: number;
  currency: string;
  items: PaymobOrderItem[];
  shipping_data?: PaymobShippingData;
  shipping_details?: PaymobShippingDetails;
}

export interface PaymobOrderItem {
  name: string;
  amount_cents: number;
  description: string;
  quantity: number;
}

export interface PaymobShippingData {
  apartment?: string;
  email: string;
  floor?: string;
  first_name: string;
  street?: string;
  building?: string;
  phone_number: string;
  postal_code?: string;
  extra_description?: string;
  city: string;
  country: string;
  last_name: string;
  state?: string;
}

export interface PaymobShippingDetails {
  notes?: string;
  number_of_packages?: number;
  weight?: number;
  weight_unit?: string;
  length?: number;
  width?: number;
  height?: number;
  contents?: string;
}

export interface PaymobOrderResponse {
  id: number;
  created_at: string;
  delivery_needed: boolean;
  merchant: {
    id: number;
    created_at: string;
    phones: string[];
    company_emails: string[];
    company_name: string;
    state: string;
    country: string;
    city: string;
    postal_code: string;
    street: string;
  };
  collector?: any;
  amount_cents: number;
  shipping_data: PaymobShippingData;
  currency: string;
  is_payment_locked: boolean;
  is_return: boolean;
  is_cancel: boolean;
  is_returned: boolean;
  is_canceled: boolean;
  merchant_order_id?: string;
  wallet_notification?: any;
  paid_amount_cents: number;
  notify_user_with_email: boolean;
  items: PaymobOrderItem[];
  order_url: string;
  commission_fees: number;
  delivery_fees_cents: number;
  delivery_vat_cents: number;
  payment_method: string;
  merchant_staff_tag?: string;
  api_source: string;
  data: any;
}

export interface PaymobPaymentKeyRequest {
  auth_token: string;
  amount_cents: number;
  expiration: number;
  order_id: number;
  billing_data: PaymobBillingData;
  currency: string;
  integration_id: number;
  lock_order_when_paid?: boolean;
}

export interface PaymobBillingData {
  apartment?: string;
  email: string;
  floor?: string;
  first_name: string;
  street?: string;
  building?: string;
  phone_number: string;
  shipping_method?: string;
  postal_code?: string;
  city: string;
  country: string;
  last_name: string;
  state?: string;
}

export interface PaymobPaymentKeyResponse {
  token: string;
}

export interface PaymobTransactionResponse {
  id: number;
  pending: boolean;
  amount_cents: number;
  success: boolean;
  is_auth: boolean;
  is_capture: boolean;
  is_standalone_payment: boolean;
  is_voided: boolean;
  is_refunded: boolean;
  is_3d_secure: boolean;
  integration_id: number;
  profile_id: number;
  has_parent_transaction: boolean;
  order: PaymobOrderResponse;
  created_at: string;
  transaction_processed_callback_at?: string;
  currency: string;
  source_data: {
    pan?: string;
    type?: string;
    tenure?: number;
    sub_type?: string;
  };
  api_source: string;
  terminal_id?: number;
  merchant_commission: number;
  installment?: number;
  discount_details: any[];
  is_void: boolean;
  is_refund: boolean;
  data: {
    gateway_integration_pk: number;
    klass: string;
    created_at: string;
    amount: number;
    currency: string;
    message?: string;
    txn_response_code?: string;
  };
  is_hidden: boolean;
  payment_key_claims: {
    user_id: number;
    amount_cents: number;
    currency: string;
    integration_id: number;
    order_id: number;
  };
  error_occured: boolean;
  is_live: boolean;
  other_endpoint_reference?: number;
  refunded_amount_cents: number;
  source_id: number;
  is_captured: boolean;
  captured_amount: number;
  merchant_staff_tag?: string;
  updated_at: string;
  is_settled: boolean;
  bill_balanced: boolean;
  is_bill: boolean;
  is_hold: boolean;
  order_info: {
    id: number;
    created_at: string;
    delivery_needed: boolean;
    merchant: any;
    collector?: any;
    amount_cents: number;
    shipping_data: PaymobShippingData;
    currency: string;
    is_payment_locked: boolean;
    merchant_order_id?: string;
    wallet_notification?: any;
    paid_amount_cents: number;
    notify_user_with_email: boolean;
    items: PaymobOrderItem[];
    order_url: string;
    commission_fees: number;
    delivery_fees_cents: number;
    delivery_vat_cents: number;
    payment_method: string;
    merchant_staff_tag?: string;
    api_source: string;
    data: any;
  };
  acq_response_code?: string;
  acq_response_message?: string;
  parent_transaction?: any;
}

class PaymobService {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly integrationId: number;
  private readonly iframeId: number;
  private readonly hmacSecret: string;
  private readonly environment: 'sandbox' | 'production';
  private authToken: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor() {
    this.environment = config.payment?.paymob?.environment || 'sandbox';
    this.apiKey = config.payment?.paymob?.apiKey || '';
    this.integrationId = config.payment?.paymob?.integrationId || 0;
    this.iframeId = config.payment?.paymob?.iframeId || 0;
    this.hmacSecret = config.payment?.paymob?.hmacSecret || '';
    
    this.baseUrl = this.environment === 'production' 
      ? 'https://accept.paymob.com/api'
      : 'https://accept.paymobsolutions.com/api';

    if (!this.apiKey || !this.integrationId) {
      logger.warn('Paymob credentials not configured');
    }

    logger.info(`Paymob service initialized in ${this.environment} mode`);
  }

  // Authenticate and get auth token
  private async authenticate(): Promise<string> {
    try {
      // Check if we have a valid token
      if (this.authToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
        return this.authToken;
      }

      const response = await axios.post(
        `${this.baseUrl}/auth/tokens`,
        {
          api_key: this.apiKey
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      const authData: PaymobAuthResponse = response.data;
      this.authToken = authData.token;
      // Tokens typically expire in 1 hour, set expiry to 50 minutes to be safe
      this.tokenExpiry = new Date(Date.now() + 50 * 60 * 1000);

      logger.info('Paymob authentication successful');
      return this.authToken;
    } catch (error) {
      logger.error('Failed to authenticate with Paymob:', error);
      throw new Error('Failed to authenticate with Paymob');
    }
  }

  // Create order
  async createOrder(params: {
    amount_cents: number;
    currency: string;
    items: PaymobOrderItem[];
    shipping_data?: PaymobShippingData;
    merchant_order_id?: string;
  }): Promise<PaymobOrderResponse> {
    try {
      const authToken = await this.authenticate();

      const orderData: PaymobOrderRequest = {
        auth_token: authToken,
        delivery_needed: false,
        amount_cents: params.amount_cents,
        currency: params.currency,
        items: params.items,
        shipping_data: params.shipping_data
      };

      const response = await axios.post(
        `${this.baseUrl}/ecommerce/orders`,
        orderData,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      logger.info(`Paymob order created: ${response.data.id}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to create Paymob order:', error);
      throw new Error('Failed to create Paymob order');
    }
  }

  // Generate payment key
  async generatePaymentKey(params: {
    amount_cents: number;
    order_id: number;
    billing_data: PaymobBillingData;
    currency: string;
    expiration?: number;
  }): Promise<string> {
    try {
      const authToken = await this.authenticate();

      const paymentKeyData: PaymobPaymentKeyRequest = {
        auth_token: authToken,
        amount_cents: params.amount_cents,
        expiration: params.expiration || 3600, // 1 hour default
        order_id: params.order_id,
        billing_data: params.billing_data,
        currency: params.currency,
        integration_id: this.integrationId,
        lock_order_when_paid: true
      };

      const response = await axios.post(
        `${this.baseUrl}/acceptance/payment_keys`,
        paymentKeyData,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      const paymentKeyResponse: PaymobPaymentKeyResponse = response.data;
      logger.info(`Paymob payment key generated for order: ${params.order_id}`);
      return paymentKeyResponse.token;
    } catch (error) {
      logger.error('Failed to generate Paymob payment key:', error);
      throw new Error('Failed to generate payment key');
    }
  }

  // Get transaction details
  async getTransaction(transactionId: number): Promise<PaymobTransactionResponse> {
    try {
      const authToken = await this.authenticate();

      const response = await axios.get(
        `${this.baseUrl}/acceptance/transactions/${transactionId}`,
        {
          params: {
            token: authToken
          },
          timeout: 30000
        }
      );

      return response.data;
    } catch (error) {
      logger.error(`Failed to get Paymob transaction ${transactionId}:`, error);
      throw new Error('Failed to get transaction');
    }
  }

  // Process refund
  async processRefund(params: {
    transaction_id: number;
    amount_cents: number;
    reason?: string;
  }): Promise<any> {
    try {
      const authToken = await this.authenticate();

      const refundData = {
        auth_token: authToken,
        transaction_id: params.transaction_id,
        amount_cents: params.amount_cents,
        reason: params.reason || 'Customer request'
      };

      const response = await axios.post(
        `${this.baseUrl}/acceptance/void_refund/refund`,
        refundData,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      logger.info(`Paymob refund processed for transaction: ${params.transaction_id}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to process Paymob refund:', error);
      throw new Error('Failed to process refund');
    }
  }

  // Verify webhook signature
  verifyWebhookSignature(payload: any, signature: string): boolean {
    try {
      // Paymob webhook verification
      const concatenatedString = [
        payload.amount_cents,
        payload.created_at,
        payload.currency,
        payload.error_occured,
        payload.has_parent_transaction,
        payload.id,
        payload.integration_id,
        payload.is_3d_secure,
        payload.is_auth,
        payload.is_capture,
        payload.is_refunded,
        payload.is_standalone_payment,
        payload.is_voided,
        payload.order.id,
        payload.owner,
        payload.pending,
        payload.source_data_pan,
        payload.source_data_sub_type,
        payload.source_data_type,
        payload.success
      ].join('');

      const expectedSignature = crypto
        .createHmac('sha512', this.hmacSecret)
        .update(concatenatedString)
        .digest('hex');

      return expectedSignature === signature;
    } catch (error) {
      logger.error('Failed to verify Paymob webhook signature:', error);
      return false;
    }
  }

  // Get iframe URL for payment
  getIframeUrl(paymentToken: string): string {
    return `${this.baseUrl.replace('/api', '')}/acceptance/iframes/${this.iframeId}?payment_token=${paymentToken}`;
  }

  // Get supported payment methods
  getSupportedPaymentMethods(): string[] {
    return [
      'CARD', // Credit/Debit Cards
      'WALLET', // Mobile Wallets
      'BANK_INSTALLMENTS', // Bank installments
      'KIOSK', // Aman/Masary kiosks
      'CASH_COLLECTION' // Cash on delivery
    ];
  }

  // Get supported currencies
  getSupportedCurrencies(): string[] {
    return ['EGP', 'USD', 'EUR']; // Egyptian Pound, US Dollar, Euro
  }

  // Get supported countries
  getSupportedCountries(): string[] {
    return ['EG', 'SA', 'AE', 'KW', 'QA', 'BH', 'OM']; // MENA region
  }

  // Calculate fees (example rates - check with Paymob for actual rates)
  calculateFees(amount: number): { percentage: number; fixedAmount: number; totalFees: number } {
    const percentage = 2.9; // 2.9% example rate
    const fixedAmount = 0; // No fixed fee example
    const totalFees = (amount * percentage) / 100 + fixedAmount;
    
    return {
      percentage,
      fixedAmount,
      totalFees
    };
  }
}

export const paymobService = new PaymobService();