import { PrismaClient } from '@prisma/client';
import { stripeService, StripeSubscription, CreateSubscriptionParams } from './StripeService';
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
  stripePaymentIntentId: string;
  description: string;
  createdAt: Date;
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
  paymentMethodId?: string;
  description: string;
  metadata?: Record<string, string>;
}

class PaymentService {
  // Plan configuration
  private readonly PLAN_CONFIGS = {
    [config.stripe.prices.starter]: {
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
    [config.stripe.prices.professional]: {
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
    [config.stripe.prices.enterprise]: {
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

  // Payments
  async processPayment(data: ProcessPaymentData): Promise<PaymentData> {
    try {
      const stripeCustomerId = await this.ensureStripeCustomer(data.userId);
      
      // Create payment intent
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

      // Save payment to database
      const payment = await prisma.payment.create({
        data: {
          userId: data.userId,
          amount: data.amount,
          currency: data.currency,
          status: paymentIntent.status,
          stripePaymentIntentId: paymentIntent.id,
          description: data.description,
        }
      });

      logger.info(`Created payment ${payment.id} for user ${data.userId}`);

      return {
        id: payment.id,
        userId: payment.userId,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        stripePaymentIntentId: payment.stripePaymentIntentId,
        description: payment.description,
        createdAt: payment.createdAt
      };
    } catch (error) {
      logger.error(`Failed to process payment for user ${data.userId}:`, error);
      throw new Error('Failed to process payment');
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