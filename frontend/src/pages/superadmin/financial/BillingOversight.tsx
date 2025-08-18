import React, { useState, useCallback } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Alert,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import {
  MoreVert,
  Edit,
  Block,
  CheckCircle,
  Warning,
  Receipt,
  CreditCard,
  AccountBalance,
  Business,
  Visibility,
  Download,
  Refresh,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import DataTable from '../../../components/common/DataTable';
import SearchBar from '../../../components/common/SearchBar';
import StatsCard from '../../../components/common/StatsCard';

interface BillingStats {
  totalSubscriptions: number;
  activeSubscriptions: number;
  pausedSubscriptions: number;
  cancelledSubscriptions: number;
  totalMRR: number;
  averageMRR: number;
  churnRate: number;
  pendingPayments: number;
}

interface Subscription {
  id: string;
  organizationId: string;
  organizationName: string;
  plan: string;
  status: 'active' | 'paused' | 'cancelled' | 'past_due' | 'trialing';
  billingCycle: 'monthly' | 'yearly';
  amount: number;
  currency: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  nextBillingDate: string;
  paymentMethod: string;
  lastPaymentDate?: string;
  lastPaymentAmount?: number;
  createdAt: string;
  cancelledAt?: string;
  trialEnd?: string;
}

interface Invoice {
  id: string;
  subscriptionId: string;
  organizationName: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  dueDate: string;
  paidDate?: string;
  createdAt: string;
  description: string;
}

const BillingOversight: React.FC = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'view' | 'edit' | 'suspend' | 'cancel'>('view');
  const [currentTab, setCurrentTab] = useState(0);

  // Fetch billing statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['billing-stats'],
    queryFn: async (): Promise<BillingStats> => {
      const response = await fetch('/api/v1/superadmin/financial-management/billing/stats', {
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

  // Fetch subscriptions
  const { data: subscriptions, isLoading: subscriptionsLoading } = useQuery({
    queryKey: ['subscriptions', searchQuery, statusFilter, planFilter],
    queryFn: async (): Promise<Subscription[]> => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (planFilter !== 'all') params.append('plan', planFilter);

      const response = await fetch(`/api/v1/superadmin/financial-management/billing/subscriptions?${params}`, {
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

  // Fetch recent invoices
  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ['recent-invoices'],
    queryFn: async (): Promise<Invoice[]> => {
      const response = await fetch('/api/v1/superadmin/financial-management/billing/invoices', {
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

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleActionClick = (event: React.MouseEvent<HTMLElement>, subscription: Subscription) => {
    event.stopPropagation();
    setSelectedSubscription(subscription);
    setActionMenuAnchor(event.currentTarget);
  };

  const handleActionClose = () => {
    setActionMenuAnchor(null);
    setSelectedSubscription(null);
  };

  const handleDialogOpen = (type: 'view' | 'edit' | 'suspend' | 'cancel', subscription?: Subscription) => {
    setDialogType(type);
    setSelectedSubscription(subscription || null);
    setDialogOpen(true);
    handleActionClose();
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedSubscription(null);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'paused':
        return 'warning';
      case 'cancelled':
        return 'error';
      case 'past_due':
        return 'error';
      case 'trialing':
        return 'info';
      default:
        return 'default';
    }
  };

  const getInvoiceStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'failed':
        return 'error';
      case 'refunded':
        return 'info';
      default:
        return 'default';
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const subscriptionColumns = [
    {
      id: 'organizationName' as keyof Subscription,
      label: t('billing.organization'),
      render: (row: Subscription) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {row.organizationName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.plan} Plan
          </Typography>
        </Box>
      ),
    },
    {
      id: 'status' as keyof Subscription,
      label: t('billing.status'),
      render: (row: Subscription) => (
        <Chip
          size="small"
          label={row.status}
          color={getStatusColor(row.status) as any}
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      id: 'amount' as keyof Subscription,
      label: t('billing.amount'),
      render: (row: Subscription) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {formatCurrency(row.amount, row.currency)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.billingCycle}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'nextBillingDate' as keyof Subscription,
      label: t('billing.nextBilling'),
      render: (row: Subscription) => (
        <Typography variant="body2">
          {new Date(row.nextBillingDate).toLocaleDateString()}
        </Typography>
      ),
    },
    {
      id: 'paymentMethod' as keyof Subscription,
      label: t('billing.paymentMethod'),
      render: (row: Subscription) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CreditCard fontSize="small" color="action" />
          <Typography variant="body2">{row.paymentMethod}</Typography>
        </Box>
      ),
    },
    {
      id: 'actions' as keyof Subscription,
      label: t('common.actions'),
      render: (row: Subscription) => (
        <IconButton
          size="small"
          onClick={(e) => handleActionClick(e, row)}
        >
          <MoreVert />
        </IconButton>
      ),
    },
  ];

  const invoiceColumns = [
    {
      id: 'organizationName' as keyof Invoice,
      label: t('billing.organization'),
      render: (row: Invoice) => (
        <Typography variant="body2" fontWeight="medium">
          {row.organizationName}
        </Typography>
      ),
    },
    {
      id: 'amount' as keyof Invoice,
      label: t('billing.amount'),
      render: (row: Invoice) => (
        <Typography variant="body2" fontWeight="medium">
          {formatCurrency(row.amount, row.currency)}
        </Typography>
      ),
    },
    {
      id: 'status' as keyof Invoice,
      label: t('billing.status'),
      render: (row: Invoice) => (
        <Chip
          size="small"
          label={row.status}
          color={getInvoiceStatusColor(row.status) as any}
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      id: 'dueDate' as keyof Invoice,
      label: t('billing.dueDate'),
      render: (row: Invoice) => (
        <Typography variant="body2">
          {new Date(row.dueDate).toLocaleDateString()}
        </Typography>
      ),
    },
    {
      id: 'paidDate' as keyof Invoice,
      label: t('billing.paidDate'),
      render: (row: Invoice) => (
        <Typography variant="body2">
          {row.paidDate ? new Date(row.paidDate).toLocaleDateString() : 'N/A'}
        </Typography>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('financial.billing.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('financial.billing.description')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<Download />}
          >
            {t('billing.exportBilling')}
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

      {/* Billing Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('billing.stats.totalSubscriptions')}
            value={stats?.totalSubscriptions || 0}
            icon={<Business />}
            color="primary"
            loading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('billing.stats.activeSubscriptions')}
            value={stats?.activeSubscriptions || 0}
            icon={<CheckCircle />}
            color="success"
            loading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('billing.stats.totalMRR')}
            value={formatCurrency(stats?.totalMRR || 0)}
            icon={<AccountBalance />}
            color="info"
            loading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('billing.stats.pendingPayments')}
            value={stats?.pendingPayments || 0}
            icon={<Warning />}
            color="warning"
            loading={statsLoading}
          />
        </Grid>
      </Grid>

      {/* Tabs for Subscriptions and Invoices */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label={t('billing.subscriptions')} />
            <Tab label={t('billing.invoices')} />
          </Tabs>
        </Box>

        <CardContent>
          {currentTab === 0 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h6">{t('billing.subscriptionsList')}</Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>{t('billing.filterByStatus')}</InputLabel>
                    <Select
                      value={statusFilter}
                      label={t('billing.filterByStatus')}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <MenuItem value="all">{t('common.all')}</MenuItem>
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="paused">Paused</MenuItem>
                      <MenuItem value="cancelled">Cancelled</MenuItem>
                      <MenuItem value="past_due">Past Due</MenuItem>
                      <MenuItem value="trialing">Trialing</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>{t('billing.filterByPlan')}</InputLabel>
                    <Select
                      value={planFilter}
                      label={t('billing.filterByPlan')}
                      onChange={(e) => setPlanFilter(e.target.value)}
                    >
                      <MenuItem value="all">{t('common.all')}</MenuItem>
                      <MenuItem value="starter">Starter</MenuItem>
                      <MenuItem value="professional">Professional</MenuItem>
                      <MenuItem value="enterprise">Enterprise</MenuItem>
                    </Select>
                  </FormControl>
                  <Box sx={{ width: 300 }}>
                    <SearchBar
                      value={searchQuery}
                      onSearch={handleSearch}
                      placeholder={t('billing.searchSubscriptions')}
                      size="small"
                      fullWidth={false}
                    />
                  </Box>
                </Box>
              </Box>
              
              <DataTable
                data={subscriptions || []}
                columns={subscriptionColumns}
                loading={subscriptionsLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: subscriptions?.length || 0,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}

          {currentTab === 1 && (
            <Box>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6">{t('billing.recentInvoices')}</Typography>
              </Box>
              
              <DataTable
                data={invoices || []}
                columns={invoiceColumns}
                loading={invoicesLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: invoices?.length || 0,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={handleActionClose}
      >
        <MenuItem onClick={() => handleDialogOpen('view', selectedSubscription!)}>
          <Visibility sx={{ mr: 1 }} />
          {t('common.view')}
        </MenuItem>
        <MenuItem onClick={() => handleDialogOpen('edit', selectedSubscription!)}>
          <Edit sx={{ mr: 1 }} />
          {t('common.edit')}
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleDialogOpen('suspend', selectedSubscription!)}>
          <Pause sx={{ mr: 1 }} />
          {t('billing.suspend')}
        </MenuItem>
        <MenuItem onClick={() => handleDialogOpen('cancel', selectedSubscription!)}>
          <Block sx={{ mr: 1 }} />
          {t('billing.cancel')}
        </MenuItem>
      </Menu>

      {/* Subscription Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {dialogType === 'view' && t('billing.viewSubscription')}
          {dialogType === 'edit' && t('billing.editSubscription')}
          {dialogType === 'suspend' && t('billing.suspendSubscription')}
          {dialogType === 'cancel' && t('billing.cancelSubscription')}
        </DialogTitle>
        <DialogContent>
          {(dialogType === 'suspend' || dialogType === 'cancel') ? (
            <Box sx={{ pt: 2 }}>
              <Alert severity="warning" sx={{ mb: 2 }}>
                {dialogType === 'suspend' 
                  ? t('billing.suspendWarning')
                  : t('billing.cancelWarning')
                }
              </Alert>
              <Typography variant="body1">
                {t('billing.confirmAction', { 
                  action: dialogType,
                  organization: selectedSubscription?.organizationName 
                })}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label={t('billing.organization')}
                    value={selectedSubscription?.organizationName || ''}
                    disabled
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label={t('billing.plan')}
                    value={selectedSubscription?.plan || ''}
                    disabled={dialogType === 'view'}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label={t('billing.amount')}
                    value={selectedSubscription ? formatCurrency(selectedSubscription.amount, selectedSubscription.currency) : ''}
                    disabled={dialogType === 'view'}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel>{t('billing.billingCycle')}</InputLabel>
                    <Select
                      value={selectedSubscription?.billingCycle || 'monthly'}
                      label={t('billing.billingCycle')}
                      disabled={dialogType === 'view'}
                    >
                      <MenuItem value="monthly">Monthly</MenuItem>
                      <MenuItem value="yearly">Yearly</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={t('billing.nextBillingDate')}
                    value={selectedSubscription ? new Date(selectedSubscription.nextBillingDate).toLocaleDateString() : ''}
                    disabled
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>
            {t('common.cancel')}
          </Button>
          {dialogType !== 'view' && (
            <Button 
              variant="contained" 
              color={dialogType === 'cancel' ? 'error' : 'primary'}
              onClick={handleDialogClose}
            >
              {dialogType === 'edit' && t('common.save')}
              {dialogType === 'suspend' && t('billing.suspend')}
              {dialogType === 'cancel' && t('billing.cancel')}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BillingOversight;
