import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Chip,
  Avatar,
  Alert,
} from '@mui/material';
import {
  Facebook as MetaIcon,
  VideoLibrary as TikTokIcon,
  CameraAlt as SnapchatIcon,
  Search as GoogleIcon,
  LinkedIn as LinkedInIcon,
  Visibility as AwarenessIcon,
  Traffic as TrafficIcon,
  ThumbUp as EngagementIcon,
  ContactMail as LeadsIcon,
  ShoppingCart as SalesIcon,
  GetApp as AppInstallIcon,
} from '@mui/icons-material';
import { useFormContext, Controller } from 'react-hook-form';
import { CampaignPlatform, CampaignObjective } from '../../../types/campaign';

interface PlatformInfo {
  id: CampaignPlatform;
  name: string;
  icon: React.ReactNode;
  description: string;
  strengths: string[];
  minBudget: number;
  color: string;
}

interface ObjectiveInfo {
  id: CampaignObjective;
  name: string;
  icon: React.ReactNode;
  description: string;
  bestFor: string[];
}

const PLATFORMS: PlatformInfo[] = [
  {
    id: 'meta',
    name: 'Meta (Facebook & Instagram)',
    icon: <MetaIcon />,
    description: 'Reach billions of users across Facebook and Instagram with advanced targeting.',
    strengths: ['Detailed targeting', 'Large audience', 'Multiple ad formats', 'Strong analytics'],
    minBudget: 5,
    color: '#1877F2',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: <TikTokIcon />,
    description: 'Engage with younger audiences through creative, short-form video content.',
    strengths: ['Gen Z audience', 'Viral potential', 'Creative formats', 'High engagement'],
    minBudget: 20,
    color: '#000000',
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    icon: <SnapchatIcon />,
    description: 'Connect with mobile-first users through AR and visual storytelling.',
    strengths: ['AR experiences', 'Mobile-first', 'Young demographics', 'Visual content'],
    minBudget: 5,
    color: '#FFFC00',
  },
  {
    id: 'google',
    name: 'Google Ads',
    icon: <GoogleIcon />,
    description: 'Capture high-intent users through search and display advertising.',
    strengths: ['Search intent', 'Wide reach', 'Multiple networks', 'Performance tracking'],
    minBudget: 10,
    color: '#4285F4',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: <LinkedInIcon />,
    description: 'Target professionals and decision-makers in B2B environments.',
    strengths: ['B2B targeting', 'Professional audience', 'Lead generation', 'Industry focus'],
    minBudget: 10,
    color: '#0A66C2',
  },
];

const OBJECTIVES: ObjectiveInfo[] = [
  {
    id: 'awareness',
    name: 'Brand Awareness',
    icon: <AwarenessIcon />,
    description: 'Increase brand recognition and reach new audiences.',
    bestFor: ['New brands', 'Product launches', 'Market expansion'],
  },
  {
    id: 'traffic',
    name: 'Website Traffic',
    icon: <TrafficIcon />,
    description: 'Drive visitors to your website or landing page.',
    bestFor: ['Content promotion', 'Blog traffic', 'Product pages'],
  },
  {
    id: 'engagement',
    name: 'Engagement',
    icon: <EngagementIcon />,
    description: 'Encourage likes, comments, shares, and interactions.',
    bestFor: ['Community building', 'Social proof', 'Content amplification'],
  },
  {
    id: 'leads',
    name: 'Lead Generation',
    icon: <LeadsIcon />,
    description: 'Collect contact information from potential customers.',
    bestFor: ['B2B sales', 'Newsletter signups', 'Demo requests'],
  },
  {
    id: 'sales',
    name: 'Sales & Conversions',
    icon: <SalesIcon />,
    description: 'Drive purchases and revenue-generating actions.',
    bestFor: ['E-commerce', 'Online sales', 'Revenue optimization'],
  },
  {
    id: 'app_installs',
    name: 'App Installs',
    icon: <AppInstallIcon />,
    description: 'Promote mobile app downloads and installations.',
    bestFor: ['Mobile apps', 'App launches', 'User acquisition'],
  },
];

export const PlatformSelectionStep: React.FC = () => {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();

  const selectedPlatform = watch('platform');
  const selectedObjective = watch('objective');

  const selectedPlatformInfo = PLATFORMS.find(p => p.id === selectedPlatform);

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Platform & Objective Selection
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Choose the advertising platform and campaign objective that best fits your goals.
      </Typography>

      {/* Platform Selection */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Select Platform
        </Typography>
        <Controller
          name="platform"
          control={control}
          render={({ field }) => (
            <Grid container spacing={2}>
              {PLATFORMS.map((platform) => (
                <Grid item xs={12} md={6} lg={4} key={platform.id}>
                  <Card
                    variant={field.value === platform.id ? 'elevation' : 'outlined'}
                    sx={{
                      border: field.value === platform.id ? 2 : 1,
                      borderColor: field.value === platform.id ? platform.color : 'divider',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        elevation: 4,
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => field.onChange(platform.id)}
                      sx={{ p: 2 }}
                    >
                      <CardContent sx={{ p: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Avatar
                            sx={{
                              bgcolor: platform.color,
                              color: platform.id === 'snapchat' ? 'black' : 'white',
                              mr: 2,
                            }}
                          >
                            {platform.icon}
                          </Avatar>
                          <Typography variant="h6" component="div">
                            {platform.name}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {platform.description}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                          {platform.strengths.map((strength) => (
                            <Chip
                              key={strength}
                              label={strength}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          Min. daily budget: ${platform.minBudget}
                        </Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        />
        {errors.platform && (
          <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
            {errors.platform.message as string}
          </Typography>
        )}
      </Box>

      {/* Objective Selection */}
      <Box>
        <Typography variant="h6" gutterBottom>
          Campaign Objective
        </Typography>
        <Controller
          name="objective"
          control={control}
          render={({ field }) => (
            <FormControl component="fieldset" fullWidth>
              <RadioGroup
                {...field}
                row={false}
              >
                <Grid container spacing={2}>
                  {OBJECTIVES.map((objective) => (
                    <Grid item xs={12} md={6} key={objective.id}>
                      <Card
                        variant={field.value === objective.id ? 'elevation' : 'outlined'}
                        sx={{
                          border: field.value === objective.id ? 2 : 1,
                          borderColor: field.value === objective.id ? 'primary.main' : 'divider',
                        }}
                      >
                        <CardActionArea onClick={() => field.onChange(objective.id)}>
                          <CardContent>
                            <FormControlLabel
                              value={objective.id}
                              control={<Radio />}
                              label={
                                <Box sx={{ ml: 1 }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                    {objective.icon}
                                    <Typography variant="subtitle1" sx={{ ml: 1 }}>
                                      {objective.name}
                                    </Typography>
                                  </Box>
                                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    {objective.description}
                                  </Typography>
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {objective.bestFor.map((use) => (
                                      <Chip
                                        key={use}
                                        label={use}
                                        size="small"
                                        variant="outlined"
                                        color="primary"
                                      />
                                    ))}
                                  </Box>
                                </Box>
                              }
                              sx={{ m: 0, alignItems: 'flex-start' }}
                            />
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </RadioGroup>
            </FormControl>
          )}
        />
        {errors.objective && (
          <Typography color="error" variant="caption" sx={{ mt: 1, display: 'block' }}>
            {errors.objective.message as string}
          </Typography>
        )}
      </Box>

      {/* Platform-specific recommendations */}
      {selectedPlatformInfo && selectedObjective && (
        <Alert severity="info" sx={{ mt: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            Recommendation for {selectedPlatformInfo.name}
          </Typography>
          <Typography variant="body2">
            {selectedObjective === 'awareness' && 'Focus on reach and impressions. Use eye-catching visuals and broad targeting.'}
            {selectedObjective === 'traffic' && 'Optimize for link clicks. Use compelling headlines and clear call-to-actions.'}
            {selectedObjective === 'engagement' && 'Create interactive content. Ask questions and encourage user participation.'}
            {selectedObjective === 'leads' && 'Use lead forms or landing pages. Offer valuable content in exchange for contact info.'}
            {selectedObjective === 'sales' && 'Set up conversion tracking. Use product catalogs and retargeting strategies.'}
            {selectedObjective === 'app_installs' && 'Highlight app benefits. Use app store optimization and deep linking.'}
          </Typography>
        </Alert>
      )}
    </Box>
  );
};

export default PlatformSelectionStep;