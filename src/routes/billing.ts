import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate } from '../middleware/auth';
import { TypedRequestUser } from '../types/auth';

const router = Router();

// Get billing information for current user
router.get('/', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const userId = req.user!.id;
  
  // Mock billing data - replace with actual billing service
  const billingData = {
    currentPlan: {
      id: 'plan_basic',
      name: 'Basic Plan',
      price: 29.99,
      currency: 'USD',
      interval: 'month',
      features: [
        'Up to 5 campaigns',
        'Basic analytics',
        'Email support',
        '1 team member'
      ]
    },
    subscription: {
      id: 'sub_123456',
      status: 'active',
      currentPeriodStart: new Date('2024-01-01').toISOString(),
      currentPeriodEnd: new Date('2024-02-01').toISOString(),
      cancelAtPeriodEnd: false
    },
    usage: {
      campaigns: 3,
      campaignsLimit: 5,
      teamMembers: 1,
      teamMembersLimit: 1,
      apiCalls: 1250,
      apiCallsLimit: 10000
    },
    paymentMethod: {
      type: 'card',
      last4: '4242',
      brand: 'visa',
      expiryMonth: 12,
      expiryYear: 2025
    },
    nextBillingDate: new Date('2024-02-01').toISOString(),
    invoices: [
      {
        id: 'inv_123',
        date: new Date('2024-01-01').toISOString(),
        amount: 29.99,
        status: 'paid',
        downloadUrl: '/api/v1/billing/invoices/inv_123/download'
      }
    ]
  };

  res.status(200).json({
    success: true,
    data: billingData
  });
}));

// Get available billing plans
router.get('/plans', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  // Mock plans data - replace with actual plans from database or billing service
  const plans = [
    {
      id: 'plan_free',
      name: 'Free',
      description: 'Perfect for getting started',
      price: 0,
      currency: 'USD',
      interval: 'month',
      features: [
        'Up to 2 campaigns',
        'Basic analytics',
        'Community support',
        '1 team member'
      ],
      limits: {
        campaigns: 2,
        teamMembers: 1,
        apiCalls: 1000
      },
      popular: false
    },
    {
      id: 'plan_basic',
      name: 'Basic',
      description: 'Great for small businesses',
      price: 29.99,
      currency: 'USD',
      interval: 'month',
      features: [
        'Up to 5 campaigns',
        'Advanced analytics',
        'Email support',
        '3 team members',
        'API access'
      ],
      limits: {
        campaigns: 5,
        teamMembers: 3,
        apiCalls: 10000
      },
      popular: true
    },
    {
      id: 'plan_pro',
      name: 'Professional',
      description: 'Perfect for growing agencies',
      price: 79.99,
      currency: 'USD',
      interval: 'month',
      features: [
        'Up to 20 campaigns',
        'Advanced analytics',
        'Priority support',
        '10 team members',
        'API access',
        'Custom integrations'
      ],
      limits: {
        campaigns: 20,
        teamMembers: 10,
        apiCalls: 50000
      },
      popular: false
    },
    {
      id: 'plan_enterprise',
      name: 'Enterprise',
      description: 'For large organizations',
      price: 199.99,
      currency: 'USD',
      interval: 'month',
      features: [
        'Unlimited campaigns',
        'Advanced analytics',
        'Dedicated support',
        'Unlimited team members',
        'API access',
        'Custom integrations',
        'White-label options'
      ],
      limits: {
        campaigns: -1, // unlimited
        teamMembers: -1, // unlimited
        apiCalls: -1 // unlimited
      },
      popular: false
    }
  ];

  res.status(200).json({
    success: true,
    data: plans
  });
}));

// Update subscription/change plan
router.post('/subscription', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const { planId } = req.body;
  const userId = req.user!.id;

  // Mock subscription update - replace with actual billing service integration
  const updatedSubscription = {
    id: 'sub_123456',
    planId,
    status: 'active',
    message: 'Subscription updated successfully'
  };

  res.status(200).json({
    success: true,
    data: updatedSubscription,
    message: 'Subscription updated successfully'
  });
}));

// Cancel subscription
router.delete('/subscription', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const userId = req.user!.id;

  // Mock subscription cancellation - replace with actual billing service
  res.status(200).json({
    success: true,
    message: 'Subscription will be cancelled at the end of the current billing period'
  });
}));

// Get billing history/invoices
router.get('/invoices', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const userId = req.user!.id;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  // Mock invoices data - replace with actual billing service
  const invoices = [
    {
      id: 'inv_123',
      date: new Date('2024-01-01').toISOString(),
      amount: 29.99,
      currency: 'USD',
      status: 'paid',
      planName: 'Basic Plan',
      downloadUrl: '/api/v1/billing/invoices/inv_123/download'
    },
    {
      id: 'inv_122',
      date: new Date('2023-12-01').toISOString(),
      amount: 29.99,
      currency: 'USD',
      status: 'paid',
      planName: 'Basic Plan',
      downloadUrl: '/api/v1/billing/invoices/inv_122/download'
    }
  ];

  res.status(200).json({
    success: true,
    data: invoices,
    pagination: {
      total: invoices.length,
      page,
      limit,
      pages: Math.ceil(invoices.length / limit)
    }
  });
}));

// Download invoice
router.get('/invoices/:invoiceId/download', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const { invoiceId } = req.params;
  const userId = req.user!.id;

  // Mock invoice download - replace with actual billing service
  res.status(200).json({
    success: true,
    message: 'Invoice download would be implemented here',
    downloadUrl: `https://billing-service.com/invoices/${invoiceId}.pdf`
  });
}));

// Update payment method
router.post('/payment-method', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const { paymentMethodId } = req.body;
  const userId = req.user!.id;

  // Mock payment method update - replace with actual billing service
  res.status(200).json({
    success: true,
    message: 'Payment method updated successfully'
  });
}));

// Get billing usage/metrics
router.get('/usage', authenticate, asyncHandler(async (req: TypedRequestUser, res: Response) => {
  const userId = req.user!.id;

  // Mock usage data - replace with actual usage tracking
  const usage = {
    currentPeriod: {
      start: new Date('2024-01-01').toISOString(),
      end: new Date('2024-02-01').toISOString()
    },
    campaigns: {
      used: 3,
      limit: 5,
      percentage: 60
    },
    teamMembers: {
      used: 1,
      limit: 3,
      percentage: 33
    },
    apiCalls: {
      used: 1250,
      limit: 10000,
      percentage: 12.5
    },
    storage: {
      used: 2.5, // GB
      limit: 10, // GB
      percentage: 25
    }
  };

  res.status(200).json({
    success: true,
    data: usage
  });
}));

export { router as billingRoutes };
