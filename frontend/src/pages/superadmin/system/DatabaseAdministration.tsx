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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  Storage,
  Refresh,
  Download,
  PlayArrow,
  Stop,
  Delete,
  Visibility,
  Warning,
  CheckCircle,
  Error,
  Info,
  Timeline,
  Speed,
  Memory,
  TableChart,
  Build,
  Security,
  Backup,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import StatsCard from '../../../components/common/StatsCard';
import DataTable from '../../../components/common/DataTable';

interface DatabaseStats {
  totalSize: string;
  totalTables: number;
  totalRecords: number;
  activeConnections: number;
  queryPerformance: number;
  cacheHitRatio: number;
  diskUsage: number;
  memoryUsage: number;
}

interface DatabaseTable {
  name: string;
  schema: string;
  rows: number;
  size: string;
  lastUpdated: string;
  indexCount: number;
  status: 'healthy' | 'warning' | 'error';
}

interface DatabaseQuery {
  id: string;
  query: string;
  duration: number;
  status: 'running' | 'completed' | 'failed';
  startTime: string;
  user: string;
  database: string;
}

interface DatabaseConnection {
  id: string;
  user: string;
  database: string;
  host: string;
  state: string;
  duration: string;
  query?: string;
}

interface PerformanceMetric {
  timestamp: string;
  connections: number;
  queries: number;
  responseTime: number;
  cpuUsage: number;
  memoryUsage: number;
}

const DatabaseAdministration: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedDatabase, setSelectedDatabase] = useState('main');
  const [queryDialogOpen, setQueryDialogOpen] = useState(false);
  const [customQuery, setCustomQuery] = useState('');
  const [timeRange, setTimeRange] = useState('24h');

  // Fetch database stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['superadmin', 'database', 'stats', selectedDatabase],
    queryFn: async () => {
      const response = await fetch(`/api/v1/superadmin/system-administration/database/stats?db=${selectedDatabase}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch database stats');
      return response.json() as Promise<DatabaseStats>;
    },
    refetchInterval: 30000,
  });

  // Fetch database tables
  const { data: tables, isLoading: tablesLoading } = useQuery({
    queryKey: ['superadmin', 'database', 'tables', selectedDatabase],
    queryFn: async () => {
      const response = await fetch(`/api/v1/superadmin/system-administration/database/tables?db=${selectedDatabase}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch database tables');
      return response.json() as Promise<DatabaseTable[]>;
    },
  });

  // Fetch active queries
  const { data: queries, isLoading: queriesLoading } = useQuery({
    queryKey: ['superadmin', 'database', 'queries', selectedDatabase],
    queryFn: async () => {
      const response = await fetch(`/api/v1/superadmin/system-administration/database/queries?db=${selectedDatabase}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch database queries');
      return response.json() as Promise<DatabaseQuery[]>;
    },
    refetchInterval: 10000,
  });

  // Fetch database connections
  const { data: connections, isLoading: connectionsLoading } = useQuery({
    queryKey: ['superadmin', 'database', 'connections', selectedDatabase],
    queryFn: async () => {
      const response = await fetch(`/api/v1/superadmin/system-administration/database/connections?db=${selectedDatabase}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch database connections');
      return response.json() as Promise<DatabaseConnection[]>;
    },
    refetchInterval: 15000,
  });

  // Fetch performance metrics
  const { data: performanceData, isLoading: performanceLoading } = useQuery({
    queryKey: ['superadmin', 'database', 'performance', selectedDatabase, timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/v1/superadmin/system-administration/database/performance?db=${selectedDatabase}&timeRange=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch performance data');
      return response.json() as Promise<PerformanceMetric[]>;
    },
  });

  // Execute custom query mutation
  const executeQueryMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await fetch('/api/v1/superadmin/system-administration/database/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ query, database: selectedDatabase }),
      });
      if (!response.ok) throw new Error('Failed to execute query');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'database'] });
      setQueryDialogOpen(false);
      setCustomQuery('');
    },
  });

  // Kill query mutation
  const killQueryMutation = useMutation({
    mutationFn: async (queryId: string) => {
      const response = await fetch(`/api/v1/superadmin/system-administration/database/queries/${queryId}/kill`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to kill query');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'database', 'queries'] });
    },
  });

  const handleTabChange = useCallback((_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  }, []);

  const handleDatabaseChange = useCallback((database: string) => {
    setSelectedDatabase(database);
  }, []);

  const handleExecuteQuery = useCallback(() => {
    if (customQuery.trim()) {
      executeQueryMutation.mutate(customQuery);
    }
  }, [customQuery, executeQueryMutation]);

  const handleKillQuery = useCallback((queryId: string) => {
    killQueryMutation.mutate(queryId);
  }, [killQueryMutation]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'completed':
        return 'success';
      case 'warning':
      case 'running':
        return 'warning';
      case 'error':
      case 'failed':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'completed':
        return <CheckCircle color="success" />;
      case 'warning':
      case 'running':
        return <Warning color="warning" />;
      case 'error':
      case 'failed':
        return <Error color="error" />;
      default:
        return <Info />;
    }
  };

  const tableColumns = [
    {
      id: 'name',
      label: t('database.tables.name'),
      render: (table: DatabaseTable) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {table.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {table.schema}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'rows',
      label: t('database.tables.rows'),
      render: (table: DatabaseTable) => table.rows.toLocaleString(),
    },
    {
      id: 'size',
      label: t('database.tables.size'),
      render: (table: DatabaseTable) => table.size,
    },
    {
      id: 'indexes',
      label: t('database.tables.indexes'),
      render: (table: DatabaseTable) => table.indexCount,
    },
    {
      id: 'status',
      label: t('database.tables.status'),
      render: (table: DatabaseTable) => (
        <Chip
          label={table.status.toUpperCase()}
          color={getStatusColor(table.status) as any}
          size="small"
          icon={getStatusIcon(table.status)}
        />
      ),
    },
    {
      id: 'lastUpdated',
      label: t('database.tables.lastUpdated'),
      render: (table: DatabaseTable) => new Date(table.lastUpdated).toLocaleString(),
    },
  ];

  const queryColumns = [
    {
      id: 'id',
      label: t('database.queries.id'),
      render: (query: DatabaseQuery) => query.id.substring(0, 8),
    },
    {
      id: 'query',
      label: t('database.queries.query'),
      render: (query: DatabaseQuery) => (
        <Typography variant="body2" sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {query.query}
        </Typography>
      ),
    },
    {
      id: 'duration',
      label: t('database.queries.duration'),
      render: (query: DatabaseQuery) => `${query.duration}ms`,
    },
    {
      id: 'status',
      label: t('database.queries.status'),
      render: (query: DatabaseQuery) => (
        <Chip
          label={query.status.toUpperCase()}
          color={getStatusColor(query.status) as any}
          size="small"
        />
      ),
    },
    {
      id: 'user',
      label: t('database.queries.user'),
      render: (query: DatabaseQuery) => query.user,
    },
    {
      id: 'actions',
      label: t('common.actions'),
      render: (query: DatabaseQuery) => (
        <Box>
          <IconButton size="small">
            <Visibility />
          </IconButton>
          {query.status === 'running' && (
            <IconButton
              size="small"
              color="error"
              onClick={() => handleKillQuery(query.id)}
            >
              <Stop />
            </IconButton>
          )}
        </Box>
      ),
    },
  ];

  const connectionColumns = [
    {
      id: 'id',
      label: t('database.connections.id'),
      render: (conn: DatabaseConnection) => conn.id.substring(0, 8),
    },
    {
      id: 'user',
      label: t('database.connections.user'),
      render: (conn: DatabaseConnection) => conn.user,
    },
    {
      id: 'host',
      label: t('database.connections.host'),
      render: (conn: DatabaseConnection) => conn.host,
    },
    {
      id: 'state',
      label: t('database.connections.state'),
      render: (conn: DatabaseConnection) => (
        <Chip label={conn.state} size="small" />
      ),
    },
    {
      id: 'duration',
      label: t('database.connections.duration'),
      render: (conn: DatabaseConnection) => conn.duration,
    },
  ];

  const databases = [
    { value: 'main', label: 'Main Database' },
    { value: 'analytics', label: 'Analytics Database' },
    { value: 'logs', label: 'Logs Database' },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('system.database.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('system.database.description')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t('database.selectDatabase')}</InputLabel>
            <Select
              value={selectedDatabase}
              label={t('database.selectDatabase')}
              onChange={(e) => handleDatabaseChange(e.target.value)}
            >
              {databases.map((db) => (
                <MenuItem key={db.value} value={db.value}>
                  {db.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<Download />}
          >
            {t('database.export')}
          </Button>
          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['superadmin', 'database'] })}
          >
            {t('common.refresh')}
          </Button>
        </Box>
      </Box>

      {/* Database Stats */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3}>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('database.stats.totalSize')}
              value={stats?.totalSize || '0 GB'}
              icon={<Storage />}
              color="primary"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('database.stats.totalTables')}
              value={stats?.totalTables || 0}
              icon={<TableChart />}
              color="secondary"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('database.stats.activeConnections')}
              value={stats?.activeConnections || 0}
              icon={<Timeline />}
              color="info"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('database.stats.queryPerformance')}
              value={`${stats?.queryPerformance || 0}ms`}
              icon={<Speed />}
              color={stats?.queryPerformance && stats.queryPerformance > 1000 ? 'warning' : 'success'}
              loading={statsLoading}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Performance Alert */}
      {stats?.queryPerformance && stats.queryPerformance > 1000 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {t('database.performanceWarning')}
        </Alert>
      )}

      {/* Database Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label={t('database.tabs.overview')} />
            <Tab label={t('database.tabs.tables')} />
            <Tab label={t('database.tabs.queries')} />
            <Tab label={t('database.tabs.connections')} />
            <Tab label={t('database.tabs.maintenance')} />
          </Tabs>
        </Box>

        {/* Overview Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Grid container spacing={3}>
              <Grid xs={12} lg={8}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t('database.performance.title')}
                    </Typography>
                    {performanceLoading ? (
                      <LinearProgress />
                    ) : (
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={performanceData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="timestamp" />
                          <YAxis />
                          <RechartsTooltip />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="connections"
                            stroke="#1976d2"
                            name="Connections"
                          />
                          <Line
                            type="monotone"
                            dataKey="responseTime"
                            stroke="#dc004e"
                            name="Response Time (ms)"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              </Grid>
              <Grid xs={12} lg={4}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t('database.resourceUsage')}
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" gutterBottom>
                        CPU Usage: {stats?.cpuUsage || 0}%
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={stats?.cpuUsage || 0}
                        color={stats?.cpuUsage && stats.cpuUsage > 80 ? 'error' : 'primary'}
                      />
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" gutterBottom>
                        Memory Usage: {stats?.memoryUsage || 0}%
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={stats?.memoryUsage || 0}
                        color={stats?.memoryUsage && stats.memoryUsage > 85 ? 'error' : 'secondary'}
                      />
                    </Box>
                    <Box>
                      <Typography variant="body2" gutterBottom>
                        Cache Hit Ratio: {stats?.cacheHitRatio || 0}%
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={stats?.cacheHitRatio || 0}
                        color={stats?.cacheHitRatio && stats.cacheHitRatio < 80 ? 'warning' : 'success'}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </CardContent>
        )}

        {/* Tables Tab */}
        {activeTab === 1 && (
          <CardContent>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                {t('database.tables.title')}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Build />}
                size="small"
              >
                {t('database.optimize')}
              </Button>
            </Box>
            <DataTable
              data={tables || []}
              columns={tableColumns}
              loading={tablesLoading}
              pagination={{
                page: 0,
                rowsPerPage: 10,
                total: tables?.length || 0,
                onPageChange: () => {},
                onRowsPerPageChange: () => {}
              }}
            />
          </CardContent>
        )}

        {/* Queries Tab */}
        {activeTab === 2 && (
          <CardContent>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                {t('database.queries.title')}
              </Typography>
              <Button
                variant="contained"
                startIcon={<PlayArrow />}
                onClick={() => setQueryDialogOpen(true)}
              >
                {t('database.executeQuery')}
              </Button>
            </Box>
            <DataTable
              data={queries || []}
              columns={queryColumns}
              loading={queriesLoading}
              pagination={{
                page: 0,
                rowsPerPage: 10,
                total: queries?.length || 0,
                onPageChange: () => {},
                onRowsPerPageChange: () => {}
              }}
            />
          </CardContent>
        )}

        {/* Connections Tab */}
        {activeTab === 3 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('database.connections.title')}
            </Typography>
            <DataTable
              data={connections || []}
              columns={connectionColumns}
              loading={connectionsLoading}
              pagination={{
                page: 0,
                rowsPerPage: 10,
                total: connections?.length || 0,
                onPageChange: () => {},
                onRowsPerPageChange: () => {}
              }}
            />
          </CardContent>
        )}

        {/* Maintenance Tab */}
        {activeTab === 4 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('database.maintenance.title')}
            </Typography>
            <Grid container spacing={3}>
              <Grid xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t('database.maintenance.optimization')}
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <Build />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('database.maintenance.analyzeTable')}
                          secondary={t('database.maintenance.analyzeDescription')}
                        />
                        <Button size="small" variant="outlined">
                          {t('common.run')}
                        </Button>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <Speed />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('database.maintenance.optimizeTable')}
                          secondary={t('database.maintenance.optimizeDescription')}
                        />
                        <Button size="small" variant="outlined">
                          {t('common.run')}
                        </Button>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <Security />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('database.maintenance.checkTable')}
                          secondary={t('database.maintenance.checkDescription')}
                        />
                        <Button size="small" variant="outlined">
                          {t('common.run')}
                        </Button>
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              <Grid xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t('database.maintenance.backup')}
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <Backup />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('database.maintenance.fullBackup')}
                          secondary={t('database.maintenance.fullBackupDescription')}
                        />
                        <Button size="small" variant="contained">
                          {t('database.backup')}
                        </Button>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <Download />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('database.maintenance.exportData')}
                          secondary={t('database.maintenance.exportDescription')}
                        />
                        <Button size="small" variant="outlined">
                          {t('common.export')}
                        </Button>
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </CardContent>
        )}
      </Card>

      {/* Execute Query Dialog */}
      <Dialog open={queryDialogOpen} onClose={() => setQueryDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {t('database.executeQuery')}
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            {t('database.queryWarning')}
          </Alert>
          <TextField
            fullWidth
            multiline
            rows={8}
            label={t('database.sqlQuery')}
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder="SELECT * FROM users LIMIT 10;"
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQueryDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="contained"
            onClick={handleExecuteQuery}
            disabled={!customQuery.trim() || executeQueryMutation.isPending}
            startIcon={<PlayArrow />}
          >
            {t('database.execute')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DatabaseAdministration;
