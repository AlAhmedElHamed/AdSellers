# AdSellers Permission System Analysis

## Overview

This document provides a comprehensive analysis of the permission system issues in the AdSellers project, including role structures, dashboard components, API endpoints, and identified problems with their solutions.

## 🚨 Critical Issues Identified

### 1. API Endpoint Mismatches
- **Frontend expects**: `/api/v1/agency/*` endpoints
- **Backend provides**: `/api/v1/dashboard/agency/overview` only
- **Result**: 404 Not Found errors

### 2. Authorization Problems
- **Frontend calls**: `/api/v1/admin/dashboard/stats`
- **Backend response**: 401 Unauthorized
- **Cause**: Role-based authorization not properly configured

## 📋 Current Role Structure

Based on the Prisma schema and middleware analysis:

### Defined Roles
| Role | Description | Access Level |
|------|-------------|-------------|
| `super_admin` | Highest level access | Full system control |
| `admin` | Administrative access | User/team management |
| `agency` | Agency-level access | Team and client management |
| `media_buyer` | Campaign management | Campaign operations |
| `tech_support` | Technical support | System monitoring |
| `user` | Basic user access | Limited functionality |

### Role Assignment
- Roles are stored in `UserRole` model with many-to-many relationship
- Team-specific roles supported via `teamId` field
- Primary role determined by first role in `userRoles` array

## 🖥️ Dashboard Components Analysis

## Role-Based Dashboard Access

### Super Admin Dashboard
- **Route**: `/superadmin/dashboard`
- **Access**: `super_admin` only
- **API Endpoints**: 
  - `GET /api/v1/superadmin/dashboard/overview` - System health, user, team, campaign, and lead statistics
  - `GET /api/v1/superadmin/dashboard/analytics` - Detailed analytics with timeframe filtering
- **Features**: 
  - System overview and health monitoring
  - User management across all roles
  - Agency oversight and approval
  - System-wide analytics and reporting
  - Security and audit logs

### Admin Dashboard
- **Route**: `/admin/dashboard`
- **Access**: `admin`, `super_admin`
- **API Endpoints**:
  - `GET /api/v1/admin/dashboard/stats` - User management and system-wide statistics
  - `GET /api/v1/admin/dashboard/overview` - Recent activities and system health
- **Features**:
  - User management within organization
  - Agency management and oversight
  - Campaign approval workflows
  - Organizational analytics

### Agency Dashboard
- **Route**: `/agency/dashboard`
- **Access**: `agency`, `admin`, `super_admin`
- **API Endpoints**:
  - `GET /api/v1/agency/stats` - Agency-specific dashboard statistics
  - `GET /api/v1/agency/campaigns` - Agency campaigns
  - `GET /api/v1/agency/team` - Team management
  - `GET /api/v1/agency/clients` - Client management
- **Features**:
  - Team management
  - Client management
  - Campaign oversight
  - Performance analytics
  - Media buyer coordination

### Media Buyer Dashboard
- **Route**: `/mediabuyer/dashboard`
- **Access**: `media_buyer`, `agency`, `admin`, `super_admin`
- **API Endpoints**:
  - `GET /api/v1/mediabuyer/stats` - Media buyer dashboard statistics
  - `GET /api/v1/mediabuyer/campaigns` - Media buyer campaigns
  - `GET /api/v1/mediabuyer/adsets` - Ad set management
- **Features**:
  - Campaign management
  - Ad set optimization
  - Performance tracking
  - Creative management

### Tech Support Dashboard
- **Route**: `/techsupport/dashboard`
- **Access**: `tech_support`, `admin`, `super_admin`
- **API Endpoints**:
  - `GET /api/v1/techsupport/stats` - Tech support dashboard statistics
  - `GET /api/v1/techsupport/tickets` - Ticket management
  - `GET /api/v1/techsupport/system` - System health monitoring
- **Features**:
  - Ticket management
  - System health monitoring
  - User support tools
  - Technical documentation access

### 1. AgencyDashboard.tsx
**Location**: `frontend/src/pages/dashboards/AgencyDashboard.tsx`

**API Calls Made**:
```typescript
// ❌ MISSING ENDPOINTS
GET /api/v1/agency/stats          // Line ~75 - Agency statistics
GET /api/v1/agency/campaigns      // Line ~85 - Campaign list
GET /api/v1/agency/team          // Line ~95 - Team members
GET /api/v1/agency/clients       // Line ~152 - Client list
```

**Expected Data Structures**:
- `AgencyStats`: totalCampaigns, activeCampaigns, totalSpend, totalRevenue, teamMembers, clientCount
- `Campaign[]`: id, name, client, status, budget, spent, performance metrics
- `TeamMember[]`: id, name, email, role, activeCampaigns, performance
- `Client[]`: id, name, industry, activeCampaigns, totalSpend, status

### 2. AdminDashboard.tsx
**Location**: `frontend/src/pages/dashboards/AdminDashboard.tsx`

**API Calls Made**:
```typescript
// ❌ MISSING ENDPOINTS
GET /api/v1/admin/stats           // Admin statistics
GET /api/v1/admin/users           // User management
GET /api/v1/admin/agencies        // Agency management
GET /api/v1/admin/approvals/pending // Pending approvals
```

### 3. MediaBuyerDashboard.tsx
**Location**: `frontend/src/pages/dashboards/MediaBuyerDashboard.tsx`

**API Calls Made**:
```typescript
// ❌ MISSING ENDPOINTS
GET /api/v1/mediabuyer/stats      // Media buyer statistics
GET /api/v1/mediabuyer/campaigns  // User's campaigns
```

### 4. SuperAdminDashboard.tsx
**Location**: `frontend/src/pages/dashboards/SuperAdminDashboard.tsx`

**API Calls Made**:
```typescript
// ✅ AVAILABLE
GET /api/v1/superadmin/dashboard/overview // Works correctly
```

### 5. TechSupportDashboard.tsx
**Location**: `frontend/src/pages/dashboards/TechSupportDashboard.tsx`

**API Calls Made**:
```typescript
// ❌ MISSING ENDPOINTS
GET /api/v1/techsupport/stats     // Tech support statistics
GET /api/v1/techsupport/tickets   // Support tickets
```

## 🔧 Backend API Endpoints Analysis

### Available Dashboard Endpoints
**File**: `src/routes/dashboard.ts`

```typescript
// ✅ WORKING ENDPOINTS
GET /api/v1/superadmin/dashboard/overview  // Super admin dashboard
GET /api/v1/agency/dashboard/overview      // Agency dashboard (partial)
GET /api/v1/mediabuyer/dashboard/overview  // Media buyer dashboard
GET /api/v1/analytics/metrics             // General metrics
GET /api/v1/analytics/real-time           // Real-time metrics
GET /api/v1/analytics/top-campaigns       // Top performing campaigns
```

### Available Admin Endpoints
**File**: `src/routes/admin.ts`

```typescript
// ✅ WORKING ENDPOINTS (with proper authorization)
GET /api/v1/admin/teams/metrics          // Team metrics
GET /api/v1/admin/teams/top-performing   // Top performing teams
GET /api/v1/admin/activities             // System activities
GET /api/v1/admin/teams                  // All teams
POST /api/v1/admin/teams                 // Create team
GET /api/v1/admin/users/managers         // Get managers
```

### Authorization Middleware
**File**: `src/middleware/auth.ts`

```typescript
// Role-based authorization
export const authorize = (...roles: string[]) => {
  // Checks if user has required role
  // Returns 403 if insufficient permissions
}

// Applied to admin routes:
router.use(authorize('admin', 'super_admin', 'tech_support'))
```

## ✅ Implemented API Endpoints

### 1. Agency-Specific Endpoints
```typescript
// ✅ IMPLEMENTED:
GET /api/v1/agency/stats
GET /api/v1/agency/campaigns
GET /api/v1/agency/team
GET /api/v1/agency/clients
POST /api/v1/agency/campaigns
PUT /api/v1/agency/campaigns/:id
DELETE /api/v1/agency/campaigns/:id
```

### 2. Admin Dashboard Endpoints
```typescript
// ✅ IMPLEMENTED:
GET /api/v1/admin/dashboard/stats
GET /api/v1/admin/dashboard/overview
// ❌ STILL NEED TO IMPLEMENT:
GET /api/v1/admin/users
GET /api/v1/admin/agencies
GET /api/v1/admin/approvals/pending
POST /api/v1/admin/users
PUT /api/v1/admin/users/:id
DELETE /api/v1/admin/users/:id
```

### 3. Media Buyer Endpoints
```typescript
// ✅ IMPLEMENTED:
GET /api/v1/mediabuyer/stats
GET /api/v1/mediabuyer/campaigns
GET /api/v1/mediabuyer/adsets
POST /api/v1/mediabuyer/campaigns
PUT /api/v1/mediabuyer/campaigns/:id
```

### 4. Tech Support Endpoints
```typescript
// ✅ IMPLEMENTED:
GET /api/v1/techsupport/stats
GET /api/v1/techsupport/tickets
GET /api/v1/techsupport/system
POST /api/v1/techsupport/tickets
PUT /api/v1/techsupport/tickets/:id
```

### 5. Super Admin Dashboard Endpoints
```typescript
// ✅ IMPLEMENTED:
GET /api/v1/superadmin/dashboard/overview
GET /api/v1/superadmin/dashboard/analytics
```

## 🔐 Permission Matrix

| Endpoint | super_admin | admin | agency | media_buyer | tech_support | user |
|----------|-------------|-------|--------|-------------|--------------|------|
| `/api/v1/superadmin/*` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `/api/v1/admin/*` | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| `/api/v1/agency/*` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| `/api/v1/mediabuyer/*` | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| `/api/v1/techsupport/*` | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| `/api/v1/campaigns/*` | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| `/api/v1/leads/*` | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| `/api/v1/users/profile` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

## 🛠️ Recommended Solutions

### 1. Create Missing Route Files

#### Agency Routes (`src/routes/agency.ts`)
```typescript
import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Apply authentication and authorization
router.use(authenticate);
router.use(authorize('agency', 'admin', 'super_admin'));

// Agency-specific endpoints
router.get('/stats', getAgencyStats);
router.get('/campaigns', getAgencyCampaigns);
router.get('/team', getAgencyTeam);
router.get('/clients', getAgencyClients);

export default router;
```

#### Media Buyer Routes (`src/routes/mediabuyer.ts`)
```typescript
import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize('media_buyer', 'agency', 'admin', 'super_admin'));

router.get('/stats', getMediaBuyerStats);
router.get('/campaigns', getMediaBuyerCampaigns);

export default router;
```

#### Tech Support Routes (`src/routes/techsupport.ts`)
```typescript
import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize('tech_support', 'admin', 'super_admin'));

router.get('/stats', getTechSupportStats);
router.get('/tickets', getTechSupportTickets);
router.get('/system-health', getSystemHealth);

export default router;
```

### 2. Update Server.ts
```typescript
// Add to src/server.ts
import agencyRoutes from './routes/agency';
import mediabuyerRoutes from './routes/mediabuyer';
import techsupportRoutes from './routes/techsupport';

// Mount routes
app.use('/api/v1/agency', agencyRoutes);
app.use('/api/v1/mediabuyer', mediabuyerRoutes);
app.use('/api/v1/techsupport', techsupportRoutes);
```

### 3. Fix Admin Dashboard Authorization

#### Update Admin Routes
```typescript
// In src/routes/admin.ts
// Add missing dashboard stats endpoint
router.get('/dashboard/stats', asyncHandler(async (req: Request, res: Response) => {
  // Implementation for admin dashboard stats
}));
```

### 4. Implement Service Layer

#### Agency Service (`src/services/AgencyService.ts`)
```typescript
export class AgencyService {
  static async getAgencyStats(teamId: string) {
    // Get agency-specific statistics
  }
  
  static async getAgencyCampaigns(teamId: string, filters: any) {
    // Get campaigns for agency
  }
  
  static async getAgencyTeam(teamId: string) {
    // Get team members
  }
  
  static async getAgencyClients(teamId: string, search?: string) {
    // Get client accounts
  }
}
```

### 5. Database Schema Updates

#### Add Missing Fields to Team Model
```prisma
model Team {
  // ... existing fields
  parentTeamId  String?  // For client-agency relationships
  parentTeam    Team?    @relation("TeamHierarchy", fields: [parentTeamId], references: [id])
  childTeams    Team[]   @relation("TeamHierarchy")
  
  // Agency-specific fields
  isAgency      Boolean  @default(false)
  clientCount   Int      @default(0)
  totalRevenue  Decimal  @default(0)
}
```

### 6. Frontend API Client Updates

#### Update API Client (`frontend/src/services/api.ts`)
```typescript
// Add proper error handling for 401/403
export const apiClient = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
});

// Add response interceptor for auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      window.location.href = '/login';
    } else if (error.response?.status === 403) {
      // Handle forbidden - show permission error
      console.error('Insufficient permissions');
    }
    return Promise.reject(error);
  }
);
```

## 📋 Complete API Endpoints Reference

### Super Admin Endpoints

#### Dashboard & Analytics
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/superadmin/dashboard/overview` | ✅ | High | super_admin | System overview with health metrics |
| GET | `/api/v1/superadmin/stats` | ❌ | High | super_admin | Comprehensive system statistics |
| GET | `/api/v1/superadmin/analytics` | ❌ | Medium | super_admin | Advanced analytics and insights |
| GET | `/api/v1/superadmin/audit-logs` | ❌ | High | super_admin | System audit trail |

#### System Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/superadmin/system-health` | ❌ | High | super_admin | Real-time system health status |
| GET | `/api/v1/superadmin/performance` | ❌ | Medium | super_admin | System performance metrics |
| POST | `/api/v1/superadmin/maintenance` | ❌ | Medium | super_admin | Trigger maintenance tasks |
| GET | `/api/v1/superadmin/configurations` | ❌ | Low | super_admin | System configuration management |
| PUT | `/api/v1/superadmin/configurations` | ❌ | Low | super_admin | Update system configurations |

### Admin Endpoints

#### Dashboard
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/admin/dashboard/stats` | ❌ | High | admin, super_admin | Admin dashboard statistics |
| GET | `/api/v1/admin/dashboard/overview` | ❌ | High | admin, super_admin | Admin dashboard overview |

#### User Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/admin/users` | ❌ | High | admin, super_admin, tech_support | List all users with filters |
| GET | `/api/v1/admin/users/:id` | ❌ | High | admin, super_admin, tech_support | Get specific user details |
| POST | `/api/v1/admin/users` | ❌ | High | admin, super_admin | Create new user |
| PUT | `/api/v1/admin/users/:id` | ❌ | High | admin, super_admin | Update user information |
| DELETE | `/api/v1/admin/users/:id` | ❌ | Medium | admin, super_admin | Deactivate/delete user |
| POST | `/api/v1/admin/users/:id/roles` | ❌ | High | admin, super_admin | Assign roles to user |
| DELETE | `/api/v1/admin/users/:id/roles/:roleId` | ❌ | High | admin, super_admin | Remove role from user |

#### Agency Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/admin/agencies` | ❌ | High | admin, super_admin | List all agencies |
| GET | `/api/v1/admin/agencies/:id` | ❌ | High | admin, super_admin | Get agency details |
| POST | `/api/v1/admin/agencies` | ❌ | High | admin, super_admin | Create new agency |
| PUT | `/api/v1/admin/agencies/:id` | ❌ | High | admin, super_admin | Update agency information |
| DELETE | `/api/v1/admin/agencies/:id` | ❌ | Medium | admin, super_admin | Deactivate agency |

#### Approval Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/admin/approvals/pending` | ❌ | High | admin, super_admin | Get pending approvals |
| POST | `/api/v1/admin/approvals/:id/approve` | ❌ | High | admin, super_admin | Approve pending request |
| POST | `/api/v1/admin/approvals/:id/reject` | ❌ | High | admin, super_admin | Reject pending request |

#### Existing Admin Endpoints
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/admin/teams/metrics` | ✅ | Medium | admin, super_admin, tech_support | Team performance metrics |
| GET | `/api/v1/admin/teams/top-performing` | ✅ | Medium | admin, super_admin, tech_support | Top performing teams |
| GET | `/api/v1/admin/activities` | ✅ | Medium | admin, super_admin, tech_support | System activities log |
| GET | `/api/v1/admin/teams` | ✅ | High | admin, super_admin, tech_support | List all teams |
| POST | `/api/v1/admin/teams` | ✅ | High | admin, super_admin | Create new team |
| GET | `/api/v1/admin/users/managers` | ✅ | Medium | admin, super_admin, tech_support | Get all managers |

### Agency Endpoints

#### Dashboard
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/agency/stats` | ❌ | High | agency, admin, super_admin | Agency dashboard statistics |
| GET | `/api/v1/agency/dashboard/overview` | ✅ | High | agency, admin, super_admin | Agency overview (existing) |

#### Campaign Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/agency/campaigns` | ❌ | High | agency, admin, super_admin | List agency campaigns |
| GET | `/api/v1/agency/campaigns/:id` | ❌ | High | agency, admin, super_admin | Get campaign details |
| POST | `/api/v1/agency/campaigns` | ❌ | High | agency, admin, super_admin | Create new campaign |
| PUT | `/api/v1/agency/campaigns/:id` | ❌ | High | agency, admin, super_admin | Update campaign |
| DELETE | `/api/v1/agency/campaigns/:id` | ❌ | Medium | agency, admin, super_admin | Delete campaign |
| GET | `/api/v1/agency/campaigns/:id/performance` | ❌ | High | agency, admin, super_admin | Campaign performance metrics |

#### Team Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/agency/team` | ❌ | High | agency, admin, super_admin | List team members |
| GET | `/api/v1/agency/team/:id` | ❌ | High | agency, admin, super_admin | Get team member details |
| POST | `/api/v1/agency/team` | ❌ | High | agency, admin, super_admin | Add team member |
| PUT | `/api/v1/agency/team/:id` | ❌ | High | agency, admin, super_admin | Update team member |
| DELETE | `/api/v1/agency/team/:id` | ❌ | Medium | agency, admin, super_admin | Remove team member |
| GET | `/api/v1/agency/team/:id/performance` | ❌ | Medium | agency, admin, super_admin | Team member performance |

#### Client Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/agency/clients` | ❌ | High | agency, admin, super_admin | List agency clients |
| GET | `/api/v1/agency/clients/:id` | ❌ | High | agency, admin, super_admin | Get client details |
| POST | `/api/v1/agency/clients` | ❌ | High | agency, admin, super_admin | Add new client |
| PUT | `/api/v1/agency/clients/:id` | ❌ | High | agency, admin, super_admin | Update client information |
| DELETE | `/api/v1/agency/clients/:id` | ❌ | Medium | agency, admin, super_admin | Remove client |
| GET | `/api/v1/agency/clients/:id/campaigns` | ❌ | High | agency, admin, super_admin | Client's campaigns |
| GET | `/api/v1/agency/clients/:id/performance` | ❌ | Medium | agency, admin, super_admin | Client performance metrics |

### Media Buyer Endpoints

#### Dashboard
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/mediabuyer/stats` | ❌ | High | media_buyer, agency, admin, super_admin | Media buyer statistics |
| GET | `/api/v1/mediabuyer/dashboard/overview` | ✅ | High | media_buyer, agency, admin, super_admin | Media buyer overview (existing) |

#### Campaign Operations
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/mediabuyer/campaigns` | ❌ | High | media_buyer, agency, admin, super_admin | List assigned campaigns |
| GET | `/api/v1/mediabuyer/campaigns/:id` | ❌ | High | media_buyer, agency, admin, super_admin | Get campaign details |
| PUT | `/api/v1/mediabuyer/campaigns/:id` | ❌ | High | media_buyer, agency, admin, super_admin | Update campaign settings |
| POST | `/api/v1/mediabuyer/campaigns/:id/optimize` | ❌ | Medium | media_buyer, agency, admin, super_admin | Trigger campaign optimization |
| GET | `/api/v1/mediabuyer/campaigns/:id/insights` | ❌ | Medium | media_buyer, agency, admin, super_admin | Campaign insights and recommendations |

#### Performance Tracking
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/mediabuyer/performance` | ❌ | High | media_buyer, agency, admin, super_admin | Personal performance metrics |
| GET | `/api/v1/mediabuyer/analytics` | ❌ | Medium | media_buyer, agency, admin, super_admin | Detailed analytics dashboard |
| GET | `/api/v1/mediabuyer/reports` | ❌ | Medium | media_buyer, agency, admin, super_admin | Generate performance reports |

### Tech Support Endpoints

#### Dashboard
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/techsupport/stats` | ❌ | High | tech_support, admin, super_admin | Tech support statistics |
| GET | `/api/v1/techsupport/dashboard` | ❌ | High | tech_support, admin, super_admin | Tech support dashboard overview |

#### Ticket Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/techsupport/tickets` | ❌ | High | tech_support, admin, super_admin | List support tickets |
| GET | `/api/v1/techsupport/tickets/:id` | ❌ | High | tech_support, admin, super_admin | Get ticket details |
| PUT | `/api/v1/techsupport/tickets/:id` | ❌ | High | tech_support, admin, super_admin | Update ticket status |
| POST | `/api/v1/techsupport/tickets/:id/resolve` | ❌ | High | tech_support, admin, super_admin | Resolve ticket |
| POST | `/api/v1/techsupport/tickets/:id/escalate` | ❌ | Medium | tech_support, admin, super_admin | Escalate ticket |

#### System Monitoring
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/techsupport/system-health` | ❌ | High | tech_support, admin, super_admin | System health monitoring |
| GET | `/api/v1/techsupport/logs` | ❌ | Medium | tech_support, admin, super_admin | System logs access |
| GET | `/api/v1/techsupport/alerts` | ❌ | High | tech_support, admin, super_admin | Active system alerts |
| POST | `/api/v1/techsupport/alerts/:id/acknowledge` | ❌ | Medium | tech_support, admin, super_admin | Acknowledge alert |

### User (General) Endpoints

#### Profile Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/users/profile` | ✅ | High | All authenticated users | Get user profile |
| PUT | `/api/v1/users/profile` | ✅ | High | All authenticated users | Update user profile |
| POST | `/api/v1/users/change-password` | ✅ | High | All authenticated users | Change password |
| GET | `/api/v1/users/notifications` | ❌ | Medium | All authenticated users | Get user notifications |
| PUT | `/api/v1/users/notifications/:id/read` | ❌ | Medium | All authenticated users | Mark notification as read |

#### Cost Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/cost/summary` | ✅ | High | All authenticated users | Get user's spending summary |
| GET | `/api/cost/analytics` | ✅ | Medium | All authenticated users | Get detailed usage analytics |
| GET | `/api/cost/optimizations` | ✅ | Medium | pro_tier+ users | Get cost optimization recommendations |
| POST | `/api/cost/budget-limits` | ✅ | Medium | pro_tier+ users | Set budget limits for a service |
| GET | `/api/cost/budget-limits` | ✅ | Medium | All authenticated users | Get current budget limits |
| GET | `/api/cost/alerts` | ✅ | Medium | All authenticated users | Get cost alerts |
| GET | `/api/cost/comparison` | ✅ | Low | pro_tier+ users | Get cost comparison across time periods |

#### Subscription Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/subscriptions/plans` | ✅ | High | Public | Get all subscription plans |
| GET | `/api/v1/subscriptions/plans/:id` | ✅ | Medium | Public | Get specific subscription plan |

#### A/B Testing
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| POST | `/api/v1/ab-testing/strategy` | ✅ | High | All authenticated users | Generate test strategy |
| GET | `/api/v1/ab-testing/monitor/:testId` | ✅ | High | All authenticated users | Monitor test significance |
| GET | `/api/v1/ab-testing/predict/:testId` | ✅ | Medium | All authenticated users | Predict winner |
| GET | `/api/v1/ab-testing/results/:testId` | ✅ | High | All authenticated users | Interpret test results |
| POST | `/api/v1/ab-testing/create` | ✅ | High | All authenticated users | Create a new A/B test |
| POST | `/api/v1/ab-testing/start/:testId` | ✅ | High | All authenticated users | Start a test |
| POST | `/api/v1/ab-testing/stop/:testId` | ✅ | High | All authenticated users | Stop a test |
| GET | `/api/v1/ab-testing/status/:testId` | ✅ | Medium | All authenticated users | Get test status |

#### Security Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/security/permissions` | ✅ | Medium | admin, super_admin | Get all permissions |
| POST | `/api/v1/security/permissions` | ✅ | Medium | admin, super_admin | Create a new permission |
| GET | `/api/v1/security/roles` | ✅ | Medium | admin, super_admin | Get all roles |
| POST | `/api/v1/security/roles` | ✅ | Medium | admin, super_admin | Create a new role |

#### Support System
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/support/metrics` | ✅ | High | tech_support, admin, super_admin | Get support metrics |
| GET | `/api/v1/support/tickets/metrics` | ✅ | High | tech_support, admin, super_admin | Get ticket metrics |
| GET | `/api/v1/support/team/performance` | ✅ | Medium | tech_support, admin, super_admin | Get team performance metrics |
| GET | `/api/v1/support/sla/metrics` | ✅ | Medium | tech_support, admin, super_admin | Get SLA metrics |
| GET | `/api/v1/support/channels/metrics` | ✅ | Medium | tech_support, admin, super_admin | Get channel metrics |

#### Analytics (Future Implementation)
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/analytics/dashboard` | 🚧 | Low | All authenticated users | Get dashboard analytics |
| GET | `/api/v1/analytics/campaigns` | 🚧 | Low | All authenticated users | Get campaign analytics |
| GET | `/api/v1/analytics/leads` | 🚧 | Low | All authenticated users | Get lead analytics |
| GET | `/api/v1/analytics/performance` | 🚧 | Low | All authenticated users | Get performance analytics |
| POST | `/api/v1/analytics/reports` | 🚧 | Low | All authenticated users | Generate custom report |

#### Payment Management
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/payments/gateways` | ✅ | Medium | All authenticated users | Get available payment gateways |
| GET | `/api/v1/payments/gateways/available` | ✅ | Medium | All authenticated users | Get available payment gateways |
| GET | `/api/v1/payments/gateways/best` | ✅ | Medium | All authenticated users | Get best payment gateway for currency/country |
| GET | `/api/v1/payments/gateways/:type` | ✅ | Medium | All authenticated users | Get specific payment gateway |
| GET | `/api/v1/payments/methods` | ✅ | High | All authenticated users | Get user's payment methods |
| POST | `/api/v1/payments/methods` | ✅ | High | All authenticated users | Attach payment method |
| DELETE | `/api/v1/payments/methods/:id` | ✅ | Medium | All authenticated users | Remove payment method |
| POST | `/api/v1/payments/process` | ✅ | High | All authenticated users | Process payment |
| GET | `/api/v1/payments/history` | ✅ | Medium | All authenticated users | Get payment history |

#### Health & Status Monitoring
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/health` | ✅ | High | Public | Basic health check |
| GET | `/api/v1/health/full` | ✅ | Medium | admin, super_admin | Comprehensive health check |
| GET | `/api/v1/health/readiness` | ✅ | High | Public | Readiness probe |
| GET | `/api/v1/health/liveness` | ✅ | High | Public | Liveness probe |
| GET | `/api/v1/status/system` | ✅ | Medium | admin, super_admin | Get system status |
| GET | `/api/v1/status/user` | ✅ | Medium | All authenticated users | Get user-specific status |
| GET | `/api/v1/status/service/:serviceName` | ✅ | Medium | admin, super_admin | Get service-specific status |
| GET | `/api/v1/status/phase1` | ✅ | Low | admin, super_admin | Get Phase 1 implementation status |

#### Meta Ads Integration
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| POST | `/api/v1/meta-ads/oauth/init` | ✅ | High | All authenticated users | Initialize Meta OAuth flow |
| POST | `/api/v1/meta-ads/oauth/callback` | ✅ | High | All authenticated users | Handle Meta OAuth callback |
| GET | `/api/v1/meta-ads/accounts/:userId` | ✅ | High | All authenticated users | Get user's Meta ad accounts |
| POST | `/api/v1/meta-ads/accounts/:userId/select` | ✅ | High | All authenticated users | Set active Meta ad account |
| POST | `/api/v1/meta-ads/convert` | ✅ | High | All authenticated users | Convert AI recommendations to Meta campaigns |
| POST | `/api/v1/meta-ads/deploy/:userId` | ✅ | High | All authenticated users | Deploy campaigns to Meta Ads |
| GET | `/api/v1/meta-ads/performance/:userId/:campaignId` | ✅ | Medium | All authenticated users | Get Meta campaign performance |
| GET | `/api/v1/meta-ads/status/:userId` | ✅ | Medium | All authenticated users | Get Meta connection status |
| POST | `/api/v1/meta-ads/disconnect/:userId` | ✅ | Medium | All authenticated users | Disconnect Meta account |
| GET | `/api/v1/meta-ads/test/:userId` | ✅ | Low | All authenticated users | Test Meta API connection |

#### Google Ads Integration
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| POST | `/api/v1/google-ads/oauth/init` | ✅ | High | All authenticated users | Initialize Google OAuth flow |
| POST | `/api/v1/google-ads/oauth/callback` | ✅ | High | All authenticated users | Handle Google OAuth callback |
| GET | `/api/v1/google-ads/accounts/:userId` | ✅ | High | All authenticated users | Get user's Google ad accounts |
| POST | `/api/v1/google-ads/accounts/:userId/select` | ✅ | High | All authenticated users | Set active Google ad account |
| GET | `/api/v1/google-ads/:customerId/campaigns` | ✅ | High | All authenticated users | Get Google campaigns |
| POST | `/api/v1/google-ads/:customerId/campaigns` | ✅ | High | All authenticated users | Create Google campaign |
| GET | `/api/v1/google-ads/:customerId/adgroups` | ✅ | Medium | All authenticated users | Get Google ad groups |
| POST | `/api/v1/google-ads/:customerId/adgroups` | ✅ | Medium | All authenticated users | Create Google ad group |
| GET | `/api/v1/google-ads/:customerId/ads` | ✅ | Medium | All authenticated users | Get Google ads |
| POST | `/api/v1/google-ads/:customerId/ads` | ✅ | Medium | All authenticated users | Create Google ad |
| GET | `/api/v1/google-ads/:customerId/keywords` | ✅ | Medium | All authenticated users | Get Google keywords |
| POST | `/api/v1/google-ads/:customerId/keywords` | ✅ | Medium | All authenticated users | Add Google keywords |
| GET | `/api/v1/google-ads/:customerId/reports` | ✅ | Medium | All authenticated users | Get Google Ads reports |
| POST | `/api/v1/google-ads/convert` | ✅ | High | All authenticated users | Convert AI recommendations to Google campaigns |
| POST | `/api/v1/google-ads/deploy/:userId` | ✅ | High | All authenticated users | Deploy campaigns to Google Ads |
| GET | `/api/v1/google-ads/performance/:userId/:campaignId` | ✅ | Medium | All authenticated users | Get Google campaign performance |
| GET | `/api/v1/google-ads/status/:userId` | ✅ | Medium | All authenticated users | Get Google connection status |
| POST | `/api/v1/google-ads/disconnect/:userId` | ✅ | Medium | All authenticated users | Disconnect Google account |
| GET | `/api/v1/google-ads/test/:userId` | ✅ | Low | All authenticated users | Test Google API connection |
| POST | `/api/v1/google-ads/recommendations` | ✅ | Medium | All authenticated users | Generate Google Ads recommendations |

#### AI Services
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| POST | `/api/v1/ai/analyze` | ✅ | High | All authenticated users | Comprehensive website analysis |
| POST | `/api/v1/ai/quick-analyze` | ✅ | High | All authenticated users | Quick website analysis |
| POST | `/api/v1/ai/test-access` | ✅ | Medium | All authenticated users | Test website accessibility |
| GET | `/api/v1/ai/analysis/:analysisId` | ✅ | Medium | All authenticated users | Get analysis by ID |
| GET | `/api/v1/ai/history` | ✅ | Medium | All authenticated users | Get analysis history |
| GET | `/api/v1/ai/health` | ✅ | Medium | All authenticated users | Get AI service health |
| POST | `/api/v1/ai/openai/recommendations` | ✅ | High | All authenticated users | Generate OpenAI recommendations |
| POST | `/api/v1/ai/openai/analyze` | ✅ | High | All authenticated users | Analyze with OpenAI |
| POST | `/api/v1/ai/initialize` | ✅ | Low | admin, super_admin | Initialize AI services |
| GET | `/api/v1/ai/website-analysis/*` | ✅ | Medium | All authenticated users | Website analysis endpoints |
| GET | `/api/v1/ai/ad-accounts/*` | ✅ | Medium | All authenticated users | Ad account integration endpoints |
| GET | `/api/v1/ai/recommendations/*` | ✅ | High | All authenticated users | AI recommendations endpoints |

### Shared/Common Endpoints

#### Dashboard Common
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/analytics/metrics` | ✅ | Medium | All authenticated users | General metrics |
| GET | `/api/v1/analytics/real-time` | ✅ | Medium | All authenticated users | Real-time data |
| GET | `/api/v1/analytics/top-campaigns` | ✅ | Medium | All authenticated users | Top performing campaigns |

#### Campaign Common
| Method | Endpoint | Status | Priority | Required Roles | Description |
|--------|----------|--------|----------|----------------|-------------|
| GET | `/api/v1/campaigns` | ✅ | High | All authenticated users | List accessible campaigns |
| GET | `/api/v1/campaigns/:id` | ✅ | High | All authenticated users | Get campaign details |
| GET | `/api/v1/campaigns/:id/analytics` | ✅ | Medium | All authenticated users | Campaign analytics |

## 📊 Data Structures

### Request/Response Models

#### AgencyStats
```typescript
interface AgencyStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpend: number;
  totalRevenue: number;
  teamMembers: number;
  clientCount: number;
  averageROAS: number;
  profitMargin: number;
  growthRate: number;
}
```

#### AdminStats
```typescript
interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalAgencies: number;
  totalCampaigns: number;
  systemHealth: 'healthy' | 'warning' | 'critical';
  pendingApprovals: number;
  revenueThisMonth: number;
  userGrowthRate: number;
}
```

#### MediaBuyerStats
```typescript
interface MediaBuyerStats {
  assignedCampaigns: number;
  activeCampaigns: number;
  totalSpend: number;
  averageROAS: number;
  conversions: number;
  performanceRating: number;
  optimizationOpportunities: number;
}
```

#### TechSupportStats
```typescript
interface TechSupportStats {
  openTickets: number;
  resolvedToday: number;
  averageResolutionTime: number;
  systemAlerts: number;
  criticalIssues: number;
  systemUptime: number;
  performanceScore: number;
}
```

#### Campaign
```typescript
interface Campaign {
  id: string;
  name: string;
  client: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  budget: number;
  spent: number;
  revenue: number;
  roas: number;
  conversions: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  startDate: string;
  endDate?: string;
  platform: string;
  assignedTo?: string;
}
```

#### TeamMember
```typescript
interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  activeCampaigns: number;
  totalSpend: number;
  averageROAS: number;
  performanceRating: number;
  joinedAt: string;
  lastActive: string;
}
```

#### Client
```typescript
interface Client {
  id: string;
  name: string;
  industry: string;
  activeCampaigns: number;
  totalSpend: number;
  totalRevenue: number;
  roas: number;
  status: 'active' | 'inactive' | 'pending';
  joinedAt: string;
  lastCampaign?: string;
}
```

#### User
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
  status: 'active' | 'inactive' | 'suspended';
  lastLogin?: string;
  createdAt: string;
  teamId?: string;
  profilePicture?: string;
}
```

#### Agency
```typescript
interface Agency {
  id: string;
  name: string;
  description?: string;
  totalClients: number;
  totalCampaigns: number;
  totalRevenue: number;
  teamSize: number;
  status: 'active' | 'inactive' | 'pending';
  createdAt: string;
  contactEmail: string;
}
```

#### SupportTicket
```typescript
interface SupportTicket {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  category: string;
}
```

## 📝 Implementation Priority

### Phase 1: Critical Fixes (Immediate)
1. ✅ Create agency routes file
2. ✅ Add missing admin dashboard stats endpoint
3. ✅ Update server.ts to mount new routes
4. ✅ Implement basic agency service methods

### Phase 2: Core Functionality (Week 1)
1. ✅ Implement media buyer routes
2. ✅ Implement tech support routes
3. ✅ Add proper error handling in frontend
4. ✅ Update database schema for team hierarchy

### Phase 3: Enhanced Features (Week 2)
1. ✅ Add comprehensive permission testing
2. ✅ Implement audit logging for permission changes
3. ✅ Add role management UI
4. ✅ Performance optimization for dashboard queries

## 🧪 Testing Strategy

### Unit Tests
- Test each route with different user roles
- Verify authorization middleware works correctly
- Test service layer methods

### Integration Tests
- Test complete dashboard loading flows
- Verify API endpoint responses match frontend expectations
- Test role-based access control

### Manual Testing Checklist
- [ ] Agency user can access agency dashboard
- [ ] Admin user can access admin dashboard
- [ ] Media buyer can access media buyer dashboard
- [ ] Tech support can access tech support dashboard
- [ ] Users get proper 403 errors for unauthorized access
- [ ] All dashboard data loads correctly

## 📊 Monitoring and Maintenance

### Metrics to Track
- API endpoint response times
- Authorization failure rates
- Dashboard loading performance
- User role distribution

### Regular Maintenance
- Review and update permissions quarterly
- Monitor for new authorization requirements
- Update documentation as roles evolve
- Performance optimization based on usage patterns

---

**Last Updated**: December 2024  
**Next Review**: January 2025  
**Owner**: Development Team