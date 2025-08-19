# AdSellers Platform - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Express.js Backend API]
    C --> D[PostgreSQL Database]
    C --> E[Redis Cache]
    C --> F[External Ad Platform APIs]
    C --> G[AI/ML Services]
    
    subgraph "Frontend Layer"
        B
        H[Material-UI Components]
        I[React Router]
        J[Zustand State Management]
        K[React Query]
    end
    
    subgraph "Backend Layer"
        C
        L[Prisma ORM]
        M[JWT Authentication]
        N[WebSocket Server]
        O[Queue System]
    end
    
    subgraph "Data Layer"
        D
        E
    end
    
    subgraph "External Services"
        F
        G
        P[Payment Gateways]
        Q[Email Services]
    end
```

## 2. Technology Description

- **Frontend**: React@18 + TypeScript + Material-UI@7 + Vite
- **Backend**: Express.js@4 + TypeScript + Prisma ORM
- **Database**: PostgreSQL with Redis caching
- **Authentication**: JWT with Passport.js OAuth strategies
- **Real-time**: Socket.io for live updates
- **State Management**: Zustand + React Query
- **Testing**: Vitest + React Testing Library + Playwright
- **Deployment**: Docker + Vercel/Railway

## 2.1 Current Implementation Status

### **🚀 PRODUCTION READY STATUS (January 2025)**

**Frontend Implementation: 90% Complete**
- ✅ **Enhanced Campaign Wizard**: 6-step process with AI integration
- ✅ **Advanced Projects Management**: Full CRUD with Material-UI DataGrid
- ✅ **AI Targeting Integration**: Backend `/api/v1/ai/generate-targeting` endpoint
- ✅ **Form Management**: React Hook Form + Zod validation
- ✅ **Error Handling**: Enhanced boundaries and user feedback
- ✅ **Auto-save Features**: Draft persistence with 30-second intervals
- ✅ **Role-based Dashboards**: All 5 user roles implemented
- ✅ **Authentication System**: JWT with OAuth integration
- ✅ **Real-time Updates**: WebSocket integration
- ✅ **Internationalization**: Arabic RTL support

**Backend Implementation: 95% Complete**
- ✅ **40+ API Endpoints**: Complete REST API coverage
- ✅ **Authentication & Authorization**: JWT + Passport.js
- ✅ **Database Schema**: PostgreSQL with Prisma ORM
- ✅ **Platform Integrations**: Meta, TikTok, Snapchat APIs
- ✅ **AI Services**: Gemini integration for targeting
- ✅ **Real-time Features**: Socket.io implementation
- ✅ **Payment System**: Backend infrastructure ready
- 🚧 **Advanced Analytics**: In progress

**Remaining Tasks (High Priority)**
- ⏳ **Payment & Subscription UI**: Frontend components needed
- ⏳ **Advanced AI Services Interface**: Multi-provider configuration
- ⏳ **TikTok & Snapchat Frontend**: Integration components
- ⏳ **Enhanced Analytics**: Advanced reporting dashboard

## 3. Route Definitions

| Route | Purpose |
|-------|----------|
| / | Landing page with platform overview and authentication |
| /dashboard | Role-based dashboard with personalized metrics and quick actions |
| /campaigns | Campaign management interface with creation wizard and bulk operations |
| /campaigns/:id | Individual campaign details with performance metrics and optimization tools |
| /analytics | Advanced reporting and analytics dashboard with custom report builder |
| /ai-assistant | AI-powered optimization recommendations and automated campaign management |
| /integrations | Platform connection management and OAuth configuration |
| /teams | User management, role assignments, and collaboration tools |
| /billing | Subscription management, usage tracking, and payment processing |
| /support | Help center, documentation, and support ticket system |
| /auth/login | User authentication with OAuth provider options |
| /auth/register | User registration with role selection |
| /auth/forgot-password | Password reset functionality |
| /auth/two-factor | Two-factor authentication setup and verification |
| /settings | Application settings and user preferences |

## 4. API Definitions

### 4.1 Core API

**Authentication APIs**
```
POST /api/auth/login
```

Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | User email address |
| password | string | true | User password |
| rememberMe | boolean | false | Extended session duration |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| success | boolean | Authentication status |
| token | string | JWT access token |
| refreshToken | string | JWT refresh token |
| user | object | User profile information |

Example:
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "rememberMe": true
}
```

**Campaign Management APIs**
```
GET /api/campaigns
POST /api/campaigns
PUT /api/campaigns/:id
DELETE /api/campaigns/:id
```

**Analytics APIs**
```
GET /api/analytics/dashboard
GET /api/analytics/campaigns/:id
POST /api/analytics/reports
```

**AI Assistant APIs**
```
GET /api/ai/recommendations
POST /api/ai/optimize
GET /api/ai/insights
```

**Platform Integration APIs**
```
GET /api/integrations/platforms
POST /api/integrations/connect
DELETE /api/integrations/disconnect
GET /api/integrations/sync-status
```

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Client Requests] --> B[Express.js Router]
    B --> C[Authentication Middleware]
    C --> D[Rate Limiting Middleware]
    D --> E[Validation Middleware]
    E --> F[Controller Layer]
    F --> G[Service Layer]
    G --> H[Repository Layer]
    H --> I[(PostgreSQL Database)]
    G --> J[(Redis Cache)]
    G --> K[External API Services]
    
    subgraph "Middleware Stack"
        C
        D
        E
        L[Error Handler]
        M[Security Headers]
        N[CORS]
    end
    
    subgraph "Business Logic"
        F
        G
        O[AI Services]
        P[Campaign Services]
        Q[Analytics Services]
    end
    
    subgraph "Data Access"
        H
        R[Prisma ORM]
        S[Query Optimization]
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USER ||--o{ CAMPAIGN : creates
    USER ||--o{ TEAM_MEMBER : belongs_to
    USER ||--o{ INTEGRATION : owns
    TEAM ||--o{ TEAM_MEMBER : contains
    TEAM ||--o{ CAMPAIGN : manages
    CAMPAIGN ||--o{ AD_SET : contains
    CAMPAIGN ||--o{ ANALYTICS_DATA : generates
    AD_SET ||--o{ AD : contains
    PLATFORM ||--o{ INTEGRATION : connects
    PLATFORM ||--o{ CAMPAIGN : hosts
    
    USER {
        uuid id PK
        string email
        string password_hash
        string name
        enum role
        boolean two_factor_enabled
        timestamp created_at
        timestamp updated_at
    }
    
    TEAM {
        uuid id PK
        string name
        uuid owner_id FK
        json settings
        timestamp created_at
        timestamp updated_at
    }
    
    CAMPAIGN {
        uuid id PK
        string name
        uuid user_id FK
        uuid team_id FK
        string platform
        json configuration
        enum status
        decimal budget
        timestamp start_date
        timestamp end_date
        timestamp created_at
        timestamp updated_at
    }
    
    INTEGRATION {
        uuid id PK
        uuid user_id FK
        string platform
        string access_token
        string refresh_token
        timestamp expires_at
        json metadata
        enum status
        timestamp created_at
        timestamp updated_at
    }
    
    ANALYTICS_DATA {
        uuid id PK
        uuid campaign_id FK
        date date
        integer impressions
        integer clicks
        integer conversions
        decimal spend
        decimal revenue
        json raw_data
        timestamp created_at
    }
```

### 6.2 Data Definition Language

**Users Table**
```sql
-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) DEFAULT 'media_buyer' CHECK (role IN ('super_admin', 'admin', 'media_buyer', 'agency', 'tech_support')),
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(255),
    email_verified BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
```

**Teams Table**
```sql
-- Create teams table
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_teams_owner_id ON teams(owner_id);
CREATE INDEX idx_teams_name ON teams(name);
```

**Campaigns Table**
```sql
-- Create campaigns table
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('meta', 'tiktok', 'snapchat', 'linkedin', 'google')),
    platform_campaign_id VARCHAR(255),
    configuration JSONB NOT NULL DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed', 'archived')),
    budget DECIMAL(12,2),
    daily_budget DECIMAL(12,2),
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX idx_campaigns_team_id ON campaigns(team_id);
CREATE INDEX idx_campaigns_platform ON campaigns(platform);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_created_at ON campaigns(created_at DESC);
```

**Integrations Table**
```sql
-- Create integrations table
CREATE TABLE integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('meta', 'tiktok', 'snapchat', 'linkedin', 'google')),
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked', 'error')),
    last_sync TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, platform)
);

-- Create indexes
CREATE INDEX idx_integrations_user_id ON integrations(user_id);
CREATE INDEX idx_integrations_platform ON integrations(platform);
CREATE INDEX idx_integrations_status ON integrations(status);
```

**Analytics Data Table**
```sql
-- Create analytics_data table
CREATE TABLE analytics_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    impressions INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    spend DECIMAL(12,2) DEFAULT 0,
    revenue DECIMAL(12,2) DEFAULT 0,
    ctr DECIMAL(5,4) DEFAULT 0,
    cpc DECIMAL(8,2) DEFAULT 0,
    cpm DECIMAL(8,2) DEFAULT 0,
    roas DECIMAL(8,2) DEFAULT 0,
    raw_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(campaign_id, date)
);

-- Create indexes
CREATE INDEX idx_analytics_campaign_id ON analytics_data(campaign_id);
CREATE INDEX idx_analytics_date ON analytics_data(date DESC);
CREATE INDEX idx_analytics_spend ON analytics_data(spend DESC);
CREATE INDEX idx_analytics_roas ON analytics_data(roas DESC);
```

**Initial Data**
```sql
-- Insert default super admin user
INSERT INTO users (email, password_hash, name, role, email_verified)
VALUES (
    'admin@adsellers.com',
    '$2b$10$example_hash_here',
    'Super Admin',
    'super_admin',
    TRUE
);

-- Insert sample team
INSERT INTO teams (name, owner_id)
SELECT 'Default Team', id FROM users WHERE email = 'admin@adsellers.com';
```