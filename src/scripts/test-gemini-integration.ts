import { geminiService } from '../services/ai/core/GeminiService';
import { logger } from '../utils/logger';
import { config } from '../config/index';

/**
 * Test script to verify Gemini AI integration
 */
async function testGeminiIntegration() {
  try {
    logger.info('Starting Gemini AI integration test...');

    // Check if API key is configured
    if (!config.ai.gemini?.apiKey) {
      logger.error('Gemini API key not configured. Please set GEMINI_API_KEY in your environment.');
      return;
    }

    // Test 1: Basic text generation
    logger.info('Test 1: Basic text generation');
    const textResponse = await geminiService.generateCompletion(
      'Write a brief description of what AI-powered advertising automation can do for businesses.',
      'You are a helpful AI assistant specializing in digital marketing.'
    );

    if ('error' in textResponse) {
      logger.error('Text generation test failed:', textResponse.error);
    } else {
      logger.info('Text generation test passed:', {
        model: textResponse.model,
        contentLength: textResponse.content.length,
        content: textResponse.content.substring(0, 200) + '...'
      });
    }

    // Test 2: Website analysis simulation
    logger.info('Test 2: Website analysis simulation');
    const websiteContent = {
      url: 'https://example-ecommerce.com',
      title: 'Premium Online Store - Quality Products',
      description: 'We sell high-quality products with fast shipping and excellent customer service.',
      headings: ['Featured Products', 'About Us', 'Customer Reviews', 'Contact'],
      bodyText: 'Welcome to our premium online store. We specialize in high-quality products with a focus on customer satisfaction. Our team has been serving customers for over 10 years with fast shipping and excellent customer service. Browse our featured products and see why thousands of customers trust us for their shopping needs.'
    };

    const analysisResponse = await geminiService.analyzeWebsite({
      websiteContent,
      analysisType: 'business_classification'
    });

    logger.info('Website analysis test completed:', {
      analysisType: 'business_classification',
      result: analysisResponse
    });

    // Test 3: Service availability check
    logger.info('Test 3: Service availability check');
    const isAvailable = await geminiService.isAvailable();
    logger.info('Service availability:', { available: isAvailable });

    // Test 4: Cost calculation
    logger.info('Test 4: Cost calculation');
    const estimatedCost = geminiService.getCost(1000); // 1000 tokens
    logger.info('Cost estimation for 1000 tokens:', { cost: estimatedCost, currency: 'USD' });

    logger.info('Gemini AI integration test completed successfully!');

  } catch (error: any) {
    logger.error('Gemini integration test failed:', {
      error: error.message,
      stack: error.stack
    });
  }
}

// Run the test
if (require.main === module) {
  testGeminiIntegration()
    .then(() => {
      logger.info('Test script finished');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Test script failed:', error);
      process.exit(1);
    });
}

export { testGeminiIntegration };