import React, { useState, useCallback } from 'react';
import {
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Stack,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tabs,
  Tab,
  Drawer,
  Toolbar,
  AppBar,
  Switch,
  FormControlLabel,
  Tooltip,
  Menu,
  MenuList,
  ListItemButton,
  Checkbox,
  FormGroup,
  Slider,
  RadioGroup,
  Radio,
  Autocomplete,
} from '@mui/material';
import {
  Assessment as ReportIcon,
  DragIndicator as DragIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Settings as SettingsIcon,
  Visibility as PreviewIcon,
  Save as SaveIcon,
  Share as ShareIcon,
  Download as DownloadIcon,
  ExpandMore as ExpandIcon,
  Close as CloseIcon,
  FilterList as FilterIcon,
  BarChart as ChartIcon,
  TableChart as TableIcon,
  PieChart as PieIcon,
  ShowChart as LineIcon,
  DonutLarge as DonutIcon,
  Timeline as TimelineIcon,
  TrendingUp as TrendIcon,
  DateRange as DateIcon,
  Category as CategoryIcon,
  Functions as MetricIcon,
  Palette as StyleIcon,
  ViewModule as LayoutIcon,
  Code as CodeIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

import { apiClient } from '../../lib/api-client';
import { DataTable } from '../common/DataTable';
import { PerformanceChart } from '../analytics/PerformanceChart';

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
      id={`report-tabpanel-${index}`}
      aria-labelledby={`report-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface ReportWidget {
  id: string;
  type: 'chart' | 'table' | 'metric' | 'text' | 'filter';
  title: string;
  position: { x: number; y: number; w: number; h: number };
  config: {
    chartType?: 'line' | 'bar' | 'pie' | 'donut' | 'area';
    dataSource?: string;
    metrics?: string[];
    dimensions?: string[];
    filters?: ReportFilter[];
    aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max';
    timeRange?: { start: Date; end: Date };
    style?: {
      colors?: string[];
      showLegend?: boolean;
      showGrid?: boolean;
      fontSize?: number;
    };
  };
  data?: any;
}

interface ReportFilter {
  id: string;
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in';
  value: any;
  label: string;
}

interface Report {
  id: string;
  name: string;
  description: string;
  widgets: ReportWidget[];
  filters: ReportFilter[];
  layout: {
    columns: number;
    rowHeight: number;
    margin: [number, number];
  };
  settings: {
    refreshInterval?: number;
    autoRefresh?: boolean;
    theme?: 'light' | 'dark';
    showHeader?: boolean;
    showFilters?: boolean;
  };
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  isPublic: boolean;
  tags: string[];
}

interface DataSource {
  id: string;
  name: string;
  type: 'campaigns' | 'analytics' | 'leads' | 'users' | 'custom';
  fields: Array<{
    name: string;
    type: 'string' | 'number' | 'date' | 'boolean';
    label: string;
    aggregatable?: boolean;
  }>;
}

interface ReportBuilderProps {
  reportId?: string;
  onSave?: (report: Report) => void;
  onCancel?: () => void;
}

const WIDGET_TYPES = [
  { type: 'chart', label: 'Chart', icon: <ChartIcon />, description: 'Visualize data with various chart types' },
  { type: 'table', label: 'Table', icon: <TableIcon />, description: 'Display data in tabular format' },
  { type: 'metric', label: 'Metric', icon: <MetricIcon />, description: 'Show key performance indicators' },
  { type: 'text', label: 'Text', icon: <CodeIcon />, description: 'Add custom text or markdown content' },
  { type: 'filter', label: 'Filter', icon: <FilterIcon />, description: 'Interactive filters for report data' },
];

const CHART_TYPES = [
  { type: 'line', label: 'Line Chart', icon: <LineIcon /> },
  { type: 'bar', label: 'Bar Chart', icon: <ChartIcon /> },
  { type: 'pie', label: 'Pie Chart', icon: <PieIcon /> },
  { type: 'donut', label: 'Donut Chart', icon: <DonutIcon /> },
  { type: 'area', label: 'Area Chart', icon: <TimelineIcon /> },
];

export const ReportBuilder: React.FC<ReportBuilderProps> = ({ reportId, onSave, onCancel }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [report, setReport] = useState<Report>({
    id: reportId || '',
    name: 'New Report',
    description: '',
    widgets: [],
    filters: [],
    layout: {
      columns: 12,
      rowHeight: 100,
      margin: [10, 10],
    },
    settings: {
      refreshInterval: 300,
      autoRefresh: true,
      theme: 'light',
      showHeader: true,
      showFilters: true,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: '',
    isPublic: false,
    tags: [],
  });
  
  const [selectedWidget, setSelectedWidget] = useState<ReportWidget | null>(null);
  const [widgetDialogOpen, setWidgetDialogOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch data sources
  const {
    data: dataSources,
    isLoading: dataSourcesLoading,
  } = useQuery({
    queryKey: ['report-data-sources'],
    queryFn: () => apiClient.reports.getDataSources(),
    staleTime: 300000,
  });

  // Fetch existing report if editing
  const {
    data: existingReport,
    isLoading: reportLoading,
  } = useQuery({
    queryKey: ['report', reportId],
    queryFn: () => reportId ? apiClient.reports.getReport(reportId) : null,
    enabled: !!reportId,
    staleTime: 300000,
  });

  // Save report mutation
  const saveReportMutation = useMutation({
    mutationFn: (reportData: Partial<Report>) => 
      reportId ? apiClient.reports.updateReport(reportId, reportData) : apiClient.reports.createReport(reportData),
    onSuccess: (savedReport) => {
      toast.success('Report saved successfully');
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      if (onSave) {
        onSave(savedReport);
      }
    },
    onError: (error: any) => {
      toast.error(`Failed to save report: ${error.message}`);
    },
  });

  // Initialize report from existing data
  React.useEffect(() => {
    if (existingReport) {
      setReport(existingReport);
    }
  }, [existingReport]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleAddWidget = (type: string) => {
    const newWidget: ReportWidget = {
      id: `widget-${Date.now()}`,
      type: type as any,
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      position: { x: 0, y: 0, w: 6, h: 4 },
      config: {
        chartType: type === 'chart' ? 'line' : undefined,
        dataSource: dataSources?.[0]?.id,
        metrics: [],
        dimensions: [],
        filters: [],
        aggregation: 'sum',
        timeRange: {
          start: subDays(new Date(), 30),
          end: new Date(),
        },
        style: {
          colors: ['#1976d2', '#dc004e', '#9c27b0', '#2e7d32'],
          showLegend: true,
          showGrid: true,
          fontSize: 12,
        },
      },
    };
    
    setReport(prev => ({
      ...prev,
      widgets: [...prev.widgets, newWidget],
    }));
    
    setSelectedWidget(newWidget);
    setWidgetDialogOpen(true);
  };

  const handleUpdateWidget = (updatedWidget: ReportWidget) => {
    setReport(prev => ({
      ...prev,
      widgets: prev.widgets.map(w => w.id === updatedWidget.id ? updatedWidget : w),
    }));
    setSelectedWidget(updatedWidget);
  };

  const handleDeleteWidget = (widgetId: string) => {
    setReport(prev => ({
      ...prev,
      widgets: prev.widgets.filter(w => w.id !== widgetId),
    }));
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    
    const items = Array.from(report.widgets);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    setReport(prev => ({ ...prev, widgets: items }));
  };

  const handleSaveReport = () => {
    if (!report.name.trim()) {
      toast.error('Please enter a report name');
      return;
    }
    
    saveReportMutation.mutate({
      ...report,
      updatedAt: new Date().toISOString(),
    });
  };

  const handlePreviewToggle = () => {
    setPreviewMode(!previewMode);
  };

  const renderWidget = (widget: ReportWidget) => {
    switch (widget.type) {
      case 'chart':
        return (
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {widget.title}
              </Typography>
              <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography color="text.secondary">
                  {widget.config.chartType?.toUpperCase()} Chart Preview
                </Typography>
              </Box>
            </CardContent>
          </Card>
        );
      
      case 'table':
        return (
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {widget.title}
              </Typography>
              <DataTable
                data={[
                  { metric: 'Impressions', value: '125,432', change: '+12.5%' },
                  { metric: 'Clicks', value: '3,421', change: '+8.2%' },
                  { metric: 'Conversions', value: '156', change: '+15.3%' },
                ]}
                columns={[
                  { key: 'metric', label: 'Metric' },
                  { key: 'value', label: 'Value' },
                  { key: 'change', label: 'Change' },
                ]}
                pageSize={5}
              />
            </CardContent>
          </Card>
        );
      
      case 'metric':
        return (
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                {widget.title}
              </Typography>
              <Typography variant="h3" color="primary" gutterBottom>
                $12,345
              </Typography>
              <Typography variant="body2" color="success.main">
                +15.2% vs last month
              </Typography>
            </CardContent>
          </Card>
        );
      
      case 'text':
        return (
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {widget.title}
              </Typography>
              <Typography variant="body1">
                This is a text widget. You can add custom content, markdown, or HTML here.
              </Typography>
            </CardContent>
          </Card>
        );
      
      case 'filter':
        return (
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {widget.title}
              </Typography>
              <Stack spacing={2}>
                <FormControl size="small">
                  <InputLabel>Date Range</InputLabel>
                  <Select value="last_30_days" label="Date Range">
                    <MenuItem value="last_7_days">Last 7 days</MenuItem>
                    <MenuItem value="last_30_days">Last 30 days</MenuItem>
                    <MenuItem value="last_90_days">Last 90 days</MenuItem>
                  </Select>
                </FormControl>
                
                <FormControl size="small">
                  <InputLabel>Campaign</InputLabel>
                  <Select value="all" label="Campaign">
                    <MenuItem value="all">All Campaigns</MenuItem>
                    <MenuItem value="campaign1">Campaign 1</MenuItem>
                    <MenuItem value="campaign2">Campaign 2</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </CardContent>
          </Card>
        );
      
      default:
        return (
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography>Unknown widget type</Typography>
            </CardContent>
          </Card>
        );
    }
  };

  if (reportLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Typography>Loading report...</Typography>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ display: 'flex', height: '100vh' }}>
        {/* Sidebar */}
        <Drawer
          variant="persistent"
          anchor="left"
          open={sidebarOpen && !previewMode}
          sx={{
            width: 300,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: 300,
              boxSizing: 'border-box',
              position: 'relative',
            },
          }}
        >
          <Toolbar>
            <Typography variant="h6">Report Builder</Typography>
          </Toolbar>
          
          <Divider />
          
          <Box sx={{ p: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Add Widgets
            </Typography>
            
            <Stack spacing={1}>
              {WIDGET_TYPES.map((widgetType) => (
                <Button
                  key={widgetType.type}
                  variant="outlined"
                  startIcon={widgetType.icon}
                  onClick={() => handleAddWidget(widgetType.type)}
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {widgetType.label}
                </Button>
              ))}
            </Stack>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="subtitle2" gutterBottom>
              Report Settings
            </Typography>
            
            <Stack spacing={2}>
              <TextField
                label="Report Name"
                value={report.name}
                onChange={(e) => setReport(prev => ({ ...prev, name: e.target.value }))}
                size="small"
                fullWidth
              />
              
              <TextField
                label="Description"
                value={report.description}
                onChange={(e) => setReport(prev => ({ ...prev, description: e.target.value }))}
                size="small"
                fullWidth
                multiline
                rows={2}
              />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={report.settings.autoRefresh}
                    onChange={(e) => setReport(prev => ({
                      ...prev,
                      settings: { ...prev.settings, autoRefresh: e.target.checked }
                    }))}
                  />
                }
                label="Auto Refresh"
              />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={report.isPublic}
                    onChange={(e) => setReport(prev => ({ ...prev, isPublic: e.target.checked }))}
                  />
                }
                label="Public Report"
              />
            </Stack>
          </Box>
        </Drawer>

        {/* Main Content */}
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <AppBar position="static" color="default" elevation={1}>
            <Toolbar>
              <IconButton
                edge="start"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                sx={{ mr: 2 }}
                disabled={previewMode}
              >
                <LayoutIcon />
              </IconButton>
              
              <Typography variant="h6" sx={{ flexGrow: 1 }}>
                {report.name}
              </Typography>
              
              <Stack direction="row" spacing={1}>
                <Button
                  variant={previewMode ? 'contained' : 'outlined'}
                  startIcon={<PreviewIcon />}
                  onClick={handlePreviewToggle}
                >
                  {previewMode ? 'Edit' : 'Preview'}
                </Button>
                
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={() => {
                    // Refresh data
                    queryClient.invalidateQueries({ queryKey: ['report-data'] });
                  }}
                >
                  Refresh
                </Button>
                
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveReport}
                  disabled={saveReportMutation.isLoading}
                >
                  Save
                </Button>
                
                {onCancel && (
                  <Button
                    variant="outlined"
                    startIcon={<CloseIcon />}
                    onClick={onCancel}
                  >
                    Cancel
                  </Button>
                )}
              </Stack>
            </Toolbar>
          </AppBar>

          {/* Report Canvas */}
          <Box sx={{ flexGrow: 1, p: 2, overflow: 'auto' }}>
            {report.widgets.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  textAlign: 'center',
                }}
              >
                <ReportIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h5" gutterBottom>
                  Start Building Your Report
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Add widgets from the sidebar to create your custom report
                </Typography>
                {!previewMode && (
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleAddWidget('chart')}
                  >
                    Add Your First Widget
                  </Button>
                )}
              </Box>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="report-widgets">
                  {(provided) => (
                    <Grid
                      container
                      spacing={2}
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                    >
                      {report.widgets.map((widget, index) => (
                        <Draggable
                          key={widget.id}
                          draggableId={widget.id}
                          index={index}
                          isDragDisabled={previewMode}
                        >
                          {(provided, snapshot) => (
                            <Grid
                              item
                              xs={12}
                              md={widget.position.w}
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                            >
                              <Box
                                sx={{
                                  position: 'relative',
                                  height: widget.position.h * 100,
                                  opacity: snapshot.isDragging ? 0.8 : 1,
                                }}
                              >
                                {!previewMode && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: 8,
                                      right: 8,
                                      zIndex: 1,
                                      display: 'flex',
                                      gap: 1,
                                    }}
                                  >
                                    <IconButton
                                      size="small"
                                      {...provided.dragHandleProps}
                                      sx={{ bgcolor: 'background.paper' }}
                                    >
                                      <DragIcon />
                                    </IconButton>
                                    
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        setSelectedWidget(widget);
                                        setWidgetDialogOpen(true);
                                      }}
                                      sx={{ bgcolor: 'background.paper' }}
                                    >
                                      <SettingsIcon />
                                    </IconButton>
                                    
                                    <IconButton
                                      size="small"
                                      onClick={() => handleDeleteWidget(widget.id)}
                                      sx={{ bgcolor: 'background.paper' }}
                                    >
                                      <RemoveIcon />
                                    </IconButton>
                                  </Box>
                                )}
                                
                                {renderWidget(widget)}
                              </Box>
                            </Grid>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </Grid>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </Box>
        </Box>

        {/* Widget Configuration Dialog */}
        <Dialog
          open={widgetDialogOpen}
          onClose={() => setWidgetDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            Configure {selectedWidget?.type} Widget
          </DialogTitle>
          <DialogContent>
            {selectedWidget && (
              <Stack spacing={3} sx={{ mt: 1 }}>
                <TextField
                  label="Widget Title"
                  value={selectedWidget.title}
                  onChange={(e) => {
                    const updated = { ...selectedWidget, title: e.target.value };
                    handleUpdateWidget(updated);
                  }}
                  fullWidth
                />
                
                {selectedWidget.type === 'chart' && (
                  <>
                    <FormControl fullWidth>
                      <InputLabel>Chart Type</InputLabel>
                      <Select
                        value={selectedWidget.config.chartType || 'line'}
                        label="Chart Type"
                        onChange={(e) => {
                          const updated = {
                            ...selectedWidget,
                            config: { ...selectedWidget.config, chartType: e.target.value as any }
                          };
                          handleUpdateWidget(updated);
                        }}
                      >
                        {CHART_TYPES.map((type) => (
                          <MenuItem key={type.type} value={type.type}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              {type.icon}
                              {type.label}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    
                    <FormControl fullWidth>
                      <InputLabel>Data Source</InputLabel>
                      <Select
                        value={selectedWidget.config.dataSource || ''}
                        label="Data Source"
                        onChange={(e) => {
                          const updated = {
                            ...selectedWidget,
                            config: { ...selectedWidget.config, dataSource: e.target.value }
                          };
                          handleUpdateWidget(updated);
                        }}
                      >
                        {dataSources?.map((source) => (
                          <MenuItem key={source.id} value={source.id}>
                            {source.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </>
                )}
                
                <Alert severity="info">
                  Advanced widget configuration options coming soon...
                </Alert>
              </Stack>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setWidgetDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={() => setWidgetDialogOpen(false)}>
              Apply
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default ReportBuilder;