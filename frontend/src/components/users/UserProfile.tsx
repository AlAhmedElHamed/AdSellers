import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Avatar,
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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Edit as EditIcon,
  PhotoCamera as PhotoIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Language as LanguageIcon,
  Palette as ThemeIcon,
  Key as KeyIcon,
  Shield as ShieldIcon,
  History as HistoryIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { format } from 'date-fns';

// Types
interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  phone?: string;
  timezone: string;
  language: string;
  theme: 'light' | 'dark' | 'auto';
  role: string;
  team?: string;
  bio?: string;
  company?: string;
  jobTitle?: string;
  location?: string;
  website?: string;
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
  preferences: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    marketingEmails: boolean;
    weeklyReports: boolean;
    realTimeAlerts: boolean;
    dashboardLayout: 'compact' | 'comfortable' | 'spacious';
    defaultCurrency: string;
    dateFormat: string;
    timeFormat: '12h' | '24h';
  };
  security: {
    twoFactorEnabled: boolean;
    lastPasswordChange: Date;
    activeSessions: number;
    loginHistory: Array<{
      id: string;
      timestamp: Date;
      ip: string;
      location: string;
      device: string;
    }>;
  };
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

// Validation schemas
const profileFormSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
  bio: z.string().max(500, 'Bio must be less than 500 characters').optional(),
  company: z.string().optional(),
  jobTitle: z.string().optional(),
  location: z.string().optional(),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  linkedin: z.string().url('Invalid LinkedIn URL').optional().or(z.literal('')),
  twitter: z.string().url('Invalid Twitter URL').optional().or(z.literal('')),
  github: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
});

const preferencesFormSchema = z.object({
  timezone: z.string(),
  language: z.string(),
  theme: z.enum(['light', 'dark', 'auto']),
  emailNotifications: z.boolean(),
  pushNotifications: z.boolean(),
  marketingEmails: z.boolean(),
  weeklyReports: z.boolean(),
  realTimeAlerts: z.boolean(),
  dashboardLayout: z.enum(['compact', 'comfortable', 'spacious']),
  defaultCurrency: z.string(),
  dateFormat: z.string(),
  timeFormat: z.enum(['12h', '24h']),
});

const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type ProfileFormData = z.infer<typeof profileFormSchema>;
type PreferencesFormData = z.infer<typeof preferencesFormSchema>;
type PasswordFormData = z.infer<typeof passwordFormSchema>;

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index} style={{ width: '100%' }}>
      {value === index && children}
    </div>
  );
};

export const UserProfile: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingPreferences, setEditingPreferences] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [twoFactorDialogOpen, setTwoFactorDialogOpen] = useState(false);

  const queryClient = useQueryClient();

  // Form setup
  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
  });

  const preferencesForm = useForm<PreferencesFormData>({
    resolver: zodResolver(preferencesFormSchema),
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordFormSchema),
  });

  // Mock data - replace with actual API calls
  const { data: userProfile, isLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async (): Promise<UserProfile> => {
      // Mock API call
      return {
        id: '1',
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1 (555) 123-4567',
        timezone: 'America/New_York',
        language: 'en',
        theme: 'light',
        role: 'admin',
        team: 'Marketing Team',
        bio: 'Experienced digital marketing professional with 5+ years in ad tech.',
        company: 'AdSellers Inc.',
        jobTitle: 'Marketing Director',
        location: 'New York, NY',
        website: 'https://johndoe.com',
        socialLinks: {
          linkedin: 'https://linkedin.com/in/johndoe',
          twitter: 'https://twitter.com/johndoe',
          github: 'https://github.com/johndoe',
        },
        preferences: {
          emailNotifications: true,
          pushNotifications: true,
          marketingEmails: false,
          weeklyReports: true,
          realTimeAlerts: true,
          dashboardLayout: 'comfortable',
          defaultCurrency: 'USD',
          dateFormat: 'MM/dd/yyyy',
          timeFormat: '12h',
        },
        security: {
          twoFactorEnabled: false,
          lastPasswordChange: new Date('2024-01-01'),
          activeSessions: 3,
          loginHistory: [
            {
              id: '1',
              timestamp: new Date('2024-01-15T10:30:00'),
              ip: '192.168.1.100',
              location: 'New York, NY',
              device: 'Chrome on Windows',
            },
            {
              id: '2',
              timestamp: new Date('2024-01-14T15:45:00'),
              ip: '10.0.0.50',
              location: 'New York, NY',
              device: 'Safari on iPhone',
            },
          ],
        },
      };
    },
  });

  // Set form defaults when data loads
  React.useEffect(() => {
    if (userProfile) {
      profileForm.reset({
        firstName: userProfile.firstName,
        lastName: userProfile.lastName,
        phone: userProfile.phone || '',
        bio: userProfile.bio || '',
        company: userProfile.company || '',
        jobTitle: userProfile.jobTitle || '',
        location: userProfile.location || '',
        website: userProfile.website || '',
        linkedin: userProfile.socialLinks.linkedin || '',
        twitter: userProfile.socialLinks.twitter || '',
        github: userProfile.socialLinks.github || '',
      });

      preferencesForm.reset({
        timezone: userProfile.timezone,
        language: userProfile.language,
        theme: userProfile.theme,
        ...userProfile.preferences,
      });
    }
  }, [userProfile, profileForm, preferencesForm]);

  // Mutations
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      // Mock API call
      console.log('Updating profile:', data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      toast.success('Profile updated successfully');
      setEditingProfile(false);
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: PreferencesFormData) => {
      // Mock API call
      console.log('Updating preferences:', data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      toast.success('Preferences updated successfully');
      setEditingPreferences(false);
    },
    onError: () => {
      toast.error('Failed to update preferences');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (data: PasswordFormData) => {
      // Mock API call
      console.log('Changing password:', data);
      return data;
    },
    onSuccess: () => {
      toast.success('Password changed successfully');
      setPasswordDialogOpen(false);
      passwordForm.reset();
    },
    onError: () => {
      toast.error('Failed to change password');
    },
  });

  const toggleTwoFactorMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      // Mock API call
      console.log('Toggling 2FA:', enabled);
      return enabled;
    },
    onSuccess: (enabled) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      toast.success(`Two-factor authentication ${enabled ? 'enabled' : 'disabled'}`);
      setTwoFactorDialogOpen(false);
    },
    onError: () => {
      toast.error('Failed to update two-factor authentication');
    },
  });

  // Event handlers
  const handleProfileSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  const handlePreferencesSubmit = (data: PreferencesFormData) => {
    updatePreferencesMutation.mutate(data);
  };

  const handlePasswordSubmit = (data: PasswordFormData) => {
    changePasswordMutation.mutate(data);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Handle avatar upload
      console.log('Uploading avatar:', file);
      toast.success('Avatar uploaded successfully');
    }
  };

  if (isLoading) {
    return <Box sx={{ p: 3 }}>Loading...</Box>;
  }

  if (!userProfile) {
    return <Box sx={{ p: 3 }}>User profile not found</Box>;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Profile Settings
        </Typography>
      </Box>

      {/* Profile Header Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar
                sx={{ width: 80, height: 80 }}
                src={userProfile.avatar}
              >
                {userProfile.firstName[0]}{userProfile.lastName[0]}
              </Avatar>
              <IconButton
                sx={{
                  position: 'absolute',
                  bottom: -5,
                  right: -5,
                  bgcolor: 'primary.main',
                  color: 'white',
                  '&:hover': { bgcolor: 'primary.dark' },
                }}
                size="small"
                component="label"
              >
                <PhotoIcon fontSize="small" />
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleAvatarUpload}
                />
              </IconButton>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5">
                {userProfile.firstName} {userProfile.lastName}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {userProfile.email}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                <Chip label={userProfile.role} size="small" color="primary" />
                {userProfile.team && (
                  <Chip label={userProfile.team} size="small" variant="outlined" />
                )}
              </Stack>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Paper sx={{ mb: 2 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab icon={<PersonIcon />} label="Personal Info" />
          <Tab icon={<NotificationsIcon />} label="Preferences" />
          <Tab icon={<SecurityIcon />} label="Security" />
          <Tab icon={<HistoryIcon />} label="Activity" />
        </Tabs>
      </Paper>

      {/* Personal Info Tab */}
      <TabPanel value={tabValue} index={0}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">Personal Information</Typography>
              {!editingProfile ? (
                <Button
                  startIcon={<EditIcon />}
                  onClick={() => setEditingProfile(true)}
                >
                  Edit
                </Button>
              ) : (
                <Stack direction="row" spacing={1}>
                  <Button
                    startIcon={<CancelIcon />}
                    onClick={() => {
                      setEditingProfile(false);
                      profileForm.reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={profileForm.handleSubmit(handleProfileSubmit)}
                    disabled={updateProfileMutation.isPending}
                  >
                    Save
                  </Button>
                </Stack>
              )}
            </Box>

            <form onSubmit={profileForm.handleSubmit(handleProfileSubmit)}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="firstName"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="First Name"
                        disabled={!editingProfile}
                        error={!!profileForm.formState.errors.firstName}
                        helperText={profileForm.formState.errors.firstName?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="lastName"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Last Name"
                        disabled={!editingProfile}
                        error={!!profileForm.formState.errors.lastName}
                        helperText={profileForm.formState.errors.lastName?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    value={userProfile.email}
                    disabled
                    helperText="Email cannot be changed"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="phone"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Phone Number"
                        disabled={!editingProfile}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="company"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Company"
                        disabled={!editingProfile}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="jobTitle"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Job Title"
                        disabled={!editingProfile}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="location"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Location"
                        disabled={!editingProfile}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="website"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Website"
                        disabled={!editingProfile}
                        error={!!profileForm.formState.errors.website}
                        helperText={profileForm.formState.errors.website?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Controller
                    name="bio"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Bio"
                        multiline
                        rows={3}
                        disabled={!editingProfile}
                        error={!!profileForm.formState.errors.bio}
                        helperText={profileForm.formState.errors.bio?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Social Links
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={4}>
                  <Controller
                    name="linkedin"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="LinkedIn"
                        disabled={!editingProfile}
                        error={!!profileForm.formState.errors.linkedin}
                        helperText={profileForm.formState.errors.linkedin?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Controller
                    name="twitter"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Twitter"
                        disabled={!editingProfile}
                        error={!!profileForm.formState.errors.twitter}
                        helperText={profileForm.formState.errors.twitter?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Controller
                    name="github"
                    control={profileForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="GitHub"
                        disabled={!editingProfile}
                        error={!!profileForm.formState.errors.github}
                        helperText={profileForm.formState.errors.github?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Preferences Tab */}
      <TabPanel value={tabValue} index={1}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">Preferences & Settings</Typography>
              {!editingPreferences ? (
                <Button
                  startIcon={<EditIcon />}
                  onClick={() => setEditingPreferences(true)}
                >
                  Edit
                </Button>
              ) : (
                <Stack direction="row" spacing={1}>
                  <Button
                    startIcon={<CancelIcon />}
                    onClick={() => {
                      setEditingPreferences(false);
                      preferencesForm.reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={preferencesForm.handleSubmit(handlePreferencesSubmit)}
                    disabled={updatePreferencesMutation.isPending}
                  >
                    Save
                  </Button>
                </Stack>
              )}
            </Box>

            <form onSubmit={preferencesForm.handleSubmit(handlePreferencesSubmit)}>
              <Grid container spacing={3}>
                {/* General Settings */}
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    General Settings
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="timezone"
                    control={preferencesForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingPreferences}>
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
                    control={preferencesForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingPreferences}>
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
                    name="theme"
                    control={preferencesForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingPreferences}>
                        <InputLabel>Theme</InputLabel>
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
                    name="defaultCurrency"
                    control={preferencesForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingPreferences}>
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

                {/* Notification Settings */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>
                    Notification Settings
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Stack spacing={2}>
                    <Controller
                      name="emailNotifications"
                      control={preferencesForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              disabled={!editingPreferences}
                            />
                          }
                          label="Email Notifications"
                        />
                      )}
                    />
                    <Controller
                      name="pushNotifications"
                      control={preferencesForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              disabled={!editingPreferences}
                            />
                          }
                          label="Push Notifications"
                        />
                      )}
                    />
                    <Controller
                      name="marketingEmails"
                      control={preferencesForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              disabled={!editingPreferences}
                            />
                          }
                          label="Marketing Emails"
                        />
                      )}
                    />
                    <Controller
                      name="weeklyReports"
                      control={preferencesForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              disabled={!editingPreferences}
                            />
                          }
                          label="Weekly Reports"
                        />
                      )}
                    />
                    <Controller
                      name="realTimeAlerts"
                      control={preferencesForm.control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Switch
                              {...field}
                              checked={field.value}
                              disabled={!editingPreferences}
                            />
                          }
                          label="Real-time Alerts"
                        />
                      )}
                    />
                  </Stack>
                </Grid>

                {/* Display Settings */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>
                    Display Settings
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="dashboardLayout"
                    control={preferencesForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingPreferences}>
                        <InputLabel>Dashboard Layout</InputLabel>
                        <Select {...field}>
                          <MenuItem value="compact">Compact</MenuItem>
                          <MenuItem value="comfortable">Comfortable</MenuItem>
                          <MenuItem value="spacious">Spacious</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="timeFormat"
                    control={preferencesForm.control}
                    render={({ field }) => (
                      <FormControl fullWidth disabled={!editingPreferences}>
                        <InputLabel>Time Format</InputLabel>
                        <Select {...field}>
                          <MenuItem value="12h">12 Hour</MenuItem>
                          <MenuItem value="24h">24 Hour</MenuItem>
                        </Select>
                      </FormControl>
                    )}
                  />
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Security Tab */}
      <TabPanel value={tabValue} index={2}>
        <Stack spacing={3}>
          {/* Password Section */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="h6">Password</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Last changed: {format(userProfile.security.lastPasswordChange, 'MMM dd, yyyy')}
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  startIcon={<KeyIcon />}
                  onClick={() => setPasswordDialogOpen(true)}
                >
                  Change Password
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Two-Factor Authentication */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6">Two-Factor Authentication</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {userProfile.security.twoFactorEnabled
                      ? 'Your account is protected with 2FA'
                      : 'Add an extra layer of security to your account'
                    }
                  </Typography>
                </Box>
                <Button
                  variant={userProfile.security.twoFactorEnabled ? 'outlined' : 'contained'}
                  color={userProfile.security.twoFactorEnabled ? 'error' : 'primary'}
                  startIcon={<ShieldIcon />}
                  onClick={() => setTwoFactorDialogOpen(true)}
                >
                  {userProfile.security.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                </Button>
              </Box>
            </CardContent>
          </Card>

          {/* Active Sessions */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Active Sessions
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                You have {userProfile.security.activeSessions} active sessions
              </Typography>
              <Button variant="outlined" color="error">
                Sign Out All Devices
              </Button>
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>

      {/* Activity Tab */}
      <TabPanel value={tabValue} index={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Login History
            </Typography>
            <List>
              {userProfile.security.loginHistory.map((login) => (
                <ListItem key={login.id}>
                  <ListItemText
                    primary={`${login.device} from ${login.location}`}
                    secondary={`${format(login.timestamp, 'MMM dd, yyyy HH:mm')} • IP: ${login.ip}`}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Password Change Dialog */}
      <Dialog
        open={passwordDialogOpen}
        onClose={() => setPasswordDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Change Password</DialogTitle>
        <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <Controller
                name="currentPassword"
                control={passwordForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Current Password"
                    type="password"
                    error={!!passwordForm.formState.errors.currentPassword}
                    helperText={passwordForm.formState.errors.currentPassword?.message}
                  />
                )}
              />
              <Controller
                name="newPassword"
                control={passwordForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="New Password"
                    type="password"
                    error={!!passwordForm.formState.errors.newPassword}
                    helperText={passwordForm.formState.errors.newPassword?.message}
                  />
                )}
              />
              <Controller
                name="confirmPassword"
                control={passwordForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Confirm New Password"
                    type="password"
                    error={!!passwordForm.formState.errors.confirmPassword}
                    helperText={passwordForm.formState.errors.confirmPassword?.message}
                  />
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPasswordDialogOpen(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={changePasswordMutation.isPending}
            >
              {changePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Two-Factor Dialog */}
      <Dialog
        open={twoFactorDialogOpen}
        onClose={() => setTwoFactorDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {userProfile.security.twoFactorEnabled ? 'Disable' : 'Enable'} Two-Factor Authentication
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            {userProfile.security.twoFactorEnabled
              ? 'Are you sure you want to disable two-factor authentication? This will make your account less secure.'
              : 'Two-factor authentication adds an extra layer of security to your account by requiring a verification code in addition to your password.'
            }
          </Typography>
          {!userProfile.security.twoFactorEnabled && (
            <Alert severity="info" sx={{ mt: 2 }}>
              You will need to scan a QR code with your authenticator app to complete the setup.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTwoFactorDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color={userProfile.security.twoFactorEnabled ? 'error' : 'primary'}
            onClick={() => toggleTwoFactorMutation.mutate(!userProfile.security.twoFactorEnabled)}
            disabled={toggleTwoFactorMutation.isPending}
          >
            {toggleTwoFactorMutation.isPending
              ? 'Processing...'
              : userProfile.security.twoFactorEnabled
              ? 'Disable 2FA'
              : 'Enable 2FA'
            }
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserProfile;