import React, { useState } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Divider,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  TextField,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Link as LinkIcon,
  LinkOff as LinkOffIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ExpandMore as ExpandMoreIcon,
  Sync as SyncIcon,
  Security as SecurityIcon,
  Api as ApiIcon,
  CloudSync as CloudSyncIcon,
  Assessment as AssessmentIcon,
  Schedule as ScheduleIcon,
  Notifications as NotificationsIcon,
  VpnKey as VpnKeyIcon,
  Storage as StorageIcon,
  Speed as SpeedIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';

import { apiClient } from '../../lib/api-client';
import { StatsCard } from '../common/StatsCard';

interface PlatformConnection {
  id: string;
  platform: 'google_ads' | 'facebook_ads' | 'linkedin_ads' | 'tiktok_ads' | 'snapchat_ads' | 'twitter_ads' | 'pinterest_ads' | 'amazon_ads';
  name: string;
  status: 'connected' | 'disconnected' | 'error' | 'pending' | 'expired';
  accountId?: string;
  accountName?: string;
  permissions: string[];
  lastSync?: string;
  nextSync?: string;
  syncFrequency: 'real_time' | 'hourly' | 'daily' | 'weekly';
  apiVersion?: string;
  rateLimits: {
    requests: number;
    remaining: number;
    resetTime: string;
  };
  metrics: {
    campaigns: number;
    adGroups: number;
    ads: number;
    spend: number;
    impressions: number;
    clicks: number;
  };
  settings: {
    autoSync: boolean;
    syncCampaigns: boolean;
    syncAudiences: boolean;
    syncConversions: boolean;
    webhookUrl?: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface ConnectionStep {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  error?: string;
}

interface PlatformConnectionsProps {
  onConnectionChange?: (connections: PlatformConnection[]) => void;
}

const PLATFORM_CONFIGS = {
  google_ads: {
    name: 'Google Ads',
    icon: '🔍',
    color: '#4285F4',
    description: 'Connect your Google Ads account to sync campaigns, keywords, and performance data.',
    features: ['Campaign Management', 'Keyword Research', 'Audience Targeting', 'Performance Analytics'],
    requiredPermissions: ['campaigns.read', 'campaigns.write', 'audiences.read', 'reports.read'],
  },
  facebook_ads: {
    name: 'Facebook Ads',
    icon: '📘',
    color: '#1877F2',
    description: 'Integrate with Facebook Ads Manager to manage campaigns across Facebook and Instagram.',
    features: ['Campaign Creation', 'Audience Insights', 'Creative Management', 'Attribution Tracking'],
    requiredPermissions: ['ads_read', 'ads_management', 'business_management', 'pages_read_engagement'],
  },
  linkedin_ads: {
    name: 'LinkedIn Ads',
    icon: '💼',
    color: '#0A66C2',
    description: 'Connect LinkedIn Campaign Manager for B2B advertising and lead generation.',
    features: ['Sponsored Content', 'Lead Gen Forms', 'Account Targeting', 'Conversion Tracking'],
    requiredPermissions: ['r_ads', 'rw_ads', 'r_organization_social', 'w_organization_social'],
  },
  tiktok_ads: {
    name: 'TikTok Ads',
    icon: '🎵',
    color: '#FF0050',
    description: 'Manage TikTok for Business campaigns and reach younger demographics.',
    features: ['Video Campaigns', 'Spark Ads', 'Shopping Ads', 'Brand Takeover'],
    requiredPermissions: ['advertiser_read', 'advertiser_write', 'campaign_read', 'campaign_write'],
  },
  snapchat_ads: {
    name: 'Snapchat Ads',
    icon: '👻',
    color: '#FFFC00',
    description: 'Connect Snapchat Ads Manager for mobile-first advertising campaigns.',
    features: ['Snap Ads', 'Story Ads', 'AR Lenses', 'Audience Network'],
    requiredPermissions: ['snapchat-marketing-api'],
  },
  twitter_ads: {
    name: 'Twitter Ads',
    icon: '🐦',
    color: '#1DA1F2',
    description: 'Integrate with Twitter Ads API for promoted tweets and follower campaigns.',
    features: ['Promoted Tweets', 'Follower Campaigns', 'Website Clicks', 'App Installs'],
    requiredPermissions: ['ads-api-read', 'ads-api-write'],
  },
  pinterest_ads: {
    name: 'Pinterest Ads',
    icon: '📌',
    color: '#E60023',
    description: 'Connect Pinterest Business to create shopping and awareness campaigns.',
    features: ['Shopping Ads', 'Video Pins', 'Carousel Ads', 'Idea Pins'],
    requiredPermissions: ['ads:read', 'ads:write', 'catalogs:read', 'catalogs:write'],
  },
  amazon_ads: {
    name: 'Amazon Ads',
    icon: '📦',
    color: '#FF9900',
    description: 'Integrate Amazon Advertising API for sponsored products and brands.',
    features: ['Sponsored Products', 'Sponsored Brands', 'Sponsored Display', 'DSP'],
    requiredPermissions: ['cpc_advertising:campaign_management'],
  },
};

export const PlatformConnections: React.FC<PlatformConnectionsProps> = ({ onConnectionChange }) => {
  const [selectedPlatform, setSelectedPlatform] = useState<keyof typeof PLATFORM_CONFIGS | null>(null);
  const [connectionDialogOpen, setConnectionDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState<PlatformConnection | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [connectionSteps, setConnectionSteps] = useState<ConnectionStep[]>([]);
  
  const queryClient = useQueryClient();

  // Fetch platform connections
  const {
    data: connections,
    isLoading: connectionsLoading,
  } = useQuery({
    queryKey: ['platform-connections'],
    queryFn: () => apiClient.integrations.getConnections(),
    staleTime: 300000,
  });

  // Fetch connection overview
  const {
    data: overview,
    isLoading: overviewLoading,
  } = useQuery({
    queryKey: ['connections-overview'],
    queryFn: () => apiClient.integrations.getOverview(),
    staleTime: 300000,
  });

  // Connect platform mutation
  const connectPlatformMutation = useMutation({
    mutationFn: (data: { platform: string; credentials: any }) => 
      apiClient.integrations.connectPlatform(data),
    onSuccess: () => {
      toast.success('Platform connected successfully');
      queryClient.invalidateQueries({ queryKey: ['platform-connections'] });
      setConnectionDialogOpen(false);
      setActiveStep(0);
    },
    onError: (error: any) => {
      toast.error(`Failed to connect platform: ${error.message}`);
    },
  });

  // Disconnect platform mutation
  const disconnectPlatformMutation = useMutation({
    mutationFn: (connectionId: string) => 
      apiClient.integrations.disconnectPlatform(connectionId),
    onSuccess: () => {
      toast.success('Platform disconnected successfully');
      queryClient.invalidateQueries({ queryKey: ['platform-connections'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to disconnect platform: ${error.message}`);
    },
  });

  // Update connection settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: ({ id, settings }: { id: string; settings: Partial<PlatformConnection['settings']> }) => 
      apiClient.integrations.updateConnectionSettings(id, settings),
    onSuccess: () => {
      toast.success('Settings updated successfully');
      queryClient.invalidateQueries({ queryKey: ['platform-connections'] });
      setSettingsDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to update settings: ${error.message}`);
    },
  });

  // Sync platform data mutation
  const syncPlatformMutation = useMutation({
    mutationFn: (connectionId: string) => 
      apiClient.integrations.syncPlatformData(connectionId),
    onSuccess: () => {
      toast.success('Sync initiated successfully');
      queryClient.invalidateQueries({ queryKey: ['platform-connections'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to sync data: ${error.message}`);
    },
  });

  const handleConnectPlatform = (platform: keyof typeof PLATFORM_CONFIGS) => {
    setSelectedPlatform(platform);
    setConnectionSteps([
      { id: 'auth', label: 'Authentication', description: 'Authenticate with platform', completed: false },
      { id: 'permissions', label: 'Permissions', description: 'Grant required permissions', completed: false },
      { id: 'config', label: 'Configuration', description: 'Configure sync settings', completed: false },
      { id: 'test', label: 'Test Connection', description: 'Verify connection works', completed: false },
    ]);
    setActiveStep(0);
    setConnectionDialogOpen(true);
  };

  const handleDisconnectPlatform = (connection: PlatformConnection) => {
    if (window.confirm(`Are you sure you want to disconnect ${PLATFORM_CONFIGS[connection.platform].name}?`)) {
      disconnectPlatformMutation.mutate(connection.id);
    }
  };

  const handleOpenSettings = (connection: PlatformConnection) => {
    setSelectedConnection(connection);
    setSettingsDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'success';
      case 'disconnected':
        return 'default';
      case 'error':
        return 'error';
      case 'pending':
        return 'warning';
      case 'expired':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircleIcon color="success" />;
      case 'disconnected':
        return <LinkOffIcon color="disabled" />;
      case 'error':
        return <ErrorIcon color="error" />;
      case 'pending':
        return <WarningIcon color="warning" />;
      case 'expired':
        return <WarningIcon color="warning" />;
      default:
        return <InfoIcon color="info" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const connectedPlatforms = connections?.filter(c => c.status === 'connected') || [];
  const availablePlatforms = Object.keys(PLATFORM_CONFIGS).filter(
    platform => !connections?.some(c => c.platform === platform)
  );

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            <LinkIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Platform Connections
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Connect and manage integrations with advertising platforms
          </Typography>
        </Box>
        
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['platform-connections'] });
              queryClient.invalidateQueries({ queryKey: ['connections-overview'] });
            }}
          >
            Refresh
          </Button>
          
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setConnectionDialogOpen(true)}
          >
            Add Connection
          </Button>
        </Stack>
      </Box>

      {/* Overview Stats */}
      {overviewLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <Typography>Loading overview...</Typography>
        </Box>
      ) : overview && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Connected Platforms"
              value={overview.connectedPlatforms.toString()}
              icon={<LinkIcon />}
              trend={{
                value: overview.connectionsTrend,
                direction: overview.connectionsTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Total Campaigns"
              value={overview.totalCampaigns.toLocaleString()}
              icon={<AssessmentIcon />}
              trend={{
                value: overview.campaignsTrend,
                direction: overview.campaignsTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Total Spend"
              value={formatCurrency(overview.totalSpend)}
              icon={<StorageIcon />}
              trend={{
                value: overview.spendTrend,
                direction: overview.spendTrend > 0 ? 'up' : 'down',
                period: 'vs last month'
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title="Sync Health"
              value={`${overview.syncHealth}%`}
              icon={<SpeedIcon />}
              trend={{
                value: overview.healthTrend,
                direction: overview.healthTrend > 0 ? 'up' : 'down',
                period: 'vs last week'
              }}
            />
          </Grid>
        </Grid>
      )}

      {/* Connected Platforms */}
      <Paper sx={{ mb: 3 }}>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Connected Platforms ({connectedPlatforms.length})
          </Typography>
          
          {connectionsLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <Typography>Loading connections...</Typography>
            </Box>
          ) : connectedPlatforms.length > 0 ? (
            <Grid container spacing={3}>
              {connectedPlatforms.map((connection) => {
                const config = PLATFORM_CONFIGS[connection.platform];
                return (
                  <Grid item xs={12} md={6} lg={4} key={connection.id}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar
                              sx={{ 
                                bgcolor: config.color, 
                                mr: 2,
                                width: 48,
                                height: 48,
                                fontSize: '1.5rem'
                              }}
                            >
                              {config.icon}
                            </Avatar>
                            <Box>
                              <Typography variant="h6" gutterBottom>
                                {config.name}
                              </Typography>
                              <Chip
                                label={connection.status}
                                color={getStatusColor(connection.status) as any}
                                size="small"
                                icon={getStatusIcon(connection.status)}
                              />
                            </Box>
                          </Box>
                          
                          <Stack direction="row" spacing={1}>
                            <IconButton
                              size="small"
                              onClick={() => syncPlatformMutation.mutate(connection.id)}
                              disabled={syncPlatformMutation.isPending}
                            >
                              <SyncIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() => handleOpenSettings(connection)}
                            >
                              <SettingsIcon />
                            </IconButton>
                          </Stack>
                        </Box>
                        
                        {connection.accountName && (
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Account: {connection.accountName}
                          </Typography>
                        )}
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                              Campaigns
                            </Typography>
                            <Typography variant="h6">
                              {connection.metrics.campaigns.toLocaleString()}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                              Spend
                            </Typography>
                            <Typography variant="h6">
                              {formatCurrency(connection.metrics.spend)}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                              Impressions
                            </Typography>
                            <Typography variant="body1">
                              {connection.metrics.impressions.toLocaleString()}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                              Clicks
                            </Typography>
                            <Typography variant="body1">
                              {connection.metrics.clicks.toLocaleString()}
                            </Typography>
                          </Grid>
                        </Grid>
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="caption" color="text.secondary">
                            Last sync: {connection.lastSync ? formatDistanceToNow(new Date(connection.lastSync), { addSuffix: true }) : 'Never'}
                          </Typography>
                          
                          <Button
                            size="small"
                            color="error"
                            onClick={() => handleDisconnectPlatform(connection)}
                          >
                            Disconnect
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          ) : (
            <Alert severity="info">
              No platforms connected yet. Add your first connection to get started.
            </Alert>
          )}
        </Box>
      </Paper>

      {/* Available Platforms */}
      {availablePlatforms.length > 0 && (
        <Paper>
          <Box sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Available Platforms ({availablePlatforms.length})
            </Typography>
            
            <Grid container spacing={3}>
              {availablePlatforms.map((platform) => {
                const config = PLATFORM_CONFIGS[platform as keyof typeof PLATFORM_CONFIGS];
                return (
                  <Grid item xs={12} md={6} lg={4} key={platform}>
                    <Card sx={{ height: '100%' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <Avatar
                            sx={{ 
                              bgcolor: config.color, 
                              mr: 2,
                              width: 48,
                              height: 48,
                              fontSize: '1.5rem'
                            }}
                          >
                            {config.icon}
                          </Avatar>
                          <Typography variant="h6">
                            {config.name}
                          </Typography>
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {config.description}
                        </Typography>
                        
                        <Typography variant="subtitle2" gutterBottom>
                          Features:
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
                          {config.features.map((feature) => (
                            <Chip
                              key={feature}
                              label={feature}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Stack>
                        
                        <Button
                          variant="contained"
                          fullWidth
                          startIcon={<LinkIcon />}
                          onClick={() => handleConnectPlatform(platform as keyof typeof PLATFORM_CONFIGS)}
                        >
                          Connect
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        </Paper>
      )}

      {/* Connection Dialog */}
      <Dialog open={connectionDialogOpen} onClose={() => setConnectionDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedPlatform ? `Connect ${PLATFORM_CONFIGS[selectedPlatform].name}` : 'Add Platform Connection'}
        </DialogTitle>
        <DialogContent>
          {selectedPlatform ? (
            <Box>
              <Alert severity="info" sx={{ mb: 3 }}>
                Follow the steps below to connect your {PLATFORM_CONFIGS[selectedPlatform].name} account.
              </Alert>
              
              <Stepper activeStep={activeStep} orientation="vertical">
                {connectionSteps.map((step, index) => (
                  <Step key={step.id}>
                    <StepLabel
                      error={!!step.error}
                      completed={step.completed}
                    >
                      {step.label}
                    </StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {step.description}
                      </Typography>
                      
                      {step.error && (
                        <Alert severity="error" sx={{ mb: 2 }}>
                          {step.error}
                        </Alert>
                      )}
                      
                      <Box sx={{ mb: 2 }}>
                        <Button
                          variant="contained"
                          onClick={() => {
                            // Simulate step completion
                            const updatedSteps = [...connectionSteps];
                            updatedSteps[index].completed = true;
                            setConnectionSteps(updatedSteps);
                            
                            if (index < connectionSteps.length - 1) {
                              setActiveStep(index + 1);
                            } else {
                              // All steps completed, connect platform
                              connectPlatformMutation.mutate({
                                platform: selectedPlatform,
                                credentials: {}
                              });
                            }
                          }}
                          sx={{ mt: 1, mr: 1 }}
                        >
                          {index === connectionSteps.length - 1 ? 'Complete' : 'Continue'}
                        </Button>
                        <Button
                          disabled={index === 0}
                          onClick={() => setActiveStep(index - 1)}
                          sx={{ mt: 1, mr: 1 }}
                        >
                          Back
                        </Button>
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </Box>
          ) : (
            <Box>
              <Typography variant="body1" paragraph>
                Select a platform to connect:
              </Typography>
              
              <List>
                {availablePlatforms.map((platform) => {
                  const config = PLATFORM_CONFIGS[platform as keyof typeof PLATFORM_CONFIGS];
                  return (
                    <ListItem
                      key={platform}
                      button
                      onClick={() => handleConnectPlatform(platform as keyof typeof PLATFORM_CONFIGS)}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: config.color }}>
                          {config.icon}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={config.name}
                        secondary={config.description}
                      />
                    </ListItem>
                  );
                })}
              </List>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConnectionDialogOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={settingsDialogOpen} onClose={() => setSettingsDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Connection Settings
        </DialogTitle>
        <DialogContent>
          {selectedConnection && (
            <Stack spacing={3} sx={{ mt: 1 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={selectedConnection.settings.autoSync}
                    onChange={(e) => {
                      setSelectedConnection({
                        ...selectedConnection,
                        settings: {
                          ...selectedConnection.settings,
                          autoSync: e.target.checked
                        }
                      });
                    }}
                  />
                }
                label="Auto Sync"
              />
              
              <FormControl fullWidth>
                <InputLabel>Sync Frequency</InputLabel>
                <Select
                  value={selectedConnection.syncFrequency}
                  label="Sync Frequency"
                  onChange={(e) => {
                    setSelectedConnection({
                      ...selectedConnection,
                      syncFrequency: e.target.value as any
                    });
                  }}
                >
                  <MenuItem value="real_time">Real Time</MenuItem>
                  <MenuItem value="hourly">Hourly</MenuItem>
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                </Select>
              </FormControl>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={selectedConnection.settings.syncCampaigns}
                    onChange={(e) => {
                      setSelectedConnection({
                        ...selectedConnection,
                        settings: {
                          ...selectedConnection.settings,
                          syncCampaigns: e.target.checked
                        }
                      });
                    }}
                  />
                }
                label="Sync Campaigns"
              />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={selectedConnection.settings.syncAudiences}
                    onChange={(e) => {
                      setSelectedConnection({
                        ...selectedConnection,
                        settings: {
                          ...selectedConnection.settings,
                          syncAudiences: e.target.checked
                        }
                      });
                    }}
                  />
                }
                label="Sync Audiences"
              />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={selectedConnection.settings.syncConversions}
                    onChange={(e) => {
                      setSelectedConnection({
                        ...selectedConnection,
                        settings: {
                          ...selectedConnection.settings,
                          syncConversions: e.target.checked
                        }
                      });
                    }}
                  />
                }
                label="Sync Conversions"
              />
              
              <TextField
                fullWidth
                label="Webhook URL"
                value={selectedConnection.settings.webhookUrl || ''}
                onChange={(e) => {
                  setSelectedConnection({
                    ...selectedConnection,
                    settings: {
                      ...selectedConnection.settings,
                      webhookUrl: e.target.value
                    }
                  });
                }}
                placeholder="https://your-domain.com/webhook"
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              if (selectedConnection) {
                updateSettingsMutation.mutate({
                  id: selectedConnection.id,
                  settings: selectedConnection.settings
                });
              }
            }}
          >
            Save Settings
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PlatformConnections;