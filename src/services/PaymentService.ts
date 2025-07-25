import { PrismaClient } from '@prisma/client';
import { stripeService, StripeSubscription, CreateSubscriptionParams } from './StripeService';
import { fawryService } from './FawryService';
import { paymobService } from './PaymobService';
import { logger } from '../utils/logger';
import { config } from '../config';

const prisma = new PrismaClient();

export interface PaymentMethodData {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

export interface SubscriptionData {
  id: string;
  userId: string;
  stripeSubscriptionId: string;
  stripePriceId: string;
  status: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  trialEnd?: Date;
  plan: {
    name: string;
    price: number;
    interval: string;
  };
}

export interface PaymentData {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  status: string;
  stripePaymentIntentId: string | null;
  description: string;
  createdAt: Date;
  gatewayData?: any;
}

export interface CreateSubscriptionData {
  userId: string;
  priceId: string;
  paymentMethodId?: string;
  trialPeriodDays?: number;
}

export interface ProcessPaymentData {
  userId: string;
  amount: number;
  currency: string;
  gateway: 'stripe' | 'fawry' | 'paymob';
  paymentMethodId?: string;
  description: string;
  metadata?: Record<string, string>;
  customerData?: {
    email: string;
    name?: string;
    phone?: string;
    address?: {
      street?: string;
      city: string;
      country: string;
      postalCode?: string;
    };
  };
}

export interface PaymentGatewayInfo {
  id: string;
  name: string;
  type: 'stripe' | 'fawry' | 'paymob';
  isActive: boolean;
  supportedCurrencies: string[];
  supportedCountries: string[];
  supportedPaymentMethods: string[];
  fees: {
    percentage: number;
    fixedAmount: number;
  };
}

class PaymentService {
  // Available payment gateways
  private readonly PAYMENT_GATEWAYS: PaymentGatewayInfo[] = [
    {
      id: 'stripe',
      name: 'Stripe',
      type: 'stripe',
      isActive: !!config.payment?.stripe?.secretKey,
      supportedCurrencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD'],
      supportedCountries: ['US', 'CA', 'GB', 'AU', 'DE', 'FR', 'IT', 'ES', 'NL', 'BE'],
      supportedPaymentMethods: ['card', 'apple_pay', 'google_pay', 'bank_transfer'],
      fees: { percentage: 2.9, fixedAmount: 0.30 }
    },
    {
      id: 'fawry',
      name: 'Fawry',
      type: 'fawry',
      isActive: !!config.payment?.fawry?.merchantCode,
      supportedCurrencies: fawryService.getSupportedCurrencies(),
      supportedCountries: fawryService.getSupportedCountries(),
      supportedPaymentMethods: fawryService.getSupportedPaymentMethods(),
      fees: fawryService.calculateFees(100) // Get fees for 100 units as example
    },
    {
      id: 'paymob',
      name: 'Paymob',
      type: 'paymob',
      isActive: !!config.payment?.paymob?.apiKey,
      supportedCurrencies: paymobService.getSupportedCurrencies(),
      supportedCountries: paymobService.getSupportedCountries(),
      supportedPaymentMethods: paymobService.getSupportedPaymentMethods(),
      fees: paymobService.calculateFees(100) // Get fees for 100 units as example
    }
  ];

  // Plan configuration
  private readonly PLAN_CONFIGS = {
    [config.payment.stripe.prices.starter]: {
      name: 'Starter',
      price: 29,
      interval: 'month',
      features: ['Basic Analytics', 'Up to 5 Campaigns', 'Email Support'],
      limits: {
        campaigns: 5,
        leads: 1000,
        users: 1,
        storage: 1, // GB
        apiCalls: 10000,
      }
    },
    [config.payment.stripe.prices.professional]: {
      name: 'Professional',
      price: 99,
      interval: 'month',
      features: ['Advanced Analytics', 'Unlimited Campaigns', 'Priority Support', 'A/B Testing'],
      limits: {
        campaigns: -1, // unlimited
        leads: 10000,
        users: 5,
        storage: 10, // GB
        apiCalls: 100000,
      }
    },
    [config.payment.stripe.prices.enterprise]: {
      name: 'Enterprise',
      price: 299,
      interval: 'month',
      features: ['Enterprise Analytics', 'Unlimited Everything', 'Dedicated Support', 'Custom Integrations'],
      limits: {
        campaigns: -1, // unlimited
        leads: -1, // unlimited
        users: -1, // unlimited
        storage: 100, // GB
        apiCalls: -1, // unlimited
      }
    }
  };

  // Customer Management
  async ensureStripeCustomer(userId: string): Promise<string> {
    try {
      // Check if user already has a Stripe customer ID
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { stripeCustomerId: true, email: true, name: true }
      });

      if (!user) {
        throw new Error('User not found');
      }

      if (user.stripeCustomerId) {
        // Verify the customer exists in Stripe
        const customer = await stripeService.getCustomer(user.stripeCustomerId);
        if (customer) {
          return user.stripeCustomerId;
        }
      }

      // Create new Stripe customer
      const stripeCustomer = await stripeService.createCustomer({
        email: user.email,
        name: user.name || undefined,
        metadata: { userId }
      });

      // Update user with Stripe customer ID
      await prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: stripeCustomer.id }
      });

      logger.info(`Created Stripe customer for user ${userId}: ${stripeCustomer.id}`);
      return stripeCustomer.id;
    } catch (error) {
      logger.error(`Failed to ensure Stripe customer for user ${userId}:`, error);
      throw new Error('Failed to create customer');
    }
  }

  // Payment Methods
  async getPaymentMethods(userId: string): Promise<PaymentMethodData[]> {
    try {
      const stripeCustomerId = await this.ensureStripeCustomer(userId);
      const paymentMethods = await stripeService.getCustomerPaymentMethods(stripeCustomerId);

      // Get default payment method from database
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { defaultPaymentMethodId: true }
      });

      return paymentMethods.map(pm => ({
        ...pm,
        isDefault: pm.id === user?.defaultPaymentMethodId
      }));
    } catch (error) {
      logger.error(`Failed to get payment methods for user ${userId}:`, error);
      throw new Error('Failed to get payment methods');
    }
  }

  async addPaymentMethod(userId: string, paymentMethodId: string, setAsDefault: boolean = false): Promise<void> {
    try {
      const stripeCustomerId = await this.ensureStripeCustomer(userId);
      
      // Attach payment method to customer
      await stripeService.attachPaymentMethod(paymentMethodId, stripeCustomerId);

      // Set as default if requested or if it's the first payment method
      if (setAsDefault) {
        await this.setDefaultPaymentMethod(userId, paymentMethodId);
      } else {
        // Check if user has any payment methods, if not, set this as default
        const existingMethods = await stripeService.getCustomerPaymentMethods(stripeCustomerId);
        if (existingMethods.length === 1) {
          await this.setDefaultPaymentMethod(userId, paymentMethodId);
        }
      }

      logger.info(`Added payment method ${paymentMethodId} for user ${userId}`);
    } catch (error) {
      logger.error(`Failed to add payment method for user ${userId}:`, error);
      throw new Error('Failed to add payment method');
    }
  }

  async removePaymentMethod(userId: string, paymentMethodId: string): Promise<void> {
    try {
      await stripeService.detachPaymentMethod(paymentMethodId);

      // If this was the default payment method, clear it
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { defaultPaymentMethodId: true }
      });

      if (user?.defaultPaymentMethodId === paymentMethodId) {
        await prisma.user.update({
          where: { id: userId },
          data: { defaultPaymentMethodId: null }
        });
      }

      logger.info(`Removed payment method ${paymentMethodId} for user ${userId}`);
    } catch (error) {
      logger.error(`Failed to remove payment method for user ${userId}:`, error);
      throw new Error('Failed to remove payment method');
    }
  }

  async setDefaultPaymentMethod(userId: string, paymentMethodId: string): Promise<void> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { defaultPaymentMethodId: paymentMethodId }
      });

      logger.info(`Set default payment method ${paymentMethodId} for user ${userId}`);
    } catch (error) {
      logger.error(`Failed to set default payment method for user ${userId}:`, error);
      throw new Error('Failed to set default payment method');
    }
  }

  // Subscriptions
  async createSubscription(data: CreateSubscriptionData): Promise<SubscriptionData> {
    try {
      const stripeCustomerId = await this.ensureStripeCustomer(data.userId);
      
      // Get plan configuration
      const planConfig = this.PLAN_CONFIGS[data.priceId];
      if (!planConfig) {
        throw new Error('Invalid price ID');
      }

      // Create subscription in Stripe
      const stripeSubscription = await stripeService.createSubscription({
        customerId: stripeCustomerId,
        priceId: data.priceId,
        paymentMethodId: data.paymentMethodId,
        trialPeriodDays: data.trialPeriodDays,
        metadata: { userId: data.userId }
      });

      // Save subscription to database
      const subscription = await prisma.subscription.create({
        data: {
          userId: data.userId,
          stripeSubscriptionId: stripeSubscription.id,
          stripePriceId: data.priceId,
          status: stripeSubscription.status,
          currentPeriodStart: stripeSubscription.currentPeriodStart,
          currentPeriodEnd: stripeSubscription.currentPeriodEnd,
          cancelAtPeriodEnd: stripeSubscription.cancelAtPeriodEnd,
          trialEnd: stripeSubscription.trialEnd,
        }
      });

      // Update user's current plan
      await prisma.user.update({
        where: { id: data.userId },
        data: { 
          currentPlan: planConfig.name.toLowerCase(),
          subscriptionId: subscription.id
        }
      });

      logger.info(`Created subscription ${subscription.id} for user ${data.userId}`);

      return {
        id: subscription.id,
        userId: subscription.userId,
        stripeSubscriptionId: subscription.stripeSubscriptionId,
        stripePriceId: subscription.stripePriceId,
        status: subscription.status,
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        trialEnd: subscription.trialEnd,
        plan: planConfig
      };
    } catch (error) {
      logger.error(`Failed to create subscription for user ${data.userId}:`, error);
      throw new Error('Failed to create subscription');
    }
  }

  async getSubscriptions(userId: string): Promise<SubscriptionData[]> {
    try {
      const subscriptions = await prisma.subscription.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });

      return subscriptions.map(sub => {
        const planConfig = this.PLAN_CONFIGS[sub.stripePriceId] || {
          name: 'Unknown',
          price: 0,
          interval: 'month'
        };

        return {
          id: sub.id,
          userId: sub.userId,
          stripeSubscriptionId: sub.stripeSubscriptionId,
          stripePriceId: sub.stripePriceId,
          status: sub.status,
          currentPeriodStart: sub.currentPeriodStart,
          currentPeriodEnd: sub.currentPeriodEnd,
          cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
          trialEnd: sub.trialEnd,
          plan: planConfig
        };
      });
    } catch (error) {
      logger.error(`Failed to get subscriptions for user ${userId}:`, error);
      throw new Error('Failed to get subscriptions');
    }
  }

  async cancelSubscription(userId: string, subscriptionId: string, cancelAtPeriodEnd: boolean = true): Promise<SubscriptionData> {
    try {
      // Get subscription from database
      const subscription = await prisma.subscription.findFirst({
        where: { id: subscriptionId, userId }
      });

      if (!subscription) {
        throw new Error('Subscription not found');
      }

      // Cancel in Stripe
      const stripeSubscription = await stripeService.cancelSubscription(
        subscription.stripeSubscriptionId,
        cancelAtPeriodEnd
      );

      // Update database
      const updatedSubscription = await prisma.subscription.update({
        where: { id: subscriptionId },
        data: {
          status: stripeSubscription.status,
          cancelAtPeriodEnd: stripeSubscription.cancelAtPeriodEnd,
          canceledAt: cancelAtPeriodEnd ? null : new Date()
        }
      });

      // If immediate cancellation, update user's plan
      if (!cancelAtPeriodEnd) {
        await prisma.user.update({
          where: { id: userId },
          data: { 
            currentPlan: 'free',
            subscriptionId: null
          }
        });
      }

      const planConfig = this.PLAN_CONFIGS[subscription.stripePriceId] || {
        name: 'Unknown',
        price: 0,
        interval: 'month'
      };

      logger.info(`Canceled subscription ${subscriptionId} for user ${userId}`);

      return {
        id: updatedSubscription.id,
        userId: updatedSubscription.userId,
        stripeSubscriptionId: updatedSubscription.stripeSubscriptionId,
        stripePriceId: updatedSubscription.stripePriceId,
        status: updatedSubscription.status,
        currentPeriodStart: updatedSubscription.currentPeriodStart,
        currentPeriodEnd: updatedSubscription.currentPeriodEnd,
        cancelAtPeriodEnd: updatedSubscription.cancelAtPeriodEnd,
        trialEnd: updatedSubscription.trialEnd,
        plan: planConfig
      };
    } catch (error) {
      logger.error(`Failed to cancel subscription ${subscriptionId} for user ${userId}:`, error);
      throw new Error('Failed to cancel subscription');
    }
  }

  // Payment Gateway Management
  getAvailablePaymentGateways(): PaymentGatewayInfo[] {
    return this.PAYMENT_GATEWAYS.filter(gateway => gateway.isActive);
  }

  getPaymentGateway(type: 'stripe' | 'fawry' | 'paymob'): PaymentGatewayInfo | null {
    return this.PAYMENT_GATEWAYS.find(gateway => gateway.type === type && gateway.isActive) || null;
  }

  getBestPaymentGateway(currency: string, country: string): PaymentGatewayInfo | null {
    const availableGateways = this.getAvailablePaymentGateways();
    
    // Find gateways that support the currency and country
    const compatibleGateways = availableGateways.filter(gateway => 
      gateway.supportedCurrencies.includes(currency) && 
      gateway.supportedCountries.includes(country)
    );

    if (compatibleGateways.length === 0) {
      return availableGateways[0] || null; // Fallback to first available
    }

    // Return the one with lowest fees
    return compatibleGateways.reduce((best, current) => {
      const bestTotal = best.fees.percentage + best.fees.fixedAmount;
      const currentTotal = current.fees.percentage + current.fees.fixedAmount;
      return currentTotal < bestTotal ? current : best;
    });
  }

  // Payments
  async processPayment(data: ProcessPaymentData): Promise<PaymentData> {
    try {
      let paymentResult: any;
      let gatewayPaymentId: string;

      switch (data.gateway) {
        case 'stripe':
          const stripeCustomerId = await this.ensureStripeCustomer(data.userId);
          const paymentIntent = await stripeService.createPaymentIntent({
            amount: data.amount,
            currency: data.currency,
            customerId: stripeCustomerId,
            paymentMethodId: data.paymentMethodId,
            metadata: {
              userId: data.userId,
              description: data.description,
              ...data.metadata
            }
          });
          paymentResult = paymentIntent;
          gatewayPaymentId = paymentIntent.id;
          break;

        case 'fawry':
          if (!data.customerData) {
            throw new Error('Customer data is required for Fawry payments');
          }
          const fawryPayment = await fawryService.createPayment({
            merchantRefNum: `${data.userId}-${Date.now()}`,
            customerMobile: data.customerData.phone || '',
            customerEmail: data.customerData.email,
            customerName: data.customerData.name || '',
            amount: data.amount,
            currencyCode: data.currency,
            description: data.description,
            chargeItems: [{
              itemId: 'service',
              description: data.description,
              price: data.amount,
              quantity: 1
            }]
          });
          paymentResult = fawryPayment;
          gatewayPaymentId = fawryPayment.referenceNumber;
          break;

        case 'paymob':
          if (!data.customerData) {
            throw new Error('Customer data is required for Paymob payments');
          }
          const paymobOrder = await paymobService.createOrder({
            amount_cents: data.amount * 100, // Convert to cents
            currency: data.currency,
            merchant_order_id: `${data.userId}-${Date.now()}`,
            items: [{
              name: data.description,
              amount_cents: data.amount * 100,
              description: data.description,
              quantity: 1
            }]
          });
          
          const paymentKey = await paymobService.generatePaymentKey({
            order_id: paymobOrder.id,
            amount_cents: data.amount * 100,
            currency: data.currency,
            billing_data: {
              email: data.customerData.email,
              first_name: data.customerData.name?.split(' ')[0] || '',
              last_name: data.customerData.name?.split(' ').slice(1).join(' ') || '',
              phone_number: data.customerData.phone || '',
              city: data.customerData.address?.city || '',
              country: data.customerData.address?.country || '',
              street: data.customerData.address?.street || '',
              postal_code: data.customerData.address?.postalCode || ''
            }
          });
          
          paymentResult = { order: paymobOrder, paymentKey };
          gatewayPaymentId = paymobOrder.id.toString();
          break;

        default:
          throw new Error(`Unsupported payment gateway: ${data.gateway}`);
      }

      // Save payment to database
      const payment = await prisma.payment.create({
        data: {
          userId: data.userId,
          amount: data.amount,
          currency: data.currency,
          status: paymentResult.status || 'pending',
          stripePaymentIntentId: data.gateway === 'stripe' ? gatewayPaymentId : null,
          description: data.description,
        }
      });

      logger.info(`Created ${data.gateway} payment ${payment.id} for user ${data.userId}`);

      return {
        id: payment.id,
        userId: payment.userId,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        stripePaymentIntentId: payment.stripePaymentIntentId,
        description: payment.description,
        createdAt: payment.createdAt,
        gatewayData: paymentResult
      };
    } catch (error) {
      logger.error(`Failed to process ${data.gateway} payment for user ${data.userId}:`, error);
      throw new Error(`Failed to process ${data.gateway} payment`);
    }
  }

  async getPaymentHistory(userId: string, limit: number = 10, offset: number = 0): Promise<{ payments: PaymentData[], total: number }> {
    try {
      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset
        }),
        prisma.payment.count({ where: { userId } })
      ]);

      return {
        payments: payments.map(payment => ({
          id: payment.id,
          userId: payment.userId,
          amount: payment.amount,
          currency: payment.currency,
          status: payment.status,
          stripePaymentIntentId: payment.stripePaymentIntentId,
          description: payment.description,
          createdAt: payment.createdAt
        })),
        total
      };
    } catch (error) {
      logger.error(`Failed to get payment history for user ${userId}:`, error);
      throw new Error('Failed to get payment history');
    }
  }

  // Utility methods
  getPlanConfig(priceId: string) {
    return this.PLAN_CONFIGS[priceId] || null;
  }

  getAllPlans() {
    return Object.entries(this.PLAN_CONFIGS).map(([priceId, config]) => ({
      priceId,
      ...config
    }));
  }

  async updatePaymentStatus(paymentIntentId: string, status: string): Promise<void> {
    try {
      await prisma.payment.updateMany({
        where: { stripePaymentIntentId: paymentIntentId },
        data: { status }
      });

      logger.info(`Updated payment status for ${paymentIntentId}: ${status}`);
    } catch (error) {
      logger.error(`Failed to update payment status for ${paymentIntentId}:`, error);
    }
  }

  async updateSubscriptionStatus(stripeSubscriptionId: string, status: string, data?: any): Promise<void> {
    try {
      const updateData: any = { status };
      
      if (data?.current_period_start) {
        updateData.currentPeriodStart = new Date(data.current_period_start * 1000);
      }
      if (data?.current_period_end) {
        updateData.currentPeriodEnd = new Date(data.current_period_end * 1000);
      }
      if (data?.cancel_at_period_end !== undefined) {
        updateData.cancelAtPeriodEnd = data.cancel_at_period_end;
      }
      if (data?.trial_end) {
        updateData.trialEnd = new Date(data.trial_end * 1000);
      }

      await prisma.subscription.updateMany({
        where: { stripeSubscriptionId },
        data: updateData
      });

      logger.info(`Updated subscription status for ${stripeSubscriptionId}: ${status}`);
    } catch (error) {
      logger.error(`Failed to update subscription status for ${stripeSubscriptionId}:`, error);
    }
  }
}

export const paymentService = new PaymentService();
export default paymentService;