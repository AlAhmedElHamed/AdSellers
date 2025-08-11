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
  Menu,
  MenuList,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Fab,
  Tooltip,
  Avatar,
  AvatarGroup,
  Switch,
  FormControlLabel,
  Skeleton,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Breadcrumbs,
  Link,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Share as ShareIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  MoreVert as MoreIcon,
  Visibility as ViewIcon,
  Copy as CopyIcon,
  Download as DownloadIcon,
  Settings as SettingsIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  Sort as SortIcon,
  ViewModule as GridViewIcon,
  ViewList as ListViewIcon,
  Public as PublicIcon,
  Lock as PrivateIcon,
  Group as TeamIcon,
  Person as PersonIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingIcon,
  Assessment as ReportIcon,
  BarChart as ChartIcon,
  TableChart as TableIcon,
  PieChart as PieIcon,
  Timeline as TimelineIcon,
  Refresh as RefreshIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format, formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { apiClient } from '../../lib/api-client';
import { DataTable } from '../common/DataTable';
import { PerformanceChart } from '../analytics/PerformanceChart';
import { ReportBuilder } from './ReportBuilder';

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
      id={`dashboard-tabpanel-${index}`}
      aria-labelledby={`dashboard-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface Dashboard {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  widgets: Array<{
    id: string;
    type: 'chart' | 'table' | 'metric' | 'text';
    title: string;
    config: any;
  }>;
  layout: {
    columns: number;
    rows: number;
  };
  settings: {
    theme: 'light' | 'dark' | 'auto';
    refreshInterval: number;
    autoRefresh: boolean;
    showHeader: boolean;
    allowFilters: boolean;
  };
  permissions: {
    isPublic: boolean;
    allowedUsers: string[];
    allowedRoles: string[];
    canEdit: boolean;
    canShare: boolean;
  };
  metadata: {
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    lastViewedAt?: string;
    viewCount: number;
    favoriteCount: number;
    tags: string[];
    category: string;
  };
  isFavorite: boolean;
  isStarred: boolean;
}

interface DashboardTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: string;
  widgets: any[];
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
}

interface CustomDashboardsProps {
  onDashboardSelect?: (dashboard: Dashboard) => void;
}

const getDashboardCategories = (t: any) => [
  { value: 'all', label: t('dashboard.common.allDashboards') },
  { value: 'campaigns', label: t('dashboard.common.campaignAnalytics') },
  { value: 'performance', label: t('dashboard.common.performanceMetrics') },
  { value: 'leads', label: t('dashboard.common.leadGeneration') },
  { value: 'revenue', label: t('dashboard.common.revenueTracking') },
  { value: 'custom', label: t('dashboard.common.customReports') },
];

const getSortOptions = (t: any) => [
  { value: 'updated', label: t('dashboard.common.lastUpdated') },
  { value: 'created', label: t('dashboard.common.dateCreated') },
  { value: 'name', label: t('dashboard.common.name') },
  { value: 'views', label: t('dashboard.common.mostViewed') },
  { value: 'favorites', label: t('dashboard.common.mostFavorited') },
];

const getDashboardTemplates = (t: any): DashboardTemplate[] => [
  {
    id: 'campaign-overview',
    name: t('dashboard.templates.campaignOverview'),
    description: t('dashboard.templates.campaignOverviewDesc'),
    thumbnail: '/templates/campaign-overview.png',
    category: 'campaigns',
    widgets: [],
    tags: ['campaigns', 'overview', 'metrics'],
    difficulty: 'beginner',
    estimatedTime: t('dashboard.common.fiveMinutes'),
  },
  {
    id: 'lead-analytics',
    name: t('dashboard.templates.leadAnalytics'),
    description: t('dashboard.templates.leadAnalyticsDesc'),
    thumbnail: '/templates/lead-analytics.png',
    category: 'leads',
    widgets: [],
    tags: ['leads', 'conversion', 'analytics'],
    difficulty: 'intermediate',
    estimatedTime: t('dashboard.common.tenMinutes'),
  },
  {
    id: 'revenue-dashboard',
    name: t('dashboard.templates.revenueDashboard'),
    description: t('dashboard.templates.revenueDashboardDesc'),
    thumbnail: '/templates/revenue-dashboard.png',
    category: 'revenue',
    widgets: [],
    tags: ['revenue', 'roi', 'financial'],
    difficulty: 'advanced',
    estimatedTime: t('dashboard.common.fifteenMinutes'),
  },
];

export const CustomDashboards: React.FC<CustomDashboardsProps> = ({ onDashboardSelect }) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('updated');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDashboard, setSelectedDashboard] = useState<Dashboard | null>(null);
  const [dashboardDialogOpen, setDashboardDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingDashboard, setEditingDashboard] = useState<string | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuDashboard, setMenuDashboard] = useState<Dashboard | null>(null);
  
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch dashboards
  const {
    data: dashboards,
    isLoading: dashboardsLoading,
    error: dashboardsError,
  } = useQuery({
    queryKey: ['dashboards', selectedCategory, sortBy, searchQuery],
    queryFn: () => apiClient.dashboards.getDashboards({
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      sortBy,
      search: searchQuery || undefined,
    }),
    staleTime: 300000,
  });

  // Fetch dashboard analytics
  const {
    data: dashboardStats,
  } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => apiClient.dashboards.getDashboardStats(),
    staleTime: 600000,
  });

  // Create dashboard mutation
  const createDashboardMutation = useMutation({
    mutationFn: (dashboardData: Partial<Dashboard>) => 
      apiClient.dashboards.createDashboard(dashboardData),
    onSuccess: (newDashboard) => {
      toast.success(t('dashboard.common.dashboardCreatedSuccess'));
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
      setBuilderOpen(true);
      setEditingDashboard(newDashboard.id);
    },
    onError: (error: any) => {
      toast.error(t('dashboard.common.dashboardCreateError', { error: error.message }));
    },
  });

  // Delete dashboard mutation
  const deleteDashboardMutation = useMutation({
    mutationFn: (dashboardId: string) => 
      apiClient.dashboards.deleteDashboard(dashboardId),
    onSuccess: () => {
      toast.success(t('dashboard.common.dashboardDeletedSuccess'));
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
    },
    onError: (error: any) => {
      toast.error(t('dashboard.common.dashboardDeleteError', { error: error.message }));
    },
  });

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: ({ dashboardId, isFavorite }: { dashboardId: string; isFavorite: boolean }) => 
      apiClient.dashboards.toggleFavorite(dashboardId, isFavorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboards'] });
    },
    onError: (error: any) => {
      toast.error(t('dashboard.common.favoriteUpdateError', { error: error.message }));
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleCreateDashboard = (template?: DashboardTemplate) => {
    const dashboardData: Partial<Dashboard> = {
      name: template ? t('dashboard.common.templateCopy', { name: template.name }) : t('dashboard.common.newDashboard'),
      description: template?.description || '',
      widgets: template?.widgets || [],
      layout: { columns: 12, rows: 8 },
      settings: {
        theme: 'light',
        refreshInterval: 300,
        autoRefresh: true,
        showHeader: true,
        allowFilters: true,
      },
      permissions: {
        isPublic: false,
        allowedUsers: [],
        allowedRoles: [],
        canEdit: true,
        canShare: true,
      },
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 'current-user',
        viewCount: 0,
        favoriteCount: 0,
        tags: template?.tags || [],
        category: template?.category || 'custom',
      },
      isFavorite: false,
      isStarred: false,
    };
    
    createDashboardMutation.mutate(dashboardData);
    setTemplateDialogOpen(false);
  };

  const handleDashboardAction = (action: string, dashboard: Dashboard) => {
    switch (action) {
      case 'view':
        if (onDashboardSelect) {
          onDashboardSelect(dashboard);
        } else {
          navigate(`/dashboards/${dashboard.id}`);
        }
        break;
      
      case 'edit':
        setEditingDashboard(dashboard.id);
        setBuilderOpen(true);
        break;
      
      case 'duplicate':
        const duplicateData = {
          ...dashboard,
          id: undefined,
          name: t('dashboard.common.dashboardCopy', { name: dashboard.name }),
          metadata: {
            ...dashboard.metadata,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            viewCount: 0,
            favoriteCount: 0,
          },
        };
        createDashboardMutation.mutate(duplicateData);
        break;
      
      case 'delete':
        if (window.confirm(t('dashboard.common.confirmDeleteDashboard'))) {
          deleteDashboardMutation.mutate(dashboard.id);
        }
        break;
      
      case 'favorite':
        toggleFavoriteMutation.mutate({
          dashboardId: dashboard.id,
          isFavorite: !dashboard.isFavorite,
        });
        break;
      
      case 'share':
        // Open share dialog
        setSelectedDashboard(dashboard);
        setDashboardDialogOpen(true);
        break;
    }
    
    setMenuAnchor(null);
    setMenuDashboard(null);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, dashboard: Dashboard) => {
    event.stopPropagation();
    setMenuAnchor(event.currentTarget);
    setMenuDashboard(dashboard);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setMenuDashboard(null);
  };

  const filteredDashboards = dashboards?.filter(dashboard => {
    if (selectedCategory !== 'all' && dashboard.metadata.category !== selectedCategory) {
      return false;
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        dashboard.name.toLowerCase().includes(query) ||
        dashboard.description.toLowerCase().includes(query) ||
        dashboard.metadata.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    return true;
  }) || [];

  const renderDashboardCard = (dashboard: Dashboard) => (
    <Card
      key={dashboard.id}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
      onClick={() => handleDashboardAction('view', dashboard)}
    >
      <Box
        sx={{
          height: 120,
          bgcolor: 'primary.main',
          background: `linear-gradient(135deg, ${dashboard.metadata.category === 'campaigns' ? '#1976d2' : dashboard.metadata.category === 'leads' ? '#2e7d32' : dashboard.metadata.category === 'revenue' ? '#ed6c02' : '#9c27b0'} 0%, ${dashboard.metadata.category === 'campaigns' ? '#42a5f5' : dashboard.metadata.category === 'leads' ? '#66bb6a' : dashboard.metadata.category === 'revenue' ? '#ff9800' : '#ba68c8'} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <DashboardIcon sx={{ fontSize: 40, color: 'white' }} />
        
        <IconButton
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            color: 'white',
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleDashboardAction('favorite', dashboard);
          }}
        >
          {dashboard.isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
        </IconButton>
        
        <IconButton
          sx={{
            position: 'absolute',
            top: 8,
            right: 56,
            color: 'white',
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
          }}
          onClick={(e) => handleMenuOpen(e, dashboard)}
        >
          <MoreIcon />
        </IconButton>
      </Box>
      
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" gutterBottom noWrap>
          {dashboard.name}
        </Typography>
        
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            mb: 2,
          }}
        >
          {dashboard.description}
        </Typography>
        
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          {dashboard.metadata.tags.slice(0, 2).map((tag) => (
            <Chip key={tag} label={tag} size="small" variant="outlined" />
          ))}
          {dashboard.metadata.tags.length > 2 && (
            <Chip label={`+${dashboard.metadata.tags.length - 2}`} size="small" variant="outlined" />
          )}
        </Stack>
        
        <Stack direction="row" alignItems="center" spacing={2}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <ViewIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              {dashboard.metadata.viewCount}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <StarIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              {dashboard.metadata.favoriteCount}
            </Typography>
          </Box>
          
          {dashboard.permissions.isPublic ? (
            <PublicIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          ) : (
            <PrivateIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          )}
        </Stack>
      </CardContent>
      
      <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
        <Typography variant="caption" color="text.secondary">
          {formatDistanceToNow(new Date(dashboard.metadata.updatedAt), { addSuffix: true })}
        </Typography>
        
        <Avatar
          sx={{ width: 24, height: 24 }}
          src={`/avatars/${dashboard.metadata.createdBy}.jpg`}
        >
          {dashboard.metadata.createdBy.charAt(0).toUpperCase()}
        </Avatar>
      </CardActions>
    </Card>
  );

  const renderTemplateCard = (template: DashboardTemplate) => (
    <Card
      key={template.id}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
      onClick={() => handleCreateDashboard(template)}
    >
      <Box
        sx={{
          height: 120,
          bgcolor: 'secondary.main',
          background: `linear-gradient(135deg, #9c27b0 0%, #ba68c8 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ReportIcon sx={{ fontSize: 40, color: 'white' }} />
      </Box>
      
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" gutterBottom noWrap>
          {template.name}
        </Typography>
        
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            mb: 2,
          }}
        >
          {template.description}
        </Typography>
        
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <Chip
            label={template.difficulty}
            size="small"
            color={template.difficulty === 'beginner' ? 'success' : template.difficulty === 'intermediate' ? 'warning' : 'error'}
          />
          <Chip label={template.estimatedTime} size="small" variant="outlined" />
        </Stack>
        
        <Stack direction="row" spacing={1}>
          {template.tags.slice(0, 3).map((tag) => (
            <Chip key={tag} label={tag} size="small" variant="outlined" />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );

  if (builderOpen) {
    return (
      <ReportBuilder
        reportId={editingDashboard || undefined}
        onSave={() => {
          setBuilderOpen(false);
          setEditingDashboard(null);
          queryClient.invalidateQueries({ queryKey: ['dashboards'] });
        }}
        onCancel={() => {
          setBuilderOpen(false);
          setEditingDashboard(null);
        }}
      />
    );
  }

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" gutterBottom>
            Custom Dashboards
          </Typography>
          
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<ReportIcon />}
              onClick={() => setTemplateDialogOpen(true)}
            >
              Use Template
            </Button>
            
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleCreateDashboard()}
            >
              Create Dashboard
            </Button>
          </Stack>
        </Box>
        
        {/* Stats */}
        {dashboardStats && (
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary">
                    {dashboardStats.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Dashboards
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    {dashboardStats.favorites}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Favorites
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main">
                    {dashboardStats.shared}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Shared
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">
                    {dashboardStats.recentlyViewed}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Recently Viewed
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
        
        {/* Filters and Controls */}
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            placeholder="Search dashboards..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ minWidth: 300 }}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
          
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t('dashboard.customDashboards.category')}</InputLabel>
            <Select
              value={selectedCategory}
              label={t('dashboard.customDashboards.category')}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {getDashboardCategories(t).map((category) => (
                <MenuItem key={category.value} value={category.value}>
                  {category.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t('dashboard.customDashboards.sortBy')}</InputLabel>
            <Select
              value={sortBy}
              label={t('dashboard.customDashboards.sortBy')}
              onChange={(e) => setSortBy(e.target.value)}
            >
              {getSortOptions(t).map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <Divider orientation="vertical" flexItem />
          
          <Tooltip title={viewMode === 'grid' ? t('dashboard.customDashboards.switchToListView') : t('dashboard.customDashboards.switchToGridView')}>
            <IconButton
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            >
              {viewMode === 'grid' ? <ListViewIcon /> : <GridViewIcon />}
            </IconButton>
          </Tooltip>
        </Stack>
      </Paper>

      {/* Content */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', px: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
          <Tab label={t('dashboard.customDashboards.myDashboards')} />
          <Tab label={t('dashboard.customDashboards.sharedWithMe')} />
          <Tab label={t('dashboard.customDashboards.publicDashboards')} />
          <Tab label={t('dashboard.customDashboards.favorites')} />
        </Tabs>

        <TabPanel value={activeTab} index={0}>
          {dashboardsLoading ? (
            <Grid container spacing={3}>
              {Array.from({ length: 6 }).map((_, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Card>
                    <Skeleton variant="rectangular" height={120} />
                    <CardContent>
                      <Skeleton variant="text" height={32} />
                      <Skeleton variant="text" height={20} />
                      <Skeleton variant="text" height={20} />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : filteredDashboards.length === 0 ? (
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
              <DashboardIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                {t('dashboard.customDashboards.noDashboardsFound')}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                {searchQuery ? t('dashboard.customDashboards.tryAdjustingSearch') : t('dashboard.customDashboards.createFirstDashboard')}
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleCreateDashboard()}
              >
                {t('dashboard.customDashboards.createDashboard')}
              </Button>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {filteredDashboards.map((dashboard) => (
                <Grid item xs={12} sm={6} md={4} key={dashboard.id}>
                  {renderDashboardCard(dashboard)}
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <Alert severity="info" sx={{ mb: 3 }}>
            {t('dashboard.customDashboards.sharedDashboardsComingSoon')}
          </Alert>
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          <Alert severity="info" sx={{ mb: 3 }}>
            {t('dashboard.customDashboards.publicDashboardsComingSoon')}
          </Alert>
        </TabPanel>

        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            {filteredDashboards
              .filter(dashboard => dashboard.isFavorite)
              .map((dashboard) => (
                <Grid item xs={12} sm={6} md={4} key={dashboard.id}>
                  {renderDashboardCard(dashboard)}
                </Grid>
              ))}
          </Grid>
        </TabPanel>
      </Box>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuList>
          <ListItemButton onClick={() => menuDashboard && handleDashboardAction('view', menuDashboard)}>
            <ListItemIcon><ViewIcon /></ListItemIcon>
            <ListItemText>{t('dashboard.customDashboards.viewDashboard')}</ListItemText>
          </ListItemButton>
          
          <ListItemButton onClick={() => menuDashboard && handleDashboardAction('edit', menuDashboard)}>
            <ListItemIcon><EditIcon /></ListItemIcon>
            <ListItemText>{t('dashboard.customDashboards.editDashboard')}</ListItemText>
          </ListItemButton>
          
          <ListItemButton onClick={() => menuDashboard && handleDashboardAction('duplicate', menuDashboard)}>
            <ListItemIcon><CopyIcon /></ListItemIcon>
            <ListItemText>{t('dashboard.customDashboards.duplicate')}</ListItemText>
          </ListItemButton>
          
          <ListItemButton onClick={() => menuDashboard && handleDashboardAction('share', menuDashboard)}>
            <ListItemIcon><ShareIcon /></ListItemIcon>
            <ListItemText>{t('dashboard.customDashboards.share')}</ListItemText>
          </ListItemButton>
          
          <Divider />
          
          <ListItemButton 
            onClick={() => menuDashboard && handleDashboardAction('delete', menuDashboard)}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon><DeleteIcon sx={{ color: 'error.main' }} /></ListItemIcon>
            <ListItemText>{t('dashboard.customDashboards.delete')}</ListItemText>
          </ListItemButton>
        </MenuList>
      </Menu>

      {/* Template Selection Dialog */}
      <Dialog
        open={templateDialogOpen}
        onClose={() => setTemplateDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>{t('dashboard.customDashboards.chooseDashboardTemplate')}</DialogTitle>
        <DialogContent>
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {getDashboardTemplates(t).map((template) => (
              <Grid item xs={12} sm={6} md={4} key={template.id}>
                {renderTemplateCard(template)}
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTemplateDialogOpen(false)}>
            {t('dashboard.customDashboards.cancel')}
          </Button>
          <Button variant="contained" onClick={() => handleCreateDashboard()}>
            {t('dashboard.customDashboards.startFromScratch')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomDashboards;