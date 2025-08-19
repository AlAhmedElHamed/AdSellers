import { aiServiceManager } from '../AIServiceManager';
import { WebsiteContent } from './WebsiteAnalyzer';
import { BusinessClassification } from './BusinessClassifier';
import { logger } from '../../../utils/logger';

export interface BrandVoiceProfile {
  personality: {
    primary: BrandPersonality;
    secondary: BrandPersonality[];
    traits: string[];
    description: string;
  };
  tone: {
    formal: number; // 0-100 scale
    friendly: number;
    professional: number;
    casual: number;
    authoritative: number;
    empathetic: number;
    playful: number;
    serious: number;
    dominant: string; // The highest scoring tone
    description: string;
  };
  messaging: {
    valueProposition: string;
    keyMessages: string[];
    taglines: string[];
    callsToAction: string[];
    emotionalTriggers: string[];
    painPoints: string[];
    benefits: string[];
  };
  communication: {
    vocabulary: {
      complexity: 'simple' | 'moderate' | 'complex' | 'technical';
      industry_jargon: number; // 0-100 scale
      common_words: string[];
      unique_phrases: string[];
    };
    sentence_structure: {
      average_length: 'short' | 'medium' | 'long';
      complexity: 'simple' | 'compound' | 'complex';
      style: 'direct' | 'descriptive' | 'persuasive' | 'informative';
    };
    emotional_language: {
      sentiment: 'positive' | 'neutral' | 'negative';
      emotion_words: string[];
      intensity: 'low' | 'medium' | 'high';
    };
  };
  audience_alignment: {
    target_match: number; // 0-100 scale
    demographic_fit: {
      age_appropriate: boolean;
      education_level: 'basic' | 'intermediate' | 'advanced';
      cultural_sensitivity: number; // 0-100 scale
    };
    channel_optimization: {
      platform: string;
      suitability: number; // 0-100 scale
      recommendations: string[];
    }[];
  };
  brand_consistency: {
    score: number; // 0-100 scale
    strengths: string[];
    inconsistencies: string[];
    improvement_areas: string[];
  };
  competitive_positioning: {
    differentiation: string[];
    similar_brands: string[];
    unique_elements: string[];
    positioning_statement: string;
  };
  content_recommendations: {
    headlines: string[];
    ad_copy_styles: string[];
    content_themes: string[];
    avoid_phrases: string[];
    power_words: string[];
  };
  confidenceScore: number;
}

export type BrandPersonality = 
  | 'Sincere' | 'Excitement' | 'Competence' | 'Sophistication' | 'Ruggedness'
  | 'Innovative' | 'Trustworthy' | 'Friendly' | 'Bold' | 'Elegant'
  | 'Reliable' | 'Creative' | 'Professional' | 'Approachable' | 'Premium';

export interface BrandVoiceAnalysisOptions {
  includeCompetitiveAnalysis?: boolean;
  focusAreas?: ('personality' | 'tone' | 'messaging' | 'communication' | 'audience')[];
  analysisDepth?: 'basic' | 'standard' | 'comprehensive';
  platformOptimization?: string[];
}

export class BrandVoiceAnalyzer {
  private personalityFrameworks = {
    // Aaker's Brand Personality Framework
    aaker: {
      'Sincere': {
        traits: ['honest', 'genuine', 'cheerful', 'down-to-earth', 'family-oriented'],
        keywords: ['authentic', 'real', 'honest', 'family', 'traditional', 'wholesome']
      },
      'Excitement': {
        traits: ['daring', 'spirited', 'imaginative', 'up-to-date', 'trendy'],
        keywords: ['exciting', 'bold', 'innovative', 'trendy', 'dynamic', 'energetic']
      },
      'Competence': {
        traits: ['reliable', 'intelligent', 'successful', 'leader', 'confident'],
        keywords: ['professional', 'expert', 'reliable', 'successful', 'intelligent', 'leader']
      },
      'Sophistication': {
        traits: ['upper-class', 'glamorous', 'charming', 'romantic', 'elegant'],
        keywords: ['luxury', 'premium', 'elegant', 'sophisticated', 'exclusive', 'refined']
      },
      'Ruggedness': {
        traits: ['outdoorsy', 'masculine', 'western', 'tough', 'strong'],
        keywords: ['tough', 'rugged', 'outdoor', 'strong', 'masculine', 'durable']
      }
    },
    // Extended personality types
    extended: {
      'Innovative': {
        traits: ['creative', 'forward-thinking', 'disruptive', 'pioneering'],
        keywords: ['innovation', 'technology', 'future', 'breakthrough', 'cutting-edge']
      },
      'Trustworthy': {
        traits: ['dependable', 'secure', 'stable', 'consistent'],
        keywords: ['trust', 'security', 'reliable', 'proven', 'established']
      },
      'Friendly': {
        traits: ['approachable', 'warm', 'welcoming', 'helpful'],
        keywords: ['friendly', 'helpful', 'support', 'community', 'together']
      },
      'Bold': {
        traits: ['confident', 'assertive', 'fearless', 'ambitious'],
        keywords: ['bold', 'confident', 'fearless', 'ambitious', 'powerful']
      },
      'Elegant': {
        traits: ['refined', 'graceful', 'tasteful', 'polished'],
        keywords: ['elegant', 'refined', 'graceful', 'beautiful', 'aesthetic']
      }
    }
  };

  private toneIndicators = {
    formal: ['therefore', 'furthermore', 'consequently', 'moreover', 'thus', 'hence'],
    friendly: ['hey', 'hi', 'thanks', 'awesome', 'great', 'love', 'enjoy'],
    professional: ['expertise', 'solution', 'optimize', 'strategic', 'comprehensive', 'efficient'],
    casual: ['yeah', 'cool', 'stuff', 'things', 'pretty', 'really', 'super'],
    authoritative: ['proven', 'expert', 'leading', 'authority', 'established', 'recognized'],
    empathetic: ['understand', 'feel', 'care', 'support', 'help', 'together', 'community'],
    playful: ['fun', 'exciting', 'amazing', 'wow', 'fantastic', 'incredible', 'awesome'],
    serious: ['important', 'critical', 'essential', 'significant', 'crucial', 'vital']
  };

  constructor() {
    logger.info('BrandVoiceAnalyzer initialized');
  }

  /**
   * Analyze brand voice from website content
   */
  public async analyzeBrandVoice(
    websiteContent: WebsiteContent,
    businessClassification: BusinessClassification,
    options: BrandVoiceAnalysisOptions = {}
  ): Promise<BrandVoiceProfile> {
    const startTime = Date.now();
    
    logger.info('Starting brand voice analysis');

    try {
      // Set default options
      const analysisOptions = {
        includeCompetitiveAnalysis: options.includeCompetitiveAnalysis ?? true,
        focusAreas: options.focusAreas ?? ['personality', 'tone', 'messaging', 'communication'],
        analysisDepth: options.analysisDepth ?? 'standard',
        platformOptimization: options.platformOptimization ?? ['Facebook', 'Google Ads', 'LinkedIn']
      };

      // Prepare content for analysis
      const analysisContent = this.prepareContentForAnalysis(websiteContent);
      
      // Analyze brand personality
      const personality = await this.analyzeBrandPersonality(analysisContent, businessClassification);
      
      // Analyze tone of voice
      const tone = this.analyzeToneOfVoice(analysisContent);
      
      // Extract messaging elements
      const messaging = await this.analyzeMessaging(analysisContent, websiteContent);
      
      // Analyze communication style
      const communication = this.analyzeCommunicationStyle(analysisContent);
      
      // Assess audience alignment
      const audienceAlignment = await this.assessAudienceAlignment(
        analysisContent,
        businessClassification,
        analysisOptions.platformOptimization
      );
      
      // Evaluate brand consistency
      const brandConsistency = this.evaluateBrandConsistency(websiteContent, personality, tone);
      
      // Analyze competitive positioning
      const competitivePositioning = await this.analyzeCompetitivePositioning(
        personality,
        messaging,
        businessClassification,
        analysisOptions.includeCompetitiveAnalysis
      );
      
      // Generate content recommendations
      const contentRecommendations = await this.generateContentRecommendations(
        personality,
        tone,
        messaging,
        businessClassification
      );
      
      // Calculate confidence score
      const confidenceScore = this.calculateConfidenceScore(
        websiteContent,
        personality,
        tone,
        analysisOptions
      );
      
      const brandVoiceProfile: BrandVoiceProfile = {
        personality,
        tone,
        messaging,
        communication,
        audience_alignment: audienceAlignment,
        brand_consistency: brandConsistency,
        competitive_positioning: competitivePositioning,
        content_recommendations: contentRecommendations,
        confidenceScore
      };
      
      const processingTime = Date.now() - startTime;
      logger.info('Brand voice analysis completed', {
        primaryPersonality: personality.primary,
        dominantTone: tone.dominant,
        confidence: confidenceScore,
        processingTime
      });
      
      return brandVoiceProfile;
    } catch (error: any) {
      logger.error('Brand voice analysis failed:', error);
      throw new Error(`Brand voice analysis failed: ${error.message}`);
    }
  }

  private prepareContentForAnalysis(websiteContent: WebsiteContent): string {
    const parts = [
      `Title: ${websiteContent.title}`,
      `Description: ${websiteContent.description}`,
      `Main Content: ${websiteContent.content}`,
      `Navigation: ${websiteContent.metadata.navigation.join(' ')}`,
      `Buttons: ${websiteContent.metadata.buttons.join(' ')}`,
      `Headings: ${Object.values(websiteContent.metadata.headings).flat().join(' ')}`
    ];
    
    return parts.join('\n\n');
  }

  private async analyzeBrandPersonality(
    content: string,
    businessClassification: BusinessClassification
  ): Promise<BrandVoiceProfile['personality']> {
    // Rule-based personality detection
    const ruleBasedPersonality = this.detectPersonalityByRules(content);
    
    // AI-powered personality analysis
    const aiPersonality = await this.getAIPersonalityAnalysis(content, businessClassification);
    
    // Combine results
    const combinedPersonality = this.combinePersonalityResults(ruleBasedPersonality, aiPersonality);
    
    return combinedPersonality;
  }

  private detectPersonalityByRules(content: string): Partial<BrandVoiceProfile['personality']> {
    const contentLower = content.toLowerCase();
    const personalityScores: Record<BrandPersonality, number> = {} as any;
    
    // Score each personality based on keyword matches
    const allPersonalities = { ...this.personalityFrameworks.aaker, ...this.personalityFrameworks.extended };
    
    for (const [personality, data] of Object.entries(allPersonalities)) {
      let score = 0;
      
      for (const keyword of data.keywords) {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        const matches = contentLower.match(regex);
        if (matches) {
          score += matches.length;
        }
      }
      
      personalityScores[personality as BrandPersonality] = score;
    }
    
    // Get top personalities
    const sortedPersonalities = Object.entries(personalityScores)
      .sort(([, a], [, b]) => b - a)
      .filter(([, score]) => score > 0);
    
    if (sortedPersonalities.length > 0) {
      const primary = sortedPersonalities[0][0] as BrandPersonality;
      const secondary = sortedPersonalities.slice(1, 4).map(([p]) => p as BrandPersonality);
      
      return {
        primary,
        secondary,
        traits: allPersonalities[primary]?.traits || []
      };
    }
    
    return {
      primary: 'Professional' as BrandPersonality,
      secondary: [],
      traits: []
    };
  }

  private async getAIPersonalityAnalysis(
    content: string,
    businessClassification: BusinessClassification
  ): Promise<Partial<BrandVoiceProfile['personality']>> {
    const prompt = `Analyze the brand personality from this website content:

${content.substring(0, 2000)}

Business Context:
- Industry: ${businessClassification.industry}
- Business Type: ${businessClassification.businessType}
- Target Audience: ${businessClassification.targetAudience.join(', ')}

Using Aaker's Brand Personality Framework and extended personality types, identify:
1. Primary brand personality
2. Secondary personalities (up to 3)
3. Key personality traits
4. Brand personality description

Available personalities: Sincere, Excitement, Competence, Sophistication, Ruggedness, Innovative, Trustworthy, Friendly, Bold, Elegant, Reliable, Creative, Professional, Approachable, Premium

Provide response in JSON format:
{
  "primary": "personality_name",
  "secondary": ["personality1", "personality2"],
  "traits": ["trait1", "trait2", "trait3"],
  "description": "detailed description of the brand personality"
}`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 1000,
        systemPrompt: 'You are a brand strategist expert in personality analysis using established frameworks like Aaker\'s Brand Personality dimensions.'
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {};
    } catch (error) {
      logger.error('AI personality analysis failed:', error);
      return {};
    }
  }

  private combinePersonalityResults(
    ruleBasedResult: Partial<BrandVoiceProfile['personality']>,
    aiResult: Partial<BrandVoiceProfile['personality']>
  ): BrandVoiceProfile['personality'] {
    return {
      primary: aiResult.primary || ruleBasedResult.primary || 'Professional',
      secondary: aiResult.secondary || ruleBasedResult.secondary || [],
      traits: [...(aiResult.traits || []), ...(ruleBasedResult.traits || [])].slice(0, 8),
      description: aiResult.description || `A ${aiResult.primary || ruleBasedResult.primary} brand personality with ${(aiResult.traits || ruleBasedResult.traits || []).join(', ')} characteristics.`
    };
  }

  private analyzeToneOfVoice(content: string): BrandVoiceProfile['tone'] {
    const contentLower = content.toLowerCase();
    const toneScores: Record<string, number> = {};
    
    // Calculate tone scores based on indicator words
    for (const [tone, indicators] of Object.entries(this.toneIndicators)) {
      let score = 0;
      
      for (const indicator of indicators) {
        const regex = new RegExp(`\\b${indicator}\\b`, 'gi');
        const matches = contentLower.match(regex);
        if (matches) {
          score += matches.length;
        }
      }
      
      toneScores[tone] = score;
    }
    
    // Normalize scores to 0-100 scale
    const maxScore = Math.max(...Object.values(toneScores), 1);
    const normalizedScores: Record<string, number> = {};
    
    for (const [tone, score] of Object.entries(toneScores)) {
      normalizedScores[tone] = Math.round((score / maxScore) * 100);
    }
    
    // Find dominant tone
    const dominant = Object.entries(normalizedScores)
      .sort(([, a], [, b]) => b - a)[0][0];
    
    // Generate tone description
    const topTones = Object.entries(normalizedScores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .filter(([, score]) => score > 20)
      .map(([tone]) => tone);
    
    const description = `Primarily ${dominant} with ${topTones.slice(1).join(' and ')} elements`;
    
    return {
      formal: normalizedScores.formal || 0,
      friendly: normalizedScores.friendly || 0,
      professional: normalizedScores.professional || 0,
      casual: normalizedScores.casual || 0,
      authoritative: normalizedScores.authoritative || 0,
      empathetic: normalizedScores.empathetic || 0,
      playful: normalizedScores.playful || 0,
      serious: normalizedScores.serious || 0,
      dominant,
      description
    };
  }

  private async analyzeMessaging(
    content: string,
    websiteContent: WebsiteContent
  ): Promise<BrandVoiceProfile['messaging']> {
    const prompt = `Extract key messaging elements from this website content:

${content.substring(0, 2000)}

Identify and extract:
1. Value proposition (main benefit/promise)
2. Key messages (3-5 main points)
3. Potential taglines or slogans
4. Calls to action used
5. Emotional triggers (words/phrases that evoke emotion)
6. Pain points addressed
7. Benefits highlighted

Provide response in JSON format:
{
  "valueProposition": "string",
  "keyMessages": ["string"],
  "taglines": ["string"],
  "callsToAction": ["string"],
  "emotionalTriggers": ["string"],
  "painPoints": ["string"],
  "benefits": ["string"]
}`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 1500,
        systemPrompt: 'You are a messaging strategist expert in extracting key brand messages and value propositions from content.'
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback to basic extraction
      return this.extractBasicMessaging(websiteContent);
    } catch (error) {
      logger.error('AI messaging analysis failed:', error);
      return this.extractBasicMessaging(websiteContent);
    }
  }

  private extractBasicMessaging(websiteContent: WebsiteContent): BrandVoiceProfile['messaging'] {
    return {
      valueProposition: websiteContent.description || 'Quality solutions for your needs',
      keyMessages: websiteContent.metadata.headings.h2?.slice(0, 3) || [],
      taglines: [],
      callsToAction: websiteContent.metadata.buttons.filter(btn => 
        btn.toLowerCase().includes('contact') || 
        btn.toLowerCase().includes('get') ||
        btn.toLowerCase().includes('start')
      ),
      emotionalTriggers: [],
      painPoints: [],
      benefits: []
    };
  }

  private analyzeCommunicationStyle(content: string): BrandVoiceProfile['communication'] {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const words = content.toLowerCase().match(/\b\w+\b/g) || [];
    
    // Analyze vocabulary complexity
    const complexWords = words.filter(word => word.length > 8).length;
    const vocabularyComplexity = this.determineVocabularyComplexity(complexWords, words.length);
    
    // Analyze sentence structure
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.split(' ').length, 0) / sentences.length;
    const sentenceLength = avgSentenceLength < 15 ? 'short' : avgSentenceLength < 25 ? 'medium' : 'long';
    
    // Analyze emotional language
    const emotionWords = this.extractEmotionWords(words);
    const sentiment = this.analyzeSentiment(content);
    
    // Find common words and unique phrases
    const wordFreq = this.calculateWordFrequency(words);
    const commonWords = Object.entries(wordFreq)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
    
    return {
      vocabulary: {
        complexity: vocabularyComplexity,
        industry_jargon: this.calculateJargonPercentage(words),
        common_words: commonWords,
        unique_phrases: this.extractUniquePhrases(content)
      },
      sentence_structure: {
        average_length: sentenceLength,
        complexity: this.determineSentenceComplexity(sentences),
        style: this.determineWritingStyle(content)
      },
      emotional_language: {
        sentiment,
        emotion_words: emotionWords,
        intensity: emotionWords.length > 10 ? 'high' : emotionWords.length > 5 ? 'medium' : 'low'
      }
    };
  }

  private determineVocabularyComplexity(complexWords: number, totalWords: number): 'simple' | 'moderate' | 'complex' | 'technical' {
    const ratio = complexWords / totalWords;
    if (ratio < 0.1) return 'simple';
    if (ratio < 0.2) return 'moderate';
    if (ratio < 0.3) return 'complex';
    return 'technical';
  }

  private calculateJargonPercentage(words: string[]): number {
    const jargonWords = ['solution', 'optimize', 'leverage', 'synergy', 'paradigm', 'ecosystem', 'scalable', 'robust'];
    const jargonCount = words.filter(word => jargonWords.includes(word)).length;
    return Math.round((jargonCount / words.length) * 100);
  }

  private extractEmotionWords(words: string[]): string[] {
    const emotionWords = [
      'amazing', 'awesome', 'fantastic', 'incredible', 'outstanding', 'excellent',
      'love', 'passion', 'excited', 'thrilled', 'delighted', 'happy',
      'trust', 'confident', 'secure', 'reliable', 'proven', 'guaranteed',
      'innovative', 'cutting-edge', 'revolutionary', 'breakthrough', 'advanced'
    ];
    
    return words.filter(word => emotionWords.includes(word));
  }

  private analyzeSentiment(content: string): 'positive' | 'neutral' | 'negative' {
    const positiveWords = ['great', 'excellent', 'amazing', 'best', 'love', 'perfect', 'outstanding'];
    const negativeWords = ['problem', 'issue', 'difficult', 'challenge', 'struggle', 'pain', 'frustrating'];
    
    const words = content.toLowerCase().match(/\b\w+\b/g) || [];
    const positiveCount = words.filter(word => positiveWords.includes(word)).length;
    const negativeCount = words.filter(word => negativeWords.includes(word)).length;
    
    if (positiveCount > negativeCount * 1.5) return 'positive';
    if (negativeCount > positiveCount * 1.5) return 'negative';
    return 'neutral';
  }

  private calculateWordFrequency(words: string[]): Record<string, number> {
    const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should'];
    const filteredWords = words.filter(word => !stopWords.includes(word) && word.length > 3);
    
    return filteredWords.reduce((freq, word) => {
      freq[word] = (freq[word] || 0) + 1;
      return freq;
    }, {} as Record<string, number>);
  }

  private extractUniquePhrases(content: string): string[] {
    // Simple phrase extraction - look for repeated 2-3 word combinations
    const phrases = content.toLowerCase()
      .match(/\b\w+\s+\w+(?:\s+\w+)?\b/g) || [];
    
    const phraseFreq = phrases.reduce((freq, phrase) => {
      freq[phrase] = (freq[phrase] || 0) + 1;
      return freq;
    }, {} as Record<string, number>);
    
    return Object.entries(phraseFreq)
      .filter(([, count]) => count >= 2)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([phrase]) => phrase);
  }

  private determineSentenceComplexity(sentences: string[]): 'simple' | 'compound' | 'complex' {
    const avgConjunctions = sentences.reduce((sum, sentence) => {
      const conjunctions = (sentence.match(/\b(and|but|or|because|although|while|since|if|when)\b/gi) || []).length;
      return sum + conjunctions;
    }, 0) / sentences.length;
    
    if (avgConjunctions < 0.5) return 'simple';
    if (avgConjunctions < 1.5) return 'compound';
    return 'complex';
  }

  private determineWritingStyle(content: string): 'direct' | 'descriptive' | 'persuasive' | 'informative' {
    const contentLower = content.toLowerCase();
    
    const persuasiveWords = ['you', 'your', 'get', 'now', 'today', 'free', 'save', 'best', 'guaranteed'];
    const descriptiveWords = ['beautiful', 'elegant', 'sophisticated', 'detailed', 'comprehensive', 'extensive'];
    const informativeWords = ['information', 'learn', 'understand', 'knowledge', 'facts', 'data', 'research'];
    
    const persuasiveCount = persuasiveWords.filter(word => contentLower.includes(word)).length;
    const descriptiveCount = descriptiveWords.filter(word => contentLower.includes(word)).length;
    const informativeCount = informativeWords.filter(word => contentLower.includes(word)).length;
    
    const maxCount = Math.max(persuasiveCount, descriptiveCount, informativeCount);
    
    if (maxCount === persuasiveCount && persuasiveCount > 0) return 'persuasive';
    if (maxCount === descriptiveCount && descriptiveCount > 0) return 'descriptive';
    if (maxCount === informativeCount && informativeCount > 0) return 'informative';
    
    return 'direct';
  }

  private async assessAudienceAlignment(
    content: string,
    businessClassification: BusinessClassification,
    platforms: string[]
  ): Promise<BrandVoiceProfile['audience_alignment']> {
    // Calculate target match score
    const targetMatch = this.calculateTargetMatch(content, businessClassification);
    
    // Assess demographic fit
    const demographicFit = this.assessDemographicFit(content, businessClassification);
    
    // Optimize for platforms
    const channelOptimization = await this.optimizeForChannels(content, platforms);
    
    return {
      target_match: targetMatch,
      demographic_fit: demographicFit,
      channel_optimization: channelOptimization
    };
  }

  private calculateTargetMatch(content: string, businessClassification: BusinessClassification): number {
    const contentLower = content.toLowerCase();
    let matchScore = 50; // Base score
    
    // Check if content addresses target audience
    for (const audience of businessClassification.targetAudience) {
      if (contentLower.includes(audience.toLowerCase())) {
        matchScore += 10;
      }
    }
    
    // Check if content addresses pain points
    for (const painPoint of businessClassification.painPoints) {
      if (contentLower.includes(painPoint.toLowerCase())) {
        matchScore += 5;
      }
    }
    
    return Math.min(100, matchScore);
  }

  private assessDemographicFit(
    content: string,
    businessClassification: BusinessClassification
  ): BrandVoiceProfile['audience_alignment']['demographic_fit'] {
    const vocabularyComplexity = this.determineVocabularyComplexity(
      (content.match(/\b\w{8,}\b/g) || []).length,
      (content.match(/\b\w+\b/g) || []).length
    );
    
    return {
      age_appropriate: true, // Would need more sophisticated analysis
      education_level: vocabularyComplexity === 'simple' ? 'basic' : 
                      vocabularyComplexity === 'moderate' ? 'intermediate' : 'advanced',
      cultural_sensitivity: 85 // Placeholder - would need cultural analysis
    };
  }

  private async optimizeForChannels(
    content: string,
    platforms: string[]
  ): Promise<BrandVoiceProfile['audience_alignment']['channel_optimization']> {
    const optimizations: BrandVoiceProfile['audience_alignment']['channel_optimization'] = [];
    
    for (const platform of platforms) {
      const suitability = this.calculatePlatformSuitability(content, platform);
      const recommendations = this.getPlatformRecommendations(platform, suitability);
      
      optimizations.push({
        platform,
        suitability,
        recommendations
      });
    }
    
    return optimizations;
  }

  private calculatePlatformSuitability(content: string, platform: string): number {
    const contentLower = content.toLowerCase();
    
    const platformOptimizations = {
      'Facebook': {
        positive: ['community', 'share', 'connect', 'family', 'friends', 'social'],
        negative: ['technical', 'complex', 'jargon']
      },
      'LinkedIn': {
        positive: ['professional', 'business', 'career', 'industry', 'expertise'],
        negative: ['casual', 'fun', 'playful']
      },
      'Google Ads': {
        positive: ['solution', 'benefit', 'result', 'value', 'quality'],
        negative: ['vague', 'unclear']
      },
      'Instagram': {
        positive: ['visual', 'beautiful', 'lifestyle', 'experience', 'aesthetic'],
        negative: ['text-heavy', 'complex']
      }
    };
    
    const optimization = platformOptimizations[platform as keyof typeof platformOptimizations];
    if (!optimization) return 70; // Default score
    
    let score = 50;
    
    for (const word of optimization.positive) {
      if (contentLower.includes(word)) score += 5;
    }
    
    for (const word of optimization.negative) {
      if (contentLower.includes(word)) score -= 3;
    }
    
    return Math.max(0, Math.min(100, score));
  }

  private getPlatformRecommendations(platform: string, suitability: number): string[] {
    const recommendations: Record<string, string[]> = {
      'Facebook': [
        'Use conversational tone',
        'Include community-focused language',
        'Add emotional triggers',
        'Use social proof'
      ],
      'LinkedIn': [
        'Maintain professional tone',
        'Include industry terminology',
        'Focus on business benefits',
        'Use authoritative language'
      ],
      'Google Ads': [
        'Include clear value proposition',
        'Use action-oriented language',
        'Add specific benefits',
        'Include urgency indicators'
      ],
      'Instagram': [
        'Use visual language',
        'Keep copy concise',
        'Include lifestyle elements',
        'Use trending hashtags'
      ]
    };
    
    const baseRecommendations = recommendations[platform] || [];
    
    if (suitability < 60) {
      baseRecommendations.push('Adapt tone for platform audience');
      baseRecommendations.push('Simplify language and messaging');
    }
    
    return baseRecommendations;
  }

  private evaluateBrandConsistency(
    websiteContent: WebsiteContent,
    personality: BrandVoiceProfile['personality'],
    tone: BrandVoiceProfile['tone']
  ): BrandVoiceProfile['brand_consistency'] {
    let consistencyScore = 70; // Base score
    const strengths: string[] = [];
    const inconsistencies: string[] = [];
    const improvementAreas: string[] = [];
    
    // Check title and description alignment
    const titleTone = this.analyzeToneOfVoice(websiteContent.title);
    const descTone = this.analyzeToneOfVoice(websiteContent.description);
    
    if (titleTone.dominant === tone.dominant) {
      consistencyScore += 10;
      strengths.push('Consistent tone in title and main content');
    } else {
      inconsistencies.push('Title tone differs from main content');
      improvementAreas.push('Align title tone with brand voice');
    }
    
    // Check navigation consistency
    const navTone = this.analyzeToneOfVoice(websiteContent.metadata.navigation.join(' '));
    if (navTone.dominant === tone.dominant) {
      consistencyScore += 5;
      strengths.push('Navigation language aligns with brand voice');
    }
    
    // Check button language consistency
    const buttonTone = this.analyzeToneOfVoice(websiteContent.metadata.buttons.join(' '));
    if (buttonTone.dominant === tone.dominant) {
      consistencyScore += 5;
      strengths.push('Call-to-action language is consistent');
    } else {
      improvementAreas.push('Align CTA language with brand voice');
    }
    
    return {
      score: Math.min(100, consistencyScore),
      strengths,
      inconsistencies,
      improvement_areas: improvementAreas
    };
  }

  private async analyzeCompetitivePositioning(
    personality: BrandVoiceProfile['personality'],
    messaging: BrandVoiceProfile['messaging'],
    businessClassification: BusinessClassification,
    includeCompetitiveAnalysis: boolean
  ): Promise<BrandVoiceProfile['competitive_positioning']> {
    if (!includeCompetitiveAnalysis) {
      return {
        differentiation: [],
        similar_brands: [],
        unique_elements: [],
        positioning_statement: `A ${personality.primary} brand in the ${businessClassification.industry} space.`
      };
    }
    
    const prompt = `Analyze competitive positioning for this brand:

Brand Personality: ${personality.primary} (${personality.traits.join(', ')})
Value Proposition: ${messaging.valueProposition}
Industry: ${businessClassification.industry}
Business Type: ${businessClassification.businessType}

Identify:
1. Key differentiation points
2. Similar brands in the market
3. Unique brand elements
4. Positioning statement

Provide JSON response:
{
  "differentiation": ["string"],
  "similar_brands": ["string"],
  "unique_elements": ["string"],
  "positioning_statement": "string"
}`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.3,
        maxTokens: 1000,
        systemPrompt: 'You are a brand positioning expert with knowledge of competitive landscapes across industries.'
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {
        differentiation: [personality.primary + ' personality', 'Unique value proposition'],
        similar_brands: businessClassification.competitors.slice(0, 3),
        unique_elements: personality.traits.slice(0, 3),
        positioning_statement: `A ${personality.primary} ${businessClassification.businessType} that ${messaging.valueProposition.toLowerCase()}.`
      };
    } catch (error) {
      logger.error('Competitive positioning analysis failed:', error);
      return {
        differentiation: [],
        similar_brands: [],
        unique_elements: [],
        positioning_statement: `A ${personality.primary} brand in the ${businessClassification.industry} space.`
      };
    }
  }

  private async generateContentRecommendations(
    personality: BrandVoiceProfile['personality'],
    tone: BrandVoiceProfile['tone'],
    messaging: BrandVoiceProfile['messaging'],
    businessClassification: BusinessClassification
  ): Promise<BrandVoiceProfile['content_recommendations']> {
    const prompt = `Generate content recommendations for this brand:

Brand Personality: ${personality.primary} (${personality.traits.join(', ')})
Dominant Tone: ${tone.dominant}
Value Proposition: ${messaging.valueProposition}
Target Audience: ${businessClassification.targetAudience.join(', ')}

Generate:
1. 5 headline styles that match the brand voice
2. 3 ad copy styles
3. 5 content themes
4. Phrases to avoid
5. Power words that align with the brand

Provide JSON response:
{
  "headlines": ["string"],
  "ad_copy_styles": ["string"],
  "content_themes": ["string"],
  "avoid_phrases": ["string"],
  "power_words": ["string"]
}`;

    try {
      const response = await aiServiceManager.generateResponse(prompt, {
        temperature: 0.4,
        maxTokens: 1500,
        systemPrompt: 'You are a content strategist expert in creating brand-aligned content recommendations.'
      });

      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return this.generateFallbackContentRecommendations(personality, tone);
    } catch (error) {
      logger.error('Content recommendations generation failed:', error);
      return this.generateFallbackContentRecommendations(personality, tone);
    }
  }

  private generateFallbackContentRecommendations(
    personality: BrandVoiceProfile['personality'],
    tone: BrandVoiceProfile['tone']
  ): BrandVoiceProfile['content_recommendations'] {
    const personalityMap = {
      'Professional': {
        headlines: ['Expert Solutions for Your Business', 'Professional Results You Can Trust'],
        powerWords: ['expert', 'professional', 'reliable', 'proven', 'quality']
      },
      'Friendly': {
        headlines: ['We\'re Here to Help You Succeed', 'Your Success is Our Priority'],
        powerWords: ['friendly', 'helpful', 'support', 'together', 'care']
      },
      'Innovative': {
        headlines: ['Revolutionary Solutions for Modern Challenges', 'Innovation That Drives Results'],
        powerWords: ['innovative', 'cutting-edge', 'revolutionary', 'advanced', 'breakthrough']
      }
    };
    
    const personalityData = personalityMap[personality.primary as keyof typeof personalityMap] || personalityMap['Professional'];
    
    return {
      headlines: personalityData.headlines,
      ad_copy_styles: [`${tone.dominant} and ${personality.primary.toLowerCase()}`, 'Benefit-focused', 'Problem-solution'],
      content_themes: ['Value proposition', 'Customer success', 'Industry expertise', 'Problem solving', 'Innovation'],
      avoid_phrases: ['Generic claims', 'Overused superlatives', 'Vague promises'],
      power_words: personalityData.powerWords
    };
  }

  private calculateConfidenceScore(
    websiteContent: WebsiteContent,
    personality: BrandVoiceProfile['personality'],
    tone: BrandVoiceProfile['tone'],
    options: BrandVoiceAnalysisOptions
  ): number {
    let confidence = 0.5; // Base confidence
    
    // Increase confidence based on content quality
    if (websiteContent.content.length > 1000) confidence += 0.1;
    if (websiteContent.title && websiteContent.description) confidence += 0.1;
    if (websiteContent.metadata.headings.h1?.length || websiteContent.metadata.headings.h2?.length) confidence += 0.1;
    
    // Increase confidence based on personality detection
    if (personality.traits.length > 3) confidence += 0.1;
    if (personality.secondary.length > 0) confidence += 0.05;
    
    // Increase confidence based on tone clarity
    const maxToneScore = Math.max(
      tone.formal, tone.friendly, tone.professional, tone.casual,
      tone.authoritative, tone.empathetic, tone.playful, tone.serious
    );
    if (maxToneScore > 50) confidence += 0.1;
    
    // Increase confidence based on analysis depth
    if (options.analysisDepth === 'comprehensive') confidence += 0.1;
    else if (options.analysisDepth === 'standard') confidence += 0.05;
    
    return Math.min(1.0, confidence);
  }

  /**
   * Generate platform-specific brand voice adaptations
   */
  public adaptBrandVoiceForPlatform(
    brandVoice: BrandVoiceProfile,
    platform: string
  ): {
    adaptedTone: string;
    recommendedAdjustments: string[];
    contentGuidelines: string[];
    examplePhrases: string[];
  } {
    const platformAdaptations = {
      'Facebook': {
        toneAdjustment: 'More conversational and community-focused',
        adjustments: ['Increase friendly tone', 'Add community language', 'Use more emotional triggers'],
        guidelines: ['Keep posts engaging', 'Use questions to drive interaction', 'Include social proof'],
        examples: ['Join our community', 'What do you think?', 'Share your experience']
      },
      'LinkedIn': {
        toneAdjustment: 'More professional and authoritative',
        adjustments: ['Increase professional tone', 'Add industry expertise', 'Use business language'],
        guidelines: ['Focus on business value', 'Include industry insights', 'Use professional terminology'],
        examples: ['Industry-leading solutions', 'Professional expertise', 'Business transformation']
      },
      'Google Ads': {
        toneAdjustment: 'More direct and benefit-focused',
        adjustments: ['Increase directness', 'Focus on benefits', 'Add urgency'],
        guidelines: ['Clear value proposition', 'Strong call-to-action', 'Specific benefits'],
        examples: ['Get results now', 'Save time and money', 'Start your free trial']
      },
      'Instagram': {
        toneAdjustment: 'More visual and lifestyle-focused',
        adjustments: ['Increase playful tone', 'Add lifestyle elements', 'Use visual language'],
        guidelines: ['Keep copy concise', 'Use visual storytelling', 'Include lifestyle benefits'],
        examples: ['Live your best life', 'Picture perfect', 'Style meets function']
      }
    };
    
    const adaptation = platformAdaptations[platform as keyof typeof platformAdaptations] || {
      toneAdjustment: 'Maintain current brand voice',
      adjustments: ['Keep consistent tone'],
      guidelines: ['Follow brand guidelines'],
      examples: ['Brand-appropriate messaging']
    };
    
    return {
      adaptedTone: adaptation.toneAdjustment,
      recommendedAdjustments: adaptation.adjustments,
      contentGuidelines: adaptation.guidelines,
      examplePhrases: adaptation.examples
    };
  }
}

export default BrandVoiceAnalyzer;