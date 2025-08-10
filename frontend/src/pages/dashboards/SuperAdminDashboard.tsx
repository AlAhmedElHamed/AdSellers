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
  Alert,
  Divider,
  Grid,
} from '@mui/material';
import {
  Dashboard,
  People,
  Business,
  Campaign,
  Analytics,
  Settings,
  Notifications,
  Security,
  TrendingUp,
  TrendingDown,
  Warning,
  CheckCircle,
  MoreVert,
  Add,
  Refresh,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import StatsCard from '../../components/common/StatsCard';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface DashboardStats {
  totalUsers: number;
  totalAgencies: number;
  totalCampaigns: number;
  totalRevenue: number;
  activeUsers: number;
  systemHealth: 'healthy' | 'warning' | 'critical';
  trends: {
    users: number;
    agencies: number;
    campaigns: number;
    revenue: number;
  };
}

interface SystemAlert {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  timestamp: string;
  resolved: boolean;
}

interface RecentActivity {
  id: string;
  type: 'user_registration' | 'agency_created' | 'campaign_launched' | 'payment_received';
  description: string;
  user: string;
  timestamp: string;
  status: 'success' | 'pending' | 'failed';
}

const SuperAdminDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [currentTab, setCurrentTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['superadmin-stats'],
    queryFn: async (): Promise<DashboardStats> => {
      const response = await apiClient.get('/admin/dashboard/stats');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch system alerts
  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['system-alerts'],
    queryFn: async (): Promise<SystemAlert[]> => {
      const response = await apiClient.get('/admin/alerts');
      return response.data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch recent activity
  const { data: activities, isLoading: activitiesLoading } = useQuery({
    queryKey: ['recent-activities', searchQuery],
    queryFn: async (): Promise<RecentActivity[]> => {
      const response = await apiClient.get('/admin/activities', {
        params: { search: searchQuery, limit: 50 },
      });
      return response.data;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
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

  const getSystemHealthColor = (health: string) => {
    switch (health) {
      case 'healthy':
        return 'success';
      case 'warning':
        return 'warning';
      case 'critical':
        return 'error';
      default:
        return 'info';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_registration':
        return <People fontSize="small" />;
      case 'agency_created':
        return <Business fontSize="small" />;
      case 'campaign_launched':
        return <Campaign fontSize="small" />;
      case 'payment_received':
        return <TrendingUp fontSize="small" />;
      default:
        return <Dashboard fontSize="small" />;
    }
  };

  const getStatusChip = (status: string) => {
    const config = {
      success: { color: 'success' as const, label: 'Success' },
      pending: { color: 'warning' as const, label: 'Pending' },
      failed: { color: 'error' as const, label: 'Failed' },
    };
    const { color, label } = config[status as keyof typeof config] || config.pending;
    return <Chip size="small" color={color} label={label} />;
  };

  const activityColumns = [
    {
      id: 'type',
      label: 'Type',
      render: (row: RecentActivity) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {getActivityIcon(row.type)}
          <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
            {row.type.replace('_', ' ')}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'description',
      label: 'Description',
      render: (row: RecentActivity) => (
        <Typography variant="body2">{row.description}</Typography>
      ),
    },
    {
      id: 'user',
      label: 'User',
      render: (row: RecentActivity) => (
        <Typography variant="body2" fontWeight="medium">
          {row.user}
        </Typography>
      ),
    },
    {
      id: 'status',
      label: 'Status',
      render: (row: RecentActivity) => getStatusChip(row.status),
    },
    {
      id: 'timestamp',
      label: 'Time',
      render: (row: RecentActivity) => (
        <Typography variant="body2" color="text.secondary">
          {new Date(row.timestamp).toLocaleString()}
        </Typography>
      ),
    },
  ];

  if (statsLoading) {
    return <LoadingSpinner variant="circular" size="large" message="Loading dashboard..." />;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Super Admin Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Welcome back, {user?.name}. Here's what's happening with your platform.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => refetchStats()}
          >
            Refresh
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
              <Settings sx={{ mr: 1 }} /> System Settings
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Security sx={{ mr: 1 }} /> Security Center
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Analytics sx={{ mr: 1 }} /> Advanced Analytics
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* System Alerts */}
      {alerts && alerts.filter(alert => !alert.resolved).length > 0 && (
        <Box sx={{ mb: 3 }}>
          {alerts
            .filter(alert => !alert.resolved)
            .slice(0, 3)
            .map((alert) => (
              <Alert
                key={alert.id}
                severity={alert.type}
                sx={{ mb: 1 }}
                action={
                  <Button size="small" color="inherit">
                    Resolve
                  </Button>
                }
              >
                <Typography variant="subtitle2">{alert.title}</Typography>
                <Typography variant="body2">{alert.message}</Typography>
              </Alert>
            ))}
        </Box>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            icon={<People />}
            trend={{
              value: stats?.trends.users || 0,
              label: 'vs last month',
            }}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Active Agencies"
            value={stats?.totalAgencies || 0}
            icon={<Business />}
            trend={{
              value: stats?.trends.agencies || 0,
              label: 'vs last month',
            }}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Campaigns"
            value={stats?.totalCampaigns || 0}
            icon={<Campaign />}
            trend={{
              value: stats?.trends.campaigns || 0,
              label: 'vs last month',
            }}
            color="info"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Revenue"
            value={`$${(stats?.totalRevenue || 0).toLocaleString()}`}
            icon={<TrendingUp />}
            trend={{
              value: stats?.trends.revenue || 0,
              label: 'vs last month',
            }}
            color="success"
            variant="gradient"
          />
        </Grid>
      </Grid>

      {/* System Health */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <CheckCircle color={getSystemHealthColor(stats?.systemHealth || 'healthy')} />
                <Typography variant="h6">System Health</Typography>
              </Box>
              <Chip
                label={stats?.systemHealth?.toUpperCase() || 'UNKNOWN'}
                color={getSystemHealthColor(stats?.systemHealth || 'healthy')}
                variant="filled"
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                All systems operational. Last check: {new Date().toLocaleTimeString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <People color="primary" />
                <Typography variant="h6">Active Users</Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {stats?.activeUsers || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Users online in the last 24 hours
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Warning color="warning" />
                <Typography variant="h6">Alerts</Typography>
              </Box>
              <Typography variant="h4" color="warning.main">
                {alerts?.filter(alert => !alert.resolved).length || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Unresolved system alerts
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs for detailed views */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label="Recent Activity" />
            <Tab label="User Management" />
            <Tab label="System Logs" />
            <Tab label="Analytics" />
          </Tabs>
        </Box>

        <CardContent>
          {currentTab === 0 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">Recent Activity</Typography>
                <SearchBar
                  value={searchQuery}
                  onSearch={setSearchQuery}
                  placeholder="Search activities..."
                  size="small"
                  fullWidth={false}
                  sx={{ width: 300 }}
                />
              </Box>
              <DataTable
                data={activities || []}
                columns={activityColumns}
                loading={activitiesLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: activities?.length || 0,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}

          {currentTab === 1 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">User Management</Typography>
                <Button variant="contained" startIcon={<Add />}>
                  Add User
                </Button>
              </Box>
              <Typography variant="body2" color="text.secondary">
                User management interface will be implemented here.
              </Typography>
            </Box>
          )}

          {currentTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                System Logs
              </Typography>
              <Typography variant="body2" color="text.secondary">
                System logs and audit trail will be displayed here.
              </Typography>
            </Box>
          )}

          {currentTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Advanced Analytics
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Detailed analytics and reporting will be available here.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default SuperAdminDashboard;