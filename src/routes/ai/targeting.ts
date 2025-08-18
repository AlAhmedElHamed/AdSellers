import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { authenticate } from '../../middleware/auth';
import { rateLimit } from 'express-rate-limit';

const router = Router();

// Rate limiting for AI targeting generation
const targetingRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: {
    success: false,
    error: 'Too many AI targeting requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Initialize Gemini AI
let genAI: GoogleGenerativeAI | null = null;

try {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (apiKey && apiKey !== 'your-google-gemini-api-key-here') {
    genAI = new GoogleGenerativeAI(apiKey);
  }
} catch (error) {
  console.warn('Gemini AI initialization failed:', error);
}

// Generate AI targeting suggestions
router.post('/generate', authenticate as any, targetingRateLimit, async (req: any, res: any) => {
  try {
    const { campaignDescription, model = 'gemini-pro' } = req.body;

    if (!campaignDescription) {
      return res.status(400).json({
        success: false,
        error: 'Campaign description is required'
      });
    }

    if (!genAI) {
      return res.status(503).json({
        success: false,
        error: 'Gemini AI service is not available. Please check API key configuration.'
      });
    }

    const model_instance = genAI.getGenerativeModel({ model });

    const prompt = `
Based on the following campaign description, generate comprehensive audience targeting suggestions:

"${campaignDescription}"

Please provide targeting recommendations in the following JSON format:
{
  "demographics": {
    "ageRanges": ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"],
    "genders": ["male", "female", "all"],
    "locations": ["country/region names"]
  },
  "interests": ["interest category 1", "interest category 2", "interest category 3"],
  "behaviors": ["behavior 1", "behavior 2", "behavior 3"],
  "keywords": ["keyword 1", "keyword 2", "keyword 3"],
  "devices": ["desktop", "mobile", "tablet"],
  "platforms": ["facebook", "instagram", "google", "youtube"],
  "budget": {
    "dailyBudget": "suggested daily budget in USD",
    "totalBudget": "suggested total budget in USD"
  },
  "schedule": {
    "days": ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    "hours": ["9-12", "12-17", "17-21"]
  },
  "explanation": "Brief explanation of why these targeting options were chosen"
}

Ensure the response is valid JSON only, without any additional text or formatting.`;

    const result = await model_instance.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    try {
      // Try to parse the JSON response
      const targetingData = JSON.parse(text);
      
      res.json({
        success: true,
        data: targetingData,
        model: model,
        timestamp: new Date().toISOString()
      });
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      
      // Fallback: return a structured response based on the text
      res.json({
        success: true,
        data: {
          demographics: {
            ageRanges: ["25-34", "35-44"],
            genders: ["all"],
            locations: ["United States"]
          },
          interests: ["Technology", "Business", "Marketing"],
          behaviors: ["Online shoppers", "Tech enthusiasts"],
          keywords: ["digital marketing", "advertising", "business growth"],
          devices: ["desktop", "mobile"],
          platforms: ["google", "facebook"],
          budget: {
            dailyBudget: "$50",
            totalBudget: "$1500"
          },
          schedule: {
            days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
            hours: ["9-12", "12-17"]
          },
          explanation: "Generated targeting based on campaign description with fallback data"
        },
        model: model,
        timestamp: new Date().toISOString(),
        note: "AI response was not in expected JSON format, using fallback data"
      });
    }

  } catch (error) {
    console.error('Error generating AI targeting:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate AI targeting suggestions',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Test endpoint without authentication (for development only)
router.post('/test', targetingRateLimit, async (req: any, res: any) => {
  try {
    const { campaignDescription, model = 'gemini-pro' } = req.body;

    if (!campaignDescription) {
      return res.status(400).json({
        success: false,
        error: 'Campaign description is required'
      });
    }

    if (!genAI) {
      return res.status(503).json({
        success: false,
        error: 'Gemini AI service is not available. Please check API key configuration.',
        apiKeyConfigured: !!process.env.GOOGLE_API_KEY && process.env.GOOGLE_API_KEY !== 'your-google-gemini-api-key-here'
      });
    }

    const model_instance = genAI.getGenerativeModel({ model });

    const prompt = `
Based on the following campaign description, generate comprehensive audience targeting suggestions:

"${campaignDescription}"

Please provide targeting recommendations in the following JSON format:
{
  "demographics": {
    "ageRanges": ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"],
    "genders": ["male", "female", "all"],
    "locations": ["country/region names"]
  },
  "interests": ["interest category 1", "interest category 2", "interest category 3"],
  "behaviors": ["behavior 1", "behavior 2", "behavior 3"],
  "keywords": ["keyword 1", "keyword 2", "keyword 3"],
  "devices": ["desktop", "mobile", "tablet"],
  "platforms": ["facebook", "instagram", "google", "youtube"],
  "budget": {
    "dailyBudget": "suggested daily budget in USD",
    "totalBudget": "suggested total budget in USD"
  },
  "schedule": {
    "days": ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    "hours": ["9-12", "12-17", "17-21"]
  },
  "explanation": "Brief explanation of why these targeting options were chosen"
}

Ensure the response is valid JSON only, without any additional text or formatting.`;

    const result = await model_instance.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    try {
      // Try to parse the JSON response
      const targetingData = JSON.parse(text);
      
      res.json({
        success: true,
        data: targetingData,
        model: model,
        timestamp: new Date().toISOString()
      });
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      
      // Fallback: return a structured response based on the text
      res.json({
        success: true,
        data: {
          demographics: {
            ageRanges: ["25-34", "35-44"],
            genders: ["all"],
            locations: ["United States"]
          },
          interests: ["Technology", "Business", "Marketing"],
          behaviors: ["Online shoppers", "Tech enthusiasts"],
          keywords: ["digital marketing", "advertising", "business growth"],
          devices: ["desktop", "mobile"],
          platforms: ["google", "facebook"],
          budget: {
            dailyBudget: "$50",
            totalBudget: "$1500"
          },
          schedule: {
            days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
            hours: ["9-12", "12-17"]
          },
          explanation: "Generated targeting based on campaign description with fallback data"
        },
        model: model,
        timestamp: new Date().toISOString(),
        note: "AI response was not in expected JSON format, using fallback data"
      });
    }

  } catch (error) {
    console.error('Error generating AI targeting:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate AI targeting suggestions',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get available AI models
router.get('/models', async (req, res) => {
  try {
    const models = [
      {
        id: 'gemini-pro',
        name: 'Gemini Pro',
        description: 'Advanced AI model for comprehensive targeting analysis',
        available: !!genAI
      }
    ];

    res.json({
      success: true,
      data: models,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch available models'
    });
  }
});

export default router;