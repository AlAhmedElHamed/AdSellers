import React from 'react';
import {
  Box,
  Alert,
} from '@mui/material';
import { Controller, useFormContext } from 'react-hook-form';
import {
  Facebook,
} from '@mui/icons-material';
import { FaTiktok, FaSnapchatGhost, FaGoogle, FaLinkedin } from 'react-icons/fa';
import { CampaignPlatform } from '../../../types/campaign';
import { VisualSelectionGrid } from './VisualSelectionGrid';

const platforms = [
  {
    id: 'meta' as CampaignPlatform,
    title: 'Meta',
    description: 'Facebook & Instagram',
    icon: <Facebook />,
  },
  {
    id: 'tiktok' as CampaignPlatform,
    title: 'TikTok',
    description: 'Short-form video content',
    icon: <FaTiktok />,
  },
  {
    id: 'snapchat' as CampaignPlatform,
    title: 'Snapchat',
    description: 'AR & visual storytelling',
    icon: <FaSnapchatGhost />,
  },
  {
    id: 'google' as CampaignPlatform,
    title: 'Google Ads',
    description: 'Search & display advertising',
    icon: <FaGoogle />,
  },
  {
    id: 'linkedin' as CampaignPlatform,
    title: 'LinkedIn',
    description: 'Professional networking',
    icon: <FaLinkedin />,
  },
];

const PlatformSelectionStep: React.FC = () => {
  const { control, formState: { errors }, watch, setValue } = useFormContext();
  const selectedPlatform = watch('platform');

  const handlePlatformChange = (selectedValues: string[]) => {
    setValue('platform', selectedValues[0] as CampaignPlatform);
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      <Controller
        name="platform"
        control={control}
        render={() => (
          <VisualSelectionGrid
            title="Choose your advertising platform"
            subtitle="Select the platform where you want to run your campaign. Each platform has unique strengths and audience characteristics."
            options={platforms}
            selectedValues={selectedPlatform ? [selectedPlatform] : []}
            onChange={handlePlatformChange}
            multiSelect={false}
            cardSize="medium"
          />
        )}
      />

      {errors.platform && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {errors.platform.message as string}
        </Alert>
      )}
    </Box>
  );
};

export { PlatformSelectionStep };