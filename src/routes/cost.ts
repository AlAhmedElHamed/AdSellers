import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { rateLimit } from 'express-rate-limit';
import costController from '../controllers/costController';
import { trackUsage, requireTier, tierBasedRateLimit } from '../middleware/usageTracking';

const router = Router();

// Rate limiting for cost management endpoints
const costManagementRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many cost management requests from this IP',
  standardHeaders: true,
  legacyHeaders: false
});

// Apply authentication and rate limiting to all routes
router.use(authenticate);
router.use(costManagementRateLimit);
router.use(tierBasedRateLimit());

/**
 * @route GET /api/cost/summary
 * @desc Get user's spending summary
 * @access Private
 */
router.get('/summary', 
  trackUsage({
    service: 'cost-management',
    operation: 'get_spending_summary'
  }),
  costController.getSpendingSummary
);

/**
 * @route GET /api/cost/analytics
 * @desc Get detailed usage analytics
 * @access Private
 * @query {number} days - Number of days to analyze (default: 30)
 */
router.get('/analytics',
  trackUsage({
    service: 'cost-management',
    operation: 'get_usage_analytics'
  }),
  costController.getUsageAnalytics
);

/**
 * @route GET /api/cost/optimizations
 * @desc Get cost optimization recommendations
 * @access Private (Pro tier and above)
 */
router.get('/optimizations',
  requireTier('pro'),
  trackUsage({
    service: 'cost-management',
    operation: 'get_optimizations'
  }),
  costController.getOptimizations
);

/**
 * @route POST /api/cost/budget-limits
 * @desc Set budget limits for a service
 * @access Private (Pro tier and above)
 * @body {string} service - Service name
 * @body {number} dailyLimit - Daily spending limit
 * @body {number} monthlyLimit - Monthly spending limit
 */
router.post('/budget-limits',
  requireTier('pro'),
  trackUsage({
    service: 'cost-management',
    operation: 'set_budget_limits'
  }),
  costController.setBudgetLimits
);

/**
 * @route GET /api/cost/budget-limits
 * @desc Get current budget limits and tier information
 * @access Private
 */
router.get('/budget-limits',
  trackUsage({
    service: 'cost-management',
    operation: 'get_budget_limits'
  }),
  costController.getBudgetLimits
);

/**
 * @route GET /api/cost/alerts
 * @desc Get cost alerts
 * @access Private
 * @query {number} days - Number of days to look back (default: 7)
 */
router.get('/alerts',
  trackUsage({
    service: 'cost-management',
    operation: 'get_cost_alerts'
  }),
  costController.getCostAlerts
);

/**
 * @route GET /api/cost/comparison
 * @desc Get cost comparison across time periods
 * @access Private (Pro tier and above)
 */
router.get('/comparison',
  requireTier('pro'),
  trackUsage({
    service: 'cost-management',
    operation: 'get_cost_comparison'
  }),
  costController.getCostComparison
);

export { router as costRoutes };