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
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  ListItemAvatar,
  Divider,
  LinearProgress,
  Grid,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  People,
  Business,
  PersonAdd,
  BusinessCenter,
  TrendingUp,
  MoreVert,
  Edit,
  Block,
  CheckCircle,
  Schedule,
  Refresh,
  FilterList,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import StatsCard from '../../components/common/StatsCard';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface AdminStats {
  totalUsers: number;
  totalAgencies: number;
  pendingApprovals: number;
  activeUsers: number;
  trends: {
    users: number;
    agencies: number;
    approvals: number;
  };
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive' | 'pending';
  lastLogin: string;
  createdAt: string;
  avatar?: string;
}

interface Agency {
  id: string;
  name: string;
  owner: string;
  status: 'active' | 'pending' | 'suspended';
  memberCount: number;
  campaignCount: number;
  revenue: number;
  createdAt: string;
}

interface PendingApproval {
  id: string;
  type: 'user' | 'agency' | 'campaign';
  title: string;
  description: string;
  submittedBy: string;
  submittedAt: string;
  priority: 'low' | 'medium' | 'high';
}

const AdminDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [currentTab, setCurrentTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Fetch admin stats
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async (): Promise<AdminStats> => {
      const response = await apiClient.get('/admin/stats');
      return response.data.data; // Extract data from the success wrapper
    },
    staleTime: 5 * 60 * 1000,
  });

  // Fetch users
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users', searchQuery, filterStatus],
    queryFn: async (): Promise<User[]> => {
      const response = await apiClient.get('/admin/users/directory', {
        params: { search: searchQuery, status: filterStatus },
      });
      return response.data.data?.users || [];
    },
    staleTime: 2 * 60 * 1000,
  });

  // Fetch agencies
  const { data: agencies, isLoading: agenciesLoading } = useQuery({
    queryKey: ['admin-agencies', searchQuery, filterStatus],
    queryFn: async (): Promise<Agency[]> => {
      const response = await apiClient.get('/admin/agencies', {
        params: { search: searchQuery, status: filterStatus },
      });
      return response.data.data || []; // Extract data from the success wrapper
    },
    staleTime: 2 * 60 * 1000,
  });

  // Fetch pending approvals
  const { data: approvals, isLoading: approvalsLoading } = useQuery({
    queryKey: ['pending-approvals'],
    queryFn: async (): Promise<PendingApproval[]> => {
      const response = await apiClient.get('/admin/approvals/pending');
      return response.data.data || []; // Extract data from the success wrapper
    },
    staleTime: 1 * 60 * 1000,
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
      inactive: { color: 'default' as const, label: t('dashboard.common.inactive') },
      pending: { color: 'warning' as const, label: t('dashboard.common.pending') },
      suspended: { color: 'error' as const, label: t('dashboard.common.suspended') },
    };
    const { color, label } = config[status as keyof typeof config] || config.pending;
    return <Chip size="small" color={color} label={label} />;
  };

  const getPriorityChip = (priority: string) => {
    const config = {
      low: { color: 'info' as const, label: t('dashboard.common.low') },
      medium: { color: 'warning' as const, label: t('dashboard.common.medium') },
      high: { color: 'error' as const, label: t('dashboard.common.high') },
    };
    const { color, label } = config[priority as keyof typeof config] || config.low;
    return <Chip size="small" color={color} label={label} />;
  };

  const userColumns = [
    {
      id: 'user',
      label: t('dashboard.admin.user'),
      render: (row: User) => {
        if (!row) return <Typography variant="body2">-</Typography>;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar src={row.avatar} sx={{ width: 32, height: 32 }}>
              {row.name?.charAt(0) || '?'}
            </Avatar>
            <Box>
              <Typography variant="body2" fontWeight="medium">
                {row.name || 'Unknown'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {row.email || 'No email'}
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      id: 'role',
      label: t('dashboard.common.role'),
      render: (row: User) => {
        if (!row?.role) return <Typography variant="body2">-</Typography>;
        return <Chip size="small" label={row.role} variant="outlined" />;
      },
    },
    {
      id: 'status',
      label: t('dashboard.common.status'),
      render: (row: User) => {
        if (!row?.status) return <Typography variant="body2">-</Typography>;
        return getStatusChip(row.status);
      },
    },
    {
      id: 'lastLogin',
      label: t('dashboard.admin.lastLogin'),
      render: (row: User) => {
        if (!row?.lastLogin) return <Typography variant="body2" color="text.secondary">Never</Typography>;
        try {
          return (
            <Typography variant="body2" color="text.secondary">
              {new Date(row.lastLogin).toLocaleDateString()}
            </Typography>
          );
        } catch (error) {
          return <Typography variant="body2" color="text.secondary">Invalid Date</Typography>;
        }
      },
    },
    {
      id: 'actions',
      label: t('dashboard.common.actions'),
      render: (row: User) => {
        if (!row) return <Typography variant="body2">-</Typography>;
        return (
          <Box component="div" sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small">
              <Edit fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error">
              <Block fontSize="small" />
            </IconButton>
          </Box>
        );
      },
    },
  ];

  const agencyColumns = [
    {
      id: 'agency',
      label: t('dashboard.admin.agency'),
      render: (row: Agency) => {
        if (!row) return <Typography variant="body2">-</Typography>;
        return (
          <Box component="div">
            <Typography variant="body2" fontWeight="medium" component="span">
              {row.name || 'Unknown Agency'}
            </Typography>
            <Typography variant="caption" color="text.secondary" component="span" sx={{ display: 'block' }}>
              {t('dashboard.admin.owner')}: {row.owner || 'Unknown'}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: 'status',
      label: t('dashboard.common.status'),
      render: (row: Agency) => {
        if (!row?.status) return <Typography variant="body2">-</Typography>;
        return getStatusChip(row.status);
      },
    },
    {
      id: 'members',
      label: t('dashboard.admin.members'),
      render: (row: Agency) => {
        if (!row || typeof row.memberCount !== 'number') return <Typography variant="body2">-</Typography>;
        return <Typography variant="body2">{row.memberCount}</Typography>;
      },
    },
    {
      id: 'campaigns',
      label: t('dashboard.admin.campaigns'),
      render: (row: Agency) => {
        if (!row || typeof row.campaignCount !== 'number') return <Typography variant="body2">-</Typography>;
        return <Typography variant="body2">{row.campaignCount}</Typography>;
      },
    },
    {
      id: 'revenue',
      label: t('dashboard.admin.revenue'),
      render: (row: Agency) => {
        if (!row || typeof row.revenue !== 'number') return <Typography variant="body2">-</Typography>;
        try {
          return (
            <Typography variant="body2" fontWeight="medium">
              ${row.revenue.toLocaleString()}
            </Typography>
          );
        } catch (error) {
          return <Typography variant="body2">$0</Typography>;
        }
      },
    },
    {
      id: 'actions',
      label: t('dashboard.common.actions'),
      render: (row: Agency) => {
        if (!row) return <Typography variant="body2">-</Typography>;
        return (
          <IconButton size="small">
            <MoreVert fontSize="small" />
          </IconButton>
        );
      },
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
            {t('dashboard.admin.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('dashboard.admin.subtitle')}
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
          <Button variant="contained" startIcon={<PersonAdd />}>
            {t('dashboard.admin.addUser')}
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
              <BusinessCenter sx={{ mr: 1 }} /> {t('dashboard.admin.manageAgencies')}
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
            title={t('dashboard.admin.totalUsers')}
            value={stats?.totalUsers || 0}
            icon={<People />}
            trend={{
              value: stats?.trends.users || 0,
              label: t('dashboard.common.vsLastMonth'),
            }}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.admin.activeAgencies')}
            value={stats?.totalAgencies || 0}
            icon={<Business />}
            trend={{
              value: stats?.trends.agencies || 0,
              label: t('dashboard.common.vsLastMonth'),
            }}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.admin.pendingApprovals')}
            value={stats?.pendingApprovals || 0}
            icon={<Schedule />}
            trend={{
              value: stats?.trends.approvals || 0,
              label: t('dashboard.common.vsLastWeek'),
            }}
            color="warning"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('dashboard.admin.activeUsers')}
            value={stats?.activeUsers || 0}
            icon={<TrendingUp />}
            subtitle={t('dashboard.admin.last24Hours')}
            color="success"
            variant="gradient"
          />
        </Grid>
      </Grid>

      {/* Pending Approvals */}
      {approvals && approvals.length > 0 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('dashboard.admin.pendingApprovals')} ({approvals.length})
            </Typography>
            <List>
              {approvals.slice(0, 5).map((approval, index) => (
                <React.Fragment key={approval.id}>
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'warning.light' }}>
                        <Schedule />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={approval.title}
                      secondary={
                        <Box component="span">
                          <Typography variant="body2" color="text.secondary" component="span">
                            {approval.description}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" component="span" sx={{ display: 'block' }}>
                            {t('dashboard.admin.submittedBy')} {approval.submittedBy} • {new Date(approval.submittedAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getPriorityChip(approval.priority)}
                        <Button size="small" variant="outlined">
                          {t('dashboard.admin.review')}
                        </Button>
                      </Box>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < approvals.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
            {approvals.length > 5 && (
              <Button fullWidth variant="text" sx={{ mt: 2 }}>
                {t('dashboard.admin.viewAllApprovals')} ({approvals.length})
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label={t('dashboard.admin.users')} />
            <Tab label={t('dashboard.admin.agencies')} />
            <Tab label={t('dashboard.admin.reports')} />
          </Tabs>
        </Box>

        <CardContent>
          {currentTab === 0 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{t('dashboard.admin.userManagement')}</Typography>
                <SearchBar
                  value={searchQuery}
                  onSearch={setSearchQuery}
                  placeholder={t('dashboard.admin.searchUsers')}
                  size="small"
                  fullWidth={false}
                  sx={{ width: 300 }}
                />
              </Box>
              <DataTable
                data={(users || []).filter(user => user && user.id && user.name)}
                columns={userColumns}
                loading={usersLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: (users || []).filter(user => user && user.id && user.name).length,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}

          {currentTab === 1 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{t('dashboard.admin.agencyManagement')}</Typography>
                <SearchBar
                  value={searchQuery}
                  onSearch={setSearchQuery}
                  placeholder={t('dashboard.admin.searchAgencies')}
                  size="small"
                  fullWidth={false}
                  sx={{ width: 300 }}
                />
              </Box>
              <DataTable
                data={(agencies || []).filter(agency => agency && agency.id && agency.name)}
                columns={agencyColumns}
                loading={agenciesLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: (agencies || []).filter(agency => agency && agency.id && agency.name).length,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}

          {currentTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {t('dashboard.admin.reportsAnalytics')}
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

export default AdminDashboard;