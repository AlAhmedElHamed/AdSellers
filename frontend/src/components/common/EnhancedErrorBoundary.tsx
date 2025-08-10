import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Box, Button, Typography, Alert, Collapse, IconButton } from '@mui/material';
import { RefreshCw, ChevronDown, ChevronUp, Bug, AlertTriangle } from 'lucide-react';
import { ErrorHandler, ErrorFactory, ErrorType, ErrorSeverity } from '../../services/errorHandling';
import { toast } from 'sonner';

interface Props {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, errorInfo: ErrorInfo) => ReactNode);
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  level?: 'page' | 'section' | 'component';
  showDetails?: boolean;
  allowRetry?: boolean;
  resetOnPropsChange?: boolean;
  resetKeys?: Array<string | number>;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string | null;
  showDetails: boolean;
  retryCount: number;
}

export class EnhancedErrorBoundary extends Component<Props, State> {
  private resetTimeoutId: number | null = null;
  private previousResetKeys: Array<string | number> = [];

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
      showDetails: false,
      retryCount: 0,
    };
    this.previousResetKeys = props.resetKeys || [];
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
      errorId: crypto.randomUUID(),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Create enhanced error with context
    const enhancedError = ErrorFactory.createError(
      error.message,
      ErrorType.CLIENT,
      this.getErrorSeverity(),
      {
        context: {
          componentStack: errorInfo.componentStack,
          errorBoundaryLevel: this.props.level || 'component',
          retryCount: this.state.retryCount,
          props: this.sanitizeProps(this.props),
        },
        cause: error,
      }
    );

    // Handle the error
    ErrorHandler.handle(enhancedError);

    // Update state with error info
    this.setState({
      errorInfo,
    });

    // Call custom error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Auto-retry for transient errors
    if (this.shouldAutoRetry(error)) {
      this.scheduleAutoRetry();
    }
  }

  componentDidUpdate(prevProps: Props) {
    const { resetKeys, resetOnPropsChange } = this.props;
    const { hasError } = this.state;

    // Reset on props change if enabled
    if (hasError && resetOnPropsChange && prevProps.children !== this.props.children) {
      this.resetErrorBoundary();
    }

    // Reset on resetKeys change
    if (hasError && resetKeys) {
      const hasResetKeyChanged = resetKeys.some(
        (key, index) => this.previousResetKeys[index] !== key
      );
      if (hasResetKeyChanged) {
        this.resetErrorBoundary();
      }
    }

    this.previousResetKeys = resetKeys || [];
  }

  componentWillUnmount() {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
  }

  private getErrorSeverity(): ErrorSeverity {
    const { level } = this.props;
    switch (level) {
      case 'page':
        return ErrorSeverity.HIGH;
      case 'section':
        return ErrorSeverity.MEDIUM;
      case 'component':
      default:
        return ErrorSeverity.LOW;
    }
  }

  private sanitizeProps(props: Props): Record<string, any> {
    // Remove sensitive data and functions from props for logging
    const sanitized: Record<string, any> = {};
    Object.entries(props).forEach(([key, value]) => {
      if (typeof value === 'function') {
        sanitized[key] = '[Function]';
      } else if (key.toLowerCase().includes('password') || key.toLowerCase().includes('token')) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = '[Object]';
      } else {
        sanitized[key] = value;
      }
    });
    return sanitized;
  }

  private shouldAutoRetry(error: Error): boolean {
    const { retryCount } = this.state;
    const maxRetries = 2;
    
    // Don't auto-retry if we've already tried too many times
    if (retryCount >= maxRetries) return false;
    
    // Auto-retry for certain types of errors
    const retryableErrors = [
      'ChunkLoadError',
      'Loading chunk',
      'Network Error',
      'Failed to fetch',
    ];
    
    return retryableErrors.some(pattern => 
      error.message.includes(pattern) || error.name.includes(pattern)
    );
  }

  private scheduleAutoRetry(): void {
    const retryDelay = Math.min(1000 * Math.pow(2, this.state.retryCount), 10000); // Exponential backoff
    
    this.resetTimeoutId = window.setTimeout(() => {
      this.setState(prevState => ({
        retryCount: prevState.retryCount + 1,
      }));
      this.resetErrorBoundary();
      toast.info('Retrying automatically...');
    }, retryDelay);
  }

  private resetErrorBoundary = (): void => {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
      this.resetTimeoutId = null;
    }

    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: null,
      showDetails: false,
    });
  };

  private handleRetry = (): void => {
    this.setState(prevState => ({
      retryCount: prevState.retryCount + 1,
    }));
    this.resetErrorBoundary();
    toast.success('Retrying...');
  };

  private handleReportError = (): void => {
    const { error, errorInfo, errorId } = this.state;
    if (!error || !errorInfo) return;

    // Create error report
    const report = {
      errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      level: this.props.level,
    };

    // Send to error reporting service
    fetch('/api/errors/report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify(report),
    }).then(() => {
      toast.success('Error report sent successfully');
    }).catch(() => {
      toast.error('Failed to send error report');
    });
  };

  private toggleDetails = (): void => {
    this.setState(prevState => ({
      showDetails: !prevState.showDetails,
    }));
  };

  private renderErrorDetails(): ReactNode {
    const { error, errorInfo, showDetails } = this.state;
    if (!error || !errorInfo) return null;

    return (
      <Collapse in={showDetails}>
        <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Error Details:
          </Typography>
          <Typography variant="body2" component="pre" sx={{ 
            fontSize: '0.75rem',
            overflow: 'auto',
            maxHeight: 200,
            bgcolor: 'grey.100',
            p: 1,
            borderRadius: 0.5,
          }}>
            {error.stack}
          </Typography>
          
          {import.meta.env.MODE === 'development' && (
            <>
              <Typography variant="subtitle2" sx={{ mt: 2 }} gutterBottom>
                Component Stack:
              </Typography>
              <Typography variant="body2" component="pre" sx={{ 
                fontSize: '0.75rem',
                overflow: 'auto',
                maxHeight: 200,
                bgcolor: 'grey.100',
                p: 1,
                borderRadius: 0.5,
              }}>
                {errorInfo.componentStack}
              </Typography>
            </>
          )}
        </Box>
      </Collapse>
    );
  }

  private renderDefaultFallback(): ReactNode {
    const { error, retryCount } = this.state;
    const { level, allowRetry = true, showDetails = import.meta.env.MODE === 'development' } = this.props;
    
    const isPageLevel = level === 'page';
    const severity = isPageLevel ? 'error' : 'warning';
    const icon = isPageLevel ? <AlertTriangle size={24} /> : <Bug size={20} />;
    
    return (
      <Alert 
        severity={severity}
        icon={icon}
        sx={{ 
          m: isPageLevel ? 2 : 1,
          minHeight: isPageLevel ? 200 : 'auto',
        }}
      >
        <Box>
          <Typography variant={isPageLevel ? 'h6' : 'subtitle1'} gutterBottom>
            {isPageLevel ? 'Page Error' : 'Component Error'}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {isPageLevel 
              ? 'An unexpected error occurred while loading this page.'
              : 'This component encountered an error and cannot be displayed.'
            }
          </Typography>

          {error && (
            <Typography variant="body2" sx={{ mt: 1, fontFamily: 'monospace' }}>
              {error.message}
            </Typography>
          )}

          {retryCount > 0 && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Retry attempt: {retryCount}
            </Typography>
          )}

          <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {allowRetry && (
              <Button
                variant="contained"
                size="small"
                startIcon={<RefreshCw size={16} />}
                onClick={this.handleRetry}
              >
                Try Again
              </Button>
            )}
            
            <Button
              variant="outlined"
              size="small"
              onClick={this.handleReportError}
            >
              Report Issue
            </Button>

            {showDetails && (
              <IconButton
                size="small"
                onClick={this.toggleDetails}
                aria-label="Toggle error details"
              >
                {this.state.showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </IconButton>
            )}
          </Box>

          {showDetails && this.renderErrorDetails()}
        </Box>
      </Alert>
    );
  }

  render(): ReactNode {
    const { hasError, error, errorInfo } = this.state;
    const { children, fallback } = this.props;

    if (hasError) {
      // Use custom fallback if provided
      if (fallback) {
        if (typeof fallback === 'function') {
          return fallback(error!, errorInfo!);
        }
        return fallback;
      }

      // Use default fallback
      return this.renderDefaultFallback();
    }

    return children;
  }
}

// HOC for easier usage
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <EnhancedErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </EnhancedErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  return WrappedComponent;
}

export default EnhancedErrorBoundary;