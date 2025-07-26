# Troubleshooting Guide

This comprehensive troubleshooting guide helps diagnose and resolve common issues in the AdSellers platform.

## 🚨 Emergency Response

### Critical Issues (P0)

**System Down / Complete Outage**

**Symptoms**:
- Application completely inaccessible
- Health checks failing
- Multiple services down

**Immediate Actions**:
1. Check AWS Service Health Dashboard
2. Verify EKS cluster status
3. Check load balancer health
4. Review CloudWatch alarms

**Diagnostic Commands**:
```bash
# Check EKS cluster status
kubectl get nodes
kubectl get pods --all-namespaces

# Check service status
kubectl get services
kubectl describe service adsellers-app

# Check ingress
kubectl get ingress
kubectl describe ingress adsellers-ingress

# Check recent events
kubectl get events --sort-by=.metadata.creationTimestamp
```

**Resolution Steps**:
1. If pods are failing: Check resource limits and node capacity
2. If database is down: Check RDS instance status
3. If Redis is down: Check ElastiCache cluster status
4. If load balancer issues: Check ALB target groups

---

### High Error Rate (P1)

**Symptoms**:
- Error rate > 1%
- Increased 5xx responses
- User complaints about failures

**Diagnostic Process**:
```bash
# Check application logs
kubectl logs -l app=adsellers-app --tail=100

# Check error patterns
kubectl logs -l app=adsellers-app | grep -i error | tail -20

# Check specific pod logs
kubectl logs adsellers-app-deployment-xxx -c adsellers-app
```

**Common Causes & Solutions**:

1. **Database Connection Issues**
   ```sql
   -- Check active connections
   SELECT count(*) FROM pg_stat_activity WHERE state = 'active';
   
   -- Check for long-running queries
   SELECT pid, now() - pg_stat_activity.query_start AS duration, query 
   FROM pg_stat_activity 
   WHERE (now() - pg_stat_activity.query_start) > interval '5 minutes';
   ```

2. **Memory Issues**
   ```bash
   # Check memory usage
   kubectl top pods
   kubectl describe pod adsellers-app-deployment-xxx
   ```

3. **External API Failures**
   ```bash
   # Check external API health
   curl -I https://graph.facebook.com/v18.0/me
   curl -I https://api.openai.com/v1/models
   ```

---

## 🔍 Application Issues

### Authentication Problems

**Issue**: Users cannot log in

**Symptoms**:
- Login attempts return 401/403 errors
- JWT token validation failures
- Session timeouts

**Diagnostic Steps**:
```bash
# Check auth service logs
kubectl logs -l app=adsellers-app | grep -i "auth\|login\|token"

# Check Redis connectivity (session storage)
kubectl exec -it adsellers-app-deployment-xxx -- redis-cli ping

# Verify JWT secret configuration
kubectl get secret adsellers-secrets -o yaml
```

**Common Solutions**:

1. **JWT Secret Mismatch**
   ```bash
   # Update JWT secret
   kubectl create secret generic adsellers-secrets \
     --from-literal=jwt-secret="new-secret-key" \
     --dry-run=client -o yaml | kubectl apply -f -
   
   # Restart pods to pick up new secret
   kubectl rollout restart deployment adsellers-app-deployment
   ```

2. **Redis Connection Issues**
   ```bash
   # Check Redis cluster status
   aws elasticache describe-cache-clusters --cache-cluster-id adsellers-redis
   
   # Test Redis connectivity
   kubectl run redis-test --image=redis:7 --rm -it -- redis-cli -h adsellers-redis.xxx.cache.amazonaws.com ping
   ```

3. **Database User Authentication**
   ```sql
   -- Check user permissions
   SELECT rolname, rolcanlogin FROM pg_roles WHERE rolname = 'adsellers_user';
   
   -- Reset user password if needed
   ALTER USER adsellers_user PASSWORD 'new_password';
   ```

---

### Campaign Creation Failures

**Issue**: Users cannot create campaigns

**Symptoms**:
- Campaign creation API returns errors
- AI recommendations not loading
- Platform connection failures

**Diagnostic Process**:
```bash
# Check campaign service logs
kubectl logs -l app=adsellers-app | grep -i "campaign\|create"

# Check AI service connectivity
kubectl exec -it adsellers-app-deployment-xxx -- curl -I https://api.openai.com/v1/models

# Check platform API connectivity
kubectl exec -it adsellers-app-deployment-xxx -- curl -I https://graph.facebook.com/v18.0/me
```

**Resolution Steps**:

1. **AI Service Issues**
   ```typescript
   // Check AI service configuration
   const aiConfig = {
     openaiApiKey: process.env.OPENAI_API_KEY,
     model: process.env.OPENAI_MODEL || 'gpt-4',
     maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 2000
   };
   
   // Verify API key is valid
   console.log('AI Config:', { ...aiConfig, openaiApiKey: '***' });
   ```

2. **Platform API Token Issues**
   ```bash
   # Check stored tokens in database
   kubectl exec -it postgres-pod -- psql -U adsellers_user -d adsellers -c \
     "SELECT platform, expires_at FROM ad_accounts WHERE user_id = 'user_id';"
   
   # Refresh expired tokens
   # This would typically be handled by the application's token refresh logic
   ```

3. **Validation Errors**
   ```typescript
   // Common validation issues
   const campaignValidation = {
     name: { required: true, minLength: 3, maxLength: 100 },
     budget: { required: true, min: 1, max: 1000000 },
     platform: { required: true, enum: ['meta', 'tiktok', 'snapchat'] },
     targeting: {
       ageMin: { min: 13, max: 65 },
       ageMax: { min: 18, max: 65 }
     }
   };
   ```

---

### Performance Issues

**Issue**: Slow response times

**Symptoms**:
- Response times > 2 seconds
- Timeouts on API calls
- Poor user experience

**Performance Diagnostics**:
```bash
# Check response times
kubectl logs -l app=adsellers-app | grep "Response time" | tail -20

# Check resource usage
kubectl top pods
kubectl top nodes

# Check database performance
kubectl exec -it postgres-pod -- psql -U adsellers_user -d adsellers -c \
  "SELECT query, mean_time, calls FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;"
```

**Optimization Steps**:

1. **Database Query Optimization**
   ```sql
   -- Identify slow queries
   SELECT query, mean_time, calls, total_time
   FROM pg_stat_statements 
   WHERE mean_time > 1000 -- queries taking > 1 second
   ORDER BY mean_time DESC;
   
   -- Check missing indexes
   SELECT schemaname, tablename, attname, n_distinct, correlation
   FROM pg_stats
   WHERE schemaname = 'public'
   AND n_distinct > 100
   AND correlation < 0.1;
   ```

2. **Redis Cache Optimization**
   ```bash
   # Check cache hit rate
   kubectl exec -it redis-pod -- redis-cli info stats | grep keyspace
   
   # Check memory usage
   kubectl exec -it redis-pod -- redis-cli info memory
   
   # Clear cache if needed
   kubectl exec -it redis-pod -- redis-cli flushdb
   ```

3. **Application Performance**
   ```typescript
   // Add performance monitoring
   const performanceMiddleware = (req, res, next) => {
     const start = Date.now();
     res.on('finish', () => {
       const duration = Date.now() - start;
       if (duration > 1000) {
         console.warn(`Slow request: ${req.method} ${req.path} - ${duration}ms`);
       }
     });
     next();
   };
   ```

---

## 🗄️ Database Issues

### Connection Pool Exhaustion

**Symptoms**:
- "Too many connections" errors
- Connection timeouts
- Application unable to connect to database

**Diagnostic Commands**:
```sql
-- Check current connections
SELECT count(*) as total_connections FROM pg_stat_activity;

-- Check connections by state
SELECT state, count(*) FROM pg_stat_activity GROUP BY state;

-- Check connections by application
SELECT application_name, count(*) FROM pg_stat_activity 
WHERE application_name IS NOT NULL GROUP BY application_name;

-- Check long-running connections
SELECT pid, usename, application_name, state, 
       now() - state_change as state_duration,
       now() - query_start as query_duration
FROM pg_stat_activity 
WHERE state != 'idle'
ORDER BY state_change;
```

**Resolution Steps**:

1. **Immediate Relief**
   ```sql
   -- Kill idle connections (be careful!)
   SELECT pg_terminate_backend(pid) 
   FROM pg_stat_activity 
   WHERE state = 'idle' 
   AND state_change < now() - interval '1 hour';
   
   -- Kill specific problematic connections
   SELECT pg_terminate_backend(12345); -- replace with actual PID
   ```

2. **Application Pool Configuration**
   ```typescript
   // Optimize connection pool settings
   const poolConfig = {
     max: 20, // Maximum number of connections
     min: 5,  // Minimum number of connections
     acquire: 30000, // Maximum time to get connection (ms)
     idle: 10000,    // Maximum time connection can be idle (ms)
     evict: 1000,    // How often to check for idle connections (ms)
     handleDisconnects: true
   };
   ```

3. **Database Configuration**
   ```sql
   -- Increase max connections (requires restart)
   ALTER SYSTEM SET max_connections = 200;
   
   -- Optimize connection settings
   ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements';
   ALTER SYSTEM SET log_connections = on;
   ALTER SYSTEM SET log_disconnections = on;
   ```

---

### Slow Query Performance

**Symptoms**:
- Database queries taking > 5 seconds
- High CPU usage on database
- Application timeouts

**Query Analysis**:
```sql
-- Enable query logging (if not already enabled)
ALTER SYSTEM SET log_min_duration_statement = 1000; -- Log queries > 1 second
SELECT pg_reload_conf();

-- Analyze slow queries
SELECT query, calls, total_time, mean_time, 
       rows, 100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
FROM pg_stat_statements 
ORDER BY total_time DESC 
LIMIT 10;

-- Check table statistics
SELECT schemaname, tablename, n_tup_ins, n_tup_upd, n_tup_del, n_live_tup, n_dead_tup
FROM pg_stat_user_tables
ORDER BY n_live_tup DESC;
```

**Optimization Strategies**:

1. **Index Optimization**
   ```sql
   -- Find missing indexes
   SELECT schemaname, tablename, attname, n_distinct, correlation
   FROM pg_stats
   WHERE schemaname = 'public'
   AND n_distinct > 100;
   
   -- Create indexes for common queries
   CREATE INDEX CONCURRENTLY idx_campaigns_user_status 
   ON campaigns(user_id, status) WHERE status IN ('active', 'paused');
   
   -- Check index usage
   SELECT schemaname, tablename, indexname, idx_tup_read, idx_tup_fetch
   FROM pg_stat_user_indexes
   ORDER BY idx_tup_read DESC;
   ```

2. **Query Rewriting**
   ```sql
   -- Before: Inefficient query
   SELECT * FROM campaigns c
   JOIN analytics a ON c.id = a.campaign_id
   WHERE c.user_id = 'user_123'
   ORDER BY a.date DESC;
   
   -- After: Optimized query
   SELECT c.id, c.name, c.status, a.impressions, a.clicks
   FROM campaigns c
   JOIN analytics a ON c.id = a.campaign_id
   WHERE c.user_id = 'user_123'
   AND c.status IN ('active', 'paused')
   ORDER BY a.date DESC
   LIMIT 100;
   ```

3. **Table Maintenance**
   ```sql
   -- Update table statistics
   ANALYZE campaigns;
   ANALYZE analytics;
   
   -- Vacuum tables to reclaim space
   VACUUM ANALYZE campaigns;
   
   -- Check for bloated tables
   SELECT schemaname, tablename, 
          pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
   FROM pg_tables 
   WHERE schemaname = 'public'
   ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
   ```

---

## 🔄 Redis Issues

### Cache Miss Rate High

**Symptoms**:
- Poor application performance
- High database load
- Increased response times

**Diagnostic Commands**:
```bash
# Check Redis stats
kubectl exec -it redis-pod -- redis-cli info stats

# Check memory usage
kubectl exec -it redis-pod -- redis-cli info memory

# Check keyspace information
kubectl exec -it redis-pod -- redis-cli info keyspace

# Monitor Redis in real-time
kubectl exec -it redis-pod -- redis-cli monitor
```

**Analysis & Solutions**:

1. **Cache Configuration**
   ```bash
   # Check current configuration
   kubectl exec -it redis-pod -- redis-cli config get maxmemory
   kubectl exec -it redis-pod -- redis-cli config get maxmemory-policy
   
   # Optimize memory settings
   kubectl exec -it redis-pod -- redis-cli config set maxmemory 2gb
   kubectl exec -it redis-pod -- redis-cli config set maxmemory-policy allkeys-lru
   ```

2. **Cache Strategy Review**
   ```typescript
   // Implement better caching strategy
   class CacheService {
     async get(key: string): Promise<any> {
       try {
         const cached = await redis.get(key);
         if (cached) {
           this.recordCacheHit(key);
           return JSON.parse(cached);
         }
         this.recordCacheMiss(key);
         return null;
       } catch (error) {
         console.error('Cache get error:', error);
         return null; // Fail gracefully
       }
     }
   
     async set(key: string, value: any, ttl: number = 3600): Promise<void> {
       try {
         await redis.setex(key, ttl, JSON.stringify(value));
       } catch (error) {
         console.error('Cache set error:', error);
         // Don't throw - caching is not critical
       }
     }
   }
   ```

3. **Cache Warming**
   ```typescript
   // Implement cache warming for critical data
   async function warmCache() {
     const criticalUsers = await db.users.findActive();
     
     for (const user of criticalUsers) {
       const campaigns = await db.campaigns.findByUserId(user.id);
       await cache.set(`user:${user.id}:campaigns`, campaigns, 1800); // 30 min TTL
     }
   }
   
   // Run cache warming on startup and periodically
   setInterval(warmCache, 15 * 60 * 1000); // Every 15 minutes
   ```

---

### Redis Memory Issues

**Symptoms**:
- Redis running out of memory
- Eviction of important keys
- Application errors related to caching

**Memory Analysis**:
```bash
# Detailed memory analysis
kubectl exec -it redis-pod -- redis-cli --bigkeys

# Check memory usage by key pattern
kubectl exec -it redis-pod -- redis-cli eval \
  "return redis.call('memory', 'usage', KEYS[1])" 1 "user:123:*"

# Find large keys
kubectl exec -it redis-pod -- redis-cli --scan --pattern "*" | \
  xargs -I {} kubectl exec -it redis-pod -- redis-cli memory usage {}
```

**Memory Optimization**:

1. **Key Expiration Strategy**
   ```typescript
   // Implement tiered TTL strategy
   const TTL_STRATEGY = {
     user_sessions: 24 * 60 * 60,      // 24 hours
     campaign_data: 6 * 60 * 60,       // 6 hours
     analytics_cache: 2 * 60 * 60,     // 2 hours
     ai_recommendations: 30 * 60,      // 30 minutes
     temporary_data: 5 * 60            // 5 minutes
   };
   
   function getTTL(keyType: string): number {
     return TTL_STRATEGY[keyType] || 3600; // Default 1 hour
   }
   ```

2. **Data Compression**
   ```typescript
   import { gzip, gunzip } from 'zlib';
   import { promisify } from 'util';
   
   const gzipAsync = promisify(gzip);
   const gunzipAsync = promisify(gunzip);
   
   class CompressedCache {
     async set(key: string, value: any, ttl: number): Promise<void> {
       const serialized = JSON.stringify(value);
       
       // Compress large values
       if (serialized.length > 1024) {
         const compressed = await gzipAsync(serialized);
         await redis.setex(`${key}:gz`, ttl, compressed.toString('base64'));
       } else {
         await redis.setex(key, ttl, serialized);
       }
     }
   
     async get(key: string): Promise<any> {
       // Try compressed version first
       const compressed = await redis.get(`${key}:gz`);
       if (compressed) {
         const decompressed = await gunzipAsync(Buffer.from(compressed, 'base64'));
         return JSON.parse(decompressed.toString());
       }
       
       // Fall back to uncompressed
       const value = await redis.get(key);
       return value ? JSON.parse(value) : null;
     }
   }
   ```

---

## 🌐 External API Issues

### Meta/Facebook API Problems

**Common Issues**:
- Rate limiting (Error 4, 17, 32)
- Token expiration (Error 190)
- Permission issues (Error 200, 10)

**Diagnostic Steps**:
```typescript
// Check API response for error details
const handleMetaAPIError = (error: any) => {
  if (error.response?.data?.error) {
    const { code, message, error_subcode } = error.response.data.error;
    
    switch (code) {
      case 4:   // Rate limit
      case 17:  // Rate limit
      case 32:  // Rate limit
        console.error('Meta API rate limit:', { code, message, error_subcode });
        return 'RATE_LIMIT';
        
      case 190: // Token expired
        console.error('Meta API token expired:', { code, message });
        return 'TOKEN_EXPIRED';
        
      case 200: // Permission error
      case 10:  // Permission error
        console.error('Meta API permission error:', { code, message });
        return 'PERMISSION_ERROR';
        
      default:
        console.error('Meta API unknown error:', { code, message, error_subcode });
        return 'UNKNOWN_ERROR';
    }
  }
};
```

**Resolution Strategies**:

1. **Rate Limit Handling**
   ```typescript
   class MetaAPIClient {
     private rateLimiter = new Map<string, number>();
     
     async makeRequest(endpoint: string, options: any) {
       const now = Date.now();
       const lastRequest = this.rateLimiter.get(endpoint) || 0;
       const timeSinceLastRequest = now - lastRequest;
       
       // Implement exponential backoff
       if (timeSinceLastRequest < 1000) {
         const delay = 1000 - timeSinceLastRequest;
         await new Promise(resolve => setTimeout(resolve, delay));
       }
       
       try {
         const response = await axios(endpoint, options);
         this.rateLimiter.set(endpoint, Date.now());
         return response;
       } catch (error) {
         if (this.isRateLimitError(error)) {
           // Exponential backoff for rate limits
           const backoffDelay = Math.min(30000, 1000 * Math.pow(2, this.getRetryCount(endpoint)));
           await new Promise(resolve => setTimeout(resolve, backoffDelay));
           return this.makeRequest(endpoint, options); // Retry
         }
         throw error;
       }
     }
   }
   ```

2. **Token Refresh Logic**
   ```typescript
   class TokenManager {
     async refreshTokenIfNeeded(userId: string, platform: string) {
       const tokenData = await db.adAccounts.findByUserAndPlatform(userId, platform);
       
       if (!tokenData || this.isTokenExpired(tokenData.expiresAt)) {
         try {
           const newToken = await this.refreshToken(tokenData.refreshToken);
           await db.adAccounts.updateToken(userId, platform, newToken);
           return newToken.accessToken;
         } catch (error) {
           console.error('Token refresh failed:', error);
           // Notify user to re-authenticate
           await this.notifyUserReauth(userId, platform);
           throw new Error('Authentication required');
         }
       }
       
       return tokenData.accessToken;
     }
   }
   ```

---

### OpenAI API Issues

**Common Problems**:
- Rate limiting
- Model unavailability
- Token limit exceeded
- API key issues

**Error Handling**:
```typescript
class OpenAIService {
  async generateRecommendations(campaignData: any, retryCount = 0): Promise<any> {
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert digital marketing advisor...'
          },
          {
            role: 'user',
            content: JSON.stringify(campaignData)
          }
        ],
        max_tokens: 2000,
        temperature: 0.7
      });
      
      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      return this.handleOpenAIError(error, campaignData, retryCount);
    }
  }
  
  private async handleOpenAIError(error: any, campaignData: any, retryCount: number) {
    const errorCode = error.response?.status;
    
    switch (errorCode) {
      case 429: // Rate limit
        if (retryCount < 3) {
          const delay = Math.pow(2, retryCount) * 1000; // Exponential backoff
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.generateRecommendations(campaignData, retryCount + 1);
        }
        break;
        
      case 503: // Service unavailable
        console.warn('OpenAI service unavailable, using fallback');
        return this.getFallbackRecommendations(campaignData);
        
      case 401: // Invalid API key
        console.error('OpenAI API key invalid');
        throw new Error('AI service configuration error');
        
      default:
        console.error('OpenAI API error:', error.message);
        return this.getFallbackRecommendations(campaignData);
    }
  }
  
  private getFallbackRecommendations(campaignData: any) {
    // Provide basic recommendations based on rules
    return {
      suggestedBudget: campaignData.budget * 1.2,
      confidence: 0.5,
      reasoning: 'Basic recommendation due to AI service unavailability',
      fallback: true
    };
  }
}
```

---

## 🚀 Deployment Issues

### Kubernetes Deployment Failures

**Common Symptoms**:
- Pods stuck in Pending state
- ImagePullBackOff errors
- CrashLoopBackOff errors
- Service unavailable

**Diagnostic Commands**:
```bash
# Check pod status
kubectl get pods -l app=adsellers-app

# Describe problematic pod
kubectl describe pod adsellers-app-deployment-xxx

# Check pod logs
kubectl logs adsellers-app-deployment-xxx --previous

# Check events
kubectl get events --sort-by=.metadata.creationTimestamp

# Check resource usage
kubectl top nodes
kubectl top pods
```

**Common Issues & Solutions**:

1. **ImagePullBackOff**
   ```bash
   # Check image exists
   docker pull your-registry/adsellers-app:latest
   
   # Check registry credentials
   kubectl get secrets
   kubectl describe secret regcred
   
   # Update image pull secret if needed
   kubectl create secret docker-registry regcred \
     --docker-server=your-registry.com \
     --docker-username=your-username \
     --docker-password=your-password \
     --docker-email=your-email@example.com
   ```

2. **Resource Constraints**
   ```yaml
   # Check and adjust resource limits
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: adsellers-app-deployment
   spec:
     template:
       spec:
         containers:
         - name: adsellers-app
           resources:
             requests:
               memory: "256Mi"
               cpu: "250m"
             limits:
               memory: "512Mi"
               cpu: "500m"
   ```

3. **Configuration Issues**
   ```bash
   # Check ConfigMap
   kubectl get configmap adsellers-config -o yaml
   
   # Check Secrets
   kubectl get secret adsellers-secrets -o yaml
   
   # Verify environment variables
   kubectl exec -it adsellers-app-deployment-xxx -- env | grep -E "DATABASE|REDIS|API"
   ```

---

### Database Migration Issues

**Symptoms**:
- Application fails to start
- Database schema mismatch errors
- Migration rollback needed

**Migration Troubleshooting**:
```bash
# Check migration status
kubectl exec -it postgres-pod -- psql -U adsellers_user -d adsellers -c \
  "SELECT * FROM migrations ORDER BY id DESC LIMIT 10;"

# Check for failed migrations
kubectl logs -l app=adsellers-app | grep -i migration

# Manual migration check
kubectl exec -it adsellers-app-deployment-xxx -- npm run migrate:status
```

**Recovery Steps**:

1. **Rollback Migration**
   ```bash
   # Rollback to previous version
   kubectl exec -it adsellers-app-deployment-xxx -- npm run migrate:down
   
   # Check database state
   kubectl exec -it postgres-pod -- psql -U adsellers_user -d adsellers -c \
     "\dt" # List tables
   ```

2. **Fix and Re-run Migration**
   ```sql
   -- Example: Fix a failed migration
   -- If migration failed due to constraint violation
   
   -- Remove problematic constraint
   ALTER TABLE campaigns DROP CONSTRAINT IF EXISTS campaigns_budget_check;
   
   -- Clean up partial migration
   DELETE FROM campaigns WHERE budget IS NULL;
   
   -- Re-run migration
   ALTER TABLE campaigns ADD CONSTRAINT campaigns_budget_check CHECK (budget > 0);
   ```

3. **Database Backup Recovery**
   ```bash
   # List available backups
   aws rds describe-db-snapshots --db-instance-identifier adsellers-db
   
   # Restore from backup if needed (last resort)
   aws rds restore-db-instance-from-db-snapshot \
     --db-instance-identifier adsellers-db-restored \
     --db-snapshot-identifier adsellers-db-snapshot-2024-01-15
   ```

---

## 📊 Monitoring & Alerting Issues

### Missing Metrics

**Symptoms**:
- Dashboards showing no data
- Alerts not firing
- Incomplete monitoring coverage

**Diagnostic Steps**:
```bash
# Check Prometheus targets
kubectl port-forward svc/prometheus-server 9090:80
# Visit http://localhost:9090/targets

# Check metric endpoints
curl http://adsellers-app-service:3000/metrics

# Check CloudWatch agent
kubectl logs -n amazon-cloudwatch cloudwatch-agent-xxx

# Verify metric collection
aws cloudwatch list-metrics --namespace "AdSellers/Application"
```

**Resolution Steps**:

1. **Fix Metric Endpoints**
   ```typescript
   // Ensure metrics endpoint is properly configured
   import { register } from 'prom-client';
   
   app.get('/metrics', async (req, res) => {
     try {
       res.set('Content-Type', register.contentType);
       res.end(await register.metrics());
     } catch (error) {
       console.error('Metrics endpoint error:', error);
       res.status(500).end('Error generating metrics');
     }
   });
   ```

2. **CloudWatch Configuration**
   ```yaml
   # Fix CloudWatch agent configuration
   apiVersion: v1
   kind: ConfigMap
   metadata:
     name: cwagentconfig
   data:
     cwagentconfig.json: |
       {
         "metrics": {
           "namespace": "AdSellers/Application",
           "metrics_collected": {
             "cpu": {
               "measurement": ["cpu_usage_idle", "cpu_usage_user"],
               "metrics_collection_interval": 60
             },
             "mem": {
               "measurement": ["mem_used_percent"],
               "metrics_collection_interval": 60
             }
           }
         }
       }
   ```

---

### Alert Fatigue

**Symptoms**:
- Too many false positive alerts
- Important alerts being ignored
- Alert channels overwhelmed

**Alert Optimization**:

1. **Adjust Thresholds**
   ```yaml
   # Example: More realistic thresholds
   alerts:
     high_error_rate:
       threshold: 5%      # Was 1%, too sensitive
       duration: 10m      # Was 5m, too quick
       
     high_response_time:
       threshold: 2000ms  # Was 1000ms, too strict
       duration: 15m      # Allow for temporary spikes
   ```

2. **Implement Alert Suppression**
   ```typescript
   // Alert suppression during maintenance
   const alertSuppression = {
     maintenanceWindows: [
       {
         start: '02:00',
         end: '04:00',
         timezone: 'UTC',
         suppressAlerts: ['high_response_time', 'database_connections']
       }
     ],
     
     knownIssues: [
       {
         incidentId: 'INC-12345',
         suppressAlerts: ['*'], // Suppress all alerts
         until: '2024-01-15T10:00:00Z'
       }
     ]
   };
   ```

3. **Alert Routing**
   ```typescript
   // Route alerts based on severity
   const alertRouting = {
     critical: {
       channels: ['pagerduty', 'slack-critical', 'sms'],
       escalation: {
         after: '15m',
         to: ['engineering-manager', 'cto']
       }
     },
     
     high: {
       channels: ['slack-alerts', 'email-team'],
       escalation: {
         after: '1h',
         to: ['team-lead']
       }
     },
     
     medium: {
       channels: ['slack-alerts'],
       businessHours: true
     }
   };
   ```

---

## 📋 Troubleshooting Checklist

### Incident Response Checklist

**Immediate Response (0-15 minutes)**:
- [ ] Acknowledge the incident
- [ ] Assess severity and impact
- [ ] Check system status dashboard
- [ ] Verify monitoring systems are working
- [ ] Notify stakeholders if critical

**Investigation (15-60 minutes)**:
- [ ] Gather logs and metrics
- [ ] Identify root cause
- [ ] Check recent deployments
- [ ] Review configuration changes
- [ ] Test hypothesis

**Resolution (60+ minutes)**:
- [ ] Implement fix
- [ ] Verify resolution
- [ ] Monitor for regression
- [ ] Update stakeholders
- [ ] Document lessons learned

### Daily Health Checks

**System Health**:
- [ ] All services running
- [ ] No critical alerts
- [ ] Database performance normal
- [ ] External APIs responding
- [ ] Backup completion verified

**Application Health**:
- [ ] Error rates < 0.5%
- [ ] Response times < 1 second
- [ ] User authentication working
- [ ] Campaign creation functional
- [ ] AI services responding

**Infrastructure Health**:
- [ ] EKS cluster healthy
- [ ] Node resource utilization normal
- [ ] Load balancer healthy
- [ ] DNS resolution working
- [ ] SSL certificates valid

---

## 📞 Escalation Procedures

### Contact Information

**On-Call Rotation**:
- **Primary**: +1-555-ONCALL-1
- **Secondary**: +1-555-ONCALL-2
- **Manager**: +1-555-MANAGER

**Team Contacts**:
- **DevOps Team**: devops@adsellers.com
- **Backend Team**: backend@adsellers.com
- **Frontend Team**: frontend@adsellers.com
- **QA Team**: qa@adsellers.com

### Escalation Matrix

| Severity | Initial Response | Escalation (30m) | Escalation (1h) | Escalation (2h) |
|----------|------------------|------------------|-----------------|------------------|
| P0 (Critical) | On-call Engineer | Senior Engineer | Engineering Manager | CTO |
| P1 (High) | On-call Engineer | Senior Engineer | Engineering Manager | - |
| P2 (Medium) | Team Member | Team Lead | Engineering Manager | - |
| P3 (Low) | Team Member | Team Lead | - | - |

### External Support

**Vendor Support**:
- **AWS Support**: Enterprise Support Plan
- **MongoDB Atlas**: Professional Support
- **OpenAI**: API Support
- **Stripe**: Standard Support

**Third-Party Services**:
- **Security Incident**: security-firm@example.com
- **Legal Issues**: legal@adsellers.com
- **PR/Communications**: pr@adsellers.com

---

**Remember: When in doubt, escalate early and communicate often.** 🚨

For related documentation, see:
- [Monitoring Guide](./monitoring.md)
- [Security Overview](../security/security-overview.md)
- [Infrastructure Setup](../deployment/infrastructure-setup.md)
- [Performance Optimization](./performance.md)