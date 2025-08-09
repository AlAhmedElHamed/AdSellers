import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Divider,
  Stack,
  Alert,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  PhoneAndroid as PushIcon,
  Webhook as WebhookIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Edit as EditIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  Settings as SettingsIcon,
  Schedule as ScheduleIcon,
  Group as GroupIcon,
  Campaign as CampaignIcon,
  Analytics as AnalyticsIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  VolumeOff as MuteIcon,
  VolumeUp as UnmuteIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { format } from 'date-fns';

// Types
interface NotificationSettings {
  email: {
    enabled: boolean;
    frequency: 'immediate' | 'hourly' | 'daily' | 'weekly';
    categories: {
      campaigns: boolean;
      performance: boolean;
      billing: boolean;
      security: boolean;
      system: boolean;
      marketing: boolean;
    };
    quietHours: {
      enabled: boolean;
      startTime: string;
      endTime: string;
      timezone: string;
    };
  };
  push: {
    enabled: boolean;
    categories: {
      campaigns: boolean;
      performance: boolean;
      billing: boolean;
      security: boolean;
      system: boolean;
    };
    quietHours: {
      enabled: boolean;
      startTime: string;
      endTime: string;
    };
  };
  sms: {
    enabled: boolean;
    phoneNumber: string;
    categories: {
      critical: boolean;
      security: boolean;
      billing: boolean;
    };
  };
  webhooks: {
    enabled: boolean;
    endpoints: Array<{
      id: string;
      name: string;
      url: string;
      events: string[];
      secret: string;
      active: boolean;
      lastTriggered?: Date;
      successRate: number;
    }>;
  };
  preferences: {
    language: string;
    timezone: string;
    digestFrequency: 'daily' | 'weekly' | 'monthly' | 'never';
    groupSimilar: boolean;
    includeMetrics: boolean;
    customFilters: Array<{
      id: string;
      name: string;
      conditions: any[];
      actions: string[];
    }>;
  };
}

interface NotificationTemplate {
  id: string;
  name: string;
  type: 'email' | 'push' | 'sms' | 'webhook';
  category: string;
  subject: string;
  content: string;
  variables: string[];
  active: boolean;
}

interface NotificationHistory {
  id: string;
  type: 'email' | 'push' | 'sms' | 'webhook';
  recipient: string;
  subject: string;
  status: 'sent' | 'delivered' | 'failed' | 'pending';
  timestamp: Date;
  category: string;
  retryCount: number;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

// Validation schemas
const notificationSettingsSchema = z.object({
  emailEnabled: z.boolean(),
  emailFrequency: z.enum(['immediate', 'hourly', 'daily', 'weekly']),
  pushEnabled: z.boolean(),
  smsEnabled: z.boolean(),
  phoneNumber: z.string().optional(),
  language: z.string(),
  timezone: z.string(),
  digestFrequency: z.enum(['daily', 'weekly', 'monthly', 'never']),
  groupSimilar: z.boolean(),
  includeMetrics: z.boolean(),
});

type NotificationSettingsData = z.infer<typeof notificationSettingsSchema>;

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index} style={{ width: '100%' }}>
      {value === index && children}
    </div>
  );
};

const categoryIcons = {
  campaigns: CampaignIcon,
  performance: AnalyticsIcon,
  billing: EmailIcon,
  security: SecurityIcon,
  system: SettingsIcon,
  marketing: NotificationsIcon,
  critical: WarningIcon,
};

const statusColors = {
  sent: 'info',
  delivered: 'success',
  failed: 'error',
  pending: 'warning',
} as const;

export const NotificationSettings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [editingSettings, setEditingSettings] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [webhookDialogOpen, setWebhookDialogOpen] = useState(false);
  const [testNotificationDialogOpen, setTestNotificationDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);

  const queryClient = useQueryClient();

  // Form setup
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NotificationSettingsData>({
    resolver: zodResolver(notificationSettingsSchema),
  });

  // Mock data - replace with actual API calls
  const { data: settings, isLoading } = useQuery({
    queryKey: ['notificationSettings'],
    queryFn: async (): Promise<NotificationSettings> => {
      // Mock API call
      return {
        email: {
          enabled: true,
          frequency: 'daily',
          categories: {
            campaigns: true,
            performance: true,
            billing: true,
            security: true,
            system: false,
            marketing: false,
          },
          quietHours: {
            enabled: true,
            startTime: '22:00',
            endTime: '08:00',
            timezone: 'America/New_York',
          },
        },
        push: {
          enabled: true,
          categories: {
            campaigns: true,
            performance: false,
            billing: true,
            security: true,
            system: false,
          },
          quietHours: {
            enabled: true,
            startTime: '22:00',
            endTime: '08:00',
          },
        },
        sms: {
          enabled: false,
          phoneNumber: '+1 (555) 123-4567',
          categories: {
            critical: true,
            security: true,
            billing: false,
          },
        },
        webhooks: {
          enabled: true,
          endpoints: [
            {
              id: '1',
              name: 'Campaign Alerts',
              url: 'https://api.example.com/webhooks/campaigns',
              events: ['campaign.created', 'campaign.paused', 'campaign.budget_exceeded'],
              secret: 'webhook_secret_123',
              active: true,
              lastTriggered: new Date('2024-01-15T10:30:00'),
              successRate: 98.5,
            },
            {
              id: '2',
              name: 'Performance Monitoring',
              url: 'https://monitoring.example.com/webhooks',
              events: ['performance.threshold_exceeded', 'performance.anomaly_detected'],
              secret: 'webhook_secret_456',
              active: true,
              lastTriggered: new Date('2024-01-14T15:45:00'),
              successRate: 95.2,
            },
          ],
        },
        preferences: {
          language: 'en',
          timezone: 'America/New_York',
          digestFrequency: 'daily',
          groupSimilar: true,
          includeMetrics: true,
          customFilters: [
            {
              id: '1',
              name: 'High Priority Campaigns',
              conditions: [{ field: 'budget', operator: '>', value: 10000 }],
              actions: ['email', 'push'],
            },
          ],
        },
      };
    },
  });

  const { data: templates = [] } = useQuery({
    queryKey: ['notificationTemplates'],
    queryFn: async (): Promise<NotificationTemplate[]> => {
      return [
        {
          id: '1',
          name: 'Campaign Budget Alert',
          type: 'email',
          category: 'campaigns',
          subject: 'Campaign Budget Alert: {{campaign_name}}',
          content: 'Your campaign "{{campaign_name}}" has reached {{budget_percentage}}% of its budget.',
          variables: ['campaign_name', 'budget_percentage', 'remaining_budget'],
          active: true,
        },
        {
          id: '2',
          name: 'Performance Threshold',
          type: 'push',
          category: 'performance',
          subject: 'Performance Alert',
          content: 'Campaign performance has exceeded threshold',
          variables: ['campaign_name', 'metric_name', 'threshold_value'],
          active: true,
        },
      ];
    },
  });

  const { data: history = [] } = useQuery({
    queryKey: ['notificationHistory'],
    queryFn: async (): Promise<NotificationHistory[]> => {
      return [
        {
          id: '1',
          type: 'email',
          recipient: 'john.doe@example.com',
          subject: 'Campaign Budget Alert: Summer Sale',
          status: 'delivered',
          timestamp: new Date('2024-01-15T10:30:00'),
          category: 'campaigns',
          retryCount: 0,
        },
        {
          id: '2',
          type: 'push',
          recipient: 'john.doe@example.com',
          subject: 'Performance Alert',
          status: 'delivered',
          timestamp: new Date('2024-01-15T09:15:00'),
          category: 'performance',
          retryCount: 0,
        },
        {
          id: '3',
          type: 'webhook',
          recipient: 'https://api.example.com/webhooks/campaigns',
          subject: 'Campaign Created',
          status: 'failed',
          timestamp: new Date('2024-01-14T16:20:00'),
          category: 'campaigns',
          retryCount: 3,
        },
      ];
    },
  });

  // Set form defaults when data loads
  React.useEffect(() => {
    if (settings) {
      reset({
        emailEnabled: settings.email.enabled,
        emailFrequency: settings.email.frequency,
        pushEnabled: settings.push.enabled,
        smsEnabled: settings.sms.enabled,
        phoneNumber: settings.sms.phoneNumber,
        language: settings.preferences.language,
        timezone: settings.preferences.timezone,
        digestFrequency: settings.preferences.digestFrequency,
        groupSimilar: settings.preferences.groupSimilar,
        includeMetrics: settings.preferences.includeMetrics,
      });
    }
  }, [settings, reset]);

  // Mutations
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: NotificationSettingsData) => {
      // Mock API call
      console.log('Updating notification settings:', data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationSettings'] });
      toast.success('Notification settings updated successfully');
      setEditingSettings(false);
    },
    onError: () => {
      toast.error('Failed to update notification settings');
    },
  });

  const testNotificationMutation = useMutation({
    mutationFn: async ({ type, recipient }: { type: string; recipient: string }) => {
      // Mock API call
      console.log('Sending test notification:', type, recipient);
      return true;
    },
    onSuccess: () => {
      toast.success('Test notification sent successfully');
      setTestNotificationDialogOpen(false);
    },
    onError: () => {
      toast.error('Failed to send test notification');
    },
  });

  const toggleCategoryMutation = useMutation({
    mutationFn: async ({ type, category, enabled }: { type: string; category: string; enabled: boolean }) => {
      // Mock API call
      console.log('Toggling category:', type, category, enabled);
      return { type, category, enabled };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationSettings'] });
      toast.success('Category setting updated');
    },
    onError: () => {
      toast.error('Failed to update category setting');
    },
  });

  // Event handlers
  const handleSettingsSubmit = (data: NotificationSettingsData) => {
    updateSettingsMutation.mutate(data);
  };

  const handleCategoryToggle = (type: string, category: string, enabled: boolean) => {
    toggleCategoryMutation.mutate({ type, category, enabled });
  };

  const handleTestNotification = (type: string, recipient: string) => {
    testNotificationMutation.mutate({ type, recipient });
  };

  if (isLoading) {
    return <Box sx={{ p: 3 }}>Loading...</Box>;
  }

  if (!settings) {
    return <Box sx={{ p: 3 }}>Notification settings not found</Box>;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Notification Settings
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            startIcon={<NotificationsIcon />}
            onClick={() => setTestNotificationDialogOpen(true)}
          >
            Test Notifications
          </Button>
        </Stack>
      </Box>

      {/* Quick Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <EmailIcon color="primary" />
                <Box>
                  <Typography variant="h6">
                    {settings.email.enabled ? 'Enabled' : 'Disabled'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Email Notifications
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PushIcon color="primary" />
                <Box>
                  <Typography variant="h6">
                    {settings.push.enabled ? 'Enabled' : 'Disabled'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Push Notifications
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <SmsIcon color="primary" />
                <Box>
                  <Typography variant="h6">
                    {settings.sms.enabled ? 'Enabled' : 'Disabled'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    SMS Notifications
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <WebhookIcon color="primary" />
                <Box>
                  <Typography variant="h6">
                    {settings.webhooks.endpoints.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Active Webhooks
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 2 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab icon={<SettingsIcon />} label="General" />
          <Tab icon={<EmailIcon />} label="Email" />
          <Tab icon={<PushIcon />} label="Push" />
          <Tab icon={<SmsIcon />} label="SMS" />
          <Tab icon={<WebhookIcon />} label="Webhooks" />
          <Tab icon={<NotificationsIcon />} label="History" />
        </Tabs>
      </Paper>

      {/* General Tab */}
      <TabPanel value={tabValue} index={0}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">General Notification Settings</Typography>
              {!editingSettings ? (
                <Button
                  startIcon={<EditIcon />}
                  onClick={() => setEditingSettings(true)}
                >
                  Edit
                </Button>
              ) : (
                <Stack direction="row" spacing={1}>
                  <Button
                    startIcon={<CancelIcon />}
                    onClick={() => {
                      setEditingSettings(false);
                      reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSubmit(handleSettingsSubmit)}
                    disabled={isSubmitting}
                  >
                    Save
                  </Button>
                </Stack>
              )}
            </Box>

            <form onSubmit={handleSubmit(handleSettingsSubmit)}>
              <Grid container spacing={3}>
                {/* Global Settings */}
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    Global Settings
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="language"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingSettings}>
                        <InputLabel>Language</InputLabel>
                        <Select {...field}>
                          <MenuItem value="en">English</MenuItem>
                          <MenuItem value="es">Spanish</MenuItem>
                          <MenuItem value="fr">French</MenuItem>
                          <MenuItem value="de">German</MenuItem>
                          <MenuItem value="ja">Japanese</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="timezone"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingSettings}>
                        <InputLabel>Timezone</InputLabel>
                        <Select {...field}>
                          <MenuItem value="America/New_York">Eastern Time</MenuItem>
                          <MenuItem value="America/Chicago">Central Time</MenuItem>
                          <MenuItem value="America/Denver">Mountain Time</MenuItem>
                          <MenuItem value="America/Los_Angeles">Pacific Time</MenuItem>
                          <MenuItem value="Europe/London">London</MenuItem>
                          <MenuItem value="Europe/Paris">Paris</MenuItem>
                          <MenuItem value="Asia/Tokyo">Tokyo</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>

                {/* Digest Settings */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>
                    Digest Settings
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="digestFrequency"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingSettings}>
                        <InputLabel>Digest Frequency</InputLabel>
                        <Select {...field}>
                          <MenuItem value="daily">Daily</MenuItem>
                          <MenuItem value="weekly">Weekly</MenuItem>
                          <MenuItem value="monthly">Monthly</MenuItem>
                          <MenuItem value="never">Never</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Stack spacing={1}>
                    <Controller
                      name="groupSimilar"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              disabled={!editingSettings}
                            />
                          }
                          label="Group similar notifications"
                        />
                      )}
                    />
                    <Controller
                      name="includeMetrics"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              disabled={!editingSettings}
                            />
                          }
                          label="Include performance metrics in notifications"
                        />
                      )}
                    />
                  </Stack>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Email Tab */}
      <TabPanel value={tabValue} index={1}>
        <Stack spacing={3}>
          {/* Email Settings */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Email Notifications</Typography>
                <Controller
                  name="emailEnabled"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      {...field}
                      checked={field.value}
                      onChange={(e) => {
                        field.onChange(e.target.checked);
                        handleCategoryToggle('email', 'enabled', e.target.checked);
                      }}
                    />
                  )}
                />
              </Box>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="emailFrequency"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!settings.email.enabled}>
                        <InputLabel>Email Frequency</InputLabel>
                        <Select {...field}>
                          <MenuItem value="immediate">Immediate</MenuItem>
                          <MenuItem value="hourly">Hourly</MenuItem>
                          <MenuItem value="daily">Daily</MenuItem>
                          <MenuItem value="weekly">Weekly</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>

                {/* Email Categories */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom>
                    Email Categories
                  </Typography>
                  <Grid container spacing={2}>
                    {Object.entries(settings.email.categories).map(([category, enabled]) => {
                      const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || NotificationsIcon;
                      return (
                        <Grid item xs={12} sm={6} md={4} key={category}>
                          <Card variant="outlined">
                            <CardContent sx={{ p: 2 }}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <IconComponent fontSize="small" />
                                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                    {category}
                                  </Typography>
                                </Box>
                                <Switch
                                  checked={enabled}
                                  size="small"
                                  onChange={(e) => handleCategoryToggle('email', category, e.target.checked)}
                                  disabled={!settings.email.enabled}
                                />
                              </Box>
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Grid>

                {/* Quiet Hours */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Quiet Hours
                  </Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.email.quietHours.enabled}
                        onChange={(e) => console.log('Toggle quiet hours:', e.target.checked)}
                        disabled={!settings.email.enabled}
                      />
                    }
                    label="Enable quiet hours"
                  />
                  {settings.email.quietHours.enabled && (
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          label="Start Time"
                          type="time"
                          value={settings.email.quietHours.startTime}
                          size="small"
                          disabled={!settings.email.enabled}
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          label="End Time"
                          type="time"
                          value={settings.email.quietHours.endTime}
                          size="small"
                          disabled={!settings.email.enabled}
                        />
                      </Grid>
                    </Grid>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>

      {/* Push Tab */}
      <TabPanel value={tabValue} index={2}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Push Notifications</Typography>
              <Controller
                name="pushEnabled"
                control={control}
                render={({ field }) => (
                  <Switch
                    {...field}
                    checked={field.value}
                    onChange={(e) => {
                      field.onChange(e.target.checked);
                      handleCategoryToggle('push', 'enabled', e.target.checked);
                    }}
                  />
                )}
              />
            </Box>

            <Grid container spacing={3}>
              {/* Push Categories */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  Push Categories
                </Typography>
                <Grid container spacing={2}>
                  {Object.entries(settings.push.categories).map(([category, enabled]) => {
                    const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || NotificationsIcon;
                    return (
                      <Grid item xs={12} sm={6} md={4} key={category}>
                        <Card variant="outlined">
                          <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <IconComponent fontSize="small" />
                                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                  {category}
                                </Typography>
                              </Box>
                              <Switch
                                checked={enabled}
                                size="small"
                                onChange={(e) => handleCategoryToggle('push', category, e.target.checked)}
                                disabled={!settings.push.enabled}
                              />
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              </Grid>

              {/* Push Quiet Hours */}
              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" gutterBottom>
                  Quiet Hours
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.push.quietHours.enabled}
                      onChange={(e) => console.log('Toggle push quiet hours:', e.target.checked)}
                      disabled={!settings.push.enabled}
                    />
                  }
                  label="Enable quiet hours for push notifications"
                />
                {settings.push.quietHours.enabled && (
                  <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="Start Time"
                        type="time"
                        value={settings.push.quietHours.startTime}
                        size="small"
                        disabled={!settings.push.enabled}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        fullWidth
                        label="End Time"
                        type="time"
                        value={settings.push.quietHours.endTime}
                        size="small"
                        disabled={!settings.push.enabled}
                      />
                    </Grid>
                  </Grid>
                )}
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </TabPanel>

      {/* SMS Tab */}
      <TabPanel value={tabValue} index={3}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">SMS Notifications</Typography>
              <Controller
                name="smsEnabled"
                control={control}
                render={({ field }) => (
                  <Switch
                    {...field}
                    checked={field.value}
                    onChange={(e) => {
                      field.onChange(e.target.checked);
                      handleCategoryToggle('sms', 'enabled', e.target.checked);
                    }}
                  />
                )}
              />
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="phoneNumber"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Phone Number"
                      placeholder="+1 (555) 123-4567"
                      disabled={!settings.sms.enabled}
                    />
                  )}
                />
              </Grid>

              {/* SMS Categories */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  SMS Categories (Critical notifications only)
                </Typography>
                <Grid container spacing={2}>
                  {Object.entries(settings.sms.categories).map(([category, enabled]) => {
                    const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || NotificationsIcon;
                    return (
                      <Grid item xs={12} sm={6} md={4} key={category}>
                        <Card variant="outlined">
                          <CardContent sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <IconComponent fontSize="small" />
                                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                  {category}
                                </Typography>
                              </Box>
                              <Switch
                                checked={enabled}
                                size="small"
                                onChange={(e) => handleCategoryToggle('sms', category, e.target.checked)}
                                disabled={!settings.sms.enabled}
                              />
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Alert severity="info">
                  SMS notifications are limited to critical alerts only to minimize costs and avoid spam.
                </Alert>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Webhooks Tab */}
      <TabPanel value={tabValue} index={4}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Webhook Endpoints</Typography>
              <Button
                startIcon={<AddIcon />}
                onClick={() => setWebhookDialogOpen(true)}
              >
                Add Webhook
              </Button>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>URL</TableCell>
                    <TableCell>Events</TableCell>
                    <TableCell>Success Rate</TableCell>
                    <TableCell>Last Triggered</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {settings.webhooks.endpoints.map((webhook) => (
                    <TableRow key={webhook.id}>
                      <TableCell>{webhook.name}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {webhook.url}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap">
                          {webhook.events.slice(0, 2).map((event) => (
                            <Chip key={event} label={event} size="small" />
                          ))}
                          {webhook.events.length > 2 && (
                            <Chip label={`+${webhook.events.length - 2} more`} size="small" variant="outlined" />
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2">{webhook.successRate}%</Typography>
                          <Chip
                            label={webhook.successRate >= 95 ? 'Good' : webhook.successRate >= 85 ? 'Fair' : 'Poor'}
                            color={webhook.successRate >= 95 ? 'success' : webhook.successRate >= 85 ? 'warning' : 'error'}
                            size="small"
                          />
                        </Box>
                      </TableCell>
                      <TableCell>
                        {webhook.lastTriggered ? format(webhook.lastTriggered, 'MMM dd, HH:mm') : 'Never'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={webhook.active ? 'Active' : 'Inactive'}
                          color={webhook.active ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.5}>
                          <IconButton size="small">
                            <EditIcon />
                          </IconButton>
                          <IconButton size="small">
                            <DeleteIcon />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </TabPanel>

      {/* History Tab */}
      <TabPanel value={tabValue} index={5}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Notification History
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Type</TableCell>
                    <TableCell>Recipient</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Retries</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {history.map((notification) => (
                    <TableRow key={notification.id}>
                      <TableCell>
                        <Chip
                          label={notification.type.toUpperCase()}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {notification.recipient}
                        </Typography>
                      </TableCell>
                      <TableCell>{notification.subject}</TableCell>
                      <TableCell>
                        <Chip
                          label={notification.category}
                          size="small"
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={notification.status}
                          color={statusColors[notification.status]}
                          size="small"
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </TableCell>
                      <TableCell>
                        {format(notification.timestamp, 'MMM dd, yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        {notification.retryCount > 0 ? (
                          <Badge badgeContent={notification.retryCount} color="error">
                            <Typography variant="body2">Retried</Typography>
                          </Badge>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Test Notification Dialog */}
      <Dialog
        open={testNotificationDialogOpen}
        onClose={() => setTestNotificationDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Send Test Notification</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Notification Type</InputLabel>
                <Select defaultValue="email">
                  <MenuItem value="email">Email</MenuItem>
                  <MenuItem value="push">Push Notification</MenuItem>
                  <MenuItem value="sms">SMS</MenuItem>
                  <MenuItem value="webhook">Webhook</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Recipient"
                placeholder="email@example.com or webhook URL"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Test Message"
                multiline
                rows={3}
                defaultValue="This is a test notification from AdSellers."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTestNotificationDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => handleTestNotification('email', 'test@example.com')}
            disabled={testNotificationMutation.isPending}
          >
            {testNotificationMutation.isPending ? 'Sending...' : 'Send Test'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NotificationSettings;