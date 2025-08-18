import React from 'react';
import {
  Box,
  Alert,
} from '@mui/material';
import { useFormContext, Controller } from 'react-hook-form';
import { CampaignObjective } from '../../../types/campaign';
import { VisualSelectionGrid } from './VisualSelectionGrid';
import {
  Visibility,
  Language,
  ThumbUp,
  Email,
  ShoppingCart,
  GetApp,
} from '@mui/icons-material';

const objectives = [
  {
    id: 'awareness' as CampaignObjective,
    title: 'Brand Awareness',
    description: 'Increase visibility and recognition',
    icon: <Visibility />,
  },
  {
    id: 'traffic' as CampaignObjective,
    title: 'Website Traffic',
    description: 'Drive more visitors to your site',
    icon: <Language />,
  },
  {
    id: 'engagement' as CampaignObjective,
    title: 'Engagement',
    description: 'Increase likes, comments, shares',
    icon: <ThumbUp />,
  },
  {
    id: 'leads' as CampaignObjective,
    title: 'Lead Generation',
    description: 'Collect potential customer info',
    icon: <Email />,
  },
  {
    id: 'conversions' as CampaignObjective,
    title: 'Conversions',
    description: 'Drive sales and valuable actions',
    icon: <ShoppingCart />,
  },
  {
    id: 'app_installs' as CampaignObjective,
    title: 'App Installs',
    description: 'Promote mobile app downloads',
    icon: <GetApp />,
  },
];

const CampaignObjectiveStep: React.FC = () => {
  const { control, formState: { errors }, watch, setValue } = useFormContext();
  const selectedObjective = watch('objective');

  const handleObjectiveChange = (selectedValues: string[]) => {
    setValue('objective', selectedValues[0] as CampaignObjective);
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      <Controller
        name="objective"
        control={control}
        render={() => (
          <VisualSelectionGrid
            title="What's your campaign goal?"
            subtitle="Choose the primary objective that aligns with your business goals. This will help us optimize your campaign for the best results."
            options={objectives}
            selectedValues={selectedObjective ? [selectedObjective] : []}
            onChange={handleObjectiveChange}
            multiSelect={false}
            cardSize="medium"
          />
        )}
      />

      {errors.objective && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {errors.objective.message as string}
        </Alert>
      )}
    </Box>
  );
};

export default CampaignObjectiveStep;