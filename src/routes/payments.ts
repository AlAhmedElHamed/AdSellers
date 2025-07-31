import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { config } from '../config';
import Stripe from 'stripe';

// Lazy loading functions
const getPaymentService = async () => {
  const { paymentService } = await import('../services/PaymentService');
  return paymentService;
};

const getStripeService = async () => {
  const { stripeService } = await import('../services/StripeService');
  return stripeService;
};

const router = Router();

// Payment Gateways
router.get('/gateways', authenticate, async (req, res) => {
  try {
    const paymentService = await getPaymentService();
    const gateways = paymentService.getAvailablePaymentGateways();
    res.json({ success: true, data: gateways });
  } catch (error) {
    console.error('Error fetching payment gateways:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.get('/gateways/available', authenticate, async (req, res) => {
  try {
    const paymentService = await getPaymentService();
    const gateways = paymentService.getAvailablePaymentGateways();
    res.json({ success: true, data: gateways });
  } catch (error) {
    console.error('Error fetching available gateways:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.get('/gateways/best', authenticate, async (req, res) => {
  try {
    const { currency, country } = req.query;
    
    if (!currency || !country) {
      return res.status(400).json({ 
        success: false, 
        message: 'Currency and country are required' 
      });
    }

    const paymentService = await getPaymentService();
    const gateway = paymentService.getBestPaymentGateway(currency as string, country as string);
    res.json({ success: true, data: gateway });
  } catch (error) {
    console.error('Error finding best gateway:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.get('/gateways/:type', authenticate, async (req, res) => {
  try {
    const { type } = req.params;
    
    if (!['stripe', 'fawry', 'paymob'].includes(type)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid gateway type' 
      });
    }

    const paymentService = await getPaymentService();
    const gateway = paymentService.getPaymentGateway(type as 'stripe' | 'fawry' | 'paymob');
    res.json({ success: true, data: gateway });
  } catch (error) {
    console.error('Error fetching gateway:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Payment Methods
router.get('/methods', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const paymentService = await getPaymentService();
    const paymentMethods = await paymentService.getPaymentMethods(userId);
    res.json({ success: true, data: paymentMethods });
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.post('/methods', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { paymentMethodId } = req.body;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!paymentMethodId) {
      return res.status(400).json({ success: false, message: 'Payment method ID is required' });
    }

    const paymentService = await getPaymentService();
    const paymentMethod = await paymentService.attachPaymentMethod(userId, paymentMethodId);
    res.json({ success: true, data: paymentMethod });
  } catch (error) {
    console.error('Error attaching payment method:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.delete('/methods/:id', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const paymentService = await getPaymentService();
    await paymentService.detachPaymentMethod(userId, id);
    res.json({ success: true, message: 'Payment method removed' });
  } catch (error) {
    console.error('Error removing payment method:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Payment Processing
router.post('/process', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { 
      amount, 
      currency, 
      description, 
      paymentMethodId, 
      gateway,
      customerData 
    } = req.body;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!amount || !gateway) {
      return res.status(400).json({ 
        success: false, 
        message: 'Amount and gateway are required' 
      });
    }

    // Validate gateway type
    if (!['stripe', 'fawry', 'paymob'].includes(gateway)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid payment gateway' 
      });
    }

    // For Fawry and Paymob, customer data is required
    if (['fawry', 'paymob'].includes(gateway) && !customerData) {
      return res.status(400).json({ 
        success: false, 
        message: 'Customer data is required for this payment gateway' 
      });
    }

    const paymentService = await getPaymentService();
    const payment = await paymentService.processPayment({
      userId,
      amount,
      currency: currency || 'USD',
      gateway,
      description: description || 'Payment',
      paymentMethodId,
      customerData
    });

    res.json({ success: true, data: payment });
  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Payment History
router.get('/history', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const paymentService = await getPaymentService();
    const payments = await paymentService.getPaymentHistory(userId);
    res.json({ success: true, data: payments });
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Subscriptions
router.get('/subscriptions', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const paymentService = await getPaymentService();
    const subscriptions = await paymentService.getUserSubscriptions(userId);
    res.json({ success: true, data: subscriptions });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.post('/subscriptions', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { priceId, paymentMethodId } = req.body;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!priceId) {
      return res.status(400).json({ success: false, message: 'Price ID is required' });
    }

    const paymentService = await getPaymentService();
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

router.put('/subscriptions/:id', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const { priceId, cancelAtPeriodEnd } = req.body;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const paymentService = await getPaymentService();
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

router.delete('/subscriptions/:id', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const paymentService = await getPaymentService();
    await paymentService.cancelSubscription(userId, id);
    res.json({ success: true, message: 'Subscription cancelled' });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Payment Analytics
router.get('/analytics', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { startDate, endDate } = req.query;
    
    // Mock analytics data for now - replace with actual implementation
    const analytics = {
      totalRevenue: 15420.50,
      totalTransactions: 127,
      successRate: 94.5,
      averageTransactionValue: 121.42,
      topGateways: [
        { name: 'Stripe', percentage: 65, revenue: 10023.33 },
        { name: 'Fawry', percentage: 25, revenue: 3855.13 },
        { name: 'Paymob', percentage: 10, revenue: 1542.05 }
      ],
      monthlyTrend: [
        { month: 'Jan', revenue: 12500, transactions: 98 },
        { month: 'Feb', revenue: 14200, transactions: 112 },
        { month: 'Mar', revenue: 15420, transactions: 127 }
      ]
    };

    res.json({ success: true, data: analytics });
  } catch (error) {
    console.error('Error fetching payment analytics:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Stripe Webhooks
router.post('/stripe/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  
  try {
    const stripeService = await getStripeService();
    const event = stripeService.verifyWebhook(req.body, sig);
    
    // Handle the event
    const paymentService = await getPaymentService();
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
