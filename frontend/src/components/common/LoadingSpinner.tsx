import React from 'react';
import {
  Box,
  CircularProgress,
  LinearProgress,
  Typography,
  Skeleton,
  useTheme,
} from '@mui/material';

export interface LoadingSpinnerProps {
  variant?: 'circular' | 'linear' | 'skeleton' | 'dots';
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'inherit';
  message?: string;
  fullScreen?: boolean;
  overlay?: boolean;
  progress?: number; // 0-100 for determinate progress
  skeletonLines?: number;
  skeletonHeight?: number;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  variant = 'circular',
  size = 'medium',
  color = 'primary',
  message,
  fullScreen = false,
  overlay = false,
  progress,
  skeletonLines = 3,
  skeletonHeight = 20,
}) => {
  const theme = useTheme();

  const getCircularSize = () => {
    switch (size) {
      case 'small':
        return 24;
      case 'large':
        return 60;
      default:
        return 40;
    }
  };

  const getMessageVariant = () => {
    switch (size) {
      case 'small':
        return 'caption';
      case 'large':
        return 'h6';
      default:
        return 'body2';
    }
  };

  const renderSpinner = () => {
    switch (variant) {
      case 'linear':
        return (
          <Box sx={{ width: '100%', mb: message ? 2 : 0 }}>
            <LinearProgress
              color={color}
              variant={progress !== undefined ? 'determinate' : 'indeterminate'}
              value={progress}
              sx={{
                height: size === 'small' ? 4 : size === 'large' ? 8 : 6,
                borderRadius: 1,
              }}
            />
            {progress !== undefined && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 1, display: 'block', textAlign: 'center' }}
              >
                {Math.round(progress)}%
              </Typography>
            )}
          </Box>
        );

      case 'skeleton':
        return (
          <Box sx={{ width: '100%' }}>
            {Array.from({ length: skeletonLines }).map((_, index) => (
              <Skeleton
                key={index}
                variant="text"
                height={skeletonHeight}
                sx={{
                  mb: index < skeletonLines - 1 ? 1 : 0,
                  width: index === skeletonLines - 1 ? '60%' : '100%',
                }}
              />
            ))}
          </Box>
        );

      case 'dots':
        return (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              mb: message ? 2 : 0,
            }}
          >
            {[0, 1, 2].map((index) => (
              <Box
                key={index}
                sx={{
                  width: size === 'small' ? 6 : size === 'large' ? 12 : 8,
                  height: size === 'small' ? 6 : size === 'large' ? 12 : 8,
                  borderRadius: '50%',
                  backgroundColor: `${color}.main`,
                  animation: 'loadingDots 1.4s ease-in-out infinite both',
                  animationDelay: `${index * 0.16}s`,
                  '@keyframes loadingDots': {
                    '0%, 80%, 100%': {
                      transform: 'scale(0)',
                      opacity: 0.5,
                    },
                    '40%': {
                      transform: 'scale(1)',
                      opacity: 1,
                    },
                  },
                }}
              />
            ))}
          </Box>
        );

      default: // circular
        return (
          <CircularProgress
            color={color}
            size={getCircularSize()}
            variant={progress !== undefined ? 'determinate' : 'indeterminate'}
            value={progress}
            sx={{ mb: message ? 2 : 0 }}
          />
        );
    }
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        p: size === 'small' ? 1 : size === 'large' ? 4 : 2,
      }}
    >
      {renderSpinner()}
      {message && (
        <Typography
          variant={getMessageVariant()}
          color="text.secondary"
          sx={{ mt: variant === 'skeleton' ? 2 : 0 }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );

  if (fullScreen) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: overlay
            ? 'rgba(255, 255, 255, 0.8)'
            : theme.palette.mode === 'dark'
            ? 'background.default'
            : 'background.paper',
          backdropFilter: overlay ? 'blur(4px)' : 'none',
          zIndex: theme.zIndex.modal,
        }}
      >
        {content}
      </Box>
    );
  }

  if (overlay) {
    return (
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(4px)',
          zIndex: 1,
        }}
      >
        {content}
      </Box>
    );
  }

  return content;
};

// Preset loading components for common use cases
export const PageLoader: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <LoadingSpinner
    variant="circular"
    size="large"
    message={message}
    fullScreen
  />
);

export const ComponentLoader: React.FC<{ message?: string }> = ({ message }) => (
  <LoadingSpinner
    variant="circular"
    size="medium"
    message={message}
  />
);

export const InlineLoader: React.FC = () => (
  <LoadingSpinner
    variant="circular"
    size="small"
  />
);

export const ProgressLoader: React.FC<{ progress: number; message?: string }> = ({
  progress,
  message,
}) => (
  <LoadingSpinner
    variant="linear"
    progress={progress}
    message={message}
  />
);

export const SkeletonLoader: React.FC<{
  lines?: number;
  height?: number;
}> = ({ lines = 3, height = 20 }) => (
  <LoadingSpinner
    variant="skeleton"
    skeletonLines={lines}
    skeletonHeight={height}
  />
);

export default LoadingSpinner;