import { Router } from 'express';
import { authenticate } from '../middleware/auth';

// Lazy loading function
const getStripeService = async () => {
  const { stripeService } = await import('../services/StripeService');
  return stripeService;
};

const router = Router();

// Get all subscription plans
router.get('/plans', async (req, res) => {
  try {
    const stripeService = await getStripeService();
    const plans = await stripeService.listPrices();
    res.json({ success: true, data: plans });
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Get specific subscription plan
router.get('/plans/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const stripeService = await getStripeService();
    const plan = await stripeService.getPrice(id);
    res.json({ success: true, data: plan });
  } catch (error) {
    console.error('Error fetching subscription plan:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;