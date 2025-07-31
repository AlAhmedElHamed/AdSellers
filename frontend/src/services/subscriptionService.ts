import { useApi } from '@/plugins/api'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notifications'

// Subscription Types and Interfaces
export interface SubscriptionPlan {
  id: string
  name: string
  description: string
  price: number
  currency: string
  interval: 'day' | 'week' | 'month' | 'year'
  intervalCount: number
  trialPeriodDays?: number
  setupFee?: number
  features: PlanFeature[]
  limits: PlanLimits
  metadata: Record<string, any>
  isActive: boolean
  isPopular: boolean
  category: 'starter' | 'professional' | 'enterprise' | 'custom'
  createdAt: Date
  updatedAt: Date
}

export interface PlanFeature {
  id: string
  name: string
  description: string
  included: boolean
  limit?: number
  category: string
}

export interface PlanLimits {
  users: number
  campaigns: number
  leads: number
  storage: number // in GB
  apiCalls: number
  integrations: number
  customDomains: number
  reports: number
  emailsPerMonth: number
  smsPerMonth: number
  supportLevel: 'basic' | 'priority' | 'dedicated'
}

export interface CustomerSubscription {
  id: string
  customerId: string
  planId: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  currentPeriodStart: Date
  currentPeriodEnd: Date
  trialStart?: Date
  trialEnd?: Date
  cancelAtPeriodEnd: boolean
  canceledAt?: Date
  endedAt?: Date
  defaultPaymentMethodId?: string
  discountId?: string
  taxRate?: number
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export type SubscriptionStatus = 
  | 'incomplete' | 'incomplete_expired' | 'trialing' | 'active' 
  | 'past_due' | 'canceled' | 'unpaid' | 'paused'

export interface SubscriptionUsage {
  subscriptionId: string
  planId: string
  period: string
  usage: UsageMetrics
  limits: PlanLimits
  overageCharges: OverageCharge[]
  lastUpdated: Date
}

export interface UsageMetrics {
  users: number
  campaigns: number
  leads: number
  storage: number
  apiCalls: number
  integrations: number
  customDomains: number
  reports: number
  emailsSent: number
  smsSent: number
}

export interface OverageCharge {
  metric: string
  usage: number
  limit: number
  overage: number
  rate: number
  charge: number
}

export interface BillingHistory {
  id: string
  subscriptionId: string
  type: 'subscription' | 'setup' | 'overage' | 'discount' | 'tax'
  amount: number
  currency: string
  description: string
  periodStart: Date
  periodEnd: Date
  invoiceId?: string
  paymentId?: string
  status: 'pending' | 'paid' | 'failed' | 'refunded'
  createdAt: Date
}

export interface Discount {
  id: string
  code: string
  name: string
  type: 'percentage' | 'fixed_amount'
  value: number
  currency?: string
  duration: 'once' | 'repeating' | 'forever'
  durationInMonths?: number
  maxRedemptions?: number
  redemptions: number
  validFrom: Date
  validTo?: Date
  applicablePlans: string[]
  isActive: boolean
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export interface SubscriptionInvoice {
  id: string
  subscriptionId: string
  customerId: string
  number: string
  status: InvoiceStatus
  amount: number
  currency: string
  tax: number
  discount: number
  total: number
  dueDate: Date
  paidAt?: Date
  items: InvoiceLineItem[]
  paymentMethodId?: string
  paymentAttempts: PaymentAttempt[]
  metadata: Record<string, any>
  createdAt: Date
  updatedAt: Date
}

export type InvoiceStatus = 
  | 'draft' | 'open' | 'paid' | 'uncollectible' | 'void'

export interface InvoiceLineItem {
  id: string
  type: 'subscription' | 'overage' | 'setup' | 'discount' | 'tax'
  description: string
  quantity: number
  unitAmount: number
  amount: number
  periodStart?: Date
  periodEnd?: Date
  metadata: Record<string, any>
}

export interface PaymentAttempt {
  id: string
  amount: number
  status: 'pending' | 'succeeded' | 'failed'
  paymentMethodId?: string
  failureReason?: string
  attemptedAt: Date
}

export interface SubscriptionAnalytics {
  totalSubscriptions: number
  activeSubscriptions: number
  trialSubscriptions: number
  canceledSubscriptions: number
  monthlyRecurringRevenue: number
  annualRecurringRevenue: number
  averageRevenuePerUser: number
  churnRate: number
  lifetimeValue: number
  conversionRate: number
  planDistribution: Array<{ planId: string, planName: string, count: number, revenue: number }>
  revenueGrowth: Array<{ month: string, revenue: number, subscriptions: number }>
  churnAnalysis: Array<{ month: string, churned: number, churnRate: number }>
}

export interface PlanComparison {
  plans: SubscriptionPlan[]
  features: Array<{
    category: string
    features: Array<{
      name: string
      description: string
      planValues: Record<string, boolean | number | string>
    }>
  }>
}

// Subscription Service Class
export class SubscriptionService {
  private api = useApi()
  private authStore = useAuthStore()
  private notificationStore = useNotificationStore()

  // Plan Management
  async getPlans(filters?: {
    category?: string
    isActive?: boolean
    currency?: string
  }): Promise<SubscriptionPlan[]> {
    try {
      const response = await this.api.get('/subscriptions/plans', { params: filters })
      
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

  async getPlan(id: string): Promise<SubscriptionPlan> {
    try {
      const response = await this.api.get(`/subscriptions/plans/${id}`)
      
      return {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load subscription plan',
        message: 'Unable to retrieve subscription plan details'
      })
      throw error
    }
  }

  async createPlan(plan: Omit<SubscriptionPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<SubscriptionPlan> {
    try {
      const response = await this.api.post('/subscriptions/plans', plan)
      
      const newPlan = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Plan created',
        message: `Subscription plan "${newPlan.name}" has been created successfully`
      })

      return newPlan
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create plan',
        message: 'Unable to create subscription plan'
      })
      throw error
    }
  }

  async updatePlan(id: string, updates: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> {
    try {
      const response = await this.api.put(`/subscriptions/plans/${id}`, updates)
      
      const updatedPlan = {
        ...response.data,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Plan updated',
        message: 'Subscription plan has been updated successfully'
      })

      return updatedPlan
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to update plan',
        message: 'Unable to update subscription plan'
      })
      throw error
    }
  }

  async deletePlan(id: string): Promise<void> {
    try {
      await this.api.delete(`/subscriptions/plans/${id}`)
      
      this.notificationStore.addNotification({
        type: 'success',
        title: 'Plan deleted',
        message: 'Subscription plan has been deleted successfully'
      })
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to delete plan',
        message: 'Unable to delete subscription plan'
      })
      throw error
    }
  }

  async getPlanComparison(): Promise<PlanComparison> {
    try {
      const response = await this.api.get('/subscriptions/plans/comparison')
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load plan comparison',
        message: 'Unable to retrieve plan comparison data'
      })
      throw error
    }
  }

  // Subscription Management
  async getSubscriptions(filters?: {
    customerId?: string
    status?: SubscriptionStatus
    planId?: string
    limit?: number
    offset?: number
  }): Promise<{ subscriptions: CustomerSubscription[], total: number }> {
    try {
      const response = await this.api.get('/subscriptions', { params: filters })
      
      return {
        subscriptions: response.data.subscriptions.map((sub: any) => ({
          ...sub,
          currentPeriodStart: new Date(sub.currentPeriodStart),
          currentPeriodEnd: new Date(sub.currentPeriodEnd),
          trialStart: sub.trialStart ? new Date(sub.trialStart) : undefined,
          trialEnd: sub.trialEnd ? new Date(sub.trialEnd) : undefined,
          canceledAt: sub.canceledAt ? new Date(sub.canceledAt) : undefined,
          endedAt: sub.endedAt ? new Date(sub.endedAt) : undefined,
          createdAt: new Date(sub.createdAt),
          updatedAt: new Date(sub.updatedAt)
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load subscriptions',
        message: 'Unable to retrieve subscriptions'
      })
      throw error
    }
  }

  async getSubscription(id: string): Promise<CustomerSubscription> {
    try {
      const response = await this.api.get(`/subscriptions/${id}`)
      
      return {
        ...response.data,
        currentPeriodStart: new Date(response.data.currentPeriodStart),
        currentPeriodEnd: new Date(response.data.currentPeriodEnd),
        trialStart: response.data.trialStart ? new Date(response.data.trialStart) : undefined,
        trialEnd: response.data.trialEnd ? new Date(response.data.trialEnd) : undefined,
        canceledAt: response.data.canceledAt ? new Date(response.data.canceledAt) : undefined,
        endedAt: response.data.endedAt ? new Date(response.data.endedAt) : undefined,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load subscription',
        message: 'Unable to retrieve subscription details'
      })
      throw error
    }
  }

  async createSubscription(data: {
    customerId: string
    planId: string
    paymentMethodId?: string
    trialPeriodDays?: number
    discountCode?: string
    metadata?: Record<string, any>
  }): Promise<CustomerSubscription> {
    try {
      const response = await this.api.post('/subscriptions', data)
      
      const subscription = {
        ...response.data,
        currentPeriodStart: new Date(response.data.currentPeriodStart),
        currentPeriodEnd: new Date(response.data.currentPeriodEnd),
        trialStart: response.data.trialStart ? new Date(response.data.trialStart) : undefined,
        trialEnd: response.data.trialEnd ? new Date(response.data.trialEnd) : undefined,
        canceledAt: response.data.canceledAt ? new Date(response.data.canceledAt) : undefined,
        endedAt: response.data.endedAt ? new Date(response.data.endedAt) : undefined,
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
  }): Promise<CustomerSubscription> {
    try {
      const response = await this.api.put(`/subscriptions/${id}`, updates)
      
      const subscription = {
        ...response.data,
        currentPeriodStart: new Date(response.data.currentPeriodStart),
        currentPeriodEnd: new Date(response.data.currentPeriodEnd),
        trialStart: response.data.trialStart ? new Date(response.data.trialStart) : undefined,
        trialEnd: response.data.trialEnd ? new Date(response.data.trialEnd) : undefined,
        canceledAt: response.data.canceledAt ? new Date(response.data.canceledAt) : undefined,
        endedAt: response.data.endedAt ? new Date(response.data.endedAt) : undefined,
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

  async cancelSubscription(id: string, cancelAtPeriodEnd: boolean = true, reason?: string): Promise<CustomerSubscription> {
    try {
      const response = await this.api.post(`/subscriptions/${id}/cancel`, {
        cancelAtPeriodEnd,
        reason
      })
      
      const subscription = {
        ...response.data,
        currentPeriodStart: new Date(response.data.currentPeriodStart),
        currentPeriodEnd: new Date(response.data.currentPeriodEnd),
        trialStart: response.data.trialStart ? new Date(response.data.trialStart) : undefined,
        trialEnd: response.data.trialEnd ? new Date(response.data.trialEnd) : undefined,
        canceledAt: response.data.canceledAt ? new Date(response.data.canceledAt) : undefined,
        endedAt: response.data.endedAt ? new Date(response.data.endedAt) : undefined,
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

  async reactivateSubscription(id: string): Promise<CustomerSubscription> {
    try {
      const response = await this.api.post(`/subscriptions/${id}/reactivate`)
      
      const subscription = {
        ...response.data,
        currentPeriodStart: new Date(response.data.currentPeriodStart),
        currentPeriodEnd: new Date(response.data.currentPeriodEnd),
        trialStart: response.data.trialStart ? new Date(response.data.trialStart) : undefined,
        trialEnd: response.data.trialEnd ? new Date(response.data.trialEnd) : undefined,
        canceledAt: response.data.canceledAt ? new Date(response.data.canceledAt) : undefined,
        endedAt: response.data.endedAt ? new Date(response.data.endedAt) : undefined,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Subscription reactivated',
        message: 'Subscription has been reactivated successfully'
      })

      return subscription
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to reactivate subscription',
        message: 'Unable to reactivate subscription'
      })
      throw error
    }
  }

  // Usage and Billing
  async getSubscriptionUsage(id: string, period?: string): Promise<SubscriptionUsage> {
    try {
      const response = await this.api.get(`/subscriptions/${id}/usage`, {
        params: { period }
      })

      return {
        ...response.data,
        lastUpdated: new Date(response.data.lastUpdated)
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load usage data',
        message: 'Unable to retrieve subscription usage information'
      })
      throw error
    }
  }

  async getBillingHistory(subscriptionId?: string, filters?: {
    type?: string
    status?: string
    startDate?: Date
    endDate?: Date
    limit?: number
    offset?: number
  }): Promise<{ history: BillingHistory[], total: number }> {
    try {
      const url = subscriptionId ? `/subscriptions/${subscriptionId}/billing` : '/billing/history'
      const params = {
        ...filters,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString()
      }

      const response = await this.api.get(url, { params })
      
      return {
        history: response.data.history.map((item: any) => ({
          ...item,
          periodStart: new Date(item.periodStart),
          periodEnd: new Date(item.periodEnd),
          createdAt: new Date(item.createdAt)
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load billing history',
        message: 'Unable to retrieve billing history'
      })
      throw error
    }
  }

  async getInvoices(subscriptionId?: string, filters?: {
    status?: InvoiceStatus
    startDate?: Date
    endDate?: Date
    limit?: number
    offset?: number
  }): Promise<{ invoices: SubscriptionInvoice[], total: number }> {
    try {
      const url = subscriptionId ? `/subscriptions/${subscriptionId}/invoices` : '/billing/invoices'
      const params = {
        ...filters,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString()
      }

      const response = await this.api.get(url, { params })
      
      return {
        invoices: response.data.invoices.map((invoice: any) => ({
          ...invoice,
          dueDate: new Date(invoice.dueDate),
          paidAt: invoice.paidAt ? new Date(invoice.paidAt) : undefined,
          paymentAttempts: invoice.paymentAttempts.map((attempt: any) => ({
            ...attempt,
            attemptedAt: new Date(attempt.attemptedAt)
          })),
          createdAt: new Date(invoice.createdAt),
          updatedAt: new Date(invoice.updatedAt)
        })),
        total: response.data.total
      }
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load invoices',
        message: 'Unable to retrieve invoices'
      })
      throw error
    }
  }

  async downloadInvoice(invoiceId: string): Promise<Blob> {
    try {
      const response = await this.api.get(`/billing/invoices/${invoiceId}/download`, {
        responseType: 'blob'
      })

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Invoice downloaded',
        message: 'Invoice has been downloaded successfully'
      })

      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Download failed',
        message: 'Unable to download invoice'
      })
      throw error
    }
  }

  // Discount Management
  async getDiscounts(filters?: {
    code?: string
    isActive?: boolean
    type?: string
  }): Promise<Discount[]> {
    try {
      const response = await this.api.get('/subscriptions/discounts', { params: filters })
      
      return response.data.map((discount: any) => ({
        ...discount,
        validFrom: new Date(discount.validFrom),
        validTo: discount.validTo ? new Date(discount.validTo) : undefined,
        createdAt: new Date(discount.createdAt),
        updatedAt: new Date(discount.updatedAt)
      }))
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load discounts',
        message: 'Unable to retrieve discount codes'
      })
      throw error
    }
  }

  async validateDiscountCode(code: string, planId?: string): Promise<{
    valid: boolean
    discount?: Discount
    error?: string
  }> {
    try {
      const response = await this.api.post('/subscriptions/discounts/validate', {
        code,
        planId
      })

      return {
        valid: response.data.valid,
        discount: response.data.discount ? {
          ...response.data.discount,
          validFrom: new Date(response.data.discount.validFrom),
          validTo: response.data.discount.validTo ? new Date(response.data.discount.validTo) : undefined,
          createdAt: new Date(response.data.discount.createdAt),
          updatedAt: new Date(response.data.discount.updatedAt)
        } : undefined,
        error: response.data.error
      }
    } catch (error) {
      return {
        valid: false,
        error: 'Unable to validate discount code'
      }
    }
  }

  async createDiscount(discount: Omit<Discount, 'id' | 'redemptions' | 'createdAt' | 'updatedAt'>): Promise<Discount> {
    try {
      const response = await this.api.post('/subscriptions/discounts', discount)
      
      const newDiscount = {
        ...response.data,
        validFrom: new Date(response.data.validFrom),
        validTo: response.data.validTo ? new Date(response.data.validTo) : undefined,
        createdAt: new Date(response.data.createdAt),
        updatedAt: new Date(response.data.updatedAt)
      }

      this.notificationStore.addNotification({
        type: 'success',
        title: 'Discount created',
        message: `Discount code "${newDiscount.code}" has been created successfully`
      })

      return newDiscount
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to create discount',
        message: 'Unable to create discount code'
      })
      throw error
    }
  }

  // Analytics and Reporting
  async getSubscriptionAnalytics(filters?: {
    startDate?: Date
    endDate?: Date
    planId?: string
  }): Promise<SubscriptionAnalytics> {
    try {
      const params = {
        ...filters,
        startDate: filters?.startDate?.toISOString(),
        endDate: filters?.endDate?.toISOString()
      }

      const response = await this.api.get('/subscriptions/analytics', { params })
      return response.data
    } catch (error) {
      this.notificationStore.addNotification({
        type: 'error',
        title: 'Failed to load subscription analytics',
        message: 'Unable to retrieve subscription analytics'
      })
      throw error
    }
  }

  // Utility Methods
  formatPrice(amount: number, currency: string, interval?: string, intervalCount?: number): string {
    const formattedAmount = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amount / 100)

    if (!interval) return formattedAmount

    const intervalText = intervalCount && intervalCount > 1 
      ? `${intervalCount} ${interval}s`
      : interval

    return `${formattedAmount} / ${intervalText}`
  }

  getSubscriptionStatusColor(status: SubscriptionStatus): string {
    switch (status) {
      case 'active': return 'success'
      case 'trialing': return 'info'
      case 'past_due': case 'unpaid': return 'warning'
      case 'canceled': case 'incomplete_expired': return 'danger'
      case 'paused': case 'incomplete': return 'secondary'
      default: return 'secondary'
    }
  }

  getSubscriptionStatusIcon(status: SubscriptionStatus): string {
    switch (status) {
      case 'active': return 'fas fa-check-circle'
      case 'trialing': return 'fas fa-clock'
      case 'past_due': return 'fas fa-exclamation-triangle'
      case 'canceled': return 'fas fa-times-circle'
      case 'paused': return 'fas fa-pause-circle'
      case 'unpaid': return 'fas fa-credit-card'
      case 'incomplete': return 'fas fa-hourglass-half'
      case 'incomplete_expired': return 'fas fa-times'
      default: return 'fas fa-question-circle'
    }
  }

  calculateDiscount(amount: number, discount: Discount): number {
    if (discount.type === 'percentage') {
      return Math.round(amount * (discount.value / 100))
    } else {
      return Math.min(discount.value, amount)
    }
  }

  isTrialActive(subscription: CustomerSubscription): boolean {
    if (!subscription.trialEnd) return false
    return new Date() < subscription.trialEnd
  }

  getDaysUntilRenewal(subscription: CustomerSubscription): number {
    const now = new Date()
    const renewalDate = subscription.currentPeriodEnd
    const diffTime = renewalDate.getTime() - now.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  canUpgrade(currentPlan: SubscriptionPlan, targetPlan: SubscriptionPlan): boolean {
    return targetPlan.price > currentPlan.price
  }

  canDowngrade(currentPlan: SubscriptionPlan, targetPlan: SubscriptionPlan): boolean {
    return targetPlan.price < currentPlan.price
  }
}

// Create singleton instance
export const subscriptionService = new SubscriptionService()

// Composable for Vue components
export function useSubscription() {
  return {
    subscriptionService,
    formatPrice: subscriptionService.formatPrice.bind(subscriptionService),
    getSubscriptionStatusColor: subscriptionService.getSubscriptionStatusColor.bind(subscriptionService),
    getSubscriptionStatusIcon: subscriptionService.getSubscriptionStatusIcon.bind(subscriptionService),
    calculateDiscount: subscriptionService.calculateDiscount.bind(subscriptionService),
    isTrialActive: subscriptionService.isTrialActive.bind(subscriptionService),
    getDaysUntilRenewal: subscriptionService.getDaysUntilRenewal.bind(subscriptionService)
  }
}


