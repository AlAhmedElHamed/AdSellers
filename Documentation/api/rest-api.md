# REST API Reference

## 🌐 Base URL

**Production**: `https://api.adsellers.com/v1`  
**Staging**: `https://staging-api.adsellers.com/v1`  
**Local**: `http://localhost:5000/api/v1`

## 🔐 Authentication

All API requests require authentication using JWT tokens.

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Authentication Flow
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "John Doe",
      "tier": "premium"
    }
  }
}
```

## 📊 Rate Limiting

| Tier | Requests/Hour | AI Requests/Hour |
|------|---------------|------------------|
| Free | 100 | 10 |
| Basic | 1,000 | 100 |
| Premium | 10,000 | 1,000 |
| Enterprise | Unlimited | 10,000 |

## 🔍 API Endpoints

### Authentication

#### Login
```http
POST /auth/login
```

#### Register
```http
POST /auth/register
```

#### Refresh Token
```http
POST /auth/refresh
```

#### Logout
```http
POST /auth/logout
```

### User Management

#### Get User Profile
```http
GET /users/profile
```

#### Update User Profile
```http
PUT /users/profile
```

#### Delete Account
```http
DELETE /users/account
```

### AI Services

#### Analyze Website
```http
POST /ai/analyze-website
Content-Type: application/json

{
  "url": "https://example.com",
  "analysisType": "comprehensive",
  "includeCompetitors": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "analysisId": "analysis_123",
    "website": {
      "url": "https://example.com",
      "title": "Example Company",
      "description": "Leading provider of...",
      "industry": "Technology",
      "products": ["Software", "Consulting"],
      "targetAudience": "B2B Tech Companies",
      "uniqueSellingPoints": ["Innovation", "Reliability"]
    },
    "competitors": [
      {
        "name": "Competitor A",
        "url": "https://competitor-a.com",
        "strengths": ["Market Share", "Brand Recognition"]
      }
    ],
    "recommendations": {
      "campaignTypes": ["Lead Generation", "Brand Awareness"],
      "targetingOptions": ["Lookalike Audiences", "Interest Targeting"],
      "budgetRecommendation": {
        "daily": 50,
        "monthly": 1500
      }
    }
  }
}
```

#### Generate Campaign Recommendations
```http
POST /ai/generate-recommendations
Content-Type: application/json

{
  "websiteAnalysisId": "analysis_123",
  "campaignObjective": "lead_generation",
  "budget": {
    "daily": 100,
    "total": 3000
  },
  "platforms": ["meta", "tiktok"]
}
```

#### Edit Campaign Plan
```http
POST /ai/edit-plan
Content-Type: application/json

{
  "campaignId": "campaign_123",
  "changes": {
    "budget": 150,
    "targeting": {
      "ageRange": [25, 45],
      "interests": ["Technology", "Business"]
    }
  }
}
```

### Campaign Management

#### Create Campaign
```http
POST /campaigns
Content-Type: application/json

{
  "name": "Q4 Lead Generation",
  "platform": "meta",
  "objective": "lead_generation",
  "budget": {
    "daily": 100,
    "total": 3000
  },
  "targeting": {
    "demographics": {
      "ageMin": 25,
      "ageMax": 45,
      "genders": ["male", "female"]
    },
    "interests": ["Technology", "Business"],
    "behaviors": ["Frequent Travelers"]
  },
  "adSets": [
    {
      "name": "Tech Professionals",
      "budget": 50,
      "ads": [
        {
          "headline": "Boost Your Business",
          "description": "Get more leads with our solution",
          "imageUrl": "https://example.com/image.jpg"
        }
      ]
    }
  ]
}
```

#### Get Campaigns
```http
GET /campaigns?page=1&limit=10&status=active
```

#### Get Campaign Details
```http
GET /campaigns/{campaignId}
```

#### Update Campaign
```http
PUT /campaigns/{campaignId}
```

#### Delete Campaign
```http
DELETE /campaigns/{campaignId}
```

### Analytics

#### Get Campaign Performance
```http
GET /analytics/campaigns/{campaignId}/performance?startDate=2024-01-01&endDate=2024-01-31
```

**Response:**
```json
{
  "success": true,
  "data": {
    "campaignId": "campaign_123",
    "dateRange": {
      "start": "2024-01-01",
      "end": "2024-01-31"
    },
    "metrics": {
      "impressions": 125000,
      "clicks": 2500,
      "conversions": 125,
      "spend": 1250.00,
      "ctr": 2.0,
      "cpc": 0.50,
      "cpa": 10.00,
      "roas": 4.5
    },
    "breakdown": {
      "byDay": [
        {
          "date": "2024-01-01",
          "impressions": 4000,
          "clicks": 80,
          "spend": 40.00
        }
      ],
      "byAdSet": [
        {
          "adSetId": "adset_123",
          "name": "Tech Professionals",
          "impressions": 62500,
          "clicks": 1250,
          "spend": 625.00
        }
      ]
    }
  }
}
```

### Ad Account Management

#### Connect Ad Account
```http
POST /ad-accounts/connect
Content-Type: application/json

{
  "platform": "meta",
  "accessToken": "access_token_here",
  "accountId": "act_123456789"
}
```

#### Get Connected Accounts
```http
GET /ad-accounts
```

#### Disconnect Account
```http
DELETE /ad-accounts/{accountId}
```

### Payments & Subscriptions

#### Get Subscription Status
```http
GET /subscriptions/status
```

#### Upgrade Subscription
```http
POST /subscriptions/upgrade
Content-Type: application/json

{
  "tier": "premium",
  "paymentMethodId": "pm_123456789"
}
```

#### Get Usage Statistics
```http
GET /usage/statistics?period=current_month
```

## 📝 Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_123456789"
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input parameters",
    "details": {
      "field": "email",
      "issue": "Invalid email format"
    }
  },
  "meta": {
    "timestamp": "2024-01-15T10:30:00Z",
    "requestId": "req_123456789"
  }
}
```

## 🚨 Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Invalid or missing authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid input parameters |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `AI_SERVICE_ERROR` | 503 | AI service temporarily unavailable |
| `EXTERNAL_API_ERROR` | 502 | External service error |
| `INTERNAL_ERROR` | 500 | Internal server error |

## 📚 SDKs & Libraries

### JavaScript/TypeScript
```bash
npm install @adsellers/sdk
```

```javascript
import { AdSellersClient } from '@adsellers/sdk';

const client = new AdSellersClient({
  apiKey: 'your_api_key',
  environment: 'production' // or 'staging'
});

// Analyze website
const analysis = await client.ai.analyzeWebsite({
  url: 'https://example.com'
});

// Create campaign
const campaign = await client.campaigns.create({
  name: 'My Campaign',
  platform: 'meta',
  // ... other parameters
});
```

### Python
```bash
pip install adsellers-sdk
```

```python
from adsellers import AdSellersClient

client = AdSellersClient(
    api_key='your_api_key',
    environment='production'
)

# Analyze website
analysis = client.ai.analyze_website(
    url='https://example.com'
)

# Create campaign
campaign = client.campaigns.create(
    name='My Campaign',
    platform='meta'
    # ... other parameters
)
```

## 🔄 Webhooks

Receive real-time notifications about campaign events.

### Webhook Events
- `campaign.created`
- `campaign.updated`
- `campaign.performance.threshold`
- `ai.analysis.completed`
- `payment.succeeded`
- `payment.failed`

### Webhook Payload
```json
{
  "event": "campaign.performance.threshold",
  "data": {
    "campaignId": "campaign_123",
    "threshold": "cpa_exceeded",
    "currentValue": 15.00,
    "thresholdValue": 12.00
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 📖 Additional Resources

- [Authentication Guide](./authentication.md)
- [Rate Limiting Details](./rate-limiting.md)
- [Error Handling](./error-handling.md)
- [SDK Documentation](./sdks/)
- [Webhook Setup](./webhooks.md)
- [API Changelog](./changelog.md)

---

*For support, contact: api-support@adsellers.com*