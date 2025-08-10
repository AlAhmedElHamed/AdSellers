import React, { useState } from 'react';
import {
  Box,
  Grid,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  Alert,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  CreditCard,
  Receipt,
  Download,
  MoreVert,
  Add,
  Edit,
  Delete,
  Payment,
  AccountBalance,
  TrendingUp,
  Warning,
  CheckCircle,
  Schedule,
  AttachMoney,
  Notifications,
  Security,
  History,
  Settings,
  Upgrade,
  Star,
  Diamond,
  Business,
  CorporateFare,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface BillingData {
  subscription: {
    id: string;
    plan: string;
    status: 'active' | 'past_due' | 'canceled' | 'trialing';
    current_period_start: string;
    current_period_end: string;
    cancel_at_period_end: boolean;
    trial_end?: string;
    amount: number;
    currency: string;
    interval: 'month' | 'year';
    features: string[];
  };
  usage: {
    campaigns: { used: number; limit: number };
    users: { used: number; limit: number };
    api_calls: { used: number; limit: number };
    storage: { used: number; limit: number };
  };
  paymentMethods: PaymentMethod[];
  invoices: Invoice[];
  upcomingInvoice?: Invoice;
  billingHistory: BillingTransaction[];
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account';
  brand?: string;
  last4: string;
  exp_month?: number;
  exp_year?: number;
  is_default: boolean;
  created_at: string;
}

interface Invoice {
  id: string;
  number: string;
  status: 'paid' | 'open' | 'void' | 'draft';
  amount_paid: number;
  amount_due: number;
  currency: string;
  created: string;
  due_date: string;
  pdf_url?: string;
  description: string;
  line_items: LineItem[];
}

interface LineItem {
  id: string;
  description: string;
  amount: number;
  quantity: number;
  period_start: string;
  period_end: string;
}

interface BillingTransaction {
  id: string;
  type: 'payment' | 'refund' | 'adjustment';
  amount: number;
  currency: string;
  status: 'succeeded' | 'pending' | 'failed';
  description: string;
  created_at: string;
  invoice_id?: string;
}

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    campaigns: number;
    users: number;
    api_calls: number;
    storage: number;
  };
  popular?: boolean;
  enterprise?: boolean;
}

const Billing: React.FC = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [currentTab, setCurrentTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [addPaymentOpen, setAddPaymentOpen] = useState(false);
  const [changePlanOpen, setChangePlanOpen] = useState(false);
  const [cancelSubscriptionOpen, setCancelSubscriptionOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Fetch billing data
  const { data: billingData, isLoading } = useQuery({
    queryKey: ['billing'],
    queryFn: async (): Promise<BillingData> => {
      const response = await apiClient.get('/billing');
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Fetch available plans
  const { data: plans } = useQuery({
    queryKey: ['billing-plans'],
    queryFn: async (): Promise<Plan[]> => {
      const response = await apiClient.get('/billing/plans');
      return response.data;
    },
  });

  // Add payment method mutation
  const addPaymentMethodMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      const response = await apiClient.post('/billing/payment-methods', paymentData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing'] });
      setAddPaymentOpen(false);
    },
  });

  // Change plan mutation
  const changePlanMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await apiClient.post('/billing/change-plan', { plan_id: planId });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing'] });
      setChangePlanOpen(false);
    },
  });

  // Cancel subscription mutation
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiClient.post('/billing/cancel-subscription');
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing'] });
      setCancelSubscriptionOpen(false);
    },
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'paid':
      case 'succeeded':
        return 'success';
      case 'trialing':
      case 'pending':
        return 'info';
      case 'past_due':
      case 'open':
        return 'warning';
      case 'canceled':
      case 'void':
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getUsagePercentage = (used: number, limit: number) => {
    return Math.min((used / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'error';
    if (percentage >= 75) return 'warning';
    return 'success';
  };

  if (isLoading) {
    return <LoadingSpinner variant="circular" size="large" message="Loading billing information..." />;
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Billing &amp; Subscription
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your subscription, payment methods, and billing history.
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<CreditCard />}
              onClick={() => setAddPaymentOpen(true)}
            >
              Add Payment Method
            </Button>
            <Button
              variant="contained"
              startIcon={<Upgrade />}
              onClick={() => setChangePlanOpen(true)}
            >
              Change Plan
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
                <Download sx={{ mr: 1 }} /> Download Invoices
              </MenuItem>
              <MenuItem onClick={handleMenuClose}>
                <Settings sx={{ mr: 1 }} /> Billing Settings
              </MenuItem>
              <MenuItem onClick={() => setCancelSubscriptionOpen(true)}>
                <Warning sx={{ mr: 1 }} /> Cancel Subscription
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {/* Subscription Overview */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3 }}>
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Current Subscription
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h4">
                        {billingData?.subscription.plan || 'Professional'}
                      </Typography>
                      <Chip
                        label={billingData?.subscription.status || 'active'}
                        color={getStatusColor(billingData?.subscription.status || 'active') as any}
                        size="small"
                      />
                    </Box>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="h4">
                      {formatCurrency(
                        billingData?.subscription.amount || 0,
                        billingData?.subscription.currency
                      )}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      per {billingData?.subscription.interval || 'month'}
                    </Typography>
                  </Box>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Current Period
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(billingData?.subscription.current_period_start || '')} -{' '}
                      {formatDate(billingData?.subscription.current_period_end || '')}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Next Billing Date
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(billingData?.subscription.current_period_end || '')}
                    </Typography>
                  </Grid>
                </Grid>
                {billingData?.subscription.trial_end && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Your trial ends on {formatDate(billingData.subscription.trial_end)}
                  </Alert>
                )}
                {billingData?.subscription.cancel_at_period_end && (
                  <Alert severity="warning" sx={{ mt: 2 }}>
                    Your subscription will be canceled at the end of the current period.
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Usage This Month
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Campaigns</Typography>
                    <Typography variant="body2">
                      {billingData?.usage.campaigns.used || 0} / {billingData?.usage.campaigns.limit || 0}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={getUsagePercentage(
                      billingData?.usage.campaigns.used || 0,
                      billingData?.usage.campaigns.limit || 1
                    )}
                    color={getUsageColor(
                      getUsagePercentage(
                        billingData?.usage.campaigns.used || 0,
                        billingData?.usage.campaigns.limit || 1
                      )
                    ) as any}
                    sx={{ mb: 2 }}
                  />
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Team Members</Typography>
                    <Typography variant="body2">
                      {billingData?.usage.users.used || 0} / {billingData?.usage.users.limit || 0}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={getUsagePercentage(
                      billingData?.usage.users.used || 0,
                      billingData?.usage.users.limit || 1
                    )}
                    color={getUsageColor(
                      getUsagePercentage(
                        billingData?.usage.users.used || 0,
                        billingData?.usage.users.limit || 1
                      )
                    ) as any}
                    sx={{ mb: 2 }}
                  />
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">API Calls</Typography>
                    <Typography variant="body2">
                      {(billingData?.usage.api_calls.used || 0).toLocaleString()} /{' '}
                      {(billingData?.usage.api_calls.limit || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={getUsagePercentage(
                      billingData?.usage.api_calls.used || 0,
                      billingData?.usage.api_calls.limit || 1
                    )}
                    color={getUsageColor(
                      getUsagePercentage(
                        billingData?.usage.api_calls.used || 0,
                        billingData?.usage.api_calls.limit || 1
                      )
                    ) as any}
                    sx={{ mb: 2 }}
                  />
                </Box>
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Storage</Typography>
                    <Typography variant="body2">
                      {((billingData?.usage.storage.used || 0) / 1024 / 1024 / 1024).toFixed(1)} GB /{' '}
                      {((billingData?.usage.storage.limit || 0) / 1024 / 1024 / 1024).toFixed(0)} GB
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={getUsagePercentage(
                      billingData?.usage.storage.used || 0,
                      billingData?.usage.storage.limit || 1
                    )}
                    color={getUsageColor(
                      getUsagePercentage(
                        billingData?.usage.storage.used || 0,
                        billingData?.usage.storage.limit || 1
                      )
                    ) as any}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Upcoming Invoice */}
        {billingData?.upcomingInvoice && (
          <Alert severity="info" sx={{ mb: 4 }}>
            <Typography variant="body2">
              <strong>Upcoming Invoice:</strong> {formatCurrency(billingData.upcomingInvoice.amount_due)} due on{' '}
              {formatDate(billingData.upcomingInvoice.due_date)}
            </Typography>
          </Alert>
        )}

        {/* Detailed Information */}
        <Card>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={currentTab} onChange={handleTabChange}>
              <Tab label="Payment Methods" />
              <Tab label="Invoices" />
              <Tab label="Billing History" />
              <Tab label="Plans" />
            </Tabs>
          </Box>

          <CardContent>
            {currentTab === 0 && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6">Payment Methods</Typography>
                  <Button
                    variant="outlined"
                    startIcon={<Add />}
                    onClick={() => setAddPaymentOpen(true)}
                  >
                    Add Payment Method
                  </Button>
                </Box>
                <Grid container spacing={2}>
                  {billingData?.paymentMethods?.map((method) => (
                    <Grid item xs={12} sm={6} md={4} key={method.id}>
                      <Card variant="outlined">
                        <CardContent>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {method.type === 'card' ? <CreditCard /> : <AccountBalance />}
                              <Typography variant="subtitle1">
                                {method.brand?.toUpperCase() || 'Card'} ****{method.last4}
                              </Typography>
                            </Box>
                            {method.is_default && (
                              <Chip label="Default" color="primary" size="small" />
                            )}
                          </Box>
                          {method.exp_month && method.exp_year && (
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Expires {method.exp_month.toString().padStart(2, '0')}/{method.exp_year}
                            </Typography>
                          )}
                          <Typography variant="body2" color="text.secondary">
                            Added {formatDate(method.created_at)}
                          </Typography>
                          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                            <Button size="small" startIcon={<Edit />}>
                              Edit
                            </Button>
                            <Button size="small" color="error" startIcon={<Delete />}>
                              Remove
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {currentTab === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Invoices
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Invoice #</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Description</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {billingData?.invoices?.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell>{invoice.number}</TableCell>
                          <TableCell>{formatDate(invoice.created)}</TableCell>
                          <TableCell>{invoice.description}</TableCell>
                          <TableCell align="right">
                            {formatCurrency(invoice.amount_paid || invoice.amount_due, invoice.currency)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={invoice.status}
                              color={getStatusColor(invoice.status) as any}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              onClick={() => window.open(invoice.pdf_url, '_blank')}
                              disabled={!invoice.pdf_url}
                            >
                              <Download />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {currentTab === 2 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Billing History
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell>Description</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {billingData?.billingHistory?.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>{formatDate(transaction.created_at)}</TableCell>
                          <TableCell>
                            <Chip
                              label={transaction.type}
                              variant="outlined"
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{transaction.description}</TableCell>
                          <TableCell align="right">
                            {formatCurrency(transaction.amount, transaction.currency)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={transaction.status}
                              color={getStatusColor(transaction.status) as any}
                              size="small"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}

            {currentTab === 3 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Available Plans
                </Typography>
                <Grid container spacing={3}>
                  {plans?.map((plan) => (
                    <Grid item xs={12} md={4} key={plan.id}>
                      <Card
                        variant={plan.popular ? 'elevation' : 'outlined'}
                        sx={{
                          position: 'relative',
                          ...(plan.popular && {
                            border: 2,
                            borderColor: 'primary.main',
                          }),
                        }}
                      >
                        {plan.popular && (
                          <Chip
                            label="Most Popular"
                            color="primary"
                            size="small"
                            sx={{
                              position: 'absolute',
                              top: -10,
                              left: '50%',
                              transform: 'translateX(-50%)',
                            }}
                          />
                        )}
                        <CardContent sx={{ textAlign: 'center', pt: plan.popular ? 4 : 2 }}>
                          <Box sx={{ mb: 2 }}>
                            {plan.enterprise ? (
                  <CorporateFare color="primary" sx={{ fontSize: 40 }} />
                            ) : plan.name === 'Professional' ? (
                              <Diamond color="primary" sx={{ fontSize: 40 }} />
                            ) : plan.name === 'Business' ? (
                              <Business color="primary" sx={{ fontSize: 40 }} />
                            ) : (
                              <Star color="primary" sx={{ fontSize: 40 }} />
                            )}
                          </Box>
                          <Typography variant="h5" gutterBottom>
                            {plan.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {plan.description}
                          </Typography>
                          <Typography variant="h3" color="primary" gutterBottom>
                            {formatCurrency(plan.price, plan.currency)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            per {plan.interval}
                          </Typography>
                          <Button
                            variant={plan.popular ? 'contained' : 'outlined'}
                            fullWidth
                            sx={{ mb: 2 }}
                            disabled={billingData?.subscription.plan === plan.name}
                          >
                            {billingData?.subscription.plan === plan.name ? 'Current Plan' : 'Select Plan'}
                          </Button>
                          <List dense>
                            {plan.features.map((feature, index) => (
                              <ListItem key={index} sx={{ px: 0 }}>
                                <ListItemIcon sx={{ minWidth: 32 }}>
                                  <CheckCircle color="success" fontSize="small" />
                                </ListItemIcon>
                                <ListItemText
                                  primary={feature}
                                  primaryTypographyProps={{ variant: 'body2' }}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Add Payment Method Dialog */}
        <Dialog open={addPaymentOpen} onClose={() => setAddPaymentOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add Payment Method</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="Card Number"
                placeholder="1234 5678 9012 3456"
                sx={{ mb: 2 }}
              />
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6}>
                  <TextField fullWidth label="Expiry Date" placeholder="MM/YY" />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label="CVC" placeholder="123" />
                </Grid>
              </Grid>
              <TextField
                fullWidth
                label="Cardholder Name"
                sx={{ mb: 2 }}
              />
              <FormControlLabel
                control={<Switch />}
                label="Set as default payment method"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddPaymentOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={() => setAddPaymentOpen(false)}>
              Add Payment Method
            </Button>
          </DialogActions>
        </Dialog>

        {/* Change Plan Dialog */}
        <Dialog open={changePlanOpen} onClose={() => setChangePlanOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Change Subscription Plan</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ pt: 2 }}>
              {plans?.map((plan) => (
                <Grid item xs={12} sm={6} md={4} key={plan.id}>
                  <Card
                    variant={billingData?.subscription.plan === plan.name ? 'elevation' : 'outlined'}
                    sx={{
                      cursor: 'pointer',
                      ...(billingData?.subscription.plan === plan.name && {
                        border: 2,
                        borderColor: 'primary.main',
                      }),
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Typography variant="h6" gutterBottom>
                        {plan.name}
                      </Typography>
                      <Typography variant="h4" color="primary" gutterBottom>
                        {formatCurrency(plan.price, plan.currency)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        per {plan.interval}
                      </Typography>
                      {billingData?.subscription.plan === plan.name && (
                        <Chip label="Current" color="primary" size="small" sx={{ mt: 1 }} />
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setChangePlanOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={() => setChangePlanOpen(false)}>
              Change Plan
            </Button>
          </DialogActions>
        </Dialog>

        {/* Cancel Subscription Dialog */}
        <ConfirmDialog
          open={cancelSubscriptionOpen}
          onClose={() => setCancelSubscriptionOpen(false)}
          onConfirm={() => cancelSubscriptionMutation.mutate()}
          title="Cancel Subscription"
          message="Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your current billing period."
          confirmText="Cancel Subscription"
          variant="error"
        />
      </Box>
    </LocalizationProvider>
  );
};

export default Billing;