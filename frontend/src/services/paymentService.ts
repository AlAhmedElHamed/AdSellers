import { useApi } from '@/plugins/api'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Payment Types and Interfaces
export interface PaymentGateway {
  id: string
  name: string
  type: 'stripe' | 'paypal' | 'fawry' | 'paymob'
  isActive: boolean
  config: PaymentGatewayConfig
  supportedCurrencies: string[]
  supportedCountries: string[]
  fees: PaymentFees
  capabilities: PaymentCapabilities
}

export interface PaymentGatewayConfig {
  publicKey?: string
  secretKey?: string
  merchantId?: string
  webhookSecret?: string
  environment: 'sandbox' | 'production'
  additionalConfig: Record<string, any>
}

export interface PaymentFees {
  percentage: number
  fixedAmount: number
  currency: string
  minimumFee?: number
  maximumFee?: number
}

export interface PaymentCapabilities {
  oneTimePayments: boolean
  subscriptions: boolean
  refunds: boolean
  partialRefunds: boolean
  webhooks: boolean
  savedCards: boolean
  applePay: boolean
  googlePay: boolean
}

export interface PaymentMethod {
  id: string
  type: 'card' | 'bank_account' | 'wallet' | 'mobile_money'
  gateway: string
  isDefault: boolean
  details: PaymentMethodDetails
  expiresAt?: Date
  createdAt: Date
}

export interface PaymentMethodDetails {
  last4?: string
  brand?: string
  expiryMonth?: number
  expiryYear?: number
  holderName?: string
  bankName?: string
  accountType?: string
  walletProvider?: string
  phoneNumber?: string
}

export interface Payment {
  id: string
  amount: number
  currency: string
  status: PaymentStatus
  gateway: string
  gatewayTransactionId: string
  paymentMethodId?: string
  description: string
  metadata: Record<string, any>
  customerId?: string
  subscriptionId?: string
  invoiceId?: string
  refundedAmount: number
  fees: number
  netAmount: number
  failureReason?: string
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
}

export type PaymentStatus = 
  | 'pending' | 'processing' | 'completed' | 'failed' 
  | 'cancelled' | 'refunded' | 'partially_refunded'

export interface PaymentIntent {
  id: string
  amount: number
  currency: string
  gateway: string
  clientSecret?: string
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'succeeded' | 'canceled'
  paymentMethodTypes: string[]
  metadata: Record<string, any>
  createdAt: Date
}

export interface Subscription {
  id: string
  customerId: string
  planId: string
  status: SubscriptionStatus
  currentPeriodStart: Date
  currentPeriodEnd: Date
  cancelAtPeriodEnd: boolean
  canceledAt?: Date
  trialStart?: Date
  trialEnd?: Date
  defaultPaymentMethodId?: string
  latestInvoiceId?: string
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export type SubscriptionStatus = 
  | 'incomplete' | 'incomplete_expired' | 'trialing' | 'active' 
  | 'past_due' | 'canceled' | 'unpaid' | 'paused'

export interface SubscriptionPlan {
  id: string
  name: string
  description: string
  amount: number
  currency: string
  interval: 'day' | 'week' | 'month' | 'year'
  intervalCount: number
  trialPeriodDays?: number
  features: string[]
  limits: Record<string, number>
  isActive: boolean
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface Invoice {
  id: string
  customerId: string
  subscriptionId?: string
  amount: number
  currency: string
  status: InvoiceStatus
  dueDate: Date
  paidAt?: Date
  items: InvoiceItem[]
  tax: number
  discount: number
  total: number
  paymentMethodId?: string
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export type InvoiceStatus = 
  | 'draft' | 'open' | 'paid' | 'uncollectible' | 'void'

export interface InvoiceItem {
  id: string
  description: string
  amount: number
  quantity: number
  unitAmount: number
  metadata: Record<string, any>
}

export interface Refund {
  id: string
  paymentId: string
  amount: number
  currency: string
  reason: 'duplicate' | 'fraudulent' | 'requested_by_customer' | 'other'
  status: 'pending' | 'succeeded' | 'failed' | 'canceled'
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface PaymentAnalytics {
  totalRevenue: number
  totalTransactions: number
  averageTransactionValue: number
  successRate: number
  refundRate: number
  chargebackRate: number
  topPaymentMethods: Array<{ method: string, count: number, amount: number }>
  revenueByGateway: Array<{ gateway: string, amount: number, percentage: number }>
  monthlyRevenue: Array<{ month: string, amount: number, transactions: number }>
  failureReasons: Array<{ reason: string, count: number }>
}

export interface WebhookEvent {
  id: string
  type: string
  gateway: string
  data: any
  processed: boolean
  processedAt?: Date
  error?: string
  retryCount: number
  createdAt: Date
}

// Payment Service Class
export class PaymentService {
  private api = useApi()
  private authStore = useAuthStore()
  private notificationStore = useNotificationStore()

  // Gateway Management
  async getGateways(): Promise<PaymentGateway[]> {
    try {
      const response = await this.api.get('/payments/gateways')
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load payment gateways',
        message: 'Unable to retrieve payment gateway list'
      })
      throw error
    }
  }

  async getAvailableGateways(): Promise<PaymentGateway[]> {
    try {
      const response = await this.api.get('/payments/gateways/available')
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load available gateways',
        message: 'Unable to retrieve available payment gateways'
      })
      throw error
    }
  }

  async getBestGateway(currency: string, country: string): Promise<PaymentGateway | null> {
    try {
      const response = await this.api.get('/payments/gateways/best', {
        params: { currency, country }
      })
      return response.data
    } catch (error) {
      console.warn('Failed to get best payment gateway:', error)
      return null
    }
  }

  async getGateway(id: string): Promise<PaymentGateway> {
    try {
      const response = await this.api.get(`/payments/gateways/${id}`)
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load payment gateway',
        message: 'Unable to retrieve payment gateway details'
      })
      throw error
    }
  }

  async updateGatewayConfig(id: string, config: Partial<PaymentGatewayConfig>): Promise<PaymentGateway> {
    try {
      const response = await this.api.put(`/payments/gateways/${id}/config`, config)
      
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Gateway updated',
        message: 'Payment gateway configuration updated successfully'
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update gateway',
        message: 'Unable to update payment gateway configuration'
      })
      throw error
    }
  }

  async toggleGateway(id: string, isActive: boolean): Promise<void> {
    try {
      await this.api.patch(`/payments/gateways/${id}`, { isActive })
      
      this.notificationStore.addNotification({
        type: 'success',
        title: `Gateway ${isActive ? 'enabled' : 'disabled'}`,
        message: `Payment gateway has been ${isActive ? 'enabled' : 'disabled'} successfully`
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to toggle gateway',
        message: 'Unable to change payment gateway status'
      })
      throw error
    }
  }

  // Payment Methods
  async getPaymentMethods(customerId?: string): Promise<PaymentMethod[]> {
    try {
      const params = customerId ? { customerId } : {}
      const response = await this.api.get('/payments/methods', { params })
      
      return response.data.map((method: any) => ({
        ...method,
        expiresAt: method.expiresAt ? new Date(method.expiresAt) : undefined,
        createdAt: new Date(method.createdAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load payment methods',
        message: 'Unable to retrieve payment methods'
      })
      throw error
    }
  }

  async addPaymentMethod(gateway: string, paymentData: any): Promise<PaymentMethod> {
    try {
      const response = await this.api.post('/payments/methods', {
        gateway,
        paymentData
      })

      const paymentMethod = {
        ...response.data,
        expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined,
        createdAt: new Date(response.data.createdAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Payment method added',
        message: 'Payment method has been added successfully'
      })

      return paymentMethod
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to add payment method',
        message: 'Unable to add payment method'
      })
      throw error
    }
  }

  async updatePaymentMethod(id: string, updates: Partial<PaymentMethod>): Promise<PaymentMethod> {
    try {
      const response = await this.api.put(`/payments/methods/${id}`, updates)
      
      const updatedMethod = {
        ...response.data,
        expiresAt: response.data.expiresAt ? new Date(response.data.expiresAt) : undefined,
        createdAt: new Date(response.data.createdAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Payment method updated',
        message: 'Payment method has been updated successfully'
      })

      return updatedMethod
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update payment method',
        message: 'Unable to update payment method'
      })
      throw error
    }
  }

  async deletePaymentMethod(id: string): Promise<void> {
    try {
      await this.api.delete(`/payments/methods/${id}`)
      
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Payment method deleted',
        message: 'Payment method has been deleted successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to delete payment method',
        message: 'Unable to delete payment method'
      })
      throw error
    }
  }

  async setDefaultPaymentMethod(id: string): Promise<void> {
    try {
      await this.api.patch(`/payments/methods/${id}/default`)
      
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Default payment method updated',
        message: 'Default payment method has been updated successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update default payment method',
        message: 'Unable to set default payment method'
      })
      throw error
    }
  }

  // Payment Processing
  async createPaymentIntent(data: {
    amount: number
    currency: string
    gateway: string
    paymentMethodTypes?: string[]
    customerId?: string
    metadata?: Record<string, any>
  }): Promise<PaymentIntent> {
    try {
      const response = await this.api.post('/payments/intents', data)
      
      return {
        ...response.data,
        createdAt: new Date(response.data.createdAt)
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create payment intent',
        message: 'Unable to create payment intent'
      })
      throw error
    }
  }

  async confirmPaymentIntent(id: string, paymentMethodId?: string): Promise<PaymentIntent> {
    try {
      const response = await this.api.post(`/payments/intents/${id}/confirm`, {
        paymentMethodId
      })

      return {
        ...response.data,
        createdAt: new Date(response.data.createdAt)
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Payment confirmation failed',
        message: 'Unable to confirm payment'
      })
      throw error
    }
  }

  async getPayments(filters?: {
    status?: PaymentStatus
    gateway?: string
    customerId?: string
    startDate?: Date
    endDate?: Date
    limit?: number
    offset?: number
  }): Promise<{ payments: Payment[], total: number }> {
    try {
      const params = {
        ...filters,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString()
      }

      const response = await this.api.get('/payments', { params })
      
      return {
        payments: response.data.payments.map((payment: any) => ({
          ...payment,
          createdAt: new Date(payment.createdAt),
          updatedAt: new Date(payment.updatedAt),
          completedAt: payment.completedAt ? new Date(payment.completedAt) : undefined
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load payments',
        message: 'Unable to retrieve payment list'
      })
      throw error
    }
  }

  async getPayment(id: string): Promise<Payment> {
    try {
      const response = await this.api.get(`/payments/${id}`)
      
      return {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt),
        completedAt: response.data.completedAt ? new Date(response.data.completedAt) : undefined
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load payment',
        message: 'Unable to retrieve payment details'
      })
      throw error
    }
  }

  // Refunds
  async createRefund(paymentId: string, data: {
    amount?: number
    reason: string
    metadata?: Record<string, any>
  }): Promise<Refund> {
    try {
      const response = await this.api.post(`/payments/${paymentId}/refunds`, data)
      
      const refund = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Refund created',
        message: 'Refund has been processed successfully'
      })

      return refund
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Refund failed',
        message: 'Unable to process refund'
      })
      throw error
    }
  }

  async getRefunds(paymentId?: string): Promise<Refund[]> {
    try {
      const url = paymentId ? `/payments/${paymentId}/refunds` : '/refunds'
      const response = await this.api.get(url)
      
      return response.data.map((refund: any) => ({
        ...refund,
        createdAt: new Date(refund.createdAt),
        updatedAt: new Date(refund.updatedAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load refunds',
        message: 'Unable to retrieve refund list'
      })
      throw error
    }
  }

  // Subscription Management
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    try {
      const response = await this.api.get('/payments/plans')
      
      return response.data.map((plan: any) => ({
        ...plan,
        createdAt: new Date(plan.createdAt),
        updatedAt: new Date(plan.updatedAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load subscription plans',
        message: 'Unable to retrieve subscription plans'
      })
      throw error
    }
  }

  async createSubscription(data: {
    customerId: string
    planId: string
    paymentMethodId?: string
    trialPeriodDays?: number
    metadata?: Record<string, any>
  }): Promise<Subscription> {
    try {
      const response = await this.api.post('/payments/subscriptions', data)
      
      const subscription = {
        ...response.data,
        currentPeriodStart: new Date(response.data.currentPeriodStart),
        currentPeriodEnd: new Date(response.data.currentPeriodEnd),
        canceledAt: response.data.canceledAt ? new Date(response.data.canceledAt) : undefined,
        trialStart: response.data.trialStart ? new Date(response.data.trialStart) : undefined,
        trialEnd: response.data.trialEnd ? new Date(response.data.trialEnd) : undefined,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Subscription created',
        message: 'Subscription has been created successfully'
      })

      return subscription
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create subscription',
        message: 'Unable to create subscription'
      })
      throw error
    }
  }

  async updateSubscription(id: string, updates: {
    planId?: string
    paymentMethodId?: string
    cancelAtPeriodEnd?: boolean
    metadata?: Record<string, any>
  }): Promise<Subscription> {
    try {
      const response = await this.api.put(`/payments/subscriptions/${id}`, updates)
      
      const subscription = {
        ...response.data,
        currentPeriodStart: new Date(response.data.currentPeriodStart),
        currentPeriodEnd: new Date(response.data.currentPeriodEnd),
        canceledAt: response.data.canceledAt ? new Date(response.data.canceledAt) : undefined,
        trialStart: response.data.trialStart ? new Date(response.data.trialStart) : undefined,
        trialEnd: response.data.trialEnd ? new Date(response.data.trialEnd) : undefined,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Subscription updated',
        message: 'Subscription has been updated successfully'
      })

      return subscription
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update subscription',
        message: 'Unable to update subscription'
      })
      throw error
    }
  }

  async cancelSubscription(id: string, cancelAtPeriodEnd: boolean = true): Promise<Subscription> {
    try {
      const response = await this.api.post(`/payments/subscriptions/${id}/cancel`, {
        cancelAtPeriodEnd
      })
      
      const subscription = {
        ...response.data,
        currentPeriodStart: new Date(response.data.currentPeriodStart),
        currentPeriodEnd: new Date(response.data.currentPeriodEnd),
        canceledAt: response.data.canceledAt ? new Date(response.data.canceledAt) : undefined,
        trialStart: response.data.trialStart ? new Date(response.data.trialStart) : undefined,
        trialEnd: response.data.trialEnd ? new Date(response.data.trialEnd) : undefined,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Subscription canceled',
        message: cancelAtPeriodEnd 
          ? 'Subscription will be canceled at the end of the current period'
          : 'Subscription has been canceled immediately'
      })

      return subscription
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to cancel subscription',
        message: 'Unable to cancel subscription'
      })
      throw error
    }
  }

  // Analytics and Reporting
  async getPaymentAnalytics(filters?: {
    startDate?: Date
    endDate?: Date
    gateway?: string
  }): Promise<PaymentAnalytics> {
    try {
      const params = {
        ...filters,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString()
      }

      const response = await this.api.get('/payments/analytics', { params })
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load payment analytics',
        message: 'Unable to retrieve payment analytics'
      })
      throw error
    }
  }

  // Webhook Management
  async getWebhookEvents(filters?: {
    gateway?: string
    type?: string
    processed?: boolean
    limit?: number
    offset?: number
  }): Promise<{ events: WebhookEvent[], total: number }> {
    try {
      const response = await this.api.get('/payments/webhooks', { params: filters })
      
      return {
        events: response.data.events.map((event: any) => ({
          ...event,
          processedAt: event.processedAt ? new Date(event.processedAt) : undefined,
          createdAt: new Date(event.createdAt)
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load webhook events',
        message: 'Unable to retrieve webhook events'
      })
      throw error
    }
  }

  async retryWebhookEvent(id: string): Promise<void> {
    try {
      await this.api.post(`/payments/webhooks/${id}/retry`)
      
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Webhook event retried',
        message: 'Webhook event has been queued for retry'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to retry webhook event',
        message: 'Unable to retry webhook event'
      })
      throw error
    }
  }

  // Utility Methods
  formatAmount(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount / 100) // Assuming amounts are in cents
  }

  getPaymentStatusColor(status: PaymentStatus): string {
    switch (status) {
      case 'completed': return 'success'
      case 'pending': case 'processing': return 'warning'
      case 'failed': case 'cancelled': return 'danger'
      case 'refunded': case 'partially_refunded': return 'info'
      default: return 'secondary'
    }
  }

  getPaymentStatusIcon(status: PaymentStatus): string {
    switch (status) {
      case 'completed': return 'fas fa-check-circle'
      case 'pending': return 'fas fa-clock'
      case 'processing': return 'fas fa-spinner'
      case 'failed': return 'fas fa-times-circle'
      case 'cancelled': return 'fas fa-ban'
      case 'refunded': return 'fas fa-undo'
      case 'partially_refunded': return 'fas fa-undo-alt'
      default: return 'fas fa-question-circle'
    }
  }

  getGatewayLogo(gateway: string): string {
    switch (gateway.toLowerCase()) {
      case 'stripe': return '/images/gateways/stripe.png'
      case 'paypal': return '/images/gateways/paypal.png'
      case 'fawry': return '/images/gateways/fawry.png'
      case 'paymob': return '/images/gateways/paymob.png'
      default: return '/images/gateways/default.png'
    }
  }
}

// Create singleton instance
export const paymentService = new PaymentService()

// Composable for Vue components
export function usePayment() {
  return {
    paymentService,
    formatAmount: paymentService.formatAmount.bind(paymentService),
    getPaymentStatusColor: paymentService.getPaymentStatusColor.bind(paymentService),
    getPaymentStatusIcon: paymentService.getPaymentStatusIcon.bind(paymentService),
    getGatewayLogo: paymentService.getGatewayLogo.bind(paymentService)
  }
}


