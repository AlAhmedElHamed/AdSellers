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
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Divider,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Backup,
  Restore,
  Download,
  Upload,
  Schedule,
  Delete,
  PlayArrow,
  Stop,
  Refresh,
  CloudUpload,
  Storage,
  Security,
  History,
  CheckCircle,
  Error,
  Warning,
  Info,
  Settings,
  Folder,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import StatsCard from '../../../components/common/StatsCard';
import DataTable from '../../../components/common/DataTable';

interface BackupStats {
  totalBackups: number;
  successfulBackups: number;
  failedBackups: number;
  totalSize: string;
  lastBackup: string;
  nextScheduled: string;
  retentionDays: number;
  storageUsed: number;
}

interface BackupRecord {
  id: string;
  name: string;
  type: 'full' | 'incremental' | 'differential';
  status: 'completed' | 'failed' | 'in_progress' | 'scheduled';
  size: string;
  duration: string;
  createdAt: string;
  location: string;
  checksum: string;
  compressed: boolean;
  encrypted: boolean;
}

interface BackupJob {
  id: string;
  name: string;
  type: 'database' | 'files' | 'system' | 'full';
  schedule: string;
  enabled: boolean;
  lastRun: string;
  nextRun: string;
  retention: number;
  compression: boolean;
  encryption: boolean;
  destination: string;
}

interface RestorePoint {
  id: string;
  name: string;
  timestamp: string;
  type: string;
  size: string;
  verified: boolean;
  description: string;
}

const BackupRecovery: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(0);
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<BackupRecord | null>(null);
  const [restoreStep, setRestoreStep] = useState(0);

  // Fetch backup stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['superadmin', 'backup', 'stats'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/backup/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch backup stats');
      return response.json() as Promise<BackupStats>;
    },
  });

  // Fetch backup records
  const { data: backups, isLoading: backupsLoading } = useQuery({
    queryKey: ['superadmin', 'backup', 'records'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/backup/records', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch backup records');
      return response.json() as Promise<BackupRecord[]>;
    },
  });

  // Fetch backup jobs
  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: ['superadmin', 'backup', 'jobs'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/backup/jobs', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch backup jobs');
      return response.json() as Promise<BackupJob[]>;
    },
  });

  // Fetch restore points
  const { data: restorePoints, isLoading: restorePointsLoading } = useQuery({
    queryKey: ['superadmin', 'backup', 'restore-points'],
    queryFn: async () => {
      const response = await fetch('/api/v1/superadmin/system-administration/backup/restore-points', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch restore points');
      return response.json() as Promise<RestorePoint[]>;
    },
  });

  // Create backup mutation
  const createBackupMutation = useMutation({
    mutationFn: async (backupData: any) => {
      const response = await fetch('/api/v1/superadmin/system-administration/backup/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(backupData),
      });
      if (!response.ok) throw new Error('Failed to create backup');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'backup'] });
      setBackupDialogOpen(false);
    },
  });

  // Restore backup mutation
  const restoreBackupMutation = useMutation({
    mutationFn: async (restoreData: any) => {
      const response = await fetch('/api/v1/superadmin/system-administration/backup/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(restoreData),
      });
      if (!response.ok) throw new Error('Failed to restore backup');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin', 'backup'] });
      setRestoreDialogOpen(false);
    },
  });

  const handleTabChange = useCallback((_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  }, []);

  const handleCreateBackup = useCallback(() => {
    setBackupDialogOpen(true);
  }, []);

  const handleRestoreBackup = useCallback((backup: BackupRecord) => {
    setSelectedBackup(backup);
    setRestoreDialogOpen(true);
    setRestoreStep(0);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      case 'in_progress':
        return 'warning';
      case 'scheduled':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle color="success" />;
      case 'failed':
        return <Error color="error" />;
      case 'in_progress':
        return <Warning color="warning" />;
      case 'scheduled':
        return <Schedule color="info" />;
      default:
        return <Info />;
    }
  };

  const backupColumns = [
    {
      id: 'name',
      label: t('backup.records.name'),
      render: (backup: BackupRecord) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {backup.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {backup.type.toUpperCase()}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'status',
      label: t('backup.records.status'),
      render: (backup: BackupRecord) => (
        <Chip
          label={backup.status.toUpperCase()}
          color={getStatusColor(backup.status) as any}
          size="small"
          icon={getStatusIcon(backup.status)}
        />
      ),
    },
    {
      id: 'size',
      label: t('backup.records.size'),
      render: (backup: BackupRecord) => backup.size,
    },
    {
      id: 'duration',
      label: t('backup.records.duration'),
      render: (backup: BackupRecord) => backup.duration,
    },
    {
      id: 'createdAt',
      label: t('backup.records.created'),
      render: (backup: BackupRecord) => new Date(backup.createdAt).toLocaleString(),
    },
    {
      id: 'features',
      label: t('backup.records.features'),
      render: (backup: BackupRecord) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {backup.compressed && <Chip label="Compressed" size="small" />}
          {backup.encrypted && <Chip label="Encrypted" size="small" color="secondary" />}
        </Box>
      ),
    },
    {
      id: 'actions',
      label: t('common.actions'),
      render: (backup: BackupRecord) => (
        <Box>
          <IconButton size="small" onClick={() => handleRestoreBackup(backup)}>
            <Restore />
          </IconButton>
          <IconButton size="small">
            <Download />
          </IconButton>
          <IconButton size="small" color="error">
            <Delete />
          </IconButton>
        </Box>
      ),
    },
  ];

  const jobColumns = [
    {
      id: 'name',
      label: t('backup.jobs.name'),
      render: (job: BackupJob) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {job.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {job.type.toUpperCase()}
          </Typography>
        </Box>
      ),
    },
    {
      id: 'schedule',
      label: t('backup.jobs.schedule'),
      render: (job: BackupJob) => job.schedule,
    },
    {
      id: 'enabled',
      label: t('backup.jobs.status'),
      render: (job: BackupJob) => (
        <Chip
          label={job.enabled ? 'Enabled' : 'Disabled'}
          color={job.enabled ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      id: 'lastRun',
      label: t('backup.jobs.lastRun'),
      render: (job: BackupJob) => new Date(job.lastRun).toLocaleString(),
    },
    {
      id: 'nextRun',
      label: t('backup.jobs.nextRun'),
      render: (job: BackupJob) => new Date(job.nextRun).toLocaleString(),
    },
    {
      id: 'retention',
      label: t('backup.jobs.retention'),
      render: (job: BackupJob) => `${job.retention} days`,
    },
  ];

  const restoreSteps = [
    'Select Restore Point',
    'Configure Options',
    'Confirm Restore',
    'Execute Restore',
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('system.backup.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('system.backup.description')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['superadmin', 'backup'] })}
          >
            {t('common.refresh')}
          </Button>
          <Button
            variant="contained"
            startIcon={<Backup />}
            onClick={handleCreateBackup}
          >
            {t('backup.createBackup')}
          </Button>
        </Box>
      </Box>

      {/* Backup Stats */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={3}>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('backup.stats.totalBackups')}
              value={stats?.totalBackups || 0}
              icon={<Backup />}
              color="primary"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('backup.stats.successRate')}
              value={`${stats ? Math.round((stats.successfulBackups / stats.totalBackups) * 100) : 0}%`}
              icon={<CheckCircle />}
              color="success"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('backup.stats.totalSize')}
              value={stats?.totalSize || '0 GB'}
              icon={<Storage />}
              color="info"
              loading={statsLoading}
            />
          </Grid>
          <Grid xs={12} sm={6} md={3}>
            <StatsCard
              title={t('backup.stats.lastBackup')}
              value={stats?.lastBackup ? new Date(stats.lastBackup).toLocaleDateString() : 'Never'}
              icon={<History />}
              color="secondary"
              loading={statsLoading}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Next Scheduled Backup Alert */}
      {stats?.nextScheduled && (
        <Alert severity="info" sx={{ mb: 3 }}>
          {t('backup.nextScheduled', { time: new Date(stats.nextScheduled).toLocaleString() })}
        </Alert>
      )}

      {/* Backup Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange}>
            <Tab label={t('backup.tabs.records')} />
            <Tab label={t('backup.tabs.jobs')} />
            <Tab label={t('backup.tabs.restorePoints')} />
            <Tab label={t('backup.tabs.settings')} />
          </Tabs>
        </Box>

        {/* Backup Records Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                {t('backup.records.title')}
              </Typography>
              <Button
                variant="outlined"
                startIcon={<Upload />}
                size="small"
              >
                {t('backup.uploadBackup')}
              </Button>
            </Box>
            <DataTable
              data={backups || []}
              columns={backupColumns}
              loading={backupsLoading}
              pagination={{
                page: 0,
                rowsPerPage: 10,
                total: backups?.length || 0,
                onPageChange: () => {},
                onRowsPerPageChange: () => {}
              }}
            />
          </CardContent>
        )}

        {/* Backup Jobs Tab */}
        {activeTab === 1 && (
          <CardContent>
            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6">
                {t('backup.jobs.title')}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Schedule />}
                size="small"
              >
                {t('backup.createJob')}
              </Button>
            </Box>
            <DataTable
              data={jobs || []}
              columns={jobColumns}
              loading={jobsLoading}
              pagination={{
                page: 0,
                rowsPerPage: 10,
                total: jobs?.length || 0,
                onPageChange: () => {},
                onRowsPerPageChange: () => {}
              }}
            />
          </CardContent>
        )}

        {/* Restore Points Tab */}
        {activeTab === 2 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('backup.restorePoints.title')}
            </Typography>
            <List>
              {restorePoints?.map((point, index) => (
                <React.Fragment key={point.id}>
                  <ListItem>
                    <ListItemIcon>
                      <Restore color={point.verified ? 'success' : 'warning'} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1" fontWeight="medium">
                            {point.name}
                          </Typography>
                          {point.verified && <Chip label="Verified" size="small" color="success" />}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {point.description}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(point.timestamp).toLocaleString()} • {point.size}
                          </Typography>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<Restore />}
                        onClick={() => handleRestoreBackup(point as any)}
                      >
                        {t('backup.restore')}
                      </Button>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < (restorePoints?.length || 0) - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        )}

        {/* Settings Tab */}
        {activeTab === 3 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {t('backup.settings.title')}
            </Typography>
            <Grid container spacing={3}>
              <Grid xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t('backup.settings.general')}
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <Schedule />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('backup.settings.defaultRetention')}
                          secondary={`${stats?.retentionDays || 30} days`}
                        />
                        <ListItemSecondaryAction>
                          <IconButton size="small">
                            <Settings />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <Storage />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('backup.settings.storageLocation')}
                          secondary="/var/backups/adsellers"
                        />
                        <ListItemSecondaryAction>
                          <IconButton size="small">
                            <Folder />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <Security />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('backup.settings.encryption')}
                          secondary="AES-256 enabled"
                        />
                        <ListItemSecondaryAction>
                          <IconButton size="small">
                            <Settings />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
              <Grid xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {t('backup.settings.storage')}
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" gutterBottom>
                        Storage Used: {stats?.storageUsed || 0}%
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={stats?.storageUsed || 0}
                        color={stats?.storageUsed && stats.storageUsed > 80 ? 'warning' : 'primary'}
                      />
                    </Box>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <CloudUpload />
                        </ListItemIcon>
                        <ListItemText
                          primary={t('backup.settings.cloudSync')}
                          secondary="AWS S3 configured"
                        />
                        <ListItemSecondaryAction>
                          <Chip label="Active" size="small" color="success" />
                        </ListItemSecondaryAction>
                      </ListItem>
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </CardContent>
        )}
      </Card>

      {/* Create Backup Dialog */}
      <Dialog open={backupDialogOpen} onClose={() => setBackupDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {t('backup.createBackup')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label={t('backup.name')}
              sx={{ mb: 2 }}
            />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>{t('backup.type')}</InputLabel>
              <Select defaultValue="full">
                <MenuItem value="full">Full Backup</MenuItem>
                <MenuItem value="incremental">Incremental Backup</MenuItem>
                <MenuItem value="differential">Differential Backup</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>{t('backup.target')}</InputLabel>
              <Select defaultValue="database">
                <MenuItem value="database">Database Only</MenuItem>
                <MenuItem value="files">Files Only</MenuItem>
                <MenuItem value="system">System Configuration</MenuItem>
                <MenuItem value="complete">Complete System</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBackupDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="contained"
            startIcon={<Backup />}
            disabled={createBackupMutation.isPending}
          >
            {t('backup.start')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Restore Dialog */}
      <Dialog open={restoreDialogOpen} onClose={() => setRestoreDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {t('backup.restoreBackup')}
        </DialogTitle>
        <DialogContent>
          <Stepper activeStep={restoreStep} orientation="vertical">
            {restoreSteps.map((label, index) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
                <StepContent>
                  {index === 0 && selectedBackup && (
                    <Box>
                      <Typography variant="body1" gutterBottom>
                        Selected backup: {selectedBackup.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Created: {new Date(selectedBackup.createdAt).toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Size: {selectedBackup.size}
                      </Typography>
                    </Box>
                  )}
                  {index === 1 && (
                    <Box>
                      <Alert severity="warning" sx={{ mb: 2 }}>
                        {t('backup.restoreWarning')}
                      </Alert>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>{t('backup.restoreTarget')}</InputLabel>
                        <Select defaultValue="current">
                          <MenuItem value="current">Current System</MenuItem>
                          <MenuItem value="new">New Location</MenuItem>
                        </Select>
                      </FormControl>
                    </Box>
                  )}
                  <Box sx={{ mt: 2 }}>
                    <Button
                      variant="contained"
                      onClick={() => setRestoreStep(index + 1)}
                      sx={{ mr: 1 }}
                      disabled={index === restoreSteps.length - 1}
                    >
                      {index === restoreSteps.length - 1 ? t('backup.restore') : t('common.continue')}
                    </Button>
                    <Button
                      disabled={index === 0}
                      onClick={() => setRestoreStep(index - 1)}
                    >
                      {t('common.back')}
                    </Button>
                  </Box>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRestoreDialogOpen(false)}>
            {t('common.cancel')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BackupRecovery;
