# AdSellers Frontend - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[React Frontend Application]
    B --> C[Axios HTTP Client]
    C --> D[Express.js Backend API]
    B --> E[Socket.IO Client]
    E --> F[Socket.IO Server]
    
    subgraph "Frontend Layer"
        B
        G[React Query Cache]
        H[MUI Component Library]
        I[React Router]
        J[Zustand State Management]
    end
    
    subgraph "Backend Layer (Existing)"
        D
        F
        K[JWT Authentication]
        L[Role-Based Access Control]
    end
    
    subgraph "Data Layer (Existing)"
        M[PostgreSQL Database]
        N[Redis Cache]
        O[Prisma ORM]
    end
    
    subgraph "External Services (Existing)"
        P[Meta Ads API]
        Q[TikTok Ads API]
        R[Snapchat Ads API]
        S[AI Services]
        T[Payment Providers]
    end
    
    D --> M
    D --> N
    D --> P
    D --> Q
    D --> R
    D --> S
    D --> T
```

## 2. Technology Description

* **Frontend**: React\@18 + TypeScript + Vite

* **UI Framework**: MUI\@5 + MUI X (Data Grid, Date Pickers, Charts)

* **Routing**: React Router\@6 (Data Router API)

* **State Management**: Zustand + React Query (TanStack Query)

* **HTTP Client**: Axios with interceptors

* **Real-time**: Socket.IO Client

* **Forms**: React Hook Form + Zod validation

* **Charts**: Recharts + MUI X Charts

* **Internationalization**: react-i18next + i18next-browser-languagedetector

* **Languages**: English (LTR) + Arabic (RTL) with Google Cairo font

* **RTL Support**: MUI RTL theme + CSS-in-JS with stylis-plugin-rtl

* **Testing**: Vitest + React Testing Library

* **Build Tool**: Vite with TypeScript

* **Code Quality**: ESLint + Prettier + Husky

## 3. Route Definitions

| Route              | Purpose                                      |
| ------------------ | -------------------------------------------- |
| `/`                | Landing page with role-based redirect        |
| `/login`           | Authentication page with 2FA support         |
| `/register`        | User registration (invitation-based)         |
| `/forgot-password` | Password recovery flow                       |
| `/superadmin/*`    | Super Admin dashboard and management pages   |
| `/admin/*`         | Admin dashboard and user management          |
| `/support/*`       | Tech Support dashboard and ticket management |
| `/agency/*`        | Agency dashboard and team management         |
| `/mediabuyer/*`    | Media Buyer dashboard and campaign tools     |
| `/campaigns/*`     | Campaign management (role-gated)             |
| `/analytics/*`     | Analytics dashboards (role-gated)            |
| `/ai/*`            | AI assistant tools (role-gated)              |
| `/billing/*`       | Billing and payment management               |
| `/settings/*`      | User and team settings                       |
| `/profile`         | User profile management                      |
| `/unauthorized`    | Access denied page                           |
| `*`                | 404 Not Found page                           |

## 4. API Definitions

### 4.1 Core API Endpoints

**Authentication APIs**

```
POST /api/v1/auth/login
POST /api/v1/auth/logout
POST /api/v1/auth/refresh
POST /api/v1/auth/register
POST /api/v1/2fa/setup
POST /api/v1/2fa/verify
```

**User Management APIs**

```
GET /api/v1/users/profile
PUT /api/v1/users/profile
GET /api/v1/users/teams
POST /api/v1/users/avatar
```

**Dashboard APIs**

```
GET /api/v1/dashboard/superadmin/overview
GET /api/v1/dashboard/admin/metrics
GET /api/v1/dashboard/support/tickets
GET /api/v1/dashboard/agency/kpis
GET /api/v1/dashboard/mediabuyer/campaigns
```

**Campaign Management APIs**

```
GET /api/v1/campaigns
POST /api/v1/campaigns
GET /api/v1/campaigns/:id
PUT /api/v1/campaigns/:id
DELETE /api/v1/campaigns/:id
```

**Analytics APIs**

```
GET /api/v1/analytics/dashboard
GET /api/v1/analytics/campaigns
GET /api/v1/analytics/performance
GET /api/v1/analytics/export
```

**AI Service APIs**

```
POST /api/v1/ai/recommendations/comprehensive
POST /api/v1/ai/creative/ad-copy
POST /api/v1/ai/creative/visual
GET /api/v1/ai/recommendations/:id
```

**Platform Integration APIs**

```
POST /api/v1/meta-ads/oauth/init
GET /api/v1/meta-ads/accounts/:userId
POST /api/v1/tiktok-ads/connect
POST /api/v1/snapchat-ads/deploy
```

### 4.2 TypeScript Interface Definitions

```typescript
// User and Authentication Types
interface User {
  id: string;
  email: string;
  name: string;
  primaryRole: UserRoleType;
  teams: Team[];
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// Role and Permission Types
type UserRoleType = 'super_admin' | 'admin' | 'tech_support' | 'agency' | 'media_buyer';
type TeamRoleType = 'owner' | 'manager' | 'member' | 'viewer';

interface RolePermissions {
  role: UserRoleType;
  permissions: string[];
  dashboards: UserRoleType[];
}

// Dashboard Data Types
interface DashboardMetrics {
  totalUsers: number;
  activeUsers: number;
  totalCampaigns: number;
  totalSpend: number;
  totalRevenue: number;
  conversionRate: number;
}

interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  responseTime: number;
  errorRate: number;
  activeConnections: number;
}

// Campaign Types
interface Campaign {
  id: string;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  platform: 'meta' | 'tiktok' | 'snapchat';
  budget: number;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  createdAt: string;
  updatedAt: string;
}

// Analytics Types
interface PerformanceMetrics {
  roas: number;
  ctr: number;
  cpa: number;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
}

// AI Service Types
interface AIRecommendation {
  id: string;
  type: 'creative' | 'targeting' | 'budget' | 'optimization';
  title: string;
  description: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  status: 'pending' | 'applied' | 'rejected';
}
```

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[React Frontend] --> B[API Gateway Layer]
    B --> C[Authentication Middleware]
    C --> D[Role-Based Access Control]
    D --> E[Route Controllers]
    
    subgraph "Frontend Application"
        A
        F[Component Layer]
        G[Service Layer]
        H[State Management]
        I[Route Guards]
    end
    
    subgraph "Backend Services (Existing)"
        E
        J[User Service]
        K[Campaign Service]
        L[Analytics Service]
        M[AI Service]
        N[Payment Service]
    end
    
    subgraph "Data Access Layer (Existing)"
        O[Prisma ORM]
        P[Database Queries]
        Q[Cache Management]
    end
    
    E --> J
    E --> K
    E --> L
    E --> M
    E --> N
    
    J --> O
    K --> O
    L --> O
    M --> O
    N --> O
```

## 6. Data Model

### 6.1 Frontend State Management Structure

```mermaid
erDiagram
    USER ||--o{ TEAM : belongs_to
    USER ||--o{ CAMPAIGN : creates
    TEAM ||--o{ CAMPAIGN : owns
    CAMPAIGN ||--o{ ANALYTICS : generates
    USER ||--o{ AI_RECOMMENDATION : receives
    CAMPAIGN ||--o{ AI_RECOMMENDATION : targets
    
    USER {
        string id PK
        string email
        string name
        string primaryRole
        string avatar
        datetime createdAt
        datetime updatedAt
    }
    
    TEAM {
        string id PK
        string name
        string description
        string ownerId FK
        datetime createdAt
        datetime updatedAt
    }
    
    CAMPAIGN {
        string id PK
        string name
        string status
        string platform
        number budget
        number spend
        string teamId FK
        string createdBy FK
        datetime createdAt
        datetime updatedAt
    }
    
    ANALYTICS {
        string id PK
        string campaignId FK
        number impressions
        number clicks
        number conversions
        number spend
        number revenue
        date reportDate
    }
    
    AI_RECOMMENDATION {
        string id PK
        string type
        string title
        string description
        number confidence
        string status
        string userId FK
        string campaignId FK
        datetime createdAt
    }
```

### 6.2 Frontend Store Structure

```typescript
// Zustand Store Interfaces
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  permissions: string[];
  availableDashboards: UserRoleType[];
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

interface UIStore {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  notifications: Notification[];
  loading: boolean;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
}

interface CampaignStore {
  campaigns: Campaign[];
  selectedCampaign: Campaign | null;
  filters: CampaignFilters;
  setCampaigns: (campaigns: Campaign[]) => void;
  selectCampaign: (campaign: Campaign) => void;
  updateFilters: (filters: Partial<CampaignFilters>) => void;
}
```

### 6.3 React Query Cache Structure

```typescript
// Query Key Factories
export const queryKeys = {
  // User queries
  users: ['users'] as const,
  user: (id: string) => ['users', id] as const,
  userProfile: () => ['users', 'profile'] as const,
  userTeams: () => ['users', 'teams'] as const,
  
  // Dashboard queries
  dashboard: (role: UserRoleType) => ['dashboard', role] as const,
  dashboardMetrics: (role: UserRoleType) => ['dashboard', role, 'metrics'] as const,
  
  // Campaign queries
  campaigns: ['campaigns'] as const,
  campaign: (id: string) => ['campaigns', id] as const,
  campaignsByTeam: (teamId: string) => ['campaigns', 'team', teamId] as const,
  
  // Analytics queries
  analytics: ['analytics'] as const,
  campaignAnalytics: (campaignId: string) => ['analytics', 'campaign', campaignId] as const,
  performanceMetrics: (filters: AnalyticsFilters) => ['analytics', 'performance', filters] as const,
  
  // AI queries
  aiRecommendations: ['ai', 'recommendations'] as const,
  aiRecommendation: (id: string) => ['ai', 'recommendations', id] as const,
} as const;
```

## 7. Internationalization Architecture

### 7.1 i18n Configuration

```typescript
// src/locales/index.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTranslations from './en.json';
import arTranslations from './ar.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      ar: { translation: arTranslations }
    },
    fallbackLng: 'en',
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage']
    },
    interpolation: {
      escapeValue: false
    }
  });
```

### 7.2 RTL Theme Configuration

```typescript
// src/theme/rtl.ts
import { createTheme } from '@mui/material/styles';
import rtlPlugin from 'stylis-plugin-rtl';
import createCache from '@emotion/cache';

// RTL Cache for Emotion
export const rtlCache = createCache({
  key: 'muirtl',
  stylisPlugins: [rtlPlugin]
});

// RTL Theme
export const createRTLTheme = (mode: 'light' | 'dark') => createTheme({
  direction: 'rtl',
  palette: {
    mode,
    // ... theme palette configuration
  },
  typography: {
    fontFamily: '"Cairo", "Roboto", "Helvetica", "Arial", sans-serif'
  }
});
```

### 7.3 Translation Structure

```typescript
// Translation namespace organization
interface TranslationStructure {
  auth: {
    login: { title: string; subtitle: string; /* ... */ };
    register: { title: string; subtitle: string; /* ... */ };
    forgotPassword: { /* ... */ };
    resetPassword: { /* ... */ };
    twoFactor: { /* ... */ };
  };
  dashboard: {
    superAdmin: { /* ... */ };
    admin: { /* ... */ };
    agency: { /* ... */ };
    mediaBuyer: { /* ... */ };
    techSupport: { /* ... */ };
    common: { /* ... */ };
  };
  common: {
    buttons: { /* ... */ };
    labels: { /* ... */ };
    messages: { /* ... */ };
    navigation: { /* ... */ };
  };
  theme: {
    light: string;
    dark: string;
  };
  language: {
    english: string;
    arabic: string;
  };
}
```

### 7.4 Language Switcher Integration

```typescript
// src/components/LanguageSwitcher.tsx
export const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const theme = useTheme();
  
  const handleLanguageChange = (language: string) => {
    i18n.changeLanguage(language);
    document.dir = language === 'ar' ? 'rtl' : 'ltr';
    // Trigger theme re-render for RTL support
  };
  
  return (
    <ToggleButtonGroup
      value={i18n.language}
      exclusive
      onChange={(_, value) => value && handleLanguageChange(value)}
    >
      <ToggleButton value="en">English</ToggleButton>
      <ToggleButton value="ar">العربية</ToggleButton>
    </ToggleButtonGroup>
  );
};
```

### 7.5 RTL Layout Support

* **Automatic Direction Detection**: `document.dir` attribute management
* **CSS-in-JS RTL**: Emotion cache with stylis-plugin-rtl
* **MUI Component RTL**: Built-in RTL support for all Material-UI components
* **Icon Positioning**: Automatic icon flipping for RTL layouts
* **Typography**: Google Cairo font for Arabic text rendering

## 8. Security and Performance Considerations

### 8.1 Security Implementation

* **JWT Token Management**: Secure storage in httpOnly cookies with automatic refresh

* **Role-Based Access Control**: Route guards and component-level permission checks

* **API Security**: Request/response interceptors with token validation

* **XSS Protection**: Content Security Policy and input sanitization

* **CSRF Protection**: CSRF tokens for state-changing operations

### 8.2 Performance Optimization

* **Code Splitting**: Route-based lazy loading with React.lazy()

* **Bundle Optimization**: Vite tree-shaking and chunk splitting

* **Caching Strategy**: React Query with stale-while-revalidate

* **Image Optimization**: WebP format with fallbacks, lazy loading

* **Network Optimization**: Request deduplication and background refetching

### 8.3 Monitoring and Analytics

* **Error Tracking**: Error boundaries with centralized error reporting

* **Performance Monitoring**: Web Vitals tracking and performance budgets

* **User Analytics**: Page views, user interactions, and conversion tracking

* **Real-time Updates**: WebSocket connections for live data updates

## 9. Development Workflow

### 9.1 Project Structure

```
frontend/
├── src/
│   ├── app/                 # Application shell and providers
│   ├── components/          # Shared UI components
│   ├── features/           # Feature-based modules
│   │   ├── auth/           # Authentication features
│   │   ├── campaigns/      # Campaign management
│   │   ├── analytics/      # Analytics and reporting
│   │   ├── ai/            # AI assistant features
│   │   └── billing/       # Billing and payments
│   ├── entities/          # TypeScript types and interfaces
│   ├── services/          # API clients and utilities
│   ├── lib/              # Utility functions and helpers
│   ├── hooks/            # Custom React hooks
│   ├── stores/           # Zustand stores
│   ├── theme/            # MUI theme configuration
│   └── routes/           # Route definitions and guards
├── public/               # Static assets
├── tests/               # Test files
└── docs/                # Documentation
```

### 9.2 Build and Deployment

* **Development**: `npm run dev` - Vite dev server with HMR

* **Build**: `npm run build` - Production build with optimization

* **Preview**: `npm run preview` - Preview production build

* **Test**: `npm run test` - Vitest test runner

* **Lint**: `npm run lint` - ESLint code quality checks

* **Type Check**: `npm run type-check` - TypeScript compilation check

### 9.3 Environment Configuration

```typescript
// Environment Variables
interface EnvironmentConfig {
  VITE_API_BASE_URL: string;        // Backend API URL
  VITE_SOCKET_URL: string;          // WebSocket server URL
  VITE_APP_ENV: 'development' | 'staging' | 'production';
  VITE_SENTRY_DSN?: string;         // Error tracking
  VITE_ANALYTICS_ID?: string;       // Analytics tracking
}
```

