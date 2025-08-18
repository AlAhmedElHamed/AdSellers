import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Divider,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Campaign as CampaignIcon,
  Computer as PlatformIcon,
  AttachMoney as MoneyIcon,
  Schedule as ScheduleIcon,
  People as PeopleIcon,
  Edit as EditIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import { useFormContext } from 'react-hook-form';
import { format } from 'date-fns';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api-client';

interface ReviewStepProps {
  onEditStep: (step: number) => void;
}

const platformIcons: Record<string, React.ReactNode> = {
  meta: '📘',
  tiktok: '🎵',
  snapchat: '👻',
  google: '🔍',
  linkedin: '💼',
};

const objectiveLabels: Record<string, string> = {
  'brand-awareness': 'Brand Awareness',
  'website-traffic': 'Website Traffic',
  'engagement': 'Engagement',
  'lead-generation': 'Lead Generation',
  'sales-conversions': 'Sales & Conversions',
  'app-installs': 'App Installs',
};

export const ReviewStep: React.FC<ReviewStepProps> = ({ onEditStep }) => {
  const { watch } = useFormContext();
  
  const formData = watch();
  
  // Fetch projects for displaying project name
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => apiClient.get('/agency/clients').then(res => res.data),
  });
  const {
    name,
    description,
    platform,
    objective,
    budget,
    dailyBudget,
    startDate,
    endDate,
    targeting = {},
    projectId,
    assignedTo,
    tags = [],
  } = formData;

  const calculateDuration = () => {
    if (!startDate || !endDate) return 'Ongoing';
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return `${days} days`;
  };

  const getAudienceSize = () => {
    const locations = targeting.locations || [];
    const baseSize = locations.reduce((sum: number, loc: any) => sum + (loc.population || 0), 0);
    const ageRange = targeting.ageRange || [18, 65];
    const ageFactor = (ageRange[1] - ageRange[0]) / 47;
    const interestFactor = targeting.interests?.length > 0 ? 0.3 : 1;
    const behaviorFactor = targeting.behaviors?.length > 0 ? 0.5 : 1;
    
    return Math.round(baseSize * 0.7 * ageFactor * interestFactor * behaviorFactor);
  };

  const getValidationIssues = () => {
    const issues = [];
    
    if (!name?.trim()) issues.push('Campaign name is required');
    if (!platform) issues.push('Platform selection is required');
    if (!objective) issues.push('Campaign objective is required');
    if (!budget || budget < 10) issues.push('Minimum budget is $10');
    if (!dailyBudget || dailyBudget < 5) issues.push('Minimum daily budget is $5');
    if (!startDate) issues.push('Start date is required');
    // Location selection is now optional for better UX
    
    const audienceSize = getAudienceSize();
    if (audienceSize < 1000) issues.push('Audience size is too small (minimum 1,000)');
    
    return issues;
  };

  const getRecommendations = () => {
    const recommendations = [];
    
    if (!description?.trim()) {
      recommendations.push('Add a campaign description to help team members understand the goals');
    }
    
    if (!tags?.length) {
      recommendations.push('Add tags to help organize and filter campaigns');
    }
    
    if (!targeting.interests?.length) {
      recommendations.push('Consider adding interest targeting to improve relevance');
    }
    
    if (dailyBudget && budget && dailyBudget * 30 > budget) {
      recommendations.push('Daily budget may exhaust total budget quickly');
    }
    
    const audienceSize = getAudienceSize();
    if (audienceSize > 50000000) {
      recommendations.push('Consider narrowing your audience for better targeting efficiency');
    }
    
    return recommendations;
  };

  const validationIssues = getValidationIssues();
  const recommendations = getRecommendations();
  const audienceSize = getAudienceSize();
  const duration = calculateDuration();
  const estimatedReach = Math.round((dailyBudget || 0) * 100);
  const estimatedCPM = platform === 'linkedin' ? 8 : platform === 'tiktok' ? 3 : 5;
  
  // Find project name by ID
  const selectedProject = projects.find((project: any) => project.id === projectId);
  const projectName = selectedProject ? selectedProject.name : null;

  return (
    <Box sx={{ maxWidth: '100%' }}>
      {/* Step Title */}
      <Box sx={{ mb: 6 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 700, 
            color: '#2D3748',
            mb: 1,
            fontSize: '28px'
          }}
        >
          Review & Launch Campaign
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: 'grey.600',
            fontSize: '16px'
          }}
        >
          Review all campaign details before launching. You can edit any section by clicking the edit button
        </Typography>
      </Box>

      {/* Validation Issues */}
      {validationIssues.length > 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            Please fix the following issues before launching:
          </Typography>
          <List dense>
            {validationIssues.map((issue, index) => (
              <ListItem key={index} sx={{ py: 0 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <WarningIcon color="error" fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={issue} />
              </ListItem>
            ))}
          </List>
        </Alert>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && validationIssues.length === 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            Recommendations to improve your campaign:
          </Typography>
          <List dense>
            {recommendations.map((rec, index) => (
              <ListItem key={index} sx={{ py: 0 }}>
                <ListItemIcon sx={{ minWidth: 20 }}>
                  <InfoIcon color="info" fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={rec} />
              </ListItem>
            ))}
          </List>
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Basic Information */}
        <Grid item xs={12} md={6}>
          <Card 
            variant="outlined" 
            sx={{ 
              border: '2px solid #E2E8F0',
              borderRadius: 3,
              '&:hover': {
                borderColor: '#FF8A65',
                boxShadow: '0 4px 15px rgba(255, 138, 101, 0.1)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CampaignIcon sx={{ mr: 2, color: '#FF8A65' }} />
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 600, 
                      color: '#2D3748',
                      fontSize: '18px'
                    }}
                  >
                    Basic Information
                  </Typography>
                </Box>
                <Tooltip title="Edit basic information">
                  <IconButton size="small" onClick={() => onEditStep(0)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              
              <Typography variant="subtitle1" gutterBottom>
                {name || 'Untitled Campaign'}
              </Typography>
              
              {description && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {description}
                </Typography>
              )}
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Project/Client: {projectName || 'Not assigned'}
                </Typography>
                <br />
                <Typography variant="caption" color="text.secondary">
                  Assigned to: {assignedTo || 'Not assigned'}
                </Typography>
              </Box>
              
              {tags.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {tags.map((tag: string, index: number) => (
                    <Chip key={index} label={tag} size="small" variant="outlined" />
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Platform & Objective */}
        <Grid item xs={12} md={6}>
          <Card 
            variant="outlined" 
            sx={{ 
              border: '2px solid #E2E8F0',
              borderRadius: 3,
              '&:hover': {
                borderColor: '#FF8A65',
                boxShadow: '0 4px 15px rgba(255, 138, 101, 0.1)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <PlatformIcon sx={{ mr: 2, color: '#FF8A65' }} />
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 600, 
                      color: '#2D3748',
                      fontSize: '18px'
                    }}
                  >
                    Platform & Objective
                  </Typography>
                </Box>
                <Tooltip title="Edit platform and objective">
                  <IconButton size="small" onClick={() => onEditStep(1)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Box sx={{ fontSize: '2rem', mr: 1 }}>
                  {platformIcons[platform] || '📱'}
                </Box>
                <Box>
                  <Typography variant="subtitle1">
                    {platform ? platform.charAt(0).toUpperCase() + platform.slice(1) : 'Not selected'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {objectiveLabels[objective] || 'No objective selected'}
                  </Typography>
                </Box>
              </Box>
              
              <Chip
                label={objectiveLabels[objective] || 'No objective'}
                color={objective ? 'primary' : 'default'}
                variant="outlined"
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Budget & Schedule */}
        <Grid item xs={12} md={6}>
          <Card 
            variant="outlined" 
            sx={{ 
              border: '2px solid #E2E8F0',
              borderRadius: 3,
              '&:hover': {
                borderColor: '#FF8A65',
                boxShadow: '0 4px 15px rgba(255, 138, 101, 0.1)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <MoneyIcon sx={{ mr: 2, color: '#FF8A65' }} />
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 600, 
                      color: '#2D3748',
                      fontSize: '18px'
                    }}
                  >
                    Budget & Schedule
                  </Typography>
                </Box>
                <Tooltip title="Edit budget and schedule">
                  <IconButton size="small" onClick={() => onEditStep(2)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Daily Budget
                  </Typography>
                  <Typography variant="h6">
                    ${dailyBudget || 0}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Total Budget
                  </Typography>
                  <Typography variant="h6">
                    ${budget || 0}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Start Date
                  </Typography>
                  <Typography variant="body1">
                    {startDate ? format(new Date(startDate), 'MMM dd, yyyy') : 'Not set'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Duration
                  </Typography>
                  <Typography variant="body1">
                    {duration}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Targeting Summary */}
        <Grid item xs={12} md={6}>
          <Card 
            variant="outlined" 
            sx={{ 
              border: '2px solid #E2E8F0',
              borderRadius: 3,
              '&:hover': {
                borderColor: '#FF8A65',
                boxShadow: '0 4px 15px rgba(255, 138, 101, 0.1)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <PeopleIcon sx={{ mr: 2, color: '#FF8A65' }} />
                  <Typography 
                    variant="h6" 
                    sx={{ 
                      fontWeight: 600, 
                      color: '#2D3748',
                      fontSize: '18px'
                    }}
                  >
                    Audience Targeting
                  </Typography>
                </Box>
                <Tooltip title="Edit targeting">
                  <IconButton size="small" onClick={() => onEditStep(3)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              
              <Typography variant="h5" color="primary" gutterBottom>
                {audienceSize.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Estimated audience size
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Age: {targeting.ageRange?.[0] || 18} - {targeting.ageRange?.[1] || 65} years
                </Typography>
              </Box>
              
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Locations: {targeting.locations?.length || 0} selected
                </Typography>
              </Box>
              
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Interests: {targeting.interests?.length || 0} selected
                </Typography>
              </Box>
              
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Behaviors: {targeting.behaviors?.length || 0} selected
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Performance Estimates */}
        <Grid item xs={12}>
          <Card 
            variant="outlined" 
            sx={{ 
              border: '2px solid #E2E8F0',
              borderRadius: 3,
              '&:hover': {
                borderColor: '#FF8A65',
                boxShadow: '0 4px 15px rgba(255, 138, 101, 0.1)',
              },
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <TrendingIcon sx={{ mr: 2, color: '#FF8A65' }} />
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600, 
                    color: '#2D3748',
                    fontSize: '18px'
                  }}
                >
                  Performance Estimates
                </Typography>
              </Box>
              
              <Grid container spacing={3}>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Est. Daily Reach
                  </Typography>
                  <Typography variant="h6">
                    {estimatedReach.toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Est. Daily Clicks
                  </Typography>
                  <Typography variant="h6">
                    {Math.round(estimatedReach * 0.02).toLocaleString()}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Est. CPM
                  </Typography>
                  <Typography variant="h6">
                    ${estimatedCPM}
                  </Typography>
                </Grid>
                <Grid item xs={6} md={3}>
                  <Typography variant="body2" color="text.secondary">
                    Est. CPC
                  </Typography>
                  <Typography variant="h6">
                    ${(estimatedCPM / 20).toFixed(2)}
                  </Typography>
                </Grid>
              </Grid>
              
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  These estimates are based on platform averages and your targeting criteria. 
                  Actual performance may vary based on creative quality, competition, and market conditions.
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Launch Readiness */}
      <Card variant="outlined" sx={{ mt: 3, bgcolor: validationIssues.length === 0 ? 'success.50' : 'error.50' }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            {validationIssues.length === 0 ? (
              <CheckIcon color="success" sx={{ mr: 1 }} />
            ) : (
              <WarningIcon color="error" sx={{ mr: 1 }} />
            )}
            <Typography variant="h6">
              {validationIssues.length === 0 ? 'Ready to Launch!' : 'Campaign Not Ready'}
            </Typography>
          </Box>
          
          <Typography variant="body2" color="text.secondary">
            {validationIssues.length === 0
              ? 'Your campaign meets all requirements and is ready to be launched.'
              : `Please address ${validationIssues.length} issue${validationIssues.length > 1 ? 's' : ''} before launching.`
            }
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReviewStep;