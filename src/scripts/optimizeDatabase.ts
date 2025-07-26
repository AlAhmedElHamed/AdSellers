#!/usr/bin/env ts-node
/**
 * Database Optimization Script
 * Runs database index optimization and cache warm-up procedures
 * Usage: npm run optimize:database
 */

import { performanceOptimizationService } from '../services/PerformanceOptimizationService';
import { logger } from '../utils/logger';
import { PrismaClient } from '@prisma/client';
import { cacheService } from '../config/redis';

const prisma = new PrismaClient();

class DatabaseOptimizer {
  /**
   * Run all database optimizations
   */
  async runOptimizations(): Promise<void> {
    try {
      logger.info('Starting database optimization process...');
      
      // 1. Optimize database indexes
      await this.optimizeIndexes();
      
      // 2. Analyze database statistics
      await this.analyzeStatistics();
      
      // 3. Warm up cache
      await this.warmUpCache();
      
      // 4. Clean up old data
      await this.cleanupOldData();
      
      // 5. Vacuum and analyze (PostgreSQL specific)
      await this.vacuumAnalyze();
      
      logger.info('Database optimization completed successfully');
    } catch (error) {
      logger.error('Database optimization failed:', error);
      throw error;
    }
  }

  /**
   * Optimize database indexes
   */
  private async optimizeIndexes(): Promise<void> {
    logger.info('Optimizing database indexes...');
    await performanceOptimizationService.optimizeIndexes();
    logger.info('Database indexes optimized');
  }

  /**
   * Analyze database statistics
   */
  private async analyzeStatistics(): Promise<void> {
    try {
      logger.info('Analyzing database statistics...');
      
      // Get table statistics
      const tableStats = await this.getTableStatistics();
      
      // Log statistics
      for (const stat of tableStats) {
        logger.info(`Table ${stat.tableName}: ${stat.rowCount} rows, ${stat.sizeBytes} bytes`);
      }
      
      // Identify large tables that might need optimization
      const largeTables = tableStats.filter(stat => stat.rowCount > 10000);
      if (largeTables.length > 0) {
        logger.info('Large tables identified for monitoring:', {
          tables: largeTables.map(t => ({ name: t.tableName, rows: t.rowCount }))
        });
      }
      
      logger.info('Database statistics analysis completed');
    } catch (error) {
      logger.error('Failed to analyze database statistics:', error);
    }
  }

  /**
   * Get table statistics
   */
  private async getTableStatistics(): Promise<Array<{ tableName: string; rowCount: number; sizeBytes: number }>> {
    try {
      const result = await prisma.$queryRaw<Array<{ table_name: string; row_count: bigint; size_bytes: bigint }>>(`
        SELECT 
          schemaname,
          tablename as table_name,
          n_tup_ins + n_tup_upd + n_tup_del as row_count,
          pg_total_relation_size(schemaname||'.'||tablename) as size_bytes
        FROM pg_stat_user_tables 
        ORDER BY size_bytes DESC;
      `);
      
      return result.map(row => ({
        tableName: row.table_name,
        rowCount: Number(row.row_count),
        sizeBytes: Number(row.size_bytes)
      }));
    } catch (error) {
      logger.warn('Could not get table statistics (might not be PostgreSQL):', error);
      return [];
    }
  }

  /**
   * Warm up cache with frequently accessed data
   */
  private async warmUpCache(): Promise<void> {
    logger.info('Warming up cache...');
    await performanceOptimizationService.warmUpCache();
    logger.info('Cache warm-up completed');
  }

  /**
   * Clean up old data
   */
  private async cleanupOldData(): Promise<void> {
    try {
      logger.info('Cleaning up old data...');
      
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 90); // 90 days ago
      
      // Clean up old user activities (keep last 90 days)
      const deletedActivities = await prisma.userActivity.deleteMany({
        where: {
          createdAt: {
            lt: cutoffDate
          },
          action: {
            in: ['page_view', 'api_request', 'search']
          }
        }
      });
      
      logger.info(`Cleaned up ${deletedActivities.count} old user activities`);
      
      // Clean up old AI analysis results (keep last 30 days for non-saved analyses)
      const aiCutoffDate = new Date();
      aiCutoffDate.setDate(aiCutoffDate.getDate() - 30);
      
      const deletedAnalyses = await prisma.aiWebsiteAnalysis.deleteMany({
        where: {
          createdAt: {
            lt: aiCutoffDate
          },
          saved: false
        }
      });
      
      logger.info(`Cleaned up ${deletedAnalyses.count} old AI analyses`);
      
      // Clean up expired cache entries
      await performanceOptimizationService.cleanupCache();
      
      logger.info('Old data cleanup completed');
    } catch (error) {
      logger.error('Failed to clean up old data:', error);
    }
  }

  /**
   * Run VACUUM and ANALYZE on PostgreSQL
   */
  private async vacuumAnalyze(): Promise<void> {
    try {
      logger.info('Running VACUUM and ANALYZE...');
      
      // Run VACUUM ANALYZE on main tables
      const tables = [
        'users',
        'campaigns', 
        'leads',
        'user_activities',
        'ai_website_analyses',
        'ai_recommendations'
      ];
      
      for (const table of tables) {
        try {
          await prisma.$executeRawUnsafe(`VACUUM ANALYZE "${table}";`);
          logger.debug(`VACUUM ANALYZE completed for table: ${table}`);
        } catch (error: any) {
          if (!error.message.includes('does not exist')) {
            logger.warn(`Failed to VACUUM ANALYZE table ${table}:`, error.message);
          }
        }
      }
      
      logger.info('VACUUM and ANALYZE completed');
    } catch (error) {
      logger.warn('VACUUM and ANALYZE failed (might not be PostgreSQL):', error);
    }
  }

  /**
   * Generate optimization report
   */
  async generateOptimizationReport(): Promise<void> {
    try {
      logger.info('Generating optimization report...');
      
      const metrics = performanceOptimizationService.getMetrics();
      const tableStats = await this.getTableStatistics();
      
      const report = {
        timestamp: new Date().toISOString(),
        performance: {
          cacheHitRate: `${metrics.cacheHitRate.toFixed(2)}%`,
          averageDbQueryTime: `${metrics.databaseQueryTime.toFixed(2)}ms`,
          memoryUsage: `${metrics.memoryUsage.toFixed(2)}MB`
        },
        database: {
          totalTables: tableStats.length,
          largestTable: tableStats[0] || null,
          totalRows: tableStats.reduce((sum, stat) => sum + stat.rowCount, 0),
          totalSize: `${(tableStats.reduce((sum, stat) => sum + stat.sizeBytes, 0) / 1024 / 1024).toFixed(2)}MB`
        },
        recommendations: await this.generateRecommendations(tableStats, metrics)
      };
      
      logger.info('Optimization Report:', report);
      
      // Save report to file
      const fs = require('fs').promises;
      const path = require('path');
      const reportPath = path.join(process.cwd(), 'logs', `optimization-report-${Date.now()}.json`);
      
      await fs.mkdir(path.dirname(reportPath), { recursive: true });
      await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
      
      logger.info(`Optimization report saved to: ${reportPath}`);
    } catch (error) {
      logger.error('Failed to generate optimization report:', error);
    }
  }

  /**
   * Generate optimization recommendations
   */
  private async generateRecommendations(
    tableStats: Array<{ tableName: string; rowCount: number; sizeBytes: number }>,
    metrics: any
  ): Promise<string[]> {
    const recommendations: string[] = [];
    
    // Cache hit rate recommendations
    if (metrics.cacheHitRate < 80) {
      recommendations.push('Consider increasing cache TTL or warming up cache more frequently');
    }
    
    // Database query time recommendations
    if (metrics.databaseQueryTime > 100) {
      recommendations.push('Database queries are slow - consider adding more indexes or optimizing queries');
    }
    
    // Memory usage recommendations
    if (metrics.memoryUsage > 512) {
      recommendations.push('High memory usage detected - consider implementing memory optimization strategies');
    }
    
    // Large table recommendations
    const largeTables = tableStats.filter(stat => stat.rowCount > 100000);
    if (largeTables.length > 0) {
      recommendations.push(`Large tables detected: ${largeTables.map(t => t.tableName).join(', ')} - consider partitioning or archiving`);
    }
    
    // Database size recommendations
    const totalSizeGB = tableStats.reduce((sum, stat) => sum + stat.sizeBytes, 0) / 1024 / 1024 / 1024;
    if (totalSizeGB > 5) {
      recommendations.push('Database size is large - consider implementing data archiving strategy');
    }
    
    return recommendations;
  }

  /**
   * Cleanup resources
   */
  async cleanup(): Promise<void> {
    await performanceOptimizationService.disconnect();
    await prisma.$disconnect();
  }
}

// Main execution
async function main() {
  const optimizer = new DatabaseOptimizer();
  
  try {
    // Run optimizations
    await optimizer.runOptimizations();
    
    // Generate report
    await optimizer.generateOptimizationReport();
    
    logger.info('Database optimization script completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Database optimization script failed:', error);
    process.exit(1);
  } finally {
    await optimizer.cleanup();
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export { DatabaseOptimizer };