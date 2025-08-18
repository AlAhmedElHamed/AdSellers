import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Alert,
  Button,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  LinearProgress,
  IconButton,

  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Warning,
  CheckCircle,
  Speed,
  Memory,
  NetworkCheck,
  Refresh,
  Settings,
  Download,
  Info,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { performanceMonitor } from '../../services/performanceMonitoring';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`monitoring-tabpanel-${index}`}
      aria-labelledby={`monitoring-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const PerformanceMonitoringDashboard: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [webVitals, setWebVitals] = useState<any>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [currentReport, setCurrentReport] = useState<any>(null);


  useEffect(() => {
    // Auto-start monitoring if not already active
    if (!performanceMonitor.isMonitoringActive()) {
      performanceMonitor.startMonitoring();
      toast.success('Performance monitoring started automatically');
    }
    
    // Initialize monitoring status
    setIsMonitoring(performanceMonitor.isMonitoringActive());
    
    // Load initial data
    loadMetrics();
    loadAlerts();
    loadWebVitals();

    // Set up auto-refresh
    const interval = setInterval(() => {
      if (performanceMonitor.isMonitoringActive()) {
        loadMetrics();
        loadAlerts();
        loadWebVitals();
      }
    }, 5000);



    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  const loadMetrics = () => {
    const recentMetrics = performanceMonitor.getMetrics(undefined, 100);
    setMetrics(recentMetrics);
  };

  const loadAlerts = () => {
    const activeAlerts = performanceMonitor.getAlerts().filter(alert => !alert.acknowledged);
    setAlerts(activeAlerts);
  };

  const loadWebVitals = () => {
    const vitals = performanceMonitor.getWebVitals();
    setWebVitals(vitals);
  };

  const handleMonitoringToggle = () => {
    if (isMonitoring) {
      performanceMonitor.stopMonitoring();
      toast.success('Performance monitoring stopped');
    } else {
      performanceMonitor.startMonitoring();
      toast.success('Performance monitoring started');
    }
    setIsMonitoring(!isMonitoring);
  };

  const handleGenerateReport = async () => {
    try {
      const report = performanceMonitor.generatePerformanceReport({
        start: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        end: new Date(),
      });
      setCurrentReport(report);
      setReportDialogOpen(true);
    } catch (error) {
      toast.error('Failed to generate performance report');
    }
  };

  const handleExportReport = () => {
    if (currentReport) {
      const dataStr = JSON.stringify(currentReport, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `performance-report-${format(new Date(), 'yyyy-MM-dd-HH-mm')}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      toast.success('Report exported successfully');
    }
  };

  const getMetricTrend = (metricName: string) => {
    const metricData = metrics.filter(m => m.name === metricName).slice(-10);
    if (metricData.length < 2) return 'stable';
    
    const recent = metricData.slice(-3).reduce((sum, m) => sum + m.value, 0) / 3;
    const previous = metricData.slice(-6, -3).reduce((sum, m) => sum + m.value, 0) / 3;
    
    if (recent > previous * 1.1) return 'up';
    if (recent < previous * 0.9) return 'down';
    return 'stable';
  };

  const formatMetricValue = (value: number, unit: string) => {
    if (unit === 'ms') {
      return `${value.toFixed(1)}ms`;
    }
    if (unit === 'MB') {
      return `${(value / 1024 / 1024).toFixed(1)}MB`;
    }
    if (unit === '%') {
      return `${value.toFixed(1)}%`;
    }
    return value.toString();
  };

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'default';
    }
  };

  const getWebVitalStatus = (metric: string, value: number) => {
    const thresholds: Record<string, { good: number; poor: number }> = {
      CLS: { good: 0.1, poor: 0.25 },
      FID: { good: 100, poor: 300 },
      LCP: { good: 2500, poor: 4000 },
      FCP: { good: 1800, poor: 3000 },
      TTFB: { good: 800, poor: 1800 },
    };

    const threshold = thresholds[metric];
    if (!threshold) return 'unknown';

    if (value <= threshold.good) return 'good';
    if (value <= threshold.poor) return 'needs-improvement';
    return 'poor';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'success';
      case 'needs-improvement': return 'warning';
      case 'poor': return 'error';
      default: return 'default';
    }
  };

  const chartData = metrics
    .filter(m => m.category === 'performance')
    .slice(-20)
    .map(m => ({
      time: format(new Date(m.timestamp), 'HH:mm'),
      value: m.value,
      name: m.name,
    }));

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Performance Monitoring
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControlLabel
            control={
              <Switch
                checked={isMonitoring}
                onChange={handleMonitoringToggle}
                color="primary"
              />
            }
            label="Monitoring Active"
          />
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => {
              loadMetrics();
              loadAlerts();
              loadWebVitals();
              toast.success('Data refreshed');
            }}
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleGenerateReport}
          >
            Generate Report
          </Button>
          <IconButton onClick={() => setSettingsOpen(true)}>
            <Settings />
          </IconButton>
        </Box>
      </Box>

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Active Alerts ({alerts.length})
          </Typography>
          <Grid container spacing={2}>
            {alerts.slice(0, 3).map((alert, index) => (
              <Grid size={{ xs: 12, md: 4 }} key={index}>
                <Alert 
                  severity={getAlertSeverityColor(alert.severity) as any}
                  action={
                    <IconButton size="small" onClick={() => {
                      performanceMonitor.acknowledgeAlert(alert.id);
                      loadAlerts();
                    }}>
                      <CheckCircle fontSize="small" />
                    </IconButton>
                  }
                >
                  <Typography variant="subtitle2">{alert.message}</Typography>
                  <Typography variant="caption" display="block">
                    {format(new Date(alert.timestamp), 'HH:mm:ss')}
                  </Typography>
                </Alert>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Overview" />
          <Tab label="Web Vitals" />
          <Tab label="Performance Metrics" />
          <Tab label="Alerts & Recommendations" />
        </Tabs>
      </Box>

      {/* Overview Tab */}
      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          {/* Key Metrics Cards */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Speed color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">Page Load Time</Typography>
                </Box>
                <Typography variant="h4" color="primary">
                  {webVitals?.lcp ? formatMetricValue(webVitals.lcp, 'ms') : 'N/A'}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                  {getMetricTrend('page_load_time') === 'up' && <TrendingUp color="error" />}
                  {getMetricTrend('page_load_time') === 'down' && <TrendingDown color="success" />}
                  <Typography variant="caption" sx={{ ml: 0.5 }}>
                    {getMetricTrend('page_load_time')}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Memory color="secondary" sx={{ mr: 1 }} />
                  <Typography variant="h6">Memory Usage</Typography>
                </Box>
                <Typography variant="h4" color="secondary">
                  {metrics.filter(m => m.name === 'MEMORY_USAGE').length > 0 ? 
                    formatMetricValue(metrics.filter(m => m.name === 'MEMORY_USAGE')[0]?.value || 0, 'MB') : 'N/A'}
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={metrics.filter(m => m.name === 'MEMORY_USAGE').length > 0 ? 
                    Math.min(metrics.filter(m => m.name === 'MEMORY_USAGE')[0]?.value || 0, 100) : 0}
                  sx={{ mt: 1 }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <NetworkCheck color="info" sx={{ mr: 1 }} />
                  <Typography variant="h6">Network Requests</Typography>
                </Box>
                <Typography variant="h4" color="info">
                  {metrics.filter(m => m.category === 'network').length}
                </Typography>
                <Typography variant="caption">
                  Last 30 minutes
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Warning color="warning" sx={{ mr: 1 }} />
                  <Typography variant="h6">Active Alerts</Typography>
                </Box>
                <Typography variant="h4" color="warning">
                  {alerts.length}
                </Typography>
                <Typography variant="caption">
                  Requires attention
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Performance Chart */}
          <Grid size={{ xs: 12 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Performance Trends
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <RechartsTooltip />
                    <Area type="monotone" dataKey="value" stroke="#1976d2" fill="#1976d2" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Web Vitals Tab */}
      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3}>
          {webVitals && Object.entries(webVitals).map(([key, value]) => {
            if (typeof value !== 'number') return null;
            const status = getWebVitalStatus(key, value);
            return (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={key}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6">{key}</Typography>
                      <Chip 
                        label={status.replace('-', ' ')} 
                        color={getStatusColor(status) as any}
                        size="small"
                      />
                    </Box>
                    <Typography variant="h4" gutterBottom>
                      {formatMetricValue(value, key === 'CLS' ? '' : 'ms')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {key === 'CLS' && 'Cumulative Layout Shift'}
                      {key === 'FID' && 'First Input Delay'}
                      {key === 'LCP' && 'Largest Contentful Paint'}
                      {key === 'FCP' && 'First Contentful Paint'}
                      {key === 'TTFB' && 'Time to First Byte'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </TabPanel>

      {/* Performance Metrics Tab */}
      <TabPanel value={tabValue} index={2}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Detailed Performance Metrics
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <RechartsTooltip />
                <Line type="monotone" dataKey="value" stroke="#1976d2" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Alerts & Recommendations Tab */}
      <TabPanel value={tabValue} index={3}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Alerts
                </Typography>
                <List>
                  {alerts.slice(0, 5).map((alert, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        {alert.severity === 'critical' && <ErrorIcon color="error" />}
                        {alert.severity === 'warning' && <Warning color="warning" />}
                        {alert.severity === 'info' && <Info color="info" />}
                      </ListItemIcon>
                      <ListItemText
                        primary={alert.message}
                        secondary={format(new Date(alert.timestamp), 'MMM dd, HH:mm:ss')}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid size={{ xs: 12, md: 6 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Optimization Recommendations
                </Typography>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <CheckCircle color="success" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Enable compression"
                      secondary="Reduce bundle size by enabling gzip compression"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Warning color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Optimize images"
                      secondary="Use WebP format and lazy loading for better performance"
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Info color="info" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Code splitting"
                      secondary="Implement route-based code splitting to reduce initial bundle size"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Performance Monitoring Settings</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Enable automatic alerts"
            />
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Collect Web Vitals"
            />
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Monitor network requests"
            />
            <FormControlLabel
              control={<Switch />}
              label="Enable detailed logging"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsOpen(false)}>Cancel</Button>
          <Button onClick={() => setSettingsOpen(false)} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Report Dialog */}
      <Dialog open={reportDialogOpen} onClose={() => setReportDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Performance Report</DialogTitle>
        <DialogContent>
          {currentReport && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Summary
              </Typography>
              <Typography variant="body2" paragraph>
                Report generated for {format(new Date(currentReport.startTime), 'MMM dd, yyyy HH:mm')} - {format(new Date(currentReport.endTime), 'MMM dd, yyyy HH:mm')}
              </Typography>
              <Typography variant="body2" paragraph>
                Total metrics collected: {currentReport.totalMetrics}
              </Typography>
              <Typography variant="body2" paragraph>
                Average performance score: {currentReport.averageScore?.toFixed(1) || 'N/A'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportDialogOpen(false)}>Close</Button>
          <Button onClick={handleExportReport} variant="contained" startIcon={<Download />}>
            Export
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PerformanceMonitoringDashboard;