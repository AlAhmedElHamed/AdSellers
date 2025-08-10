import { setupGlobalErrorHandlers, handleQueryError } from './errorHandling';
import { performanceMonitor } from './performanceMonitoring';
import { toast } from 'sonner';

// Global error configuration
interface ErrorConfig {
  enableGlobalHandlers: boolean;
  enablePerformanceMonitoring: boolean;
  enableQueryErrorHandling: boolean;
  enableConsoleErrorCapture: boolean;
  maxErrorsPerSession: number;
  errorReportingEndpoint?: string;
}

const defaultConfig: ErrorConfig = {
  enableGlobalHandlers: true,
  enablePerformanceMonitoring: import.meta.env.MODE === 'production',
  enableQueryErrorHandling: true,
  enableConsoleErrorCapture: import.meta.env.MODE === 'development',
  maxErrorsPerSession: 50,
  errorReportingEndpoint: '/api/errors/report',
};

class GlobalErrorManager {
  private config: ErrorConfig;
  private errorCount = 0;
  private isInitialized = false;
  private originalConsoleError: typeof console.error;
  private originalConsoleWarn: typeof console.warn;

  constructor(config: Partial<ErrorConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.originalConsoleError = console.error;
    this.originalConsoleWarn = console.warn;
  }

  // Initialize global error handling
  initialize(): void {
    if (this.isInitialized) {
      console.warn('Global error manager already initialized');
      return;
    }

    console.log('🛡️ Initializing global error handling...');

    // Setup global error handlers
    if (this.config.enableGlobalHandlers) {
      setupGlobalErrorHandlers();
      this.setupCustomErrorHandlers();
    }

    // Setup performance monitoring
    if (this.config.enablePerformanceMonitoring) {
      performanceMonitor.startMonitoring();
    }

    // Setup console error capture
    if (this.config.enableConsoleErrorCapture) {
      this.setupConsoleErrorCapture();
    }

    // Setup React Query error handling
    if (this.config.enableQueryErrorHandling) {
      this.setupQueryErrorHandling();
    }

    // Setup network error monitoring
    this.setupNetworkErrorMonitoring();

    // Setup resource loading error monitoring
    this.setupResourceErrorMonitoring();

    this.isInitialized = true;
    console.log('✅ Global error handling initialized');
  }

  // Cleanup global error handling
  cleanup(): void {
    if (!this.isInitialized) return;

    console.log('🧹 Cleaning up global error handling...');

    // Restore original console methods
    console.error = this.originalConsoleError;
    console.warn = this.originalConsoleWarn;

    // Stop performance monitoring
    if (this.config.enablePerformanceMonitoring) {
      performanceMonitor.stopMonitoring();
    }

    this.isInitialized = false;
    console.log('✅ Global error handling cleaned up');
  }

  // Get error statistics
  getErrorStats(): {
    errorCount: number;
    maxErrors: number;
    isNearLimit: boolean;
  } {
    return {
      errorCount: this.errorCount,
      maxErrors: this.config.maxErrorsPerSession,
      isNearLimit: this.errorCount > this.config.maxErrorsPerSession * 0.8,
    };
  }

  // Reset error count
  resetErrorCount(): void {
    this.errorCount = 0;
  }

  // Update configuration
  updateConfig(newConfig: Partial<ErrorConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  private setupCustomErrorHandlers(): void {
    // Handle unhandled promise rejections with more context
    window.addEventListener('unhandledrejection', (event) => {
      this.incrementErrorCount();
      
      console.error('🚨 Unhandled Promise Rejection:', {
        reason: event.reason,
        promise: event.promise,
        stack: event.reason?.stack,
        timestamp: new Date().toISOString(),
      });

      // Show user-friendly notification
      if (this.shouldShowUserNotification()) {
        toast.error('An unexpected error occurred. Please try again.');
      }

      // Prevent default browser behavior
      event.preventDefault();
    });

    // Handle uncaught JavaScript errors
    window.addEventListener('error', (event) => {
      this.incrementErrorCount();
      
      console.error('🚨 Uncaught Error:', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error,
        stack: event.error?.stack,
        timestamp: new Date().toISOString(),
      });

      // Show user-friendly notification for critical errors
      if (this.shouldShowUserNotification() && this.isCriticalError(event.error)) {
        toast.error('A critical error occurred. Please refresh the page.');
      }
    });
  }

  private setupConsoleErrorCapture(): void {
    // Capture console.error calls
    console.error = (...args: any[]) => {
      this.originalConsoleError(...args);
      
      // Log structured error data
      const errorData = {
        type: 'console.error',
        args: args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ),
        stack: new Error().stack,
        timestamp: new Date().toISOString(),
      };

      // Send to error reporting if in production
      if (import.meta.env.MODE === 'production') {
        this.reportError(errorData);
      }
    };

    // Capture console.warn calls
    console.warn = (...args: any[]) => {
      this.originalConsoleWarn(...args);
      
      // Log warnings in development
      if (import.meta.env.MODE === 'development') {
        const warningData = {
          type: 'console.warn',
          args: args.map(arg => 
            typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
          ),
          stack: new Error().stack,
          timestamp: new Date().toISOString(),
        };
        
        // Could send warnings to analytics in production
        this.reportWarning(warningData);
      }
    };
  }

  private setupQueryErrorHandling(): void {
    // This would be integrated with React Query's global error handler
    // For now, we'll set up a global fetch interceptor
    const originalFetch = window.fetch;
    
    window.fetch = async (...args: Parameters<typeof fetch>) => {
      try {
        const response = await originalFetch(...args);
        
        // Handle HTTP errors
        if (!response.ok) {
          const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
          (error as any).response = response;
          handleQueryError(error);
        }
        
        return response;
      } catch (error) {
        // Handle network errors
        handleQueryError(error);
        throw error;
      }
    };
  }

  private setupNetworkErrorMonitoring(): void {
    // Monitor online/offline status
    window.addEventListener('online', () => {
      console.log('🌐 Network connection restored');
      toast.success('Connection restored');
    });

    window.addEventListener('offline', () => {
      console.warn('🌐 Network connection lost');
      toast.warning('Connection lost. Some features may not work.');
    });

    // Monitor slow connections
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      if (connection) {
        const checkConnection = () => {
          if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
            toast.info('Slow connection detected. Loading may take longer.');
          }
        };
        
        connection.addEventListener('change', checkConnection);
        checkConnection(); // Check initial state
      }
    }
  }

  private setupResourceErrorMonitoring(): void {
    // Monitor failed resource loads (images, scripts, etc.)
    document.addEventListener('error', (event) => {
      const target = event.target as HTMLElement;
      
      if (target && target !== window) {
        const resourceError = {
          type: 'resource_error',
          tagName: target.tagName,
          src: (target as any).src || (target as any).href,
          message: 'Failed to load resource',
          timestamp: new Date().toISOString(),
        };
        
        console.warn('📦 Resource loading failed:', resourceError);
        
        // Report critical resource failures
        if (this.isCriticalResource(target)) {
          this.reportError(resourceError);
          toast.error('Failed to load critical resources. Please refresh the page.');
        }
      }
    }, true); // Use capture phase
  }

  private incrementErrorCount(): void {
    this.errorCount++;
    
    // Warn if approaching error limit
    if (this.errorCount === Math.floor(this.config.maxErrorsPerSession * 0.8)) {
      console.warn(`⚠️ Approaching error limit: ${this.errorCount}/${this.config.maxErrorsPerSession}`);
    }
    
    // Stop error handling if limit exceeded
    if (this.errorCount >= this.config.maxErrorsPerSession) {
      console.error(`🛑 Error limit exceeded: ${this.errorCount}/${this.config.maxErrorsPerSession}`);
      toast.error('Too many errors detected. Please refresh the page.');
    }
  }

  private shouldShowUserNotification(): boolean {
    // Don't spam users with notifications
    return this.errorCount < 5;
  }

  private isCriticalError(error: Error): boolean {
    if (!error) return false;
    
    const criticalPatterns = [
      'ChunkLoadError',
      'Loading chunk',
      'Script error',
      'Network Error',
      'SecurityError',
    ];
    
    return criticalPatterns.some(pattern => 
      error.message?.includes(pattern) || error.name?.includes(pattern)
    );
  }

  private isCriticalResource(element: HTMLElement): boolean {
    // Consider scripts and main stylesheets as critical
    return element.tagName === 'SCRIPT' || 
           (element.tagName === 'LINK' && (element as HTMLLinkElement).rel === 'stylesheet');
  }

  private async reportError(errorData: any): Promise<void> {
    if (!this.config.errorReportingEndpoint) return;
    
    try {
      await fetch(this.config.errorReportingEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          ...errorData,
          sessionId: sessionStorage.getItem('session_id'),
          userId: this.getCurrentUserId(),
          userAgent: navigator.userAgent,
          url: window.location.href,
        }),
      });
    } catch (error) {
      // Silently fail to avoid infinite error loops
      console.warn('Failed to report error:', error);
    }
  }

  private async reportWarning(warningData: any): Promise<void> {
    // Similar to reportError but for warnings
    // Could be sent to a different endpoint or with different priority
    if (import.meta.env.MODE === 'development') {
      console.log('📝 Warning logged:', warningData);
    }
  }

  private getCurrentUserId(): string | null {
    try {
      const authData = localStorage.getItem('auth_user');
      return authData ? JSON.parse(authData).id : null;
    } catch {
      return null;
    }
  }
}

// Export singleton instance
export const globalErrorManager = new GlobalErrorManager();

// Auto-initialize in browser environment
if (typeof window !== 'undefined') {
  // Initialize after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      globalErrorManager.initialize();
    });
  } else {
    globalErrorManager.initialize();
  }
}

// Cleanup on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    globalErrorManager.cleanup();
  });
}

export default globalErrorManager;