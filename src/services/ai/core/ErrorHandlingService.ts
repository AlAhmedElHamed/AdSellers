import { logger } from '../../../utils/logger';
import { AppError } from '../../../middleware/errorHandler';
import { db as prisma } from '../../../config/database';

export interface ErrorContext {
  userId?: string;
  operation: string;
  service: string;
  originalError: Error;
  metadata?: Record<string, any>;
}

export interface FallbackStrategy {
  name: string;
  execute: () => Promise<any>;
  priority: number;
  timeout?: number;
}

export interface ErrorLog {
  id?: string;
  userId?: string;
  operationType: string;
  errorCode: string;
  errorMessage: string;
  fallbackUsed?: string;
  resolutionTime?: number;
  createdAt: Date;
}

export class ErrorHandlingService {
  private static instance: ErrorHandlingService;
  private fallbackStrategies = new Map<string, FallbackStrategy[]>();
  private errorStats = new Map<string, { count: number; lastOccurrence: Date }>();

  private constructor() {}

  static getInstance(): ErrorHandlingService {
    if (!ErrorHandlingService.instance) {
      ErrorHandlingService.instance = new ErrorHandlingService();
    }
    return ErrorHandlingService.instance;
  }

  /**
   * Register fallback strategies for specific operations
   */
  registerFallback(operation: string, strategy: FallbackStrategy): void {
    if (!this.fallbackStrategies.has(operation)) {
      this.fallbackStrategies.set(operation, []);
    }
    
    const strategies = this.fallbackStrategies.get(operation)!;
    strategies.push(strategy);
    
    // Sort by priority (higher priority first)
    strategies.sort((a, b) => b.priority - a.priority);
    
    logger.info(`Fallback strategy registered for ${operation}: ${strategy.name}`);
  }

  /**
   * Handle errors with fallback mechanisms
   */
  async handleWithFallback<T>(context: ErrorContext): Promise<T> {
    const startTime = Date.now();
    const { operation, service, originalError, userId, metadata } = context;
    
    // Log the original error
    await this.logError({
      userId,
      operationType: operation,
      errorCode: this.getErrorCode(originalError),
      errorMessage: originalError.message,
      createdAt: new Date()
    });

    // Update error statistics
    this.updateErrorStats(operation, originalError);

    // Try fallback strategies
    const strategies = this.fallbackStrategies.get(operation) || [];
    
    for (const strategy of strategies) {
      try {
        logger.info(`Attempting fallback strategy: ${strategy.name} for ${operation}`);
        
        const result = await this.executeWithTimeout(
          strategy.execute,
          strategy.timeout || 30000
        );
        
        // Log successful fallback
        const resolutionTime = Date.now() - startTime;
        await this.logError({
          userId,
          operationType: operation,
          errorCode: 'FALLBACK_SUCCESS',
          errorMessage: `Fallback strategy ${strategy.name} succeeded`,
          fallbackUsed: strategy.name,
          resolutionTime,
          createdAt: new Date()
        });
        
        logger.info(`Fallback strategy ${strategy.name} succeeded for ${operation}`, {
          resolutionTime,
          userId,
          operation
        });
        
        return result;
      } catch (fallbackError) {
        logger.warn(`Fallback strategy ${strategy.name} failed for ${operation}:`, fallbackError);
        continue;
      }
    }
    
    // All fallbacks failed
    const resolutionTime = Date.now() - startTime;
    await this.logError({
      userId,
      operationType: operation,
      errorCode: 'ALL_FALLBACKS_FAILED',
      errorMessage: `All fallback strategies failed for ${operation}`,
      resolutionTime,
      createdAt: new Date()
    });
    
    throw new AppError(
      `Operation ${operation} failed and all fallback strategies exhausted`,
      500,
      'FALLBACK_EXHAUSTED'
    );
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
   * Log error to database
   */
  private async logError(errorLog: ErrorLog): Promise<void> {
    try {
      await prisma.userActivity.create({
        data: {
          userId: errorLog.userId || 'system',
          action: 'error_log',
          resource: errorLog.operationType,
          metadata: JSON.stringify({
            errorCode: errorLog.errorCode,
            errorMessage: errorLog.errorMessage,
            fallbackUsed: errorLog.fallbackUsed,
            resolutionTime: errorLog.resolutionTime
          })
        }
      });
    } catch (dbError) {
      logger.error('Failed to log error to database:', dbError);
    }
  }

  /**
   * Update error statistics
   */
  private updateErrorStats(operation: string, error: Error): void {
    const key = `${operation}:${this.getErrorCode(error)}`;
    const current = this.errorStats.get(key) || { count: 0, lastOccurrence: new Date() };
    
    current.count++;
    current.lastOccurrence = new Date();
    
    this.errorStats.set(key, current);
  }

  /**
   * Get error code from error object
   */
  private getErrorCode(error: Error): string {
    if (error instanceof AppError) {
      return error.code || 'APP_ERROR';
    }
    
    // Handle specific error types
    if (error.name === 'TimeoutError') return 'TIMEOUT';
    if (error.name === 'NetworkError') return 'NETWORK_ERROR';
    if (error.message.includes('rate limit')) return 'RATE_LIMIT';
    if (error.message.includes('unauthorized')) return 'UNAUTHORIZED';
    if (error.message.includes('forbidden')) return 'FORBIDDEN';
    
    return error.name || 'UNKNOWN_ERROR';
  }

  /**
   * Get error statistics
   */
  getErrorStats(): Map<string, { count: number; lastOccurrence: Date }> {
    return new Map(this.errorStats);
  }

  /**
   * Clear error statistics
   */
  clearErrorStats(): void {
    this.errorStats.clear();
  }

  /**
   * Get fallback strategies for operation
   */
  getFallbackStrategies(operation: string): FallbackStrategy[] {
    return this.fallbackStrategies.get(operation) || [];
  }
}

export const errorHandlingService = ErrorHandlingService.getInstance();