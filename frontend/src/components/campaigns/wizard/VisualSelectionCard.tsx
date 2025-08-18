import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Checkbox,
} from '@mui/material';
import { CheckCircle } from '@mui/icons-material';

interface VisualSelectionCardProps {
  title: string;
  description?: string;
  icon: React.ReactNode;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'compact';
}

export const VisualSelectionCard: React.FC<VisualSelectionCardProps> = ({
  title,
  description,
  icon,
  selected,
  onClick,
  disabled = false,
  size = 'medium',
  variant = 'default',
}) => {
  const getCardSize = () => {
    switch (size) {
      case 'small':
        return { width: 140, height: 120 };
      case 'large':
        return { width: 200, height: 160 };
      default:
        return { width: 170, height: 140 };
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small':
        return '32px';
      case 'large':
        return '48px';
      default:
        return '40px';
    }
  };

  const cardSize = getCardSize();
  const iconSize = getIconSize();

  return (
    <Card
      onClick={disabled ? undefined : onClick}
      sx={{
        ...cardSize,
        cursor: disabled ? 'not-allowed' : 'pointer',
        border: selected ? '2px solid #6366F1' : '2px solid #E5E7EB',
        backgroundColor: selected ? '#F8FAFF' : 'white',
        transition: 'all 0.2s ease-in-out',
        position: 'relative',
        opacity: disabled ? 0.5 : 1,
        '&:hover': disabled ? {} : {
          borderColor: selected ? '#6366F1' : '#9CA3AF',
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      {/* Selection Indicator */}
      {selected && (
        <Box
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            color: '#6366F1',
            backgroundColor: 'white',
            borderRadius: '50%',
            width: 24,
            height: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          }}
        >
          <CheckCircle sx={{ fontSize: 20 }} />
        </Box>
      )}

      <CardContent
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          height: '100%',
          p: variant === 'compact' ? 2 : 3,
          '&:last-child': {
            pb: variant === 'compact' ? 2 : 3,
          },
        }}
      >
        {/* Icon */}
        <Box
          sx={{
            fontSize: iconSize,
            mb: variant === 'compact' ? 1 : 2,
            color: selected ? '#6366F1' : '#6B7280',
            transition: 'color 0.2s ease-in-out',
          }}
        >
          {icon}
        </Box>

        {/* Title */}
        <Typography
          variant={size === 'small' ? 'body2' : 'subtitle2'}
          sx={{
            fontWeight: 600,
            color: selected ? '#1F2937' : '#374151',
            mb: description && variant !== 'compact' ? 0.5 : 0,
            lineHeight: 1.2,
          }}
        >
          {title}
        </Typography>

        {/* Description */}
        {description && variant !== 'compact' && (
          <Typography
            variant="caption"
            sx={{
              color: '#6B7280',
              lineHeight: 1.3,
              fontSize: '0.75rem',
            }}
          >
            {description}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default VisualSelectionCard;
