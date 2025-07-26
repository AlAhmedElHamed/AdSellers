import { describe, test, expect, beforeAll, afterAll } from '@jest/globals'
import { performance } from 'perf_hooks'
import request from 'supertest'
import { PrismaClient } from '@prisma/client'
import { app } from '../../src/server'
import { logger } from '../../src/utils/logger'
import { AIServiceManager } from '../../src/services/ai/AIServiceManager'
import { CacheManager } from '../../src/utils/cache'

// Performance test configuration
const PERFORMANCE_THRESHOLDS = {
  API_RESPONSE_TIME: 2000, // 2 seconds
  DATABASE_QUERY_TIME: 500, // 500ms
  AI_SERVICE_TIME: 5000, // 5 seconds
  CONCURRENT_USERS: 50,
  MEMORY_USAGE_MB: 512,
  CPU_USAGE_PERCENT: 80
}

const prisma = new PrismaClient()
const cacheManager = new CacheManager()

describe('Performance and Load Testing', () => {
  let testUsers: any[] = []
  let testAdAccounts: any[] = []
  let testCampaigns: any[] = []

  beforeAll(async () => {
    // Setup test data for load testing
    await prisma.$connect()
    
    // Create multiple test users
    for (let i = 0; i < 10; i++) {
      const user = await prisma.user.create({
        data: {
          email: `loadtest${i}@adsellers.com`,
          name: `Load Test User ${i}`,
          password: 'hashedpassword',
          role: 'USER'
        }
      })
      testUsers.push(user)
      
      // Create ad accounts for each user
      const adAccount = await prisma.adAccount.create({
        data: {
          userId: user.id,
          platform: 'META',
          accountId: `load_test_account_${i}`,
          name: `Load Test Ad Account ${i}`,
          accessToken: 'test_token',
          status: 'ACTIVE'
        }
      })
      testAdAccounts.push(adAccount)
      
      // Create campaigns for each ad account
      for (let j = 0; j < 5; j++) {
        const campaign = await prisma.campaign.create({
          data: {
            adAccountId: adAccount.id,
            name: `Load Test Campaign ${i}-${j}`,
            objective: 'CONVERSIONS',
            status: 'ACTIVE',
            dailyBudget: 100 + j * 50,
            totalBudget: 3000 + j * 1500,
            startDate: new Date(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            metrics: {
              spend: Math.random() * 1000,
              revenue: Math.random() * 5000,
              conversions: Math.floor(Math.random() * 100),
              clicks: Math.floor(Math.random() * 1000),
              impressions: Math.floor(Math.random() * 50000)
            }
          }
        })
        testCampaigns.push(campaign)
      }
    }
    
    logger.info(`Created ${testUsers.length} test users, ${testAdAccounts.length} ad accounts, ${testCampaigns.length} campaigns for load testing`)
  })

  afterAll(async () => {
    // Clean up test data
    await prisma.campaign.deleteMany({ where: { name: { contains: 'Load Test' } } })
    await prisma.adAccount.deleteMany({ where: { name: { contains: 'Load Test' } } })
    await prisma.user.deleteMany({ where: { email: { contains: 'loadtest' } } })
    await prisma.$disconnect()
  })

  describe('API Response Time Performance', () => {
    test('GET /api/campaigns should respond within threshold', async () => {
      const startTime = performance.now()
      
      const response = await request(app)
        .get('/api/campaigns')
        .query({ adAccountId: testAdAccounts[0].id })
        .expect(200)
      
      const endTime = performance.now()
      const responseTime = endTime - startTime
      
      expect(responseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME)
      expect(response.body).toHaveProperty('campaigns')
      
      logger.info(`Campaign list API response time: ${responseTime.toFixed(2)}ms`)
    })

    test('POST /api/campaigns should handle creation efficiently', async () => {
      const campaignData = {
        adAccountId: testAdAccounts[0].id,
        name: 'Performance Test Campaign',
        objective: 'CONVERSIONS',
        dailyBudget: 200,
        totalBudget: 6000,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
      
      const startTime = performance.now()
      
      const response = await request(app)
        .post('/api/campaigns')
        .send(campaignData)
        .expect(201)
      
      const endTime = performance.now()
      const responseTime = endTime - startTime
      
      expect(responseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME)
      expect(response.body).toHaveProperty('id')
      
      // Clean up
      await prisma.campaign.delete({ where: { id: response.body.id } })
      
      logger.info(`Campaign creation API response time: ${responseTime.toFixed(2)}ms`)
    })

    test('GET /api/analytics/dashboard should load efficiently with large datasets', async () => {
      const startTime = performance.now()
      
      const response = await request(app)
        .get('/api/analytics/dashboard')
        .query({ 
          adAccountId: testAdAccounts[0].id,
          dateRange: '30d'
        })
        .expect(200)
      
      const endTime = performance.now()
      const responseTime = endTime - startTime
      
      expect(responseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME)
      expect(response.body).toHaveProperty('metrics')
      
      logger.info(`Analytics dashboard API response time: ${responseTime.toFixed(2)}ms`)
    })
  })

  describe('Database Query Performance', () => {
    test('Complex campaign analytics query should be optimized', async () => {
      const startTime = performance.now()
      
      const campaigns = await prisma.campaign.findMany({
        where: {
          adAccountId: { in: testAdAccounts.map(acc => acc.id) },
          status: 'ACTIVE',
          startDate: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          }
        },
        include: {
          adAccount: {
            include: {
              user: true
            }
          },
          abTests: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 100
      })
      
      const endTime = performance.now()
      const queryTime = endTime - startTime
      
      expect(queryTime).toBeLessThan(PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME)
      expect(campaigns.length).toBeGreaterThan(0)
      
      logger.info(`Complex campaign query time: ${queryTime.toFixed(2)}ms`)
    })

    test('Aggregation queries should be performant', async () => {
      const startTime = performance.now()
      
      const aggregatedData = await prisma.campaign.aggregate({
        where: {
          adAccountId: { in: testAdAccounts.map(acc => acc.id) },
          status: 'ACTIVE'
        },
        _sum: {
          dailyBudget: true,
          totalBudget: true
        },
        _avg: {
          dailyBudget: true
        },
        _count: {
          id: true
        }
      })
      
      const endTime = performance.now()
      const queryTime = endTime - startTime
      
      expect(queryTime).toBeLessThan(PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME)
      expect(aggregatedData._count.id).toBeGreaterThan(0)
      
      logger.info(`Aggregation query time: ${queryTime.toFixed(2)}ms`)
    })

    test('Pagination should be efficient for large datasets', async () => {
      const pageSize = 20
      const totalPages = 5
      const queryTimes: number[] = []
      
      for (let page = 0; page < totalPages; page++) {
        const startTime = performance.now()
        
        const campaigns = await prisma.campaign.findMany({
          where: {
            adAccountId: { in: testAdAccounts.map(acc => acc.id) }
          },
          skip: page * pageSize,
          take: pageSize,
          orderBy: {
            createdAt: 'desc'
          }
        })
        
        const endTime = performance.now()
        const queryTime = endTime - startTime
        queryTimes.push(queryTime)
        
        expect(queryTime).toBeLessThan(PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME)
        expect(campaigns.length).toBeLessThanOrEqual(pageSize)
      }
      
      const avgQueryTime = queryTimes.reduce((sum, time) => sum + time, 0) / queryTimes.length
      logger.info(`Average pagination query time: ${avgQueryTime.toFixed(2)}ms`)
    })
  })

  describe('AI Service Performance', () => {
    test('AI campaign recommendations should complete within threshold', async () => {
      const aiServiceManager = new AIServiceManager()
      
      const businessData = {
        businessType: 'E-commerce',
        targetAudience: 'Young professionals',
        monthlyBudget: 5000,
        primaryGoal: 'sales'
      }
      
      const startTime = performance.now()
      
      const recommendations = await aiServiceManager.generateCampaignRecommendations(businessData)
      
      const endTime = performance.now()
      const processingTime = endTime - startTime
      
      expect(processingTime).toBeLessThan(PERFORMANCE_THRESHOLDS.AI_SERVICE_TIME)
      expect(recommendations).toHaveProperty('objectives')
      
      logger.info(`AI recommendations processing time: ${processingTime.toFixed(2)}ms`)
    })

    test('Concurrent AI requests should be handled efficiently', async () => {
      const aiServiceManager = new AIServiceManager()
      const concurrentRequests = 10
      
      const requests = Array.from({ length: concurrentRequests }, (_, i) => {
        const businessData = {
          businessType: 'E-commerce',
          targetAudience: `Audience ${i}`,
          monthlyBudget: 1000 + i * 500,
          primaryGoal: 'sales'
        }
        
        return {
          promise: aiServiceManager.generateCampaignRecommendations(businessData),
          startTime: performance.now()
        }
      })
      
      const startTime = performance.now()
      const results = await Promise.allSettled(requests.map(req => req.promise))
      const endTime = performance.now()
      
      const totalTime = endTime - startTime
      const successfulRequests = results.filter(r => r.status === 'fulfilled')
      
      expect(totalTime).toBeLessThan(PERFORMANCE_THRESHOLDS.AI_SERVICE_TIME * 2) // Allow 2x time for concurrent
      expect(successfulRequests.length).toBeGreaterThan(concurrentRequests * 0.8) // 80% success rate
      
      logger.info(`Concurrent AI requests (${concurrentRequests}): ${totalTime.toFixed(2)}ms, ${successfulRequests.length}/${concurrentRequests} successful`)
    })
  })

  describe('Caching Performance', () => {
    test('Cache should improve response times significantly', async () => {
      const cacheKey = 'test-campaign-analytics'
      const testData = {
        metrics: {
          totalSpend: 5000,
          totalRevenue: 20000,
          roas: 4.0,
          conversions: 200
        },
        campaigns: testCampaigns.slice(0, 5)
      }
      
      // First request - cache miss
      const startTime1 = performance.now()
      await cacheManager.set(cacheKey, testData, 300) // 5 minutes TTL
      const endTime1 = performance.now()
      const cacheSetTime = endTime1 - startTime1
      
      // Second request - cache hit
      const startTime2 = performance.now()
      const cachedData = await cacheManager.get(cacheKey)
      const endTime2 = performance.now()
      const cacheGetTime = endTime2 - startTime2
      
      expect(cachedData).toEqual(testData)
      expect(cacheGetTime).toBeLessThan(cacheSetTime * 0.1) // Cache should be 10x faster
      expect(cacheGetTime).toBeLessThan(50) // Should be very fast
      
      logger.info(`Cache set time: ${cacheSetTime.toFixed(2)}ms, Cache get time: ${cacheGetTime.toFixed(2)}ms`)
      
      // Clean up
      await cacheManager.delete(cacheKey)
    })

    test('Cache invalidation should work correctly', async () => {
      const cacheKey = 'test-invalidation'
      const originalData = { value: 'original' }
      const updatedData = { value: 'updated' }
      
      // Set initial cache
      await cacheManager.set(cacheKey, originalData, 300)
      
      // Verify cache hit
      let cachedData = await cacheManager.get(cacheKey)
      expect(cachedData).toEqual(originalData)
      
      // Update cache
      await cacheManager.set(cacheKey, updatedData, 300)
      
      // Verify cache updated
      cachedData = await cacheManager.get(cacheKey)
      expect(cachedData).toEqual(updatedData)
      
      // Clean up
      await cacheManager.delete(cacheKey)
    })
  })

  describe('Concurrent User Load Testing', () => {
    test('Should handle multiple concurrent users', async () => {
      const concurrentUsers = PERFORMANCE_THRESHOLDS.CONCURRENT_USERS
      const requestsPerUser = 5
      
      const userRequests = testUsers.slice(0, concurrentUsers).map((user, userIndex) => {
        return Array.from({ length: requestsPerUser }, (_, requestIndex) => {
          const adAccount = testAdAccounts[userIndex]
          
          return request(app)
            .get('/api/campaigns')
            .query({ adAccountId: adAccount.id })
            .expect(200)
        })
      }).flat()
      
      const startTime = performance.now()
      const results = await Promise.allSettled(userRequests)
      const endTime = performance.now()
      
      const totalTime = endTime - startTime
      const successfulRequests = results.filter(r => r.status === 'fulfilled')
      const failedRequests = results.filter(r => r.status === 'rejected')
      
      const successRate = (successfulRequests.length / results.length) * 100
      const avgResponseTime = totalTime / results.length
      
      expect(successRate).toBeGreaterThan(95) // 95% success rate
      expect(avgResponseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME)
      
      logger.info(`Load test: ${concurrentUsers} users, ${requestsPerUser} requests each`)
      logger.info(`Total time: ${totalTime.toFixed(2)}ms, Success rate: ${successRate.toFixed(2)}%`)
      logger.info(`Average response time: ${avgResponseTime.toFixed(2)}ms`)
      logger.info(`Failed requests: ${failedRequests.length}`)
    })

    test('Should maintain performance under sustained load', async () => {
      const duration = 30000 // 30 seconds
      const requestInterval = 100 // 100ms between requests
      const maxConcurrentRequests = 20
      
      const startTime = performance.now()
      const results: Array<{ success: boolean; responseTime: number }> = []
      let activeRequests = 0
      
      const makeRequest = async (): Promise<{ success: boolean; responseTime: number }> => {
        if (activeRequests >= maxConcurrentRequests) {
          return { success: false, responseTime: 0 }
        }
        
        activeRequests++
        const requestStart = performance.now()
        
        try {
          await request(app)
            .get('/api/campaigns')
            .query({ adAccountId: testAdAccounts[0].id })
            .expect(200)
          
          const requestEnd = performance.now()
          activeRequests--
          return { success: true, responseTime: requestEnd - requestStart }
        } catch (error) {
          activeRequests--
          return { success: false, responseTime: 0 }
        }
      }
      
      // Run sustained load test
      while (performance.now() - startTime < duration) {
        const result = await makeRequest()
        results.push(result)
        
        // Wait before next request
        await new Promise(resolve => setTimeout(resolve, requestInterval))
      }
      
      const successfulRequests = results.filter(r => r.success)
      const successRate = (successfulRequests.length / results.length) * 100
      const avgResponseTime = successfulRequests.reduce((sum, r) => sum + r.responseTime, 0) / successfulRequests.length
      
      expect(successRate).toBeGreaterThan(90) // 90% success rate under sustained load
      expect(avgResponseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME * 1.5) // Allow 50% degradation
      
      logger.info(`Sustained load test: ${duration/1000}s duration`)
      logger.info(`Total requests: ${results.length}, Success rate: ${successRate.toFixed(2)}%`)
      logger.info(`Average response time: ${avgResponseTime.toFixed(2)}ms`)
    })
  })

  describe('Memory and Resource Usage', () => {
    test('Should not have memory leaks during extended operation', async () => {
      const initialMemory = process.memoryUsage()
      const iterations = 100
      
      // Perform memory-intensive operations
      for (let i = 0; i < iterations; i++) {
        await request(app)
          .get('/api/campaigns')
          .query({ adAccountId: testAdAccounts[0].id })
          .expect(200)
        
        // Force garbage collection if available
        if (global.gc) {
          global.gc()
        }
      }
      
      const finalMemory = process.memoryUsage()
      const memoryIncrease = (finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024 // MB
      
      expect(memoryIncrease).toBeLessThan(PERFORMANCE_THRESHOLDS.MEMORY_USAGE_MB)
      
      logger.info(`Memory usage increase after ${iterations} requests: ${memoryIncrease.toFixed(2)}MB`)
      logger.info(`Initial heap: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`)
      logger.info(`Final heap: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`)
    })

    test('Should handle large dataset queries efficiently', async () => {
      const startTime = performance.now()
      const initialMemory = process.memoryUsage()
      
      // Query large dataset
      const campaigns = await prisma.campaign.findMany({
        where: {
          adAccountId: { in: testAdAccounts.map(acc => acc.id) }
        },
        include: {
          adAccount: {
            include: {
              user: true
            }
          },
          abTests: {
            include: {
              variants: true
            }
          }
        }
      })
      
      const endTime = performance.now()
      const finalMemory = process.memoryUsage()
      
      const queryTime = endTime - startTime
      const memoryUsed = (finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024 // MB
      
      expect(queryTime).toBeLessThan(PERFORMANCE_THRESHOLDS.DATABASE_QUERY_TIME * 2)
      expect(memoryUsed).toBeLessThan(PERFORMANCE_THRESHOLDS.MEMORY_USAGE_MB)
      expect(campaigns.length).toBeGreaterThan(0)
      
      logger.info(`Large dataset query: ${campaigns.length} records in ${queryTime.toFixed(2)}ms`)
      logger.info(`Memory used: ${memoryUsed.toFixed(2)}MB`)
    })
  })

  describe('Error Rate and Reliability', () => {
    test('Should maintain low error rate under normal load', async () => {
      const totalRequests = 100
      const requests = Array.from({ length: totalRequests }, (_, i) => 
        request(app)
          .get('/api/campaigns')
          .query({ adAccountId: testAdAccounts[i % testAdAccounts.length].id })
      )
      
      const results = await Promise.allSettled(requests)
      const errors = results.filter(r => r.status === 'rejected')
      const errorRate = (errors.length / totalRequests) * 100
      
      expect(errorRate).toBeLessThan(1) // Less than 1% error rate
      
      logger.info(`Error rate test: ${errors.length}/${totalRequests} errors (${errorRate.toFixed(2)}%)`)
    })

    test('Should recover gracefully from temporary failures', async () => {
      // Simulate temporary database connection issues
      const originalQuery = prisma.campaign.findMany
      let failureCount = 0
      const maxFailures = 3
      
      // Mock temporary failures
      prisma.campaign.findMany = jest.fn().mockImplementation((...args) => {
        if (failureCount < maxFailures) {
          failureCount++
          throw new Error('Temporary database connection error')
        }
        return originalQuery.apply(prisma.campaign, args)
      })
      
      // Test recovery
      let successfulRequest = false
      let attempts = 0
      const maxAttempts = 5
      
      while (!successfulRequest && attempts < maxAttempts) {
        try {
          await request(app)
            .get('/api/campaigns')
            .query({ adAccountId: testAdAccounts[0].id })
            .expect(200)
          successfulRequest = true
        } catch (error) {
          attempts++
          await new Promise(resolve => setTimeout(resolve, 1000)) // Wait 1 second between retries
        }
      }
      
      expect(successfulRequest).toBe(true)
      expect(attempts).toBeLessThan(maxAttempts)
      
      // Restore original function
      prisma.campaign.findMany = originalQuery
      
      logger.info(`Recovery test: Succeeded after ${attempts + 1} attempts`)
    })
  })
})

describe('Performance Monitoring and Metrics', () => {
  test('Should collect and report performance metrics', async () => {
    const metrics = {
      apiResponseTimes: [] as number[],
      databaseQueryTimes: [] as number[],
      memoryUsage: [] as number[],
      errorCounts: 0
    }
    
    // Collect metrics over multiple requests
    for (let i = 0; i < 20; i++) {
      const startTime = performance.now()
      const initialMemory = process.memoryUsage().heapUsed
      
      try {
        await request(app)
          .get('/api/campaigns')
          .query({ adAccountId: testAdAccounts[0].id })
          .expect(200)
        
        const endTime = performance.now()
        const finalMemory = process.memoryUsage().heapUsed
        
        metrics.apiResponseTimes.push(endTime - startTime)
        metrics.memoryUsage.push((finalMemory - initialMemory) / 1024 / 1024)
      } catch (error) {
        metrics.errorCounts++
      }
    }
    
    // Calculate statistics
    const avgResponseTime = metrics.apiResponseTimes.reduce((sum, time) => sum + time, 0) / metrics.apiResponseTimes.length
    const maxResponseTime = Math.max(...metrics.apiResponseTimes)
    const minResponseTime = Math.min(...metrics.apiResponseTimes)
    const p95ResponseTime = metrics.apiResponseTimes.sort((a, b) => a - b)[Math.floor(metrics.apiResponseTimes.length * 0.95)]
    
    const avgMemoryUsage = metrics.memoryUsage.reduce((sum, mem) => sum + mem, 0) / metrics.memoryUsage.length
    
    // Assertions
    expect(avgResponseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME)
    expect(p95ResponseTime).toBeLessThan(PERFORMANCE_THRESHOLDS.API_RESPONSE_TIME * 1.5)
    expect(metrics.errorCounts).toBe(0)
    
    // Log performance report
    logger.info('Performance Metrics Report:')
    logger.info(`Average Response Time: ${avgResponseTime.toFixed(2)}ms`)
    logger.info(`Min Response Time: ${minResponseTime.toFixed(2)}ms`)
    logger.info(`Max Response Time: ${maxResponseTime.toFixed(2)}ms`)
    logger.info(`95th Percentile Response Time: ${p95ResponseTime.toFixed(2)}ms`)
    logger.info(`Average Memory Usage per Request: ${avgMemoryUsage.toFixed(2)}MB`)
    logger.info(`Error Count: ${metrics.errorCounts}`)
  })
})