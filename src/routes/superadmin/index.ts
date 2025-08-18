import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth';
import dashboardRoutes from './dashboard';
import platformRoutes from './platform-management';
import financialRoutes from './financial-management';
import systemRoutes from './system-administration';
import securityRoutes from './security-compliance';
import analyticsRoutes from './advanced-analytics';
import apiRoutes from './api-integrations';

const router = Router();

// Apply authentication middleware to all super admin routes
router.use(authenticate);

// Apply role-based authorization to allow super_admin access only
router.use(authorize('super_admin'));

// Mount route modules
router.use('/dashboard', dashboardRoutes);
router.use('/platform', platformRoutes);
router.use('/financial', financialRoutes);
router.use('/system', systemRoutes);
router.use('/security', securityRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/api', apiRoutes);

export default router;
