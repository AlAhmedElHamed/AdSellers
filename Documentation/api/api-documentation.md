# AdSellers API Documentation

Comprehensive API documentation for the AdSellers platform, including authentication, endpoints, request/response formats, error handling, and examples.

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Base URL](#base-url)
4. [Rate Limiting](#rate-limiting)
5. [Error Handling](#error-handling)
6. [API Endpoints](#api-endpoints)
   - [Authentication](#authentication-endpoints)
   - [Users](#user-endpoints)
   - [Campaigns](#campaign-endpoints)
   - [AI Services](#ai-service-endpoints)
   - [Analytics](#analytics-endpoints)
   - [Billing](#billing-endpoints)
   - [Admin](#admin-endpoints)
7. [Webhooks](#webhooks)
8. [SDKs](#sdks)
9. [Changelog](#changelog)

## Overview

The AdSellers API is a RESTful API that allows you to programmatically interact with the AdSellers platform. It provides endpoints for managing campaigns, analyzing websites with AI, tracking performance, and handling billing.

### API Version

Current API version: `v1`

### Content Type

All API requests should be made with `Content-Type: application/json` header.

### Response Format

All responses are returned in JSON format with the following structure:

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed successfully",
  "timestamp": "2024-01-15T10:30:00Z",
  "requestId": "req_1234567890"
}
```

## Authentication

The AdSellers API uses JWT (JSON Web Tokens) for authentication. You can also use API keys for server-to-server communication.

### JWT Authentication

1. Obtain a JWT token by logging in through the `/api/auth/login` endpoint
2. Include the token in the `Authorization` header: `Bearer <your-jwt-token>`
3. Tokens expire after 24 hours and need to be refreshed

### API Key Authentication

1. Generate an API key from your dashboard
2. Include the API key in the `X-API-Key` header
3. API keys don't expire but can be revoked

### Example Authentication Headers

```bash
# JWT Authentication
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# API Key Authentication
curl -H "X-API-Key: ask_1234567890abcdef"
```

## Base URL

- **Production**: `https://api.adsellers.com/v1`
- **Staging**: `https://staging-api.adsellers.com/v1`
- **Development**: `http://localhost:3000/api/v1`

## Rate Limiting

API requests are rate-limited based on your subscription tier:

| Tier | Requests per minute | Requests per hour | Requests per day |
|------|-------------------|------------------|------------------|
| Free | 60 | 1,000 | 10,000 |
| Starter | 120 | 5,000 | 50,000 |
| Professional | 300 | 15,000 | 200,000 |
| Enterprise | 1,000 | 50,000 | 1,000,000 |

### Rate Limit Headers

Every API response includes rate limit information:

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 59
X-RateLimit-Reset: 1642248600
X-RateLimit-Retry-After: 60
```

## Error Handling

### HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid request parameters |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 422 | Unprocessable Entity - Validation errors |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |
| 503 | Service Unavailable - Service temporarily unavailable |

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  },
  "timestamp": "2024-01-15T10:30:00Z",
  "requestId": "req_1234567890"
}
```

### Common Error Codes

| Code | Description |
|------|-------------|
| `AUTHENTICATION_REQUIRED` | Authentication token missing or invalid |
| `INSUFFICIENT_PERMISSIONS` | User lacks required permissions |
| `VALIDATION_ERROR` | Request validation failed |
| `RESOURCE_NOT_FOUND` | Requested resource not found |
| `RATE_LIMIT_EXCEEDED` | API rate limit exceeded |
| `SUBSCRIPTION_REQUIRED` | Feature requires paid subscription |
| `EXTERNAL_SERVICE_ERROR` | External service (OpenAI, Meta) error |

## API Endpoints

### Authentication Endpoints

#### POST /auth/login

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "rememberMe": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "rt_1234567890",
    "expiresIn": 86400,
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER",
      "subscriptionTier": "PROFESSIONAL"
    }
  }
}
```

#### POST /auth/register

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "company": "Acme Corp"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER",
      "subscriptionTier": "FREE",
      "emailVerified": false
    },
    "message": "Registration successful. Please check your email for verification."
  }
}
```

#### POST /auth/refresh

Refresh JWT token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "rt_1234567890"
}
```

#### POST /auth/logout

Logout user and invalidate tokens.

#### POST /auth/forgot-password

Request password reset email.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

#### POST /auth/reset-password

Reset password using reset token.

**Request Body:**
```json
{
  "token": "reset_token_123",
  "password": "newpassword123"
}
```

### User Endpoints

#### GET /users/profile

Get current user profile.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "email": "user@example.com",
    "name": "John Doe",
    "company": "Acme Corp",
    "role": "USER",
    "subscriptionTier": "PROFESSIONAL",
    "emailVerified": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "lastLoginAt": "2024-01-15T10:30:00Z",
    "preferences": {
      "timezone": "UTC",
      "currency": "USD",
      "notifications": {
        "email": true,
        "push": false
      }
    }
  }
}
```

#### PUT /users/profile

Update user profile.

**Request Body:**
```json
{
  "name": "John Smith",
  "company": "New Company",
  "preferences": {
    "timezone": "America/New_York",
    "currency": "USD"
  }
}
```

#### POST /users/change-password

Change user password.

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

#### GET /users/api-keys

List user's API keys.

#### POST /users/api-keys

Create new API key.

**Request Body:**
```json
{
  "name": "Production API Key",
  "permissions": ["campaigns:read", "campaigns:write", "ai:analyze"]
}
```

#### DELETE /users/api-keys/{keyId}

Revoke API key.

### Campaign Endpoints

#### GET /campaigns

List user's campaigns with pagination and filtering.

**Query Parameters:**
- `page` (integer): Page number (default: 1)
- `limit` (integer): Items per page (default: 20, max: 100)
- `status` (string): Filter by status (ACTIVE, PAUSED, COMPLETED)
- `objective` (string): Filter by objective
- `search` (string): Search by name
- `sortBy` (string): Sort field (name, createdAt, budget)
- `sortOrder` (string): Sort order (asc, desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "campaigns": [
      {
        "id": "camp_123",
        "name": "Summer Sale Campaign",
        "objective": "CONVERSIONS",
        "status": "ACTIVE",
        "budget": 5000,
        "spent": 2500,
        "impressions": 150000,
        "clicks": 3500,
        "conversions": 125,
        "ctr": 2.33,
        "cpc": 0.71,
        "cpa": 20.00,
        "roas": 4.2,
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "pages": 3
    }
  }
}
```

#### POST /campaigns

Create new campaign.

**Request Body:**
```json
{
  "name": "New Campaign",
  "objective": "CONVERSIONS",
  "budget": 1000,
  "targetAudience": {
    "ageRange": [25, 45],
    "gender": "ALL",
    "interests": ["technology", "business"],
    "locations": ["US", "CA"]
  },
  "schedule": {
    "startDate": "2024-01-20T00:00:00Z",
    "endDate": "2024-02-20T00:00:00Z"
  },
  "bidStrategy": "LOWEST_COST_WITH_BID_CAP",
  "bidAmount": 2.50
}
```

#### GET /campaigns/{campaignId}

Get campaign details.

#### PUT /campaigns/{campaignId}

Update campaign.

#### DELETE /campaigns/{campaignId}

Delete campaign.

#### POST /campaigns/{campaignId}/pause

Pause campaign.

#### POST /campaigns/{campaignId}/resume

Resume paused campaign.

#### GET /campaigns/{campaignId}/performance

Get campaign performance metrics.

**Query Parameters:**
- `startDate` (string): Start date (ISO 8601)
- `endDate` (string): End date (ISO 8601)
- `granularity` (string): Data granularity (hour, day, week, month)

### AI Service Endpoints

#### POST /ai/analyze

Analyze website or landing page with AI.

**Request Body:**
```json
{
  "url": "https://example.com/landing-page",
  "analysisType": "COMPREHENSIVE",
  "options": {
    "includeCompetitorAnalysis": true,
    "includeSEOAnalysis": true,
    "includeConversionOptimization": true,
    "includeContentAnalysis": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "analysisId": "analysis_123",
    "url": "https://example.com/landing-page",
    "status": "COMPLETED",
    "results": {
      "overallScore": 85,
      "recommendations": [
        {
          "category": "CONVERSION_OPTIMIZATION",
          "priority": "HIGH",
          "title": "Add clear call-to-action button",
          "description": "The landing page lacks a prominent CTA button...",
          "impact": "Could increase conversion rate by 15-25%"
        }
      ],
      "seoAnalysis": {
        "score": 78,
        "issues": [
          {
            "type": "MISSING_META_DESCRIPTION",
            "severity": "MEDIUM",
            "message": "Page is missing meta description"
          }
        ]
      },
      "competitorAnalysis": {
        "competitors": [
          {
            "url": "https://competitor1.com",
            "score": 92,
            "strengths": ["Clear value proposition", "Mobile optimization"]
          }
        ]
      }
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "completedAt": "2024-01-15T10:32:00Z"
  }
}
```

#### GET /ai/analyses

List AI analyses.

#### GET /ai/analyses/{analysisId}

Get specific AI analysis.

#### POST /ai/generate-ad-copy

Generate ad copy using AI.

**Request Body:**
```json
{
  "productDescription": "Revolutionary fitness tracker with heart rate monitoring",
  "targetAudience": "Fitness enthusiasts aged 25-40",
  "tone": "ENERGETIC",
  "platform": "FACEBOOK",
  "adFormat": "SINGLE_IMAGE",
  "callToAction": "SHOP_NOW"
}
```

#### POST /ai/optimize-campaign

Get AI-powered campaign optimization suggestions.

**Request Body:**
```json
{
  "campaignId": "camp_123",
  "optimizationGoal": "REDUCE_CPA",
  "timeframe": "LAST_30_DAYS"
}
```

### Analytics Endpoints

#### GET /analytics/dashboard

Get dashboard analytics data.

**Query Parameters:**
- `startDate` (string): Start date
- `endDate` (string): End date
- `granularity` (string): Data granularity

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalSpent": 15000,
      "totalImpressions": 500000,
      "totalClicks": 12500,
      "totalConversions": 450,
      "averageCTR": 2.5,
      "averageCPC": 1.2,
      "averageCPA": 33.33,
      "averageROAS": 3.8
    },
    "trends": {
      "impressions": [
        {"date": "2024-01-01", "value": 10000},
        {"date": "2024-01-02", "value": 12000}
      ],
      "clicks": [
        {"date": "2024-01-01", "value": 250},
        {"date": "2024-01-02", "value": 300}
      ]
    },
    "topCampaigns": [
      {
        "id": "camp_123",
        "name": "Summer Sale",
        "spent": 5000,
        "roas": 4.2
      }
    ]
  }
}
```

#### GET /analytics/campaigns/{campaignId}/insights

Get detailed campaign insights.

#### GET /analytics/audience-insights

Get audience insights and demographics.

#### GET /analytics/conversion-funnel

Get conversion funnel analysis.

### Billing Endpoints

#### GET /billing/subscription

Get current subscription details.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "sub_123",
    "tier": "PROFESSIONAL",
    "status": "ACTIVE",
    "currentPeriodStart": "2024-01-01T00:00:00Z",
    "currentPeriodEnd": "2024-02-01T00:00:00Z",
    "cancelAtPeriodEnd": false,
    "usage": {
      "aiAnalyses": {
        "used": 45,
        "limit": 100
      },
      "campaigns": {
        "used": 8,
        "limit": 25
      }
    },
    "nextBillingDate": "2024-02-01T00:00:00Z",
    "amount": 99.00,
    "currency": "USD"
  }
}
```

#### POST /billing/subscription/upgrade

Upgrade subscription tier.

#### POST /billing/subscription/cancel

Cancel subscription.

#### GET /billing/invoices

List billing invoices.

#### GET /billing/usage

Get detailed usage statistics.

### Admin Endpoints

*Note: These endpoints require ADMIN role.*

#### GET /admin/users

List all users (admin only).

#### GET /admin/analytics/system

Get system-wide analytics.

#### POST /admin/users/{userId}/suspend

Suspend user account.

#### GET /admin/health

Get system health status.

## Webhooks

AdSellers supports webhooks to notify your application of important events.

### Webhook Events

| Event | Description |
|-------|-------------|
| `campaign.created` | New campaign created |
| `campaign.updated` | Campaign updated |
| `campaign.completed` | Campaign completed |
| `analysis.completed` | AI analysis completed |
| `subscription.updated` | Subscription changed |
| `payment.succeeded` | Payment processed successfully |
| `payment.failed` | Payment failed |

### Webhook Payload

```json
{
  "id": "evt_123",
  "type": "campaign.completed",
  "data": {
    "campaign": {
      "id": "camp_123",
      "name": "Summer Sale Campaign",
      "status": "COMPLETED"
    }
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Webhook Security

Webhooks are signed using HMAC-SHA256. Verify the signature using the `X-Webhook-Signature` header.

## SDKs

Official SDKs are available for popular programming languages:

- **JavaScript/Node.js**: `npm install @adsellers/sdk`
- **Python**: `pip install adsellers-sdk`
- **PHP**: `composer require adsellers/sdk`
- **Ruby**: `gem install adsellers-sdk`

### JavaScript SDK Example

```javascript
import { AdSellers } from '@adsellers/sdk';

const client = new AdSellers({
  apiKey: 'your-api-key',
  environment: 'production' // or 'staging'
});

// Create a campaign
const campaign = await client.campaigns.create({
  name: 'My Campaign',
  objective: 'CONVERSIONS',
  budget: 1000
});

// Analyze a website
const analysis = await client.ai.analyze({
  url: 'https://example.com',
  analysisType: 'COMPREHENSIVE'
});
```

### Python SDK Example

```python
from adsellers import AdSellers

client = AdSellers(
    api_key='your-api-key',
    environment='production'
)

# Create a campaign
campaign = client.campaigns.create({
    'name': 'My Campaign',
    'objective': 'CONVERSIONS',
    'budget': 1000
})

# Analyze a website
analysis = client.ai.analyze({
    'url': 'https://example.com',
    'analysis_type': 'COMPREHENSIVE'
})
```

## Changelog

### v1.2.0 (2024-01-15)
- Added AI-powered campaign optimization endpoints
- Enhanced analytics with conversion funnel analysis
- Improved error handling and validation
- Added webhook support for real-time notifications

### v1.1.0 (2024-01-01)
- Added comprehensive AI website analysis
- Introduced subscription tiers and usage limits
- Enhanced campaign management with advanced targeting
- Added billing and invoice management

### v1.0.0 (2023-12-01)
- Initial API release
- Basic campaign management
- User authentication and authorization
- Core analytics endpoints

---

## Support

For API support, please contact:
- **Email**: api-support@adsellers.com
- **Documentation**: https://docs.adsellers.com
- **Status Page**: https://status.adsellers.com
- **Community**: https://community.adsellers.com

## Terms of Service

By using the AdSellers API, you agree to our [Terms of Service](https://adsellers.com/terms) and [Privacy Policy](https://adsellers.com/privacy).