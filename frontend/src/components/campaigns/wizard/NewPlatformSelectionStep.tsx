import React from 'react';
import {
  Box,
  Typography,
  Button,
} from '@mui/material';
import { useFormContext } from 'react-hook-form';

const platforms = [
  { id: 'meta', name: 'Meta (Facebook & Instagram)', color: '#1877F2' },
  { id: 'google', name: 'Google Ads', color: '#4285F4' },
  { id: 'tiktok', name: 'TikTok Ads', color: '#000000' },
  { id: 'linkedin', name: 'LinkedIn Ads', color: '#0A66C2' },
  { id: 'snapchat', name: 'Snapchat Ads', color: '#FFFC00' },
];

const NewPlatformSelectionStep: React.FC = () => {
  const { setValue, watch } = useFormContext();
  const selectedPlatform = watch('platform');

  const handlePlatformSelect = (platformId: string) => {
    setValue('platform', platformId);
  };

  return (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="h4" fontWeight="bold" sx={{ mb: 2 }}>
        Select your advertising platform
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 6 }}>
        Choose the platform where you want to run your campaign
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 400, mx: 'auto' }}>
        {platforms.map((platform) => (
          <Button
            key={platform.id}
            variant={selectedPlatform === platform.id ? 'contained' : 'outlined'}
            onClick={() => handlePlatformSelect(platform.id)}
            sx={{
              py: 2.5,
              px: 4,
              borderRadius: 2,
              textTransform: 'none',
              fontSize: '1rem',
              fontWeight: 500,
              bgcolor: selectedPlatform === platform.id ? '#ff9500' : 'transparent',
              borderColor: selectedPlatform === platform.id ? '#ff9500' : '#e0e0e0',
              color: selectedPlatform === platform.id ? 'white' : '#333',
              '&:hover': {
                bgcolor: selectedPlatform === platform.id ? '#e6850e' : 'rgba(255, 149, 0, 0.1)',
                borderColor: '#ff9500',
              },
            }}
          >
            {platform.name}
          </Button>
        ))}
      </Box>
    </Box>
  );
};

export { NewPlatformSelectionStep };
