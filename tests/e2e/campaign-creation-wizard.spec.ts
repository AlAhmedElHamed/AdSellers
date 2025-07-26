import { test, expect, Page } from '@playwright/test'
import { AIServiceManager } from '../../src/services/ai/AIServiceManager'

// Mock AI services for testing
class MockAIServiceManager {
  async analyzeWebsite(url: string) {
    return {
      businessType: 'E-commerce',
      targetAudience: 'Young professionals aged 25-35',
      keyProducts: ['Laptops', 'Smartphones', 'Accessories'],
      competitiveAdvantages: ['Fast shipping', 'Competitive pricing'],
      brandTone: 'Professional yet approachable',
      confidence: 0.85
    }
  }

  async generateCampaignRecommendations(businessData: any) {
    return {
      objectives: [
        {
          type: 'CONVERSIONS',
          priority: 'high',
          expectedROAS: 4.2,
          confidence: 0.88,
          reasoning: 'High-intent audience with strong purchase signals'
        },
        {
          type: 'TRAFFIC',
          priority: 'medium',
          expectedROAS: 2.8,
          confidence: 0.75,
          reasoning: 'Good for brand awareness and retargeting'
        }
      ],
      budgetAllocation: {
        total: 5000,
        daily: 167,
        distribution: {
          'Facebook': 0.6,
          'Instagram': 0.3,
          'Google': 0.1
        },
        confidence: 0.82
      },
      audienceTargeting: {
        demographics: {
          ageRange: [25, 45],
          gender: 'all',
          locations: ['United States', 'Canada']
        },
        interests: ['Technology', 'Online Shopping', 'Electronics'],
        behaviors: ['Frequent online shoppers', 'Tech early adopters'],
        confidence: 0.79
      }
    }
  }

  async predictPerformance(campaignConfig: any) {
    return {
      expectedROAS: 4.2,
      expectedConversions: 85,
      expectedCTR: 2.8,
      expectedCPC: 1.45,
      confidence: 0.83,
      timeToOptimization: 7
    }
  }
}

test.describe('Smart Campaign Wizard E2E Tests', () => {
  let page: Page
  let mockAI: MockAIServiceManager

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage()
    mockAI = new MockAIServiceManager()
    
    // Mock API responses
    await page.route('**/api/ai/**', async (route) => {
      const url = route.request().url()
      const method = route.request().method()
      
      if (url.includes('/website-analysis') && method === 'POST') {
        const requestData = route.request().postDataJSON()
        const result = await mockAI.analyzeWebsite(requestData.url)
        await route.fulfill({ json: result })
      } else if (url.includes('/campaign-recommendations') && method === 'POST') {
        const requestData = route.request().postDataJSON()
        const result = await mockAI.generateCampaignRecommendations(requestData)
        await route.fulfill({ json: result })
      } else if (url.includes('/performance-prediction') && method === 'POST') {
        const requestData = route.request().postDataJSON()
        const result = await mockAI.predictPerformance(requestData)
        await route.fulfill({ json: result })
      }
    })

    // Navigate to the campaign wizard
    await page.goto('http://localhost:3000/campaigns/create')
    await page.waitForLoadState('networkidle')
  })

  test('should complete full campaign creation workflow', async () => {
    // Step 1: Business Analysis
    await test.step('Business Analysis Step', async () => {
      await expect(page.locator('.wizard-step.active')).toContainText('Business Analysis')
      
      // Test website URL analysis
      await page.fill('input[name="websiteUrl"]', 'https://example-store.com')
      await page.click('button:has-text("Analyze Website")')
      
      // Wait for analysis to complete
      await page.waitForSelector('.analysis-results', { timeout: 10000 })
      await expect(page.locator('.business-type')).toContainText('E-commerce')
      await expect(page.locator('.target-audience')).toContainText('Young professionals')
      
      // Proceed to next step
      await page.click('button:has-text("Continue")')
    })

    // Step 2: AI Recommendations
    await test.step('AI Recommendations Step', async () => {
      await expect(page.locator('.wizard-step.active')).toContainText('AI Recommendations')
      
      // Wait for recommendations to load
      await page.waitForSelector('.recommendations-container', { timeout: 10000 })
      
      // Verify campaign objectives are displayed
      await expect(page.locator('.objective-card')).toHaveCount(2)
      await expect(page.locator('.objective-card').first()).toContainText('CONVERSIONS')
      await expect(page.locator('.expected-roas')).toContainText('4.2')
      
      // Verify budget allocation
      await expect(page.locator('.budget-total')).toContainText('$5,000')
      await expect(page.locator('.budget-daily')).toContainText('$167')
      
      // Verify audience targeting
      await expect(page.locator('.age-range')).toContainText('25-45')
      await expect(page.locator('.interests')).toContainText('Technology')
      
      // Test "Apply All" workflow
      await page.click('button:has-text("Apply All")')
      await page.click('button:has-text("Continue")')
    })

    // Step 3: Campaign Configuration
    await test.step('Campaign Configuration Step', async () => {
      await expect(page.locator('.wizard-step.active')).toContainText('Campaign Configuration')
      
      // Verify pre-filled data from AI recommendations
      await expect(page.locator('input[name="campaignName"]')).toHaveValue(/.*Campaign.*/)
      await expect(page.locator('select[name="objective"]')).toHaveValue('CONVERSIONS')
      await expect(page.locator('input[name="dailyBudget"]')).toHaveValue('167')
      
      // Test manual adjustments
      await page.fill('input[name="campaignName"]', 'Test E-commerce Campaign')
      await page.fill('input[name="dailyBudget"]', '200')
      
      // Configure ad sets
      await page.click('button:has-text("Add Ad Set")')
      await page.fill('input[name="adSetName"]', 'Primary Audience')
      
      await page.click('button:has-text("Continue")')
    })

    // Step 4: Review & Launch
    await test.step('Review & Launch Step', async () => {
      await expect(page.locator('.wizard-step.active')).toContainText('Review & Launch')
      
      // Verify campaign summary
      await expect(page.locator('.campaign-summary')).toContainText('Test E-commerce Campaign')
      await expect(page.locator('.total-budget')).toContainText('$200')
      
      // Verify AI performance predictions
      await page.waitForSelector('.performance-predictions', { timeout: 10000 })
      await expect(page.locator('.predicted-roas')).toContainText('4.2')
      await expect(page.locator('.predicted-conversions')).toContainText('85')
      await expect(page.locator('.predicted-ctr')).toContainText('2.8%')
      
      // Test campaign launch
      await page.click('button:has-text("Launch Campaign")')
      
      // Verify success message
      await page.waitForSelector('.success-message', { timeout: 10000 })
      await expect(page.locator('.success-message')).toContainText('Campaign created successfully')
    })
  })

  test('should handle "Customize" workflow', async () => {
    // Navigate through to recommendations step
    await page.fill('input[name="websiteUrl"]', 'https://example-store.com')
    await page.click('button:has-text("Analyze Website")')
    await page.waitForSelector('.analysis-results')
    await page.click('button:has-text("Continue")')
    
    // Wait for recommendations
    await page.waitForSelector('.recommendations-container')
    
    // Test "Customize" workflow
    await page.click('button:has-text("Customize")')
    
    // Verify customization modal opens
    await expect(page.locator('.customization-modal')).toBeVisible()
    
    // Test objective customization
    await page.click('.objective-card[data-type="TRAFFIC"]')
    await expect(page.locator('.objective-card[data-type="TRAFFIC"]')).toHaveClass(/selected/)
    
    // Test budget adjustment
    await page.fill('input[name="customBudget"]', '3000')
    
    // Test audience refinement
    await page.click('button:has-text("Refine Audience")')
    await page.fill('input[name="additionalInterests"]', 'Mobile Gaming')
    
    // Apply customizations
    await page.click('button:has-text("Apply Customizations")')
    
    // Verify updated recommendations
    await expect(page.locator('.budget-total')).toContainText('$3,000')
    await expect(page.locator('.selected-objective')).toContainText('TRAFFIC')
  })

  test('should handle "Generate Alternative" workflow', async () => {
    // Navigate through to recommendations step
    await page.fill('input[name="websiteUrl"]', 'https://example-store.com')
    await page.click('button:has-text("Analyze Website")')
    await page.waitForSelector('.analysis-results')
    await page.click('button:has-text("Continue")')
    
    // Wait for recommendations
    await page.waitForSelector('.recommendations-container')
    
    // Test "Generate Alternative" workflow
    await page.click('button:has-text("Generate Alternative")')
    
    // Verify loading state
    await expect(page.locator('.generating-alternatives')).toBeVisible()
    
    // Wait for alternative recommendations
    await page.waitForSelector('.alternative-recommendations', { timeout: 15000 })
    
    // Verify alternative options are displayed
    await expect(page.locator('.alternative-option')).toHaveCount(3)
    
    // Test selecting an alternative
    await page.click('.alternative-option:first-child .select-alternative')
    
    // Verify recommendations are updated
    await expect(page.locator('.recommendations-updated')).toBeVisible()
  })

  test('should handle manual business input workflow', async () => {
    // Test manual input instead of website analysis
    await page.click('button:has-text("Enter Manually")')
    
    // Fill manual business information
    await page.fill('input[name="businessName"]', 'Test Business')
    await page.selectOption('select[name="businessType"]', 'E-commerce')
    await page.fill('textarea[name="businessDescription"]', 'Online electronics store')
    await page.fill('input[name="targetAudience"]', 'Tech enthusiasts')
    await page.fill('input[name="monthlyBudget"]', '5000')
    
    // Continue to recommendations
    await page.click('button:has-text("Continue")')
    
    // Verify recommendations are generated from manual input
    await page.waitForSelector('.recommendations-container')
    await expect(page.locator('.business-info')).toContainText('Test Business')
  })

  test('should validate required fields and show errors', async () => {
    // Test validation on business analysis step
    await page.click('button:has-text("Continue")')
    await expect(page.locator('.error-message')).toContainText('Please provide website URL or enter business information manually')
    
    // Test invalid URL
    await page.fill('input[name="websiteUrl"]', 'invalid-url')
    await page.click('button:has-text("Analyze Website")')
    await expect(page.locator('.error-message')).toContainText('Please enter a valid URL')
    
    // Test valid URL
    await page.fill('input[name="websiteUrl"]', 'https://example.com')
    await page.click('button:has-text("Analyze Website")')
    await expect(page.locator('.error-message')).not.toBeVisible()
  })

  test('should handle API errors gracefully', async () => {
    // Mock API error
    await page.route('**/api/ai/website-analysis', async (route) => {
      await route.fulfill({ status: 500, json: { error: 'Analysis service unavailable' } })
    })
    
    await page.fill('input[name="websiteUrl"]', 'https://example.com')
    await page.click('button:has-text("Analyze Website")')
    
    // Verify error handling
    await expect(page.locator('.error-message')).toContainText('Analysis service unavailable')
    await expect(page.locator('button:has-text("Retry")')).toBeVisible()
    
    // Test fallback to manual input
    await page.click('button:has-text("Enter Manually Instead")')
    await expect(page.locator('.manual-input-form')).toBeVisible()
  })

  test('should save progress and allow resuming', async () => {
    // Complete first step
    await page.fill('input[name="websiteUrl"]', 'https://example.com')
    await page.click('button:has-text("Analyze Website")')
    await page.waitForSelector('.analysis-results')
    
    // Verify progress is saved
    await expect(page.locator('.progress-indicator')).toContainText('Step 1 of 4 Complete')
    
    // Refresh page to simulate returning user
    await page.reload()
    
    // Verify progress is restored
    await expect(page.locator('.resume-wizard')).toBeVisible()
    await page.click('button:has-text("Resume")')
    
    // Verify we're back at the correct step
    await expect(page.locator('.analysis-results')).toBeVisible()
  })
})

test.describe('Performance and Load Testing', () => {
  test('should handle multiple concurrent wizard sessions', async ({ browser }) => {
    const contexts = await Promise.all([
      browser.newContext(),
      browser.newContext(),
      browser.newContext()
    ])
    
    const pages = await Promise.all(
      contexts.map(context => context.newPage())
    )
    
    // Start wizard sessions simultaneously
    await Promise.all(
      pages.map(async (page) => {
        await page.goto('http://localhost:3000/campaigns/create')
        await page.fill('input[name="websiteUrl"]', 'https://example.com')
        await page.click('button:has-text("Analyze Website")')
      })
    )
    
    // Verify all sessions complete successfully
    await Promise.all(
      pages.map(async (page) => {
        await page.waitForSelector('.analysis-results', { timeout: 15000 })
        await expect(page.locator('.business-type')).toBeVisible()
      })
    )
    
    // Cleanup
    await Promise.all(contexts.map(context => context.close()))
  })

  test('should maintain performance under load', async ({ page }) => {
    const startTime = Date.now()
    
    // Navigate to wizard
    await page.goto('http://localhost:3000/campaigns/create')
    
    // Complete full workflow and measure time
    await page.fill('input[name="websiteUrl"]', 'https://example.com')
    await page.click('button:has-text("Analyze Website")')
    await page.waitForSelector('.analysis-results')
    await page.click('button:has-text("Continue")')
    await page.waitForSelector('.recommendations-container')
    await page.click('button:has-text("Apply All")')
    await page.click('button:has-text("Continue")')
    await page.fill('input[name="campaignName"]', 'Performance Test Campaign')
    await page.click('button:has-text("Continue")')
    await page.waitForSelector('.performance-predictions')
    
    const endTime = Date.now()
    const totalTime = endTime - startTime
    
    // Verify performance is within acceptable limits (< 30 seconds)
    expect(totalTime).toBeLessThan(30000)
    console.log(`Full wizard completion time: ${totalTime}ms`)
  })
})