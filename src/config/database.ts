import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

// Global Prisma client instance
let prisma: PrismaClient;

declare global {
  var __prisma: PrismaClient | undefined;
}

// Initialize Prisma client with proper configuration
export function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log: [
      {
        emit: 'event',
        level: 'query',
      },
      {
        emit: 'event',
        level: 'error',
      },
      {
        emit: 'event',
        level: 'info',
      },
      {
        emit: 'event',
        level: 'warn',
      },
    ],
    errorFormat: 'pretty',
  });
}

// Get or create Prisma client instance
export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    if (process.env.NODE_ENV === 'production') {
      prisma = createPrismaClient();
    } else {
      // In development, use global variable to prevent multiple instances
      if (!global.__prisma) {
        global.__prisma = createPrismaClient();
      }
      prisma = global.__prisma;
    }

    // Set up logging
    (prisma as any).$on('query', (e: any) => {
      if (process.env.NODE_ENV === 'development') {
        logger.debug('Query:', e.query);
        logger.debug('Params:', e.params);
        logger.debug('Duration:', `${e.duration}ms`);
      }
    });

    (prisma as any).$on('error', (e: any) => {
      logger.error('Database error:', e);
    });

    (prisma as any).$on('info', (e: any) => {
      logger.info('Database info:', e.message);
    });

    (prisma as any).$on('warn', (e: any) => {
      logger.warn('Database warning:', e.message);
    });
  }

  return prisma;
}

// Initialize database connection
export async function initializeDatabase(): Promise<void> {
  try {
    const client = getPrismaClient();
    
    // Test the connection
    await client.$connect();
    logger.info('Database connection established successfully');
    
    // Run any pending migrations in development
    if (process.env.NODE_ENV === 'development') {
      logger.info('Checking for pending migrations...');
      // Note: In production, migrations should be run separately
    }
    
  } catch (error) {
    logger.error('Failed to initialize database:', error);
    throw error;
  }
}

// Graceful shutdown
export async function disconnectDatabase(): Promise<void> {
  try {
    if (prisma) {
      await prisma.$disconnect();
      logger.info('Database connection closed');
    }
  } catch (error) {
    logger.error('Error disconnecting from database:', error);
  }
}

// Health check
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    const client = getPrismaClient();
    await client.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error('Database health check failed:', error);
    return false;
  }
}

// Export the client instance
export const db = getPrismaClient();
