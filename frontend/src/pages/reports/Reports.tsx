import React, { useState, useEffect } from 'react';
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
  Grid,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  Tab,
  Tabs,
  Paper,
} from '@mui/material';
import {
  Add,
  FilterList,
  MoreVert,
  FileDownload,
  Assessment,
  TrendingUp,
  BarChart,
  PieChart,
  Timeline,
  Refresh,
  DateRange,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import StatsCard from '../../components/common/StatsCard';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { toast } from 'sonner';
import { format, subDays } from 'date-fns';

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
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Reports: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [dateRange, setDateRange] = useState({
    start: subDays(new Date(), 30),
    end: new Date(),
  });
  const [reportType, setReportType] = useState('performance');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch reports data
  const {
    data: reportsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['reports', reportType, dateRange, searchTerm, page, rowsPerPage],
    queryFn: () =>
      apiClient.get('/reports', {
        params: {
          type: reportType,
          startDate: format(dateRange.start, 'yyyy-MM-dd'),
          endDate: format(dateRange.end, 'yyyy-MM-dd'),
          search: searchTerm,
          page: page + 1,
          limit: rowsPerPage,
        },
      }).then(res => res.data),
  });

  const reports = reportsData?.data || [];
  const totalReports = reportsData?.total || 0;
  const summary = reportsData?.summary || {};

  // Sample chart data
  const chartData = [
    { name: 'Jan', revenue: 4000, campaigns: 24, conversions: 240 },
    { name: 'Feb', revenue: 3000, campaigns: 18, conversions: 180 },
    { name: 'Mar', revenue: 5000, campaigns: 30, conversions: 300 },
    { name: 'Apr', revenue: 4500, campaigns: 27, conversions: 270 },
    { name: 'May', revenue: 6000, campaigns: 36, conversions: 360 },
    { name: 'Jun', revenue: 5500, campaigns: 33, conversions: 330 },
  ];

  const pieData = [
    { name: 'Facebook', value: 400, color: '#1877F2' },
    { name: 'Google', value: 300, color: '#4285F4' },
    { name: 'Instagram', value: 200, color: '#E4405F' },
    { name: 'LinkedIn', value: 100, color: '#0A66C2' },
  ];

  // Stats data
  const statsData = [
    {
      title: 'Total Revenue',
      value: `$${summary.totalRevenue?.toLocaleString() || '0'}`,
      icon: <TrendingUp />,
      color: 'success' as const,
    },
    {
      title: 'Total Campaigns',
      value: summary.totalCampaigns?.toString() || '0',
      icon: <Assessment />,
      color: 'primary' as const,
    },
    {
      title: 'Conversions',
      value: summary.totalConversions?.toString() || '0',
      icon: <BarChart />,
      color: 'info' as const,
    },
    {
      title: 'ROI',
      value: `${summary.averageROI || 0}%`,
      icon: <PieChart />,
      color: 'warning' as const,
    },
  ];

  const columns = [
    {
      id: 'name',
      label: 'Report Name',
      render: (value: any, row: any) => (
        <Typography variant="body2" fontWeight="medium">
          {row.name}
        </Typography>
      ),
    },
    {
      id: 'type',
      label: 'Type',
      render: (value: any, row: any) => (
        <Chip label={row.type} size="small" color="primary" />
      ),
    },
    {
      id: 'dateRange',
      label: 'Date Range',
      render: (value: any, row: any) => {
        if (!row?.startDate || !row?.endDate) {
          return (
            <Typography variant="body2" color="text.secondary">
              -
            </Typography>
          );
        }
        try {
          return (
            <Typography variant="body2" color="text.secondary">
              {format(new Date(row.startDate), 'MMM dd')} - {format(new Date(row.endDate), 'MMM dd, yyyy')}
            </Typography>
          );
        } catch (error) {
          return (
            <Typography variant="body2" color="text.secondary">
              Invalid Date
            </Typography>
          );
        }
      },
    },
    {
      id: 'status',
      label: 'Status',
      render: (value: any, row: any) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'completed' ? 'success' : 'warning'}
        />
      ),
    },
    {
      id: 'actions',
      label: 'Actions',
      render: (value: any, row: any) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton size="small">
            <FileDownload />
          </IconButton>
          <IconButton size="small">
            <MoreVert />
          </IconButton>
        </Box>
      ),
    },
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Reports & Analytics
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
        >
          Generate Report
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {statsData.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <StatsCard {...stat} />
          </Grid>
        ))}
      </Grid>

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Overview" />
            <Tab label="Performance" />
            <Tab label="Custom Reports" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          {/* Overview Charts */}
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Revenue Trend
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Platform Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {/* Performance Charts */}
          <Grid container spacing={3}>
            <Grid size={12}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Campaign Performance
                </Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsBarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="campaigns" fill="#8884d8" />
                    <Bar dataKey="conversions" fill="#82ca9d" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          {/* Custom Reports */}
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 4 }}>
                <SearchBar
                  value={searchTerm}
                  onChange={setSearchTerm}
                  placeholder="Search reports..."
                />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Report Type</InputLabel>
                  <Select
                    value={reportType}
                    onChange={(e: SelectChangeEvent) => setReportType(e.target.value)}
                    label="Report Type"
                  >
                    <MenuItem value="performance">Performance</MenuItem>
                    <MenuItem value="revenue">Revenue</MenuItem>
                    <MenuItem value="conversion">Conversion</MenuItem>
                    <MenuItem value="audience">Audience</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Start Date"
                    value={dateRange.start}
                    onChange={(newValue) => newValue && setDateRange(prev => ({ ...prev, start: newValue }))}
                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid size={{ xs: 12, md: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={() => {
                    setSearchTerm('');
                    setReportType('performance');
                  }}
                  fullWidth
                >
                  Reset
                </Button>
              </Grid>
            </Grid>
          </Box>

          <DataTable
            columns={columns}
            data={reports}
            pagination={{
              page,
              rowsPerPage,
              total: totalReports,
              onPageChange: setPage,
              onRowsPerPageChange: setRowsPerPage,
            }}
          />
        </TabPanel>
      </Card>
    </Box>
  );
};

export default Reports;