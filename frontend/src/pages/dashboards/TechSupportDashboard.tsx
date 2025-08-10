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
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  LinearProgress,
  Alert,
  Grid,
} from '@mui/material';
import {
  Support,
  BugReport,
  Speed,
  Security,
  Assignment,
  PriorityHigh,
  CheckCircle,
  Schedule,
  MoreVert,
  Refresh,
  Add,
  FilterList,
  Chat,
  Phone,
  Email,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import StatsCard from '../../components/common/StatsCard';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface SupportStats {
  totalTickets: number;
  openTickets: number;
  resolvedToday: number;
  avgResponseTime: number;
  systemUptime: number;
  trends: {
    tickets: number;
    resolution: number;
    responseTime: number;
  };
}

interface SupportTicket {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  category: 'technical' | 'billing' | 'account' | 'feature_request' | 'bug';
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  responseTime?: number;
  resolutionTime?: number;
}

interface SystemMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
  threshold: number;
  lastUpdated: string;
}

interface KnowledgeBaseArticle {
  id: string;
  title: string;
  category: string;
  views: number;
  helpful: number;
  lastUpdated: string;
}

const TechSupportDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const [currentTab, setCurrentTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Fetch support stats
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['support-stats'],
    queryFn: async (): Promise<SupportStats> => {
      const response = await apiClient.get('/support/stats');
      return response.data;
    },
    staleTime: 2 * 60 * 1000,
  });

  // Fetch support tickets
  const { data: tickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ['support-tickets', searchQuery, filterStatus],
    queryFn: async (): Promise<SupportTicket[]> => {
      const response = await apiClient.get('/support/tickets', {
        params: { search: searchQuery, status: filterStatus },
      });
      return response.data;
    },
    staleTime: 1 * 60 * 1000,
  });

  // Fetch system metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['system-metrics'],
    queryFn: async (): Promise<SystemMetric[]> => {
      const response = await apiClient.get('/support/metrics');
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
  });

  // Fetch knowledge base articles
  const { data: articles, isLoading: articlesLoading } = useQuery({
    queryKey: ['kb-articles'],
    queryFn: async (): Promise<KnowledgeBaseArticle[]> => {
      const response = await apiClient.get('/support/knowledge-base');
      return response.data;
    },
    staleTime: 10 * 60 * 1000,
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

  const getPriorityChip = (priority: string) => {
    const config = {
      low: { color: 'info' as const, label: 'Low', variant: 'outlined' as const },
      medium: { color: 'warning' as const, label: 'Medium', variant: 'outlined' as const },
      high: { color: 'error' as const, label: 'High', variant: 'outlined' as const },
      critical: { color: 'error' as const, label: 'Critical', variant: 'filled' as const },
    };
    const { color, label, variant } = config[priority as keyof typeof config] || config.low;
    return <Chip size="small" color={color} label={label} variant={variant} />;
  };

  const getStatusChip = (status: string) => {
    const config = {
      open: { color: 'error' as const, label: 'Open', variant: 'outlined' as const },
      in_progress: { color: 'warning' as const, label: 'In Progress', variant: 'outlined' as const },
      resolved: { color: 'success' as const, label: 'Resolved', variant: 'outlined' as const },
      closed: { color: 'default' as const, label: 'Closed', variant: 'outlined' as const },
    };
    const { color, label, variant } = config[status as keyof typeof config] || config.open;
    return <Chip size="small" color={color} label={label} variant={variant} />;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical':
        return <Support fontSize="small" />;
      case 'bug':
        return <BugReport fontSize="small" />;
      case 'billing':
        return <Assignment fontSize="small" />;
      case 'security':
        return <Security fontSize="small" />;
      default:
        return <Support fontSize="small" />;
    }
  };

  const getMetricStatus = (metric: SystemMetric) => {
    const percentage = (metric.value / metric.threshold) * 100;
    if (metric.status === 'critical') return { color: 'error' as const, value: percentage };
    if (metric.status === 'warning') return { color: 'warning' as const, value: percentage };
    return { color: 'success' as const, value: percentage };
  };

  const ticketColumns = [
    {
      id: 'ticket',
      label: 'Ticket',
      render: (row: SupportTicket) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {getCategoryIcon(row.category)}
          <Box>
            <Typography variant="body2" fontWeight="medium">
              #{row.id.slice(-6)} - {row.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.category.replace('_', ' ').toUpperCase()}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'priority',
      label: 'Priority',
      render: (row: SupportTicket) => getPriorityChip(row.priority),
    },
    {
      id: 'status',
      label: 'Status',
      render: (row: SupportTicket) => getStatusChip(row.status),
    },
    {
      id: 'assignedTo',
      label: 'Assigned To',
      render: (row: SupportTicket) => (
        <Typography variant="body2">
          {row.assignedTo || 'Unassigned'}
        </Typography>
      ),
    },
    {
      id: 'createdAt',
      label: 'Created',
      render: (row: SupportTicket) => (
        <Typography variant="body2" color="text.secondary">
          {new Date(row.createdAt).toLocaleDateString()}
        </Typography>
      ),
    },
    {
      id: 'actions',
      label: 'Actions',
      render: (row: SupportTicket) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton size="small">
            <Chat fontSize="small" />
          </IconButton>
          <IconButton size="small">
            <MoreVert fontSize="small" />
          </IconButton>
        </Box>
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
            Tech Support Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage support tickets, monitor system health, and assist users.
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
          <Button variant="contained" startIcon={<Add />}>
            New Ticket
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
              <FilterList sx={{ mr: 1 }} /> Advanced Filters
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Phone sx={{ mr: 1 }} /> Call Center
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Email sx={{ mr: 1 }} /> Email Templates
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Critical Alerts */}
      {metrics && metrics.some(m => m.status === 'critical') && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="subtitle2">Critical System Issues Detected</Typography>
          <Typography variant="body2">
            {metrics.filter(m => m.status === 'critical').length} critical metrics require immediate attention.
          </Typography>
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Total Tickets"
            value={stats?.totalTickets || 0}
            icon={<Support />}
            trend={{
              value: stats?.trends.tickets || 0,
              label: 'vs last week',
            }}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Open Tickets"
            value={stats?.openTickets || 0}
            icon={<PriorityHigh />}
            subtitle="Needs attention"
            color="error"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Resolved Today"
            value={stats?.resolvedToday || 0}
            icon={<CheckCircle />}
            trend={{
              value: stats?.trends.resolution || 0,
              label: 'vs yesterday',
            }}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title="Avg Response Time"
            value={`${stats?.avgResponseTime || 0}h`}
            icon={<Schedule />}
            trend={{
              value: stats?.trends.responseTime || 0,
              label: 'vs last week',
            }}
            color="info"
            variant="gradient"
          />
        </Grid>
      </Grid>

      {/* System Health */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                System Health
              </Typography>
              {metrics?.slice(0, 4).map((metric) => {
                const status = getMetricStatus(metric);
                return (
                  <Box key={metric.id} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">{metric.name}</Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {metric.value}{metric.unit}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(status.value, 100)}
                      color={status.color}
                      sx={{ height: 6, borderRadius: 1 }}
                    />
                  </Box>
                );
              })}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                System Uptime
              </Typography>
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="h3" color="success.main">
                  {stats?.systemUptime || 99.9}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Last 30 days
                </Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                All systems operational. Last incident: 3 days ago
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label="Support Tickets" />
            <Tab label="Knowledge Base" />
            <Tab label="System Monitoring" />
          </Tabs>
        </Box>

        <CardContent>
          {currentTab === 0 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">Support Tickets</Typography>
                <SearchBar
                  value={searchQuery}
                  onSearch={setSearchQuery}
                  placeholder="Search tickets..."
                  size="small"
                  fullWidth={false}
                  sx={{ width: 300 }}
                />
              </Box>
              <DataTable
                data={tickets || []}
                columns={ticketColumns}
                loading={ticketsLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: tickets?.length || 0,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}

          {currentTab === 1 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">Knowledge Base</Typography>
                <Button variant="contained" startIcon={<Add />}>
                  Add Article
                </Button>
              </Box>
              <Grid container spacing={2}>
                {articles?.slice(0, 6).map((article) => (
                  <Grid size={{ xs: 12, md: 6 }} key={article.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          {article.title}
                        </Typography>
                        <Chip size="small" label={article.category} sx={{ mb: 1 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            {article.views} views • {article.helpful} helpful
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Updated {new Date(article.lastUpdated).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {currentTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                System Monitoring
              </Typography>
              <Grid container spacing={3}>
                {metrics?.map((metric) => {
                  const status = getMetricStatus(metric);
                  return (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={metric.id}>
                      <Card>
                        <CardContent>
                          <Typography variant="subtitle2" gutterBottom>
                            {metric.name}
                          </Typography>
                          <Typography variant="h4" color={`${status.color}.main`}>
                            {metric.value}{metric.unit}
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(status.value, 100)}
                            color={status.color}
                            sx={{ mt: 1, height: 4, borderRadius: 1 }}
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                            Last updated: {new Date(metric.lastUpdated).toLocaleTimeString()}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default TechSupportDashboard;