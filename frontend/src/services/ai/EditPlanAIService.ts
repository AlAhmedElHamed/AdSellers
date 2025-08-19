import { AIServiceManager } from './AIServiceManager';
import { logger } from '../../utils/logger';

export interface CampaignAdjustment {
  field: string;
  currentValue: any;
  suggestedValue: any;
  reason: string;
  impact: 'low' | 'medium' | 'high';
  confidence: number;
}

export interface ImpactPrediction {
  metric: string;
  currentValue: number;
  predictedValue: number;
  change: number;
  changePercentage: number;
  confidence: number;
  timeframe: string;
}

export interface SmartSuggestion {
  id: string;
  title: string;
  description: string;
  category: 'budget' | 'targeting' | 'creative' | 'timing' | 'platform';
  impact: 'low' | 'medium' | 'high';
  effort: 'low' | 'medium' | 'high';
  confidence: number;
  estimatedLift: number;
  reasoning: string;
  implementation: {
    steps: string[];
    timeRequired: string;
    resources: string[];
  };
}

export interface EditPlanAnalysis {
  currentPlan: any;
  adjustments: CampaignAdjustment[];
  impactPredictions: ImpactPrediction[];
  smartSuggestions: SmartSuggestion[];
  riskAssessment: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
    mitigation: string[];
  };
  optimizationScore: number;
  generatedAt: Date;
}

export interface EditPlanRequest {
  currentCampaign: any;
  proposedChanges: Record<string, any>;
  businessGoals: {
    primary: string;
    secondary?: string[];
    budget: number;
    timeline: string;
    kpis: string[];
  };
  constraints?: {
    budget?: { min: number; max: number };
    timeline?: { start: Date; end: Date };
    platforms?: string[];
    targeting?: any;
  };
}

export class EditPlanAIService {
  private aiManager: AIServiceManager;
  private static instance: EditPlanAIService;

  private constructor() {
    this.aiManager = AIServiceManager.getInstance();
  }

  public static getInstance(): EditPlanAIService {
    if (!EditPlanAIService.instance) {
      EditPlanAIService.instance = new EditPlanAIService();
    }
    return EditPlanAIService.instance;
  }

  /**
   * Analyze proposed campaign changes and provide AI feedback
   */
  async analyzeEditPlan(request: EditPlanRequest): Promise<EditPlanAnalysis> {
    const startTime = Date.now();
    const analysisId = `edit_analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    logger.info('Starting edit plan analysis', { analysisId });

    try {
      // Generate AI prompt for edit plan analysis
      const prompt = this.buildEditPlanPrompt(request);

      // Get AI analysis
      const aiResponse = await this.aiManager.generateCompletion({
        prompt,
        maxTokens: 3000,
        temperature: 0.3,
        userId: 'system' // TODO: Get from context
      });

      // Parse AI response
      const analysis = this.parseEditPlanResponse(aiResponse.content, request);

      logger.info('Edit plan analysis completed', {
        analysisId,
        processingTime: Date.now() - startTime,
        adjustmentCount: analysis.adjustments.length,
        suggestionCount: analysis.smartSuggestions.length
      });

      return analysis;
    } catch (error: any) {
      logger.error('Edit plan analysis failed:', error);
      return this.getFallbackAnalysis(request);
    }
  }

  /**
   * Get real-time impact predictions for specific changes
   */
  async predictImpact(
    currentCampaign: any,
    proposedChanges: Record<string, any>
  ): Promise<ImpactPrediction[]> {
    try {
      const prompt = this.buildImpactPredictionPrompt(currentCampaign, proposedChanges);

      const aiResponse = await this.aiManager.generateCompletion({
        prompt,
        maxTokens: 1500,
        temperature: 0.2,
        userId: 'system'
      });

      return this.parseImpactPredictions(aiResponse.content);
    } catch (error: any) {
      logger.error('Impact prediction failed:', error);
      return this.getFallbackImpactPredictions(proposedChanges);
    }
  }

  /**
   * Generate smart adjustment suggestions
   */
  async generateSmartSuggestions(
    currentCampaign: any,
    businessGoals: any,
    constraints?: any
  ): Promise<SmartSuggestion[]> {
    try {
      const prompt = this.buildSmartSuggestionsPrompt(currentCampaign, businessGoals, constraints);

      const aiResponse = await this.aiManager.generateCompletion({
        prompt,
        maxTokens: 2500,
        temperature: 0.4,
        userId: 'system'
      });

      return this.parseSmartSuggestions(aiResponse.content);
    } catch (error: any) {
      logger.error('Smart suggestions generation failed:', error);
      return this.getFallbackSmartSuggestions();
    }
  }

  /**
   * Build comprehensive edit plan analysis prompt
   */
  private buildEditPlanPrompt(request: EditPlanRequest): string {
    return `
Analyze the proposed campaign changes and provide comprehensive feedback.

CURRENT CAMPAIGN:
${JSON.stringify(request.currentCampaign, null, 2)}

PROPOSED CHANGES:
${JSON.stringify(request.proposedChanges, null, 2)}

BUSINESS GOALS:
- Primary: ${request.businessGoals.primary}
- Secondary: ${request.businessGoals.secondary?.join(', ') || 'None'}
- Budget: $${request.businessGoals.budget}
- Timeline: ${request.businessGoals.timeline}
- KPIs: ${request.businessGoals.kpis.join(', ')}

CONSTRAINTS:
${JSON.stringify(request.constraints || {}, null, 2)}

Provide analysis in this JSON format:
{
  "adjustments": [
    {
      "field": "budget",
      "currentValue": 1000,
      "suggestedValue": 1200,
      "reason": "Increase budget to improve reach",
      "impact": "medium",
      "confidence": 85
    }
  ],
  "impactPredictions": [
    {
      "metric": "ROAS",
      "currentValue": 3.2,
      "predictedValue": 3.8,
      "change": 0.6,
      "changePercentage": 18.75,
      "confidence": 78,
      "timeframe": "30 days"
    }
  ],
  "smartSuggestions": [
    {
      "id": "suggestion_1",
      "title": "Optimize Ad Scheduling",
      "description": "Focus ad delivery during peak conversion hours",
      "category": "timing",
      "impact": "medium",
      "effort": "low",
      "confidence": 82,
      "estimatedLift": 15,
      "reasoning": "Historical data shows 40% higher conversion rates during 6-9 PM",
      "implementation": {
        "steps": ["Analyze conversion data", "Set ad scheduling", "Monitor performance"],
        "timeRequired": "2 hours",
        "resources": ["Campaign manager access"]
      }
    }
  ],
  "riskAssessment": {
    "level": "medium",
    "factors": ["Budget increase may affect other campaigns"],
    "mitigation": ["Monitor daily spend closely", "Set up automated alerts"]
  },
  "optimizationScore": 78
}

Focus on:
1. Realistic impact predictions based on industry benchmarks
2. Actionable suggestions with clear implementation steps
3. Risk assessment for proposed changes
4. Optimization opportunities aligned with business goals
5. Confidence scores based on data quality and market conditions
`;
  }

  /**
   * Build impact prediction prompt
   */
  private buildImpactPredictionPrompt(
    currentCampaign: any,
    proposedChanges: Record<string, any>
  ): string {
    return `
Predict the impact of these specific campaign changes:

CURRENT CAMPAIGN:
${JSON.stringify(currentCampaign, null, 2)}

PROPOSED CHANGES:
${JSON.stringify(proposedChanges, null, 2)}

Provide impact predictions in JSON format:
{
  "predictions": [
    {
      "metric": "CTR",
      "currentValue": 2.1,
      "predictedValue": 2.8,
      "change": 0.7,
      "changePercentage": 33.3,
      "confidence": 75,
      "timeframe": "14 days"
    }
  ]
}

Consider:
- Industry benchmarks
- Historical performance patterns
- Market conditions
- Seasonal factors
- Competitive landscape
`;
  }

  /**
   * Build smart suggestions prompt
   */
  private buildSmartSuggestionsPrompt(
    currentCampaign: any,
    businessGoals: any,
    constraints?: any
  ): string {
    return `
Generate smart optimization suggestions for this campaign:

CURRENT CAMPAIGN:
${JSON.stringify(currentCampaign, null, 2)}

BUSINESS GOALS:
${JSON.stringify(businessGoals, null, 2)}

CONSTRAINTS:
${JSON.stringify(constraints || {}, null, 2)}

Provide suggestions in JSON format:
{
  "suggestions": [
    {
      "id": "suggestion_1",
      "title": "Implement Lookalike Audiences",
      "description": "Create lookalike audiences based on your best customers",
      "category": "targeting",
      "impact": "high",
      "effort": "medium",
      "confidence": 88,
      "estimatedLift": 25,
      "reasoning": "Lookalike audiences typically improve conversion rates by 20-30%",
      "implementation": {
        "steps": ["Upload customer list", "Create lookalike audience", "Test in separate ad set"],
        "timeRequired": "4 hours",
        "resources": ["Customer email list", "Facebook Ads Manager"]
      }
    }
  ]
}

Focus on:
- High-impact, actionable suggestions
- Clear implementation guidance
- Realistic effort and time estimates
- Alignment with business goals and constraints
`;
  }

  /**
   * Parse AI response into structured analysis
   */
  private parseEditPlanResponse(aiResponse: string, request: EditPlanRequest): EditPlanAnalysis {
    try {
      const cleanedResponse = aiResponse
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(cleanedResponse);

      return {
        currentPlan: request.currentCampaign,
        adjustments: parsed.adjustments || [],
        impactPredictions: parsed.impactPredictions || [],
        smartSuggestions: parsed.smartSuggestions || [],
        riskAssessment: parsed.riskAssessment || {
          level: 'medium',
          factors: ['Limited historical data'],
          mitigation: ['Monitor performance closely']
        },
        optimizationScore: parsed.optimizationScore || 75,
        generatedAt: new Date()
      };
    } catch (error) {
      logger.error('Failed to parse edit plan response:', error);
      return this.getFallbackAnalysis(request);
    }
  }

  /**
   * Parse impact predictions from AI response
   */
  private parseImpactPredictions(aiResponse: string): ImpactPrediction[] {
    try {
      const cleanedResponse = aiResponse
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(cleanedResponse);
      return parsed.predictions || [];
    } catch (error) {
      logger.error('Failed to parse impact predictions:', error);
      return [];
    }
  }

  /**
   * Parse smart suggestions from AI response
   */
  private parseSmartSuggestions(aiResponse: string): SmartSuggestion[] {
    try {
      const cleanedResponse = aiResponse
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(cleanedResponse);
      return parsed.suggestions || [];
    } catch (error) {
      logger.error('Failed to parse smart suggestions:', error);
      return [];
    }
  }

  /**
   * Get fallback analysis when AI fails
   */
  private getFallbackAnalysis(request: EditPlanRequest): EditPlanAnalysis {
    return {
      currentPlan: request.currentCampaign,
      adjustments: [
        {
          field: 'budget',
          currentValue: request.currentCampaign.budget || 1000,
          suggestedValue: (request.currentCampaign.budget || 1000) * 1.1,
          reason: 'Consider modest budget increase for better reach',
          impact: 'medium',
          confidence: 60
        }
      ],
      impactPredictions: [
        {
          metric: 'ROAS',
          currentValue: 3.0,
          predictedValue: 3.3,
          change: 0.3,
          changePercentage: 10,
          confidence: 60,
          timeframe: '30 days'
        }
      ],
      smartSuggestions: this.getFallbackSmartSuggestions(),
      riskAssessment: {
        level: 'medium',
        factors: ['Limited AI analysis available'],
        mitigation: ['Monitor performance manually', 'Use industry benchmarks']
      },
      optimizationScore: 70,
      generatedAt: new Date()
    };
  }

  /**
   * Get fallback impact predictions
   */
  private getFallbackImpactPredictions(proposedChanges: Record<string, any>): ImpactPrediction[] {
    const predictions: ImpactPrediction[] = [];

    if (proposedChanges.budget) {
      predictions.push({
        metric: 'Reach',
        currentValue: 10000,
        predictedValue: 12000,
        change: 2000,
        changePercentage: 20,
        confidence: 65,
        timeframe: '7 days'
      });
    }

    return predictions;
  }

  /**
   * Get fallback smart suggestions
   */
  private getFallbackSmartSuggestions(): SmartSuggestion[] {
    return [
      {
        id: 'fallback_1',
        title: 'Monitor Performance Metrics',
        description: 'Set up regular monitoring of key performance indicators',
        category: 'platform',
        impact: 'medium',
        effort: 'low',
        confidence: 80,
        estimatedLift: 10,
        reasoning: 'Regular monitoring helps identify optimization opportunities',
        implementation: {
          steps: ['Set up dashboard', 'Configure alerts', 'Schedule reviews'],
          timeRequired: '2 hours',
          resources: ['Analytics access']
        }
      },
      {
        id: 'fallback_2',
        title: 'A/B Test Ad Creative',
        description: 'Test different creative variations to improve performance',
        category: 'creative',
        impact: 'high',
        effort: 'medium',
        confidence: 75,
        estimatedLift: 20,
        reasoning: 'Creative testing often yields significant performance improvements',
        implementation: {
          steps: ['Create variations', 'Set up test', 'Analyze results'],
          timeRequired: '6 hours',
          resources: ['Design tools', 'Campaign access']
        }
      }
    ];
  }
}

export const editPlanAIService = EditPlanAIService.getInstance();