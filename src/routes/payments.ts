import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { PaymentService } from '../services/PaymentService';
import { StripeService } from '../services/StripeService';
import { config } from '../config';
import Stripe from 'stripe';

const router = Router();
const paymentService = new PaymentService();
const stripeService = new StripeService();

// Payment Methods
router.get('/methods', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const paymentMethods = await paymentService.getPaymentMethods(userId);
    res.json({ success: true, data: paymentMethods });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.post('/methods', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { paymentMethodId } = req.body;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!paymentMethodId) {
      return res.status(400).json({ success: false, message: 'Payment method ID is required' });
    }

    const paymentMethod = await paymentService.attachPaymentMethod(userId, paymentMethodId);
    res.json({ success: true, data: paymentMethod });
  } catch (error) {
    console.error('Error attaching payment method:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.delete('/methods/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    await paymentService.detachPaymentMethod(userId, id);
    res.json({ success: true, message: 'Payment method removed' });
  } catch (error) {
    console.error('Error removing payment method:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Payment Processing
router.post('/process', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { amount, currency, description, paymentMethodId } = req.body;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!amount || !paymentMethodId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Amount and payment method ID are required' 
      });
    }

    const payment = await paymentService.processPayment({
      userId,
      amount,
      currency: currency || 'USD',
      description: description || 'Payment',
      paymentMethodId
    });

    res.json({ success: true, data: payment });
  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Payment History
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const payments = await paymentService.getPaymentHistory(userId);
    res.json({ success: true, data: payments });
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Subscriptions
router.get('/subscriptions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const subscriptions = await paymentService.getUserSubscriptions(userId);
    res.json({ success: true, data: subscriptions });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.post('/subscriptions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { priceId, paymentMethodId } = req.body;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!priceId) {
      return res.status(400).json({ success: false, message: 'Price ID is required' });
    }

    const subscription = await paymentService.createSubscription({
      userId,
      priceId,
      paymentMethodId
    });

    res.json({ success: true, data: subscription });
  } catch (error) {
    console.error('Error creating subscription:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.put('/subscriptions/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { priceId, cancelAtPeriodEnd } = req.body;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const subscription = await paymentService.updateSubscription(userId, id, {
      priceId,
      cancelAtPeriodEnd
    });

    res.json({ success: true, data: subscription });
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.delete('/subscriptions/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    await paymentService.cancelSubscription(userId, id);
    res.json({ success: true, message: 'Subscription cancelled' });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Stripe Webhooks
router.post('/stripe/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  
  try {
    const event = stripeService.verifyWebhook(req.body, sig);
    
    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        await paymentService.handlePaymentSuccess(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await paymentService.handlePaymentFailure(event.data.object as Stripe.PaymentIntent);
        break;
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await paymentService.handleSubscriptionChange(event.data.object as Stripe.Subscription);
        break;
      case 'invoice.payment_succeeded':
        await paymentService.handleInvoicePaymentSuccess(event.data.object as Stripe.Invoice);
        break;
      case 'invoice.payment_failed':
        await paymentService.handleInvoicePaymentFailure(event.data.object as Stripe.Invoice);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).send(`Webhook Error: ${error}`);
  }
});

export default router;
