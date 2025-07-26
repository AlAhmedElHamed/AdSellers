import { test, expect, Page } from '@playwright/test'

// Mock data for AI Performance Dashboard
const mockDashboardData = {
  aiInsights: [
    {
      id: '1',
      type: 'optimization',
      title: 'Budget Reallocation Opportunity',
      description: 'Campaign "Summer Sale" could benefit from 15% budget increase',
      impact: 'high',
      confidence: 0.87,
      expectedImprovement: 0.23,
      actionRequired: true,
      timestamp: new Date().toISOString()
    },
    {
      id: '2',
      type: 'performance',
      title: 'Audience Segment Performing Well',
      description: 'Age group 25-34 showing 40% higher conversion rate',
      impact: 'medium',
      confidence: 0.92,
      expectedImprovement: 0.18,
      actionRequired: false,
      timestamp: new Date().toISOString()
    }
  ],
  keyMetrics: {
    totalSpend: 45230.50,
    totalRevenue: 189450.75,
    overallROAS: 4.19,
    activeCampaigns: 12,
    conversions: 1847,
    averageCPC: 1.23,
    averageCTR: 2.8,
    impressions: 2450000
  },
  campaignPerformance: [
    {
      id: 'camp_1',
      name: 'Summer Sale Campaign',
      status: 'active',
      spend: 12500,
      revenue: 52300,
      roas: 4.18,
      conversions: 523,
      ctr: 3.2,
      cpc: 1.15,
      optimizationScore: 85,
      aiRecommendations: 3,
      lastOptimized: '2024-01-15T10:30:00Z'
    },
    {
      id: 'camp_2',
      name: 'Brand Awareness Q1',
      status: 'active',
      spend: 8900,
      revenue: 28400,
      roas: 3.19,
      conversions: 284,
      ctr: 2.1,
      cpc: 1.45,
      optimizationScore: 72,
      aiRecommendations: 5,
      lastOptimized: '2024-01-14T15:45:00Z'
    }
  ],
  abTests: [
    {
      id: 'test_1',
      name: 'Headline Variation Test',
      status: 'running',
      progress: 0.65,
      significance: 0.89,
      winner: 'Variant B',
      improvement: 0.15,
      remainingDays: 3,
      sampleSize: 1250,
      targetSampleSize: 2000
    },
    {
      id: 'test_2',
      name: 'Audience Targeting Test',
      status: 'completed',
      progress: 1.0,
      significance: 0.95,
      winner: 'Variant A',
      improvement: 0.22,
      remainingDays: 0,
      sampleSize: 3000,
      targetSampleSize: 3000
    }
  ],
  learningSystem: {
    totalInsights: 47,
    appliedRecommendations: 23,
    averageImprovement: 0.18,
    learningAccuracy: 0.84,
    recentLearnings: [
      {
        id: 'learn_1',
        title: 'Mobile users prefer video ads',
        confidence: 0.91,
        impact: 'high',
        appliedTo: 5,
        dateDiscovered: '2024-01-10'
      },
      {
        id: 'learn_2',
        title: 'Weekend campaigns show 20% better performance',
        confidence: 0.78,
        impact: 'medium',
        appliedTo: 3,
        dateDiscovered: '2024-01-08'
      }
    ]
  }
}

test.describe('AI Performance Dashboard E2E Tests', () => {
  let page: Page

  test.beforeEach(async ({ browser }) => {
    page = await browser.newPage()
    
    // Mock API responses for dashboard data
    await page.route('**/api/ai/dashboard/**', async (route) => {
      const url = route.request().url()
      
      if (url.includes('/insights')) {
        await route.fulfill({ json: mockDashboardData.aiInsights })
      } else if (url.includes('/metrics')) {
        await route.fulfill({ json: mockDashboardData.keyMetrics })
      } else if (url.includes('/campaigns')) {
        await route.fulfill({ json: mockDashboardData.campaignPerformance })
      } else if (url.includes('/ab-tests')) {
        await route.fulfill({ json: mockDashboardData.abTests })
      } else if (url.includes('/learning-system')) {
        await route.fulfill({ json: mockDashboardData.learningSystem })
      }
    })

    // Navigate to AI Performance Dashboard
    await page.goto('http://localhost:3000/ai/performance-dashboard')
    await page.waitForLoadState('networkidle')
  })

  test('should load and display AI insights correctly', async () => {
    await test.step('Verify AI Insights Section', async () => {
      // Wait for insights to load
      await page.waitForSelector('.ai-insights-section', { timeout: 10000 })
      
      // Verify insights are displayed
      await expect(page.locator('.insight-card')).toHaveCount(2)
      
      // Check first insight
      const firstInsight = page.locator('.insight-card').first()
      await expect(firstInsight.locator('.insight-title')).toContainText('Budget Reallocation Opportunity')
      await expect(firstInsight.locator('.confidence-score')).toContainText('87%')
      await expect(firstInsight.locator('.expected-improvement')).toContainText('23%')
      await expect(firstInsight.locator('.impact-badge')).toContainText('High')
      
      // Check action required indicator
      await expect(firstInsight.locator('.action-required')).toBeVisible()
      
      // Test insight interaction
      await firstInsight.click()
      await expect(page.locator('.insight-details-modal')).toBeVisible()
      await page.click('.modal-close')
    })
  })

  test('should display key metrics overview', async () => {
    await test.step('Verify Key Metrics Section', async () => {
      await page.waitForSelector('.key-metrics-overview', { timeout: 10000 })
      
      // Verify metric cards
      await expect(page.locator('.metric-card')).toHaveCount(8)
      
      // Check specific metrics
      await expect(page.locator('[data-metric="total-spend"]')).toContainText('$45,230.50')
      await expect(page.locator('[data-metric="total-revenue"]')).toContainText('$189,450.75')
      await expect(page.locator('[data-metric="overall-roas"]')).toContainText('4.19')
      await expect(page.locator('[data-metric="active-campaigns"]')).toContainText('12')
      await expect(page.locator('[data-metric="conversions"]')).toContainText('1,847')
      
      // Test metric trend indicators
      await expect(page.locator('.trend-indicator.positive')).toBeVisible()
    })
  })

  test('should show campaign performance matrix with different views', async () => {
    await test.step('Verify Campaign Performance Matrix', async () => {
      await page.waitForSelector('.campaign-performance-matrix', { timeout: 10000 })
      
      // Test Performance View (default)
      await expect(page.locator('.view-tab.active')).toContainText('Performance')
      await expect(page.locator('.campaign-row')).toHaveCount(2)
      
      // Check campaign data
      const firstCampaign = page.locator('.campaign-row').first()
      await expect(firstCampaign.locator('.campaign-name')).toContainText('Summer Sale Campaign')
      await expect(firstCampaign.locator('.roas-value')).toContainText('4.18')
      await expect(firstCampaign.locator('.spend-value')).toContainText('$12,500')
      
      // Test Optimization View
      await page.click('.view-tab[data-view="optimization"]')
      await expect(page.locator('.view-tab.active')).toContainText('Optimization')
      await expect(page.locator('.optimization-score')).toBeVisible()
      await expect(page.locator('.ai-recommendations-count')).toContainText('3')
      
      // Test Prediction View
      await page.click('.view-tab[data-view="prediction"]')
      await expect(page.locator('.view-tab.active')).toContainText('Prediction')
      await expect(page.locator('.predicted-performance')).toBeVisible()
      
      // Test campaign actions
      await page.click('.campaign-actions-btn')
      await expect(page.locator('.campaign-actions-menu')).toBeVisible()
      await expect(page.locator('.action-optimize')).toContainText('Optimize Now')
      await expect(page.locator('.action-view-details')).toContainText('View Details')
    })
  })

  test('should display A/B testing intelligence', async () => {
    await test.step('Verify A/B Testing Section', async () => {
      await page.waitForSelector('.ab-testing-intelligence', { timeout: 10000 })
      
      // Verify test cards
      await expect(page.locator('.ab-test-card')).toHaveCount(2)
      
      // Check running test
      const runningTest = page.locator('.ab-test-card[data-status="running"]')
      await expect(runningTest.locator('.test-name')).toContainText('Headline Variation Test')
      await expect(runningTest.locator('.progress-bar')).toHaveAttribute('style', /width: 65%/)
      await expect(runningTest.locator('.significance-score')).toContainText('89%')
      await expect(runningTest.locator('.current-winner')).toContainText('Variant B')
      await expect(runningTest.locator('.remaining-days')).toContainText('3 days')
      
      // Check completed test
      const completedTest = page.locator('.ab-test-card[data-status="completed"]')
      await expect(completedTest.locator('.test-name')).toContainText('Audience Targeting Test')
      await expect(completedTest.locator('.final-winner')).toContainText('Variant A')
      await expect(completedTest.locator('.improvement-percentage')).toContainText('22%')
      
      // Test statistical significance indicator
      await expect(completedTest.locator('.significance-badge.high')).toBeVisible()
      
      // Test test details modal
      await runningTest.click()
      await expect(page.locator('.test-details-modal')).toBeVisible()
      await expect(page.locator('.statistical-analysis')).toBeVisible()
      await page.click('.modal-close')
    })
  })

  test('should show continuous learning system', async () => {
    await test.step('Verify Learning System Section', async () => {
      await page.waitForSelector('.continuous-learning-system', { timeout: 10000 })
      
      // Verify learning metrics
      await expect(page.locator('.total-insights')).toContainText('47')
      await expect(page.locator('.applied-recommendations')).toContainText('23')
      await expect(page.locator('.average-improvement')).toContainText('18%')
      await expect(page.locator('.learning-accuracy')).toContainText('84%')
      
      // Verify recent learnings
      await expect(page.locator('.learning-item')).toHaveCount(2)
      
      const firstLearning = page.locator('.learning-item').first()
      await expect(firstLearning.locator('.learning-title')).toContainText('Mobile users prefer video ads')
      await expect(firstLearning.locator('.confidence-score')).toContainText('91%')
      await expect(firstLearning.locator('.applied-count')).toContainText('Applied to 5 campaigns')
      
      // Test learning application
      await page.click('.apply-learning-btn')
      await expect(page.locator('.apply-learning-modal')).toBeVisible()
      await expect(page.locator('.campaign-selection')).toBeVisible()
      await page.click('.modal-close')
    })
  })

  test('should handle real-time updates', async () => {
    await test.step('Test Real-time Data Updates', async () => {
      // Wait for initial load
      await page.waitForSelector('.ai-insights-section', { timeout: 10000 })
      
      // Mock real-time update
      const updatedInsight = {
        id: '3',
        type: 'alert',
        title: 'Campaign Performance Alert',
        description: 'Campaign "Winter Collection" showing declining performance',
        impact: 'high',
        confidence: 0.94,
        expectedImprovement: 0.30,
        actionRequired: true,
        timestamp: new Date().toISOString()
      }
      
      // Simulate WebSocket update
      await page.evaluate((insight) => {
        window.dispatchEvent(new CustomEvent('ai-insight-update', {
          detail: insight
        }))
      }, updatedInsight)
      
      // Verify new insight appears
      await expect(page.locator('.insight-card')).toHaveCount(3)
      await expect(page.locator('.insight-card').last().locator('.insight-title'))
        .toContainText('Campaign Performance Alert')
      
      // Verify notification
      await expect(page.locator('.notification.new-insight')).toBeVisible()
    })
  })

  test('should filter and search functionality', async () => {
    await test.step('Test Filtering and Search', async () => {
      await page.waitForSelector('.ai-insights-section', { timeout: 10000 })
      
      // Test insight type filter
      await page.click('.filter-dropdown')
      await page.click('.filter-option[data-type="optimization"]')
      await expect(page.locator('.insight-card[data-type="optimization"]')).toHaveCount(1)
      await expect(page.locator('.insight-card[data-type="performance"]')).toHaveCount(0)
      
      // Reset filter
      await page.click('.filter-reset')
      await expect(page.locator('.insight-card')).toHaveCount(2)
      
      // Test search functionality
      await page.fill('.search-input', 'Budget')
      await expect(page.locator('.insight-card')).toHaveCount(1)
      await expect(page.locator('.insight-card .insight-title')).toContainText('Budget Reallocation')
      
      // Clear search
      await page.fill('.search-input', '')
      await expect(page.locator('.insight-card')).toHaveCount(2)
    })
  })

  test('should export dashboard data', async () => {
    await test.step('Test Data Export Functionality', async () => {
      await page.waitForSelector('.dashboard-actions', { timeout: 10000 })
      
      // Test PDF export
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.click('.export-pdf-btn')
      ])
      
      expect(download.suggestedFilename()).toMatch(/ai-performance-dashboard.*\.pdf/)
      
      // Test CSV export
      const [csvDownload] = await Promise.all([
        page.waitForEvent('download'),
        page.click('.export-csv-btn')
      ])
      
      expect(csvDownload.suggestedFilename()).toMatch(/dashboard-data.*\.csv/)
    })
  })

  test('should handle error states gracefully', async () => {
    await test.step('Test Error Handling', async () => {
      // Mock API error
      await page.route('**/api/ai/dashboard/insights', async (route) => {
        await route.fulfill({ status: 500, json: { error: 'Service unavailable' } })
      })
      
      await page.reload()
      
      // Verify error state
      await expect(page.locator('.error-state')).toBeVisible()
      await expect(page.locator('.error-message')).toContainText('Unable to load AI insights')
      
      // Test retry functionality
      await page.route('**/api/ai/dashboard/insights', async (route) => {
        await route.fulfill({ json: mockDashboardData.aiInsights })
      })
      
      await page.click('.retry-btn')
      await expect(page.locator('.ai-insights-section')).toBeVisible()
      await expect(page.locator('.insight-card')).toHaveCount(2)
    })
  })

  test('should be responsive on different screen sizes', async () => {
    await test.step('Test Responsive Design', async () => {
      // Test mobile view
      await page.setViewportSize({ width: 375, height: 667 })
      await page.waitForSelector('.ai-insights-section', { timeout: 10000 })
      
      // Verify mobile layout
      await expect(page.locator('.dashboard-container')).toHaveClass(/mobile-layout/)
      await expect(page.locator('.metric-card')).toHaveCSS('width', /100%/)
      
      // Test tablet view
      await page.setViewportSize({ width: 768, height: 1024 })
      await expect(page.locator('.dashboard-container')).toHaveClass(/tablet-layout/)
      
      // Test desktop view
      await page.setViewportSize({ width: 1920, height: 1080 })
      await expect(page.locator('.dashboard-container')).toHaveClass(/desktop-layout/)
    })
  })

  test('should maintain performance with large datasets', async () => {
    await test.step('Test Performance with Large Data', async () => {
      // Mock large dataset
      const largeCampaignData = Array.from({ length: 100 }, (_, i) => ({
        id: `camp_${i}`,
        name: `Campaign ${i}`,
        status: 'active',
        spend: Math.random() * 10000,
        revenue: Math.random() * 40000,
        roas: Math.random() * 5,
        conversions: Math.floor(Math.random() * 1000),
        ctr: Math.random() * 5,
        cpc: Math.random() * 3,
        optimizationScore: Math.floor(Math.random() * 100),
        aiRecommendations: Math.floor(Math.random() * 10),
        lastOptimized: new Date().toISOString()
      }))
      
      await page.route('**/api/ai/dashboard/campaigns', async (route) => {
        await route.fulfill({ json: largeCampaignData })
      })
      
      const startTime = Date.now()
      await page.reload()
      await page.waitForSelector('.campaign-performance-matrix', { timeout: 15000 })
      const loadTime = Date.now() - startTime
      
      // Verify performance is acceptable (< 10 seconds)
      expect(loadTime).toBeLessThan(10000)
      
      // Verify virtual scrolling for large datasets
      await expect(page.locator('.virtual-scroll-container')).toBeVisible()
      
      // Test pagination
      await expect(page.locator('.pagination-controls')).toBeVisible()
      await page.click('.next-page-btn')
      await expect(page.locator('.campaign-row')).toHaveCount(20) // Assuming 20 per page
    })
  })
})

test.describe('Dashboard Integration Tests', () => {
  test('should integrate with campaign management', async ({ page }) => {
    await page.goto('http://localhost:3000/ai/performance-dashboard')
    await page.waitForSelector('.campaign-performance-matrix', { timeout: 10000 })
    
    // Click on campaign to view details
    await page.click('.campaign-row .view-details-btn')
    
    // Should navigate to campaign details page
    await expect(page).toHaveURL(/\/campaigns\/.*\/details/)
    await expect(page.locator('.campaign-details-header')).toBeVisible()
  })

  test('should integrate with A/B testing workflow', async ({ page }) => {
    await page.goto('http://localhost:3000/ai/performance-dashboard')
    await page.waitForSelector('.ab-testing-intelligence', { timeout: 10000 })
    
    // Click to create new A/B test
    await page.click('.create-ab-test-btn')
    
    // Should open A/B test creation modal
    await expect(page.locator('.ab-test-creation-modal')).toBeVisible()
    await expect(page.locator('.test-configuration-form')).toBeVisible()
  })

  test('should sync with learning system updates', async ({ page }) => {
    await page.goto('http://localhost:3000/ai/performance-dashboard')
    await page.waitForSelector('.continuous-learning-system', { timeout: 10000 })
    
    // Apply a learning to campaigns
    await page.click('.apply-learning-btn')
    await page.waitForSelector('.apply-learning-modal')
    
    // Select campaigns and apply
    await page.check('.campaign-checkbox[data-id="camp_1"]')
    await page.check('.campaign-checkbox[data-id="camp_2"]')
    await page.click('.apply-to-selected-btn')
    
    // Verify success notification
    await expect(page.locator('.success-notification')).toContainText('Learning applied to 2 campaigns')
    
    // Verify learning is marked as applied
    await expect(page.locator('.learning-item .applied-status')).toContainText('Recently Applied')
  })
})