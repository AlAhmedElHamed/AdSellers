import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp,
  AttachMoney,
  AccountBalance,
  Download,
  Refresh,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import StatsCard from '../../../components/common/StatsCard';
import DataTable from '../../../components/common/DataTable';

interface RevenueStats {
  totalRevenue: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  averageRevenuePerUser: number;
  revenueGrowth: number;
  activeSubscriptions: number;
  churnRate: number;
  lifetimeValue: number;
}

interface RevenueData {
  month: string;
  revenue: number;
  subscriptions: number;
  churn: number;
}

interface OrganizationRevenue {
  id: string;
  name: string;
  plan: string;
  monthlyRevenue: number;
  totalRevenue: number;
  subscriptionDate: string;
  status: 'active' | 'cancelled' | 'past_due';
  growth: number;
}

interface RevenueByPlan {
  plan: string;
  revenue: number;
  subscribers: number;
  percentage: number;
  color: string;
}

const RevenueAnalytics: React.FC = () => {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState('12months');
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  // Fetch revenue statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['revenue-stats', timeRange],
    queryFn: async (): Promise<RevenueStats> => {
      const response = await fetch(`/api/v1/superadmin/financial-management/revenue/stats?period=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.data || result;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch revenue trend data
  const { data: revenueData, isLoading: revenueLoading } = useQuery({
    queryKey: ['revenue-trend', timeRange, selectedMetric],
    queryFn: async (): Promise<RevenueData[]> => {
      const response = await fetch(`/api/v1/superadmin/financial-management/revenue/trend?period=${timeRange}&metric=${selectedMetric}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.data || [];
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch top organizations by revenue
  const { data: topOrganizations, isLoading: orgsLoading } = useQuery({
    queryKey: ['top-organizations', timeRange],
    queryFn: async (): Promise<OrganizationRevenue[]> => {
      const response = await fetch(`/api/v1/superadmin/financial-management/revenue/organizations?period=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.data || [];
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch revenue by plan
  const { data: revenueByPlan } = useQuery({
    queryKey: ['revenue-by-plan', timeRange],
    queryFn: async (): Promise<RevenueByPlan[]> => {
      const response = await fetch(`/api/v1/superadmin/financial-management/revenue/plans?period=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.data || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handleTimeRangeChange = useCallback((range: string) => {
    setTimeRange(range);
  }, []);

  const handleMetricChange = useCallback((metric: string) => {
    setSelectedMetric(metric);
  }, []);

  const handleExportData = useCallback(() => {
    // Export functionality would be implemented here
    console.log('Exporting revenue data...');
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'cancelled':
        return 'error';
      case 'past_due':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const organizationColumns = [
    {
      id: 'name' as keyof OrganizationRevenue,
      label: t('revenue.organization'),
      render: (row: OrganizationRevenue) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {row.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.plan} Plan
          </Typography>
        </Box>
      ),
    },
    {
      id: 'monthlyRevenue' as keyof OrganizationRevenue,
      label: t('revenue.monthlyRevenue'),
      render: (row: OrganizationRevenue) => (
        <Typography variant="body2" fontWeight="medium">
          {formatCurrency(row.monthlyRevenue)}
        </Typography>
      ),
    },
    {
      id: 'totalRevenue' as keyof OrganizationRevenue,
      label: t('revenue.totalRevenue'),
      render: (row: OrganizationRevenue) => (
        <Typography variant="body2" fontWeight="medium">
          {formatCurrency(row.totalRevenue)}
        </Typography>
      ),
    },
    {
      id: 'growth' as keyof OrganizationRevenue,
      label: t('revenue.growth'),
      render: (row: OrganizationRevenue) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {row.growth > 0 ? (
            <TrendingUp fontSize="small" color="success" />
          ) : (
            <TrendingDown fontSize="small" color="error" />
          )}
          <Typography
            variant="body2"
            color={row.growth > 0 ? 'success.main' : 'error.main'}
            fontWeight="medium"
          >
            {formatPercentage(row.growth)}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'status' as keyof OrganizationRevenue,
      label: t('revenue.status'),
      render: (row: OrganizationRevenue) => (
        <Chip
          size="small"
          label={row.status}
          color={getStatusColor(row.status) as any}
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('financial.revenue.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('financial.revenue.description')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t('revenue.timeRange')}</InputLabel>
            <Select
              value={timeRange}
              label={t('revenue.timeRange')}
              onChange={(e) => handleTimeRangeChange(e.target.value)}
            >
              <MenuItem value="3months">3 Months</MenuItem>
              <MenuItem value="6months">6 Months</MenuItem>
              <MenuItem value="12months">12 Months</MenuItem>
              <MenuItem value="24months">24 Months</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExportData}
          >
            {t('common.export')}
          </Button>
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={() => window.location.reload()}
          >
            {t('common.refresh')}
          </Button>
        </Box>
      </Box>

      {/* Revenue Statistics Cards */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title={t('revenue.stats.totalRevenue')}
              value={formatCurrency(stats?.totalRevenue || 0)}
              icon={<AttachMoney />}
              trend={{
                value: stats?.revenueGrowth || 0,
                label: t('revenue.vsLastPeriod'),
              }}
              color="primary"
              loading={statsLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title={t('revenue.stats.monthlyRevenue')}
              value={formatCurrency(stats?.monthlyRevenue || 0)}
              icon={<Receipt />}
              color="success"
              loading={statsLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title={t('revenue.stats.activeSubscriptions')}
              value={stats?.activeSubscriptions || 0}
              icon={<Business />}
              color="info"
              loading={statsLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatsCard
              title={t('revenue.stats.averageRevenue')}
              value={formatCurrency(stats?.averageRevenuePerUser || 0)}
              icon={<AccountBalance />}
              color="secondary"
              loading={statsLoading}
            />
          </Grid>
        </Grid>
      </Box>
      {/* Revenue Trend Chart */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{t('revenue.trendChart')}</Typography>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>{t('revenue.metric')}</InputLabel>
                  <Select
                    value={selectedMetric}
                    label={t('revenue.metric')}
                    onChange={(e) => handleMetricChange(e.target.value)}
                  >
                    <MenuItem value="revenue">Revenue</MenuItem>
                    <MenuItem value="subscriptions">Subscriptions</MenuItem>
                    <MenuItem value="churn">Churn Rate</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              
              {revenueLoading ? (
                <LinearProgress />
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => selectedMetric === 'revenue' ? formatCurrency(Number(value)) : value} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey={selectedMetric}
                      stroke="#1976d2"
                      fill="#1976d2"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} lg={4}>
            <Card>
              <CardContent>
              <Typography variant="h6" gutterBottom>
                {t('revenue.byPlan')}
              </Typography>
              {revenueByPlan && revenueByPlan.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={revenueByPlan}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ plan, percentage }) => `${plan} (${percentage}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="revenue"
                    >
                      {revenueByPlan.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">
                    {t('common.noDataAvailable')}
                  </Typography>
                </Box>
              )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Top Organizations by Revenue */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {t('revenue.topOrganizations')}
          </Typography>
          
          <DataTable
            data={topOrganizations || []}
            columns={organizationColumns}
            loading={orgsLoading}
            pagination={{
              page: 0,
              rowsPerPage: 10,
              total: topOrganizations?.length || 0,
              onPageChange: () => {},
              onRowsPerPageChange: () => {}
            }}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default RevenueAnalytics;
