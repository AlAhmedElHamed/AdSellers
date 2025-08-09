import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Card,
  CardContent,
  Autocomplete,
  Slider,
  FormControlLabel,
  Switch,
  Alert,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  Person as PersonIcon,
  Interests as InterestsIcon,
  TrendingUp as TrendingIcon,
  Info as InfoIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useFormContext, Controller } from 'react-hook-form';

interface Location {
  id: string;
  name: string;
  type: 'country' | 'state' | 'city';
  population?: number;
}

interface Interest {
  id: string;
  name: string;
  category: string;
  audienceSize?: number;
}

interface Behavior {
  id: string;
  name: string;
  description: string;
  category: string;
}

// Mock data - in real app, these would come from APIs
const mockLocations: Location[] = [
  { id: 'us', name: 'United States', type: 'country', population: 331000000 },
  { id: 'ca', name: 'Canada', type: 'country', population: 38000000 },
  { id: 'uk', name: 'United Kingdom', type: 'country', population: 67000000 },
  { id: 'au', name: 'Australia', type: 'country', population: 25000000 },
  { id: 'de', name: 'Germany', type: 'country', population: 83000000 },
  { id: 'fr', name: 'France', type: 'country', population: 67000000 },
  { id: 'ny', name: 'New York', type: 'state', population: 19000000 },
  { id: 'ca-state', name: 'California', type: 'state', population: 39000000 },
  { id: 'tx', name: 'Texas', type: 'state', population: 29000000 },
];

const mockInterests: Interest[] = [
  { id: 'tech', name: 'Technology', category: 'Business & Industry', audienceSize: 50000000 },
  { id: 'fitness', name: 'Fitness & Wellness', category: 'Health & Fitness', audienceSize: 75000000 },
  { id: 'travel', name: 'Travel', category: 'Travel & Tourism', audienceSize: 60000000 },
  { id: 'food', name: 'Food & Cooking', category: 'Food & Drink', audienceSize: 80000000 },
  { id: 'fashion', name: 'Fashion', category: 'Style & Fashion', audienceSize: 45000000 },
  { id: 'gaming', name: 'Gaming', category: 'Entertainment', audienceSize: 35000000 },
  { id: 'music', name: 'Music', category: 'Entertainment', audienceSize: 90000000 },
  { id: 'sports', name: 'Sports', category: 'Sports & Recreation', audienceSize: 70000000 },
];

const mockBehaviors: Behavior[] = [
  {
    id: 'frequent-travelers',
    name: 'Frequent Travelers',
    description: 'People who travel frequently for business or leisure',
    category: 'Travel Behavior',
  },
  {
    id: 'online-shoppers',
    name: 'Online Shoppers',
    description: 'Active online purchasers across various categories',
    category: 'Purchase Behavior',
  },
  {
    id: 'mobile-users',
    name: 'Mobile Device Users',
    description: 'Heavy mobile device and app users',
    category: 'Digital Behavior',
  },
  {
    id: 'social-media-active',
    name: 'Social Media Active',
    description: 'Highly engaged social media users',
    category: 'Digital Behavior',
  },
];

const languages = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese',
  'Chinese (Simplified)', 'Chinese (Traditional)', 'Japanese', 'Korean',
  'Arabic', 'Hindi', 'Russian', 'Dutch', 'Swedish', 'Norwegian',
];

const deviceTypes = [
  { value: 'all', label: 'All Devices' },
  { value: 'mobile', label: 'Mobile Only' },
  { value: 'desktop', label: 'Desktop Only' },
  { value: 'tablet', label: 'Tablet Only' },
];

export const TargetingStep: React.FC = () => {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const [customAudience, setCustomAudience] = useState('');
  
  const targeting = watch('targeting') || {};
  const ageRange = targeting.ageRange || [18, 65];
  const locations = targeting.locations || [];
  const interests = targeting.interests || [];
  const behaviors = targeting.behaviors || [];
  const languages = targeting.languages || [];
  
  const estimatedAudience = Math.round(
    (locations.reduce((sum: number, loc: Location) => sum + (loc.population || 0), 0) * 0.7) *
    ((ageRange[1] - ageRange[0]) / 47) * // Age factor
    (interests.length > 0 ? 0.3 : 1) * // Interest narrowing
    (behaviors.length > 0 ? 0.5 : 1) // Behavior narrowing
  );

  const handleLocationAdd = (location: Location) => {
    const currentLocations = targeting.locations || [];
    if (!currentLocations.find((l: Location) => l.id === location.id)) {
      setValue('targeting.locations', [...currentLocations, location]);
    }
  };

  const handleLocationRemove = (locationId: string) => {
    const currentLocations = targeting.locations || [];
    setValue('targeting.locations', currentLocations.filter((l: Location) => l.id !== locationId));
  };

  const handleInterestAdd = (interest: Interest) => {
    const currentInterests = targeting.interests || [];
    if (!currentInterests.find((i: Interest) => i.id === interest.id)) {
      setValue('targeting.interests', [...currentInterests, interest]);
    }
  };

  const handleInterestRemove = (interestId: string) => {
    const currentInterests = targeting.interests || [];
    setValue('targeting.interests', currentInterests.filter((i: Interest) => i.id !== interestId));
  };

  const handleBehaviorAdd = (behavior: Behavior) => {
    const currentBehaviors = targeting.behaviors || [];
    if (!currentBehaviors.find((b: Behavior) => b.id === behavior.id)) {
      setValue('targeting.behaviors', [...currentBehaviors, behavior]);
    }
  };

  const handleBehaviorRemove = (behaviorId: string) => {
    const currentBehaviors = targeting.behaviors || [];
    setValue('targeting.behaviors', currentBehaviors.filter((b: Behavior) => b.id !== behaviorId));
  };

  const handleCustomAudienceAdd = () => {
    if (customAudience.trim()) {
      const currentCustom = targeting.customAudiences || [];
      setValue('targeting.customAudiences', [...currentCustom, customAudience.trim()]);
      setCustomAudience('');
    }
  };

  const handleCustomAudienceRemove = (index: number) => {
    const currentCustom = targeting.customAudiences || [];
    setValue('targeting.customAudiences', currentCustom.filter((_: string, i: number) => i !== index));
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Audience Targeting
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Define your target audience to reach the right people with your campaign.
      </Typography>

      <Grid container spacing={4}>
        {/* Demographics */}
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: 'fit-content' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PersonIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Demographics</Typography>
              </Box>

              {/* Age Range */}
              <Controller
                name="targeting.ageRange"
                control={control}
                defaultValue={[18, 65]}
                render={({ field }) => (
                  <Box sx={{ mb: 3 }}>
                    <Typography gutterBottom>
                      Age Range: {field.value[0]} - {field.value[1]} years
                    </Typography>
                    <Slider
                      {...field}
                      min={13}
                      max={65}
                      valueLabelDisplay="auto"
                      valueLabelFormat={(value) => `${value} years`}
                    />
                  </Box>
                )}
              />

              {/* Gender */}
              <Controller
                name="targeting.gender"
                control={control}
                defaultValue="all"
                render={({ field }) => (
                  <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Gender</InputLabel>
                    <Select {...field} label="Gender">
                      <MenuItem value="all">All Genders</MenuItem>
                      <MenuItem value="male">Male</MenuItem>
                      <MenuItem value="female">Female</MenuItem>
                      <MenuItem value="non-binary">Non-binary</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />

              {/* Languages */}
              <Controller
                name="targeting.languages"
                control={control}
                defaultValue={[]}
                render={({ field }) => (
                  <Autocomplete
                    {...field}
                    multiple
                    options={languages}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          variant="outlined"
                          label={option}
                          {...getTagProps({ index })}
                          key={option}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Languages"
                        placeholder="Select languages"
                      />
                    )}
                    onChange={(_, value) => field.onChange(value)}
                  />
                )}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Location Targeting */}
        <Grid item xs={12} md={6}>
          <Card variant="outlined" sx={{ height: 'fit-content' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LocationIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Location</Typography>
              </Box>

              <Autocomplete
                options={mockLocations}
                getOptionLabel={(option) => `${option.name} (${option.type})`}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Add Locations"
                    placeholder="Search countries, states, cities..."
                  />
                )}
                onChange={(_, value) => {
                  if (value) handleLocationAdd(value);
                }}
                sx={{ mb: 2 }}
              />

              {locations.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Selected Locations:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {locations.map((location: Location) => (
                      <Chip
                        key={location.id}
                        label={`${location.name} (${location.population?.toLocaleString()})`}
                        onDelete={() => handleLocationRemove(location.id)}
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Interests */}
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <InterestsIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Interests</Typography>
              </Box>

              <Autocomplete
                options={mockInterests}
                getOptionLabel={(option) => `${option.name} (${option.category})`}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Add Interests"
                    placeholder="Search interests..."
                  />
                )}
                onChange={(_, value) => {
                  if (value) handleInterestAdd(value);
                }}
                sx={{ mb: 2 }}
              />

              {interests.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Selected Interests:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {interests.map((interest: Interest) => (
                      <Chip
                        key={interest.id}
                        label={interest.name}
                        onDelete={() => handleInterestRemove(interest.id)}
                        color="secondary"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Behaviors */}
        <Grid item xs={12} md={6}>
          <Card variant="outlined">
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Behaviors</Typography>
              </Box>

              <Autocomplete
                options={mockBehaviors}
                getOptionLabel={(option) => option.name}
                renderOption={(props, option) => (
                  <Box component="li" {...props}>
                    <Box>
                      <Typography variant="body2">{option.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {option.description}
                      </Typography>
                    </Box>
                  </Box>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Add Behaviors"
                    placeholder="Search behaviors..."
                  />
                )}
                onChange={(_, value) => {
                  if (value) handleBehaviorAdd(value);
                }}
                sx={{ mb: 2 }}
              />

              {behaviors.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Selected Behaviors:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {behaviors.map((behavior: Behavior) => (
                      <Tooltip key={behavior.id} title={behavior.description}>
                        <Chip
                          label={behavior.name}
                          onDelete={() => handleBehaviorRemove(behavior.id)}
                          color="info"
                          variant="outlined"
                        />
                      </Tooltip>
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Custom Audiences */}
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Custom Audiences
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  value={customAudience}
                  onChange={(e) => setCustomAudience(e.target.value)}
                  label="Custom Audience Name"
                  placeholder="e.g., Website Visitors, Email Subscribers"
                  fullWidth
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleCustomAudienceAdd();
                    }
                  }}
                />
                <IconButton
                  onClick={handleCustomAudienceAdd}
                  disabled={!customAudience.trim()}
                  color="primary"
                >
                  <AddIcon />
                </IconButton>
              </Box>

              {targeting.customAudiences?.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {targeting.customAudiences.map((audience: string, index: number) => (
                    <Chip
                      key={index}
                      label={audience}
                      onDelete={() => handleCustomAudienceRemove(index)}
                      color="warning"
                      variant="outlined"
                    />
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Device & Platform Settings */}
        <Grid item xs={12}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Device & Platform Settings
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Controller
                    name="targeting.deviceTypes"
                    control={control}
                    defaultValue="all"
                    render={({ field }) => (
                      <FormControl fullWidth>
                        <InputLabel>Device Types</InputLabel>
                        <Select {...field} label="Device Types">
                          {deviceTypes.map((device) => (
                            <MenuItem key={device.value} value={device.value}>
                              {device.label}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Controller
                    name="targeting.excludeMobile"
                    control={control}
                    defaultValue={false}
                    render={({ field }) => (
                      <FormControlLabel
                        control={<Switch {...field} checked={field.value} />}
                        label="Exclude mobile traffic"
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Audience Estimate */}
      <Card variant="outlined" sx={{ mt: 4, bgcolor: 'primary.50' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <InfoIcon color="primary" sx={{ mr: 1 }} />
            <Typography variant="h6">Estimated Audience Size</Typography>
          </Box>
          
          <Typography variant="h4" color="primary" gutterBottom>
            {estimatedAudience.toLocaleString()}
          </Typography>
          
          <Typography variant="body2" color="text.secondary">
            This estimate is based on your targeting criteria. The actual audience size may vary.
          </Typography>
          
          {estimatedAudience < 1000 && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Your audience size is quite small. Consider broadening your targeting criteria for better reach.
            </Alert>
          )}
          
          {estimatedAudience > 100000000 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Your audience is very broad. Consider adding more specific targeting to improve relevance and reduce costs.
            </Alert>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default TargetingStep;