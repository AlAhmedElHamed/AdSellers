import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import { createClient } from 'redis';
import axios from 'axios';

// Test database instance
let prisma: PrismaClient;
let redisClient: any;

// Setup before all integration tests
beforeAll(async () => {
  // Ensure test database is clean
  await setupTestDatabase();
  
  // Setup Redis for testing
  await setupTestRedis();
  
  // Setup test data
  await seedTestData();
  
  // Wait for services to be ready
  await waitForServices();
}, 60000);

// Cleanup after all integration tests
afterAll(async () => {
  await cleanupTestData();
  await teardownTestDatabase();
  await teardownTestRedis();
}, 30000);

// Clean up after each test
afterEach(async () => {
  // Clean up test-specific data but keep seed data
  await cleanupTestSpecificData();
});

async function setupTestDatabase(): Promise<void> {
  try {
    console.log('Setting up test database...');
    
    // Initialize Prisma client with test database
    prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.TEST_DATABASE_URL || 'postgresql://test:test@localhost:5432/adsellers_test'
        }
      }
    });
    
    // Connect to database
    await prisma.$connect();
    
    // Reset database schema
    execSync('npx prisma migrate reset --force --skip-seed', {
      stdio: 'pipe',
      env: {
        ...process.env,
        DATABASE_URL: process.env.TEST_DATABASE_URL
      }
    });
    
    // Apply migrations
    execSync('npx prisma db push', {
      stdio: 'pipe',
      env: {
        ...process.env,
        DATABASE_URL: process.env.TEST_DATABASE_URL
      }
    });
    
    console.log('Test database setup completed');
  } catch (error) {
    console.error('Failed to setup test database:', error);
    throw error;
  }
}

async function setupTestRedis(): Promise<void> {
  try {
    console.log('Setting up test Redis...');
    
    redisClient = createClient({
      url: process.env.TEST_REDIS_URL || 'redis://localhost:6379/1'
    });
    
    await redisClient.connect();
    
    // Clear test Redis database
    await redisClient.flushAll();
    
    console.log('Test Redis setup completed');
  } catch (error) {
    console.error('Failed to setup test Redis:', error);
    // Redis is optional for some tests, so don't throw
    console.warn('Continuing without Redis...');
  }
}

async function seedTestData(): Promise<void> {
  try {
    console.log('Seeding test data...');
    
    // Create test user
    const testUser = await prisma.user.create({
      data: {
        id: 'test-user-id',
        email: 'test@example.com',
        name: 'Test User',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uO.G' // 'password123'
      }
    });
    
    // Create test ad account
    const testAdAccount = await prisma.adAccount.create({
      data: {
        id: 'test-ad-account-id',
        platform: 'FACEBOOK',
        accountId: 'test-fb-account-123',
        accountName: 'Test Facebook Account',
        accessToken: 'test-access-token',
        userId: testUser.id,
        isActive: true
      }
    });
    
    // Create test campaign
    const testCampaign = await prisma.campaign.create({
      data: {
        id: 'test-campaign-id',
        name: 'Test Campaign',
        objective: 'CONVERSIONS',
        budget: 1000,
        status: 'ACTIVE',
        userId: testUser.id,
        adAccountId: testAdAccount.id,
        targetAudience: {
          ageMin: 18,
          ageMax: 65,
          genders: ['ALL'],
          locations: ['US'],
          interests: ['technology', 'business']
        },
        creativeAssets: {
          headlines: ['Test Headline 1', 'Test Headline 2'],
          descriptions: ['Test Description 1', 'Test Description 2'],
          images: ['test-image-1.jpg', 'test-image-2.jpg']
        }
      }
    });
    
    // Create test website analysis
    await prisma.websiteAnalysis.create({
      data: {
        id: 'test-analysis-id',
        websiteUrl: 'https://example.com',
        businessType: 'E-commerce',
        targetAudience: 'Young adults 18-35',
        keyProducts: ['Product A', 'Product B'],
        competitiveAdvantages: ['Fast shipping', 'Quality products'],
        recommendedObjectives: ['CONVERSIONS', 'TRAFFIC'],
        suggestedBudget: {
          min: 500,
          max: 2000,
          recommended: 1000
        },
        confidence: 0.85,
        userId: testUser.id
      }
    });
    
    // Create test A/B test
    await prisma.aBTest.create({
      data: {
        id: 'test-ab-test-id',
        name: 'Test A/B Test',
        campaignId: testCampaign.id,
        status: 'RUNNING',
        variants: [
          {
            id: 'variant-a',
            name: 'Variant A',
            allocation: 50,
            creative: {
              headline: 'Test Headline A',
              description: 'Test Description A',
              image: 'test-image-a.jpg'
            }
          },
          {
            id: 'variant-b',
            name: 'Variant B',
            allocation: 50,
            creative: {
              headline: 'Test Headline B',
              description: 'Test Description B',
              image: 'test-image-b.jpg'
            }
          }
        ],
        metrics: {
          impressions: { 'variant-a': 1000, 'variant-b': 1000 },
          clicks: { 'variant-a': 50, 'variant-b': 75 },
          conversions: { 'variant-a': 5, 'variant-b': 8 },
          cost: { 'variant-a': 100, 'variant-b': 120 }
        },
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
      }
    });
    
    console.log('Test data seeding completed');
  } catch (error) {
    console.error('Failed to seed test data:', error);
    throw error;
  }
}

async function waitForServices(): Promise<void> {
  const maxRetries = 10;
  const retryInterval = 2000;
  
  console.log('Waiting for services to be ready...');
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      // Check if API server is running (if needed for integration tests)
      if (process.env.TEST_API_URL) {
        await axios.get(`${process.env.TEST_API_URL}/health`, { timeout: 5000 });
      }
      
      console.log('Services are ready');
      return;
    } catch (error) {
      console.log(`Waiting for services... (${i + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, retryInterval));
    }
  }
  
  console.warn('Services may not be fully ready, continuing with tests...');
}

async function cleanupTestSpecificData(): Promise<void> {
  try {
    // Clean up data created during individual tests
    // Keep the seed data for consistency across tests
    
    // Delete test-specific campaigns (keep the seed campaign)
    await prisma.campaign.deleteMany({
      where: {
        id: {
          not: 'test-campaign-id'
        }
      }
    });
    
    // Delete test-specific A/B tests (keep the seed A/B test)
    await prisma.aBTest.deleteMany({
      where: {
        id: {
          not: 'test-ab-test-id'
        }
      }
    });
    
    // Delete test-specific website analyses (keep the seed analysis)
    await prisma.websiteAnalysis.deleteMany({
      where: {
        id: {
          not: 'test-analysis-id'
        }
      }
    });
    
    // Clear test-specific Redis keys
    if (redisClient) {
      const keys = await redisClient.keys('test:*');
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
    }
  } catch (error) {
    console.error('Failed to cleanup test-specific data:', error);
    // Don't throw, as this shouldn't fail the test
  }
}

async function cleanupTestData(): Promise<void> {
  try {
    console.log('Cleaning up test data...');
    
    // Delete all test data in reverse order of dependencies
    await prisma.aBTest.deleteMany({});
    await prisma.campaignHistory.deleteMany({});
    await prisma.websiteAnalysis.deleteMany({});
    await prisma.campaign.deleteMany({});
    await prisma.adAccount.deleteMany({});
    await prisma.user.deleteMany({});
    
    console.log('Test data cleanup completed');
  } catch (error) {
    console.error('Failed to cleanup test data:', error);
    // Don't throw, as this is cleanup
  }
}

async function teardownTestDatabase(): Promise<void> {
  try {
    console.log('Tearing down test database...');
    
    if (prisma) {
      await prisma.$disconnect();
    }
    
    console.log('Test database teardown completed');
  } catch (error) {
    console.error('Failed to teardown test database:', error);
    // Don't throw, as this is cleanup
  }
}

async function teardownTestRedis(): Promise<void> {
  try {
    console.log('Tearing down test Redis...');
    
    if (redisClient) {
      await redisClient.flushAll();
      await redisClient.disconnect();
    }
    
    console.log('Test Redis teardown completed');
  } catch (error) {
    console.error('Failed to teardown test Redis:', error);
    // Don't throw, as this is cleanup
  }
}

// Export test utilities for integration tests
export const integrationTestUtils = {
  prisma: () => prisma,
  redis: () => redisClient,
  
  // Helper to create test user
  createTestUser: async (overrides = {}) => {
    return await prisma.user.create({
      data: {
        email: `test-${Date.now()}@example.com`,
        name: 'Test User',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uO.G',
        ...overrides
      }
    });
  },
  
  // Helper to create test campaign
  createTestCampaign: async (userId: string, overrides = {}) => {
    return await prisma.campaign.create({
      data: {
        name: `Test Campaign ${Date.now()}`,
        objective: 'CONVERSIONS',
        budget: 1000,
        status: 'ACTIVE',
        userId,
        adAccountId: 'test-ad-account-id',
        targetAudience: {
          ageMin: 18,
          ageMax: 65,
          genders: ['ALL'],
          locations: ['US']
        },
        ...overrides
      }
    });
  },
  
  // Helper to create test A/B test
  createTestABTest: async (campaignId: string, overrides = {}) => {
    return await prisma.aBTest.create({
      data: {
        name: `Test A/B Test ${Date.now()}`,
        campaignId,
        status: 'RUNNING',
        variants: [
          {
            id: 'variant-a',
            name: 'Variant A',
            allocation: 50,
            creative: { headline: 'Test A', description: 'Test A' }
          },
          {
            id: 'variant-b',
            name: 'Variant B',
            allocation: 50,
            creative: { headline: 'Test B', description: 'Test B' }
          }
        ],
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        ...overrides
      }
    });
  },
  
  // Helper to wait for async operations
  wait: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Helper to generate unique test data
  generateUniqueId: () => `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  generateUniqueEmail: () => `test-${Date.now()}-${Math.random().toString(36).substr(2, 5)}@example.com`
};

// Make utilities available globally
(global as any).integrationTestUtils = integrationTestUtils;