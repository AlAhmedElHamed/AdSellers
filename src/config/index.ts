import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  node: {
    env: process.env.NODE_ENV || 'development',
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || 'localhost',
  },
  app: {
    name: process.env.APP_NAME || 'AdSellers',
    url: process.env.APP_URL || 'http://localhost:3000',
    apiVersion: process.env.API_VERSION || 'v1',
  },
  database: {
    url: process.env.DATABASE_URL || 'postgresql://username:password@localhost:5432/adsellers_dev',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'adsellers_dev',
    user: process.env.DB_USER || 'username',
    password: process.env.DB_PASSWORD || 'password',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || '',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-token-secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
  session: {
    secret: process.env.SESSION_SECRET || 'your-session-secret-key',
    maxAge: parseInt(process.env.SESSION_MAX_AGE || '86400000', 10),
  },
  email: {
    smtp: {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
    from: {
      email: process.env.FROM_EMAIL || 'noreply@adsellers.com',
      name: process.env.FROM_NAME || 'AdSellers',
    },
  },
  oauth: {
    facebook: {
      clientId: process.env.FACEBOOK_APP_ID || '',
      clientSecret: process.env.FACEBOOK_APP_SECRET || '',
      callbackURL: process.env.FACEBOOK_CALLBACK_URL || '/auth/facebook/callback',
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback',
    },
    linkedin: {
      clientId: process.env.LINKEDIN_CLIENT_ID || '',
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET || '',
      callbackURL: process.env.LINKEDIN_CALLBACK_URL || '/auth/linkedin/callback',
    },
    twitter: {
      consumerKey: process.env.TWITTER_CONSUMER_KEY || '',
      consumerSecret: process.env.TWITTER_CONSUMER_SECRET || '',
      callbackURL: process.env.TWITTER_CALLBACK_URL || '/auth/twitter/callback',
    },
  },
  payment: {
    stripe: {
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
      secretKey: process.env.STRIPE_SECRET_KEY || '',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
      prices: {
        starter: process.env.STRIPE_PRICE_STARTER || 'price_starter_placeholder',
        professional: process.env.STRIPE_PRICE_PROFESSIONAL || 'price_professional_placeholder',
        enterprise: process.env.STRIPE_PRICE_ENTERPRISE || 'price_enterprise_placeholder',
      },
    },
    paypal: {
      clientId: process.env.PAYPAL_CLIENT_ID || '',
      clientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
      mode: process.env.PAYPAL_MODE || 'sandbox',
    },
    fawry: {
      merchantCode: process.env.FAWRY_MERCHANT_CODE || '',
      securityKey: process.env.FAWRY_SECURITY_KEY || '',
      baseUrl: process.env.FAWRY_BASE_URL || 'https://atfawry.fawrystaging.com',
      webhookSecret: process.env.FAWRY_WEBHOOK_SECRET || '',
      sandboxMode: process.env.FAWRY_SANDBOX_MODE === 'true',
    },
    paymob: {
      apiKey: process.env.PAYMOB_API_KEY || '',
      integrationId: process.env.PAYMOB_INTEGRATION_ID || '',
      iframeId: process.env.PAYMOB_IFRAME_ID || '',
      hmacSecret: process.env.PAYMOB_HMAC_SECRET || '',
      baseUrl: process.env.PAYMOB_BASE_URL || 'https://accept.paymob.com/api',
      sandboxMode: process.env.PAYMOB_SANDBOX_MODE === 'true',
    },
  },
  sms: {
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID || '',
      authToken: process.env.TWILIO_AUTH_TOKEN || '',
      phoneNumber: process.env.TWILIO_PHONE_NUMBER || '',
    },
  },
  storage: {
    aws: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      region: process.env.AWS_REGION || 'us-east-1',
      s3Bucket: process.env.AWS_S3_BUCKET || 'adsellers-assets',
    },
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
      apiKey: process.env.CLOUDINARY_API_KEY || '',
      apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },
  },
  search: {
    meilisearch: {
      host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
      apiKey: process.env.MEILISEARCH_API_KEY || '',
    },
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log',
  },
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '12', 10),
  },
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:8080', 'http://localhost:3000','http://localhost:5174', 'http://localhost:5173'],
  },
  twoFactor: {
    serviceName: process.env.TWO_FACTOR_SERVICE_NAME || 'AdSellers',
    issuer: process.env.TWO_FACTOR_ISSUER || 'AdSellers',
  },
  websocket: {
    port: parseInt(process.env.WEBSOCKET_PORT || '3000', 10),
    corsOrigin: process.env.WEBSOCKET_CORS_ORIGIN || 'http://localhost:8080',
  },
  queue: {
    redisUrl: process.env.QUEUE_REDIS_URL || 'redis://localhost:6379',
    concurrency: parseInt(process.env.QUEUE_CONCURRENCY || '5', 10),
  },
  monitoring: {
    sentryDsn: process.env.SENTRY_DSN || '',
    googleAnalyticsId: process.env.GOOGLE_ANALYTICS_ID || '',
  },
  ai: {
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      modelPrimary: process.env.OPENAI_MODEL_PRIMARY || 'gpt-4',
      modelFallback: process.env.OPENAI_MODEL_FALLBACK || 'gpt-3.5-turbo',
      maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '2000', 10),
      temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.7'),
    },
    claude: {
      apiKey: process.env.ANTHROPIC_API_KEY || '',
      model: process.env.CLAUDE_MODEL || 'claude-3-sonnet-20240229',
      maxTokens: parseInt(process.env.CLAUDE_MAX_TOKENS || '2000', 10),
    },
    gemini: {
      apiKey: process.env.GEMINI_API_KEY || '',
      model: process.env.GEMINI_MODEL || 'gemini-pro',
      visionModel: process.env.GEMINI_VISION_MODEL || 'gemini-pro-vision',
      maxTokens: parseInt(process.env.GEMINI_MAX_TOKENS || '2048', 10),
      temperature: parseFloat(process.env.GEMINI_TEMPERATURE || '0.3'),
    },
    websiteAnalysis: {
      timeout: parseInt(process.env.WEBSITE_ANALYSIS_TIMEOUT || '30000', 10),
      maxContentLength: parseInt(process.env.MAX_CONTENT_LENGTH || '10000', 10),
      userAgent: process.env.SCRAPER_USER_AGENT || 'AdSellers-Bot/1.0',
    },
  },
  tiktok: {
    accessToken: process.env.TIKTOK_ACCESS_TOKEN || '',
    appId: process.env.TIKTOK_APP_ID || '',
    secret: process.env.TIKTOK_SECRET || '',
    sandboxMode: process.env.TIKTOK_SANDBOX_MODE === 'true',
    webhookSecret: process.env.TIKTOK_WEBHOOK_SECRET || '',
  },
  snapchatAds: {
    accessToken: process.env.SNAPCHAT_ACCESS_TOKEN || '',
    clientId: process.env.SNAPCHAT_CLIENT_ID || '',
    clientSecret: process.env.SNAPCHAT_CLIENT_SECRET || '',
    redirectUri: process.env.SNAPCHAT_REDIRECT_URI || '',
    sandboxMode: process.env.SNAPCHAT_SANDBOX_MODE === 'true',
  },
  meta: {
    appId: process.env.META_APP_ID || '',
    appSecret: process.env.META_APP_SECRET || '',
    apiVersion: process.env.META_API_VERSION || 'v18.0',
    webhookVerifyToken: process.env.META_WEBHOOK_VERIFY_TOKEN || '',
  },
  googleAds: {
    clientId: process.env.GOOGLE_ADS_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_ADS_CLIENT_SECRET || '',
    developerToken: process.env.GOOGLE_ADS_DEVELOPER_TOKEN || '',
    refreshToken: process.env.GOOGLE_ADS_REFRESH_TOKEN || '',
    customerId: process.env.GOOGLE_ADS_CUSTOMER_ID || '',
    apiVersion: process.env.GOOGLE_ADS_API_VERSION || 'v15',
    sandboxMode: process.env.GOOGLE_ADS_SANDBOX_MODE === 'true',
  },
  linkedinAds: {
    clientId: process.env.LINKEDIN_ADS_CLIENT_ID || '',
    clientSecret: process.env.LINKEDIN_ADS_CLIENT_SECRET || '',
    redirectUri: process.env.LINKEDIN_ADS_REDIRECT_URI || '',
    apiVersion: process.env.LINKEDIN_ADS_API_VERSION || '202312',
    sandboxMode: process.env.LINKEDIN_ADS_SANDBOX_MODE === 'true',
  },
  development: {
    debug: process.env.DEBUG || 'app:*',
    swaggerEnabled: process.env.SWAGGER_ENABLED === 'true',
  },
};
