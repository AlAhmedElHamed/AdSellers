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
  FormControl,
  InputLabel,
  Select,
  Grid,
  Alert,
  Tabs,
  Tab,
  LinearProgress,
  Divider,
} from '@mui/material';
import {
  MoreVert,
  Payment,
  CreditCard,
  AccountBalance,
  Error,
  CheckCircle,
  Warning,
  Refresh,
  Download,
  Visibility,
  Settings,
  TrendingUp,
  TrendingDown,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import DataTable from '../../../components/common/DataTable';
import SearchBar from '../../../components/common/SearchBar';
import StatsCard from '../../../components/common/StatsCard';

interface PaymentStats {
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  pendingTransactions: number;
  totalVolume: number;
  averageTransactionValue: number;
  successRate: number;
  declineRate: number;
}

interface Transaction {
  id: string;
  organizationId: string;
  organizationName: string;
  amount: number;
  currency: string;
  status: 'success' | 'failed' | 'pending' | 'refunded' | 'disputed';
  paymentMethod: string;
  gateway: string;
  transactionId: string;
  createdAt: string;
  processedAt?: string;
  failureReason?: string;
  refundAmount?: number;
  fees: number;
}

interface PaymentGateway {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'maintenance';
  successRate: number;
  averageProcessingTime: number;
  totalVolume: number;
  transactionCount: number;
  fees: number;
  lastUpdated: string;
}

interface PaymentTrend {
  date: string;
  volume: number;
  transactions: number;
  successRate: number;
}

const PaymentProcessing: React.FC = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [gatewayFilter, setGatewayFilter] = useState<string>('all');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'view' | 'refund' | 'dispute'>('view');
  const [currentTab, setCurrentTab] = useState(0);
  const [timeRange, setTimeRange] = useState('7days');

  // Fetch payment statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['payment-stats', timeRange],
    queryFn: async (): Promise<PaymentStats> => {
      const response = await fetch(`/api/v1/superadmin/financial-management/payments/stats?period=${timeRange}`, {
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
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Fetch transactions
  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['transactions', searchQuery, statusFilter, gatewayFilter],
    queryFn: async (): Promise<Transaction[]> => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (gatewayFilter !== 'all') params.append('gateway', gatewayFilter);

      const response = await fetch(`/api/v1/superadmin/financial-management/payments/transactions?${params}`, {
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
    staleTime: 1 * 60 * 1000, // 1 minute
  });

  // Fetch payment gateways
  const { data: gateways, isLoading: gatewaysLoading } = useQuery({
    queryKey: ['payment-gateways'],
    queryFn: async (): Promise<PaymentGateway[]> => {
      const response = await fetch('/api/v1/superadmin/financial-management/payments/gateways', {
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

  // Fetch payment trends
  const { data: trends, isLoading: trendsLoading } = useQuery({
    queryKey: ['payment-trends', timeRange],
    queryFn: async (): Promise<PaymentTrend[]> => {
      const response = await fetch(`/api/v1/superadmin/financial-management/payments/trends?period=${timeRange}`, {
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

  const handleActionClick = (event: React.MouseEvent<HTMLElement>, transaction: Transaction) => {
    event.stopPropagation();
    setSelectedTransaction(transaction);
    setActionMenuAnchor(event.currentTarget);
  };

  const handleActionClose = () => {
    setActionMenuAnchor(null);
    setSelectedTransaction(null);
  };

  const handleDialogOpen = (type: 'view' | 'refund' | 'dispute', transaction?: Transaction) => {
    setDialogType(type);
    setSelectedTransaction(transaction || null);
    setDialogOpen(true);
    handleActionClose();
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedTransaction(null);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'success';
      case 'failed':
        return 'error';
      case 'pending':
        return 'warning';
      case 'refunded':
        return 'info';
      case 'disputed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getGatewayStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      case 'maintenance':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const transactionColumns = [
    {
      id: 'organizationName' as keyof Transaction,
      label: t('payments.organization'),
      render: (row: Transaction) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {row.organizationName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.transactionId}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'amount' as keyof Transaction,
      label: t('payments.amount'),
      render: (row: Transaction) => (
        <Typography variant="body2" fontWeight="medium">
          {formatCurrency(row.amount, row.currency)}
        </Typography>
      ),
    },
    {
      id: 'status' as keyof Transaction,
      label: t('payments.status'),
      render: (row: Transaction) => (
        <Chip
          size="small"
          label={row.status}
          color={getStatusColor(row.status) as any}
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      id: 'paymentMethod' as keyof Transaction,
      label: t('payments.method'),
      render: (row: Transaction) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CreditCard fontSize="small" color="action" />
          <Typography variant="body2">{row.paymentMethod}</Typography>
        </Box>
      ),
    },
    {
      id: 'gateway' as keyof Transaction,
      label: t('payments.gateway'),
      render: (row: Transaction) => (
        <Typography variant="body2">{row.gateway}</Typography>
      ),
    },
    {
      id: 'createdAt' as keyof Transaction,
      label: t('payments.date'),
      render: (row: Transaction) => (
        <Typography variant="body2">
          {new Date(row.createdAt).toLocaleDateString()}
        </Typography>
      ),
    },
    {
      id: 'actions' as keyof Transaction,
      label: t('common.actions'),
      render: (row: Transaction) => (
        <IconButton
          size="small"
          onClick={(e) => handleActionClick(e, row)}
        >
          <MoreVert />
        </IconButton>
      ),
    },
  ];

  const gatewayColumns = [
    {
      id: 'name' as keyof PaymentGateway,
      label: t('payments.gateway'),
      render: (row: PaymentGateway) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Payment color="primary" />
          <Typography variant="body2" fontWeight="medium">
            {row.name}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'status' as keyof PaymentGateway,
      label: t('payments.status'),
      render: (row: PaymentGateway) => (
        <Chip
          size="small"
          label={row.status}
          color={getGatewayStatusColor(row.status) as any}
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      id: 'successRate' as keyof PaymentGateway,
      label: t('payments.successRate'),
      render: (row: PaymentGateway) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LinearProgress
            variant="determinate"
            value={row.successRate}
            sx={{ width: 60, height: 6 }}
            color={row.successRate > 95 ? 'success' : row.successRate > 90 ? 'warning' : 'error'}
          />
          <Typography variant="body2" fontWeight="medium">
            {formatPercentage(row.successRate)}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'totalVolume' as keyof PaymentGateway,
      label: t('payments.volume'),
      render: (row: PaymentGateway) => (
        <Typography variant="body2" fontWeight="medium">
          {formatCurrency(row.totalVolume)}
        </Typography>
      ),
    },
    {
      id: 'transactionCount' as keyof PaymentGateway,
      label: t('payments.transactions'),
      render: (row: PaymentGateway) => (
        <Typography variant="body2">{row.transactionCount.toLocaleString()}</Typography>
      ),
    },
    {
      id: 'fees' as keyof PaymentGateway,
      label: t('payments.fees'),
      render: (row: PaymentGateway) => (
        <Typography variant="body2">{formatCurrency(row.fees)}</Typography>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('financial.payments.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('financial.payments.description')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t('payments.timeRange')}</InputLabel>
            <Select
              value={timeRange}
              label={t('payments.timeRange')}
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="24hours">24 Hours</MenuItem>
              <MenuItem value="7days">7 Days</MenuItem>
              <MenuItem value="30days">30 Days</MenuItem>
              <MenuItem value="90days">90 Days</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<Download />}
          >
            {t('payments.exportTransactions')}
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

      {/* Payment Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('payments.stats.totalVolume')}
            value={formatCurrency(stats?.totalVolume || 0)}
            icon={<AccountBalance />}
            color="primary"
            loading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('payments.stats.successfulTransactions')}
            value={stats?.successfulTransactions || 0}
            icon={<CheckCircle />}
            color="success"
            loading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('payments.stats.successRate')}
            value={formatPercentage(stats?.successRate || 0)}
            icon={<TrendingUp />}
            color="info"
            loading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('payments.stats.failedTransactions')}
            value={stats?.failedTransactions || 0}
            icon={<Error />}
            color="error"
            loading={statsLoading}
          />
        </Grid>
      </Grid>

      {/* Payment Trends Chart */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {t('payments.trendsChart')}
          </Typography>
          
          {trendsLoading ? (
            <LinearProgress />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'volume' ? formatCurrency(Number(value)) : value,
                    name
                  ]}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="volume" fill="#1976d2" name="Volume" />
                <Line yAxisId="right" type="monotone" dataKey="successRate" stroke="#4caf50" name="Success Rate %" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Tabs for Transactions and Gateways */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label={t('payments.transactions')} />
            <Tab label={t('payments.gateways')} />
          </Tabs>
        </Box>

        <CardContent>
          {currentTab === 0 && (
            <Box>
              <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h6">{t('payments.transactionsList')}</Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>{t('payments.filterByStatus')}</InputLabel>
                    <Select
                      value={statusFilter}
                      label={t('payments.filterByStatus')}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <MenuItem value="all">{t('common.all')}</MenuItem>
                      <MenuItem value="success">Success</MenuItem>
                      <MenuItem value="failed">Failed</MenuItem>
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="refunded">Refunded</MenuItem>
                      <MenuItem value="disputed">Disputed</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>{t('payments.filterByGateway')}</InputLabel>
                    <Select
                      value={gatewayFilter}
                      label={t('payments.filterByGateway')}
                      onChange={(e) => setGatewayFilter(e.target.value)}
                    >
                      <MenuItem value="all">{t('common.all')}</MenuItem>
                      <MenuItem value="stripe">Stripe</MenuItem>
                      <MenuItem value="paypal">PayPal</MenuItem>
                      <MenuItem value="square">Square</MenuItem>
                    </Select>
                  </FormControl>
                  <Box sx={{ width: 300 }}>
                    <SearchBar
                      value={searchQuery}
                      onSearch={handleSearch}
                      placeholder={t('payments.searchTransactions')}
                      size="small"
                      fullWidth={false}
                    />
                  </Box>
                </Box>
              </Box>
              
              <DataTable
                data={transactions || []}
                columns={transactionColumns}
                loading={transactionsLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: transactions?.length || 0,
                  onPageChange: () => {},
                  onRowsPerPageChange: () => {}
                }}
              />
            </Box>
          )}

          {currentTab === 1 && (
            <Box>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6">{t('payments.gatewaysList')}</Typography>
              </Box>
              
              <DataTable
                data={gateways || []}
                columns={gatewayColumns}
                loading={gatewaysLoading}
                pagination={{
                  page: 0,
                  rowsPerPage: 10,
                  total: gateways?.length || 0,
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
        <MenuItem onClick={() => handleDialogOpen('view', selectedTransaction!)}>
          <Visibility sx={{ mr: 1 }} />
          {t('common.view')}
        </MenuItem>
        {selectedTransaction?.status === 'success' && (
          <MenuItem onClick={() => handleDialogOpen('refund', selectedTransaction!)}>
            <PlayArrow sx={{ mr: 1 }} />
            {t('payments.refund')}
          </MenuItem>
        )}
        <MenuItem onClick={() => handleDialogOpen('dispute', selectedTransaction!)}>
          <Block sx={{ mr: 1 }} />
          {t('payments.dispute')}
        </MenuItem>
      </Menu>

      {/* Transaction Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {dialogType === 'view' && t('payments.viewTransaction')}
          {dialogType === 'refund' && t('payments.refundTransaction')}
          {dialogType === 'dispute' && t('payments.disputeTransaction')}
        </DialogTitle>
        <DialogContent>
          {(dialogType === 'refund' || dialogType === 'dispute') ? (
            <Box sx={{ pt: 2 }}>
              <Alert severity="warning" sx={{ mb: 2 }}>
                {dialogType === 'refund' 
                  ? t('payments.refundWarning')
                  : t('payments.disputeWarning')
                }
              </Alert>
              <Typography variant="body1">
                {t('payments.confirmAction', { 
                  action: dialogType,
                  amount: selectedTransaction ? formatCurrency(selectedTransaction.amount, selectedTransaction.currency) : '',
                  organization: selectedTransaction?.organizationName 
                })}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('payments.transactionId')}
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedTransaction?.transactionId}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('payments.amount')}
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {selectedTransaction ? formatCurrency(selectedTransaction.amount, selectedTransaction.currency) : ''}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('payments.status')}
                  </Typography>
                  <Chip
                    size="small"
                    label={selectedTransaction?.status}
                    color={getStatusColor(selectedTransaction?.status || '') as any}
                    sx={{ textTransform: 'capitalize' }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('payments.gateway')}
                  </Typography>
                  <Typography variant="body1">
                    {selectedTransaction?.gateway}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('payments.organization')}
                  </Typography>
                  <Typography variant="body1">
                    {selectedTransaction?.organizationName}
                  </Typography>
                </Grid>
                {selectedTransaction?.failureReason && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                      {t('payments.failureReason')}
                    </Typography>
                    <Typography variant="body1" color="error.main">
                      {selectedTransaction.failureReason}
                    </Typography>
                  </Grid>
                )}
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
              color={dialogType === 'dispute' ? 'error' : 'primary'}
              onClick={handleDialogClose}
            >
              {dialogType === 'refund' && t('payments.processRefund')}
              {dialogType === 'dispute' && t('payments.raiseDispute')}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PaymentProcessing;
