#!/bin/bash

# AdSellers Health Check Script
# This script performs comprehensive health checks for the AdSellers application

set -euo pipefail

# Configuration
FRONTEND_URL="${FRONTEND_URL:-http://localhost:80}"
BACKEND_URL="${BACKEND_URL:-http://localhost:3000}"
DATABASE_URL="${DATABASE_URL:-postgresql://localhost:5432/adsellers}"
REDIS_URL="${REDIS_URL:-redis://localhost:6379}"
TIMEOUT="${HEALTH_CHECK_TIMEOUT:-10}"
RETRIES="${HEALTH_CHECK_RETRIES:-3}"
LOG_FILE="${LOG_FILE:-/var/log/adsellers-health.log}"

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
    echo "[$timestamp] [$level] $message" | tee -a "$LOG_FILE"
}

# Print colored output
print_status() {
    local status=$1
    local message=$2
    case $status in
        "PASS")
            echo -e "${GREEN}✓ $message${NC}"
            log "INFO" "PASS: $message"
            ;;
        "FAIL")
            echo -e "${RED}✗ $message${NC}"
            log "ERROR" "FAIL: $message"
            ;;
        "WARN")
            echo -e "${YELLOW}⚠ $message${NC}"
            log "WARN" "WARN: $message"
            ;;
        "INFO")
            echo -e "${BLUE}ℹ $message${NC}"
            log "INFO" "INFO: $message"
            ;;
    esac
}

# HTTP health check with retries
http_check() {
    local url=$1
    local expected_status=${2:-200}
    local service_name=$3
    
    for i in $(seq 1 $RETRIES); do
        if response=$(curl -s -o /dev/null -w "%{http_code}" --max-time $TIMEOUT "$url" 2>/dev/null); then
            if [ "$response" = "$expected_status" ]; then
                print_status "PASS" "$service_name is healthy (HTTP $response)"
                return 0
            else
                print_status "WARN" "$service_name returned HTTP $response (expected $expected_status)"
            fi
        else
            print_status "WARN" "$service_name check failed (attempt $i/$RETRIES)"
        fi
        
        if [ $i -lt $RETRIES ]; then
            sleep 2
        fi
    done
    
    print_status "FAIL" "$service_name is not responding after $RETRIES attempts"
    return 1
}

# Database connectivity check
db_check() {
    local db_url=$1
    
    if command -v psql >/dev/null 2>&1; then
        if psql "$db_url" -c "SELECT 1;" >/dev/null 2>&1; then
            print_status "PASS" "Database is accessible"
            
            # Check database connections
            local connections=$(psql "$db_url" -t -c "SELECT count(*) FROM pg_stat_activity;" 2>/dev/null | xargs)
            if [ -n "$connections" ]; then
                print_status "INFO" "Database has $connections active connections"
            fi
            
            return 0
        else
            print_status "FAIL" "Database is not accessible"
            return 1
        fi
    else
        print_status "WARN" "psql not available, skipping database check"
        return 0
    fi
}

# Redis connectivity check
redis_check() {
    local redis_url=$1
    
    if command -v redis-cli >/dev/null 2>&1; then
        # Extract host and port from Redis URL
        local redis_host=$(echo "$redis_url" | sed 's|redis://||' | cut -d: -f1)
        local redis_port=$(echo "$redis_url" | sed 's|redis://||' | cut -d: -f2 | cut -d/ -f1)
        redis_port=${redis_port:-6379}
        
        if redis-cli -h "$redis_host" -p "$redis_port" ping >/dev/null 2>&1; then
            print_status "PASS" "Redis is accessible"
            
            # Check Redis memory usage
            local memory_info=$(redis-cli -h "$redis_host" -p "$redis_port" info memory 2>/dev/null | grep used_memory_human | cut -d: -f2 | tr -d '\r')
            if [ -n "$memory_info" ]; then
                print_status "INFO" "Redis memory usage: $memory_info"
            fi
            
            return 0
        else
            print_status "FAIL" "Redis is not accessible"
            return 1
        fi
    else
        print_status "WARN" "redis-cli not available, skipping Redis check"
        return 0
    fi
}

# Docker container health check
docker_check() {
    if command -v docker >/dev/null 2>&1; then
        local containers=("adsellers-frontend" "adsellers-backend" "adsellers-postgres" "adsellers-redis")
        
        for container in "${containers[@]}"; do
            if docker ps --format "table {{.Names}}\t{{.Status}}" | grep -q "$container"; then
                local status=$(docker ps --format "table {{.Names}}\t{{.Status}}" | grep "$container" | awk '{print $2}')
                if [[ $status == *"Up"* ]]; then
                    print_status "PASS" "Container $container is running"
                else
                    print_status "FAIL" "Container $container is not healthy: $status"
                fi
            else
                print_status "WARN" "Container $container not found"
            fi
        done
    else
        print_status "WARN" "Docker not available, skipping container checks"
    fi
}

# System resource check
resource_check() {
    # CPU usage
    if command -v top >/dev/null 2>&1; then
        local cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1)
        if [ -n "$cpu_usage" ]; then
            if (( $(echo "$cpu_usage > 80" | bc -l) )); then
                print_status "WARN" "High CPU usage: ${cpu_usage}%"
            else
                print_status "PASS" "CPU usage: ${cpu_usage}%"
            fi
        fi
    fi
    
    # Memory usage
    if command -v free >/dev/null 2>&1; then
        local memory_info=$(free | grep Mem)
        local total=$(echo $memory_info | awk '{print $2}')
        local used=$(echo $memory_info | awk '{print $3}')
        local usage_percent=$(( used * 100 / total ))
        
        if [ $usage_percent -gt 85 ]; then
            print_status "WARN" "High memory usage: ${usage_percent}%"
        else
            print_status "PASS" "Memory usage: ${usage_percent}%"
        fi
    fi
    
    # Disk usage
    if command -v df >/dev/null 2>&1; then
        local disk_usage=$(df / | tail -1 | awk '{print $5}' | cut -d'%' -f1)
        if [ $disk_usage -gt 85 ]; then
            print_status "WARN" "High disk usage: ${disk_usage}%"
        else
            print_status "PASS" "Disk usage: ${disk_usage}%"
        fi
    fi
}

# SSL certificate check
ssl_check() {
    local domain=$(echo "$FRONTEND_URL" | sed 's|https\?://||' | cut -d/ -f1)
    
    if [[ $FRONTEND_URL == https* ]]; then
        if command -v openssl >/dev/null 2>&1; then
            local cert_info=$(echo | openssl s_client -servername "$domain" -connect "$domain:443" 2>/dev/null | openssl x509 -noout -dates 2>/dev/null)
            if [ $? -eq 0 ]; then
                local expiry_date=$(echo "$cert_info" | grep notAfter | cut -d= -f2)
                local expiry_epoch=$(date -d "$expiry_date" +%s 2>/dev/null || date -j -f "%b %d %H:%M:%S %Y %Z" "$expiry_date" +%s 2>/dev/null)
                local current_epoch=$(date +%s)
                local days_until_expiry=$(( (expiry_epoch - current_epoch) / 86400 ))
                
                if [ $days_until_expiry -lt 30 ]; then
                    print_status "WARN" "SSL certificate expires in $days_until_expiry days"
                else
                    print_status "PASS" "SSL certificate is valid (expires in $days_until_expiry days)"
                fi
            else
                print_status "FAIL" "Could not retrieve SSL certificate information"
            fi
        else
            print_status "WARN" "openssl not available, skipping SSL check"
        fi
    else
        print_status "INFO" "SSL check skipped (HTTP URL)"
    fi
}

# API endpoint checks
api_check() {
    local endpoints=(
        "$BACKEND_URL/health:200:Backend Health"
        "$BACKEND_URL/api/auth/status:200:Auth Service"
        "$BACKEND_URL/api/campaigns/health:200:Campaign Service"
        "$BACKEND_URL/api/analytics/health:200:Analytics Service"
    )
    
    for endpoint_info in "${endpoints[@]}"; do
        IFS=':' read -r url expected_status name <<< "$endpoint_info"
        http_check "$url" "$expected_status" "$name"
    done
}

# Main health check function
main() {
    local exit_code=0
    
    echo "==========================================="
    echo "AdSellers Health Check - $(date)"
    echo "==========================================="
    
    print_status "INFO" "Starting health checks..."
    
    # Frontend check
    if ! http_check "$FRONTEND_URL" "200" "Frontend"; then
        exit_code=1
    fi
    
    # Backend API checks
    if ! api_check; then
        exit_code=1
    fi
    
    # Database check
    if ! db_check "$DATABASE_URL"; then
        exit_code=1
    fi
    
    # Redis check
    if ! redis_check "$REDIS_URL"; then
        exit_code=1
    fi
    
    # Docker container checks
    docker_check
    
    # System resource checks
    resource_check
    
    # SSL certificate check
    ssl_check
    
    echo "==========================================="
    if [ $exit_code -eq 0 ]; then
        print_status "PASS" "All critical health checks passed"
    else
        print_status "FAIL" "Some critical health checks failed"
    fi
    echo "==========================================="
    
    exit $exit_code
}

# Handle script arguments
case "${1:-}" in
    "--help" | "-h")
        echo "Usage: $0 [--help|--version|--quiet]"
        echo "Performs comprehensive health checks for AdSellers application"
        echo ""
        echo "Environment variables:"
        echo "  FRONTEND_URL: Frontend URL (default: http://localhost:80)"
        echo "  BACKEND_URL: Backend URL (default: http://localhost:3000)"
        echo "  DATABASE_URL: Database URL (default: postgresql://localhost:5432/adsellers)"
        echo "  REDIS_URL: Redis URL (default: redis://localhost:6379)"
        echo "  HEALTH_CHECK_TIMEOUT: Request timeout in seconds (default: 10)"
        echo "  HEALTH_CHECK_RETRIES: Number of retries (default: 3)"
        echo "  LOG_FILE: Log file path (default: /var/log/adsellers-health.log)"
        exit 0
        ;;
    "--version" | "-v")
        echo "AdSellers Health Check v1.0.0"
        exit 0
        ;;
    "--quiet" | "-q")
        exec >/dev/null 2>&1
        ;;
esac

# Run main function
main "$@"