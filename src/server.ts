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
import aiRoutes from './routes/ai';
import metaAdsRoutes from './routes/metaAds';
import abTestingRoutes from './routes/abTesting';
import securityRoutes from './routes/security';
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

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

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

// Static files
app.use('/uploads', express.static('uploads'));
app.use('/assets', express.static('assets'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: config.node.env,
    version: process.env.npm_package_version || '1.0.0',
  });
});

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
      ai: '/api/v1/ai',
      metaAds: '/api/v1/meta-ads',
      abTesting: '/api/v1/ab-testing',
      security: '/api/v1/security'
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
        analyze: 'POST /api/v1/ai/analyze',
        recommendations: 'GET /api/v1/ai/recommendations/:id'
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
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/subscriptions', subscriptionRoutes);
app.use('/api/v1/2fa', twoFactorRoutes);
app.use('/api/v1/cost', costRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/meta-ads', metaAdsRoutes);
app.use('/api/v1/ab-testing', abTestingRoutes);
app.use('/api/v1/security', securityRoutes);

// Serve Vue.js frontend in production
if (config.node.env === 'production') {
  app.use(express.static('dist/client'));
  app.get('*', (req, res) => {
    res.sendFile('dist/client/index.html', { root: process.cwd() });
  });
}

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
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
