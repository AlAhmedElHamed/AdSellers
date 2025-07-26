import { Router } from 'express';
import websiteAnalysisRoutes from './websiteAnalysis';
import adAccountIntegrationRoutes from './adAccountIntegration';
import recommendationsRoutes from './recommendations';

const router = Router();

// Website analysis routes
router.use('/website-analysis', websiteAnalysisRoutes);

// Ad account integration routes
router.use('/ad-accounts', adAccountIntegrationRoutes);

// Smart recommendations routes
router.use('/recommendations', recommendationsRoutes);

// Health check for AI services
router.get('/health', async (req, res) => {
  try {
    // Basic health check - could be expanded to check AI service availability
    res.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        websiteAnalysis: 'available',
        adAccountIntegration: 'available',
        smartRecommendations: 'available',
        multiProviderAI: 'available',
        competitorResearch: 'available',
        audienceSegmentation: 'available'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed'
    });
  }
});

export default router;