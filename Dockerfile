# Multi-stage Dockerfile for AdSellers Platform
# Optimized for production deployment with security best practices

# Stage 1: Base image with Node.js
FROM node:18-alpine AS base

# Install security updates and required packages
RUN apk update && apk upgrade && \
    apk add --no-cache \
    dumb-init \
    curl \
    ca-certificates && \
    rm -rf /var/cache/apk/*

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S adsellers -u 1001 -G nodejs

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Stage 2: Dependencies installation
FROM base AS deps

# Install all dependencies (including dev dependencies for build)
RUN npm ci --include=dev && npm cache clean --force

# Generate Prisma client
RUN npx prisma generate

# Stage 3: Build stage
FROM base AS builder

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/prisma ./prisma

# Copy source code
COPY . .

# Build arguments
ARG NODE_ENV=production
ARG BUILD_VERSION=latest
ARG BUILD_DATE
ARG VCS_REF

# Set environment variables
ENV NODE_ENV=${NODE_ENV}
ENV BUILD_VERSION=${BUILD_VERSION}
ENV BUILD_DATE=${BUILD_DATE}
ENV VCS_REF=${VCS_REF}

# Build the application
RUN npm run build

# Remove dev dependencies and keep only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Stage 4: Production image
FROM base AS production

# Labels for metadata
LABEL maintainer="AdSellers Team <team@adsellers.com>" \
      version="${BUILD_VERSION}" \
      description="AdSellers AI-Powered Ad Campaign Platform" \
      org.opencontainers.image.title="AdSellers Platform" \
      org.opencontainers.image.description="AI-Powered Ad Campaign Management Platform" \
      org.opencontainers.image.version="${BUILD_VERSION}" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.revision="${VCS_REF}" \
      org.opencontainers.image.vendor="AdSellers" \
      org.opencontainers.image.licenses="MIT"

# Set production environment
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Security: Don't run as root
USER adsellers

# Copy built application from builder stage
COPY --from=builder --chown=adsellers:nodejs /app/dist ./dist
COPY --from=builder --chown=adsellers:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=adsellers:nodejs /app/prisma ./prisma
COPY --from=builder --chown=adsellers:nodejs /app/package*.json ./

# Copy additional required files
COPY --chown=adsellers:nodejs public ./public
COPY --chown=adsellers:nodejs scripts ./scripts

# Create necessary directories with proper permissions
RUN mkdir -p /app/logs /app/uploads /app/temp && \
    chown -R adsellers:nodejs /app/logs /app/uploads /app/temp

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:${PORT}/health || exit 1

# Expose port
EXPOSE ${PORT}

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["npm", "start"]

# Stage 5: Development image
FROM base AS development

# Install development tools
RUN apk add --no-cache git openssh-client

# Set development environment
ENV NODE_ENV=development
ENV PORT=3000
ENV HOST=0.0.0.0

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install all dependencies (including dev)
RUN npm ci && npm cache clean --force

# Generate Prisma client
RUN npx prisma generate

# Copy source code
COPY . .

# Create necessary directories
RUN mkdir -p /app/logs /app/uploads /app/temp

# Change ownership to nodejs user
RUN chown -R adsellers:nodejs /app

# Switch to non-root user
USER adsellers

# Expose port
EXPOSE ${PORT}

# Start development server with hot reload
CMD ["npm", "run", "dev"]

# Stage 6: Testing image
FROM development AS testing

# Set test environment
ENV NODE_ENV=test

# Install additional testing tools
USER root
RUN apk add --no-cache chromium
USER adsellers

# Set Puppeteer to use installed Chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Run tests
CMD ["npm", "test"]

# Stage 7: Worker image (for background jobs)
FROM production AS worker

# Override the default command to run worker
CMD ["npm", "run", "worker"]

# Stage 8: Migration image (for database migrations)
FROM production AS migration

# Override the default command to run migrations
CMD ["npm", "run", "migrate"]

# Default to production stage
FROM production