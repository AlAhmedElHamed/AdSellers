import React, { useState, useCallback } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Switch,
  FormControlLabel,
  Checkbox,
  FormGroup,
  RadioGroup,
  Radio,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  LinearProgress,
  CircularProgress,
  Tooltip,
  Badge,
  Avatar,
  AvatarGroup,
} from '@mui/material';
import {
  Download as DownloadIcon,
  FileDownload as FileDownloadIcon,
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
  Description as CsvIcon,
  Image as ImageIcon,
  Code as JsonIcon,
  Email as EmailIcon,
  Schedule as ScheduleIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Add as AddIcon,
  ExpandMore as ExpandIcon,
  FilterList as FilterIcon,
  DateRange as DateIcon,
  Palette as StyleIcon,
  Security as SecurityIcon,
  Cloud as CloudIcon,
  Storage as StorageIcon,
  Share as ShareIcon,
  History as HistoryIcon,
  GetApp as GetAppIcon,
  Send as SendIcon,
  Timer as TimerIcon,
  Event as EventIcon,
  Notifications as NotificationIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, addDays, addWeeks, addMonths } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

import { apiClient } from '../../lib/api-client';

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
      id={`export-tabpanel-${index}`}
      aria-labelledby={`export-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface ExportFormat {
  id: string;
  name: string;
  extension: string;
  icon: React.ReactNode;
  description: string;
  features: string[];
  maxSize?: string;
  supportedData: string[];
}

interface ExportJob {
  id: string;
  name: string;
  format: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  createdAt: string;
  completedAt?: string;
  fileSize?: number;
  downloadUrl?: string;
  error?: string;
  settings: {
    dataSource: string;
    dateRange: { start: Date; end: Date };
    filters: any[];
    columns: string[];
    format: string;
    compression?: boolean;
    password?: boolean;
  };
  schedule?: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string;
    timezone: string;
    recipients: string[];
  };
}

interface ScheduledExport {
  id: string;
  name: string;
  description: string;
  format: string;
  schedule: {
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string;
    timezone: string;
    dayOfWeek?: number;
    dayOfMonth?: number;
  };
  recipients: Array<{
    email: string;
    name: string;
    role: string;
  }>;
  settings: {
    dataSource: string;
    filters: any[];
    columns: string[];
    includeCharts: boolean;
    compression: boolean;
    password: boolean;
  };
  lastRun?: string;
  nextRun: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
}

interface ExportToolsProps {
  reportId?: string;
  dashboardId?: string;
  onExportComplete?: (job: ExportJob) => void;
}

const EXPORT_FORMATS: ExportFormat[] = [
  {
    id: 'pdf',
    name: 'PDF Document',
    extension: 'pdf',
    icon: <PdfIcon />,
    description: 'Portable document format with charts and formatting',
    features: ['Charts', 'Formatting', 'Print-ready', 'Password protection'],
    maxSize: '50MB',
    supportedData: ['reports', 'dashboards', 'charts'],
  },
  {
    id: 'excel',
    name: 'Excel Workbook',
    extension: 'xlsx',
    icon: <ExcelIcon />,
    description: 'Microsoft Excel format with multiple sheets and formulas',
    features: ['Multiple sheets', 'Formulas', 'Pivot tables', 'Charts'],
    maxSize: '100MB',
    supportedData: ['tables', 'raw data', 'aggregated data'],
  },
  {
    id: 'csv',
    name: 'CSV File',
    extension: 'csv',
    icon: <CsvIcon />,
    description: 'Comma-separated values for data analysis',
    features: ['Lightweight', 'Universal compatibility', 'Raw data'],
    maxSize: '500MB',
    supportedData: ['tables', 'raw data'],
  },
  {
    id: 'json',
    name: 'JSON Data',
    extension: 'json',
    icon: <JsonIcon />,
    description: 'JavaScript Object Notation for API integration',
    features: ['Structured data', 'API friendly', 'Nested objects'],
    maxSize: '200MB',
    supportedData: ['raw data', 'metadata', 'configurations'],
  },
  {
    id: 'image',
    name: 'Image Export',
    extension: 'png',
    icon: <ImageIcon />,
    description: 'High-resolution images of charts and dashboards',
    features: ['High resolution', 'Transparent background', 'Multiple formats'],
    maxSize: '20MB',
    supportedData: ['charts', 'dashboards', 'visualizations'],
  },
];

const EXPORT_STEPS = [
  'Select Data Source',
  'Choose Format & Options',
  'Configure Settings',
  'Review & Export',
];

export const ExportTools: React.FC<ExportToolsProps> = ({ 
  reportId, 
  dashboardId, 
  onExportComplete 
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat | null>(null);
  const [exportSettings, setExportSettings] = useState({
    dataSource: reportId || dashboardId || '',
    dateRange: {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      end: new Date(),
    },
    filters: [],
    columns: [],
    includeCharts: true,
    compression: false,
    password: false,
    passwordValue: '',
    emailDelivery: false,
    recipients: [],
  });
  const [scheduleSettings, setScheduleSettings] = useState({
    name: '',
    description: '',
    frequency: 'weekly' as const,
    time: '09:00',
    timezone: 'UTC',
    dayOfWeek: 1,
    dayOfMonth: 1,
    recipients: [],
    isActive: true,
  });
  
  const queryClient = useQueryClient();

  // Fetch export jobs
  const {
    data: exportJobs,
    isLoading: jobsLoading,
  } = useQuery({
    queryKey: ['export-jobs'],
    queryFn: () => apiClient.exports.getExportJobs(),
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
    staleTime: 0,
  });

  // Fetch scheduled exports
  const {
    data: scheduledExports,
    isLoading: scheduledLoading,
  } = useQuery({
    queryKey: ['scheduled-exports'],
    queryFn: () => apiClient.exports.getScheduledExports(),
    staleTime: 300000,
  });

  // Fetch available data sources
  const {
    data: dataSources,
  } = useQuery({
    queryKey: ['export-data-sources'],
    queryFn: () => apiClient.exports.getDataSources(),
    staleTime: 600000,
  });

  // Create export job mutation
  const createExportMutation = useMutation({
    mutationFn: (exportData: any) => apiClient.exports.createExport(exportData),
    onSuccess: (job) => {
      toast.success('Export started successfully');
      queryClient.invalidateQueries({ queryKey: ['export-jobs'] });
      setExportDialogOpen(false);
      setActiveStep(0);
      if (onExportComplete) {
        onExportComplete(job);
      }
    },
    onError: (error: any) => {
      toast.error(`Failed to start export: ${error.message}`);
    },
  });

  // Create scheduled export mutation
  const createScheduleMutation = useMutation({
    mutationFn: (scheduleData: any) => apiClient.exports.createScheduledExport(scheduleData),
    onSuccess: () => {
      toast.success('Scheduled export created successfully');
      queryClient.invalidateQueries({ queryKey: ['scheduled-exports'] });
      setScheduleDialogOpen(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to create scheduled export: ${error.message}`);
    },
  });

  // Cancel export mutation
  const cancelExportMutation = useMutation({
    mutationFn: (jobId: string) => apiClient.exports.cancelExport(jobId),
    onSuccess: () => {
      toast.success('Export cancelled');
      queryClient.invalidateQueries({ queryKey: ['export-jobs'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to cancel export: ${error.message}`);
    },
  });

  // Delete scheduled export mutation
  const deleteScheduleMutation = useMutation({
    mutationFn: (scheduleId: string) => apiClient.exports.deleteScheduledExport(scheduleId),
    onSuccess: () => {
      toast.success('Scheduled export deleted');
      queryClient.invalidateQueries({ queryKey: ['scheduled-exports'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to delete scheduled export: ${error.message}`);
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleStartExport = () => {
    if (!selectedFormat) {
      toast.error('Please select an export format');
      return;
    }

    const exportData = {
      name: `Export ${format(new Date(), 'yyyy-MM-dd HH:mm')}`,
      format: selectedFormat.id,
      settings: {
        ...exportSettings,
        format: selectedFormat.id,
      },
    };

    createExportMutation.mutate(exportData);
  };

  const handleCreateSchedule = () => {
    if (!scheduleSettings.name.trim()) {
      toast.error('Please enter a schedule name');
      return;
    }

    if (!selectedFormat) {
      toast.error('Please select an export format');
      return;
    }

    const scheduleData = {
      ...scheduleSettings,
      format: selectedFormat.id,
      settings: {
        ...exportSettings,
        format: selectedFormat.id,
      },
    };

    createScheduleMutation.mutate(scheduleData);
  };

  const handleDownload = (job: ExportJob) => {
    if (job.downloadUrl) {
      const link = document.createElement('a');
      link.href = job.downloadUrl;
      link.download = `${job.name}.${selectedFormat?.extension || 'file'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getStatusIcon = (status: ExportJob['status']) => {
    switch (status) {
      case 'completed':
        return <CheckIcon color="success" />;
      case 'failed':
        return <ErrorIcon color="error" />;
      case 'processing':
        return <CircularProgress size={20} />;
      case 'pending':
        return <TimerIcon color="warning" />;
      case 'cancelled':
        return <WarningIcon color="warning" />;
      default:
        return <InfoIcon />;
    }
  };

  const getStatusColor = (status: ExportJob['status']) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'failed':
        return 'error';
      case 'processing':
        return 'info';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderExportStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Select Data Source
            </Typography>
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Data Source</InputLabel>
              <Select
                value={exportSettings.dataSource}
                label="Data Source"
                onChange={(e) => setExportSettings(prev => ({ ...prev, dataSource: e.target.value }))}
              >
                {dataSources?.map((source) => (
                  <MenuItem key={source.id} value={source.id}>
                    {source.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <Typography variant="subtitle2" gutterBottom>
              Date Range
            </Typography>
            <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
              <DatePicker
                label="Start Date"
                value={exportSettings.dateRange.start}
                onChange={(date) => date && setExportSettings(prev => ({
                  ...prev,
                  dateRange: { ...prev.dateRange, start: date }
                }))}
                slotProps={{ textField: { size: 'small' } }}
              />
              <DatePicker
                label="End Date"
                value={exportSettings.dateRange.end}
                onChange={(date) => date && setExportSettings(prev => ({
                  ...prev,
                  dateRange: { ...prev.dateRange, end: date }
                }))}
                slotProps={{ textField: { size: 'small' } }}
              />
            </Stack>
          </Box>
        );
      
      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Choose Export Format
            </Typography>
            <Grid container spacing={2}>
              {EXPORT_FORMATS.map((format) => (
                <Grid item xs={12} sm={6} md={4} key={format.id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      border: selectedFormat?.id === format.id ? 2 : 1,
                      borderColor: selectedFormat?.id === format.id ? 'primary.main' : 'divider',
                      '&:hover': { borderColor: 'primary.main' },
                    }}
                    onClick={() => setSelectedFormat(format)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        {format.icon}
                        <Typography variant="h6" sx={{ ml: 1 }}>
                          {format.name}
                        </Typography>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {format.description}
                      </Typography>
                      
                      <Stack spacing={1}>
                        {format.features.slice(0, 3).map((feature) => (
                          <Chip key={feature} label={feature} size="small" variant="outlined" />
                        ))}
                      </Stack>
                      
                      {format.maxSize && (
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                          Max size: {format.maxSize}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        );
      
      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Configure Export Settings
            </Typography>
            
            <Stack spacing={3}>
              {selectedFormat?.id === 'pdf' && (
                <FormGroup>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={exportSettings.includeCharts}
                        onChange={(e) => setExportSettings(prev => ({ ...prev, includeCharts: e.target.checked }))}
                      />
                    }
                    label="Include Charts and Visualizations"
                  />
                </FormGroup>
              )}
              
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={exportSettings.compression}
                      onChange={(e) => setExportSettings(prev => ({ ...prev, compression: e.target.checked }))}
                    />
                  }
                  label="Enable Compression"
                />
              </FormGroup>
              
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={exportSettings.password}
                      onChange={(e) => setExportSettings(prev => ({ ...prev, password: e.target.checked }))}
                    />
                  }
                  label="Password Protection"
                />
              </FormGroup>
              
              {exportSettings.password && (
                <TextField
                  label="Password"
                  type="password"
                  value={exportSettings.passwordValue}
                  onChange={(e) => setExportSettings(prev => ({ ...prev, passwordValue: e.target.value }))}
                  size="small"
                  fullWidth
                />
              )}
              
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={exportSettings.emailDelivery}
                      onChange={(e) => setExportSettings(prev => ({ ...prev, emailDelivery: e.target.checked }))}
                    />
                  }
                  label="Email Delivery"
                />
              </FormGroup>
              
              {exportSettings.emailDelivery && (
                <TextField
                  label="Email Recipients (comma-separated)"
                  value={exportSettings.recipients.join(', ')}
                  onChange={(e) => setExportSettings(prev => ({
                    ...prev,
                    recipients: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                  }))}
                  size="small"
                  fullWidth
                  placeholder="user1@example.com, user2@example.com"
                />
              )}
            </Stack>
          </Box>
        );
      
      case 3:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Review Export Configuration
            </Typography>
            
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Format
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      {selectedFormat?.icon}
                      <Typography sx={{ ml: 1 }}>
                        {selectedFormat?.name}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" gutterBottom>
                      Date Range
                    </Typography>
                    <Typography variant="body2">
                      {format(exportSettings.dateRange.start, 'MMM dd, yyyy')} - {format(exportSettings.dateRange.end, 'MMM dd, yyyy')}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom>
                      Options
                    </Typography>
                    <Stack direction="row" spacing={1}>
                      {exportSettings.includeCharts && <Chip label="Include Charts" size="small" />}
                      {exportSettings.compression && <Chip label="Compressed" size="small" />}
                      {exportSettings.password && <Chip label="Password Protected" size="small" />}
                      {exportSettings.emailDelivery && <Chip label="Email Delivery" size="small" />}
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
            
            <Alert severity="info">
              Your export will be processed and you'll be notified when it's ready for download.
            </Alert>
          </Box>
        );
      
      default:
        return null;
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h4">
              Export Tools
            </Typography>
            
            <Stack direction="row" spacing={2}>
              <Button
                variant="outlined"
                startIcon={<ScheduleIcon />}
                onClick={() => setScheduleDialogOpen(true)}
              >
                Schedule Export
              </Button>
              
              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={() => setExportDialogOpen(true)}
              >
                New Export
              </Button>
            </Stack>
          </Box>
        </Paper>

        {/* Content */}
        <Box sx={{ flexGrow: 1, px: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
            <Tab label="Export Jobs" />
            <Tab label="Scheduled Exports" />
            <Tab label="Export History" />
          </Tabs>

          <TabPanel value={activeTab} index={0}>
            {jobsLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : exportJobs?.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 400,
                  textAlign: 'center',
                }}
              >
                <DownloadIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h5" gutterBottom>
                  No Export Jobs
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Start your first export to see jobs here
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={() => setExportDialogOpen(true)}
                >
                  Create Export
                </Button>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {exportJobs?.map((job) => (
                  <Grid item xs={12} md={6} lg={4} key={job.id}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          {getStatusIcon(job.status)}
                          <Typography variant="h6" sx={{ ml: 1, flexGrow: 1 }}>
                            {job.name}
                          </Typography>
                          <Chip
                            label={job.status}
                            size="small"
                            color={getStatusColor(job.status) as any}
                          />
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Format: {job.format.toUpperCase()}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Created: {format(new Date(job.createdAt), 'MMM dd, yyyy HH:mm')}
                        </Typography>
                        
                        {job.status === 'processing' && (
                          <Box sx={{ mt: 2 }}>
                            <LinearProgress variant="determinate" value={job.progress} />
                            <Typography variant="caption" color="text.secondary">
                              {job.progress}% complete
                            </Typography>
                          </Box>
                        )}
                        
                        {job.fileSize && (
                          <Typography variant="body2" color="text.secondary">
                            Size: {formatFileSize(job.fileSize)}
                          </Typography>
                        )}
                        
                        {job.error && (
                          <Alert severity="error" sx={{ mt: 2 }}>
                            {job.error}
                          </Alert>
                        )}
                      </CardContent>
                      
                      <CardActions>
                        {job.status === 'completed' && job.downloadUrl && (
                          <Button
                            size="small"
                            startIcon={<GetAppIcon />}
                            onClick={() => handleDownload(job)}
                          >
                            Download
                          </Button>
                        )}
                        
                        {(job.status === 'pending' || job.status === 'processing') && (
                          <Button
                            size="small"
                            color="error"
                            onClick={() => cancelExportMutation.mutate(job.id)}
                          >
                            Cancel
                          </Button>
                        )}
                        
                        <Button
                          size="small"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={() => {
                            // Delete job
                          }}
                        >
                          Delete
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            {scheduledLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : scheduledExports?.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: 400,
                  textAlign: 'center',
                }}
              >
                <ScheduleIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h5" gutterBottom>
                  No Scheduled Exports
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Create automated exports to run on a schedule
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<ScheduleIcon />}
                  onClick={() => setScheduleDialogOpen(true)}
                >
                  Schedule Export
                </Button>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {scheduledExports?.map((schedule) => (
                  <Grid item xs={12} md={6} lg={4} key={schedule.id}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <EventIcon color={schedule.isActive ? 'primary' : 'disabled'} />
                          <Typography variant="h6" sx={{ ml: 1, flexGrow: 1 }}>
                            {schedule.name}
                          </Typography>
                          <Switch
                            checked={schedule.isActive}
                            size="small"
                            onChange={(e) => {
                              // Toggle schedule
                            }}
                          />
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {schedule.description}
                        </Typography>
                        
                        <Typography variant="body2" gutterBottom>
                          Frequency: {schedule.schedule.frequency}
                        </Typography>
                        
                        <Typography variant="body2" gutterBottom>
                          Time: {schedule.schedule.time}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary">
                          Next run: {format(new Date(schedule.nextRun), 'MMM dd, yyyy HH:mm')}
                        </Typography>
                        
                        <Box sx={{ mt: 2 }}>
                          <AvatarGroup max={3}>
                            {schedule.recipients.map((recipient, index) => (
                              <Avatar key={index} sx={{ width: 24, height: 24 }}>
                                {recipient.name.charAt(0)}
                              </Avatar>
                            ))}
                          </AvatarGroup>
                        </Box>
                      </CardContent>
                      
                      <CardActions>
                        <Button size="small" startIcon={<EditIcon />}>
                          Edit
                        </Button>
                        
                        <Button
                          size="small"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={() => deleteScheduleMutation.mutate(schedule.id)}
                        >
                          Delete
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            <Alert severity="info">
              Export history feature coming soon...
            </Alert>
          </TabPanel>
        </Box>

        {/* Export Dialog */}
        <Dialog
          open={exportDialogOpen}
          onClose={() => setExportDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Create New Export</DialogTitle>
          <DialogContent>
            <Stepper activeStep={activeStep} orientation="vertical" sx={{ mt: 2 }}>
              {EXPORT_STEPS.map((label, index) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                  <StepContent>
                    {renderExportStep()}
                    
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="contained"
                        onClick={activeStep === EXPORT_STEPS.length - 1 ? handleStartExport : handleNext}
                        sx={{ mr: 1 }}
                        disabled={createExportMutation.isLoading}
                      >
                        {activeStep === EXPORT_STEPS.length - 1 ? 'Start Export' : 'Next'}
                      </Button>
                      
                      <Button
                        disabled={activeStep === 0}
                        onClick={handleBack}
                      >
                        Back
                      </Button>
                    </Box>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setExportDialogOpen(false)}>Cancel</Button>
          </DialogActions>
        </Dialog>

        {/* Schedule Dialog */}
        <Dialog
          open={scheduleDialogOpen}
          onClose={() => setScheduleDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Schedule Export</DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 2 }}>
              <TextField
                label="Schedule Name"
                value={scheduleSettings.name}
                onChange={(e) => setScheduleSettings(prev => ({ ...prev, name: e.target.value }))}
                fullWidth
              />
              
              <TextField
                label="Description"
                value={scheduleSettings.description}
                onChange={(e) => setScheduleSettings(prev => ({ ...prev, description: e.target.value }))}
                fullWidth
                multiline
                rows={2}
              />
              
              <FormControl fullWidth>
                <InputLabel>Frequency</InputLabel>
                <Select
                  value={scheduleSettings.frequency}
                  label="Frequency"
                  onChange={(e) => setScheduleSettings(prev => ({ ...prev, frequency: e.target.value as any }))}
                >
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                  <MenuItem value="monthly">Monthly</MenuItem>
                </Select>
              </FormControl>
              
              <TimePicker
                label="Time"
                value={new Date(`2000-01-01T${scheduleSettings.time}:00`)}
                onChange={(time) => {
                  if (time) {
                    setScheduleSettings(prev => ({ ...prev, time: format(time, 'HH:mm') }));
                  }
                }}
                slotProps={{ textField: { fullWidth: true } }}
              />
              
              <TextField
                label="Email Recipients (comma-separated)"
                value={scheduleSettings.recipients.join(', ')}
                onChange={(e) => setScheduleSettings(prev => ({
                  ...prev,
                  recipients: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                }))}
                fullWidth
                placeholder="user1@example.com, user2@example.com"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setScheduleDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleCreateSchedule}
              disabled={createScheduleMutation.isLoading}
            >
              Create Schedule
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default ExportTools;