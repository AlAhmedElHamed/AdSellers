import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Close,
  Warning,
  Error,
  Info,
  CheckCircle,
  Help,
} from '@mui/icons-material';
import LoadingSpinner from './LoadingSpinner';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  message?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'warning' | 'error' | 'info' | 'success' | 'question';
  severity?: 'low' | 'medium' | 'high';
  loading?: boolean;
  disabled?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showCloseButton?: boolean;
  destructive?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'question',
  severity = 'medium',
  loading = false,
  disabled = false,
  maxWidth = 'sm',
  showCloseButton = true,
  destructive = false,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const getVariantConfig = () => {
    switch (variant) {
      case 'warning':
        return {
          icon: <Warning />,
          color: theme.palette.warning.main,
          backgroundColor: theme.palette.warning.light,
        };
      case 'error':
        return {
          icon: <Error />,
          color: theme.palette.error.main,
          backgroundColor: theme.palette.error.light,
        };
      case 'info':
        return {
          icon: <Info />,
          color: theme.palette.info.main,
          backgroundColor: theme.palette.info.light,
        };
      case 'success':
        return {
          icon: <CheckCircle />,
          color: theme.palette.success.main,
          backgroundColor: theme.palette.success.light,
        };
      default: // question
        return {
          icon: <Help />,
          color: theme.palette.primary.main,
          backgroundColor: theme.palette.primary.light,
        };
    }
  };

  const getConfirmButtonProps = () => {
    if (destructive || variant === 'error') {
      return {
        color: 'error' as const,
        variant: 'contained' as const,
      };
    }
    
    if (variant === 'warning') {
      return {
        color: 'warning' as const,
        variant: 'contained' as const,
      };
    }

    return {
      color: 'primary' as const,
      variant: 'contained' as const,
    };
  };

  const getSeverityStyles = () => {
    switch (severity) {
      case 'high':
        return {
          border: `2px solid ${theme.palette.error.main}`,
        };
      case 'medium':
        return {
          border: `1px solid ${theme.palette.warning.main}`,
        };
      default: // low
        return {};
    }
  };

  const handleConfirm = async () => {
    try {
      await onConfirm();
    } catch (error) {
      console.error('Confirm action failed:', error);
    }
  };

  const variantConfig = getVariantConfig();
  const confirmButtonProps = getConfirmButtonProps();
  const severityStyles = getSeverityStyles();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth
      fullScreen={isMobile && severity === 'high'}
      PaperProps={{
        sx: {
          ...severityStyles,
          borderRadius: isMobile ? 0 : 2,
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          pb: 1,
          pr: showCloseButton ? 6 : 3,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: variantConfig.backgroundColor,
            color: variantConfig.color,
          }}
        >
          {variantConfig.icon}
        </Box>
        <Typography variant="h6" component="div" sx={{ flex: 1 }}>
          {title || `${variant.charAt(0).toUpperCase() + variant.slice(1)} Required`}
        </Typography>
        {showCloseButton && (
          <IconButton
            onClick={onClose}
            disabled={loading}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
            }}
          >
            <Close />
          </IconButton>
        )}
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ pb: 2 }}>
        {loading ? (
          <Box sx={{ py: 4 }}>
            <LoadingSpinner
              variant="circular"
              size="medium"
              message="Processing..."
            />
          </Box>
        ) : (
          <Box>
            {message && (
              <Typography variant="body1" gutterBottom>
                {message}
              </Typography>
            )}
            {description && (
              <Typography variant="body2" color="text.secondary">
                {description}
              </Typography>
            )}
            
            {/* Severity indicators */}
            {severity === 'high' && (
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  backgroundColor: theme.palette.error.light,
                  borderRadius: 1,
                  border: `1px solid ${theme.palette.error.main}`,
                }}
              >
                <Typography
                  variant="body2"
                  color="error.dark"
                  fontWeight="medium"
                >
                  ⚠️ This action cannot be undone
                </Typography>
              </Box>
            )}
            
            {destructive && (
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  backgroundColor: theme.palette.warning.light,
                  borderRadius: 1,
                  border: `1px solid ${theme.palette.warning.main}`,
                }}
              >
                <Typography
                  variant="body2"
                  color="warning.dark"
                  fontWeight="medium"
                >
                  🗑️ This will permanently delete the selected items
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>

      {/* Actions */}
      <DialogActions
        sx={{
          px: 3,
          pb: 3,
          gap: 1,
          flexDirection: isMobile ? 'column-reverse' : 'row',
        }}
      >
        <Button
          onClick={onClose}
          disabled={loading}
          variant="outlined"
          fullWidth={isMobile}
          size={isMobile ? 'large' : 'medium'}
        >
          {cancelText}
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={disabled || loading}
          {...confirmButtonProps}
          fullWidth={isMobile}
          size={isMobile ? 'large' : 'medium'}
          startIcon={loading ? <LoadingSpinner variant="circular" size="small" /> : undefined}
        >
          {loading ? 'Processing...' : confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Preset confirmation dialogs for common use cases
export const DeleteConfirmDialog: React.FC<
  Omit<ConfirmDialogProps, 'variant' | 'destructive' | 'severity'> & {
    itemName?: string;
    itemCount?: number;
  }
> = ({ itemName = 'item', itemCount = 1, title, message, ...props }) => (
  <ConfirmDialog
    {...props}
    variant="error"
    destructive
    severity="high"
    title={title || `Delete ${itemCount > 1 ? `${itemCount} items` : itemName}`}
    message={
      message ||
      `Are you sure you want to delete ${itemCount > 1 ? `these ${itemCount} items` : `this ${itemName}`}?`
    }
    confirmText="Delete"
  />
);

export const SaveConfirmDialog: React.FC<
  Omit<ConfirmDialogProps, 'variant'>
> = ({ title, message, ...props }) => (
  <ConfirmDialog
    {...props}
    variant="question"
    title={title || 'Save Changes'}
    message={message || 'Do you want to save your changes?'}
    confirmText="Save"
  />
);

export const DiscardConfirmDialog: React.FC<
  Omit<ConfirmDialogProps, 'variant' | 'severity'>
> = ({ title, message, ...props }) => (
  <ConfirmDialog
    {...props}
    variant="warning"
    severity="medium"
    title={title || 'Discard Changes'}
    message={message || 'You have unsaved changes. Are you sure you want to discard them?'}
    confirmText="Discard"
  />
);

export default ConfirmDialog;