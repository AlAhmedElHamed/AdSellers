import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Switch,
  FormControlLabel,
  TextField,
  Grid,
  Tabs,
  Tab,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Settings,
  Save,
  Refresh,
  Edit,
  Delete,
  Add,
  ExpandMore,
  Security,
  Storage,
  Cloud,
  Notifications,
  Api,
  Flag,
  Code,
  Backup,
  Warning,
  Info,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import StatsCard from '../../../components/common/StatsCard';

interface SystemConfig {
  id: string;
  category: string;
  key: string;
  value: string | boolean | number;
  type: 'string' | 'boolean' | 'number' | 'json';
  description: string;
  isEditable: boolean;
  requiresRestart: boolean;
  lastModified: string;
  modifiedBy: string;
}

interface FeatureFlag {
  id: string;
  name: string;
  key: string;
  enabled: boolean;
  description: string;
  environment: 'development' | 'staging' | 'production' | 'all';
  rolloutPercentage: number;
  conditions: string[];
  createdAt: string;
  updatedAt: string;
}

interface ConfigStats {
  totalConfigs: number;
  modifiedToday: number;
  pendingRestart: number;
  activeFeatureFlags: number;
}

const ConfigurationManagement: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<SystemConfig | null>(null);
  const [configValue, setConfigValue] = useState('');

  // Fetch configuration stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['superadmin', 'system', 'config-stats'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/config/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch config stats');
      return response.json() as Promise<ConfigStats>;
    },
  });

  // Fetch system configurations
  const { data: configs, isLoading: configsLoading } = useQuery({
    queryKey: ['superadmin', 'system', 'configs', selectedCategory],
    queryFn: async () => {
      const response = await fetch(`/api/v1/superadmin/system-administration/config/settings?category=${selectedCategory}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch configurations');
      return response.json() as Promise<SystemConfig[]>;
    },
  });

  // Fetch feature flags
  const { data: featureFlags, isLoading: flagsLoading } = useQuery({
    queryKey: ['superadmin', 'system', 'feature-flags'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/config/feature-flags', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch feature flags');
      return response.json() as Promise<FeatureFlag[]>;
    },
  });

  // Update configuration mutation
  const updateConfigMutation = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: any }) => {
      const response = await fetch(`/api/v1/superadmin/system-administration/config/settings/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ value }),
      });
      if (!response.ok) throw new Error('Failed to update configuration');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'system', 'configs'] });
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'system', 'config-stats'] });
      setEditDialogOpen(false);
    },
  });

  // Toggle feature flag mutation
  const toggleFeatureFlagMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const response = await fetch(`/api/v1/superadmin/system-administration/config/feature-flags/${id}/toggle`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ enabled }),
      });
      if (!response.ok) throw new Error('Failed to toggle feature flag');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'system', 'feature-flags'] });
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'system', 'config-stats'] });
    },
  });

  const handleTabChange = useCallback((_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  }, []);

  const handleCategoryChange = useCallback((category: string) => {
    setSelectedCategory(category);
  }, []);

  const handleEditConfig = useCallback((config: SystemConfig) => {
    setSelectedConfig(config);
    setConfigValue(String(config.value));
    setEditDialogOpen(true);
  }, []);

  const handleSaveConfig = useCallback(() => {
    if (!selectedConfig) return;
    
    let parsedValue: any = configValue;
    if (selectedConfig.type === 'boolean') {
      parsedValue = configValue === 'true';
    } else if (selectedConfig.type === 'number') {
      parsedValue = Number(configValue);
    } else if (selectedConfig.type === 'json') {
      try {
        parsedValue = JSON.parse(configValue);
      } catch (e) {
        alert('Invalid JSON format');
        return;
      }
    }

    updateConfigMutation.mutate({ id: selectedConfig.id, value: parsedValue });
  }, [selectedConfig, configValue, updateConfigMutation]);

  const handleToggleFeatureFlag = useCallback((flag: FeatureFlag) => {
    toggleFeatureFlagMutation.mutate({ id: flag.id, enabled: !flag.enabled });
  }, [toggleFeatureFlagMutation]);

  const getConfigIcon = (category: string) => {
    switch (category) {
      case 'security':
        return <Security />;
      case 'database':
        return <Storage />;
      case 'api':
        return <Api />;
      case 'notifications':
        return <Notifications />;
      case 'backup':
        return <Backup />;
      default:
        return <Settings />;
    }
  };

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'security', label: 'Security' },
    { value: 'database', label: 'Database' },
    { value: 'api', label: 'API' },
    { value: 'notifications', label: 'Notifications' },
    { value: 'backup', label: 'Backup' },
    { value: 'performance', label: 'Performance' },
  ];

  const groupedConfigs = configs?.reduce((acc, config) => {
    if (!acc[config.category]) {
      acc[config.category] = [];
    }
    acc[config.category].push(config);
    return acc;
  }, {} as Record<string, SystemConfig[]>) || {};

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('system.config.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('system.config.description')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['superadmin', 'system'] })}
          >
            {t('common.refresh')}
          </Button>
          <Button
            variant="contained"
            startIcon={<Save />}
            disabled={stats?.pendingRestart === 0}
          >
            {t('config.applyChanges')}
          </Button>
        </Box>
      </Box>

      {/* Configuration Stats */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3}>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('config.stats.totalConfigs')}
              value={stats?.totalConfigs || 0}
              icon={<Settings />}
              color="primary"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('config.stats.modifiedToday')}
              value={stats?.modifiedToday || 0}
              icon={<Edit />}
              color="info"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('config.stats.pendingRestart')}
              value={stats?.pendingRestart || 0}
              icon={<Warning />}
              color="warning"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('config.stats.activeFlags')}
              value={stats?.activeFeatureFlags || 0}
              icon={<Flag />}
              color="success"
              loading={statsLoading}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Restart Required Alert */}
      {stats?.pendingRestart && stats.pendingRestart > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {t('config.restartRequired', { count: stats.pendingRestart })}
        </Alert>
      )}

      {/* Configuration Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label={t('config.tabs.systemSettings')} />
            <Tab label={t('config.tabs.featureFlags')} />
          </Tabs>
        </Box>

        {/* System Settings Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                {t('config.systemSettings')}
              </Typography>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>{t('config.category')}</InputLabel>
                <Select
                  value={selectedCategory}
                  label={t('config.category')}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                >
                  {categories.map((category) => (
                    <MenuItem key={category.value} value={category.value}>
                      {category.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {Object.entries(groupedConfigs).map(([category, categoryConfigs]) => (
              <Accordion key={category} defaultExpanded={selectedCategory === category || selectedCategory === 'all'}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {getConfigIcon(category)}
                    <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                      {category}
                    </Typography>
                    <Chip label={categoryConfigs.length} size="small" />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <List>
                    {categoryConfigs.map((config, index) => (
                      <React.Fragment key={config.id}>
                        <ListItem>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body1" fontWeight="medium">
                                  {config.key}
                                </Typography>
                                {config.requiresRestart && (
                                  <Chip label="Restart Required" size="small" color="warning" />
                                )}
                              </Box>
                            }
                            secondary={
                              <Box>
                                <Typography variant="body2" color="text.secondary" paragraph>
                                  {config.description}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Last modified: {new Date(config.lastModified).toLocaleString()} by {config.modifiedBy}
                                </Typography>
                              </Box>
                            }
                          />
                          <ListItemSecondaryAction>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {config.type === 'boolean' ? (
                                <Switch
                                  checked={Boolean(config.value)}
                                  disabled={!config.isEditable}
                                  onChange={() => {
                                    if (config.isEditable) {
                                      updateConfigMutation.mutate({
                                        id: config.id,
                                        value: !config.value
                                      });
                                    }
                                  }}
                                />
                              ) : (
                                <Typography variant="body2" sx={{ minWidth: 100, textAlign: 'right' }}>
                                  {String(config.value)}
                                </Typography>
                              )}
                              {config.isEditable && config.type !== 'boolean' && (
                                <IconButton
                                  size="small"
                                  onClick={() => handleEditConfig(config)}
                                >
                                  <Edit />
                                </IconButton>
                              )}
                            </Box>
                          </ListItemSecondaryAction>
                        </ListItem>
                        {index < categoryConfigs.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>
            ))}
          </CardContent>
        )}

        {/* Feature Flags Tab */}
        {activeTab === 1 && (
          <CardContent>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                {t('config.featureFlags')}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                size="small"
              >
                {t('config.addFeatureFlag')}
              </Button>
            </Box>

            <List>
              {featureFlags?.map((flag, index) => (
                <React.Fragment key={flag.id}>
                  <ListItem>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1" fontWeight="medium">
                            {flag.name}
                          </Typography>
                          <Chip
                            label={flag.environment.toUpperCase()}
                            size="small"
                            color={flag.environment === 'production' ? 'error' : 'default'}
                          />
                          {flag.rolloutPercentage < 100 && (
                            <Chip
                              label={`${flag.rolloutPercentage}% rollout`}
                              size="small"
                              color="info"
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {flag.description}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Key: {flag.key} | Updated: {new Date(flag.updatedAt).toLocaleString()}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={flag.enabled}
                              onChange={() => handleToggleFeatureFlag(flag)}
                              disabled={toggleFeatureFlagMutation.isPending}
                            />
                          }
                          label={flag.enabled ? 'Enabled' : 'Disabled'}
                        />
                        <IconButton size="small">
                          <Edit />
                        </IconButton>
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < (featureFlags?.length || 0) - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        )}
      </Card>

      {/* Edit Configuration Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {t('config.editConfiguration')}
        </DialogTitle>
        <DialogContent>
          {selectedConfig && (
            <Box sx={{ pt: 1 }}>
              <Typography variant="body1" fontWeight="medium" gutterBottom>
                {selectedConfig.key}
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                {selectedConfig.description}
              </Typography>
              
              {selectedConfig.type === 'json' ? (
                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  label={t('config.value')}
                  value={configValue}
                  onChange={(e) => setConfigValue(e.target.value)}
                  helperText="Enter valid JSON"
                />
              ) : (
                <TextField
                  fullWidth
                  label={t('config.value')}
                  type={selectedConfig.type === 'number' ? 'number' : 'text'}
                  value={configValue}
                  onChange={(e) => setConfigValue(e.target.value)}
                />
              )}

              {selectedConfig.requiresRestart && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {t('config.requiresRestart')}
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveConfig}
            disabled={updateConfigMutation.isPending}
          >
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ConfigurationManagement;
