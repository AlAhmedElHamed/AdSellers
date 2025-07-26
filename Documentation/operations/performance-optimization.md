# Performance Optimization Guide

This document outlines the comprehensive performance optimizations implemented in the AdSellers platform.

## Overview

The performance optimization system includes:
- **API Response Caching** with Redis
- **Database Query Optimization** with intelligent caching
- **AI Service Response Caching** to reduce API costs
- **Frontend Code Splitting** and build optimizations
- **Performance Monitoring** and metrics collection
- **Automated Database Maintenance**

## Components

### 1. Performance Optimization Service

**Location**: `src/services/PerformanceOptimizationService.ts`

Core service that provides:
- Redis-based caching with TTL support
- Database query optimization with automatic caching
- AI service response caching
- Performance metrics collection
- Cache warming and cleanup utilities

#### Key Methods:

```typescript
// Cache API responses
await performanceOptimizationService.cacheApiResponse(cacheKey, data, ttl);

// Optimize database queries with caching
const result = await performanceOptimizationService.optimizedQuery(
  cacheKey,
  () => prisma.user.findMany(),
  300 // 5 minutes TTL
);

// Cache AI service responses
await performanceOptimizationService.cacheAiResponse(prompt, response, 3600);
```

### 2. Performance Middleware

**Location**: `src/middleware/performanceMiddleware.ts`

Express middleware that provides:
- Automatic API response caching
- Performance monitoring and metrics
- User-based rate limiting
- Cache invalidation for write operations
- Performance headers injection

#### Configuration:

```typescript
app.use('/api', performanceMiddleware({
  enableCaching: true,
  cacheTTL: 300, // 5 minutes default
  enableMetrics: true,
  slowRequestThreshold: 1000, // 1 second
  rateLimitByUser: true,
  skipCacheForMethods: ['POST', 'PUT', 'DELETE', 'PATCH']
}));
```

### 3. Controller Optimizations

#### AI Controller (`src/controllers/aiController.ts`)
- **Website Analysis Caching**: 1-hour cache for `analyzeWebsite`
- **Quick Analysis Caching**: 30-minute cache for `quickAnalyze`
- Reduces AI API costs and improves response times

#### Cost Controller (`src/controllers/costController.ts`)
- **Spending Summary**: 15-minute cache
- **Usage Analytics**: 10-minute cache
- **Cost Optimizations**: 30-minute cache
- **Budget Limits**: 5-minute cache
- **Cost Alerts**: 2-minute cache
- **Cost Comparison**: 20-minute cache

### 4. Frontend Optimizations

**Location**: `frontend/vite.config.ts`

#### Build Optimizations:
- **Code Splitting**: Intelligent chunking by feature modules
- **Compression**: Terser with advanced minification
- **Asset Optimization**: Inline limits and CDN-ready URLs
- **Module Preloading**: Optimized for modern browsers

#### Chunk Strategy:
```typescript
manualChunks: {
  'vue-vendor': ['vue', 'vue-router', 'pinia'],
  'ui-framework': ['bootstrap'],
  'charts': ['chart.js', 'vue-chartjs', 'apexcharts'],
  'utils': ['lodash', 'moment', 'axios'],
  'campaign-modules': [/* campaign-related modules */],
  'lead-modules': [/* lead-related modules */],
  'integration-modules': [/* integration-related modules */],
  'admin-modules': [/* admin-related modules */]
}
```

### 5. Database Optimization Script

**Location**: `src/scripts/optimizeDatabase.ts`

Automated maintenance script that:
- Optimizes database indexes
- Analyzes table statistics
- Warms up cache with frequently accessed data
- Cleans up old data (90+ days)
- Runs VACUUM and ANALYZE (PostgreSQL)
- Generates optimization reports

#### Usage:
```bash
npm run optimize:database
npm run optimize:performance
```

## Cache Strategy

### Cache Keys

Structured cache keys for easy management:
```
api:{endpoint}:{userId}:{params_hash}
ai:{service}:{prompt_hash}
db:{table}:{query_hash}:{userId}
```

### TTL Guidelines

| Data Type | TTL | Reason |
|-----------|-----|--------|
| User Profile | 15 min | Moderate change frequency |
| AI Analysis | 1 hour | Expensive to regenerate |
| Cost Data | 5-30 min | Financial accuracy balance |
| Campaign Data | 10 min | Active management needs |
| Static Config | 1 hour | Rarely changes |

### Cache Invalidation

Automatic invalidation on:
- User profile updates
- Campaign modifications
- Cost/billing changes
- AI analysis requests
- Administrative actions

## Performance Monitoring

### Metrics Collected

- **Cache Hit Rate**: Percentage of requests served from cache
- **Database Query Time**: Average query execution time
- **Memory Usage**: Current memory consumption
- **API Response Time**: Request processing duration
- **Error Rates**: Failed requests and cache misses

### Performance Headers

Automatic headers added to responses:
```
X-Cache-Status: HIT|MISS|BYPASS
X-Response-Time: 123ms
X-Request-ID: unique-request-id
```

### Slow Query Detection

Requests exceeding 1 second threshold are:
- Logged with full context
- Tracked in metrics
- Flagged for optimization

## Optimization Reports

Generated automatically with:
- Performance metrics summary
- Database statistics
- Cache efficiency analysis
- Optimization recommendations
- Resource usage trends

**Report Location**: `logs/optimization-report-{timestamp}.json`

## Best Practices

### For Developers

1. **Use Optimized Queries**:
   ```typescript
   // Good: Use optimized query with caching
   const users = await performanceOptimizationService.optimizedQuery(
     `users:active:${teamId}`,
     () => prisma.user.findMany({ where: { teamId, active: true } }),
     300
   );
   
   // Avoid: Direct database calls for frequently accessed data
   const users = await prisma.user.findMany({ where: { teamId, active: true } });
   ```

2. **Cache Expensive Operations**:
   ```typescript
   // Cache AI responses
   const cacheKey = `ai:analysis:${websiteUrl}`;
   let analysis = await performanceOptimizationService.getApiCache(cacheKey);
   if (!analysis) {
     analysis = await aiService.analyzeWebsite(websiteUrl);
     await performanceOptimizationService.cacheApiResponse(cacheKey, analysis, 3600);
   }
   ```

3. **Invalidate Cache Appropriately**:
   ```typescript
   // After updating user data
   await performanceOptimizationService.invalidateByTags([`user:${userId}`]);
   ```

### For Operations

1. **Regular Optimization**:
   ```bash
   # Run weekly
   npm run optimize:database
   ```

2. **Monitor Performance**:
   - Check optimization reports
   - Monitor cache hit rates
   - Review slow query logs

3. **Scale Redis**:
   - Monitor memory usage
   - Configure appropriate eviction policies
   - Set up Redis clustering for high load

## Configuration

### Environment Variables

```env
# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=your_password
REDIS_DB=0

# Performance Settings
CACHE_DEFAULT_TTL=300
SLOW_QUERY_THRESHOLD=1000
ENABLE_PERFORMANCE_MONITORING=true
ENABLE_QUERY_LOGGING=true

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Redis Configuration

```typescript
// Production Redis setup
const redis = new Redis({
  host: process.env.REDIS_HOST,
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  keepAlive: 30000
});
```

## Troubleshooting

### Common Issues

1. **High Memory Usage**:
   - Check Redis memory usage
   - Review cache TTL settings
   - Run cache cleanup

2. **Low Cache Hit Rate**:
   - Review cache key strategies
   - Check TTL appropriateness
   - Verify cache warming

3. **Slow Database Queries**:
   - Run index optimization
   - Check query patterns
   - Review database statistics

### Debug Commands

```bash
# Check Redis status
redis-cli info memory

# View cache keys
redis-cli keys "api:*"

# Monitor cache operations
redis-cli monitor

# Check database performance
npm run optimize:database
```

## Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| API Response Time | < 200ms | Monitoring |
| Cache Hit Rate | > 80% | Monitoring |
| Database Query Time | < 50ms | Monitoring |
| Page Load Time | < 2s | Monitoring |
| Memory Usage | < 512MB | Monitoring |

## Future Enhancements

1. **CDN Integration**: Static asset delivery optimization
2. **Database Read Replicas**: Distribute read queries
3. **Advanced Caching**: Multi-level cache hierarchy
4. **Performance Analytics**: Real-time dashboards
5. **Auto-scaling**: Dynamic resource allocation
6. **Edge Computing**: Geographically distributed processing

## Monitoring and Alerts

Set up monitoring for:
- Cache hit rate drops below 70%
- Average response time exceeds 500ms
- Memory usage above 80%
- Database query time above 100ms
- Error rate above 1%

For production deployments, integrate with monitoring tools like:
- New Relic
- DataDog
- Prometheus + Grafana
- AWS CloudWatch