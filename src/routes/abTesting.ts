import { Router } from 'express';
import { authenticate } from '../middleware/auth';

const router = Router();

// Lazy load service to avoid circular dependencies
const getABTestingService = async () => {
  const { ABTestingService } = await import('../services/ABTestingService');
  return new ABTestingService();
};

// Apply authentication middleware to all routes
router.use(authenticate);

// Task 8.3.1: Generate test strategy
router.post('/strategy', async (req, res) => {
  try {
    const { campaignId, testType } = req.body;
    
    if (!campaignId || !testType) {
      return res.status(400).json({
        error: 'Campaign ID and test type are required'
      });
    }

    const abTestingService = await getABTestingService();
    const strategy = await abTestingService.generateTestStrategy(campaignId, testType);
    
    res.json({
      success: true,
      data: strategy
    });
  } catch (error) {
    console.error('Error generating test strategy:', error);
    res.status(500).json({
      error: 'Failed to generate test strategy',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Task 8.3.2: Monitor test significance
router.get('/monitor/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    
    const abTestingService = await getABTestingService();
    const monitoring = await abTestingService.monitorTestSignificance(testId);
    
    res.json({
      success: true,
      data: monitoring
    });
  } catch (error) {
    console.error('Error monitoring test significance:', error);
    res.status(500).json({
      error: 'Failed to monitor test significance',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Task 8.3.3: Predict winner
router.get('/predict/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    
    const abTestingService = await getABTestingService();
    const prediction = await abTestingService.predictWinner(testId);
    
    res.json({
      success: true,
      data: prediction
    });
  } catch (error) {
    console.error('Error predicting winner:', error);
    res.status(500).json({
      error: 'Failed to predict winner',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Task 8.3.4: Interpret test results
router.get('/results/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    
    const abTestingService = await getABTestingService();
    const results = await abTestingService.interpretTestResults(testId);
    
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error interpreting test results:', error);
    res.status(500).json({
      error: 'Failed to interpret test results',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Create a new A/B test
router.post('/create', async (req, res) => {
  try {
    const testData = req.body;
    
    const abTestingService = await getABTestingService();
    const test = await abTestingService.createTest(testData);
    
    res.json({
      success: true,
      data: test
    });
  } catch (error) {
    console.error('Error creating test:', error);
    res.status(500).json({
      error: 'Failed to create test',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Start a test
router.post('/start/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    
    const abTestingService = await getABTestingService();
    await abTestingService.startTest(testId);
    
    res.json({
      success: true,
      message: 'Test started successfully'
    });
  } catch (error) {
    console.error('Error starting test:', error);
    res.status(500).json({
      error: 'Failed to start test',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Stop a test
router.post('/stop/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    
    const abTestingService = await getABTestingService();
    await abTestingService.stopTest(testId);
    
    res.json({
      success: true,
      message: 'Test stopped successfully'
    });
  } catch (error) {
    console.error('Error stopping test:', error);
    res.status(500).json({
      error: 'Failed to stop test',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get test status
router.get('/status/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    
    const abTestingService = await getABTestingService();
    const test = await abTestingService.getTestStatus(testId);
    
    if (!test) {
      return res.status(404).json({
        error: 'Test not found'
      });
    }
    
    res.json({
      success: true,
      data: test
    });
  } catch (error) {
    console.error('Error getting test status:', error);
    res.status(500).json({
      error: 'Failed to get test status',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;