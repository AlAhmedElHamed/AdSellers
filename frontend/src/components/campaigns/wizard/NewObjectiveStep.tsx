import React from 'react';
import {
  Box,
  Typography,
  Button,
} from '@mui/material';
import { useFormContext } from 'react-hook-form';

const objectives = [
  { id: 'brand-awareness', name: 'Brand Awareness', description: 'Increase visibility and recognition' },
  { id: 'website-traffic', name: 'Website Traffic', description: 'Drive more visitors to your site' },
  { id: 'engagement', name: 'Engagement', description: 'Boost likes, comments, and shares' },
  { id: 'lead-generation', name: 'Lead Generation', description: 'Collect potential customer information' },
  { id: 'sales-conversions', name: 'Sales Conversions', description: 'Drive purchases and revenue' },
  { id: 'app-installs', name: 'App Installs', description: 'Increase mobile app downloads' },
];

const NewObjectiveStep: React.FC = () => {
  const { setValue, watch } = useFormContext();
  const selectedObjective = watch('objective');

  const handleObjectiveSelect = (objectiveId: string) => {
    setValue('objective', objectiveId);
  };

  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 2 }}>
        What's your campaign objective?
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 6 }}>
        Choose the main goal you want to achieve with this campaign
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 450, mx: 'auto' }}>
        {objectives.map((objective) => (
          <Button
            key={objective.id}
            variant={selectedObjective === objective.id ? 'contained' : 'outlined'}
            onClick={() => handleObjectiveSelect(objective.id)}
            sx={{
              py: 2.5,
              px: 4,
              borderRadius: 2,
              textTransform: 'none',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              bgcolor: selectedObjective === objective.id ? '#ff9500' : 'transparent',
              borderColor: selectedObjective === objective.id ? '#ff9500' : '#e0e0e0',
              color: selectedObjective === objective.id ? 'white' : '#333',
              '&:hover': {
                bgcolor: selectedObjective === objective.id ? '#e6850e' : 'rgba(255, 149, 0, 0.1)',
                borderColor: '#ff9500',
              },
            }}
          >
            <Typography variant="subtitle1" fontWeight="600" sx={{ mb: 0.5 }}>
              {objective.name}
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                opacity: selectedObjective === objective.id ? 0.9 : 0.7,
                fontSize: '0.875rem'
              }}
            >
              {objective.description}
            </Typography>
          </Button>
        ))}
      </Box>
    </Box>
  );
};

export { NewObjectiveStep };
