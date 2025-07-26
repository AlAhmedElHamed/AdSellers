# Development Setup Guide

This guide will help you set up the AdSellers platform for local development.

## 🛠️ Prerequisites

### Required Software
- **Node.js**: v18.0.0 or higher
- **npm**: v8.0.0 or higher (or yarn v1.22.0+)
- **PostgreSQL**: v14.0 or higher
- **Redis**: v6.0 or higher
- **Git**: Latest version
- **Docker**: v20.0 or higher (optional but recommended)
- **Docker Compose**: v2.0 or higher (optional)

### Development Tools
- **VS Code**: Recommended IDE with extensions:
  - TypeScript and JavaScript Language Features
  - Prisma
  - Vue Language Features (Volar)
  - ESLint
  - Prettier
  - GitLens
- **Postman**: For API testing
- **TablePlus/pgAdmin**: Database management
- **Redis Commander**: Redis management

## 📦 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/adsellers.git
cd adsellers
```

### 2. Environment Setup

#### Backend Environment
```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

**Required Environment Variables:**
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/adsellers_dev"
REDIS_URL="redis://localhost:6379"

# JWT Secrets
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_REFRESH_SECRET="your-refresh-secret-here"

# AI Services
OPENAI_API_KEY="sk-your-openai-key"
ANTHROPIC_API_KEY="your-claude-key"
GOOGLE_AI_API_KEY="your-gemini-key"

# Ad Platforms
META_APP_ID="your-meta-app-id"
META_APP_SECRET="your-meta-app-secret"
TIKTOK_APP_ID="your-tiktok-app-id"
TIKTOK_APP_SECRET="your-tiktok-app-secret"
SNAPCHAT_CLIENT_ID="your-snapchat-client-id"
SNAPCHAT_CLIENT_SECRET="your-snapchat-client-secret"

# Payment
STRIPE_SECRET_KEY="sk_test_your-stripe-key"
STRIPE_WEBHOOK_SECRET="whsec_your-webhook-secret"

# Email
SENDGRID_API_KEY="SG.your-sendgrid-key"
FROM_EMAIL="noreply@adsellers.com"

# File Storage
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="adsellers-dev"

# Application
NODE_ENV="development"
PORT=5000
FRONTEND_URL="http://localhost:3000"
BACKEND_URL="http://localhost:5000"

# Security
ENCRYPTION_KEY="your-32-character-encryption-key"
CORS_ORIGIN="http://localhost:3000"

# Monitoring
SENTRY_DSN="your-sentry-dsn" # Optional
```

#### Frontend Environment
```bash
cd frontend
cp .env.example .env.local

# Edit frontend environment
nano .env.local
```

**Frontend Environment Variables:**
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_APP_NAME=AdSellers
VITE_APP_VERSION=1.0.0
VITE_ENVIRONMENT=development
VITE_SENTRY_DSN=your-sentry-dsn # Optional
```

### 3. Database Setup

#### Option A: Local PostgreSQL
```bash
# Install PostgreSQL (macOS)
brew install postgresql
brew services start postgresql

# Install PostgreSQL (Ubuntu)
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Create database
psql -U postgres
CREATE DATABASE adsellers_dev;
CREATE USER adsellers WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE adsellers_dev TO adsellers;
\q
```

#### Option B: Docker PostgreSQL
```bash
docker run --name adsellers-postgres \
  -e POSTGRES_DB=adsellers_dev \
  -e POSTGRES_USER=adsellers \
  -e POSTGRES_PASSWORD=your_password \
  -p 5432:5432 \
  -d postgres:14
```

### 4. Redis Setup

#### Option A: Local Redis
```bash
# Install Redis (macOS)
brew install redis
brew services start redis

# Install Redis (Ubuntu)
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
```

#### Option B: Docker Redis
```bash
docker run --name adsellers-redis \
  -p 6379:6379 \
  -d redis:6-alpine
```

### 5. Install Dependencies

#### Backend Dependencies
```bash
# Install backend dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

#### Frontend Dependencies
```bash
# Install frontend dependencies
cd frontend
npm install
```

## 🚀 Running the Application

### Development Mode

#### Option A: Manual Start
```bash
# Terminal 1: Start backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev

# Terminal 3: Start worker (optional)
npm run worker
```

#### Option B: Docker Compose (Recommended)
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api-docs
- **Database**: localhost:5432
- **Redis**: localhost:6379

## 🧪 Testing Setup

### Test Database
```bash
# Create test database
psql -U postgres
CREATE DATABASE adsellers_test;
GRANT ALL PRIVILEGES ON DATABASE adsellers_test TO adsellers;
\q

# Set test environment
export NODE_ENV=test
export DATABASE_URL="postgresql://adsellers:your_password@localhost:5432/adsellers_test"

# Run test migrations
npx prisma migrate deploy
```

### Running Tests
```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:e2e

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Frontend Testing
```bash
cd frontend

# Run unit tests
npm run test:unit

# Run E2E tests
npm run test:e2e

# Run tests with UI
npm run test:ui
```

## 🔧 Development Workflow

### Code Style
```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type check
npm run type-check
```

### Database Operations
```bash
# Create new migration
npx prisma migrate dev --name your_migration_name

# Reset database
npx prisma migrate reset

# View database
npx prisma studio

# Generate Prisma client after schema changes
npx prisma generate
```

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/your-feature-name
```

### Commit Message Convention
We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new AI recommendation engine
fix: resolve database connection issue
docs: update API documentation
style: format code with prettier
refactor: restructure service layer
test: add unit tests for auth service
chore: update dependencies
```

## 🐛 Debugging

### Backend Debugging
```bash
# Debug mode with inspector
npm run debug

# VS Code debug configuration (.vscode/launch.json)
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Backend",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/src/server.ts",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"],
      "runtimeArgs": ["-r", "ts-node/register"],
      "env": {
        "NODE_ENV": "development"
      }
    }
  ]
}
```

### Frontend Debugging
```bash
# Vue DevTools
# Install browser extension: Vue.js devtools

# Debug in VS Code
# Install "Debugger for Chrome" extension
```

### Database Debugging
```bash
# Enable query logging
export DEBUG="prisma:query"

# View slow queries
export DEBUG="prisma:query,prisma:info"
```

## 📊 Monitoring & Logging

### Local Monitoring
```bash
# View application logs
tail -f logs/app.log

# View error logs
tail -f logs/error.log

# Monitor Redis
redis-cli monitor

# Monitor PostgreSQL
# Enable logging in postgresql.conf
log_statement = 'all'
log_duration = on
```

### Performance Profiling
```bash
# Profile Node.js application
node --prof src/server.js

# Generate profile report
node --prof-process isolate-*.log > profile.txt
```

## 🔒 Security Considerations

### Environment Security
- Never commit `.env` files
- Use different secrets for each environment
- Rotate API keys regularly
- Use least privilege principle for database users

### Development Security
```bash
# Audit dependencies
npm audit

# Fix vulnerabilities
npm audit fix

# Check for outdated packages
npm outdated
```

## 📚 Additional Resources

### Documentation
- [API Documentation](../api/rest-api.md)
- [Database Schema](./database-schema.md)
- [Code Standards](./code-standards.md)
- [Testing Guidelines](./testing-guidelines.md)

### External Documentation
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Vue.js Documentation](https://vuejs.org/guide/)
- [Express.js Documentation](https://expressjs.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

## 🆘 Troubleshooting

### Common Issues

#### "Cannot connect to database"
```bash
# Check PostgreSQL status
pg_isready -h localhost -p 5432

# Check connection string
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL
```

#### "Redis connection failed"
```bash
# Check Redis status
redis-cli ping

# Check Redis logs
tail -f /var/log/redis/redis-server.log
```

#### "Module not found" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear npm cache
npm cache clean --force
```

#### "Port already in use"
```bash
# Find process using port
lsof -i :5000

# Kill process
kill -9 <PID>

# Or use different port
export PORT=5001
```

### Getting Help

1. **Check Documentation**: Review relevant docs first
2. **Search Issues**: Look for similar problems in GitHub issues
3. **Ask Team**: Use Slack #dev-help channel
4. **Create Issue**: If problem persists, create detailed GitHub issue

### Development Support
- **Slack**: #dev-team
- **Email**: dev-support@adsellers.com
- **Office Hours**: Daily 2-4 PM EST

---

**Ready to contribute?** Check out our [Contributing Guide](./contributing.md) and [Code Standards](./code-standards.md)!