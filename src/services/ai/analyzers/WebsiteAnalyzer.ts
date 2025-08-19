import axios from 'axios';
import * as cheerio from 'cheerio';
import { URL } from 'url';
import { logger } from '../../../utils/logger';

export interface WebsiteContent {
  title: string;
  description: string;
  content: string;
  images: string[];
  links: string[];
  metadata: {
    keywords?: string;
    author?: string;
    language?: string;
    charset?: string;
    viewport?: string;
    robots?: string;
    canonical?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    ogType?: string;
    twitterCard?: string;
    twitterTitle?: string;
    twitterDescription?: string;
    twitterImage?: string;
    schema?: any[];
    headings: {
      h1: string[];
      h2: string[];
      h3: string[];
      h4: string[];
      h5: string[];
      h6: string[];
    };
    forms: Array<{
      action?: string;
      method?: string;
      fields: string[];
    }>;
    buttons: string[];
    navigation: string[];
    footer: string[];
  };
}

export interface WebsiteAnalysisOptions {
  maxContentLength?: number;
  includeImages?: boolean;
  includeLinks?: boolean;
  followRedirects?: boolean;
  timeout?: number;
  userAgent?: string;
  extractSchema?: boolean;
  analyzeForms?: boolean;
  analyzeNavigation?: boolean;
}

export class WebsiteAnalyzer {
  private readonly defaultOptions: WebsiteAnalysisOptions = {
    maxContentLength: 50000,
    includeImages: true,
    includeLinks: true,
    followRedirects: true,
    timeout: 30000,
    userAgent: 'AdSellers-AI-Bot/1.0 (Website Analysis)',
    extractSchema: true,
    analyzeForms: true,
    analyzeNavigation: true
  };

  constructor(private options: WebsiteAnalysisOptions = {}) {
    this.options = { ...this.defaultOptions, ...options };
  }

  /**
   * Extract comprehensive content from a website
   */
  public async extractContent(
    url: string,
    options: WebsiteAnalysisOptions = {}
  ): Promise<WebsiteContent> {
    const mergedOptions = { ...this.options, ...options };
    const startTime = Date.now();

    logger.info('Starting website content extraction', { url });

    try {
      // Validate and normalize URL
      const normalizedUrl = this.normalizeUrl(url);
      
      // Fetch website content
      const html = await this.fetchWebsiteContent(normalizedUrl, mergedOptions);
      
      // Parse HTML content
      const $ = cheerio.load(html);
      
      // Extract all content components
      const content: WebsiteContent = {
        title: this.extractTitle($),
        description: this.extractDescription($),
        content: this.extractTextContent($, mergedOptions.maxContentLength!),
        images: mergedOptions.includeImages ? this.extractImages($, normalizedUrl) : [],
        links: mergedOptions.includeLinks ? this.extractLinks($, normalizedUrl) : [],
        metadata: {
          keywords: this.extractMetaContent($, 'keywords'),
          author: this.extractMetaContent($, 'author'),
          language: this.extractLanguage($),
          charset: this.extractCharset($),
          viewport: this.extractMetaContent($, 'viewport'),
          robots: this.extractMetaContent($, 'robots'),
          canonical: this.extractCanonical($),
          ogTitle: this.extractMetaProperty($, 'og:title'),
          ogDescription: this.extractMetaProperty($, 'og:description'),
          ogImage: this.extractMetaProperty($, 'og:image'),
          ogType: this.extractMetaProperty($, 'og:type'),
          twitterCard: this.extractMetaName($, 'twitter:card'),
          twitterTitle: this.extractMetaName($, 'twitter:title'),
          twitterDescription: this.extractMetaName($, 'twitter:description'),
          twitterImage: this.extractMetaName($, 'twitter:image'),
          schema: mergedOptions.extractSchema ? this.extractSchema($) : [],
          headings: this.extractHeadings($),
          forms: mergedOptions.analyzeForms ? this.extractForms($) : [],
          buttons: this.extractButtons($),
          navigation: mergedOptions.analyzeNavigation ? this.extractNavigation($) : [],
          footer: this.extractFooter($)
        }
      };

      const processingTime = Date.now() - startTime;
      logger.info('Website content extraction completed', {
        url,
        processingTime,
        contentLength: content.content.length,
        imageCount: content.images.length,
        linkCount: content.links.length
      });

      return content;
    } catch (error: any) {
      logger.error('Website content extraction failed', {
        url,
        error: error.message,
        processingTime: Date.now() - startTime
      });
      throw new Error(`Failed to extract website content: ${error.message}`);
    }
  }

  private normalizeUrl(url: string): string {
    try {
      // Add protocol if missing
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      
      const parsedUrl = new URL(url);
      return parsedUrl.toString();
    } catch (error) {
      throw new Error(`Invalid URL format: ${url}`);
    }
  }

  private async fetchWebsiteContent(
    url: string,
    options: WebsiteAnalysisOptions
  ): Promise<string> {
    try {
      const response = await axios.get(url, {
        timeout: options.timeout,
        maxRedirects: options.followRedirects ? 5 : 0,
        headers: {
          'User-Agent': options.userAgent!,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'DNT': '1',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        validateStatus: (status) => status >= 200 && status < 400
      });

      if (!response.data) {
        throw new Error('Empty response received');
      }

      return response.data;
    } catch (error: any) {
      if (error.code === 'ENOTFOUND') {
        throw new Error('Website not found or unreachable');
      } else if (error.code === 'ECONNREFUSED') {
        throw new Error('Connection refused by server');
      } else if (error.code === 'ETIMEDOUT') {
        throw new Error('Request timeout');
      } else if (error.response?.status === 403) {
        throw new Error('Access forbidden (403)');
      } else if (error.response?.status === 404) {
        throw new Error('Page not found (404)');
      } else if (error.response?.status >= 500) {
        throw new Error('Server error');
      }
      
      throw new Error(`Failed to fetch website: ${error.message}`);
    }
  }

  private extractTitle($: cheerio.CheerioAPI): string {
    // Try multiple sources for title
    const sources = [
      $('title').first().text(),
      $('meta[property="og:title"]').attr('content'),
      $('meta[name="twitter:title"]').attr('content'),
      $('h1').first().text()
    ];

    for (const title of sources) {
      if (title && title.trim().length > 0) {
        return title.trim();
      }
    }

    return 'Untitled';
  }

  private extractDescription($: cheerio.CheerioAPI): string {
    // Try multiple sources for description
    const sources = [
      $('meta[name="description"]').attr('content'),
      $('meta[property="og:description"]').attr('content'),
      $('meta[name="twitter:description"]').attr('content'),
      $('meta[itemprop="description"]').attr('content')
    ];

    for (const description of sources) {
      if (description && description.trim().length > 0) {
        return description.trim();
      }
    }

    // Fallback: extract from first paragraph
    const firstParagraph = $('p').first().text().trim();
    if (firstParagraph.length > 0) {
      return firstParagraph.substring(0, 300) + (firstParagraph.length > 300 ? '...' : '');
    }

    return '';
  }

  private extractTextContent($: cheerio.CheerioAPI, maxLength: number): string {
    // Remove unwanted elements
    $('script, style, nav, header, footer, aside, .advertisement, .ads, .social-share').remove();
    
    // Extract text from main content areas
    const contentSelectors = [
      'main',
      'article',
      '.content',
      '.main-content',
      '.post-content',
      '.entry-content',
      '#content',
      '#main',
      'body'
    ];

    let content = '';
    for (const selector of contentSelectors) {
      const element = $(selector).first();
      if (element.length > 0) {
        content = element.text();
        break;
      }
    }

    // Clean up the content
    content = content
      .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
      .replace(/\n\s*\n/g, '\n') // Remove empty lines
      .trim();

    // Truncate if necessary
    if (content.length > maxLength) {
      content = content.substring(0, maxLength) + '...';
    }

    return content;
  }

  private extractImages($: cheerio.CheerioAPI, baseUrl: string): string[] {
    const images: string[] = [];
    const seenImages = new Set<string>();

    $('img').each((_, element) => {
      const src = $(element).attr('src');
      if (src) {
        try {
          const absoluteUrl = new URL(src, baseUrl).toString();
          if (!seenImages.has(absoluteUrl)) {
            seenImages.add(absoluteUrl);
            images.push(absoluteUrl);
          }
        } catch {
          // Invalid URL, skip
        }
      }
    });

    // Also check for background images in CSS
    $('[style*="background-image"]').each((_, element) => {
      const style = $(element).attr('style');
      if (style) {
        const match = style.match(/background-image:\s*url\(['"]?([^'"\)]+)['"]?\)/);
        if (match && match[1]) {
          try {
            const absoluteUrl = new URL(match[1], baseUrl).toString();
            if (!seenImages.has(absoluteUrl)) {
              seenImages.add(absoluteUrl);
              images.push(absoluteUrl);
            }
          } catch {
            // Invalid URL, skip
          }
        }
      }
    });

    return images.slice(0, 50); // Limit to 50 images
  }

  private extractLinks($: cheerio.CheerioAPI, baseUrl: string): string[] {
    const links: string[] = [];
    const seenLinks = new Set<string>();

    $('a[href]').each((_, element) => {
      const href = $(element).attr('href');
      if (href && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
        try {
          const absoluteUrl = new URL(href, baseUrl).toString();
          if (!seenLinks.has(absoluteUrl)) {
            seenLinks.add(absoluteUrl);
            links.push(absoluteUrl);
          }
        } catch {
          // Invalid URL, skip
        }
      }
    });

    return links.slice(0, 100); // Limit to 100 links
  }

  private extractMetaContent($: cheerio.CheerioAPI, name: string): string | undefined {
    return $(`meta[name="${name}"]`).attr('content') || 
           $(`meta[name="${name.toLowerCase()}"]`).attr('content');
  }

  private extractMetaProperty($: cheerio.CheerioAPI, property: string): string | undefined {
    return $(`meta[property="${property}"]`).attr('content');
  }

  private extractMetaName($: cheerio.CheerioAPI, name: string): string | undefined {
    return $(`meta[name="${name}"]`).attr('content');
  }

  private extractLanguage($: cheerio.CheerioAPI): string | undefined {
    return $('html').attr('lang') || 
           $('meta[http-equiv="content-language"]').attr('content');
  }

  private extractCharset($: cheerio.CheerioAPI): string | undefined {
    return $('meta[charset]').attr('charset') || 
           $('meta[http-equiv="content-type"]').attr('content')?.match(/charset=([^;]+)/)?.[1];
  }

  private extractCanonical($: cheerio.CheerioAPI): string | undefined {
    return $('link[rel="canonical"]').attr('href');
  }

  private extractSchema($: cheerio.CheerioAPI): any[] {
    const schemas: any[] = [];
    
    $('script[type="application/ld+json"]').each((_, element) => {
      try {
        const content = $(element).html();
        if (content) {
          const schema = JSON.parse(content);
          schemas.push(schema);
        }
      } catch {
        // Invalid JSON, skip
      }
    });

    return schemas;
  }

  private extractHeadings($: cheerio.CheerioAPI): {
    h1: string[];
    h2: string[];
    h3: string[];
    h4: string[];
    h5: string[];
    h6: string[];
  } {
    const headings = {
      h1: [] as string[],
      h2: [] as string[],
      h3: [] as string[],
      h4: [] as string[],
      h5: [] as string[],
      h6: [] as string[]
    };

    for (let i = 1; i <= 6; i++) {
      $(`h${i}`).each((_, element) => {
        const text = $(element).text().trim();
        if (text) {
          (headings as any)[`h${i}`].push(text);
        }
      });
    }

    return headings;
  }

  private extractForms($: cheerio.CheerioAPI): Array<{
    action?: string;
    method?: string;
    fields: string[];
  }> {
    const forms: Array<{
      action?: string;
      method?: string;
      fields: string[];
    }> = [];

    $('form').each((_, element) => {
      const form = $(element);
      const fields: string[] = [];

      form.find('input, select, textarea').each((_, field) => {
        const fieldElement = $(field);
        const name = fieldElement.attr('name') || fieldElement.attr('id');
        const type = fieldElement.attr('type') || fieldElement.prop('tagName').toLowerCase();
        const placeholder = fieldElement.attr('placeholder');
        const label = fieldElement.closest('label').text() || 
                     $(`label[for="${fieldElement.attr('id')}"]`).text();

        if (name || placeholder || label) {
          fields.push(`${type}: ${name || placeholder || label}`.trim());
        }
      });

      forms.push({
        action: form.attr('action'),
        method: form.attr('method'),
        fields
      });
    });

    return forms;
  }

  private extractButtons($: cheerio.CheerioAPI): string[] {
    const buttons: string[] = [];
    const seenButtons = new Set<string>();

    $('button, input[type="button"], input[type="submit"], .btn, .button').each((_, element) => {
      const text = $(element).text().trim() || 
                  $(element).attr('value') || 
                  $(element).attr('title') || 
                  $(element).attr('aria-label');
      
      if (text && !seenButtons.has(text.toLowerCase())) {
        seenButtons.add(text.toLowerCase());
        buttons.push(text);
      }
    });

    return buttons.slice(0, 20); // Limit to 20 buttons
  }

  private extractNavigation($: cheerio.CheerioAPI): string[] {
    const navigation: string[] = [];
    const seenItems = new Set<string>();

    $('nav a, .navigation a, .menu a, .navbar a, header a').each((_, element) => {
      const text = $(element).text().trim();
      if (text && !seenItems.has(text.toLowerCase())) {
        seenItems.add(text.toLowerCase());
        navigation.push(text);
      }
    });

    return navigation.slice(0, 30); // Limit to 30 navigation items
  }

  private extractFooter($: cheerio.CheerioAPI): string[] {
    const footer: string[] = [];
    const seenItems = new Set<string>();

    $('footer a, .footer a').each((_, element) => {
      const text = $(element).text().trim();
      if (text && !seenItems.has(text.toLowerCase())) {
        seenItems.add(text.toLowerCase());
        footer.push(text);
      }
    });

    return footer.slice(0, 20); // Limit to 20 footer items
  }

  /**
   * Analyze website performance and technical aspects
   */
  public async analyzePerformance(url: string): Promise<{
    loadTime: number;
    responseSize: number;
    statusCode: number;
    headers: Record<string, string>;
    redirects: string[];
    ssl: boolean;
    mobileOptimized: boolean;
    hasSchema: boolean;
    socialMetaTags: boolean;
  }> {
    const startTime = Date.now();
    const redirects: string[] = [];
    
    try {
      const response = await axios.get(url, {
        timeout: 30000,
        maxRedirects: 5,
        validateStatus: () => true, // Accept all status codes
        transformResponse: (data) => data // Keep raw response
      });

      const loadTime = Date.now() - startTime;
      const $ = cheerio.load(response.data);

      return {
        loadTime,
        responseSize: Buffer.byteLength(response.data, 'utf8'),
        statusCode: response.status,
        headers: response.headers as Record<string, string>,
        redirects,
        ssl: url.startsWith('https://'),
        mobileOptimized: this.checkMobileOptimization($),
        hasSchema: $('script[type="application/ld+json"]').length > 0,
        socialMetaTags: this.checkSocialMetaTags($)
      };
    } catch (error: any) {
      throw new Error(`Performance analysis failed: ${error.message}`);
    }
  }

  private checkMobileOptimization($: cheerio.CheerioAPI): boolean {
    const viewport = $('meta[name="viewport"]').attr('content');
    const hasResponsiveCSS = $('link[rel="stylesheet"]').toArray().some(link => 
      $(link).attr('media')?.includes('screen') || 
      $(link).attr('href')?.includes('responsive')
    );
    
    return !!(viewport && (viewport.includes('width=device-width') || hasResponsiveCSS));
  }

  private checkSocialMetaTags($: cheerio.CheerioAPI): boolean {
    const ogTags = $('meta[property^="og:"]').length;
    const twitterTags = $('meta[name^="twitter:"]').length;
    
    return ogTags > 0 || twitterTags > 0;
  }
}

export default WebsiteAnalyzer;