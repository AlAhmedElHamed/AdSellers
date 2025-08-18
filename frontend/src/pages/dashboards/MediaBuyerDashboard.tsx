import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Tab,
  Tabs,
  Avatar,
  List,
  ListItem,
  Divider,
  LinearProgress,
  Alert,
  Tooltip,
  Grid,
} from '@mui/material';
import { CampaignWizard } from '../../components/campaigns/CampaignWizard';
import { useTranslation } from 'react-i18next';
import {
  Campaign,
  TrendingUp,
  TrendingDown,
  AttachMoney,
  Visibility,
  Mouse,
  ShoppingCart,
  Speed,
  PlayArrow,
  Pause,
  Edit,
  Refresh,
  Add,
  FilterList,
  MoreVert,
  Warning,
  CheckCircle,
  Error,
  Timeline,
  Assessment,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import StatsCard from '../../components/common/StatsCard';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface MediaBuyerStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  averageCTR: number;
  averageCPC: number;
  averageCPM: number;
  roas: number;
  trends: {
    spend: number;
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
    cpc: number;
  };
}

interface Campaign {
  id: string;
  name: string;
  client: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  budget: number;
  spent: number;
  dailyBudget: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpm: number;
  roas: number;
  startDate: string;
  endDate: string;
  platform: 'google' | 'facebook' | 'instagram' | 'linkedin' | 'twitter';
  objective: string;
  performance: 'excellent' | 'good' | 'average' | 'poor';
  alerts: string[];
}

interface Alert {
  id: string;
  type: 'budget' | 'performance' | 'bid' | 'creative' | 'audience';
  severity: 'high' | 'medium' | 'low';
  campaign: string;
  message: string;
  timestamp: string;
  resolved: boolean;
}

interface Optimization {
  id: string;
  campaign: string;
  type: 'bid' | 'budget' | 'targeting' | 'creative';
  suggestion: string;
  impact: 'high' | 'medium' | 'low';
  estimatedImprovement: string;
  status: 'pending' | 'applied' | 'dismissed';
}

const MediaBuyerDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { } = useAuthStore();
  const [currentTab, setCurrentTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlatform] = useState<string>('');
  const [filterStatus] = useState<string>('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [wizardOpen, setWizardOpen] = useState(false);

  // Fetch media buyer stats
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['media-buyer-stats'],
    queryFn: async (): Promise<MediaBuyerStats> => {
      const response = await apiClient.get('/mediabuyer/stats');
      return response.data;
    },
    staleTime: 2 * 60 * 1000,
  });

  // Fetch campaigns
  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['media-buyer-campaigns', searchQuery, filterPlatform, filterStatus],
    queryFn: async (): Promise<Campaign[]> => {
      const response = await apiClient.get('/mediabuyer/campaigns', {
        params: { search: searchQuery, platform: filterPlatform, status: filterStatus },
      });
      return response.data.data?.campaigns || [];
    },
    staleTime: 1 * 60 * 1000,
  });

  // Fetch alerts
  const { data: alerts } = useQuery({
    queryKey: ['media-buyer-alerts'],
    queryFn: async (): Promise<Alert[]> => {
      const response = await apiClient.get('/mediabuyer/alerts');
      return response.data.data || [];
    },
    staleTime: 30 * 1000,
  });

  // Fetch optimizations
  const { data: optimizations } = useQuery({
    queryKey: ['media-buyer-optimizations'],
    queryFn: async (): Promise<Optimization[]> => {
      const response = await apiClient.get('/mediabuyer/optimizations');
      return response.data.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleCreateCampaign = () => {
    setWizardOpen(true);
  };

  const handleWizardComplete = (_campaign: any) => {
    setWizardOpen(false);
    // Refetch campaigns data
  };

  const handleWizardCancel = () => {
    setWizardOpen(false);
  };

  const getStatusChip = (status: string) => {
    const config = {
      active: { color: 'success' as const, label: t('dashboard.common.active') },
      paused: { color: 'warning' as const, label: t('dashboard.common.paused') },
      completed: { color: 'info' as const, label: t('dashboard.common.completed') },
      draft: { color: 'default' as const, label: t('dashboard.common.draft') },
    };
    const { color, label } = config[status as keyof typeof config] || config.draft;
    return <Chip size="small" color={color} label={label} />;
  };

  const getPerformanceChip = (performance: string) => {
    const config = {
      excellent: { color: 'success' as const, label: t('dashboard.common.excellent') },
      good: { color: 'info' as const, label: t('dashboard.common.good') },
      average: { color: 'warning' as const, label: t('dashboard.common.average') },
      poor: { color: 'error' as const, label: t('dashboard.common.poor') },
    };
    const { color, label } = config[performance as keyof typeof config] || config.average;
    return <Chip size="small" color={color} label={label} />;
  };

  const getPlatformIcon = (platform: string) => {
    // In a real app, you'd use actual platform icons
    return <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>{platform.charAt(0).toUpperCase()}</Avatar>;
  };

  const getAlertIcon = (_type: string, severity: string) => {
    const icons = {
      high: <Error color="error" />,
      medium: <Warning color="warning" />,
      low: <CheckCircle color="info" />,
    };
    return icons[severity as keyof typeof icons] || icons.low;
  };

  const getCampaignActions = (campaign: Campaign) => {
    if (!campaign) return [];
    const actions = [];
    if (campaign.status === 'active') {
      actions.push(
        <Tooltip key="pause" title="Pause Campaign">
          <IconButton size="small" color="warning">
            <Pause fontSize="small" />
          </IconButton>
        </Tooltip>
      );
    } else if (campaign.status === 'paused') {
      actions.push(
        <Tooltip key="play" title="Resume Campaign">
          <IconButton size="small" color="success">
            <PlayArrow fontSize="small" />
          </IconButton>
        </Tooltip>
      );
    }
    actions.push(
      <Tooltip key="edit" title="Edit Campaign">
        <IconButton size="small">
          <Edit fontSize="small" />
        </IconButton>
      </Tooltip>,
      <Tooltip key="analytics" title="View Analytics">
        <IconButton size="small">
          <Assessment fontSize="small" />
        </IconButton>
      </Tooltip>
    );
    return actions;
  };

  const campaignColumns = [
    {
      id: 'campaign',
      label: t('dashboard.common.campaign'),
      render: (_value: any, row: Campaign) => {
        if (!row) return '-';
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {getPlatformIcon(row.platform || 'unknown')}
            <Box>
              <Typography variant="body2" fontWeight="medium">
                {row.name || 'Unnamed Campaign'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {row.client || 'Unknown Client'} • {row.objective || 'No Objective'}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      id: 'status',
      label: t('dashboard.common.status'),
      render: (_value: any, row: Campaign) => {
        if (!row) return '-';
        return (
          <Box>
            {getStatusChip(row.status || 'draft')}
            {row.alerts && row.alerts.length > 0 && (
              <Chip
                size="small"
                color="error"
                label={`${row.alerts.length} ${t('dashboard.mediaBuyer.alerts')}`}
                sx={{ ml: 0.5 }}
              />
            )}
          </Box>
        );
      },
    },
    {
      id: 'budget',
      label: t('dashboard.mediaBuyer.budgetSpend'),
      render: (_value: any, row: Campaign) => {
        if (!row) return '-';
        const spent = row.spent || 0;
        const budget = row.budget || 0;
        const dailyBudget = row.dailyBudget || 0;
        const percentage = budget > 0 ? (spent / budget) * 100 : 0;
        
        return (
          <Box>
            <Typography variant="body2" fontWeight="medium">
              ${spent.toLocaleString()} / ${budget.toLocaleString()}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={percentage}
              sx={{ mt: 0.5, height: 4 }}
              color={percentage > 90 ? 'error' : 'primary'}
            />
            <Typography variant="caption" color="text.secondary">
              {t('dashboard.mediaBuyer.daily')}: ${dailyBudget.toLocaleString()}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: 'performance',
      label: t('dashboard.common.performance'),
      render: (_value: any, row: Campaign) => {
        if (!row) return '-';
        return (
          <Box>
            <Typography variant="body2" fontWeight="medium">
              CTR: {row.ctr || 0}% • CPC: ${row.cpc || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ROAS: {row.roas || 0}x • CPM: ${row.cpm || 0}
            </Typography>
            {getPerformanceChip(row.performance || 'average')}
          </Box>
        );
      },
    },
    {
      id: 'metrics',
      label: t('dashboard.mediaBuyer.metrics'),
      render: (_value: any, row: Campaign) => {
        if (!row) return '-';
        return (
          <Box>
            <Typography variant="caption" color="text.secondary">
              {((row as any).impressions || 0).toLocaleString()} {t('dashboard.mediaBuyer.impressions')}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {((row as any).clicks || 0).toLocaleString()} {t('dashboard.mediaBuyer.clicks')}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {row.conversions || 0} {t('dashboard.mediaBuyer.conversions')}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: 'actions',
      label: t('dashboard.common.actions'),
      render: (_value: any, row: Campaign) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {getCampaignActions(row)}
        </Box>
      ),
    },
  ];

  if (statsLoading) {
    return <LoadingSpinner variant="circular" size="large" message={t('dashboard.common.loading')} />;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('dashboard.mediaBuyer.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('dashboard.mediaBuyer.subtitle')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => refetchStats()}
          >
            {t('dashboard.common.refresh')}
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={handleCreateCampaign}>
            {t('dashboard.mediaBuyer.newCampaign')}
          </Button>
          <IconButton onClick={handleMenuClick}>
            <MoreVert />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={handleMenuClose}>
              <Timeline sx={{ mr: 1 }} /> {t('dashboard.mediaBuyer.bulkOperations')}
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Assessment sx={{ mr: 1 }} /> {t('dashboard.mediaBuyer.customReports')}
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <FilterList sx={{ mr: 1 }} /> {t('dashboard.common.advancedFilters')}
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Critical Alerts */}
      {alerts && alerts.filter(alert => alert.severity === 'high' && !alert.resolved).length > 0 && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            {t('dashboard.mediaBuyer.criticalIssues')}
          </Typography>
          {alerts
            .filter(alert => alert.severity === 'high' && !alert.resolved)
            .slice(0, 2)
            .map(alert => (
              <Typography key={alert.id} variant="body2">
                • {alert.campaign}: {alert.message}
              </Typography>
            ))}
        </Alert>
      )}

      {/* Key Performance Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.mediaBuyer.totalSpend')}
            value={`$${(stats?.totalSpend || 0).toLocaleString()}`}
            icon={<AttachMoney />}
            trend={{
              value: 0, // spend field not available in current schema
              label: t('dashboard.common.vsYesterday'),
            }}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.mediaBuyer.impressions')}
            value={(stats?.totalImpressions || 0).toLocaleString()}
            icon={<Visibility />}
            trend={{
              value: 0, // Field not available in current schema
              label: t('dashboard.common.vsYesterday'),
            }}
            color="info"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.mediaBuyer.clicks')}
            value={(stats?.totalClicks || 0).toLocaleString()}
            icon={<Mouse />}
            trend={{
              value: 0, // Field not available in current schema
              label: t('dashboard.common.vsYesterday'),
            }}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.mediaBuyer.conversions')}
            value={stats?.totalConversions || 0}
            icon={<ShoppingCart />}
            trend={{
              value: 0, // Field not available in current schema
              label: t('dashboard.common.vsYesterday'),
            }}
            color="success"
            variant="gradient"
          />
        </Grid>
      </Grid>

      {/* Performance Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Speed color="primary" />
                <Typography variant="h6">{t('dashboard.mediaBuyer.averageCTR')}</Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {stats?.averageCTR || 0}%
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                {0 >= 0 ? (
                  <TrendingUp color="success" fontSize="small" />
                ) : (
                  <TrendingDown color="error" fontSize="small" />
                )}
                <Typography
                  variant="body2"
                  color={0 >= 0 ? 'success.main' : 'error.main'}
                  sx={{ ml: 0.5 }}
                >
                  {Math.abs(0)}% {t('dashboard.common.vsYesterday')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <AttachMoney color="warning" />
                <Typography variant="h6">{t('dashboard.mediaBuyer.averageCPC')}</Typography>
              </Box>
              <Typography variant="h4" color="warning.main">
                ${stats?.averageCPC || 0}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                {0 <= 0 ? (
                  <TrendingDown color="success" fontSize="small" />
                ) : (
                  <TrendingUp color="error" fontSize="small" />
                )}
                <Typography
                  variant="body2"
                  color={0 <= 0 ? 'success.main' : 'error.main'}
                  sx={{ ml: 0.5 }}
                >
                  {Math.abs(0)}% {t('dashboard.common.vsYesterday')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Visibility color="info" />
                <Typography variant="h6">{t('dashboard.mediaBuyer.averageCPM')}</Typography>
              </Box>
              <Typography variant="h4" color="info.main">
                ${stats?.averageCPM || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('dashboard.mediaBuyer.costPer1000Impressions')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <TrendingUp color="success" />
                <Typography variant="h6">{t('dashboard.mediaBuyer.roas')}</Typography>
              </Box>
              <Typography variant="h4" color="success.main">
                {stats?.roas || 0}x
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('dashboard.mediaBuyer.returnOnAdSpend')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label={t('dashboard.common.campaigns')} />
            <Tab label={t('dashboard.mediaBuyer.alerts')} />
            <Tab label={t('dashboard.mediaBuyer.optimizations')} />
            <Tab label={t('dashboard.common.analytics')} />
          </Tabs>
        </Box>

        <CardContent>
          {currentTab === 0 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{t('dashboard.mediaBuyer.campaignManagement')}</Typography>
                <Box sx={{ width: 300 }}>
                  <SearchBar
                    value={searchQuery}
                    onSearch={setSearchQuery}
                    placeholder={t('dashboard.mediaBuyer.searchCampaigns')}
                    size="small"
                    fullWidth={false}
                  />
                </Box>
              </Box>
              <DataTable
                data={campaigns || []}
                columns={campaignColumns as any}
                loading={campaignsLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: campaigns?.length || 0,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}

          {currentTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {t('dashboard.mediaBuyer.campaignAlerts')}
              </Typography>
              <List>
                {alerts?.map((alert) => (
                  <React.Fragment key={alert.id}>
                    <ListItem>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                        {getAlertIcon(alert.type, alert.severity)}
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle2">
                            {alert.campaign}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {alert.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(alert.timestamp).toLocaleString()}
                          </Typography>
                        </Box>
                        <Chip
                          size="small"
                          label={alert.type}
                          variant="outlined"
                        />
                        {!alert.resolved && (
                          <Button size="small" variant="outlined">
                            {t('dashboard.mediaBuyer.resolve')}
                          </Button>
                        )}
                      </Box>
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            </Box>
          )}

          {currentTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {t('dashboard.mediaBuyer.optimizationSuggestions')}
              </Typography>
              <Grid container spacing={2}>
                {optimizations?.map((optimization) => (
                  <Grid size={{ xs: 12, md: 6 }} key={optimization.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {optimization.campaign}
                          </Typography>
                          <Chip
                            size="small"
                            label={optimization.impact}
                            color={optimization.impact === 'high' ? 'error' : optimization.impact === 'medium' ? 'warning' : 'info'}
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {optimization.type.charAt(0).toUpperCase() + optimization.type.slice(1)} {t('dashboard.mediaBuyer.optimization')}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                          {optimization.suggestion}
                        </Typography>
                        <Typography variant="body2" color="success.main" sx={{ mb: 2 }}>
                          {t('dashboard.mediaBuyer.estimatedImprovement')}: {optimization.estimatedImprovement}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button size="small" variant="contained">
                            {t('dashboard.mediaBuyer.apply')}
                          </Button>
                          <Button size="small" variant="outlined">
                            {t('dashboard.mediaBuyer.dismiss')}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {currentTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {t('dashboard.mediaBuyer.advancedAnalytics')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('dashboard.common.noDataAvailable')}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Campaign Wizard Dialog */}
       <CampaignWizard
          open={wizardOpen}
          onComplete={handleWizardComplete}
          onCancel={handleWizardCancel}
        />
    </Box>
  );
};

export default MediaBuyerDashboard;