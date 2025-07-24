import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { StripeService } from '../services/StripeService';

const router = Router();
const stripeService = new StripeService();

// Get all subscription plans
router.get('/plans', async (req, res) => {
  try {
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
    const plan = await stripeService.getPrice(id);
    res.json({ success: true, data: plan });
  } catch (error) {
    console.error('Error fetching subscription plan:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

export default router;