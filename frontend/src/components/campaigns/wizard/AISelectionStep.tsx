import React from 'react';
import {
  Box,
  Alert,
} from '@mui/material';
import {
  AutoAwesome,
  Psychology,
} from '@mui/icons-material';
import { useFormContext, Controller } from 'react-hook-form';
import { VisualSelectionGrid } from './VisualSelectionGrid';

const aiModeOptions = [
  {
    id: 'ai-generate',
    title: 'AI Generate',
    description: 'Let AI create your entire campaign automatically with smart suggestions',
    icon: <AutoAwesome />,
  },
  {
    id: 'manual-ai-suggest',
    title: 'Manual with AI Suggest',
    description: 'Build your campaign step-by-step with AI guidance and recommendations',
    icon: <Psychology />,
  },
];

const AISelectionStep: React.FC = () => {
  const { control, formState: { errors }, watch, setValue } = useFormContext();
  const selectedMode = watch('aiMode');

  const handleModeChange = (selectedValues: string[]) => {
    const mode = selectedValues[0];
    setValue('aiMode', mode);
    
    // Set default values based on mode
    if (mode === 'ai-generate') {
      setValue('useAIGeneration', true);
      setValue('useAISuggestions', true);
    } else if (mode === 'manual-ai-suggest') {
      setValue('useAIGeneration', false);
      setValue('useAISuggestions', true);
    }
  };

  return (
    <Box sx={{ width: '100%', px: 0 }}>
      <Controller
        name="aiMode"
        control={control}
        render={() => (
          <VisualSelectionGrid
            title="How would you like to create your campaign?"
            subtitle="Choose your preferred approach. AI can help you create campaigns faster or guide you through each step."
            options={aiModeOptions}
            selectedValues={selectedMode ? [selectedMode] : []}
            onChange={handleModeChange}
            multiSelect={false}
            cardSize="large"
          />
        )}
      />

      {errors.aiMode && (
        <Alert severity="error" sx={{ mt: 3, mx: 'auto', maxWidth: 600 }}>
          {errors.aiMode.message as string}
        </Alert>
      )}
    </Box>
  );
};

export { AISelectionStep };
