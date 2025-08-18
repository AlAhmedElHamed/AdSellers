import React from 'react';
import {
  Box,
  Typography,
} from '@mui/material';
import { VisualSelectionCard } from './VisualSelectionCard';

interface SelectionOption {
  id: string;
  title: string;
  description?: string;
  icon: React.ReactNode;
  disabled?: boolean;
}

interface VisualSelectionGridProps {
  title: string;
  subtitle?: string;
  options: SelectionOption[];
  selectedValues: string[];
  onChange: (selectedValues: string[]) => void;
  multiSelect?: boolean;
  columns?: number;
  cardSize?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'compact';
  maxSelections?: number;
}

export const VisualSelectionGrid: React.FC<VisualSelectionGridProps> = ({
  title,
  subtitle,
  options,
  selectedValues,
  onChange,
  multiSelect = false,
  cardSize = 'medium',
  variant = 'default',
  maxSelections,
}) => {
  const handleCardClick = (optionId: string) => {
    if (multiSelect) {
      const isSelected = selectedValues.includes(optionId);
      let newSelection: string[];
      
      if (isSelected) {
        // Remove from selection
        newSelection = selectedValues.filter(id => id !== optionId);
      } else {
        // Add to selection (check max limit)
        if (maxSelections && selectedValues.length >= maxSelections) {
          return; // Don't add if at max limit
        }
        newSelection = [...selectedValues, optionId];
      }
      
      onChange(newSelection);
    } else {
      // Single select
      onChange([optionId]);
    }
  };

  return (
    <Box sx={{ width: '100%', px: 0 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 4, px: 2 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: '#1F2937',
            mb: 1,
            fontSize: { xs: '1.25rem', md: '1.5rem' },
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body1"
            sx={{
              color: '#6B7280',
              maxWidth: 600,
              mx: 'auto',
              lineHeight: 1.6,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>

      {/* Selection Grid */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 3,
          justifyContent: 'center',
          width: '100%',
          px: 2,
        }}
      >
        {options.map((option) => (
          <VisualSelectionCard
            key={option.id}
            title={option.title}
            description={option.description}
            icon={option.icon}
            selected={selectedValues.includes(option.id)}
            onClick={() => handleCardClick(option.id)}
            disabled={option.disabled}
            size={cardSize}
            variant={variant}
          />
        ))}
      </Box>

      {/* Selection Info */}
      {multiSelect && (
        <Box sx={{ mt: 3, textAlign: 'center', px: 2 }}>
          <Typography variant="body2" sx={{ color: '#6B7280' }}>
            {maxSelections 
              ? `Select up to ${maxSelections} option${maxSelections > 1 ? 's' : ''} (${selectedValues.length}/${maxSelections} selected)`
              : `${selectedValues.length} option${selectedValues.length !== 1 ? 's' : ''} selected`
            }
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default VisualSelectionGrid;
