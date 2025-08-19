// Frontend configuration constants
const WEBSITE_ANALYSIS_CONFIG = {
  timeout: 30000,
  maxContentLength: 50000,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
};

// Simple console logger for frontend
const logger = {
  info: (message: string, data?: any) => console.log(`[INFO] ${message}`, data || ''),
  error: (message: string, data?: any) => console.error(`[ERROR] ${message}`, data || ''),
  warn: (message: string, data?: any) => console.warn(`[WARN] ${message}`, data || '')
};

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
  private readonly timeout = WEBSITE_ANALYSIS_CONFIG.timeout;
  private readonly maxContentLength = WEBSITE_ANALYSIS_CONFIG.maxContentLength;
  private readonly userAgent = WEBSITE_ANALYSIS_CONFIG.userAgent;

  /**
   * Analyze website content via backend API
   */
  async analyzeWebsite(url: string): Promise<WebsiteContent | AnalysisError> {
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
      
      // Call backend API for website analysis
      const response = await fetch('/api/ai/website-analysis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: normalizedUrl })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.error) {
        return {
          error: result.error,
          code: result.code || 'API_ERROR',
          url: normalizedUrl,
          timestamp: new Date()
        };
      }
      
      logger.info('Website analysis completed', {
        url: normalizedUrl,
        contentLength: result.performance?.contentLength
      });

      return result;

    } catch (error: any) {
      logger.error('Website analysis failed:', {
        url,
        error: error.message
      });

      return {
        error: error.message || 'Website analysis failed',
        code: this.getErrorCode(error),
        url,
        timestamp: new Date()
      };
    }
  }

  /**
   * Batch analyze multiple websites
   */
  async analyzeMultipleWebsites(urls: string[]): Promise<(WebsiteContent | AnalysisError)[]> {
    try {
      const response = await fetch('/api/ai/website-analysis/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const results = await response.json();
      return results;
    } catch (error: any) {
      logger.error('Batch website analysis failed:', { error: error.message });
      return urls.map(url => ({
        error: error.message || 'Batch analysis failed',
        code: 'BATCH_ERROR',
        url,
        timestamp: new Date()
      }));
    }
  }

  /**
   * Get analysis status
   */
  async getAnalysisStatus(analysisId: string): Promise<any> {
    try {
      const response = await fetch(`/api/ai/website-analysis/status/${analysisId}`);
      
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error: any) {
      logger.error('Failed to get analysis status:', { error: error.message, analysisId });
      throw error;
    }
  }

  /**
   * Simple content extraction helper (for frontend use)
   * Note: This is a basic implementation for frontend compatibility
   */
  private extractBasicContent(html: string): Partial<WebsiteContent> {
    // Create a temporary DOM element to parse HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Basic metadata
    const title = doc.querySelector('title')?.textContent?.trim() || '';
    const description = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim();
    const keywords = doc.querySelector('meta[name="keywords"]')?.getAttribute('content')?.trim();

    // Open Graph metadata
    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content')?.trim();
    const ogDescription = doc.querySelector('meta[property="og:description"]')?.getAttribute('content')?.trim();
    const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content')?.trim();
    const twitterCard = doc.querySelector('meta[name="twitter:card"]')?.getAttribute('content')?.trim();

    // Extract headings
    const h1Elements = Array.from(doc.querySelectorAll('h1')).map(el => el.textContent?.trim() || '');
    const h2Elements = Array.from(doc.querySelectorAll('h2')).map(el => el.textContent?.trim() || '');
    const h3Elements = Array.from(doc.querySelectorAll('h3')).map(el => el.textContent?.trim() || '');

    const headings = {
      h1: h1Elements,
      h2: h2Elements,
      h3: h3Elements
    };

    // Extract body text (simplified)
    const bodyText = doc.body?.textContent?.replace(/\s+/g, ' ').trim().substring(0, this.maxContentLength) || '';

    return {
      title,
      description,
      keywords,
      headings,
      bodyText,
      images: [], // Will be handled by backend
      links: [], // Will be handled by backend
      contactInfo: { emails: [], phones: [] }, // Will be handled by backend
      socialLinks: [], // Will be handled by backend
      metadata: {
        ogTitle,
        ogDescription,
        ogImage,
        twitterCard
      },
      businessIndicators: {
        hasEcommerce: false,
        hasBooking: false,
        hasContactForm: false,
        hasPricing: false,
        hasTestimonials: false
      },
      performance: {
        loadTime: 0,
        contentLength: bodyText.length,
        imageCount: 0,
        linkCount: 0
      }
    };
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
   * Test website accessibility via API
   */
  async testWebsiteAccess(url: string): Promise<{ accessible: boolean; error?: string }> {
    try {
      const response = await fetch('/api/ai/website-analysis/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: this.normalizeUrl(url) }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error: any) {
      logger.error('Error testing website access:', error);
      return {
        accessible: false,
        error: error.message
      };
    }
  }
}

export const websiteAnalyzer = new WebsiteAnalyzer();