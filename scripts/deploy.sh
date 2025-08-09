#!/bin/bash

# AdSellers Production Deployment Script
# This script handles blue-green deployment for the AdSellers application

set -euo pipefail

# Configuration
APP_NAME="adsellers"
DOCKER_REGISTRY="${DOCKER_REGISTRY:-your-registry.com}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
ENVIRONMENT="${ENVIRONMENT:-production}"
DEPLOY_DIR="${DEPLOY_DIR:-/opt/adsellers}"
BACKUP_DIR="${BACKUP_DIR:-/opt/adsellers/backups}"
HEALTH_CHECK_URL="${HEALTH_CHECK_URL:-http://localhost/health}"
HEALTH_CHECK_TIMEOUT="${HEALTH_CHECK_TIMEOUT:-300}"
ROLLBACK_ON_FAILURE="${ROLLBACK_ON_FAILURE:-true}"
SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL:-}"
MAX_ROLLBACK_VERSIONS="${MAX_ROLLBACK_VERSIONS:-5}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    local level=$1
    shift
    local message="$*"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo "[$timestamp] [$level] $message"
}

# Print colored output
print_status() {
    local status=$1
    local message=$2
    case $status in
        "SUCCESS")
            echo -e "${GREEN}✓ $message${NC}"
            log "INFO" "SUCCESS: $message"
            ;;
        "ERROR")
            echo -e "${RED}✗ $message${NC}"
            log "ERROR" "ERROR: $message"
            ;;
        "WARNING")
            echo -e "${YELLOW}⚠ $message${NC}"
            log "WARN" "WARNING: $message"
            ;;
        "INFO")
            echo -e "${BLUE}ℹ $message${NC}"
            log "INFO" "INFO: $message"
            ;;
    esac
}

# Send Slack notification
send_slack_notification() {
    local message="$1"
    local color="${2:-good}"
    
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{
                \"attachments\": [{
                    \"color\": \"$color\",
                    \"title\": \"AdSellers Deployment\",
                    \"text\": \"$message\",
                    \"footer\": \"Environment: $ENVIRONMENT\",
                    \"ts\": $(date +%s)
                }]
            }" \
            "$SLACK_WEBHOOK_URL" >/dev/null 2>&1 || true
    fi
}

# Check prerequisites
check_prerequisites() {
    print_status "INFO" "Checking prerequisites..."
    
    # Check if Docker is installed and running
    if ! command -v docker >/dev/null 2>&1; then
        print_status "ERROR" "Docker is not installed"
        exit 1
    fi
    
    if ! docker info >/dev/null 2>&1; then
        print_status "ERROR" "Docker daemon is not running"
        exit 1
    fi
    
    # Check if Docker Compose is installed
    if ! command -v docker-compose >/dev/null 2>&1; then
        print_status "ERROR" "Docker Compose is not installed"
        exit 1
    fi
    
    # Check if deployment directory exists
    if [ ! -d "$DEPLOY_DIR" ]; then
        print_status "INFO" "Creating deployment directory: $DEPLOY_DIR"
        mkdir -p "$DEPLOY_DIR"
    fi
    
    # Check if backup directory exists
    if [ ! -d "$BACKUP_DIR" ]; then
        print_status "INFO" "Creating backup directory: $BACKUP_DIR"
        mkdir -p "$BACKUP_DIR"
    fi
    
    print_status "SUCCESS" "Prerequisites check completed"
}

# Pull latest images
pull_images() {
    print_status "INFO" "Pulling latest Docker images..."
    
    local images=(
        "$DOCKER_REGISTRY/$APP_NAME-frontend:$IMAGE_TAG"
        "$DOCKER_REGISTRY/$APP_NAME-backend:$IMAGE_TAG"
    )
    
    for image in "${images[@]}"; do
        if docker pull "$image"; then
            print_status "SUCCESS" "Pulled $image"
        else
            print_status "ERROR" "Failed to pull $image"
            return 1
        fi
    done
}

# Create database backup
backup_database() {
    print_status "INFO" "Creating database backup..."
    
    local backup_file="$BACKUP_DIR/db_backup_$(date +%Y%m%d_%H%M%S).sql"
    
    if docker-compose -f "$DEPLOY_DIR/docker-compose.yml" exec -T postgres pg_dump -U postgres adsellers > "$backup_file"; then
        print_status "SUCCESS" "Database backup created: $backup_file"
        
        # Compress the backup
        gzip "$backup_file"
        print_status "SUCCESS" "Database backup compressed: ${backup_file}.gz"
        
        # Clean up old backups (keep only the last 5)
        find "$BACKUP_DIR" -name "db_backup_*.sql.gz" -type f | sort -r | tail -n +$((MAX_ROLLBACK_VERSIONS + 1)) | xargs rm -f
        
        return 0
    else
        print_status "ERROR" "Failed to create database backup"
        return 1
    fi
}

# Run database migrations
run_migrations() {
    print_status "INFO" "Running database migrations..."
    
    if docker-compose -f "$DEPLOY_DIR/docker-compose.yml" exec -T backend npm run migrate; then
        print_status "SUCCESS" "Database migrations completed"
        return 0
    else
        print_status "ERROR" "Database migrations failed"
        return 1
    fi
}

# Deploy new version
deploy_new_version() {
    print_status "INFO" "Deploying new version..."
    
    # Copy docker-compose file to deployment directory
    cp docker-compose.yml "$DEPLOY_DIR/docker-compose.new.yml"
    
    # Update image tags in docker-compose file
    sed -i "s|image: .*frontend.*|image: $DOCKER_REGISTRY/$APP_NAME-frontend:$IMAGE_TAG|g" "$DEPLOY_DIR/docker-compose.new.yml"
    sed -i "s|image: .*backend.*|image: $DOCKER_REGISTRY/$APP_NAME-backend:$IMAGE_TAG|g" "$DEPLOY_DIR/docker-compose.new.yml"
    
    # Start new containers with different service names (blue-green deployment)
    if docker-compose -f "$DEPLOY_DIR/docker-compose.new.yml" -p "${APP_NAME}-new" up -d; then
        print_status "SUCCESS" "New version containers started"
        return 0
    else
        print_status "ERROR" "Failed to start new version containers"
        return 1
    fi
}

# Health check
health_check() {
    print_status "INFO" "Performing health check..."
    
    local start_time=$(date +%s)
    local timeout_time=$((start_time + HEALTH_CHECK_TIMEOUT))
    
    while [ $(date +%s) -lt $timeout_time ]; do
        if curl -f -s "$HEALTH_CHECK_URL" >/dev/null 2>&1; then
            print_status "SUCCESS" "Health check passed"
            return 0
        fi
        
        print_status "INFO" "Waiting for application to be ready..."
        sleep 10
    done
    
    print_status "ERROR" "Health check failed after $HEALTH_CHECK_TIMEOUT seconds"
    return 1
}

# Switch traffic to new version
switch_traffic() {
    print_status "INFO" "Switching traffic to new version..."
    
    # Backup current docker-compose file
    if [ -f "$DEPLOY_DIR/docker-compose.yml" ]; then
        cp "$DEPLOY_DIR/docker-compose.yml" "$DEPLOY_DIR/docker-compose.backup.yml"
    fi
    
    # Replace current with new
    mv "$DEPLOY_DIR/docker-compose.new.yml" "$DEPLOY_DIR/docker-compose.yml"
    
    # Stop old containers
    docker-compose -f "$DEPLOY_DIR/docker-compose.backup.yml" -p "$APP_NAME" down || true
    
    # Rename new containers to production
    docker-compose -f "$DEPLOY_DIR/docker-compose.yml" -p "$APP_NAME" up -d
    docker-compose -f "$DEPLOY_DIR/docker-compose.yml" -p "${APP_NAME}-new" down || true
    
    print_status "SUCCESS" "Traffic switched to new version"
}

# Rollback to previous version
rollback() {
    print_status "WARNING" "Rolling back to previous version..."
    
    # Stop new containers
    docker-compose -f "$DEPLOY_DIR/docker-compose.new.yml" -p "${APP_NAME}-new" down || true
    
    # Restore previous version if backup exists
    if [ -f "$DEPLOY_DIR/docker-compose.backup.yml" ]; then
        cp "$DEPLOY_DIR/docker-compose.backup.yml" "$DEPLOY_DIR/docker-compose.yml"
        docker-compose -f "$DEPLOY_DIR/docker-compose.yml" -p "$APP_NAME" up -d
        print_status "SUCCESS" "Rollback completed"
    else
        print_status "ERROR" "No backup found for rollback"
        return 1
    fi
}

# Cleanup old images
cleanup() {
    print_status "INFO" "Cleaning up old Docker images..."
    
    # Remove dangling images
    docker image prune -f >/dev/null 2>&1 || true
    
    # Remove old versions of application images (keep last 3)
    docker images "$DOCKER_REGISTRY/$APP_NAME-frontend" --format "table {{.Repository}}:{{.Tag}}\t{{.CreatedAt}}" | \
        tail -n +2 | sort -k2 -r | tail -n +4 | awk '{print $1}' | xargs -r docker rmi || true
    
    docker images "$DOCKER_REGISTRY/$APP_NAME-backend" --format "table {{.Repository}}:{{.Tag}}\t{{.CreatedAt}}" | \
        tail -n +2 | sort -k2 -r | tail -n +4 | awk '{print $1}' | xargs -r docker rmi || true
    
    print_status "SUCCESS" "Cleanup completed"
}

# Main deployment function
main() {
    local deployment_start_time=$(date +%s)
    
    echo "==========================================="
    echo "AdSellers Deployment - $(date)"
    echo "Environment: $ENVIRONMENT"
    echo "Image Tag: $IMAGE_TAG"
    echo "==========================================="
    
    send_slack_notification "🚀 Starting deployment of $APP_NAME:$IMAGE_TAG to $ENVIRONMENT" "warning"
    
    # Check prerequisites
    if ! check_prerequisites; then
        send_slack_notification "❌ Deployment failed: Prerequisites check failed" "danger"
        exit 1
    fi
    
    # Pull latest images
    if ! pull_images; then
        send_slack_notification "❌ Deployment failed: Failed to pull images" "danger"
        exit 1
    fi
    
    # Create database backup
    if ! backup_database; then
        send_slack_notification "❌ Deployment failed: Database backup failed" "danger"
        exit 1
    fi
    
    # Deploy new version
    if ! deploy_new_version; then
        send_slack_notification "❌ Deployment failed: Failed to deploy new version" "danger"
        exit 1
    fi
    
    # Run database migrations
    if ! run_migrations; then
        print_status "ERROR" "Database migrations failed"
        if [ "$ROLLBACK_ON_FAILURE" = "true" ]; then
            rollback
            send_slack_notification "❌ Deployment failed: Database migrations failed. Rolled back." "danger"
        else
            send_slack_notification "❌ Deployment failed: Database migrations failed" "danger"
        fi
        exit 1
    fi
    
    # Health check
    if ! health_check; then
        print_status "ERROR" "Health check failed"
        if [ "$ROLLBACK_ON_FAILURE" = "true" ]; then
            rollback
            send_slack_notification "❌ Deployment failed: Health check failed. Rolled back." "danger"
        else
            send_slack_notification "❌ Deployment failed: Health check failed" "danger"
        fi
        exit 1
    fi
    
    # Switch traffic
    if ! switch_traffic; then
        print_status "ERROR" "Failed to switch traffic"
        if [ "$ROLLBACK_ON_FAILURE" = "true" ]; then
            rollback
            send_slack_notification "❌ Deployment failed: Traffic switch failed. Rolled back." "danger"
        else
            send_slack_notification "❌ Deployment failed: Traffic switch failed" "danger"
        fi
        exit 1
    fi
    
    # Final health check
    if ! health_check; then
        print_status "ERROR" "Final health check failed"
        if [ "$ROLLBACK_ON_FAILURE" = "true" ]; then
            rollback
            send_slack_notification "❌ Deployment failed: Final health check failed. Rolled back." "danger"
        else
            send_slack_notification "❌ Deployment failed: Final health check failed" "danger"
        fi
        exit 1
    fi
    
    # Cleanup
    cleanup
    
    local deployment_end_time=$(date +%s)
    local deployment_duration=$((deployment_end_time - deployment_start_time))
    
    print_status "SUCCESS" "Deployment completed successfully in ${deployment_duration}s"
    send_slack_notification "✅ Deployment of $APP_NAME:$IMAGE_TAG to $ENVIRONMENT completed successfully in ${deployment_duration}s" "good"
    
    echo "==========================================="
    echo "Deployment Summary:"
    echo "- Environment: $ENVIRONMENT"
    echo "- Image Tag: $IMAGE_TAG"
    echo "- Duration: ${deployment_duration}s"
    echo "- Status: SUCCESS"
    echo "==========================================="
}

# Handle script arguments
case "${1:-}" in
    "--help" | "-h")
        echo "Usage: $0 [--help|--version|--rollback]"
        echo "Deploys AdSellers application using blue-green deployment strategy"
        echo ""
        echo "Options:"
        echo "  --rollback    Rollback to previous version"
        echo "  --help        Show this help message"
        echo "  --version     Show version information"
        echo ""
        echo "Environment variables:"
        echo "  DOCKER_REGISTRY: Docker registry URL"
        echo "  IMAGE_TAG: Docker image tag to deploy (default: latest)"
        echo "  ENVIRONMENT: Deployment environment (default: production)"
        echo "  DEPLOY_DIR: Deployment directory (default: /opt/adsellers)"
        echo "  BACKUP_DIR: Backup directory (default: /opt/adsellers/backups)"
        echo "  HEALTH_CHECK_URL: Health check URL (default: http://localhost/health)"
        echo "  HEALTH_CHECK_TIMEOUT: Health check timeout in seconds (default: 300)"
        echo "  ROLLBACK_ON_FAILURE: Auto-rollback on failure (default: true)"
        echo "  SLACK_WEBHOOK_URL: Slack webhook for notifications"
        exit 0
        ;;
    "--version" | "-v")
        echo "AdSellers Deployment Script v1.0.0"
        exit 0
        ;;
    "--rollback")
        print_status "INFO" "Manual rollback requested"
        rollback
        exit $?
        ;;
esac

# Run main function
main "$@"