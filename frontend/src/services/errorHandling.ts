import { toast } from 'sonner';

// Error types
export enum ErrorType {
  NETWORK = 'NETWORK',
  VALIDATION = 'VALIDATION',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  SERVER = 'SERVER',
  CLIENT = 'CLIENT',
  UNKNOWN = 'UNKNOWN'
}

export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

// Error interfaces
export interface AppError extends Error {
  type: ErrorType;
  severity: ErrorSeverity;
  code?: string;
  statusCode?: number;
  context?: Record<string, any>;
  timestamp: Date;
  userId?: string;
  sessionId?: string;
}

export interface ErrorLogEntry {
  id: string;
  error: AppError;
  userAgent: string;
  url: string;
  userId?: string;
  sessionId?: string;
  timestamp: Date;
  stackTrace?: string;
  context?: Record<string, any>;
}

// Error factory
export class ErrorFactory {
  static createError(
    message: string,
    type: ErrorType,
    severity: ErrorSeverity,
    options: {
      code?: string;
      statusCode?: number;
      context?: Record<string, any>;
      cause?: Error;
    } = {}
  ): AppError {
    const error = new Error(message) as AppError;
    error.type = type;
    error.severity = severity;
    error.code = options.code;
    error.statusCode = options.statusCode;
    error.context = options.context;
    error.timestamp = new Date();
    error.cause = options.cause;

    // Add user and session info if available
    error.userId = this.getCurrentUserId();
    error.sessionId = this.getSessionId();

    return error;
  }

  static fromHttpError(response: Response, message?: string): AppError {
    const statusCode = response.status;
    let type: ErrorType;
    let severity: ErrorSeverity;

    // Determine error type based on status code
    if (statusCode >= 400 && statusCode < 500) {
      if (statusCode === 401) {
        type = ErrorType.AUTHENTICATION;
        severity = ErrorSeverity.MEDIUM;
      } else if (statusCode === 403) {
        type = ErrorType.AUTHORIZATION;
        severity = ErrorSeverity.MEDIUM;
      } else if (statusCode === 422) {
        type = ErrorType.VALIDATION;
        severity = ErrorSeverity.LOW;
      } else {
        type = ErrorType.CLIENT;
        severity = ErrorSeverity.LOW;
      }
    } else if (statusCode >= 500) {
      type = ErrorType.SERVER;
      severity = ErrorSeverity.HIGH;
    } else {
      type = ErrorType.UNKNOWN;
      severity = ErrorSeverity.MEDIUM;
    }

    return this.createError(
      message || `HTTP ${statusCode}: ${response.statusText}`,
      type,
      severity,
      {
        statusCode,
        context: {
          url: response.url,
          headers: Object.fromEntries(response.headers.entries())
        }
      }
    );
  }

  static fromNetworkError(error: Error): AppError {
    return this.createError(
      'Network connection failed. Please check your internet connection.',
      ErrorType.NETWORK,
      ErrorSeverity.MEDIUM,
      {
        cause: error,
        context: {
          originalMessage: error.message
        }
      }
    );
  }

  private static getCurrentUserId(): string | undefined {
    try {
      const authData = localStorage.getItem('auth_user');
      return authData ? JSON.parse(authData).id : undefined;
    } catch {
      return undefined;
    }
  }

  private static getSessionId(): string {
    let sessionId = sessionStorage.getItem('session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem('session_id', sessionId);
    }
    return sessionId;
  }
}

// Error logger
export class ErrorLogger {
  private static logs: ErrorLogEntry[] = [];
  private static maxLogs = 100;

  static log(error: AppError): void {
    const logEntry: ErrorLogEntry = {
      id: crypto.randomUUID(),
      error,
      userAgent: navigator.userAgent,
      url: window.location.href,
      userId: error.userId,
      sessionId: error.sessionId,
      timestamp: new Date(),
      stackTrace: error.stack,
      context: error.context
    };

    // Add to local logs
    this.logs.unshift(logEntry);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // Log to console in development
    if (import.meta.env.MODE === 'development') {
      console.group(`🚨 ${error.severity} Error: ${error.type}`);
      console.error('Message:', error.message);
      console.error('Code:', error.code);
      console.error('Context:', error.context);
      console.error('Stack:', error.stack);
      console.groupEnd();
    }

    // Send to external logging service in production
    if (import.meta.env.MODE === 'production' && error.severity !== ErrorSeverity.LOW) {
      this.sendToLoggingService(logEntry).catch(console.error);
    }
  }

  static getLogs(): ErrorLogEntry[] {
    return [...this.logs];
  }

  static clearLogs(): void {
    this.logs = [];
  }

  private static async sendToLoggingService(logEntry: ErrorLogEntry): Promise<void> {
    try {
      await fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify(logEntry)
      });
    } catch (error) {
      // Silently fail - don't create infinite error loops
      console.warn('Failed to send error to logging service:', error);
    }
  }
}

// Error handler
export class ErrorHandler {
  static handle(error: Error | AppError, context?: Record<string, any>): void {
    let appError: AppError;

    // Convert regular errors to AppError
    if (!(error as AppError).type) {
      appError = ErrorFactory.createError(
        error.message,
        ErrorType.UNKNOWN,
        ErrorSeverity.MEDIUM,
        { cause: error, context }
      );
    } else {
      appError = error as AppError;
      if (context) {
        appError.context = { ...appError.context, ...context };
      }
    }

    // Log the error
    ErrorLogger.log(appError);

    // Show user notification
    this.showUserNotification(appError);

    // Handle specific error types
    this.handleSpecificError(appError);
  }

  private static showUserNotification(error: AppError): void {
    const message = this.getUserFriendlyMessage(error);

    switch (error.severity) {
      case ErrorSeverity.LOW:
        toast.info(message);
        break;
      case ErrorSeverity.MEDIUM:
        toast.warning(message);
        break;
      case ErrorSeverity.HIGH:
      case ErrorSeverity.CRITICAL:
        toast.error(message, {
          duration: 10000,
          action: {
            label: 'Report',
            onClick: () => this.reportError(error)
          }
        });
        break;
    }
  }

  private static getUserFriendlyMessage(error: AppError): string {
    switch (error.type) {
      case ErrorType.NETWORK:
        return 'Connection problem. Please check your internet and try again.';
      case ErrorType.AUTHENTICATION:
        return 'Please log in to continue.';
      case ErrorType.AUTHORIZATION:
        return 'You don\'t have permission to perform this action.';
      case ErrorType.VALIDATION:
        return error.message || 'Please check your input and try again.';
      case ErrorType.SERVER:
        return 'Server error. Our team has been notified.';
      default:
        return error.message || 'Something went wrong. Please try again.';
    }
  }

  private static handleSpecificError(error: AppError): void {
    switch (error.type) {
      case ErrorType.AUTHENTICATION:
        // Redirect to login
        window.location.href = '/login';
        break;
      case ErrorType.NETWORK:
        // Could implement retry logic
        break;
      case ErrorType.CRITICAL:
        // Could trigger emergency protocols
        break;
    }
  }

  private static reportError(error: AppError): void {
    // Open error report dialog or send to support
    console.log('Reporting error:', error);
    toast.success('Error report sent. Thank you!');
  }
}

// Global error handlers
export function setupGlobalErrorHandlers(): void {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const error = ErrorFactory.createError(
      `Unhandled Promise Rejection: ${event.reason}`,
      ErrorType.CLIENT,
      ErrorSeverity.HIGH,
      {
        context: {
          reason: event.reason,
          promise: event.promise
        }
      }
    );
    ErrorHandler.handle(error);
    event.preventDefault();
  });

  // Handle uncaught errors
  window.addEventListener('error', (event) => {
    const error = ErrorFactory.createError(
      event.message,
      ErrorType.CLIENT,
      ErrorSeverity.HIGH,
      {
        context: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          error: event.error
        }
      }
    );
    ErrorHandler.handle(error);
  });
}

// React Query error handler
export function handleQueryError(error: any): void {
  if (error?.response) {
    // HTTP error
    const appError = ErrorFactory.fromHttpError(error.response, error.message);
    ErrorHandler.handle(appError);
  } else if (error?.request) {
    // Network error
    const appError = ErrorFactory.fromNetworkError(error);
    ErrorHandler.handle(appError);
  } else {
    // Other error
    const appError = ErrorFactory.createError(
      error.message || 'An unexpected error occurred',
      ErrorType.UNKNOWN,
      ErrorSeverity.MEDIUM,
      { cause: error }
    );
    ErrorHandler.handle(appError);
  }
}

// Export singleton instance
export const errorHandler = ErrorHandler;
export const errorLogger = ErrorLogger;
export const errorFactory = ErrorFactory;