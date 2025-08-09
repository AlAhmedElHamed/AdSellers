import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Business as BusinessIcon,
  Language as LanguageIcon,
  Palette as ThemeIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Edit as EditIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
  Webhook as WebhookIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

// Types
interface ApplicationSettings {
  general: {
    companyName: string;
    companyLogo?: string;
    timezone: string;
    language: string;
    currency: string;
    dateFormat: string;
    timeFormat: '12h' | '24h';
    theme: 'light' | 'dark' | 'auto';
    maintenanceMode: boolean;
    maintenanceMessage: string;
  };
  security: {
    passwordPolicy: {
      minLength: number;
      requireUppercase: boolean;
      requireLowercase: boolean;
      requireNumbers: boolean;
      requireSpecialChars: boolean;
      expirationDays: number;
    };
    sessionTimeout: number;
    maxLoginAttempts: number;
    lockoutDuration: number;
    twoFactorRequired: boolean;
    ipWhitelist: string[];
    allowedDomains: string[];
  };
  notifications: {
    email: {
      enabled: boolean;
      smtpHost: string;
      smtpPort: number;
      smtpUser: string;
      smtpPassword: string;
      fromEmail: string;
      fromName: string;
      encryption: 'none' | 'tls' | 'ssl';
    };
    sms: {
      enabled: boolean;
      provider: 'twilio' | 'aws' | 'custom';
      apiKey: string;
      apiSecret: string;
      fromNumber: string;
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
      }>;
    };
  };
  integrations: {
    analytics: {
      googleAnalytics: {
        enabled: boolean;
        trackingId: string;
      };
      mixpanel: {
        enabled: boolean;
        projectToken: string;
      };
    };
    advertising: {
      meta: {
        enabled: boolean;
        appId: string;
        appSecret: string;
      };
      google: {
        enabled: boolean;
        clientId: string;
        clientSecret: string;
      };
      tiktok: {
        enabled: boolean;
        appId: string;
        appSecret: string;
      };
    };
  };
  billing: {
    currency: string;
    taxRate: number;
    invoicePrefix: string;
    paymentMethods: string[];
    autoCharge: boolean;
    billingCycle: 'monthly' | 'quarterly' | 'yearly';
  };
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

// Validation schemas
const generalSettingsSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),
  timezone: z.string(),
  language: z.string(),
  currency: z.string(),
  dateFormat: z.string(),
  timeFormat: z.enum(['12h', '24h']),
  theme: z.enum(['light', 'dark', 'auto']),
  maintenanceMode: z.boolean(),
  maintenanceMessage: z.string(),
});

const securitySettingsSchema = z.object({
  minLength: z.number().min(6).max(32),
  requireUppercase: z.boolean(),
  requireLowercase: z.boolean(),
  requireNumbers: z.boolean(),
  requireSpecialChars: z.boolean(),
  expirationDays: z.number().min(0),
  sessionTimeout: z.number().min(5).max(1440),
  maxLoginAttempts: z.number().min(1).max(10),
  lockoutDuration: z.number().min(1),
  twoFactorRequired: z.boolean(),
});

const emailSettingsSchema = z.object({
  enabled: z.boolean(),
  smtpHost: z.string(),
  smtpPort: z.number().min(1).max(65535),
  smtpUser: z.string(),
  smtpPassword: z.string(),
  fromEmail: z.string().email(),
  fromName: z.string(),
  encryption: z.enum(['none', 'tls', 'ssl']),
});

type GeneralSettingsData = z.infer<typeof generalSettingsSchema>;
type SecuritySettingsData = z.infer<typeof securitySettingsSchema>;
type EmailSettingsData = z.infer<typeof emailSettingsSchema>;

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index} style={{ width: '100%' }}>
      {value === index && children}
    </div>
  );
};

export const ApplicationSettings: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [editingGeneral, setEditingGeneral] = useState(false);
  const [editingSecurity, setEditingSecurity] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [webhookDialogOpen, setWebhookDialogOpen] = useState(false);
  const [ipWhitelistDialogOpen, setIpWhitelistDialogOpen] = useState(false);
  const [newIpAddress, setNewIpAddress] = useState('');

  const queryClient = useQueryClient();

  // Form setup
  const generalForm = useForm<GeneralSettingsData>({
    resolver: zodResolver(generalSettingsSchema),
  });

  const securityForm = useForm<SecuritySettingsData>({
    resolver: zodResolver(securitySettingsSchema),
  });

  const emailForm = useForm<EmailSettingsData>({
    resolver: zodResolver(emailSettingsSchema),
  });

  // Mock data - replace with actual API calls
  const { data: settings, isLoading } = useQuery({
    queryKey: ['applicationSettings'],
    queryFn: async (): Promise<ApplicationSettings> => {
      // Mock API call
      return {
        general: {
          companyName: 'AdSellers Inc.',
          timezone: 'America/New_York',
          language: 'en',
          currency: 'USD',
          dateFormat: 'MM/dd/yyyy',
          timeFormat: '12h',
          theme: 'light',
          maintenanceMode: false,
          maintenanceMessage: 'We are currently performing scheduled maintenance.',
        },
        security: {
          passwordPolicy: {
            minLength: 8,
            requireUppercase: true,
            requireLowercase: true,
            requireNumbers: true,
            requireSpecialChars: false,
            expirationDays: 90,
          },
          sessionTimeout: 60,
          maxLoginAttempts: 5,
          lockoutDuration: 15,
          twoFactorRequired: false,
          ipWhitelist: ['192.168.1.0/24', '10.0.0.0/8'],
          allowedDomains: ['company.com', 'partner.com'],
        },
        notifications: {
          email: {
            enabled: true,
            smtpHost: 'smtp.gmail.com',
            smtpPort: 587,
            smtpUser: 'noreply@adsellers.com',
            smtpPassword: '••••••••',
            fromEmail: 'noreply@adsellers.com',
            fromName: 'AdSellers',
            encryption: 'tls',
          },
          sms: {
            enabled: false,
            provider: 'twilio',
            apiKey: '',
            apiSecret: '',
            fromNumber: '',
          },
          webhooks: {
            enabled: true,
            endpoints: [
              {
                id: '1',
                name: 'Campaign Updates',
                url: 'https://api.example.com/webhooks/campaigns',
                events: ['campaign.created', 'campaign.updated', 'campaign.deleted'],
                secret: 'webhook_secret_123',
                active: true,
              },
            ],
          },
        },
        integrations: {
          analytics: {
            googleAnalytics: {
              enabled: true,
              trackingId: 'GA-XXXXXXXXX',
            },
            mixpanel: {
              enabled: false,
              projectToken: '',
            },
          },
          advertising: {
            meta: {
              enabled: true,
              appId: 'META_APP_ID',
              appSecret: '••••••••',
            },
            google: {
              enabled: true,
              clientId: 'GOOGLE_CLIENT_ID',
              clientSecret: '••••••••',
            },
            tiktok: {
              enabled: false,
              appId: '',
              appSecret: '',
            },
          },
        },
        billing: {
          currency: 'USD',
          taxRate: 8.5,
          invoicePrefix: 'INV-',
          paymentMethods: ['credit_card', 'bank_transfer'],
          autoCharge: true,
          billingCycle: 'monthly',
        },
      };
    },
  });

  // Set form defaults when data loads
  React.useEffect(() => {
    if (settings) {
      generalForm.reset({
        companyName: settings.general.companyName,
        timezone: settings.general.timezone,
        language: settings.general.language,
        currency: settings.general.currency,
        dateFormat: settings.general.dateFormat,
        timeFormat: settings.general.timeFormat,
        theme: settings.general.theme,
        maintenanceMode: settings.general.maintenanceMode,
        maintenanceMessage: settings.general.maintenanceMessage,
      });

      securityForm.reset({
        ...settings.security.passwordPolicy,
        sessionTimeout: settings.security.sessionTimeout,
        maxLoginAttempts: settings.security.maxLoginAttempts,
        lockoutDuration: settings.security.lockoutDuration,
        twoFactorRequired: settings.security.twoFactorRequired,
      });

      emailForm.reset(settings.notifications.email);
    }
  }, [settings, generalForm, securityForm, emailForm]);

  // Mutations
  const updateGeneralMutation = useMutation({
    mutationFn: async (data: GeneralSettingsData) => {
      // Mock API call
      console.log('Updating general settings:', data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicationSettings'] });
      toast.success('General settings updated successfully');
      setEditingGeneral(false);
    },
    onError: () => {
      toast.error('Failed to update general settings');
    },
  });

  const updateSecurityMutation = useMutation({
    mutationFn: async (data: SecuritySettingsData) => {
      // Mock API call
      console.log('Updating security settings:', data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicationSettings'] });
      toast.success('Security settings updated successfully');
      setEditingSecurity(false);
    },
    onError: () => {
      toast.error('Failed to update security settings');
    },
  });

  const updateEmailMutation = useMutation({
    mutationFn: async (data: EmailSettingsData) => {
      // Mock API call
      console.log('Updating email settings:', data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applicationSettings'] });
      toast.success('Email settings updated successfully');
      setEditingEmail(false);
    },
    onError: () => {
      toast.error('Failed to update email settings');
    },
  });

  const testEmailMutation = useMutation({
    mutationFn: async () => {
      // Mock API call
      console.log('Testing email configuration');
      return true;
    },
    onSuccess: () => {
      toast.success('Test email sent successfully');
    },
    onError: () => {
      toast.error('Failed to send test email');
    },
  });

  // Event handlers
  const handleGeneralSubmit = (data: GeneralSettingsData) => {
    updateGeneralMutation.mutate(data);
  };

  const handleSecuritySubmit = (data: SecuritySettingsData) => {
    updateSecurityMutation.mutate(data);
  };

  const handleEmailSubmit = (data: EmailSettingsData) => {
    updateEmailMutation.mutate(data);
  };

  const handleAddIpAddress = () => {
    if (newIpAddress && settings) {
      // Add IP to whitelist
      console.log('Adding IP to whitelist:', newIpAddress);
      setNewIpAddress('');
      setIpWhitelistDialogOpen(false);
      toast.success('IP address added to whitelist');
    }
  };

  const handleRemoveIpAddress = (ip: string) => {
    if (window.confirm(`Remove ${ip} from whitelist?`)) {
      console.log('Removing IP from whitelist:', ip);
      toast.success('IP address removed from whitelist');
    }
  };

  if (isLoading) {
    return <Box sx={{ p: 3 }}>Loading...</Box>;
  }

  if (!settings) {
    return <Box sx={{ p: 3 }}>Settings not found</Box>;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Application Settings
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            startIcon={<DownloadIcon />}
            onClick={() => console.log('Export settings')}
          >
            Export
          </Button>
          <Button
            startIcon={<UploadIcon />}
            onClick={() => console.log('Import settings')}
          >
            Import
          </Button>
        </Stack>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 2 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab icon={<SettingsIcon />} label="General" />
          <Tab icon={<SecurityIcon />} label="Security" />
          <Tab icon={<NotificationsIcon />} label="Notifications" />
          <Tab icon={<BusinessIcon />} label="Integrations" />
          <Tab icon={<LanguageIcon />} label="Billing" />
        </Tabs>
      </Paper>

      {/* General Tab */}
      <TabPanel value={tabValue} index={0}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">General Settings</Typography>
              {!editingGeneral ? (
                <Button
                  startIcon={<EditIcon />}
                  onClick={() => setEditingGeneral(true)}
                >
                  Edit
                </Button>
              ) : (
                <Stack direction="row" spacing={1}>
                  <Button
                    startIcon={<CancelIcon />}
                    onClick={() => {
                      setEditingGeneral(false);
                      generalForm.reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={generalForm.handleSubmit(handleGeneralSubmit)}
                    disabled={updateGeneralMutation.isPending}
                  >
                    Save
                  </Button>
                </Stack>
              )}
            </Box>

            <form onSubmit={generalForm.handleSubmit(handleGeneralSubmit)}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="companyName"
                    control={generalForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Company Name"
                        disabled={!editingGeneral}
                        error={!!generalForm.formState.errors.companyName}
                        helperText={generalForm.formState.errors.companyName?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="timezone"
                    control={generalForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingGeneral}>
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
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="language"
                    control={generalForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingGeneral}>
                        <InputLabel>Default Language</InputLabel>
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
                    name="currency"
                    control={generalForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingGeneral}>
                        <InputLabel>Default Currency</InputLabel>
                        <Select {...field}>
                          <MenuItem value="USD">USD ($)</MenuItem>
                          <MenuItem value="EUR">EUR (€)</MenuItem>
                          <MenuItem value="GBP">GBP (£)</MenuItem>
                          <MenuItem value="JPY">JPY (¥)</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="theme"
                    control={generalForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingGeneral}>
                        <InputLabel>Default Theme</InputLabel>
                        <Select {...field}>
                          <MenuItem value="light">Light</MenuItem>
                          <MenuItem value="dark">Dark</MenuItem>
                          <MenuItem value="auto">Auto</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="timeFormat"
                    control={generalForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingGeneral}>
                        <InputLabel>Time Format</InputLabel>
                        <Select {...field}>
                          <MenuItem value="12h">12 Hour</MenuItem>
                          <MenuItem value="24h">24 Hour</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>

                {/* Maintenance Mode */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>
                    Maintenance Mode
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Controller
                    name="maintenanceMode"
                    control={generalForm.control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Switch
                            {...field}
                            checked={field.value}
                            disabled={!editingGeneral}
                          />
                        }
                        label="Enable Maintenance Mode"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Controller
                    name="maintenanceMessage"
                    control={generalForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Maintenance Message"
                        multiline
                        rows={3}
                        disabled={!editingGeneral}
                        helperText="Message displayed to users during maintenance"
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Security Tab */}
      <TabPanel value={tabValue} index={1}>
        <Stack spacing={3}>
          {/* Password Policy */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">Password Policy</Typography>
                {!editingSecurity ? (
                  <Button
                    startIcon={<EditIcon />}
                    onClick={() => setEditingSecurity(true)}
                  >
                    Edit
                  </Button>
                ) : (
                  <Stack direction="row" spacing={1}>
                    <Button
                      startIcon={<CancelIcon />}
                      onClick={() => {
                        setEditingSecurity(false);
                        securityForm.reset();
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={securityForm.handleSubmit(handleSecuritySubmit)}
                      disabled={updateSecurityMutation.isPending}
                    >
                      Save
                    </Button>
                  </Stack>
                )}
              </Box>

              <form onSubmit={securityForm.handleSubmit(handleSecuritySubmit)}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="minLength"
                      control={securityForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Minimum Password Length"
                          type="number"
                          disabled={!editingSecurity}
                          error={!!securityForm.formState.errors.minLength}
                          helperText={securityForm.formState.errors.minLength?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="expirationDays"
                      control={securityForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Password Expiration (days)"
                          type="number"
                          disabled={!editingSecurity}
                          helperText="0 = never expires"
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom>
                      Password Requirements
                    </Typography>
                    <Stack spacing={1}>
                      <Controller
                        name="requireUppercase"
                        control={securityForm.control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={field.value}
                                disabled={!editingSecurity}
                              />
                            }
                            label="Require uppercase letters"
                          />
                        )}
                      />
                      <Controller
                        name="requireLowercase"
                        control={securityForm.control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={field.value}
                                disabled={!editingSecurity}
                              />
                            }
                            label="Require lowercase letters"
                          />
                        )}
                      />
                      <Controller
                        name="requireNumbers"
                        control={securityForm.control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={field.value}
                                disabled={!editingSecurity}
                              />
                            }
                            label="Require numbers"
                          />
                        )}
                      />
                      <Controller
                        name="requireSpecialChars"
                        control={securityForm.control}
                        render={({ field }) => (
                          <FormControlLabel
                            control={
                              <Switch
                                {...field}
                                checked={field.value}
                                disabled={!editingSecurity}
                              />
                            }
                            label="Require special characters"
                          />
                        )}
                      />
                    </Stack>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>

          {/* Session & Login Security */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Session & Login Security
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="sessionTimeout"
                    control={securityForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Session Timeout (minutes)"
                        type="number"
                        disabled={!editingSecurity}
                        helperText="Auto-logout after inactivity"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="maxLoginAttempts"
                    control={securityForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Max Login Attempts"
                        type="number"
                        disabled={!editingSecurity}
                        helperText="Before account lockout"
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="lockoutDuration"
                    control={securityForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Lockout Duration (minutes)"
                        type="number"
                        disabled={!editingSecurity}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="twoFactorRequired"
                    control={securityForm.control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Switch
                            {...field}
                            checked={field.value}
                            disabled={!editingSecurity}
                          />
                        }
                        label="Require Two-Factor Authentication"
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* IP Whitelist */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">IP Whitelist</Typography>
                <Button
                  startIcon={<AddIcon />}
                  onClick={() => setIpWhitelistDialogOpen(true)}
                >
                  Add IP
                </Button>
              </Box>
              <List>
                {settings.security.ipWhitelist.map((ip, index) => (
                  <ListItem key={index}>
                    <ListItemText primary={ip} />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        onClick={() => handleRemoveIpAddress(ip)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>

      {/* Notifications Tab */}
      <TabPanel value={tabValue} index={2}>
        <Stack spacing={3}>
          {/* Email Settings */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">Email Settings</Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    startIcon={<EmailIcon />}
                    onClick={() => testEmailMutation.mutate()}
                    disabled={testEmailMutation.isPending}
                  >
                    Test Email
                  </Button>
                  {!editingEmail ? (
                    <Button
                      startIcon={<EditIcon />}
                      onClick={() => setEditingEmail(true)}
                    >
                      Edit
                    </Button>
                  ) : (
                    <>
                      <Button
                        startIcon={<CancelIcon />}
                        onClick={() => {
                          setEditingEmail(false);
                          emailForm.reset();
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={<SaveIcon />}
                        onClick={emailForm.handleSubmit(handleEmailSubmit)}
                        disabled={updateEmailMutation.isPending}
                      >
                        Save
                      </Button>
                    </>
                  )}
                </Stack>
              </Box>

              <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Controller
                      name="enabled"
                      control={emailForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              disabled={!editingEmail}
                            />
                          }
                          label="Enable Email Notifications"
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="smtpHost"
                      control={emailForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="SMTP Host"
                          disabled={!editingEmail}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="smtpPort"
                      control={emailForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="SMTP Port"
                          type="number"
                          disabled={!editingEmail}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="smtpUser"
                      control={emailForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="SMTP Username"
                          disabled={!editingEmail}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="smtpPassword"
                      control={emailForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="SMTP Password"
                          type="password"
                          disabled={!editingEmail}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="fromEmail"
                      control={emailForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="From Email"
                          type="email"
                          disabled={!editingEmail}
                          error={!!emailForm.formState.errors.fromEmail}
                          helperText={emailForm.formState.errors.fromEmail?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="fromName"
                      control={emailForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="From Name"
                          disabled={!editingEmail}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="encryption"
                      control={emailForm.control}
                      render={({ field }) => (
                        <FormControl fullWidth disabled={!editingEmail}>
                          <InputLabel>Encryption</InputLabel>
                          <Select {...field}>
                            <MenuItem value="none">None</MenuItem>
                            <MenuItem value="tls">TLS</MenuItem>
                            <MenuItem value="ssl">SSL</MenuItem>
                          </Select>
                        </FormControl>
                      )}
                    />
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>

          {/* Webhooks */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Webhooks</Typography>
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
                      <TableCell>Status</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {settings.notifications.webhooks.endpoints.map((webhook) => (
                      <TableRow key={webhook.id}>
                        <TableCell>{webhook.name}</TableCell>
                        <TableCell>{webhook.url}</TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.5} flexWrap="wrap">
                            {webhook.events.map((event) => (
                              <Chip key={event} label={event} size="small" />
                            ))}
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={webhook.active ? 'Active' : 'Inactive'}
                            color={webhook.active ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton size="small">
                            <EditIcon />
                          </IconButton>
                          <IconButton size="small">
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>

      {/* Integrations Tab */}
      <TabPanel value={tabValue} index={3}>
        <Stack spacing={3}>
          {/* Analytics Integrations */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Analytics Integrations
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1">Google Analytics</Typography>
                      <Switch
                        checked={settings.integrations.analytics.googleAnalytics.enabled}
                        onChange={(e) => console.log('Toggle GA:', e.target.checked)}
                      />
                    </Box>
                    <TextField
                      fullWidth
                      label="Tracking ID"
                      value={settings.integrations.analytics.googleAnalytics.trackingId}
                      size="small"
                      disabled={!settings.integrations.analytics.googleAnalytics.enabled}
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1">Mixpanel</Typography>
                      <Switch
                        checked={settings.integrations.analytics.mixpanel.enabled}
                        onChange={(e) => console.log('Toggle Mixpanel:', e.target.checked)}
                      />
                    </Box>
                    <TextField
                      fullWidth
                      label="Project Token"
                      value={settings.integrations.analytics.mixpanel.projectToken}
                      size="small"
                      disabled={!settings.integrations.analytics.mixpanel.enabled}
                    />
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Advertising Platform Integrations */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Advertising Platform Integrations
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1">Meta (Facebook)</Typography>
                      <Chip
                        label={settings.integrations.advertising.meta.enabled ? 'Connected' : 'Disconnected'}
                        color={settings.integrations.advertising.meta.enabled ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                    <Stack spacing={2}>
                      <TextField
                        fullWidth
                        label="App ID"
                        value={settings.integrations.advertising.meta.appId}
                        size="small"
                        disabled
                      />
                      <TextField
                        fullWidth
                        label="App Secret"
                        value={settings.integrations.advertising.meta.appSecret}
                        size="small"
                        type="password"
                        disabled
                      />
                      <Button variant="outlined" size="small">
                        Reconnect
                      </Button>
                    </Stack>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1">Google Ads</Typography>
                      <Chip
                        label={settings.integrations.advertising.google.enabled ? 'Connected' : 'Disconnected'}
                        color={settings.integrations.advertising.google.enabled ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                    <Stack spacing={2}>
                      <TextField
                        fullWidth
                        label="Client ID"
                        value={settings.integrations.advertising.google.clientId}
                        size="small"
                        disabled
                      />
                      <TextField
                        fullWidth
                        label="Client Secret"
                        value={settings.integrations.advertising.google.clientSecret}
                        size="small"
                        type="password"
                        disabled
                      />
                      <Button variant="outlined" size="small">
                        Reconnect
                      </Button>
                    </Stack>
                  </Box>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="subtitle1">TikTok Ads</Typography>
                      <Chip
                        label={settings.integrations.advertising.tiktok.enabled ? 'Connected' : 'Disconnected'}
                        color={settings.integrations.advertising.tiktok.enabled ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                    <Stack spacing={2}>
                      <TextField
                        fullWidth
                        label="App ID"
                        value={settings.integrations.advertising.tiktok.appId}
                        size="small"
                        placeholder="Not configured"
                      />
                      <TextField
                        fullWidth
                        label="App Secret"
                        value={settings.integrations.advertising.tiktok.appSecret}
                        size="small"
                        type="password"
                        placeholder="Not configured"
                      />
                      <Button variant="contained" size="small">
                        Connect
                      </Button>
                    </Stack>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>

      {/* Billing Tab */}
      <TabPanel value={tabValue} index={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Billing Configuration
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Default Currency</InputLabel>
                  <Select value={settings.billing.currency}>
                    <MenuItem value="USD">USD ($)</MenuItem>
                    <MenuItem value="EUR">EUR (€)</MenuItem>
                    <MenuItem value="GBP">GBP (£)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Tax Rate (%)"
                  type="number"
                  value={settings.billing.taxRate}
                  inputProps={{ step: 0.1, min: 0, max: 100 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Invoice Prefix"
                  value={settings.billing.invoicePrefix}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Billing Cycle</InputLabel>
                  <Select value={settings.billing.billingCycle}>
                    <MenuItem value="monthly">Monthly</MenuItem>
                    <MenuItem value="quarterly">Quarterly</MenuItem>
                    <MenuItem value="yearly">Yearly</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch checked={settings.billing.autoCharge} />
                  }
                  label="Enable Auto-Charge"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </TabPanel>

      {/* IP Whitelist Dialog */}
      <Dialog
        open={ipWhitelistDialogOpen}
        onClose={() => setIpWhitelistDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add IP Address to Whitelist</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="IP Address or CIDR"
            value={newIpAddress}
            onChange={(e) => setNewIpAddress(e.target.value)}
            placeholder="192.168.1.100 or 192.168.1.0/24"
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIpWhitelistDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddIpAddress}
            disabled={!newIpAddress}
          >
            Add IP
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ApplicationSettings;