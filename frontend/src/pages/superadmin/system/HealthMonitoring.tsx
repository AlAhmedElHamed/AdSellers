import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
  Grid,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  Refresh,
  Download,
  Settings,
  Warning,
  Error,
  CheckCircle,
  Info,
  Memory,
  Storage,
  Speed,
  NetworkCheck,
  Security,
  CloudQueue,
  Timeline,
  Notifications,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import StatsCard from '../../../components/common/StatsCard';
import DataTable from '../../../components/common/DataTable';

interface SystemMetrics {
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkLatency: number;
  uptime: string;
  activeConnections: number;
  requestsPerMinute: number;
  errorRate: number;
  responseTime: number;
  status: 'healthy' | 'warning' | 'critical';
}

interface SystemAlert {
  id: string;
  type: 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  resolved: boolean;
  component: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface ServiceStatus {
  name: string;
  status: 'online' | 'offline' | 'degraded';
  uptime: string;
  responseTime: number;
  lastCheck: string;
  url?: string;
}

interface PerformanceData {
  timestamp: string;
  cpu: number;
  memory: number;
  requests: number;
  responseTime: number;
}

const HealthMonitoring: React.FC = () => {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = useState('24h');
  const [selectedAlert, setSelectedAlert] = useState<SystemAlert | null>(null);
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);

  // Fetch system metrics
  const { data: metrics, isLoading: metricsLoading, refetch: refetchMetrics } = useQuery({
    queryKey: ['superadmin', 'system', 'metrics'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/health/metrics', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch system metrics');
      return response.json() as Promise<SystemMetrics>;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch system alerts
  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['superadmin', 'system', 'alerts'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/health/alerts', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch system alerts');
      return response.json() as Promise<SystemAlert[]>;
    },
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch service status
  const { data: services, isLoading: servicesLoading } = useQuery({
    queryKey: ['superadmin', 'system', 'services'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/health/services', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch service status');
      return response.json() as Promise<ServiceStatus[]>;
    },
    refetchInterval: 60000,
  });

  // Fetch performance data
  const { data: performanceData, isLoading: performanceLoading } = useQuery({
    queryKey: ['superadmin', 'system', 'performance', timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/v1/superadmin/system-administration/health/performance?timeRange=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch performance data');
      return response.json() as Promise<PerformanceData[]>;
    },
  });

  const handleTimeRangeChange = useCallback((value: string) => {
    setTimeRange(value);
  }, []);

  const handleAlertClick = useCallback((alert: SystemAlert) => {
    setSelectedAlert(alert);
    setAlertDialogOpen(true);
  }, []);

  const handleCloseAlertDialog = useCallback(() => {
    setAlertDialogOpen(false);
    setSelectedAlert(null);
  }, []);

  const handleRefreshAll = useCallback(() => {
    refetchMetrics();
  }, [refetchMetrics]);

  const handleExportData = useCallback(() => {
    // Export functionality placeholder
    console.log('Exporting health monitoring data...');
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online':
        return 'success';
      case 'warning':
      case 'degraded':
        return 'warning';
      case 'critical':
      case 'offline':
        return 'error';
      default:
        return 'default';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <Error color="error" />;
      case 'warning':
        return <Warning color="warning" />;
      case 'info':
        return <Info color="info" />;
      default:
        return <Info />;
    }
  };

  const alertColumns = [
    {
      id: 'type',
      label: t('health.alerts.type'),
      render: (alert: SystemAlert) => getAlertIcon(alert.type),
    },
    {
      id: 'title',
      label: t('health.alerts.title'),
      render: (alert: SystemAlert) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {alert.title}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {alert.component}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'severity',
      label: t('health.alerts.severity'),
      render: (alert: SystemAlert) => (
        <Chip
          label={alert.severity.toUpperCase()}
          color={alert.severity === 'critical' ? 'error' : alert.severity === 'high' ? 'warning' : 'default'}
          size="small"
        />
      ),
    },
    {
      id: 'timestamp',
      label: t('health.alerts.timestamp'),
      render: (alert: SystemAlert) => new Date(alert.timestamp).toLocaleString(),
    },
    {
      id: 'status',
      label: t('health.alerts.status'),
      render: (alert: SystemAlert) => (
        <Chip
          label={alert.resolved ? t('health.alerts.resolved') : t('health.alerts.active')}
          color={alert.resolved ? 'success' : 'error'}
          size="small"
        />
      ),
    },
  ];

  const serviceColumns = [
    {
      id: 'name',
      label: t('health.services.name'),
      render: (service: ServiceStatus) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {service.name}
          </Typography>
          {service.url && (
            <Typography variant="caption" color="text.secondary">
              {service.url}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: 'status',
      label: t('health.services.status'),
      render: (service: ServiceStatus) => (
        <Chip
          label={service.status.toUpperCase()}
          color={getStatusColor(service.status) as any}
          size="small"
          icon={service.status === 'online' ? <CheckCircle /> : <Error />}
        />
      ),
    },
    {
      id: 'uptime',
      label: t('health.services.uptime'),
      render: (service: ServiceStatus) => service.uptime,
    },
    {
      id: 'responseTime',
      label: t('health.services.responseTime'),
      render: (service: ServiceStatus) => `${service.responseTime}ms`,
    },
    {
      id: 'lastCheck',
      label: t('health.services.lastCheck'),
      render: (service: ServiceStatus) => new Date(service.lastCheck).toLocaleString(),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('system.health.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('system.health.description')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{t('health.timeRange')}</InputLabel>
            <Select
              value={timeRange}
              label={t('health.timeRange')}
              onChange={(e) => handleTimeRangeChange(e.target.value)}
            >
              <MenuItem value="1h">1 Hour</MenuItem>
              <MenuItem value="6h">6 Hours</MenuItem>
              <MenuItem value="24h">24 Hours</MenuItem>
              <MenuItem value="7d">7 Days</MenuItem>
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
            onClick={handleRefreshAll}
          >
            {t('common.refresh')}
          </Button>
        </Box>
      </Box>

      {/* System Status Alert */}
      {metrics?.status && metrics.status !== 'healthy' && (
        <Alert 
          severity={metrics.status === 'critical' ? 'error' : 'warning'} 
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small">
              {t('health.viewDetails')}
            </Button>
          }
        >
          {t(`health.status.${metrics.status}`)}
        </Alert>
      )}

      {/* System Metrics Cards */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3}>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('health.metrics.cpuUsage')}
              value={`${metrics?.cpuUsage || 0}%`}
              icon={<Speed />}
              color={metrics?.cpuUsage && metrics.cpuUsage > 80 ? 'error' : 'primary'}
              loading={metricsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('health.metrics.memoryUsage')}
              value={`${metrics?.memoryUsage || 0}%`}
              icon={<Memory />}
              color={metrics?.memoryUsage && metrics.memoryUsage > 85 ? 'error' : 'secondary'}
              loading={metricsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('health.metrics.diskUsage')}
              value={`${metrics?.diskUsage || 0}%`}
              icon={<Storage />}
              color={metrics?.diskUsage && metrics.diskUsage > 90 ? 'error' : 'info'}
              loading={metricsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('health.metrics.responseTime')}
              value={`${metrics?.responseTime || 0}ms`}
              icon={<Timeline />}
              color={metrics?.responseTime && metrics.responseTime > 1000 ? 'warning' : 'success'}
              loading={metricsLoading}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Performance Charts */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3}>
          <Grid xs={12} lg={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('health.performance.systemMetrics')}
                </Typography>
                {performanceLoading ? (
                  <LinearProgress />
                ) : (
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="timestamp" />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="cpu"
                        stackId="1"
                        stroke="#1976d2"
                        fill="#1976d2"
                        fillOpacity={0.3}
                        name="CPU %"
                      />
                      <Area
                        type="monotone"
                        dataKey="memory"
                        stackId="1"
                        stroke="#dc004e"
                        fill="#dc004e"
                        fillOpacity={0.3}
                        name="Memory %"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid xs={12} lg={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {t('health.performance.requestMetrics')}
                </Typography>
                {performanceLoading ? (
                  <LinearProgress />
                ) : (
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={performanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="timestamp" />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="requests" fill="#4caf50" name="Requests/min" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* System Alerts */}
      <Box sx={{ mb: 4 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                {t('health.alerts.title')}
              </Typography>
              <Chip
                label={`${alerts?.filter(a => !a.resolved).length || 0} Active`}
                color={alerts?.some(a => !a.resolved && a.severity === 'critical') ? 'error' : 'default'}
                size="small"
              />
            </Box>
            <DataTable
              data={alerts || []}
              columns={alertColumns}
              loading={alertsLoading}
              onRowClick={handleAlertClick}
              pagination={{
                page: 0,
                rowsPerPage: 10,
                total: alerts?.length || 0,
                onPageChange: () => {},
                onRowsPerPageChange: () => {}
              }}
            />
          </CardContent>
        </Card>
      </Box>

      {/* Service Status */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {t('health.services.title')}
          </Typography>
          <DataTable
            data={services || []}
            columns={serviceColumns}
            loading={servicesLoading}
            pagination={{
              page: 0,
              rowsPerPage: 10,
              total: services?.length || 0,
              onPageChange: () => {},
              onRowsPerPageChange: () => {}
            }}
          />
        </CardContent>
      </Card>

      {/* Alert Details Dialog */}
      <Dialog open={alertDialogOpen} onClose={handleCloseAlertDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {selectedAlert && getAlertIcon(selectedAlert.type)}
            {t('health.alerts.details')}
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedAlert && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedAlert.title}
              </Typography>
              <Typography variant="body1" paragraph>
                {selectedAlert.message}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Chip
                  label={selectedAlert.severity.toUpperCase()}
                  color={selectedAlert.severity === 'critical' ? 'error' : selectedAlert.severity === 'high' ? 'warning' : 'default'}
                />
                <Chip
                  label={selectedAlert.resolved ? t('health.alerts.resolved') : t('health.alerts.active')}
                  color={selectedAlert.resolved ? 'success' : 'error'}
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                <strong>Component:</strong> {selectedAlert.component}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Timestamp:</strong> {new Date(selectedAlert.timestamp).toLocaleString()}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAlertDialog}>
            {t('common.close')}
          </Button>
          {selectedAlert && !selectedAlert.resolved && (
            <Button variant="contained" color="primary">
              {t('health.alerts.resolve')}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default HealthMonitoring;
