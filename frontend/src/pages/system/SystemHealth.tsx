import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  Grid,
  LinearProgress,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Paper,
  Divider,
} from '@mui/material';
import {
  CheckCircle,
  Warning,
  Error,
  Info,
  Refresh,
  Storage,
  Memory,
  Speed,
  NetworkCheck,
  Security,
  CloudQueue,
  Timeline,
  MonitorHeart,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatsCard from '../../components/common/StatsCard';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { format } from 'date-fns';

const SystemHealth: React.FC = () => {
  const { user } = useAuthStore();

  // Fetch system health data
  const {
    data: healthData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['system-health'],
    queryFn: () => apiClient.get('/system/health').then(res => res.data),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const systemStatus = healthData?.status || 'unknown';
  const services = healthData?.services || [];
  const metrics = healthData?.metrics || {};
  const alerts = healthData?.alerts || [];

  // Sample performance data
  const performanceData = [
    { time: '00:00', cpu: 45, memory: 62, disk: 78, network: 23 },
    { time: '04:00', cpu: 52, memory: 58, disk: 79, network: 31 },
    { time: '08:00', cpu: 68, memory: 71, disk: 80, network: 45 },
    { time: '12:00', cpu: 75, memory: 69, disk: 81, network: 52 },
    { time: '16:00', cpu: 82, memory: 74, disk: 82, network: 48 },
    { time: '20:00', cpu: 71, memory: 67, disk: 83, network: 39 },
  ];

  // Stats data
  const statsData = [
    {
      title: 'System Status',
      value: systemStatus.toUpperCase(),
      icon: systemStatus === 'healthy' ? <CheckCircle /> : <Warning />,
      color: systemStatus === 'healthy' ? 'success' as const : 'warning' as const,
    },
    {
      title: 'CPU Usage',
      value: `${metrics.cpu || 0}%`,
      icon: <Speed />,
      color: (metrics.cpu || 0) > 80 ? 'error' as const : 'primary' as const,
    },
    {
      title: 'Memory Usage',
      value: `${metrics.memory || 0}%`,
      icon: <Memory />,
      color: (metrics.memory || 0) > 85 ? 'error' as const : 'info' as const,
    },
    {
      title: 'Disk Usage',
      value: `${metrics.disk || 0}%`,
      icon: <Storage />,
      color: (metrics.disk || 0) > 90 ? 'error' as const : 'success' as const,
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online':
        return <CheckCircle color="success" />;
      case 'warning':
        return <Warning color="warning" />;
      case 'error':
      case 'offline':
        return <Error color="error" />;
      default:
        return <Info color="info" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online':
        return 'success';
      case 'warning':
        return 'warning';
      case 'error':
      case 'offline':
        return 'error';
      default:
        return 'default';
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          System Health
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={() => refetch()}
        >
          Refresh
        </Button>
      </Box>

      {/* System Alerts */}
      {alerts.length > 0 && (
        <Box sx={{ mb: 3 }}>
          {alerts.map((alert: any, index: number) => (
            <Alert
              key={index}
              severity={alert.severity || 'info'}
              sx={{ mb: 1 }}
            >
              <Typography variant="body2" fontWeight="medium">
                {alert.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {alert.message}
              </Typography>
            </Alert>
          ))}
        </Box>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {statsData.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StatsCard {...stat} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Services Status */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <MonitorHeart />
                Services Status
              </Typography>
              <List>
                {services.map((service: any, index: number) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemIcon>
                        {getStatusIcon(service.status)}
                      </ListItemIcon>
                      <ListItemText
                        primary={service.name}
                        secondary={service.description}
                      />
                      <ListItemSecondaryAction>
                        <Chip
                          label={service.status}
                          size="small"
                          color={getStatusColor(service.status) as any}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < services.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Resource Usage */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Timeline />
                Resource Usage
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">CPU Usage</Typography>
                  <Typography variant="body2">{metrics.cpu || 0}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metrics.cpu || 0}
                  color={(metrics.cpu || 0) > 80 ? 'error' : 'primary'}
                  sx={{ mb: 2 }}
                />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Memory Usage</Typography>
                  <Typography variant="body2">{metrics.memory || 0}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metrics.memory || 0}
                  color={(metrics.memory || 0) > 85 ? 'error' : 'info'}
                  sx={{ mb: 2 }}
                />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Disk Usage</Typography>
                  <Typography variant="body2">{metrics.disk || 0}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={metrics.disk || 0}
                  color={(metrics.disk || 0) > 90 ? 'error' : 'success'}
                  sx={{ mb: 2 }}
                />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Network I/O</Typography>
                  <Typography variant="body2">{metrics.network || 0} MB/s</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min((metrics.network || 0) * 2, 100)}
                  color="secondary"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Performance Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                24-Hour Performance Trend
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="cpu"
                    stackId="1"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.6}
                    name="CPU %"
                  />
                  <Area
                    type="monotone"
                    dataKey="memory"
                    stackId="2"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                    fillOpacity={0.6}
                    name="Memory %"
                  />
                  <Area
                    type="monotone"
                    dataKey="disk"
                    stackId="3"
                    stroke="#ffc658"
                    fill="#ffc658"
                    fillOpacity={0.6}
                    name="Disk %"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SystemHealth;