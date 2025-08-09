import Stripe from 'stripe';
import { config } from '../config';
import { logger } from '../utils/logger';

export interface StripeCustomer {
  id: string;
  email: string;
  name?: string;
  metadata?: Record<string, string>;
}

export interface StripeSubscription {
  id: string;
  customerId: string;
  priceId: string;
  status: Stripe.Subscription.Status;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  trialEnd?: Date;
  metadata?: Record<string, string>;
}

export interface StripePaymentMethod {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
}

export interface CreateSubscriptionParams {
  customerId: string;
  priceId: string;
  paymentMethodId?: string;
  trialPeriodDays?: number;
  metadata?: Record<string, string>;
}

export interface CreatePaymentIntentParams {
  amount: number;
  currency: string;
  customerId?: string;
  paymentMethodId?: string;
  metadata?: Record<string, string>;
}

class StripeService {
  private stripe: Stripe;

  constructor() {
    if (!config.payment.stripe.secretKey) {
      throw new Error('Stripe secret key is required');
    }

    this.stripe = new Stripe(config.payment.stripe.secretKey, {
      apiVersion: '2023-10-16',
      typescript: true,
    });

    logger.info('Stripe service initialized');
  }

  // Customer Management
  async createCustomer(params: {
    email: string;
    name?: string;
    metadata?: Record<string, string>;
  }): Promise<StripeCustomer> {
    try {
      const customer = await this.stripe.customers.create({
        email: params.email,
        name: params.name,
        metadata: params.metadata,
      });

      logger.info(`Created Stripe customer: ${customer.id}`);
      
      return {
        id: customer.id,
        email: customer.email!,
        name: customer.name || undefined,
        metadata: customer.metadata,
      };
    } catch (error) {
      logger.error('Failed to create Stripe customer:', error);
      throw new Error('Failed to create customer');
    }
  }

  async getCustomer(customerId: string): Promise<StripeCustomer | null> {
    try {
      const customer = await this.stripe.customers.retrieve(customerId);
      
      if (customer.deleted) {
        return null;
      }

      return {
        id: customer.id,
        email: customer.email!,
        name: customer.name || undefined,
        metadata: customer.metadata,
      };
    } catch (error) {
      logger.error(`Failed to get Stripe customer ${customerId}:`, error);
      return null;
    }
  }

  async updateCustomer(customerId: string, params: {
    email?: string;
    name?: string;
    metadata?: Record<string, string>;
  }): Promise<StripeCustomer> {
    try {
      const customer = await this.stripe.customers.update(customerId, params);
      
      return {
        id: customer.id,
        email: customer.email!,
        name: customer.name || undefined,
        metadata: customer.metadata,
      };
    } catch (error) {
      logger.error(`Failed to update Stripe customer ${customerId}:`, error);
      throw new Error('Failed to update customer');
    }
  }

  // Payment Methods
  async attachPaymentMethod(paymentMethodId: string, customerId: string): Promise<void> {
    try {
      await this.stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });
      
      logger.info(`Attached payment method ${paymentMethodId} to customer ${customerId}`);
    } catch (error) {
      logger.error('Failed to attach payment method:', error);
      throw new Error('Failed to attach payment method');
    }
  }

  async detachPaymentMethod(paymentMethodId: string): Promise<void> {
    try {
      await this.stripe.paymentMethods.detach(paymentMethodId);
      logger.info(`Detached payment method ${paymentMethodId}`);
    } catch (error) {
      logger.error('Failed to detach payment method:', error);
      throw new Error('Failed to detach payment method');
    }
  }

  async getCustomerPaymentMethods(customerId: string): Promise<StripePaymentMethod[]> {
    try {
      const paymentMethods = await this.stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      return paymentMethods.data.map(pm => ({
        id: pm.id,
        type: pm.type,
        card: pm.card ? {
          brand: pm.card.brand,
          last4: pm.card.last4,
          expMonth: pm.card.exp_month,
          expYear: pm.card.exp_year,
        } : undefined,
      }));
    } catch (error) {
      logger.error(`Failed to get payment methods for customer ${customerId}:`, error);
      throw new Error('Failed to get payment methods');
    }
  }

  // Payment Intents
  async createPaymentIntent(params: CreatePaymentIntentParams): Promise<Stripe.PaymentIntent> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: params.amount,
        currency: params.currency,
        customer: params.customerId,
        payment_method: params.paymentMethodId,
        metadata: params.metadata,
        automatic_payment_methods: {
          enabled: true,
        },
      });

      logger.info(`Created payment intent: ${paymentIntent.id}`);
      return paymentIntent;
    } catch (error) {
      logger.error('Failed to create payment intent:', error);
      throw new Error('Failed to create payment intent');
    }
  }

  async confirmPaymentIntent(paymentIntentId: string, paymentMethodId?: string): Promise<Stripe.PaymentIntent> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.confirm(paymentIntentId, {
        payment_method: paymentMethodId,
      });

      logger.info(`Confirmed payment intent: ${paymentIntentId}`);
      return paymentIntent;
    } catch (error) {
      logger.error(`Failed to confirm payment intent ${paymentIntentId}:`, error);
      throw new Error('Failed to confirm payment intent');
    }
  }

  // Subscriptions
  async createSubscription(params: CreateSubscriptionParams): Promise<StripeSubscription> {
    try {
      const subscription = await this.stripe.subscriptions.create({
        customer: params.customerId,
        items: [{ price: params.priceId }],
        default_payment_method: params.paymentMethodId,
        trial_period_days: params.trialPeriodDays,
        metadata: params.metadata,
        expand: ['latest_invoice.payment_intent'],
      });

      logger.info(`Created subscription: ${subscription.id}`);
      
      return {
        id: subscription.id,
        customerId: subscription.customer as string,
        priceId: params.priceId,
        status: subscription.status,
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : undefined,
        metadata: subscription.metadata,
      };
    } catch (error) {
      logger.error('Failed to create subscription:', error);
      throw new Error('Failed to create subscription');
    }
  }

  async getSubscription(subscriptionId: string): Promise<StripeSubscription | null> {
    try {
      const subscription = await this.stripe.subscriptions.retrieve(subscriptionId);
      
      const priceId = subscription.items.data[0]?.price.id;
      if (!priceId) {
        throw new Error('Subscription has no price');
      }

      return {
        id: subscription.id,
        customerId: subscription.customer as string,
        priceId,
        status: subscription.status,
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : undefined,
        metadata: subscription.metadata,
      };
    } catch (error) {
      logger.error(`Failed to get subscription ${subscriptionId}:`, error);
      return null;
    }
  }

  async updateSubscription(subscriptionId: string, params: {
    priceId?: string;
    metadata?: Record<string, string>;
  }): Promise<StripeSubscription> {
    try {
      const updateParams: Stripe.SubscriptionUpdateParams = {
        metadata: params.metadata,
      };

      if (params.priceId) {
        const subscription = await this.stripe.subscriptions.retrieve(subscriptionId);
        updateParams.items = [{
          id: subscription.items.data[0].id,
          price: params.priceId,
        }];
      }

      const subscription = await this.stripe.subscriptions.update(subscriptionId, updateParams);
      
      const priceId = subscription.items.data[0]?.price.id || params.priceId!;

      logger.info(`Updated subscription: ${subscriptionId}`);
      
      return {
        id: subscription.id,
        customerId: subscription.customer as string,
        priceId,
        status: subscription.status,
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : undefined,
        metadata: subscription.metadata,
      };
    } catch (error) {
      logger.error(`Failed to update subscription ${subscriptionId}:`, error);
      throw new Error('Failed to update subscription');
    }
  }

  async cancelSubscription(subscriptionId: string, cancelAtPeriodEnd: boolean = true): Promise<StripeSubscription> {
    try {
      const subscription = await this.stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: cancelAtPeriodEnd,
      });
      
      const priceId = subscription.items.data[0]?.price.id!;

      logger.info(`Canceled subscription: ${subscriptionId} (at period end: ${cancelAtPeriodEnd})`);
      
      return {
        id: subscription.id,
        customerId: subscription.customer as string,
        priceId,
        status: subscription.status,
        currentPeriodStart: new Date(subscription.current_period_start * 1000),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        trialEnd: subscription.trial_end ? new Date(subscription.trial_end * 1000) : undefined,
        metadata: subscription.metadata,
      };
    } catch (error) {
      logger.error(`Failed to cancel subscription ${subscriptionId}:`, error);
      throw new Error('Failed to cancel subscription');
    }
  }

  async getCustomerSubscriptions(customerId: string): Promise<StripeSubscription[]> {
    try {
      const subscriptions = await this.stripe.subscriptions.list({
        customer: customerId,
        status: 'all',
      });

      return subscriptions.data.map(sub => {
        const priceId = sub.items.data[0]?.price.id!;
        
        return {
          id: sub.id,
          customerId: sub.customer as string,
          priceId,
          status: sub.status,
          currentPeriodStart: new Date(sub.current_period_start * 1000),
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          cancelAtPeriodEnd: sub.cancel_at_period_end,
          trialEnd: sub.trial_end ? new Date(sub.trial_end * 1000) : undefined,
          metadata: sub.metadata,
        };
      });
    } catch (error) {
      logger.error(`Failed to get subscriptions for customer ${customerId}:`, error);
      throw new Error('Failed to get customer subscriptions');
    }
  }

  // Invoices
  async getCustomerInvoices(customerId: string, limit: number = 10): Promise<Stripe.Invoice[]> {
    try {
      const invoices = await this.stripe.invoices.list({
        customer: customerId,
        limit,
      });

      return invoices.data;
    } catch (error) {
      logger.error(`Failed to get invoices for customer ${customerId}:`, error);
      throw new Error('Failed to get customer invoices');
    }
  }

  async getInvoice(invoiceId: string): Promise<Stripe.Invoice | null> {
    try {
      const invoice = await this.stripe.invoices.retrieve(invoiceId);
      return invoice;
    } catch (error) {
      logger.error(`Failed to get invoice ${invoiceId}:`, error);
      return null;
    }
  }

  // Webhook verification
  verifyWebhookSignature(payload: string, signature: string): Stripe.Event {
    try {
      if (!config.payment.stripe.webhookSecret) {
        throw new Error('Stripe webhook secret is not configured');
      }

      return this.stripe.webhooks.constructEvent(
        payload,
        signature,
        config.payment.stripe.webhookSecret
      );
    } catch (error) {
      logger.error('Failed to verify webhook signature:', error);
      throw new Error('Invalid webhook signature');
    }
  }

  // Prices
  async getPrice(priceId: string): Promise<Stripe.Price | null> {
    try {
      const price = await this.stripe.prices.retrieve(priceId);
      return price;
    } catch (error) {
      logger.error(`Failed to get price ${priceId}:`, error);
      return null;
    }
  }

  async listPrices(productId?: string): Promise<Stripe.Price[]> {
    try {
      const prices = await this.stripe.prices.list({
        product: productId,
        active: true,
      });

      return prices.data;
    } catch (error) {
      logger.error('Failed to list prices:', error);
      throw new Error('Failed to list prices');
    }
  }
}

export const stripeService = new StripeService();
export default stripeService;