import { test, expect, Page } from '@playwright/test'
import { UserRole } from '../../src/types/auth'

// Test data
const testUsers = {
  superAdmin: {
    email: 'superadmin@adsellers.com',
    password: 'SuperAdmin123!',
    role: UserRole.SUPER_ADMIN
  },
  admin: {
    email: 'admin@adsellers.com',
    password: 'Admin123!',
    role: UserRole.ADMIN
  },
  mediaBuyer: {
    email: 'mediabuyer@adsellers.com',
    password: 'MediaBuyer123!',
    role: UserRole.MEDIA_BUYER
  },
  agency: {
    email: 'agency@adsellers.com',
    password: 'Agency123!',
    role: UserRole.AGENCY
  },
  techSupport: {
    email: 'support@adsellers.com',
    password: 'Support123!',
    role: UserRole.TECH_SUPPORT
  }
}

// Helper functions
async function loginUser(page: Page, userType: keyof typeof testUsers) {
  const user = testUsers[userType]
  
  await page.goto('/login')
  await page.fill('[data-testid="email-input"]', user.email)
  await page.fill('[data-testid="password-input"]', user.password)
  await page.click('[data-testid="login-button"]')
  
  // Wait for successful login and redirect
  await page.waitForURL('/dashboard')
  await expect(page.locator('[data-testid="user-menu"]')).toBeVisible()
}

async function logoutUser(page: Page) {
  await page.click('[data-testid="user-menu"]')
  await page.click('[data-testid="logout-button"]')
  await page.waitForURL('/login')
}

test.describe('Role-Based End-to-End Workflows', () => {
  test.beforeEach(async ({ page }) => {
    // Set up any necessary test data or mocks
    await page.goto('/')
  })

  test.describe('Super Admin Workflows', () => {
    test('super admin can access all system features', async ({ page }) => {
      await loginUser(page, 'superAdmin')
      
      // Verify super admin layout is loaded
      await expect(page.locator('[data-testid="super-admin-layout"]')).toBeVisible()
      
      // Check navigation items specific to super admin
      await expect(page.locator('[data-testid="nav-system-management"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-user-management"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-analytics"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-system-health"]')).toBeVisible()
      
      // Test system management access
      await page.click('[data-testid="nav-system-management"]')
      await expect(page.locator('[data-testid="system-management-page"]')).toBeVisible()
      
      // Test user management access
      await page.click('[data-testid="nav-user-management"]')
      await expect(page.locator('[data-testid="user-management-page"]')).toBeVisible()
      
      // Verify super admin dashboard metrics
      await page.goto('/dashboard')
      await expect(page.locator('[data-testid="total-users-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="system-health-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="global-revenue-metric"]')).toBeVisible()
    })

    test('super admin can manage users', async ({ page }) => {
      await loginUser(page, 'superAdmin')
      
      // Navigate to user management
      await page.click('[data-testid="nav-user-management"]')
      
      // Test creating a new user
      await page.click('[data-testid="create-user-button"]')
      await page.fill('[data-testid="new-user-email"]', 'newuser@test.com')
      await page.fill('[data-testid="new-user-name"]', 'New User')
      await page.selectOption('[data-testid="new-user-role"]', UserRole.MEDIA_BUYER)
      await page.click('[data-testid="save-user-button"]')
      
      // Verify user was created
      await expect(page.locator('[data-testid="user-list"]')).toContainText('newuser@test.com')
      
      // Test editing user
      await page.click('[data-testid="edit-user-newuser@test.com"]')
      await page.fill('[data-testid="edit-user-name"]', 'Updated User Name')
      await page.click('[data-testid="update-user-button"]')
      
      // Verify user was updated
      await expect(page.locator('[data-testid="user-list"]')).toContainText('Updated User Name')
    })

    test('super admin can view system health and analytics', async ({ page }) => {
      await loginUser(page, 'superAdmin')
      
      // Check system health dashboard
      await expect(page.locator('[data-testid="system-health-status"]')).toBeVisible()
      await expect(page.locator('[data-testid="server-uptime"]')).toBeVisible()
      await expect(page.locator('[data-testid="active-users-count"]')).toBeVisible()
      
      // Navigate to analytics
      await page.click('[data-testid="nav-analytics"]')
      await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible()
      await expect(page.locator('[data-testid="revenue-chart"]')).toBeVisible()
      await expect(page.locator('[data-testid="user-activity-chart"]')).toBeVisible()
    })
  })

  test.describe('Admin Workflows', () => {
    test('admin can access team management features', async ({ page }) => {
      await loginUser(page, 'admin')
      
      // Verify admin layout is loaded
      await expect(page.locator('[data-testid="admin-layout"]')).toBeVisible()
      
      // Check navigation items specific to admin
      await expect(page.locator('[data-testid="nav-team-management"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-campaign-oversight"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-reports"]')).toBeVisible()
      
      // Verify admin cannot access system management
      await expect(page.locator('[data-testid="nav-system-management"]')).not.toBeVisible()
      
      // Test team management access
      await page.click('[data-testid="nav-team-management"]')
      await expect(page.locator('[data-testid="team-management-page"]')).toBeVisible()
      
      // Verify admin dashboard metrics
      await page.goto('/dashboard')
      await expect(page.locator('[data-testid="team-performance-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="campaign-overview-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="monthly-revenue-metric"]')).toBeVisible()
    })

    test('admin can manage campaigns and view reports', async ({ page }) => {
      await loginUser(page, 'admin')
      
      // Navigate to campaign oversight
      await page.click('[data-testid="nav-campaign-oversight"]')
      
      // Test campaign management
      await expect(page.locator('[data-testid="campaign-list"]')).toBeVisible()
      await page.click('[data-testid="campaign-details-1"]')
      await expect(page.locator('[data-testid="campaign-performance-chart"]')).toBeVisible()
      
      // Test reports access
      await page.click('[data-testid="nav-reports"]')
      await expect(page.locator('[data-testid="reports-dashboard"]')).toBeVisible()
      await expect(page.locator('[data-testid="generate-report-button"]')).toBeVisible()
      
      // Generate a performance report
      await page.click('[data-testid="generate-report-button"]')
      await page.selectOption('[data-testid="report-type"]', 'performance')
      await page.click('[data-testid="confirm-generate-report"]')
      
      // Verify report generation
      await expect(page.locator('[data-testid="report-generation-success"]')).toBeVisible()
    })
  })

  test.describe('Media Buyer Workflows', () => {
    test('media buyer can manage their campaigns', async ({ page }) => {
      await loginUser(page, 'mediaBuyer')
      
      // Verify media buyer layout is loaded
      await expect(page.locator('[data-testid="media-buyer-layout"]')).toBeVisible()
      
      // Check navigation items specific to media buyer
      await expect(page.locator('[data-testid="nav-my-campaigns"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-leads"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-performance"]')).toBeVisible()
      
      // Verify media buyer cannot access admin features
      await expect(page.locator('[data-testid="nav-team-management"]')).not.toBeVisible()
      await expect(page.locator('[data-testid="nav-user-management"]')).not.toBeVisible()
      
      // Test campaign management
      await page.click('[data-testid="nav-my-campaigns"]')
      await expect(page.locator('[data-testid="my-campaigns-page"]')).toBeVisible()
      
      // Verify media buyer dashboard metrics
      await page.goto('/dashboard')
      await expect(page.locator('[data-testid="active-campaigns-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="total-spend-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="leads-generated-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="cost-per-lead-metric"]')).toBeVisible()
    })

    test('media buyer can create and manage campaigns', async ({ page }) => {
      await loginUser(page, 'mediaBuyer')
      
      // Navigate to campaigns
      await page.click('[data-testid="nav-my-campaigns"]')
      
      // Create new campaign
      await page.click('[data-testid="create-campaign-button"]')
      await page.fill('[data-testid="campaign-name"]', 'Test Campaign')
      await page.fill('[data-testid="campaign-budget"]', '5000')
      await page.selectOption('[data-testid="campaign-platform"]', 'facebook')
      await page.fill('[data-testid="campaign-target-audience"]', 'Adults 25-45')
      await page.click('[data-testid="save-campaign-button"]')
      
      // Verify campaign was created
      await expect(page.locator('[data-testid="campaign-list"]')).toContainText('Test Campaign')
      
      // Test campaign editing
      await page.click('[data-testid="edit-campaign-test-campaign"]')
      await page.fill('[data-testid="campaign-budget"]', '6000')
      await page.click('[data-testid="update-campaign-button"]')
      
      // Verify campaign was updated
      await expect(page.locator('[data-testid="campaign-budget-display"]')).toContainText('$6,000')
    })

    test('media buyer can track leads and performance', async ({ page }) => {
      await loginUser(page, 'mediaBuyer')
      
      // Navigate to leads
      await page.click('[data-testid="nav-leads"]')
      await expect(page.locator('[data-testid="leads-dashboard"]')).toBeVisible()
      await expect(page.locator('[data-testid="leads-table"]')).toBeVisible()
      
      // Test lead filtering
      await page.selectOption('[data-testid="lead-status-filter"]', 'qualified')
      await page.click('[data-testid="apply-filter-button"]')
      
      // Navigate to performance
      await page.click('[data-testid="nav-performance"]')
      await expect(page.locator('[data-testid="performance-dashboard"]')).toBeVisible()
      await expect(page.locator('[data-testid="performance-charts"]')).toBeVisible()
      
      // Test date range selection
      await page.click('[data-testid="date-range-picker"]')
      await page.click('[data-testid="last-30-days"]')
      await expect(page.locator('[data-testid="performance-data"]')).toBeVisible()
    })
  })

  test.describe('Agency Workflows', () => {
    test('agency can manage client accounts', async ({ page }) => {
      await loginUser(page, 'agency')
      
      // Verify agency layout is loaded
      await expect(page.locator('[data-testid="agency-layout"]')).toBeVisible()
      
      // Check navigation items specific to agency
      await expect(page.locator('[data-testid="nav-clients"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-projects"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-billing"]')).toBeVisible()
      
      // Test client management
      await page.click('[data-testid="nav-clients"]')
      await expect(page.locator('[data-testid="clients-page"]')).toBeVisible()
      
      // Verify agency dashboard metrics
      await page.goto('/dashboard')
      await expect(page.locator('[data-testid="total-clients-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="active-projects-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="client-satisfaction-metric"]')).toBeVisible()
    })

    test('agency can manage projects and billing', async ({ page }) => {
      await loginUser(page, 'agency')
      
      // Navigate to projects
      await page.click('[data-testid="nav-projects"]')
      await expect(page.locator('[data-testid="projects-dashboard"]')).toBeVisible()
      
      // Create new project
      await page.click('[data-testid="create-project-button"]')
      await page.fill('[data-testid="project-name"]', 'Client Campaign Project')
      await page.selectOption('[data-testid="project-client"]', 'client-1')
      await page.fill('[data-testid="project-budget"]', '25000')
      await page.click('[data-testid="save-project-button"]')
      
      // Navigate to billing
      await page.click('[data-testid="nav-billing"]')
      await expect(page.locator('[data-testid="billing-dashboard"]')).toBeVisible()
      await expect(page.locator('[data-testid="invoice-list"]')).toBeVisible()
    })
  })

  test.describe('Tech Support Workflows', () => {
    test('tech support can access support tools', async ({ page }) => {
      await loginUser(page, 'techSupport')
      
      // Verify tech support layout is loaded
      await expect(page.locator('[data-testid="tech-support-layout"]')).toBeVisible()
      
      // Check navigation items specific to tech support
      await expect(page.locator('[data-testid="nav-tickets"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-system-status"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-knowledge-base"]')).toBeVisible()
      
      // Test ticket management
      await page.click('[data-testid="nav-tickets"]')
      await expect(page.locator('[data-testid="tickets-dashboard"]')).toBeVisible()
      
      // Verify tech support dashboard metrics
      await page.goto('/dashboard')
      await expect(page.locator('[data-testid="open-tickets-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="resolved-today-metric"]')).toBeVisible()
      await expect(page.locator('[data-testid="avg-response-time-metric"]')).toBeVisible()
    })

    test('tech support can manage tickets and system status', async ({ page }) => {
      await loginUser(page, 'techSupport')
      
      // Navigate to tickets
      await page.click('[data-testid="nav-tickets"]')
      
      // Test ticket management
      await page.click('[data-testid="ticket-1"]')
      await expect(page.locator('[data-testid="ticket-details"]')).toBeVisible()
      await page.fill('[data-testid="ticket-response"]', 'This issue has been resolved.')
      await page.click('[data-testid="update-ticket-button"]')
      
      // Navigate to system status
      await page.click('[data-testid="nav-system-status"]')
      await expect(page.locator('[data-testid="system-status-dashboard"]')).toBeVisible()
      await expect(page.locator('[data-testid="server-health-indicators"]')).toBeVisible()
    })
  })

  test.describe('Cross-Role Security', () => {
    test('users cannot access unauthorized features', async ({ page }) => {
      // Test media buyer trying to access admin features
      await loginUser(page, 'mediaBuyer')
      
      // Try to navigate directly to admin-only pages
      await page.goto('/admin/users')
      await expect(page.locator('[data-testid="access-denied"]')).toBeVisible()
      
      await page.goto('/admin/system')
      await expect(page.locator('[data-testid="access-denied"]')).toBeVisible()
      
      // Logout and test admin trying to access super admin features
      await logoutUser(page)
      await loginUser(page, 'admin')
      
      await page.goto('/super-admin/system-management')
      await expect(page.locator('[data-testid="access-denied"]')).toBeVisible()
    })

    test('role-based navigation is properly restricted', async ({ page }) => {
      await loginUser(page, 'mediaBuyer')
      
      // Verify media buyer cannot see admin navigation items
      await expect(page.locator('[data-testid="nav-user-management"]')).not.toBeVisible()
      await expect(page.locator('[data-testid="nav-system-management"]')).not.toBeVisible()
      await expect(page.locator('[data-testid="nav-team-management"]')).not.toBeVisible()
      
      // Verify media buyer can only see their authorized navigation
      await expect(page.locator('[data-testid="nav-my-campaigns"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-leads"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-performance"]')).toBeVisible()
    })
  })

  test.describe('Role Switching and Session Management', () => {
    test('handles role changes correctly', async ({ page }) => {
      await loginUser(page, 'admin')
      
      // Verify admin layout
      await expect(page.locator('[data-testid="admin-layout"]')).toBeVisible()
      
      // Simulate role change (this would typically happen through admin action)
      // For testing, we'll logout and login as different role
      await logoutUser(page)
      await loginUser(page, 'mediaBuyer')
      
      // Verify layout changed
      await expect(page.locator('[data-testid="media-buyer-layout"]')).toBeVisible()
      await expect(page.locator('[data-testid="admin-layout"]')).not.toBeVisible()
    })

    test('maintains session security across role changes', async ({ page }) => {
      await loginUser(page, 'admin')
      
      // Verify session is active
      await expect(page.locator('[data-testid="user-menu"]')).toBeVisible()
      
      // Simulate session timeout or security event
      await page.evaluate(() => {
        localStorage.removeItem('auth_token')
        sessionStorage.clear()
      })
      
      // Try to access protected page
      await page.goto('/dashboard')
      
      // Should redirect to login
      await page.waitForURL('/login')
      await expect(page.locator('[data-testid="login-form"]')).toBeVisible()
    })
  })

  test.describe('Real-time Features', () => {
    test('real-time updates work correctly for different roles', async ({ page }) => {
      await loginUser(page, 'mediaBuyer')
      
      // Navigate to dashboard
      await page.goto('/dashboard')
      
      // Simulate real-time campaign update
      await page.evaluate(() => {
        // Simulate WebSocket message
        window.dispatchEvent(new CustomEvent('campaign-update', {
          detail: {
            campaignId: 'camp_123',
            status: 'active',
            spend: 1250,
            leads: 45
          }
        }))
      })
      
      // Verify dashboard updates
      await expect(page.locator('[data-testid="campaign-camp_123-status"]')).toContainText('active')
      await expect(page.locator('[data-testid="campaign-camp_123-spend"]')).toContainText('$1,250')
    })

    test('notifications are role-appropriate', async ({ page }) => {
      await loginUser(page, 'admin')
      
      // Simulate admin-specific notification
      await page.evaluate(() => {
        window.dispatchEvent(new CustomEvent('admin-notification', {
          detail: {
            type: 'team_alert',
            message: 'New team member requires approval'
          }
        }))
      })
      
      // Verify notification appears
      await expect(page.locator('[data-testid="notification-team_alert"]')).toBeVisible()
      
      // Switch to media buyer and verify they don't see admin notifications
      await logoutUser(page)
      await loginUser(page, 'mediaBuyer')
      
      await expect(page.locator('[data-testid="notification-team_alert"]')).not.toBeVisible()
    })
  })
})