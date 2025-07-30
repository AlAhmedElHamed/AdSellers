import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { logger } from './logger';

/**
 * Middleware to validate request using Zod schemas
 * This adapter allows us to use Zod schemas with Express routes
 */
export const validateRequest = <T extends z.ZodType>(schema: T) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await schema.parseAsync(req.body);
      // Replace req.body with validated data
      req.body = result;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          value: err.path.length > 0 ? undefined : 'unknown'
        }));

        logger.warn('Validation failed', {
          path: req.path,
          method: req.method,
          errors: errorMessages,
          body: req.body
        });

        const appError = new AppError(
          'Validation failed',
          400,
          'VALIDATION_ERROR'
        );
        
        // Attach validation details to error
        (appError as any).details = errorMessages;
        
        next(appError);
        return;
      }
      
      next(error);
    }
  };
};
