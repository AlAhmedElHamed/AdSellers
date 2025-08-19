# AdSellers Project Flow Documentation

## 🏗️ Project Overview

AdSellers is an enterprise-grade AI-powered advertising management platform that enables businesses to manage multi-platform advertising campaigns across Meta, TikTok, Snapchat, LinkedIn, and Google Ads. The platform features role-based dashboards, AI-driven optimization, real-time analytics, and comprehensive campaign management tools.


## 👥 User Roles & Access Hierarchy

### AdSellers Company Employees
1. **Super Admin** - System-level access and configuration
2. **Admin** - Platform administration and user management
3. **Tech Support** - Technical support and troubleshooting

### Customer Roles
4. **Agency** - Full agency management and team oversight
5. **Media Buyer** - Campaign execution and optimization

---

## 🎯 Role-Based Dashboards

### 1. Super Admin Dashboard
**Path**: `/superadmin/overview`  
**Purpose**: System-wide administration, monitoring, and configuration  
**Access**: Super Admin only

#### Pages & Features:
- **System Overview** (`/superadmin/overview`)
  - System health monitoring
  - Global performance metrics
  - Platform usage statistics
  - Critical alerts and notifications

- **Platform Management** (`/superadmin/platform`)
  - Organization management
  - Global user administration
  - Role and permission management
  - License management

- **Financial Management** (`/superadmin/financial`)
  - Global billing oversight
  - Revenue analytics
  - Payment processing monitoring
  - Subscription management

- **System Administration** (`/superadmin/system`)
  - System configuration
  - Database health monitoring
  - Backup status and management
  - Performance optimization

- **Security & Compliance** (`/superadmin/security`)
  - Security dashboard
  - Threat monitoring
  - Compliance reports
  - Audit logs

- **API Management** (`/superadmin/api`)
  - API key management
  - Rate limiting configuration
  - Integration monitoring
  - API analytics

#### Connected Backend Services:
- All 40+ backend services with full access
- System health monitoring services
- Global analytics and reporting
- Security and compliance services

---

### 2. Admin Dashboard
**Path**: `/admin/overview`  
**Purpose**: Platform administration and user management for AdSellers employees  
**Access**: Admin role

#### Pages & Features:
- **Administration Overview** (`/admin/overview`)
  - Team metrics and performance
  - User management panel
  - Campaign oversight dashboard
  - Platform usage statistics

- **User Administration** (`/admin/users`)
  - User directory and management
  - Permission assignment interface
  - Role configuration
  - Access control and audit trails

- **Campaign Management** (`/admin/campaigns`)
  - Campaign performance dashboard
  - Campaign approval workflow
  - Budget oversight and controls
  - Performance monitoring

#### Connected Backend Services:
- User management services
- Campaign oversight services
- Platform administration APIs
- Audit and compliance services

---

### 3. Tech Support Dashboard
**Path**: `/support/overview`  
**Purpose**: Technical support and customer assistance  
**Access**: Tech Support role

#### Pages & Features:
- **Support Overview** (`/support/overview`)
  - Support ticket queue
  - Customer health dashboard
  - System diagnostics panel
  - Performance monitoring

- **Customer Support** (`/support/customers`)
  - Customer account management
  - Issue tracking and resolution
  - Communication history
  - Escalation management

- **System Diagnostics** (`/support/diagnostics`)
  - Customer system health checks
  - Integration status monitoring
  - Error log analysis
  - Performance troubleshooting

#### Connected Backend Services:
- Support ticket management
- Customer diagnostic services
- System health monitoring
- Communication services

---

### 4. Agency Dashboard
**Path**: `/agency/overview`  
**Purpose**: Full agency management and team oversight  
**Access**: Agency role

#### Pages & Features:
- **Agency Overview** (`/agency/overview`)
  - Team performance dashboard
  - Campaign portfolio overview
  - Revenue and ROI analytics
  - Client management summary

- **Team Management** (`/agency/team`)
  - Team member management
  - Performance tracking
  - Role assignments
  - Collaboration tools

- **Client Management** (`/agency/clients`)
  - Client portfolio overview
  - Account management
  - Billing and invoicing
  - Relationship management

- **Campaign Portfolio** (`/agency/campaigns`)
  - Multi-client campaign overview
  - Performance comparison
  - Budget allocation
  - Strategic planning tools

- **Financial Dashboard** (`/agency/financial`)
  - Revenue tracking
  - Profit margin analysis
  - Budget management
  - Financial reporting

#### Connected Backend Services:
- Team management services
- Client relationship management
- Multi-account campaign management
- Financial tracking and reporting

---

### 5. Media Buyer Dashboard
**Path**: `/mediabuyer/campaigns`  
**Purpose**: Campaign execution, optimization, and media buying operations  
**Access**: Media Buyer role

#### Pages & Features:
- **Campaign Hub** (`/mediabuyer/campaigns`)
  - Active campaigns overview
  - Performance metrics
  - AI assistant panel
  - Platform integration status

- **Campaign Creation** (`/mediabuyer/create`)
  - Campaign builder interface
  - AI-powered targeting assistant
  - Creative management tools
  - Budget and bidding setup

- **Performance Analytics** (`/mediabuyer/analytics`)
  - Real-time performance tracking
  - Cross-platform analytics
  - ROI and conversion analysis
  - Custom reporting

- **Creative Studio** (`/mediabuyer/creative`)
  - AI creative generator
  - Asset performance tracker
  - Brand asset library
  - Creative testing tools

- **Optimization Center** (`/mediabuyer/optimization`)
  - AI-powered recommendations
  - A/B testing management
  - Automated optimization rules
  - Performance alerts

#### Connected Backend Services:
- Campaign management services
- AI optimization services
- Platform integration APIs (Meta, TikTok, Snapchat, etc.)
- Creative management services
- Analytics and reporting services

---

## 🔧 Core Features & Components

### Authentication System
**Components**: Login, Register, ForgotPassword, ResetPassword, TwoFactorVerification  
**Features**:
- JWT-based authentication
- OAuth 2.0 integration
- Two-factor authentication
- Role-based access control
- Session management

**Connected Services**:
- Authentication middleware
- User management services
- Security services
- Audit logging

### Campaign Management
**Components**: CampaignWizard, CampaignDetails, CampaignList  
**Features**:
- Multi-step campaign creation wizard
- Platform selection (Meta, TikTok, Snapchat, LinkedIn, Google)
- AI-powered targeting suggestions
- Budget and bidding management
- Creative asset management
- Performance tracking

**Connected Services**:
- Campaign CRUD operations
- Platform integration APIs
- AI recommendation services
- Analytics services

### AI Services Integration
**Components**: AIAssistant, TargetingStep (AI mode)  
**Features**:
- AI-powered campaign optimization
- Automated targeting suggestions
- Creative generation assistance
- Performance prediction
- Smart recommendations

**Connected Services**:
- OpenAI GPT-4 integration
- Claude AI integration
- Gemini AI integration
- AI recommendation engine
- Machine learning models

### Analytics & Reporting
**Components**: Analytics, PerformanceMonitoringDashboard, StatsCard  
**Features**:
- Real-time performance tracking
- Cross-platform analytics
- Custom report generation
- ROI and conversion analysis
- Trend analysis and forecasting

**Connected Services**:
- Analytics data processing
- Reporting services
- Data visualization APIs
- Export services

### Project Management
**Components**: ProjectsPage, ProjectAutocomplete  
**Features**:
- Project creation and management
- Project-based campaign organization
- Team collaboration
- Resource allocation

**Connected Services**:
- Project CRUD operations
- Team management services
- Resource allocation APIs

### Billing & Payments
**Components**: Billing, PaymentMethods  
**Features**:
- Stripe payment integration
- Subscription management
- Invoice generation
- Payment history
- Billing analytics

**Connected Services**:
- Stripe payment processing
- Subscription management
- Invoice generation services
- Financial reporting

---

## 🌐 Platform Integrations

### Advertising Platforms
1. **Meta Ads** (`/api/v1/meta-ads`)
   - Campaign management
   - Audience targeting
   - Creative management
   - Performance tracking

2. **TikTok Ads** (`/api/v1/tiktok-ads`)
   - Campaign creation and management
   - Video creative optimization
   - Audience insights
   - Performance analytics

3. **Snapchat Ads** (`/api/v1/snapchat-ads`)
   - Campaign management
   - AR creative tools
   - Audience targeting
   - Performance tracking

4. **LinkedIn Ads** (`/api/v1/linkedin-ads`)
   - B2B campaign management
   - Professional targeting
   - Lead generation
   - Performance analytics

5. **Google Ads** (`/api/v1/google-ads`)
   - Search and display campaigns
   - Keyword management
   - Audience targeting
   - Performance tracking

### AI Service Providers
1. **OpenAI GPT-4** - Advanced text generation and analysis
2. **Claude AI** - Conversational AI and content optimization
3. **Gemini AI** - Multi-modal AI capabilities

### External Services
1. **Stripe** - Payment processing and subscription management
2. **SendGrid** - Email communication services
3. **AWS S3** - File storage and asset management
4. **Redis** - Caching and session management

---

## 🔄 Data Flow & Connections

### Frontend to Backend Communication
1. **API Services** (`/src/services/`)
   - RESTful API communication
   - Real-time WebSocket connections
   - Error handling and retry logic
   - Response caching

2. **State Management** (Zustand stores)
   - Authentication state
   - Campaign data
   - User preferences
   - Real-time updates

3. **Real-time Updates** (Socket.io)
   - Campaign performance updates
   - System notifications
   - Collaborative features
   - Live dashboard updates

### Backend API Structure
```
/api/v1/
├── auth/                 # Authentication endpoints
├── users/                # User management
├── campaigns/            # Campaign CRUD operations
├── analytics/            # Analytics and reporting
├── ai/                   # AI services integration
├── billing/              # Payment and billing
├── dashboard/            # Dashboard data endpoints
├── superadmin/           # Super admin operations
├── admin/                # Admin operations
├── support/              # Support operations
├── agency/               # Agency management
├── mediabuyer/           # Media buyer operations
├── meta-ads/             # Meta platform integration
├── tiktok-ads/           # TikTok platform integration
├── snapchat-ads/         # Snapchat platform integration
├── linkedin-ads/         # LinkedIn platform integration
├── google-ads/           # Google Ads integration
├── payments/             # Payment processing
├── subscriptions/        # Subscription management
├── security/             # Security operations
├── reports/              # Report generation
└── notifications/        # Notification services
```

---

## 🚀 Key Features Summary

### Campaign Management
- Multi-platform campaign creation and management
- AI-powered optimization and recommendations
- Real-time performance tracking
- Automated bidding and budget management
- Creative asset management and testing

### AI-Powered Features
- Intelligent targeting suggestions
- Automated campaign optimization
- Creative generation assistance
- Performance prediction and forecasting
- Smart budget allocation

### Analytics & Reporting
- Real-time dashboard updates
- Cross-platform performance analysis
- Custom report generation
- ROI and conversion tracking
- Trend analysis and insights

### Team Collaboration
- Role-based access control
- Team management tools
- Project-based organization
- Communication and notification systems
- Audit trails and activity logs

### Security & Compliance
- Multi-factor authentication
- Role-based permissions
- Data encryption and security
- Audit logging and compliance
- GDPR compliance features

---

## 📊 Performance & Monitoring

### Real-time Monitoring
- System health dashboards
- Performance metrics tracking
- Error monitoring and alerting
- Resource usage optimization
- Uptime and availability monitoring

### Analytics & Insights
- User behavior analytics
- Campaign performance insights
- Platform usage statistics
- Revenue and financial analytics
- Predictive analytics and forecasting

---

## 🔮 Future Enhancements

### Planned Features
- Advanced AI automation
- Enhanced creative tools
- Expanded platform integrations
- Mobile application
- Advanced analytics and ML models

### Scalability Considerations
- Microservices architecture
- Horizontal scaling capabilities
- Performance optimization
- Enhanced caching strategies
- Global CDN integration

---

## 📝 Development Notes

## 🚀 Current Implementation Status (Updated January 2025)

### ✅ Recently Completed Features (Manual Coding Progress)
- **Enhanced Campaign Wizard**: 6-step wizard (AI Selection → Platform Selection → Campaign Objective → Budget & Schedule → Review & Launch → Thank You)
- **Advanced Projects Management**: Full CRUD operations with search, filtering, pagination, and status management
- **AI Targeting Integration**: Backend endpoint `/api/v1/ai/generate-targeting` with frontend service integration
- **Improved Error Handling**: Enhanced error boundaries and user feedback systems
- **Form Validation**: Comprehensive validation using React Hook Form and Zod schemas
- **Auto-save Functionality**: Draft saving in campaign wizard with persistence

### ✅ Core Completed Features
- **Authentication System**: Login, registration, 2FA, password reset
- **Role-based Access Control**: 5 distinct user roles with proper permissions
- **Campaign Management**: Advanced CRUD operations with wizard-based creation
- **Analytics Dashboard**: Performance metrics and reporting with real-time updates
- **AI Integration**: Smart recommendations, targeting generation, and backend processing
- **Multi-platform Support**: Meta Ads integration with foundation for TikTok/Snapchat
- **Real-time Updates**: WebSocket integration for live data across dashboards
- **Project Management**: Complete project lifecycle management with client tracking

### Current Implementation Coverage
- **Frontend Coverage**: ~90% of planned features (increased from manual development)
- **Backend Coverage**: ~95% of core functionality
- **Platform Integrations**: Meta, TikTok, Snapchat, LinkedIn, Google
- **AI Services**: OpenAI, Claude, Gemini integrated
- **Payment System**: Stripe fully integrated

### Technical Debt & Improvements
- Enhanced error handling
- Performance optimization
- Test coverage improvement
- Documentation updates
- Security enhancements

---

This was my old documentation serves as a comprehensive guide to the AdSellers platform's architecture, features, and connections. It should be updated regularly as new features are added and existing ones are modified.

do we need anything from it ? or we are missing features we should implement to our current?