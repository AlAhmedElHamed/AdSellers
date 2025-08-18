import React from 'react';
import {
  Box,
  Typography,
  Button,
} from '@mui/material';
import { useFormContext } from 'react-hook-form';

const NewAISelectionStep: React.FC = () => {
  const { setValue, watch } = useFormContext();
  const selectedMode = watch('aiMode');

  const handleModeSelect = (mode: string) => {
    setValue('aiMode', mode);
    
    if (mode === 'ai-generate') {
      setValue('useAIGeneration', true);
      setValue('useAISuggestions', true);
    } else if (mode === 'manual-ai-suggest') {
      setValue('useAIGeneration', false);
      setValue('useAISuggestions', true);
    }
  };

  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 2 }}>
        How would you like to create your campaign?
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 6 }}>
        Choose your preferred approach. AI can help you create campaigns faster or guide you through each step.
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 400, mx: 'auto' }}>
        <Button
          variant={selectedMode === 'ai-generate' ? 'contained' : 'outlined'}
          onClick={() => handleModeSelect('ai-generate')}
          sx={{
            py: 3,
            px: 4,
            borderRadius: 2,
            textTransform: 'none',
            fontSize: '1.1rem',
            fontWeight: 500,
            bgcolor: selectedMode === 'ai-generate' ? '#ff9500' : 'transparent',
            borderColor: selectedMode === 'ai-generate' ? '#ff9500' : '#e0e0e0',
            color: selectedMode === 'ai-generate' ? 'white' : '#333',
            '&:hover': {
              bgcolor: selectedMode === 'ai-generate' ? '#e6850e' : 'rgba(255, 149, 0, 0.1)',
              borderColor: '#ff9500',
            },
          }}
        >
          AI Generate
        </Button>

        <Button
          variant={selectedMode === 'manual-ai-suggest' ? 'contained' : 'outlined'}
          onClick={() => handleModeSelect('manual-ai-suggest')}
          sx={{
            py: 3,
            px: 4,
            borderRadius: 2,
            textTransform: 'none',
            fontSize: '1.1rem',
            fontWeight: 500,
            bgcolor: selectedMode === 'manual-ai-suggest' ? '#ff9500' : 'transparent',
            borderColor: selectedMode === 'manual-ai-suggest' ? '#ff9500' : '#e0e0e0',
            color: selectedMode === 'manual-ai-suggest' ? 'white' : '#333',
            '&:hover': {
              bgcolor: selectedMode === 'manual-ai-suggest' ? '#e6850e' : 'rgba(255, 149, 0, 0.1)',
              borderColor: '#ff9500',
            },
          }}
        >
          Manual with AI Suggest
        </Button>
      </Box>
    </Box>
  );
};

export { NewAISelectionStep };
