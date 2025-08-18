import React from 'react';
import {
  Box,
  Alert,
} from '@mui/material';
import {
  Person as PersonIcon,
  LocationOn as LocationIcon,
  Interests as InterestsIcon,
  TrendingUp as TrendingIcon,
  Groups as GroupsIcon,
  Business as BusinessIcon,
} from '@mui/icons-material';
import { useFormContext, Controller } from 'react-hook-form';
import { VisualSelectionGrid } from './VisualSelectionGrid';

const audienceOptions = [
  {
    id: 'demographics',
    title: 'Demographics',
    description: 'Age, gender, location targeting',
    icon: <PersonIcon />,
  },
  {
    id: 'interests',
    title: 'Interests',
    description: 'Hobbies, lifestyle, preferences',
    icon: <InterestsIcon />,
  },
  {
    id: 'behaviors',
    title: 'Behaviors',
    description: 'Purchase history, online activity',
    icon: <TrendingIcon />,
  },
  {
    id: 'lookalike',
    title: 'Lookalike',
    description: 'Similar to existing customers',
    icon: <GroupsIcon />,
  },
  {
    id: 'custom',
    title: 'Custom Audience',
    description: 'Upload your own audience data',
    icon: <BusinessIcon />,
  },
  {
    id: 'geographic',
    title: 'Geographic',
    description: 'Location-based targeting',
    icon: <LocationIcon />,
  },
];

const TargetingStep: React.FC = () => {
  const { control, formState: { errors }, watch, setValue } = useFormContext();
  const selectedTargeting = watch('audienceTargeting') || [];

  const handleTargetingChange = (selectedValues: string[]) => {
    setValue('audienceTargeting', selectedValues);
    
    // Set default targeting parameters based on selections
    const targetingData: any = {};
    
    selectedValues.forEach(type => {
      switch (type) {
        case 'demographics':
          targetingData.demographics = {
            ageRange: [25, 54],
            gender: 'all',
            locations: ['US']
          };
          break;
        case 'interests':
          targetingData.interests = ['technology', 'business', 'marketing'];
          break;
        case 'behaviors':
          targetingData.behaviors = ['online-shoppers', 'frequent-travelers'];
          break;
        case 'lookalike':
          targetingData.lookalike = {
            source: 'website-visitors',
            similarity: 1
          };
          break;
        case 'custom':
          targetingData.customAudience = {
            type: 'email-list',
            size: 0
          };
          break;
        case 'geographic':
          targetingData.geographic = {
            radius: 25,
            locations: ['New York, NY']
          };
          break;
      }
    });
    
    setValue('targetingData', targetingData);
  };

  return (
    <Box sx={{ width: '100%', px: 0 }}>
      <Controller
        name="audienceTargeting"
        control={control}
        render={() => (
          <VisualSelectionGrid
            title="Choose your audience targeting"
            subtitle="Select the targeting methods that best reach your ideal customers. You can choose multiple options."
            options={audienceOptions}
            selectedValues={selectedTargeting}
            onChange={handleTargetingChange}
            multiSelect={true}
            maxSelections={4}
            cardSize="medium"
          />
        )}
      />

      {errors.audienceTargeting && (
        <Alert severity="error" sx={{ mt: 3, mx: 'auto', maxWidth: 600 }}>
          {errors.audienceTargeting.message as string}
        </Alert>
      )}
    </Box>
  );
};

export { TargetingStep };
