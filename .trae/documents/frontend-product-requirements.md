# AdSellers React + MUI Frontend - Product Requirements Document

## 1. Product Overview

AdSellers is building a comprehensive React + MUI frontend with role-based dashboards for an AI-powered campaign automation platform. The frontend will serve 5 distinct user roles with specialized interfaces: Super Admin, Admin, Tech Support, Agency, and Media Buyer.

The system integrates with a sophisticated backend featuring 150,000+ lines of code, advanced AI services, multi-platform ad integrations (Meta, TikTok, Snapchat), and comprehensive analytics. The frontend will unlock the full potential of existing backend services including AI recommendations, payment processing, campaign management, and real-time monitoring.

Target market value: Enterprise-grade SaaS platform serving digital marketing agencies and media buyers with AI-powered campaign optimization and multi-platform advertising management.

## 2. Core Features

### 2.1 User Roles

| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Super Admin | Internal AdSellers employee | Full system access, all dashboards, user management, system configuration |
| Admin | Internal AdSellers employee | Platform administration, user/team management, security oversight |
| Tech Support | Internal AdSellers employee | Customer support, diagnostics, system monitoring, read-only access |
| Agency | Customer registration/invitation | Team management, campaign oversight, billing, member administration |
| Media Buyer | Team invitation by Agency | Campaign creation/management, AI tools, analytics, creative development |

### 2.2 Feature Module

Our frontend requirements consist of the following main pages:

1. **Authentication Pages**: Login, registration, 2FA setup, password recovery
2. **Super Admin Dashboard**: System overview, user management, team performance, security monitoring
3. **Admin Dashboard**: Platform metrics, user administration, team management, security settings
4. **Tech Support Dashboard**: Ticket management, diagnostics, system status, customer assistance
5. **Agency Dashboard**: Team KPIs, member management, billing overview, strategic planning
6. **Media Buyer Dashboard**: Campaign management, AI assistants, analytics, creative tools
7. **Campaign Management**: Campaign wizard, platform integrations, performance tracking
8. **Analytics & Reporting**: Performance dashboards, ROAS/CTR charts, export functionality
9. **AI Assistant Pages**: Creative generation, targeting suggestions, optimization recommendations
10. **Billing & Payments**: Invoice management, payment methods, subscription handling
11. **Settings & Profile**: User preferences, team settings, security configuration

### 2.3 Page Details

| Page Name | Module Name | Feature Description |
|-----------|-------------|--------------------|
| Authentication | Login System | Secure login with JWT tokens, 2FA integration, password recovery, role-based redirects |
| Super Admin Dashboard | System Overview | Real-time system health monitoring, user activity tracking, team performance metrics, security alerts |
| Super Admin Dashboard | User Management | Complete user CRUD operations, role assignment, team management, invitation system |
| Admin Dashboard | Platform Metrics | User statistics, platform usage analytics, growth metrics, operational dashboards |
| Admin Dashboard | User Administration | User management interface, role assignments, team oversight, security monitoring |
| Tech Support Dashboard | Ticket Management | Customer support queue, ticket details, resolution tracking, escalation workflows |
| Tech Support Dashboard | System Diagnostics | Real-time system monitoring, error log analysis, performance metrics, AI service status |
| Agency Dashboard | Team Overview | KPI tracking (spend, revenue, leads, conversions), team performance analytics, strategic insights |
| Agency Dashboard | Member Management | Team member administration, role assignments, permission management, invitation system |
| Media Buyer Dashboard | Campaign Center | Campaign list/grid view, quick create actions, status monitoring, performance summaries |
| Media Buyer Dashboard | AI Assistants | Creative generation tools, targeting suggestions, optimization recommendations, brief analysis |
| Campaign Management | Campaign Wizard | Step-by-step campaign creation, platform selection, audience targeting, budget allocation |
| Campaign Management | Platform Integration | Meta/TikTok/Snapchat account linking, OAuth flows, platform-specific configurations |
| Analytics Dashboard | Performance Metrics | ROAS, CTR, CPA tracking, date range filtering, segment analysis, comparative reporting |
| Analytics Dashboard | Data Visualization | Interactive charts, trend analysis, export functionality, custom dashboard creation |
| AI Assistant Pages | Creative Tools | Ad copy generation, visual creative suggestions, A/B testing recommendations, brand voice analysis |
| AI Assistant Pages | Optimization Engine | Campaign optimization suggestions, budget recommendations, audience insights, performance predictions |
| Billing Management | Invoice System | Invoice viewing, payment history, subscription management, billing alerts |
| Billing Management | Payment Processing | Payment method management, subscription upgrades, billing address updates |
| Settings & Profile | User Preferences | Profile management, notification settings, theme preferences, security configurations |
| Settings & Profile | Team Settings | Team profile updates, member permissions, integration settings, API key management |

## 3. Core Process

### Super Admin Flow
1. Login → Super Admin Dashboard → System health overview → User/team management → Security monitoring → Platform configuration
2. User Management: View all users → Filter/search → User details → Role assignment → Team management → Invitation system
3. System Monitoring: Dashboard overview → Performance metrics → Security alerts → System diagnostics → Issue resolution

### Admin Flow
1. Login → Admin Dashboard → Platform metrics → User administration → Team oversight → Security settings
2. User Administration: User list → User details → Role management → Team assignments → Invitation workflows
3. Platform Management: Metrics dashboard → User analytics → Team performance → Security monitoring

### Tech Support Flow
1. Login → Support Dashboard → Ticket queue → Customer assistance → System diagnostics → Issue resolution
2. Ticket Management: Queue view → Ticket details → Customer communication → Escalation → Resolution tracking
3. Diagnostics: System status → Error analysis → Performance monitoring → AI service health

### Agency Flow
1. Login → Agency Dashboard → Team KPIs → Campaign overview → Member management → Billing summary
2. Team Management: Member list → Role assignments → Performance tracking → Invitation system
3. Strategic Planning: KPI analysis → Budget allocation → Campaign strategy → Performance optimization

### Media Buyer Flow
1. Login → Media Buyer Dashboard → Campaign list → AI assistants → Analytics → Creative tools
2. Campaign Creation: Campaign wizard → Platform selection → Audience targeting → Creative development → Launch
3. Optimization: Performance analysis → AI recommendations → Creative testing → Budget adjustments

```mermaid
graph TD
    A[Login] --> B{Role Detection}
    B --> C[Super Admin Dashboard]
    B --> D[Admin Dashboard]
    B --> E[Tech Support Dashboard]
    B --> F[Agency Dashboard]
    B --> G[Media Buyer Dashboard]
    
    C --> H[System Management]
    C --> I[User Management]
    
    D --> J[Platform Administration]
    D --> K[User Administration]
    
    E --> L[Support Queue]
    E --> M[System Diagnostics]
    
    F --> N[Team Management]
    F --> O[Strategic Overview]
    
    G --> P[Campaign Management]
    G --> Q[AI Tools]
    
    P --> R[Campaign Wizard]
    Q --> S[Creative Assistant]
    Q --> T[Optimization Engine]
```

## 4. User Interface Design

### 4.1 Design Style

- **Primary Colors**: 
  - Primary: #1976d2 (Material Blue)
  - Secondary: #dc004e (Material Pink)
  - Success: #2e7d32 (Material Green)
  - Warning: #ed6c02 (Material Orange)
  - Error: #d32f2f (Material Red)

- **Button Style**: Material Design 3.0 with rounded corners (8px border-radius), elevated shadows, and hover animations

- **Typography**: 
  - Primary: 'Roboto', sans-serif
  - Headings: 'Roboto', 500 weight
  - Body: 'Roboto', 400 weight
  - Code: 'Roboto Mono', monospace

- **Layout Style**: Card-based design with consistent spacing (8px grid system), top navigation with collapsible sidebar, breadcrumb navigation

- **Icons**: Material Design Icons with consistent 24px sizing, outlined style for navigation, filled style for actions

### 4.2 Page Design Overview

| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Authentication | Login Form | Centered card layout, gradient background, animated logo, form validation, 2FA integration |
| Super Admin Dashboard | System Overview | Grid layout with metric cards, real-time charts, alert banners, quick action buttons |
| Admin Dashboard | Platform Metrics | Dashboard cards, data tables with sorting/filtering, modal dialogs for user details |
| Tech Support Dashboard | Ticket Queue | List view with priority indicators, expandable ticket details, status badges, search functionality |
| Agency Dashboard | Team KPIs | Executive dashboard with large metric displays, trend charts, team member avatars |
| Media Buyer Dashboard | Campaign Center | Card grid layout, status indicators, quick action floating buttons, search and filter bar |
| Campaign Wizard | Multi-step Form | Stepper component, form sections, progress indicator, platform selection cards |
| Analytics Dashboard | Data Visualization | Chart containers, date range picker, filter sidebar, export buttons, responsive grid |
| AI Assistant | Creative Tools | Chat-like interface, suggestion cards, preview panels, generation progress indicators |
| Billing Management | Invoice System | Table layout, payment status badges, download buttons, subscription cards |

### 4.3 Responsiveness

Desktop-first responsive design with mobile-adaptive breakpoints:
- Desktop: 1200px+ (full sidebar, expanded cards)
- Tablet: 768px-1199px (collapsible sidebar, stacked cards)
- Mobile: <768px (bottom navigation, single column layout)

Touch interaction optimization for mobile devices with larger touch targets (44px minimum), swipe gestures for navigation, and optimized form inputs for mobile keyboards.

### 4.4 Internationalization ✅ **IMPLEMENTED**

**Multi-language Support:**
- **Languages**: English (default) and Arabic with automatic language detection
- **RTL Layout**: Complete right-to-left layout support for Arabic users
- **Typography**: Google Cairo font integration for enhanced Arabic text rendering
- **Language Switcher**: Integrated toggle component with theme switcher

**Technical Implementation:**
- **Framework**: react-i18next with browser language detection
- **Translation Management**: Organized namespace structure (auth, dashboard, common)
- **RTL Support**: MUI RTL theme with CSS-in-JS automatic style flipping
- **Persistent Preferences**: Language selection stored in localStorage

**Coverage:**
- ✅ Authentication pages (login, register, password recovery)
- ✅ All role-based dashboards (SuperAdmin, Admin, Agency, MediaBuyer, TechSupport)
- ✅ Navigation menus and sidebar components
- ✅ Form labels, buttons, and user interface elements
- ✅ Dashboard metrics, charts, and data visualization labels

**User Experience:**
- Instant language switching without page reload
- Automatic layout direction change (LTR ↔ RTL)
- Culturally appropriate Arabic translations
- Consistent typography and spacing in both languages