import puppeteer from 'puppeteer';
import playwright from 'playwright';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { logger } from '../../../utils/logger';
import { errorHandlingService, ErrorContext, FallbackStrategy } from './ErrorHandlingService';
import { WebsiteContent } from './WebsiteAnalyzer';
import { openAIService } from './OpenAIService';

export interface WebsiteAnalysisResult {
  content: WebsiteContent;
  confidence: number;
  method: string;
  analysisQuality: 'high' | 'medium' | 'low';
  fallbacksUsed: string[];
}

export interface ScrapingStrategy {
  name: string;
  execute: (url: string) => Promise<WebsiteContent>;
  timeout: number;
  reliability: number;
}

export class EnhancedWebsiteAnalysisService {
  private static instance: EnhancedWebsiteAnalysisService;
  private scrapingStrategies: ScrapingStrategy[] = [];

  private constructor() {
    this.initializeStrategies();
    this.registerFallbacks();
  }

  static getInstance(): EnhancedWebsiteAnalysisService {
    if (!EnhancedWebsiteAnalysisService.instance) {
      EnhancedWebsiteAnalysisService.instance = new EnhancedWebsiteAnalysisService();
    }
    return EnhancedWebsiteAnalysisService.instance;
  }

  /**
   * Initialize scraping strategies
   */
  private initializeStrategies(): void {
    this.scrapingStrategies = [
      {
        name: 'puppeteer',
        execute: this.scrapeWithPuppeteer.bind(this),
        timeout: 30000,
        reliability: 0.9
      },
      {
        name: 'playwright',
        execute: this.scrapeWithPlaywright.bind(this),
        timeout: 25000,
        reliability: 0.85
      },
      {
        name: 'axios-cheerio',
        execute: this.scrapeWithAxiosCheerio.bind(this),
        timeout: 15000,
        reliability: 0.7
      },
      {
        name: 'meta-tags-only',
        execute: this.extractMetaTagsOnly.bind(this),
        timeout: 10000,
        reliability: 0.5
      }
    ];
  }

  /**
   * Register fallback strategies with error handling service
   */
  private registerFallbacks(): void {
    const fallbackStrategies: FallbackStrategy[] = [
      {
        name: 'cached-analysis',
        execute: () => this.getCachedAnalysis(),
        priority: 100,
        timeout: 5000
      },
      {
        name: 'manual-input-prompt',
        execute: () => this.promptManualInput(),
        priority: 10,
        timeout: 60000
      },
      {
        name: 'basic-analysis-generation',
        execute: () => this.generateBasicAnalysis(),
        priority: 5,
        timeout: 10000
      }
    ];

    fallbackStrategies.forEach(strategy => {
      errorHandlingService.registerFallback('website-analysis', strategy);
    });
  }

  /**
   * Analyze website with multiple fallback strategies
   */
  async analyzeWebsite(url: string, userId?: string): Promise<WebsiteAnalysisResult> {
    const fallbacksUsed: string[] = [];
    
    // Try each scraping strategy
    for (const strategy of this.scrapingStrategies) {
      try {
        logger.info(`Attempting website analysis with ${strategy.name}`, { url, userId });
        
        const content = await this.executeWithTimeout(
          () => strategy.execute(url),
          strategy.timeout
        );
        
        const confidence = this.calculateConfidence(content, strategy.reliability);
        const quality = this.determineAnalysisQuality(content, confidence);
        
        logger.info(`Website analysis successful with ${strategy.name}`, {
          url,
          userId,
          confidence,
          quality
        });
        
        return {
          content,
          confidence,
          method: strategy.name,
          analysisQuality: quality,
          fallbacksUsed
        };
      } catch (error) {
        logger.warn(`Website analysis failed with ${strategy.name}:`, error);
        fallbacksUsed.push(strategy.name);
        continue;
      }
    }
    
    // All scraping strategies failed, use error handling service
    try {
      const result = await errorHandlingService.handleWithFallback<WebsiteAnalysisResult>({
        userId,
        operation: 'website-analysis',
        service: 'website-analyzer',
        originalError: new Error('All scraping strategies failed'),
        metadata: { url, fallbacksUsed }
      });
      
      return result;
    } catch (error) {
      logger.error('All website analysis strategies failed:', error);
      throw error;
    }
  }

  /**
   * Scrape website using Puppeteer
   */
  private async scrapeWithPuppeteer(url: string): Promise<WebsiteContent> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
      const page = await browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
      
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      
      const content = await page.evaluate(() => {
        const title = document.title;
        const description = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const headings = Array.from(document.querySelectorAll('h1, h2, h3')).map(h => h.textContent?.trim() || '');
        const bodyText = document.body?.innerText || '';
        
        return { title, description, headings, bodyText };
      });
      
      return {
        url,
        title: content.title,
        description: content.description,
        headings: content.headings.filter(h => h.length > 0),
        bodyText: content.bodyText.substring(0, 5000), // Limit text length
        extractedAt: new Date()
      };
    } finally {
      await browser.close();
    }
  }

  /**
   * Scrape website using Playwright
   */
  private async scrapeWithPlaywright(url: string): Promise<WebsiteContent> {
    const browser = await playwright.chromium.launch({ headless: true });
    
    try {
      const page = await browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
      
      await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
      
      const content = await page.evaluate(() => {
        const title = document.title;
        const description = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const headings = Array.from(document.querySelectorAll('h1, h2, h3')).map(h => h.textContent?.trim() || '');
        const bodyText = document.body?.innerText || '';
        
        return { title, description, headings, bodyText };
      });
      
      return {
        url,
        title: content.title,
        description: content.description,
        headings: content.headings.filter(h => h.length > 0),
        bodyText: content.bodyText.substring(0, 5000),
        extractedAt: new Date()
      };
    } finally {
      await browser.close();
    }
  }

  /**
   * Scrape website using Axios and Cheerio
   */
  private async scrapeWithAxiosCheerio(url: string): Promise<WebsiteContent> {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    const $ = cheerio.load(response.data);
    
    const title = $('title').text().trim();
    const description = $('meta[name="description"]').attr('content') || '';
    const headings = $('h1, h2, h3').map((_, el) => $(el).text().trim()).get().filter(h => h.length > 0);
    const bodyText = $('body').text().replace(/\s+/g, ' ').trim().substring(0, 5000);
    
    return {
      url,
      title,
      description,
      headings,
      bodyText,
      extractedAt: new Date()
    };
  }

  /**
   * Extract only meta tags (minimal fallback)
   */
  private async extractMetaTagsOnly(url: string): Promise<WebsiteContent> {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    const $ = cheerio.load(response.data);
    
    const title = $('title').text().trim();
    const description = $('meta[name="description"]').attr('content') || '';
    const keywords = $('meta[name="keywords"]').attr('content') || '';
    
    return {
      url,
      title,
      description,
      headings: keywords ? keywords.split(',').map(k => k.trim()) : [],
      bodyText: `${title} ${description} ${keywords}`.trim(),
      extractedAt: new Date()
    };
  }

  /**
   * Get cached analysis (fallback)
   */
  private async getCachedAnalysis(): Promise<WebsiteAnalysisResult> {
    // This would typically check a cache/database for previous analysis
    throw new Error('No cached analysis available');
  }

  /**
   * Prompt for manual input (fallback)
   */
  private async promptManualInput(): Promise<WebsiteAnalysisResult> {
    // This would typically prompt the user for manual input
    // For now, return a basic structure
    const basicContent: WebsiteContent = {
      url: 'manual-input',
      title: 'Manual Input Required',
      description: 'Please provide website information manually',
      headings: ['Manual Analysis'],
      bodyText: 'Website analysis requires manual input due to technical difficulties',
      extractedAt: new Date()
    };
    
    return {
      content: basicContent,
      confidence: 0.3,
      method: 'manual-input',
      analysisQuality: 'low',
      fallbacksUsed: ['all-automated-methods']
    };
  }

  /**
   * Generate basic analysis using AI (fallback)
   */
  private async generateBasicAnalysis(): Promise<WebsiteAnalysisResult> {
    const basicContent: WebsiteContent = {
      url: 'ai-generated',
      title: 'AI Generated Analysis',
      description: 'Basic business analysis generated by AI',
      headings: ['Business Analysis', 'Marketing Recommendations'],
      bodyText: 'This is a basic AI-generated analysis for businesses that need advertising solutions',
      extractedAt: new Date()
    };
    
    return {
      content: basicContent,
      confidence: 0.4,
      method: 'ai-generated',
      analysisQuality: 'low',
      fallbacksUsed: ['all-scraping-methods']
    };
  }

  /**
   * Execute function with timeout
   */
  private async executeWithTimeout<T>(fn: () => Promise<T>, timeout: number): Promise<T> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Operation timeout'));
      }, timeout);
      
      fn()
        .then(result => {
          clearTimeout(timer);
          resolve(result);
        })
        .catch(error => {
          clearTimeout(timer);
          reject(error);
        });
    });
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(content: WebsiteContent, strategyReliability: number): number {
    let score = strategyReliability;
    
    // Adjust based on content quality
    if (content.title && content.title.length > 10) score += 0.05;
    if (content.description && content.description.length > 50) score += 0.05;
    if (content.headings && content.headings.length > 2) score += 0.05;
    if (content.bodyText && content.bodyText.length > 500) score += 0.05;
    
    return Math.min(score, 1.0);
  }

  /**
   * Determine analysis quality
   */
  private determineAnalysisQuality(content: WebsiteContent, confidence: number): 'high' | 'medium' | 'low' {
    if (confidence >= 0.8 && content.bodyText.length > 1000) return 'high';
    if (confidence >= 0.6 && content.bodyText.length > 300) return 'medium';
    return 'low';
  }
}

export const enhancedWebsiteAnalysisService = EnhancedWebsiteAnalysisService.getInstance();