import { Router } from 'express';
import recommendationsRouter from './ai/recommendations';
import creativeRouter from './ai/creative';
import decisionsRouter from './ai/decisions';
import projectsRouter from './projects';
import { logger } from '../../../utils/logger';

const router = Router();

// Middleware to log API requests
router.use((req, res, next) => {
  logger.info('API v1 request', {
    method: req.method,
    path: req.path,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    userId: req.user?.id
  });
  next();
});

// Projects Routes
router.use('/projects', projectsRouter);

// AI Routes
router.use('/ai/recommendations', recommendationsRouter);
router.use('/ai/creative', creativeRouter);
router.use('/ai/decisions', decisionsRouter);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API v1 is healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API documentation endpoint
router.get('/docs', (req, res) => {
  res.json({
    success: true,
    message: 'AdSellers AI API v1 Documentation',
    version: '1.0.0',
    endpoints: {
      projects: {
        description: 'Project management endpoints',
        endpoints: [
          'GET /projects',
          'POST /projects',
          'GET /projects/:id',
          'PUT /projects/:id',
          'DELETE /projects/:id'
        ]
      },
      ai: {
        recommendations: {
          description: 'AI-powered campaign recommendations',
          endpoints: [
            'POST /ai/recommendations/comprehensive',
            'POST /ai/recommendations/quick',
            'GET /ai/recommendations/:id',
            'GET /ai/recommendations/user',
            'PATCH /ai/recommendations/:id/status',
            'POST /ai/recommendations/campaign-objectives',
            'POST /ai/recommendations/budget-optimization',
            'POST /ai/recommendations/audience-targeting',
            'POST /ai/recommendations/conversion-predictions',
            'POST /ai/recommendations/optimize-conversions',
            'GET /ai/recommendations/analytics'
          ]
        },
        creative: {
          description: 'AI-powered creative content generation',
          endpoints: [
            'POST /ai/creative/ad-copy',
            'POST /ai/creative/visual-content',
            'POST /ai/creative/ab-testing',
            'POST /ai/creative/optimize',
            'GET /ai/creative/performance/:creativeId',
            'GET /ai/creative/templates',
            'GET /ai/creative/brand-voice/:websiteAnalysisId',
            'POST /ai/creative/batch-generate'
          ]
        },
        decisions: {
          description: 'Interactive AI decision flow interface',
          endpoints: [
            'POST /ai/decisions/flows',
            'GET /ai/decisions/flows/:flowId',
            'POST /ai/decisions/flows/:flowId/steps/:stepId/response',
            'GET /ai/decisions/flows',
            'PATCH /ai/decisions/flows/:flowId/status',
            'GET /ai/decisions/preferences',
            'POST /ai/decisions/feedback',
            'GET /ai/decisions/analytics',
            'POST /ai/decisions/quick-recommendations',
            'GET /ai/decisions/templates',
            'GET /ai/decisions/export'
          ]
        }
      }
    },
    authentication: {
      required: true,
      type: 'Bearer Token',
      header: 'Authorization: Bearer <token>'
    },
    rateLimit: {
      requests: 1000,
      window: '15 minutes'
    },
    support: {
      email: 'api-support@adsellers.com',
      documentation: 'https://docs.adsellers.com/api/v1'
    }
  });
});

// Catch-all for undefined routes
router.use('*', (req, res) => {
  logger.warn('API v1 route not found', {
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  res.status(404).json({
    success: false,
    error: 'Route not found',
    message: `The endpoint ${req.method} ${req.originalUrl} does not exist`,
    availableEndpoints: [
      '/api/v1/health',
      '/api/v1/docs',
      '/api/v1/projects/*',
      '/api/v1/ai/recommendations/*',
      '/api/v1/ai/creative/*',
      '/api/v1/ai/decisions/*'
    ]
  });
});

export default router;