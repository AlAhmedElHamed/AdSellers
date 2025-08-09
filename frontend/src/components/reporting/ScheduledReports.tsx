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
  Menu,
  MenuList,
  ListItemButton,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as RunIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  History as HistoryIcon,
  Email as EmailIcon,
  Notifications as NotificationIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  ExpandMore as ExpandIcon,
  FilterList as FilterIcon,
  DateRange as DateIcon,
  AccessTime as TimeIcon,
  Event as EventIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Group as GroupIcon,
  Send as SendIcon,
  GetApp as DownloadIcon,
  Visibility as ViewIcon,
  MoreVert as MoreIcon,
  TrendingUp as TrendingIcon,
  Assessment as ReportIcon,
  BarChart as ChartIcon,
  TableChart as TableIcon,
  PictureAsPdf as PdfIcon,
  Description as CsvIcon,
  Search as SearchIcon,
  Sort as SortIcon,
  Today as TodayIcon,
  Tomorrow as TomorrowIcon,
  NextWeek as NextWeekIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, addDays, addWeeks, addMonths, isToday, isTomorrow, isThisWeek, parseISO } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

import { apiClient } from '../../lib/api-client';
import { DataTable } from '../common/DataTable';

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
      id={`scheduled-tabpanel-${index}`}
      aria-labelledby={`scheduled-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface ScheduledReport {
  id: string;
  name: string;
  description: string;
  reportType: 'dashboard' | 'custom' | 'template';
  reportId?: string;
  schedule: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
    time: string;
    timezone: string;
    dayOfWeek?: number; // 0-6 (Sunday-Saturday)
    dayOfMonth?: number; // 1-31
    weekOfMonth?: number; // 1-4
  };
  recipients: Array<{
    id: string;
    email: string;
    name: string;
    role: string;
    type: 'user' | 'group' | 'external';
  }>;
  format: 'pdf' | 'excel' | 'csv' | 'email';
  settings: {
    includeCharts: boolean;
    includeData: boolean;
    compression: boolean;
    password?: string;
    customMessage?: string;
    attachmentName?: string;
  };
  filters: Array<{
    field: string;
    operator: string;
    value: any;
  }>;
  status: 'active' | 'paused' | 'disabled' | 'error';
  lastRun?: {
    timestamp: string;
    status: 'success' | 'failed' | 'partial';
    duration: number;
    fileSize?: number;
    error?: string;
    recipientCount: number;
  };
  nextRun: string;
  runHistory: Array<{
    id: string;
    timestamp: string;
    status: 'success' | 'failed' | 'partial';
    duration: number;
    fileSize?: number;
    error?: string;
    recipientCount: number;
    deliveredCount: number;
  }>;
  metadata: {
    createdAt: string;
    createdBy: string;
    updatedAt: string;
    totalRuns: number;
    successRate: number;
    avgDuration: number;
    tags: string[];
  };
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  thumbnail?: string;
  defaultSettings: any;
}

interface ScheduledReportsProps {
  onReportSelect?: (report: ScheduledReport) => void;
}

const FREQUENCY_OPTIONS = [
  { value: 'daily', label: 'Daily', icon: <TodayIcon /> },
  { value: 'weekly', label: 'Weekly', icon: <NextWeekIcon /> },
  { value: 'monthly', label: 'Monthly', icon: <CalendarIcon /> },
  { value: 'quarterly', label: 'Quarterly', icon: <EventIcon /> },
];

const FORMAT_OPTIONS = [
  { value: 'pdf', label: 'PDF Document', icon: <PdfIcon /> },
  { value: 'excel', label: 'Excel Workbook', icon: <TableIcon /> },
  { value: 'csv', label: 'CSV File', icon: <CsvIcon /> },
  { value: 'email', label: 'Email Summary', icon: <EmailIcon /> },
];

const TIMEZONE_OPTIONS = [
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'Eastern Time' },
  { value: 'America/Chicago', label: 'Central Time' },
  { value: 'America/Denver', label: 'Mountain Time' },
  { value: 'America/Los_Angeles', label: 'Pacific Time' },
  { value: 'Europe/London', label: 'London' },
  { value: 'Europe/Paris', label: 'Paris' },
  { value: 'Asia/Tokyo', label: 'Tokyo' },
  { value: 'Asia/Shanghai', label: 'Shanghai' },
];

const DAYS_OF_WEEK = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export const ScheduledReports: React.FC<ScheduledReportsProps> = ({ onReportSelect }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [frequencyFilter, setFrequencyFilter] = useState('all');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ScheduledReport | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuReport, setMenuReport] = useState<ScheduledReport | null>(null);
  
  const [newReport, setNewReport] = useState<Partial<ScheduledReport>>({
    name: '',
    description: '',
    reportType: 'dashboard',
    schedule: {
      frequency: 'weekly',
      time: '09:00',
      timezone: 'UTC',
      dayOfWeek: 1,
    },
    recipients: [],
    format: 'pdf',
    settings: {
      includeCharts: true,
      includeData: true,
      compression: false,
    },
    filters: [],
    status: 'active',
  });
  
  const queryClient = useQueryClient();

  // Fetch scheduled reports
  const {
    data: scheduledReports,
    isLoading: reportsLoading,
    error: reportsError,
  } = useQuery({
    queryKey: ['scheduled-reports', searchQuery, statusFilter, frequencyFilter],
    queryFn: () => apiClient.scheduledReports.getScheduledReports({
      search: searchQuery || undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      frequency: frequencyFilter !== 'all' ? frequencyFilter : undefined,
    }),
    staleTime: 300000,
  });

  // Fetch report templates
  const {
    data: reportTemplates,
  } = useQuery({
    queryKey: ['report-templates'],
    queryFn: () => apiClient.scheduledReports.getReportTemplates(),
    staleTime: 600000,
  });

  // Fetch available dashboards
  const {
    data: dashboards,
  } = useQuery({
    queryKey: ['dashboards-list'],
    queryFn: () => apiClient.dashboards.getDashboards(),
    staleTime: 300000,
  });

  // Create scheduled report mutation
  const createReportMutation = useMutation({
    mutationFn: (reportData: Partial<ScheduledReport>) => 
      apiClient.scheduledReports.createScheduledReport(reportData),
    onSuccess: () => {
      toast.success('Scheduled report created successfully');
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
      setCreateDialogOpen(false);
      resetNewReport();
    },
    onError: (error: any) => {
      toast.error(`Failed to create scheduled report: ${error.message}`);
    },
  });

  // Update scheduled report mutation
  const updateReportMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ScheduledReport> }) => 
      apiClient.scheduledReports.updateScheduledReport(id, data),
    onSuccess: () => {
      toast.success('Scheduled report updated successfully');
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
      setEditDialogOpen(false);
      setSelectedReport(null);
    },
    onError: (error: any) => {
      toast.error(`Failed to update scheduled report: ${error.message}`);
    },
  });

  // Delete scheduled report mutation
  const deleteReportMutation = useMutation({
    mutationFn: (reportId: string) => 
      apiClient.scheduledReports.deleteScheduledReport(reportId),
    onSuccess: () => {
      toast.success('Scheduled report deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to delete scheduled report: ${error.message}`);
    },
  });

  // Toggle report status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      apiClient.scheduledReports.updateScheduledReport(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to update report status: ${error.message}`);
    },
  });

  // Run report now mutation
  const runReportMutation = useMutation({
    mutationFn: (reportId: string) => 
      apiClient.scheduledReports.runReportNow(reportId),
    onSuccess: () => {
      toast.success('Report execution started');
      queryClient.invalidateQueries({ queryKey: ['scheduled-reports'] });
    },
    onError: (error: any) => {
      toast.error(`Failed to run report: ${error.message}`);
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleCreateReport = () => {
    if (!newReport.name?.trim()) {
      toast.error('Please enter a report name');
      return;
    }

    if (newReport.recipients?.length === 0) {
      toast.error('Please add at least one recipient');
      return;
    }

    createReportMutation.mutate({
      ...newReport,
      nextRun: calculateNextRun(newReport.schedule!),
      metadata: {
        createdAt: new Date().toISOString(),
        createdBy: 'current-user',
        updatedAt: new Date().toISOString(),
        totalRuns: 0,
        successRate: 0,
        avgDuration: 0,
        tags: [],
      },
    });
  };

  const handleUpdateReport = () => {
    if (!selectedReport) return;

    updateReportMutation.mutate({
      id: selectedReport.id,
      data: {
        ...selectedReport,
        nextRun: calculateNextRun(selectedReport.schedule),
        metadata: {
          ...selectedReport.metadata,
          updatedAt: new Date().toISOString(),
        },
      },
    });
  };

  const handleReportAction = (action: string, report: ScheduledReport) => {
    switch (action) {
      case 'edit':
        setSelectedReport(report);
        setEditDialogOpen(true);
        break;
      
      case 'run':
        runReportMutation.mutate(report.id);
        break;
      
      case 'pause':
        toggleStatusMutation.mutate({
          id: report.id,
          status: report.status === 'active' ? 'paused' : 'active',
        });
        break;
      
      case 'history':
        setSelectedReport(report);
        setHistoryDialogOpen(true);
        break;
      
      case 'duplicate':
        const duplicateData = {
          ...report,
          id: undefined,
          name: `${report.name} Copy`,
          metadata: {
            ...report.metadata,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            totalRuns: 0,
          },
        };
        createReportMutation.mutate(duplicateData);
        break;
      
      case 'delete':
        if (window.confirm('Are you sure you want to delete this scheduled report?')) {
          deleteReportMutation.mutate(report.id);
        }
        break;
    }
    
    setMenuAnchor(null);
    setMenuReport(null);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, report: ScheduledReport) => {
    event.stopPropagation();
    setMenuAnchor(event.currentTarget);
    setMenuReport(report);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setMenuReport(null);
  };

  const resetNewReport = () => {
    setNewReport({
      name: '',
      description: '',
      reportType: 'dashboard',
      schedule: {
        frequency: 'weekly',
        time: '09:00',
        timezone: 'UTC',
        dayOfWeek: 1,
      },
      recipients: [],
      format: 'pdf',
      settings: {
        includeCharts: true,
        includeData: true,
        compression: false,
      },
      filters: [],
      status: 'active',
    });
  };

  const calculateNextRun = (schedule: ScheduledReport['schedule']) => {
    const now = new Date();
    const [hours, minutes] = schedule.time.split(':').map(Number);
    
    let nextRun = new Date(now);
    nextRun.setHours(hours, minutes, 0, 0);
    
    switch (schedule.frequency) {
      case 'daily':
        if (nextRun <= now) {
          nextRun = addDays(nextRun, 1);
        }
        break;
      
      case 'weekly':
        const dayDiff = (schedule.dayOfWeek! - nextRun.getDay() + 7) % 7;
        nextRun = addDays(nextRun, dayDiff);
        if (nextRun <= now) {
          nextRun = addWeeks(nextRun, 1);
        }
        break;
      
      case 'monthly':
        nextRun.setDate(schedule.dayOfMonth || 1);
        if (nextRun <= now) {
          nextRun = addMonths(nextRun, 1);
        }
        break;
      
      case 'quarterly':
        // Set to first day of next quarter
        const currentQuarter = Math.floor(nextRun.getMonth() / 3);
        const nextQuarterMonth = (currentQuarter + 1) * 3;
        nextRun.setMonth(nextQuarterMonth, 1);
        break;
    }
    
    return nextRun.toISOString();
  };

  const getStatusIcon = (status: ScheduledReport['status']) => {
    switch (status) {
      case 'active':
        return <CheckIcon color="success" />;
      case 'paused':
        return <PauseIcon color="warning" />;
      case 'disabled':
        return <StopIcon color="disabled" />;
      case 'error':
        return <ErrorIcon color="error" />;
      default:
        return <InfoIcon />;
    }
  };

  const getStatusColor = (status: ScheduledReport['status']) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'paused':
        return 'warning';
      case 'disabled':
        return 'default';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  const getNextRunLabel = (nextRun: string) => {
    const date = parseISO(nextRun);
    
    if (isToday(date)) {
      return `Today at ${format(date, 'HH:mm')}`;
    } else if (isTomorrow(date)) {
      return `Tomorrow at ${format(date, 'HH:mm')}`;
    } else if (isThisWeek(date)) {
      return format(date, 'EEEE \\a\\t HH:mm');
    } else {
      return format(date, 'MMM dd, yyyy \\a\\t HH:mm');
    }
  };

  const filteredReports = scheduledReports?.filter(report => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!report.name.toLowerCase().includes(query) && 
          !report.description.toLowerCase().includes(query)) {
        return false;
      }
    }
    
    if (statusFilter !== 'all' && report.status !== statusFilter) {
      return false;
    }
    
    if (frequencyFilter !== 'all' && report.schedule.frequency !== frequencyFilter) {
      return false;
    }
    
    return true;
  }) || [];

  const paginatedReports = filteredReports.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h4">
              Scheduled Reports
            </Typography>
            
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setCreateDialogOpen(true)}
            >
              Create Schedule
            </Button>
          </Box>
          
          {/* Filters */}
          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="small"
              sx={{ minWidth: 300 }}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
            
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="paused">Paused</MenuItem>
                <MenuItem value="disabled">Disabled</MenuItem>
                <MenuItem value="error">Error</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Frequency</InputLabel>
              <Select
                value={frequencyFilter}
                label="Frequency"
                onChange={(e) => setFrequencyFilter(e.target.value)}
              >
                <MenuItem value="all">All Frequencies</MenuItem>
                <MenuItem value="daily">Daily</MenuItem>
                <MenuItem value="weekly">Weekly</MenuItem>
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="quarterly">Quarterly</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Paper>

        {/* Content */}
        <Box sx={{ flexGrow: 1, px: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
            <Tab label="All Reports" />
            <Tab label="Active" />
            <Tab label="Upcoming" />
            <Tab label="History" />
          </Tabs>

          <TabPanel value={activeTab} index={0}>
            {reportsLoading ? (
              <Box>
                {Array.from({ length: 5 }).map((_, index) => (
                  <Card key={index} sx={{ mb: 2 }}>
                    <CardContent>
                      <Skeleton variant="text" height={32} width="40%" />
                      <Skeleton variant="text" height={20} width="60%" />
                      <Skeleton variant="text" height={20} width="30%" />
                    </CardContent>
                  </Card>
                ))}
              </Box>
            ) : filteredReports.length === 0 ? (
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
                  No Scheduled Reports
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Create automated reports to run on a schedule
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setCreateDialogOpen(true)}
                >
                  Create Schedule
                </Button>
              </Box>
            ) : (
              <>
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Report</TableCell>
                        <TableCell>Schedule</TableCell>
                        <TableCell>Recipients</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Next Run</TableCell>
                        <TableCell>Last Run</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedReports.map((report) => (
                        <TableRow key={report.id} hover>
                          <TableCell>
                            <Box>
                              <Typography variant="subtitle2">
                                {report.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {report.description}
                              </Typography>
                              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                <Chip
                                  label={report.format.toUpperCase()}
                                  size="small"
                                  variant="outlined"
                                />
                                <Chip
                                  label={report.reportType}
                                  size="small"
                                  variant="outlined"
                                />
                              </Stack>
                            </Box>
                          </TableCell>
                          
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {FREQUENCY_OPTIONS.find(f => f.value === report.schedule.frequency)?.icon}
                              <Box>
                                <Typography variant="body2">
                                  {report.schedule.frequency}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  at {report.schedule.time}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          
                          <TableCell>
                            <AvatarGroup max={3}>
                              {report.recipients.map((recipient, index) => (
                                <Tooltip key={index} title={`${recipient.name} (${recipient.email})`}>
                                  <Avatar sx={{ width: 32, height: 32 }}>
                                    {recipient.name.charAt(0)}
                                  </Avatar>
                                </Tooltip>
                              ))}
                            </AvatarGroup>
                          </TableCell>
                          
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {getStatusIcon(report.status)}
                              <Chip
                                label={report.status}
                                size="small"
                                color={getStatusColor(report.status) as any}
                              />
                            </Box>
                          </TableCell>
                          
                          <TableCell>
                            <Typography variant="body2">
                              {getNextRunLabel(report.nextRun)}
                            </Typography>
                          </TableCell>
                          
                          <TableCell>
                            {report.lastRun ? (
                              <Box>
                                <Typography variant="body2">
                                  {format(parseISO(report.lastRun.timestamp), 'MMM dd, HH:mm')}
                                </Typography>
                                <Chip
                                  label={report.lastRun.status}
                                  size="small"
                                  color={report.lastRun.status === 'success' ? 'success' : 'error'}
                                />
                              </Box>
                            ) : (
                              <Typography variant="body2" color="text.secondary">
                                Never
                              </Typography>
                            )}
                          </TableCell>
                          
                          <TableCell>
                            <Stack direction="row" spacing={1}>
                              <Tooltip title="Run Now">
                                <IconButton
                                  size="small"
                                  onClick={() => handleReportAction('run', report)}
                                  disabled={report.status !== 'active'}
                                >
                                  <RunIcon />
                                </IconButton>
                              </Tooltip>
                              
                              <Tooltip title={report.status === 'active' ? 'Pause' : 'Resume'}>
                                <IconButton
                                  size="small"
                                  onClick={() => handleReportAction('pause', report)}
                                >
                                  {report.status === 'active' ? <PauseIcon /> : <RunIcon />}
                                </IconButton>
                              </Tooltip>
                              
                              <IconButton
                                size="small"
                                onClick={(e) => handleMenuOpen(e, report)}
                              >
                                <MoreIcon />
                              </IconButton>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                
                <TablePagination
                  component="div"
                  count={filteredReports.length}
                  page={page}
                  onPageChange={(_, newPage) => setPage(newPage)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                />
              </>
            )}
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <Alert severity="info">
              Active reports view coming soon...
            </Alert>
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            <Alert severity="info">
              Upcoming reports view coming soon...
            </Alert>
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            <Alert severity="info">
              Report history view coming soon...
            </Alert>
          </TabPanel>
        </Box>

        {/* Context Menu */}
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={handleMenuClose}
        >
          <MenuList>
            <ListItemButton onClick={() => menuReport && handleReportAction('edit', menuReport)}>
              <ListItemIcon><EditIcon /></ListItemIcon>
              <ListItemText>Edit Schedule</ListItemText>
            </ListItemButton>
            
            <ListItemButton onClick={() => menuReport && handleReportAction('history', menuReport)}>
              <ListItemIcon><HistoryIcon /></ListItemIcon>
              <ListItemText>View History</ListItemText>
            </ListItemButton>
            
            <ListItemButton onClick={() => menuReport && handleReportAction('duplicate', menuReport)}>
              <ListItemIcon><ReportIcon /></ListItemIcon>
              <ListItemText>Duplicate</ListItemText>
            </ListItemButton>
            
            <Divider />
            
            <ListItemButton 
              onClick={() => menuReport && handleReportAction('delete', menuReport)}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon><DeleteIcon sx={{ color: 'error.main' }} /></ListItemIcon>
              <ListItemText>Delete</ListItemText>
            </ListItemButton>
          </MenuList>
        </Menu>

        {/* Create Dialog */}
        <Dialog
          open={createDialogOpen}
          onClose={() => setCreateDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Create Scheduled Report</DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 2 }}>
              <TextField
                label="Report Name"
                value={newReport.name || ''}
                onChange={(e) => setNewReport(prev => ({ ...prev, name: e.target.value }))}
                fullWidth
                required
              />
              
              <TextField
                label="Description"
                value={newReport.description || ''}
                onChange={(e) => setNewReport(prev => ({ ...prev, description: e.target.value }))}
                fullWidth
                multiline
                rows={2}
              />
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Frequency</InputLabel>
                    <Select
                      value={newReport.schedule?.frequency || 'weekly'}
                      label="Frequency"
                      onChange={(e) => setNewReport(prev => ({
                        ...prev,
                        schedule: { ...prev.schedule!, frequency: e.target.value as any }
                      }))}
                    >
                      {FREQUENCY_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {option.icon}
                            {option.label}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TimePicker
                    label="Time"
                    value={new Date(`2000-01-01T${newReport.schedule?.time || '09:00'}:00`)}
                    onChange={(time) => {
                      if (time) {
                        setNewReport(prev => ({
                          ...prev,
                          schedule: { ...prev.schedule!, time: format(time, 'HH:mm') }
                        }));
                      }
                    }}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </Grid>
              </Grid>
              
              <FormControl fullWidth>
                <InputLabel>Format</InputLabel>
                <Select
                  value={newReport.format || 'pdf'}
                  label="Format"
                  onChange={(e) => setNewReport(prev => ({ ...prev, format: e.target.value as any }))}
                >
                  {FORMAT_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {option.icon}
                        {option.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              
              <TextField
                label="Email Recipients (comma-separated)"
                value={newReport.recipients?.map(r => r.email).join(', ') || ''}
                onChange={(e) => {
                  const emails = e.target.value.split(',').map(email => email.trim()).filter(Boolean);
                  setNewReport(prev => ({
                    ...prev,
                    recipients: emails.map((email, index) => ({
                      id: `recipient-${index}`,
                      email,
                      name: email.split('@')[0],
                      role: 'user',
                      type: 'external' as const,
                    }))
                  }));
                }}
                fullWidth
                placeholder="user1@example.com, user2@example.com"
              />
              
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newReport.settings?.includeCharts || false}
                      onChange={(e) => setNewReport(prev => ({
                        ...prev,
                        settings: { ...prev.settings!, includeCharts: e.target.checked }
                      }))}
                    />
                  }
                  label="Include Charts"
                />
                
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newReport.settings?.includeData || false}
                      onChange={(e) => setNewReport(prev => ({
                        ...prev,
                        settings: { ...prev.settings!, includeData: e.target.checked }
                      }))}
                    />
                  }
                  label="Include Data Tables"
                />
                
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newReport.settings?.compression || false}
                      onChange={(e) => setNewReport(prev => ({
                        ...prev,
                        settings: { ...prev.settings!, compression: e.target.checked }
                      }))}
                    />
                  }
                  label="Enable Compression"
                />
              </FormGroup>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleCreateReport}
              disabled={createReportMutation.isLoading}
            >
              Create Schedule
            </Button>
          </DialogActions>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Edit Scheduled Report</DialogTitle>
          <DialogContent>
            {selectedReport && (
              <Stack spacing={3} sx={{ mt: 2 }}>
                <TextField
                  label="Report Name"
                  value={selectedReport.name}
                  onChange={(e) => setSelectedReport(prev => prev ? ({ ...prev, name: e.target.value }) : null)}
                  fullWidth
                  required
                />
                
                <Alert severity="info">
                  Edit functionality will be implemented with full form controls...
                </Alert>
              </Stack>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleUpdateReport}
              disabled={updateReportMutation.isLoading}
            >
              Update Schedule
            </Button>
          </DialogActions>
        </Dialog>

        {/* History Dialog */}
        <Dialog
          open={historyDialogOpen}
          onClose={() => setHistoryDialogOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            Report History - {selectedReport?.name}
          </DialogTitle>
          <DialogContent>
            {selectedReport?.runHistory && selectedReport.runHistory.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Duration</TableCell>
                      <TableCell>Recipients</TableCell>
                      <TableCell>File Size</TableCell>
                      <TableCell>Error</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedReport.runHistory.map((run) => (
                      <TableRow key={run.id}>
                        <TableCell>
                          {format(parseISO(run.timestamp), 'MMM dd, yyyy HH:mm')}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={run.status}
                            size="small"
                            color={run.status === 'success' ? 'success' : 'error'}
                          />
                        </TableCell>
                        <TableCell>{run.duration}s</TableCell>
                        <TableCell>{run.deliveredCount}/{run.recipientCount}</TableCell>
                        <TableCell>
                          {run.fileSize ? `${(run.fileSize / 1024 / 1024).toFixed(2)} MB` : '-'}
                        </TableCell>
                        <TableCell>
                          {run.error && (
                            <Tooltip title={run.error}>
                              <ErrorIcon color="error" />
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info">
                No run history available for this report.
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setHistoryDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default ScheduledReports;