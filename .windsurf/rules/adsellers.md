---
trigger: always_on
---

# AdSellers Platform Development Rules

## Backend Architecture (Node.js/Express)
- Follow Express.js best practices with TypeScript.
- Use modular architecture with separate controllers, services, and routes.
- Implement proper middleware for authentication, validation, and error handling.
- Use dependency injection pattern for services.
- Follow RESTful API design principles.

## Frontend Architecture (Vue.js)
- Use Vue 3 Composition API with TypeScript.
- Follow Vue.js style guide and naming conventions.
- Use PascalCase for Vue component file names (e.g., UserCard.vue).
- Prefer Composition API over Options API for new components.
- Use Pinia for state management.

## Styling & UI
- Use Tailwind CSS for styling with consistent design system.
- Follow mobile-first responsive design principles.
- Use Vue component libraries (Headless UI, Heroicons).
- Maintain consistent spacing and color schemes.

## Data Fetching & Validation
- Use Axios for HTTP requests with proper error handling.
- Implement request/response interceptors for authentication.
- Use Zod for runtime validation on both frontend and backend.
- Implement proper loading states and error boundaries.

## Database & ORM
- Use Prisma for database access with PostgreSQL.
- Follow database naming conventions (snake_case for tables/columns).
- Implement proper database migrations and seeding.
- Use database transactions for complex operations.

## AI Services Integration
- Implement proper error handling and fallback mechanisms for AI APIs.
- Use rate limiting and caching for AI service calls.
- Implement retry logic with exponential backoff.
- Maintain AI service abstractions for easy provider switching.

## Security & Authentication
- Implement JWT-based authentication with refresh tokens.
- Use bcrypt for password hashing with proper salt rounds.
- Implement rate limiting on all API endpoints.
- Validate and sanitize all user inputs.
- Use HTTPS in production with proper SSL certificates.
- Implement CORS policies and security headers.
- Store sensitive data (API keys, tokens) using encryption.

## Advertising Platform Integration
- Implement proper OAuth flows for Meta, TikTok, and Snapchat APIs.
- Use secure token storage with encryption for ad account tokens.
- Implement retry mechanisms with exponential backoff for API calls.
- Handle rate limiting gracefully with proper error messages.
- Cache API responses where appropriate to reduce costs.
- Implement webhook handlers for real-time campaign updates.

## Error Handling & Monitoring
- Use structured logging with appropriate log levels.
- Implement comprehensive error handling with user-friendly messages.
- Use monitoring and alerting for production systems.
- Implement health check endpoints for all services.
- Track business metrics and API usage.
- Implement graceful degradation for external service failures.

## Testing & Quality Assurance
- Write unit tests for all business logic with >80% coverage.
- Implement integration tests for API endpoints.
- Use end-to-end tests for critical user flows.
- Implement performance testing for AI services.
- Use security testing for authentication and authorization.
- Implement automated testing in CI/CD pipeline.

## General Code Style & Formatting
- Use English for all code and documentation.
- Always declare types for variables and function parameters/returns.
- Avoid using `any` type; create proper TypeScript interfaces.
- Use JSDoc to document public classes and methods.
- Keep functions focused and under 20 lines when possible.
- Use meaningful variable and function names.
- Follow consistent indentation and formatting.

## Naming Conventions
- Use PascalCase for classes and interfaces (e.g., `UserService`, `CampaignData`).
- Use camelCase for variables, functions, and methods.
- Use kebab-case for file and directory names.
- Use SCREAMING_SNAKE_CASE for environment variables and constants.
- Use descriptive names that explain the purpose.

## Functions & Logic
- Keep functions single-purpose and testable.
- Use early returns to reduce nesting.
- Extract complex logic into utility functions.
- Use async/await instead of Promise chains.
- Implement proper error boundaries and try-catch blocks.
- Use default parameter values instead of null/undefined checks.

## Data Handling & Types
- Create TypeScript interfaces for all data structures.
- Use Zod schemas for runtime validation.
- Implement proper data transformation and sanitization.
- Use immutable data patterns where appropriate.
- Validate data at API boundaries (input/output).
- Use database transactions for data consistency.

## Performance & Optimization
- Implement caching strategies (Redis) for frequently accessed data.
- Use database indexing for query optimization.
- Implement pagination for large data sets.
- Use lazy loading for non-critical resources.
- Optimize AI API calls with batching and caching.
- Monitor and optimize database query performance.