import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { AppError } from './errorHandler';
import { logger } from '../utils/logger';

/**
 * Middleware to handle validation errors from express-validator
 */
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.type === 'field' ? (error as any).path : 'unknown',
      message: error.msg,
      value: error.type === 'field' ? (error as any).value : undefined
    }));

    logger.warn('Validation failed', {
      path: req.path,
      method: req.method,
      errors: errorMessages,
      body: req.body
    });

    const error = new AppError(
      'Validation failed',
      400,
      'VALIDATION_ERROR'
    );
    
    // Attach validation details to error
    (error as any).details = errorMessages;
    
    next(error);
    return;
  }
  
  next();
};

/**
 * Wrapper function to combine validation chains with error handling
 */
export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Run all validations
    await Promise.all(validations.map(validation => validation.run(req)));
    
    // Handle validation errors
    handleValidationErrors(req, res, next);
  };
};

/**
 * Common validation patterns
 */
export const commonValidations = {
  /**
   * Validate MongoDB ObjectId format
   */
  objectId: (field: string) => {
    return (value: string) => {
      const objectIdRegex = /^[0-9a-fA-F]{24}$/;
      if (!objectIdRegex.test(value)) {
        throw new Error(`${field} must be a valid ObjectId`);
      }
      return true;
    };
  },

  /**
   * Validate UUID format
   */
  uuid: (field: string) => {
    return (value: string) => {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(value)) {
        throw new Error(`${field} must be a valid UUID`);
      }
      return true;
    };
  },

  /**
   * Validate URL format
   */
  url: (field: string) => {
    return (value: string) => {
      try {
        new URL(value);
        return true;
      } catch {
        throw new Error(`${field} must be a valid URL`);
      }
    };
  },

  /**
   * Validate email format
   */
  email: (field: string) => {
    return (value: string) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        throw new Error(`${field} must be a valid email address`);
      }
      return true;
    };
  },

  /**
   * Validate phone number format
   */
  phone: (field: string) => {
    return (value: string) => {
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      if (!phoneRegex.test(value.replace(/[\s-()]/g, ''))) {
        throw new Error(`${field} must be a valid phone number`);
      }
      return true;
    };
  },

  /**
   * Validate date format
   */
  date: (field: string) => {
    return (value: string) => {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        throw new Error(`${field} must be a valid date`);
      }
      return true;
    };
  },

  /**
   * Validate future date
   */
  futureDate: (field: string) => {
    return (value: string) => {
      const date = new Date(value);
      const now = new Date();
      if (date <= now) {
        throw new Error(`${field} must be a future date`);
      }
      return true;
    };
  },

  /**
   * Validate past date
   */
  pastDate: (field: string) => {
    return (value: string) => {
      const date = new Date(value);
      const now = new Date();
      if (date >= now) {
        throw new Error(`${field} must be a past date`);
      }
      return true;
    };
  },

  /**
   * Validate JSON string
   */
  json: (field: string) => {
    return (value: string) => {
      try {
        JSON.parse(value);
        return true;
      } catch {
        throw new Error(`${field} must be valid JSON`);
      }
    };
  },

  /**
   * Validate array with minimum length
   */
  arrayMinLength: (field: string, minLength: number) => {
    return (value: any[]) => {
      if (!Array.isArray(value) || value.length < minLength) {
        throw new Error(`${field} must be an array with at least ${minLength} items`);
      }
      return true;
    };
  },

  /**
   * Validate array with maximum length
   */
  arrayMaxLength: (field: string, maxLength: number) => {
    return (value: any[]) => {
      if (!Array.isArray(value) || value.length > maxLength) {
        throw new Error(`${field} must be an array with at most ${maxLength} items`);
      }
      return true;
    };
  },

  /**
   * Validate enum values
   */
  enum: (field: string, allowedValues: string[]) => {
    return (value: string) => {
      if (!allowedValues.includes(value)) {
        throw new Error(`${field} must be one of: ${allowedValues.join(', ')}`);
      }
      return true;
    };
  },

  /**
   * Validate number range
   */
  numberRange: (field: string, min: number, max: number) => {
    return (value: number) => {
      if (value < min || value > max) {
        throw new Error(`${field} must be between ${min} and ${max}`);
      }
      return true;
    };
  },

  /**
   * Validate string length
   */
  stringLength: (field: string, min: number, max: number) => {
    return (value: string) => {
      if (value.length < min || value.length > max) {
        throw new Error(`${field} must be between ${min} and ${max} characters`);
      }
      return true;
    };
  },

  /**
   * Validate password strength
   */
  strongPassword: (field: string) => {
    return (value: string) => {
      const minLength = 8;
      const hasUpperCase = /[A-Z]/.test(value);
      const hasLowerCase = /[a-z]/.test(value);
      const hasNumbers = /\d/.test(value);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
      
      if (value.length < minLength) {
        throw new Error(`${field} must be at least ${minLength} characters long`);
      }
      
      if (!hasUpperCase) {
        throw new Error(`${field} must contain at least one uppercase letter`);
      }
      
      if (!hasLowerCase) {
        throw new Error(`${field} must contain at least one lowercase letter`);
      }
      
      if (!hasNumbers) {
        throw new Error(`${field} must contain at least one number`);
      }
      
      if (!hasSpecialChar) {
        throw new Error(`${field} must contain at least one special character`);
      }
      
      return true;
    };
  }
};

/**
 * Sanitization helpers
 */
export const sanitizers = {
  /**
   * Trim whitespace and convert to lowercase
   */
  normalizeEmail: (value: string) => {
    return value.trim().toLowerCase();
  },

  /**
   * Remove all non-numeric characters from phone
   */
  normalizePhone: (value: string) => {
    return value.replace(/[^\d+]/g, '');
  },

  /**
   * Trim whitespace
   */
  trim: (value: string) => {
    return value.trim();
  },

  /**
   * Convert to lowercase
   */
  toLowerCase: (value: string) => {
    return value.toLowerCase();
  },

  /**
   * Convert to uppercase
   */
  toUpperCase: (value: string) => {
    return value.toUpperCase();
  },

  /**
   * Escape HTML characters
   */
  escapeHtml: (value: string) => {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /**
   * Remove HTML tags
   */
  stripHtml: (value: string) => {
    return value.replace(/<[^>]*>/g, '');
  },

  /**
   * Normalize URL (add protocol if missing)
   */
  normalizeUrl: (value: string) => {
    if (!value.startsWith('http://') && !value.startsWith('https://')) {
      return `https://${value}`;
    }
    return value;
  }
};

export default {
  handleValidationErrors,
  validate,
  commonValidations,
  sanitizers
};