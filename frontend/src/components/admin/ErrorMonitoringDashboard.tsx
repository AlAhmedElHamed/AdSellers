import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  LinearProgress,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Refresh,
  Warning,
  Error as ErrorIcon,
  Info,
  TrendingUp,
  TrendingDown,
  Settings,
  Download,
  Clear,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { globalErrorManager } from '../../services/globalErrorSetup';
import { performanceMonitor } from '../../services/performanceMonitoring';
import { format } from 'date-fns';

interface ErrorSummary {
  total: number;
  critical: number;
  warnings: number;
  info: number;
  lastHour: number;
  trend: 'up' | 'down' | 'stable';
}

interface ErrorLogEntry {
  id: string;
  timestamp: Date;
  level: 'error' | 'warning' | 'info';
  message: string;
  source: string;
  stack?: string;
  userAgent?: string;
  url?: string;
  userId?: string;
}

interface PerformanceMetrics {
  averageResponseTime: number;
  errorRate: number;
  memoryUsage: number;
  cpuUsage: number;
  activeUsers: number;
}

const ErrorMonitoringDashboard: React.FC = () => {
  const [errorSummary, setErrorSummary] = useState<ErrorSummary>({
    total: 0,
    critical: 0,
    warnings: 0,
    info: 0,
    lastHour: 0,
    trend: 'stable',
  });
  
  const [errorLogs, setErrorLogs] = useState<ErrorLogEntry[]>([]);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics>({
    averageResponseTime: 0,
    errorRate: 0,
    memoryUsage: 0,
    cpuUsage: 0,
    activeUsers: 0,
  });
  
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedError, setSelectedError] = useState<ErrorLogEntry | null>(null);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  // Mock data generation for demonstration
  const generateMockData = () => {
    const now = new Date();
    const hours = Array.from({ length: 24 }, (_, i) => {
      const time = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
      return {
        time: format(time, 'HH:mm'),
        errors: Math.floor(Math.random() * 20),
        warnings: Math.floor(Math.random() * 50),
        performance: 200 + Math.random() * 300,
      };
    });
    
    const mockErrors: ErrorLogEntry[] = Array.from({ length: 50 }, (_, i) => ({
      id: `error-${i}`,
      timestamp: new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000),
      level: ['error', 'warning', 'info'][Math.floor(Math.random() * 3)] as 'error' | 'warning' | 'info',
      message: [
        'Failed to load campaign data',
        'Network timeout occurred',
        'User authentication expired',
        'Database connection lost',
        'API rate limit exceeded',
        'Invalid form submission',
        'Memory usage high',
        'Slow query detected',
      ][Math.floor(Math.random() * 8)],
      source: ['CampaignService', 'AuthService', 'DatabaseService', 'APIClient'][Math.floor(Math.random() * 4)],
      stack: Math.random() > 0.5 ? 'Error stack trace...' : undefined,
      url: window.location.href,
      userId: Math.random() > 0.3 ? `user-${Math.floor(Math.random() * 1000)}` : undefined,
    }));
    
    return { hours, mockErrors };
  };

  const loadData = async () => {
    setLoading(true);
    try {
      // In a real implementation, this would fetch from your error logging service
      const { hours, mockErrors } = generateMockData();
      
      setChartData(hours);
      setErrorLogs(mockErrors.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));
      
      // Calculate summary
      const critical = mockErrors.filter(e => e.level === 'error').length;
      const warnings = mockErrors.filter(e => e.level === 'warning').length;
      const info = mockErrors.filter(e => e.level === 'info').length;
      const lastHour = mockErrors.filter(e => 
        e.timestamp.getTime() > Date.now() - 60 * 60 * 1000
      ).length;
      
      setErrorSummary({
        total: mockErrors.length,
        critical,
        warnings,
        info,
        lastHour,
        trend: lastHour > 10 ? 'up' : lastHour < 5 ? 'down' : 'stable',
      });
      
      // Get performance metrics
      const metrics = performanceMonitor.getMetrics();
      setPerformanceMetrics({
        averageResponseTime: 250 + Math.random() * 200,
        errorRate: (critical / mockErrors.length) * 100,
        memoryUsage: 45 + Math.random() * 30,
        cpuUsage: 20 + Math.random() * 40,
        activeUsers: 150 + Math.floor(Math.random() * 100),
      });
      
    } catch (error) {
      console.error('Failed to load monitoring data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    if (autoRefresh) {
      const interval = setInterval(loadData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval]);

  const handleClearLogs = () => {
    setErrorLogs([]);
    globalErrorManager.resetErrorCount();
  };

  const handleExportLogs = () => {
    const csvContent = [
      'Timestamp,Level,Message,Source,URL,User ID',
      ...errorLogs.map(log => 
        `${log.timestamp.toISOString()},${log.level},"${log.message}",${log.source},${log.url || ''},${log.userId || ''}`
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `error-logs-${format(new Date(), 'yyyy-MM-dd-HH-mm')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getErrorIcon = (level: string) => {
    switch (level) {
      case 'error': return <ErrorIcon color="error" />;
      case 'warning': return <Warning color="warning" />;
      case 'info': return <Info color="info" />;
      default: return <Info />;
    }
  };

  const getErrorColor = (level: string) => {
    switch (level) {
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'default';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp color="error" />;
      case 'down': return <TrendingDown color="success" />;
      default: return null;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Error Monitoring Dashboard
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExportLogs}
          >
            Export Logs
          </Button>
          <Button
            variant="outlined"
            startIcon={<Clear />}
            onClick={handleClearLogs}
            color="warning"
          >
            Clear Logs
          </Button>
          <IconButton onClick={() => setSettingsOpen(true)}>
            <Settings />
          </IconButton>
          <IconButton onClick={loadData} disabled={loading}>
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Errors
                  </Typography>
                  <Typography variant="h4">
                    {errorSummary.total}
                  </Typography>
                </Box>
                {getTrendIcon(errorSummary.trend)}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Critical Errors
              </Typography>
              <Typography variant="h4" color="error">
                {errorSummary.critical}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Last Hour
              </Typography>
              <Typography variant="h4">
                {errorSummary.lastHour}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Error Rate
              </Typography>
              <Typography variant="h4">
                {performanceMetrics.errorRate.toFixed(1)}%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Performance Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Error Trends (24h)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <RechartsTooltip />
                  <Line type="monotone" dataKey="errors" stroke="#f44336" strokeWidth={2} />
                  <Line type="monotone" dataKey="warnings" stroke="#ff9800" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Average Response Time: {performanceMetrics.averageResponseTime.toFixed(0)}ms
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={Math.min(performanceMetrics.averageResponseTime / 10, 100)} 
                    sx={{ mt: 1 }}
                  />
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Memory Usage: {performanceMetrics.memoryUsage.toFixed(1)}%
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={performanceMetrics.memoryUsage} 
                    color={performanceMetrics.memoryUsage > 80 ? 'error' : 'primary'}
                    sx={{ mt: 1 }}
                  />
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    CPU Usage: {performanceMetrics.cpuUsage.toFixed(1)}%
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={performanceMetrics.cpuUsage} 
                    color={performanceMetrics.cpuUsage > 70 ? 'warning' : 'primary'}
                    sx={{ mt: 1 }}
                  />
                </Box>
                <Typography variant="body2" color="textSecondary">
                  Active Users: {performanceMetrics.activeUsers}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Error Logs Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Error Logs
          </Typography>
          <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Timestamp</TableCell>
                  <TableCell>Level</TableCell>
                  <TableCell>Message</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell>User</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {errorLogs.slice(0, 100).map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell>
                      <Typography variant="body2">
                        {format(log.timestamp, 'MMM dd, HH:mm:ss')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getErrorIcon(log.level)}
                        label={log.level.toUpperCase()}
                        color={getErrorColor(log.level) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 300 }}>
                        {log.message}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {log.source}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {log.userId || 'Anonymous'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        onClick={() => setSelectedError(log)}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)}>
        <DialogTitle>Monitoring Settings</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
              }
              label="Auto Refresh"
            />
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              Refresh Interval: {refreshInterval / 1000} seconds
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSettingsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Error Details Dialog */}
      <Dialog open={!!selectedError} onClose={() => setSelectedError(null)} maxWidth="md" fullWidth>
        <DialogTitle>Error Details</DialogTitle>
        <DialogContent>
          {selectedError && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="h6" gutterBottom>
                {selectedError.message}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Timestamp:</strong> {selectedError.timestamp.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Level:</strong> {selectedError.level}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                <strong>Source:</strong> {selectedError.source}
              </Typography>
              {selectedError.url && (
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  <strong>URL:</strong> {selectedError.url}
                </Typography>
              )}
              {selectedError.userId && (
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  <strong>User ID:</strong> {selectedError.userId}
                </Typography>
              )}
              {selectedError.stack && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" gutterBottom>
                    <strong>Stack Trace:</strong>
                  </Typography>
                  <Paper sx={{ p: 2, bgcolor: 'grey.100', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {selectedError.stack}
                  </Paper>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedError(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ErrorMonitoringDashboard;