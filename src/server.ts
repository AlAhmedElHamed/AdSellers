import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { config } from './config/index';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';
import { performanceMiddleware, performanceHeaders } from './middleware/performanceMiddleware';

// Enhanced middleware imports
import { 
  enhancedMiddlewareStack, 
  enhancedErrorMiddleware 
} from './middleware/enhancedMiddleware';

// Enhanced services imports (temporarily disabled for debugging)
// import { ErrorHandlingService } from './services/ai/core/ErrorHandlingService';
// import { enhancedCostManagementService } from './services/ai/core/EnhancedCostManagementService';
// import { enhancedMonitoringService } from './services/ai/core/EnhancedMonitoringService';
// import { multiProviderAIService } from './services/ai/core/MultiProviderAIService';
// import { competitorResearchService } from './services/ai/intelligence/CompetitorResearchService';
// import { advancedAudienceSegmentationService } from './services/ai/intelligence/AdvancedAudienceSegmentationService';
// import { smartRecommendationEngine } from './services/ai/intelligence/SmartRecommendationEngine';

// Import routes
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { campaignRoutes } from './routes/campaigns';
import { leadRoutes } from './routes/leads';
import { analyticsRoutes } from './routes/analytics';
import paymentRoutes from './routes/payments';
import subscriptionRoutes from './routes/subscriptions';
import { twoFactorRoutes } from './routes/twoFactor';
import { costRoutes } from './routes/cost';
import apiV1Routes from './routes/api/v1/index';
import metaAdsRoutes from './routes/metaAds';
import tikTokAdsRoutes from './routes/tikTokAds';
import snapchatAdsRoutes from './routes/snapchatAds';
import googleAdsRoutes from './routes/googleAds';
import linkedinAdsRoutes from './routes/linkedinAds';
import abTestingRoutes from './routes/abTesting';
import securityRoutes from './routes/security';
import { statusRoutes } from './routes/status';
import aiRoutes from './routes/ai/index';
import { dashboardRoutes } from './routes/dashboard';
import supportRoutes from './routes/support';
import adminRoutes from './routes/admin';
import { billingRoutes } from './routes/billing';
import teamsRoutes from './routes/teams';
import agencyRoutes from './routes/agency';
import mediabuyerRoutes from './routes/mediabuyer';
import techsupportRoutes from './routes/techsupport';
import adminDashboardRoutes from './routes/admin-dashboard';
import superadminDashboardRoutes from './routes/superadmin-dashboard';
import superadminRoutes from './routes/superadmin';
import reportsRoutes from './routes/reports';
import { initializeDatabase } from './config/database';
import { initializeRedis } from './config/redis';
import { initializeSocketIO } from './config/socket';
import { initializeQueues } from './config/queue';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));

// Rate limiting (relaxed for development)
if (config.node.env === 'production') {
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: 'Too many requests from this IP, please try again later.',
  });
  app.use('/api', limiter);
  logger.info('Rate limiting enabled for production');
} else {
  // Development: Very relaxed rate limiting for debugging
  const devLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 10000, // 10,000 requests per minute
    message: 'Rate limit exceeded (development mode)',
    skip: (req) => {
      // Skip rate limiting for localhost requests
      return req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1';
    }
  });
  app.use('/api', devLimiter);
  logger.info('Development rate limiting enabled (very relaxed)');
}

// Logging
app.use(morgan('combined', {
  stream: {
    write: (message: string) => logger.info(message.trim()),
  },
}));

// Body parsing middleware
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Enhanced middleware stack (includes monitoring, cost management, error handling)
app.use(enhancedMiddlewareStack);

// Performance optimization middleware
app.use(performanceHeaders());
app.use('/api', performanceMiddleware({
  enableCaching: true,
  cacheTTL: 300, // 5 minutes default
  enableMetrics: true,
  slowRequestThreshold: 1000, // 1 second
  rateLimitByUser: true,
  skipCacheForMethods: ['POST', 'PUT', 'DELETE', 'PATCH']
}));

// Static files
app.use('/uploads', express.static('uploads'));
app.use('/assets', express.static('assets'));

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to AdSellers API',
    version: '1.0.0',
    status: 'running',
    documentation: '/api/docs',
    health: '/health',
    api: '/api'
  });
});

// Enhanced health check endpoint (handled by enhanced middleware)
// The health check is now handled by the enhanced middleware stack

// Base API route
app.get('/api', (req, res) => {
  res.status(200).json({
    message: 'AdSellers API',
    version: 'v1',
    status: 'running',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      campaigns: '/api/v1/campaigns',
      leads: '/api/v1/leads',
      analytics: '/api/v1/analytics',
      payments: '/api/v1/payments',
      subscriptions: '/api/v1/subscriptions',
      ai: {
        recommendations: '/api/v1/ai/recommendations',
        creative: '/api/v1/ai/creative',
        decisions: '/api/v1/ai/decisions'
      },
      metaAds: '/api/v1/meta-ads',
      tikTokAds: '/api/v1/tiktok-ads',
      snapchatAds: '/api/v1/snapchat-ads',
      googleAds: '/api/v1/google-ads',
      linkedinAds: '/api/v1/linkedin-ads',
      abTesting: '/api/v1/ab-testing',
      security: '/api/v1/security',
      agency: '/api/v1/agency',
      mediabuyer: '/api/v1/mediabuyer',
      techsupport: '/api/v1/techsupport'
    },
     documentation: '/api/docs'
  });
});

// API documentation endpoint
app.get('/api/docs', (req, res) => {
  res.status(200).json({
    title: 'AdSellers API Documentation',
    version: '1.0.0',
    description: 'API for AdSellers - Lead Generation and Campaign Management Platform',
    baseUrl: '/api/v1',
    endpoints: {
      auth: {
        login: 'POST /api/v1/auth/login',
        register: 'POST /api/v1/auth/register',
        logout: 'POST /api/v1/auth/logout',
        refresh: 'POST /api/v1/auth/refresh'
      },
      users: {
        profile: 'GET /api/v1/users/profile',
        update: 'PUT /api/v1/users/profile'
      },
      campaigns: {
        list: 'GET /api/v1/campaigns',
        create: 'POST /api/v1/campaigns',
        get: 'GET /api/v1/campaigns/:id',
        update: 'PUT /api/v1/campaigns/:id',
        delete: 'DELETE /api/v1/campaigns/:id'
      },
      leads: {
        list: 'GET /api/v1/leads',
        create: 'POST /api/v1/leads',
        get: 'GET /api/v1/leads/:id',
        update: 'PUT /api/v1/leads/:id'
      },
      analytics: {
        dashboard: 'GET /api/v1/analytics/dashboard',
        campaigns: 'GET /api/v1/analytics/campaigns',
        leads: 'GET /api/v1/analytics/leads'
      },
      payments: {
        list: 'GET /api/v1/payments',
        create: 'POST /api/v1/payments',
        status: 'GET /api/v1/payments/:id/status'
      },
      ai: {
        recommendations: {
          comprehensive: 'POST /api/v1/ai/recommendations/comprehensive',
          quick: 'POST /api/v1/ai/recommendations/quick',
          get: 'GET /api/v1/ai/recommendations/:id',
          list: 'GET /api/v1/ai/recommendations',
          update: 'PUT /api/v1/ai/recommendations/:id/status',
          objectives: 'POST /api/v1/ai/recommendations/objectives',
          budget: 'POST /api/v1/ai/recommendations/budget',
          audience: 'POST /api/v1/ai/recommendations/audience',
          conversion: 'POST /api/v1/ai/recommendations/conversion',
          optimize: 'POST /api/v1/ai/recommendations/conversion/optimize',
          analytics: 'GET /api/v1/ai/recommendations/analytics'
        },
        creative: {
          adCopy: 'POST /api/v1/ai/creative/ad-copy',
          visual: 'POST /api/v1/ai/creative/visual',
          abTesting: 'POST /api/v1/ai/creative/ab-testing',
          optimize: 'POST /api/v1/ai/creative/optimize',
          performance: 'GET /api/v1/ai/creative/performance/:creativeId',
          templates: 'GET /api/v1/ai/creative/templates',
          brandVoice: 'GET /api/v1/ai/creative/brand-voice/:websiteAnalysisId',
          batch: 'POST /api/v1/ai/creative/batch'
        },
        decisions: {
          create: 'POST /api/v1/ai/decisions/flow',
          get: 'GET /api/v1/ai/decisions/flow/:flowId',
          process: 'POST /api/v1/ai/decisions/flow/:flowId/process',
          update: 'PUT /api/v1/ai/decisions/flow/:flowId',
          preferences: 'GET /api/v1/ai/decisions/preferences/:userId',
          updatePreferences: 'PUT /api/v1/ai/decisions/preferences/:userId',
          feedback: 'POST /api/v1/ai/decisions/feedback',
          analytics: 'GET /api/v1/ai/decisions/analytics/:userId',
          quickRecommendation: 'POST /api/v1/ai/decisions/quick-recommendation',
          templates: 'GET /api/v1/ai/decisions/templates/:userId',
          export: 'GET /api/v1/ai/decisions/export/:userId'
        }
       },
       abTesting: {
        strategy: 'POST /api/v1/ab-testing/strategy',
        monitor: 'GET /api/v1/ab-testing/monitor/:testId',
        predict: 'GET /api/v1/ab-testing/predict/:testId',
        results: 'GET /api/v1/ab-testing/results/:testId',
        create: 'POST /api/v1/ab-testing/create',
        start: 'POST /api/v1/ab-testing/start/:testId',
        stop: 'POST /api/v1/ab-testing/stop/:testId',
        status: 'GET /api/v1/ab-testing/status/:testId'
      },
      metaAds: {
        initOAuth: 'POST /api/v1/meta-ads/oauth/init',
        oauthCallback: 'POST /api/v1/meta-ads/oauth/callback',
        getAccounts: 'GET /api/v1/meta-ads/accounts/:userId',
        selectAccount: 'POST /api/v1/meta-ads/accounts/:userId/select',
        convert: 'POST /api/v1/meta-ads/convert',
        deploy: 'POST /api/v1/meta-ads/deploy/:userId',
        performance: 'GET /api/v1/meta-ads/performance/:userId/:campaignId',
        status: 'GET /api/v1/meta-ads/status/:userId',
        disconnect: 'POST /api/v1/meta-ads/disconnect/:userId',
        test: 'GET /api/v1/meta-ads/test/:userId'
      },
      security: {
        permissions: 'GET /api/v1/security/permissions',
        createPermission: 'POST /api/v1/security/permissions',
        roles: 'GET /api/v1/security/roles',
        createRole: 'POST /api/v1/security/roles',
        assignRole: 'POST /api/v1/security/roles/assign',
        auditEvents: 'GET /api/v1/security/audit/events',
        exportAudit: 'GET /api/v1/security/audit/export',
        complianceReport: 'GET /api/v1/security/audit/reports/compliance',
        gdprConsent: 'POST /api/v1/security/gdpr/consent',
        dataRequest: 'POST /api/v1/security/gdpr/data-request',
        privacyPolicy: 'GET /api/v1/security/gdpr/privacy-policy',
        detectPII: 'POST /api/v1/security/anonymization/detect-pii',
        anonymizeData: 'POST /api/v1/security/anonymization/anonymize',
        securityOverview: 'GET /api/v1/security/dashboard/overview'
      },
      agency: {
        stats: 'GET /api/v1/agency/stats',
        campaigns: 'GET /api/v1/agency/campaigns',
        team: 'GET /api/v1/agency/team',
        clients: 'GET /api/v1/agency/clients',
        createCampaign: 'POST /api/v1/agency/campaigns',
        updateCampaign: 'PUT /api/v1/agency/campaigns/:id',
        deleteCampaign: 'DELETE /api/v1/agency/campaigns/:id'
      },
      mediabuyer: {
        stats: 'GET /api/v1/mediabuyer/stats',
        campaigns: 'GET /api/v1/mediabuyer/campaigns',
        adsets: 'GET /api/v1/mediabuyer/adsets',
        leads: 'GET /api/v1/mediabuyer/leads',
        performance: 'GET /api/v1/mediabuyer/performance',
        createCampaign: 'POST /api/v1/mediabuyer/campaigns',
        updateCampaign: 'PUT /api/v1/mediabuyer/campaigns/:id',
        createAdset: 'POST /api/v1/mediabuyer/adsets',
        updateAdset: 'PUT /api/v1/mediabuyer/adsets/:id'
      },
      techsupport: {
        stats: 'GET /api/v1/techsupport/stats',
        tickets: 'GET /api/v1/techsupport/tickets',
        system: 'GET /api/v1/techsupport/system',
        users: 'GET /api/v1/techsupport/users',
        logs: 'GET /api/v1/techsupport/logs',
        createTicket: 'POST /api/v1/techsupport/tickets',
        updateTicket: 'PUT /api/v1/techsupport/tickets/:id',
        resetPassword: 'POST /api/v1/techsupport/users/:id/reset-password',
        toggleUserStatus: 'POST /api/v1/techsupport/users/:id/toggle-status'
      }
    }
  });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/campaigns', campaignRoutes);
app.use('/api/v1/leads', leadRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/billing', billingRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/subscriptions', subscriptionRoutes);
app.use('/api/v1/2fa', twoFactorRoutes);
app.use('/api/v1/cost', costRoutes);
app.use('/api/v1/meta-ads', metaAdsRoutes);
app.use('/api/v1/tiktok-ads', tikTokAdsRoutes);
app.use('/api/v1/snapchat-ads', snapchatAdsRoutes);
app.use('/api/v1/google-ads', googleAdsRoutes);
app.use('/api/v1/linkedin-ads', linkedinAdsRoutes);
app.use('/api/v1/ab-testing', abTestingRoutes);
app.use('/api/v1/security', securityRoutes);
app.use('/api/v1/status', statusRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/teams', teamsRoutes);
app.use('/api/v1/agency', agencyRoutes);
app.use('/api/v1/mediabuyer', mediabuyerRoutes);
app.use('/api/v1/techsupport', techsupportRoutes);
app.use('/api/v1/superadmin', superadminRoutes);
app.use('/api/v1/reports', reportsRoutes);
// Mount catch-all routes last
app.use('/api/v1', apiV1Routes);

// Serve Vue.js frontend in production
if (config.node.env === 'production') {
  app.use(express.static('dist/client'));
  app.get('*', (req, res) => {
    res.sendFile('dist/client/index.html', { root: process.cwd() });
  });
}

// Enhanced error handling middleware (must be last)
app.use(notFoundHandler);
app.use(enhancedErrorMiddleware);
app.use(errorHandler); // Fallback error handler

async function startServer() {
  try {
    // Initialize enhanced services first
    logger.info('Initializing enhanced services...');
    
    // Initialize error handling service (temporarily disabled)
    // const errorHandlingService = ErrorHandlingService.getInstance();
    logger.info('Error handling service initialization skipped for debugging');
    
    // Initialize cost management service
    logger.info('Cost management service initialized');
    
    // Initialize monitoring service
    logger.info('Enhanced monitoring service initialized');
    
    // Initialize AI services (temporarily disabled for debugging)
    // logger.info('Initializing AI services...');
    
    // Multi-provider AI service is already initialized as singleton
    // logger.info('Multi-provider AI service initialized');
    
    // Competitor research service is already initialized as singleton
    // logger.info('Competitor research service initialized');
    
    // Advanced audience segmentation service is already initialized as singleton
    // logger.info('Advanced audience segmentation service initialized');
    
    // Smart recommendation engine is already initialized as singleton
    // logger.info('Smart recommendation engine initialized');
     
    // logger.info('All AI services initialized successfully');
    logger.info('AI services initialization skipped for debugging');
    
    // Initialize database
    await initializeDatabase();
    logger.info('Database initialized successfully');

    // Initialize Redis
    await initializeRedis();
    logger.info('Redis initialized successfully');

    // Initialize queues
    await initializeQueues();
    logger.info('Queue system initialized successfully');

    // Start HTTP server
    const server = app.listen(config.server.port, () => {
      logger.info(`Server running on port ${config.server.port} in ${config.node.env} mode`);
      logger.info(`Health check available at: http://localhost:${config.server.port}/health`);
      logger.info(`API documentation available at: http://localhost:${config.server.port}/api/docs`);
    });

    // Initialize Socket.IO
    initializeSocketIO(server);
    logger.info('Socket.IO initialized successfully');

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      server.close(() => {
        logger.info('Process terminated');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received, shutting down gracefully');
      server.close(() => {
        logger.info('Process terminated');
        process.exit(0);
      });
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();
