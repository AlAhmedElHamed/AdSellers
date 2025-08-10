#!/bin/sh

# Docker entrypoint script for AdSellers Frontend
# This script handles environment variable injection and nginx startup

set -e

echo "🚀 Starting AdSellers Frontend..."

# Function to replace environment variables in files
replace_env_vars() {
    local file="$1"
    echo "📝 Processing environment variables in $file"
    
    # List of environment variables to replace
    env_vars="
        VITE_API_URL
        VITE_APP_ENV
        VITE_APP_NAME
        VITE_APP_VERSION
        VITE_SUPABASE_URL
        VITE_SUPABASE_ANON_KEY
        VITE_GOOGLE_ADS_CLIENT_ID
        VITE_FACEBOOK_APP_ID
        VITE_LINKEDIN_CLIENT_ID
        VITE_SNAPCHAT_CLIENT_ID
        VITE_TIKTOK_CLIENT_ID
        VITE_SENTRY_DSN
        VITE_GOOGLE_ANALYTICS_ID
        VITE_HOTJAR_ID
    "
    
    # Replace each environment variable
    for var in $env_vars; do
        if [ -n "$(eval echo \$$var)" ]; then
            value=$(eval echo \$$var)
            echo "🔧 Setting $var"
            # Use sed to replace placeholder with actual value
            sed -i "s|__${var}__|${value}|g" "$file"
        else
            echo "⚠️  Warning: $var is not set"
        fi
    done
}

# Function to inject runtime configuration
inject_runtime_config() {
    echo "🔧 Injecting runtime configuration..."
    
    # Create runtime config file
    cat > /usr/share/nginx/html/config.js << EOF
// Runtime configuration injected by Docker
window.__RUNTIME_CONFIG__ = {
    API_URL: '${VITE_API_URL:-http://localhost:5000}',
    APP_ENV: '${VITE_APP_ENV:-production}',
    APP_NAME: '${VITE_APP_NAME:-AdSellers}',
    APP_VERSION: '${VITE_APP_VERSION:-1.0.0}',
    SUPABASE_URL: '${VITE_SUPABASE_URL:-}',
    SUPABASE_ANON_KEY: '${VITE_SUPABASE_ANON_KEY:-}',
    GOOGLE_ADS_CLIENT_ID: '${VITE_GOOGLE_ADS_CLIENT_ID:-}',
    FACEBOOK_APP_ID: '${VITE_FACEBOOK_APP_ID:-}',
    LINKEDIN_CLIENT_ID: '${VITE_LINKEDIN_CLIENT_ID:-}',
    SNAPCHAT_CLIENT_ID: '${VITE_SNAPCHAT_CLIENT_ID:-}',
    TIKTOK_CLIENT_ID: '${VITE_TIKTOK_CLIENT_ID:-}',
    SENTRY_DSN: '${VITE_SENTRY_DSN:-}',
    GOOGLE_ANALYTICS_ID: '${VITE_GOOGLE_ANALYTICS_ID:-}',
    HOTJAR_ID: '${VITE_HOTJAR_ID:-}',
    ENABLE_ANALYTICS: ${VITE_ENABLE_ANALYTICS:-true},
    ENABLE_ERROR_REPORTING: ${VITE_ENABLE_ERROR_REPORTING:-true},
    ENABLE_PERFORMANCE_MONITORING: ${VITE_ENABLE_PERFORMANCE_MONITORING:-true},
    ENABLE_DEBUG_MODE: ${VITE_ENABLE_DEBUG_MODE:-false}
};
EOF

    echo "✅ Runtime configuration injected"
}

# Function to update nginx configuration based on environment
update_nginx_config() {
    echo "🔧 Updating nginx configuration..."
    
    # Update API proxy target if backend URL is provided
    if [ -n "$BACKEND_URL" ]; then
        echo "🔗 Setting backend URL to: $BACKEND_URL"
        sed -i "s|proxy_pass http://backend:5000/|proxy_pass $BACKEND_URL/|g" /etc/nginx/conf.d/default.conf
    fi
    
    # Update server name if provided
    if [ -n "$SERVER_NAME" ]; then
        echo "🏷️  Setting server name to: $SERVER_NAME"
        sed -i "s|server_name localhost|server_name $SERVER_NAME|g" /etc/nginx/conf.d/default.conf
    fi
    
    echo "✅ Nginx configuration updated"
}

# Function to validate configuration
validate_config() {
    echo "🔍 Validating configuration..."
    
    # Test nginx configuration
    if nginx -t; then
        echo "✅ Nginx configuration is valid"
    else
        echo "❌ Nginx configuration is invalid"
        exit 1
    fi
    
    # Check if required files exist
    required_files="
        /usr/share/nginx/html/index.html
        /usr/share/nginx/html/config.js
        /etc/nginx/conf.d/default.conf
    "
    
    for file in $required_files; do
        if [ -f "$file" ]; then
            echo "✅ Found: $file"
        else
            echo "❌ Missing: $file"
            exit 1
        fi
    done
}

# Function to setup logging
setup_logging() {
    echo "📋 Setting up logging..."
    
    # Create log directories if they don't exist
    mkdir -p /var/log/nginx
    
    # Set log level based on environment
    if [ "$VITE_APP_ENV" = "development" ]; then
        echo "🔧 Setting debug log level for development"
        sed -i 's/error_log \/var\/log\/nginx\/error.log warn/error_log \/var\/log\/nginx\/error.log debug/g' /etc/nginx/nginx.conf
    fi
    
    echo "✅ Logging configured"
}

# Function to setup health check
setup_health_check() {
    echo "🏥 Setting up health check..."
    
    # Create health check script
    cat > /usr/local/bin/health-check.sh << 'EOF'
#!/bin/sh
# Health check script

# Check if nginx is running
if ! pgrep nginx > /dev/null; then
    echo "❌ Nginx is not running"
    exit 1
fi

# Check if the application is responding
if ! curl -f http://localhost/health > /dev/null 2>&1; then
    echo "❌ Application health check failed"
    exit 1
fi

echo "✅ Health check passed"
exit 0
EOF

    chmod +x /usr/local/bin/health-check.sh
    echo "✅ Health check configured"
}

# Function to print startup information
print_startup_info() {
    echo ""
    echo "🎉 AdSellers Frontend Started Successfully!"
    echo "📊 Environment: ${VITE_APP_ENV:-production}"
    echo "🔗 API URL: ${VITE_API_URL:-http://localhost:5000}"
    echo "🏷️  App Version: ${VITE_APP_VERSION:-1.0.0}"
    echo "🌐 Server: http://localhost"
    echo ""
}

# Main execution
main() {
    echo "🔄 Initializing AdSellers Frontend..."
    
    # Run setup functions
    inject_runtime_config
    update_nginx_config
    setup_logging
    setup_health_check
    validate_config
    
    # Print startup information
    print_startup_info
    
    # Execute the main command (nginx)
    echo "🚀 Starting nginx..."
    exec "$@"
}

# Handle signals for graceful shutdown
trap 'echo "🛑 Received shutdown signal, stopping nginx..."; nginx -s quit; exit 0' TERM INT

# Run main function with all arguments
main "$@"