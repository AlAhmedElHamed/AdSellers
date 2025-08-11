import React, { useState, useEffect } from 'react';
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
  AvatarGroup,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  LinearProgress,
  Grid,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  Business,
  Campaign,
  People,
  TrendingUp,
  AttachMoney,
  Assignment,
  PersonAdd,
  MoreVert,
  Edit,
  Visibility,
  PlayArrow,
  Pause,
  Stop,
  Refresh,
  Add,
  FilterList,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import StatsCard from '../../components/common/StatsCard';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface AgencyStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpend: number;
  totalRevenue: number;
  teamMembers: number;
  clientCount: number;
  trends: {
    campaigns: number;
    spend: number;
    revenue: number;
    members: number;
  };
}

interface Campaign {
  id: string;
  name: string;
  client: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  assignedTo: string[];
  startDate: string;
  endDate: string;
  performance: 'excellent' | 'good' | 'average' | 'poor';
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  status: 'active' | 'inactive';
  activeCampaigns: number;
  lastActive: string;
  performance: number;
}

interface Client {
  id: string;
  name: string;
  industry: string;
  activeCampaigns: number;
  totalSpend: number;
  lastActivity: string;
  status: 'active' | 'inactive';
  satisfaction: number;
}

const AgencyDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [currentTab, setCurrentTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Fetch agency stats
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['agency-stats'],
    queryFn: async (): Promise<AgencyStats> => {
      const response = await apiClient.get('/agency/stats');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Fetch campaigns
  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ['agency-campaigns', searchQuery, filterStatus],
    queryFn: async (): Promise<Campaign[]> => {
      const response = await apiClient.get('/agency/campaigns', {
        params: { search: searchQuery, status: filterStatus },
      });
      return response.data;
    },
    staleTime: 2 * 60 * 1000,
  });

  // Fetch team members
  const { data: teamMembers, isLoading: teamLoading } = useQuery({
    queryKey: ['agency-team'],
    queryFn: async (): Promise<TeamMember[]> => {
      const response = await apiClient.get('/agency/team');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Fetch clients
  const { data: clients, isLoading: clientsLoading } = useQuery({
    queryKey: ['agency-clients', searchQuery],
    queryFn: async (): Promise<Client[]> => {
      const response = await apiClient.get('/agency/clients', {
        params: { search: searchQuery },
      });
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const getStatusChip = (status: string) => {
    const config = {
      active: { color: 'success' as const, label: t('dashboard.common.active') },
      paused: { color: 'warning' as const, label: t('dashboard.common.paused') },
      completed: { color: 'info' as const, label: t('dashboard.common.completed') },
      draft: { color: 'default' as const, label: t('dashboard.common.draft') },
      inactive: { color: 'default' as const, label: t('dashboard.common.inactive') },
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

  const getCampaignActions = (campaign: Campaign) => {
    const actions = [];
    if (campaign.status === 'active') {
      actions.push(
        <IconButton key="pause" size="small" color="warning">
          <Pause fontSize="small" />
        </IconButton>
      );
    } else if (campaign.status === 'paused') {
      actions.push(
        <IconButton key="play" size="small" color="success">
          <PlayArrow fontSize="small" />
        </IconButton>
      );
    }
    actions.push(
      <IconButton key="view" size="small">
        <Visibility fontSize="small" />
      </IconButton>,
      <IconButton key="edit" size="small">
        <Edit fontSize="small" />
      </IconButton>
    );
    return actions;
  };

  const campaignColumns = [
    {
      id: 'campaign',
      label: t('dashboard.agency.campaign'),
      render: (row: Campaign) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {row.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('dashboard.agency.client')}: {row.client}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'status',
      label: t('dashboard.common.status'),
      render: (row: Campaign) => getStatusChip(row.status),
    },
    {
      id: 'budget',
      label: t('dashboard.agency.budget'),
      render: (row: Campaign) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            ${row.budget.toLocaleString()}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={(row.spent / row.budget) * 100}
            sx={{ mt: 0.5, height: 4 }}
          />
          <Typography variant="caption" color="text.secondary">
            ${row.spent.toLocaleString()} {t('dashboard.agency.spent')}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'performance',
      label: t('dashboard.common.performance'),
      render: (row: Campaign) => (
        <Box>
          {getPerformanceChip(row.performance)}
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
            {t('dashboard.agency.ctr')}: {row.ctr}% • {t('dashboard.agency.cpc')}: ${row.cpc}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'team',
      label: t('dashboard.agency.team'),
      render: (row: Campaign) => (
        <AvatarGroup max={3} sx={{ justifyContent: 'flex-start' }}>
          {row.assignedTo.map((member, index) => (
            <Avatar key={index} sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>
              {member.charAt(0)}
            </Avatar>
          ))}
        </AvatarGroup>
      ),
    },
    {
      id: 'actions',
      label: t('dashboard.common.actions'),
      render: (row: Campaign) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {getCampaignActions(row)}
        </Box>
      ),
    },
  ];

  const teamColumns = [
    {
      id: 'member',
      label: t('dashboard.agency.teamMember'),
      render: (row: TeamMember) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar src={row.avatar} sx={{ width: 32, height: 32 }}>
            {row.name.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {row.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.email}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'role',
      label: t('dashboard.common.role'),
      render: (row: TeamMember) => (
        <Chip size="small" label={row.role} variant="outlined" />
      ),
    },
    {
      id: 'campaigns',
      label: t('dashboard.agency.activeCampaigns'),
      render: (row: TeamMember) => (
        <Typography variant="body2">{row.activeCampaigns}</Typography>
      ),
    },
    {
      id: 'performance',
      label: t('dashboard.common.performance'),
      render: (row: TeamMember) => (
        <Box sx={{ width: 100 }}>
          <LinearProgress
            variant="determinate"
            value={row.performance}
            color={row.performance >= 80 ? 'success' : row.performance >= 60 ? 'warning' : 'error'}
          />
          <Typography variant="caption" color="text.secondary">
            {row.performance}%
          </Typography>
        </Box>
      ),
    },
    {
      id: 'status',
      label: t('dashboard.common.status'),
      render: (row: TeamMember) => getStatusChip(row.status),
    },
  ];

  if (statsLoading) {
    return <LoadingSpinner variant="circular" size="large" message={t('dashboard.common.loadingDashboard')} />;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('dashboard.agency.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('dashboard.agency.subtitle')}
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
          <Button variant="contained" startIcon={<Add />}>
            {t('dashboard.agency.newCampaign')}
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
              <PersonAdd sx={{ mr: 1 }} /> {t('dashboard.agency.inviteTeamMember')}
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Business sx={{ mr: 1 }} /> {t('dashboard.agency.agencySettings')}
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <FilterList sx={{ mr: 1 }} /> {t('dashboard.common.advancedFilters')}
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.agency.totalCampaigns')}
            value={stats?.totalCampaigns || 0}
            icon={<Campaign />}
            trend={{
              value: stats?.trends.campaigns || 0,
              label: t('dashboard.common.vsLastMonth'),
            }}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.agency.activeCampaigns')}
            value={stats?.activeCampaigns || 0}
            icon={<PlayArrow />}
            subtitle={t('dashboard.agency.currentlyRunning')}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.agency.totalSpend')}
            value={`$${(stats?.totalSpend || 0).toLocaleString()}`}
            icon={<AttachMoney />}
            trend={{
              value: stats?.trends.spend || 0,
              label: t('dashboard.common.vsLastMonth'),
            }}
            color="warning"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.agency.revenue')}
            value={`$${(stats?.totalRevenue || 0).toLocaleString()}`}
            icon={<TrendingUp />}
            trend={{
              value: stats?.trends.revenue || 0,
              label: t('dashboard.common.vsLastMonth'),
            }}
            color="success"
            variant="gradient"
          />
        </Grid>
      </Grid>

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <People color="primary" />
                <Typography variant="h6">{t('dashboard.agency.teamOverview')}</Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {stats?.teamMembers || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('dashboard.agency.activeTeamMembers')}
              </Typography>
              <Box sx={{ mt: 2 }}>
                <AvatarGroup max={5}>
                  {teamMembers?.slice(0, 5).map((member) => (
                    <Avatar key={member.id} src={member.avatar} sx={{ width: 32, height: 32 }}>
                      {member.name.charAt(0)}
                    </Avatar>
                  ))}
                </AvatarGroup>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Business color="secondary" />
                <Typography variant="h6">{t('dashboard.agency.clientPortfolio')}</Typography>
              </Box>
              <Typography variant="h4" color="secondary">
                {stats?.clientCount || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('dashboard.agency.activeClients')}
              </Typography>
              <Typography variant="body2" color="success.main" sx={{ mt: 1 }}>
                +{stats?.trends.members || 0}% {t('dashboard.agency.growthThisMonth')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Assignment color="info" />
                <Typography variant="h6">{t('dashboard.agency.campaignPerformance')}</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {t('dashboard.agency.averageCtr')}: 2.4% • {t('dashboard.agency.averageCpc')}: $1.25
              </Typography>
              <LinearProgress
                variant="determinate"
                value={75}
                color="info"
                sx={{ height: 8, borderRadius: 1 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                75% {t('dashboard.agency.campaignsMeetingTargets')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label={t('dashboard.agency.campaigns')} />
            <Tab label={t('dashboard.agency.team')} />
            <Tab label={t('dashboard.agency.clients')} />
            <Tab label={t('dashboard.agency.reports')} />
          </Tabs>
        </Box>

        <CardContent>
          {currentTab === 0 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{t('dashboard.agency.campaignManagement')}</Typography>
                <SearchBar
                  value={searchQuery}
                  onSearch={setSearchQuery}
                  placeholder={t('dashboard.agency.searchCampaigns')}
                  size="small"
                  fullWidth={false}
                  sx={{ width: 300 }}
                />
              </Box>
              <DataTable
                data={campaigns || []}
                columns={campaignColumns}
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
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{t('dashboard.agency.teamManagement')}</Typography>
                <Button variant="contained" startIcon={<PersonAdd />}>
                  {t('dashboard.agency.inviteMember')}
                </Button>
              </Box>
              <DataTable
                data={teamMembers || []}
                columns={teamColumns}
                loading={teamLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: teamMembers?.length || 0,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}

          {currentTab === 2 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{t('dashboard.agency.clientManagement')}</Typography>
                <SearchBar
                  value={searchQuery}
                  onSearch={setSearchQuery}
                  placeholder={t('dashboard.agency.searchClients')}
                  size="small"
                  fullWidth={false}
                  sx={{ width: 300 }}
                />
              </Box>
              <Grid container spacing={2}>
                {clients?.map((client) => (
                  <Grid size={{ xs: 12, md: 6, lg: 4 }} key={client.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                          <Box>
                            <Typography variant="subtitle1" fontWeight="medium">
                              {client.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {client.industry}
                            </Typography>
                          </Box>
                          {getStatusChip(client.status)}
                        </Box>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            {t('dashboard.agency.activeCampaigns')}: {client.activeCampaigns}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {t('dashboard.agency.totalSpend')}: ${client.totalSpend.toLocaleString()}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={client.satisfaction}
                          color={client.satisfaction >= 80 ? 'success' : client.satisfaction >= 60 ? 'warning' : 'error'}
                          sx={{ mb: 1 }}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {t('dashboard.agency.satisfaction')}: {client.satisfaction}%
                        </Typography>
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
                {t('dashboard.agency.reportsAnalytics')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('dashboard.common.noDataAvailable')}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default AgencyDashboard;