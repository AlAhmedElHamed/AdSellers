import puppeteer, { Browser, Page } from 'puppeteer';
import * as cheerio from 'cheerio';
import { config } from '../../../config/index.js';
import { logger } from '../../../utils/logger.js';

export interface WebsiteContent {
  url: string;
  title?: string;
  description?: string;
  keywords?: string;
  headings: {
    h1: string[];
    h2: string[];
    h3: string[];
  };
  bodyText: string;
  images: {
    src: string;
    alt?: string;
  }[];
  links: {
    href: string;
    text: string;
    isInternal: boolean;
  }[];
  contactInfo: {
    emails: string[];
    phones: string[];
  };
  socialLinks: string[];
  metadata: {
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    twitterCard?: string;
  };
  businessIndicators: {
    hasEcommerce: boolean;
    hasBooking: boolean;
    hasContactForm: boolean;
    hasPricing: boolean;
    hasTestimonials: boolean;
  };
  performance: {
    loadTime: number;
    contentLength: number;
    imageCount: number;
    linkCount: number;
  };
}

export interface AnalysisError {
  error: string;
  code: string;
  url: string;
  timestamp: Date;
}

export class WebsiteAnalyzer {
  private browser: Browser | null = null;
  private readonly timeout = config.ai.websiteAnalysis.timeout;
  private readonly maxContentLength = config.ai.websiteAnalysis.maxContentLength;
  private readonly userAgent = config.ai.websiteAnalysis.userAgent;

  /**
   * Initialize browser instance
   */
  private async initBrowser(): Promise<Browser> {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor'
        ],
        timeout: 60000, // Increase timeout to 60 seconds
        protocolTimeout: 60000
      });
    }
    return this.browser;
  }

  /**
   * Analyze website content
   */
  async analyzeWebsite(url: string): Promise<WebsiteContent | AnalysisError> {
    const startTime = Date.now();
    let page: Page | null = null;

    try {
      // Validate URL
      if (!this.isValidUrl(url)) {
        return {
          error: 'Invalid URL format',
          code: 'INVALID_URL',
          url,
          timestamp: new Date()
        };
      }

      // Normalize URL
      const normalizedUrl = this.normalizeUrl(url);
      
      const browser = await this.initBrowser();
      page = await browser.newPage();

      // Set user agent and viewport
      await page.setUserAgent(this.userAgent);
      await page.setViewport({ width: 1920, height: 1080 });

      // Set timeout and navigate
      await page.goto(normalizedUrl, {
        waitUntil: 'domcontentloaded',
        timeout: this.timeout
      });

      // Wait for content to load
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Get page content
      const html = await page.content();
      const loadTime = Date.now() - startTime;

      // Parse with Cheerio
      const $ = cheerio.load(html);

      // Extract all content
      const content = await this.extractContent($, normalizedUrl, loadTime);
      
      logger.info('Website analysis completed', {
        url: normalizedUrl,
        loadTime,
        contentLength: content.performance.contentLength
      });

      return content;

    } catch (error: any) {
      logger.error('Website analysis failed:', {
        url,
        error: error.message,
        stack: error.stack
      });

      return {
        error: error.message || 'Website analysis failed',
        code: this.getErrorCode(error),
        url,
        timestamp: new Date()
      };
    } finally {
      if (page) {
        await page.close();
      }
    }
  }

  /**
   * Close browser instance
   */
  async closeBrowser(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Extract all content from the page
   */
  private async extractContent(
    $: cheerio.CheerioAPI, 
    url: string, 
    loadTime: number
  ): Promise<WebsiteContent> {
    // Basic metadata
    const title = $('title').text().trim();
    const description = $('meta[name="description"]').attr('content')?.trim();
    const keywords = $('meta[name="keywords"]').attr('content')?.trim();

    // Open Graph metadata
    const ogTitle = $('meta[property="og:title"]').attr('content')?.trim();
    const ogDescription = $('meta[property="og:description"]').attr('content')?.trim();
    const ogImage = $('meta[property="og:image"]').attr('content')?.trim();
    const twitterCard = $('meta[name="twitter:card"]').attr('content')?.trim();

    // Headings
    const headings = {
      h1: this.extractTextArray($, 'h1'),
      h2: this.extractTextArray($, 'h2'),
      h3: this.extractTextArray($, 'h3')
    };

    // Body text (remove scripts, styles, etc.)
    $('script, style, nav, footer, header, aside').remove();
    const bodyText = $('body').text()
      .replace(/\s+/g, ' ')
      .trim()
      .substring(0, this.maxContentLength);

    // Images
    const images = this.extractImages($, url);

    // Links
    const links = this.extractLinks($, url);

    // Contact information
    const contactInfo = this.extractContactInfo(bodyText);

    // Social links
    const socialLinks = this.extractSocialLinks(links);

    // Business indicators
    const businessIndicators = this.detectBusinessIndicators($, bodyText);

    // Performance metrics
    const performance = {
      loadTime,
      contentLength: bodyText.length,
      imageCount: images.length,
      linkCount: links.length
    };

    return {
      url,
      title,
      description,
      keywords,
      headings,
      bodyText,
      images,
      links,
      contactInfo,
      socialLinks,
      metadata: {
        ogTitle,
        ogDescription,
        ogImage,
        twitterCard
      },
      businessIndicators,
      performance
    };
  }

  /**
   * Extract text from elements
   */
  private extractTextArray($: cheerio.CheerioAPI, selector: string): string[] {
    const texts: string[] = [];
    $(selector).each((_, element) => {
      const text = $(element).text().trim();
      if (text && text.length > 0) {
        texts.push(text);
      }
    });
    return texts;
  }

  /**
   * Extract images with metadata
   */
  private extractImages($: cheerio.CheerioAPI, baseUrl: string): { src: string; alt?: string }[] {
    const images: { src: string; alt?: string }[] = [];
    
    $('img').each((_, element) => {
      const src = $(element).attr('src');
      const alt = $(element).attr('alt');
      
      if (src) {
        const absoluteSrc = this.resolveUrl(src, baseUrl);
        images.push({ src: absoluteSrc, alt });
      }
    });
    
    return images.slice(0, 20); // Limit to first 20 images
  }

  /**
   * Extract links with metadata
   */
  private extractLinks($: cheerio.CheerioAPI, baseUrl: string): { href: string; text: string; isInternal: boolean }[] {
    const links: { href: string; text: string; isInternal: boolean }[] = [];
    const domain = new URL(baseUrl).hostname;
    
    $('a[href]').each((_, element) => {
      const href = $(element).attr('href');
      const text = $(element).text().trim();
      
      if (href && text) {
        const absoluteHref = this.resolveUrl(href, baseUrl);
        const isInternal = this.isInternalLink(absoluteHref, domain);
        
        links.push({ href: absoluteHref, text, isInternal });
      }
    });
    
    return links.slice(0, 50); // Limit to first 50 links
  }

  /**
   * Extract contact information
   */
  private extractContactInfo(text: string): { emails: string[]; phones: string[] } {
    // Email regex
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const emails = [...new Set(text.match(emailRegex) || [])];
    
    // Phone regex (various formats)
    const phoneRegex = /(?:\+?1[-. ]?)?\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})/g;
    const phones = [...new Set(text.match(phoneRegex) || [])];
    
    return { emails, phones };
  }

  /**
   * Extract social media links
   */
  private extractSocialLinks(links: { href: string; text: string; isInternal: boolean }[]): string[] {
    const socialDomains = [
      'facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com',
      'youtube.com', 'tiktok.com', 'pinterest.com', 'snapchat.com'
    ];
    
    return links
      .filter(link => socialDomains.some(domain => link.href.includes(domain)))
      .map(link => link.href)
      .slice(0, 10);
  }

  /**
   * Detect business indicators
   */
  private detectBusinessIndicators($: cheerio.CheerioAPI, text: string): {
    hasEcommerce: boolean;
    hasBooking: boolean;
    hasContactForm: boolean;
    hasPricing: boolean;
    hasTestimonials: boolean;
  } {
    const lowerText = text.toLowerCase();
    
    return {
      hasEcommerce: this.hasEcommerceIndicators($, lowerText),
      hasBooking: this.hasBookingIndicators($, lowerText),
      hasContactForm: $('form').length > 0 || lowerText.includes('contact form'),
      hasPricing: this.hasPricingIndicators(lowerText),
      hasTestimonials: this.hasTestimonialIndicators($, lowerText)
    };
  }

  /**
   * Check for e-commerce indicators
   */
  private hasEcommerceIndicators($: cheerio.CheerioAPI, text: string): boolean {
    const ecommerceKeywords = [
      'add to cart', 'shopping cart', 'checkout', 'buy now', 'shop now',
      'product', 'price', '$', 'order', 'purchase', 'payment'
    ];
    
    const hasCartButton = $('[class*="cart"], [id*="cart"], [class*="shop"], [id*="shop"]').length > 0;
    const hasEcommerceText = ecommerceKeywords.some(keyword => text.includes(keyword));
    
    return hasCartButton || hasEcommerceText;
  }

  /**
   * Check for booking indicators
   */
  private hasBookingIndicators($: cheerio.CheerioAPI, text: string): boolean {
    const bookingKeywords = [
      'book now', 'schedule', 'appointment', 'reservation', 'book appointment',
      'calendar', 'availability', 'book online'
    ];
    
    const hasBookingButton = $('[class*="book"], [id*="book"], [class*="schedule"]').length > 0;
    const hasBookingText = bookingKeywords.some(keyword => text.includes(keyword));
    
    return hasBookingButton || hasBookingText;
  }

  /**
   * Check for pricing indicators
   */
  private hasPricingIndicators(text: string): boolean {
    const pricingKeywords = [
      'pricing', 'price', 'cost', 'fee', 'rate', 'package', 'plan',
      '$', '€', '£', 'usd', 'eur', 'gbp'
    ];
    
    return pricingKeywords.some(keyword => text.includes(keyword));
  }

  /**
   * Check for testimonial indicators
   */
  private hasTestimonialIndicators($: cheerio.CheerioAPI, text: string): boolean {
    const testimonialKeywords = [
      'testimonial', 'review', 'feedback', 'customer says', 'client says',
      'what our customers', 'success story'
    ];
    
    const hasTestimonialSection = $('[class*="testimonial"], [class*="review"]').length > 0;
    const hasTestimonialText = testimonialKeywords.some(keyword => text.includes(keyword));
    
    return hasTestimonialSection || hasTestimonialText;
  }

  /**
   * Validate URL format
   */
  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Normalize URL (add protocol if missing)
   */
  private normalizeUrl(url: string): string {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  }

  /**
   * Resolve relative URLs to absolute
   */
  private resolveUrl(url: string, baseUrl: string): string {
    try {
      return new URL(url, baseUrl).href;
    } catch {
      return url;
    }
  }

  /**
   * Check if link is internal
   */
  private isInternalLink(url: string, domain: string): boolean {
    try {
      const linkDomain = new URL(url).hostname;
      return linkDomain === domain || linkDomain.endsWith(`.${domain}`);
    } catch {
      return false;
    }
  }

  /**
   * Get error code from error object
   */
  private getErrorCode(error: any): string {
    if (error.name === 'TimeoutError') return 'TIMEOUT';
    if (error.message?.includes('net::ERR_NAME_NOT_RESOLVED')) return 'DNS_ERROR';
    if (error.message?.includes('net::ERR_CONNECTION_REFUSED')) return 'CONNECTION_REFUSED';
    if (error.message?.includes('net::ERR_CERT_')) return 'SSL_ERROR';
    return 'UNKNOWN_ERROR';
  }

  /**
   * Close browser instance
   */
  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Test website accessibility
   */
  async testWebsiteAccess(url: string): Promise<{ accessible: boolean; error?: string }> {
    try {
      const browser = await this.initBrowser();
      const page = await browser.newPage();
      
      await page.goto(this.normalizeUrl(url), {
        waitUntil: 'domcontentloaded',
        timeout: 10000
      });
      
      await page.close();
      return { accessible: true };
    } catch (error: any) {
      return {
        accessible: false,
        error: error.message
      };
    }
  }
}

export const websiteAnalyzer = new WebsiteAnalyzer();

// Cleanup on process exit
process.on('exit', () => {
  websiteAnalyzer.close();
});

process.on('SIGINT', () => {
  websiteAnalyzer.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  websiteAnalyzer.close();
  process.exit(0);
});