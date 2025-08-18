import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  LinearProgress,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
} from '@mui/material';
import {
  Add,
  FilterList,
  MoreVert,
  PlayArrow,
  Pause,
  Stop,
  Edit,
  Delete,
  Visibility,
  ContentCopy,
  Assessment,
  TrendingUp,
  TrendingDown,
  AttachMoney,
  Mouse,
  ShoppingCart,
  Refresh,
  FileDownload,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { toast } from 'sonner';

interface Campaign {
  id: string;
  name: string;
  client: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  budget: number;
  spent: number;
  dailyBudget: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpm: number;
  roas: number;
  startDate: string;
  endDate: string;
  platform: 'google' | 'facebook' | 'instagram' | 'linkedin' | 'twitter';
  objective: string;
  performance: 'excellent' | 'good' | 'average' | 'poor';
  createdAt: string;
  updatedAt: string;
  assignedTo: string[];
  tags: string[];
}

interface CampaignFilters {
  status: string;
  platform: string;
  performance: string;
  dateRange: string;
  client: string;
}

const CampaignsList: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<CampaignFilters>({
    status: '',
    platform: '',
    performance: '',
    dateRange: '',
    client: '',
  });
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [bulkActionAnchor, setBulkActionAnchor] = useState<null | HTMLElement>(null);
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [campaignToDelete, setCampaignToDelete] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Fetch campaigns using role-specific endpoints
  const { data: campaigns, isLoading, refetch } = useQuery({
    queryKey: ['campaigns', searchQuery, filters, user?.role],
    queryFn: async (): Promise<Campaign[]> => {
      // Use role-specific endpoints to avoid conflicts
      let endpoint = '/campaigns'; // fallback
      if (user?.role === 'agency') {
        endpoint = '/agency/campaigns';
      } else if (user?.role === 'media_buyer') {
        endpoint = '/mediabuyer/campaigns';
      }
      
      const response = await apiClient.get(endpoint, {
        params: {
          search: searchQuery,
          ...filters,
        },
      });
      
      // Extract campaigns data
      const campaignsData = response.data.data?.campaigns || response.data.data || [];
      
      // Debug logging to see actual API response
      console.log('🔍 API Response Debug:', {
        status: response.status,
        data: response.data,
        dataStructure: Object.keys(response.data.data || {}),
        campaigns: campaignsData,
        campaignsLength: campaignsData.length,
        firstCampaign: campaignsData[0],
        campaignFields: campaignsData[0] ? Object.keys(campaignsData[0]) : []
      });
      
      return campaignsData;
    },
    staleTime: 2 * 60 * 1000,
  });

  // Debug campaigns data
  useEffect(() => {
    console.log('🔍 Campaigns State Update:', { 
      campaigns, 
      campaignsLength: campaigns?.length, 
      isLoading,
      hasData: !!campaigns 
    });
  }, [campaigns, isLoading]);

  // Delete campaign mutation
  const deleteCampaignMutation = useMutation({
    mutationFn: async (campaignId: string) => {
      await apiClient.delete(`/campaigns/${campaignId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign deleted successfully');
      setDeleteDialogOpen(false);
      setCampaignToDelete(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete campaign');
    },
  });

  // Update campaign status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ campaignId, status }: { campaignId: string; status: string }) => {
      await apiClient.patch(`/campaigns/${campaignId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update campaign status');
    },
  });

  // Bulk operations mutation
  const bulkOperationMutation = useMutation({
    mutationFn: async ({ action, campaignIds }: { action: string; campaignIds: string[] }) => {
      await apiClient.post('/campaigns/bulk', { action, campaignIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Bulk operation completed successfully');
      setSelectedCampaigns([]);
      setBulkActionAnchor(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Bulk operation failed');
    },
  });

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleBulkMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setBulkActionAnchor(event.currentTarget);
  };

  const handleBulkMenuClose = () => {
    setBulkActionAnchor(null);
  };

  const handleFilterChange = (field: keyof CampaignFilters, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleDeleteClick = (campaignId: string) => {
    setCampaignToDelete(campaignId);
    setDeleteDialogOpen(true);
  };

  const handleStatusChange = (campaignId: string, newStatus: string) => {
    updateStatusMutation.mutate({ campaignId, status: newStatus });
  };

  const handleBulkOperation = (action: string) => {
    if (selectedCampaigns.length === 0) {
      toast.error('Please select campaigns first');
      return;
    }
    bulkOperationMutation.mutate({ action, campaignIds: selectedCampaigns });
  };

  const getStatusChip = (status: string) => {
    const config = {
      active: { color: 'success' as const, label: 'Active' },
      paused: { color: 'warning' as const, label: 'Paused' },
      completed: { color: 'info' as const, label: 'Completed' },
      draft: { color: 'default' as const, label: 'Draft' },
    };
    const { color, label } = config[status as keyof typeof config] || config.draft;
    return <Chip size="small" color={color} label={label} />;
  };

  const getPerformanceChip = (performance: string) => {
    const config = {
      excellent: { color: 'success' as const, label: 'Excellent' },
      good: { color: 'info' as const, label: 'Good' },
      average: { color: 'warning' as const, label: 'Average' },
      poor: { color: 'error' as const, label: 'Poor' },
    };
    const { color, label } = config[performance as keyof typeof config] || config.average;
    return <Chip size="small" color={color} label={label} />;
  };

  const getPlatformIcon = (platform: string) => {
    if (!platform) return <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>?</Avatar>;
    return <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>{platform.charAt(0).toUpperCase()}</Avatar>;
  };

  const getCampaignActions = (campaign: Campaign) => {
    // Add safety check for campaign object
    if (!campaign || !campaign.id) {
      return [];
    }

    const actions = [];

    // View action
    actions.push(
      <Tooltip key="view" title="View Details">
        <IconButton
          size="small"
          onClick={() => navigate(`/campaigns/${campaign.id}`)}
        >
          <Visibility fontSize="small" />
        </IconButton>
      </Tooltip>
    );

    // Edit action
    actions.push(
      <Tooltip key="edit" title="Edit Campaign">
        <IconButton
          size="small"
          onClick={() => navigate(`/campaigns/${campaign.id}/edit`)}
        >
          <Edit fontSize="small" />
        </IconButton>
      </Tooltip>
    );

    // Status-based actions with safety check
    const campaignStatus = campaign.status || 'draft';
    if (campaignStatus === 'active') {
      actions.push(
        <Tooltip key="pause" title="Pause Campaign">
          <IconButton
            size="small"
            onClick={() => handleStatusChange(campaign.id, 'paused')}
          >
            <Pause fontSize="small" />
          </IconButton>
        </Tooltip>
      );
    } else if (campaignStatus === 'paused') {
      actions.push(
        <Tooltip key="resume" title="Resume Campaign">
          <IconButton
            size="small"
            onClick={() => handleStatusChange(campaign.id, 'active')}
          >
            <PlayArrow fontSize="small" />
          </IconButton>
        </Tooltip>
      );
    }

    // Stop action (for active or paused campaigns)
    if (campaignStatus === 'active' || campaignStatus === 'paused') {
      actions.push(
        <Tooltip key="stop" title="Stop Campaign">
          <IconButton
            size="small"
            onClick={() => handleStatusChange(campaign.id, 'completed')}
          >
            <Stop fontSize="small" />
          </IconButton>
        </Tooltip>
      );
    }

    // Clone action
    actions.push(
      <Tooltip key="clone" title="Clone Campaign">
        <IconButton
          size="small"
          onClick={() => {
            // Handle clone logic here
            toast.success('Campaign cloned successfully');
          }}
        >
          <ContentCopy fontSize="small" />
        </IconButton>
      </Tooltip>
    );

    // Delete action
    actions.push(
      <Tooltip key="delete" title="Delete Campaign">
        <IconButton
          size="small"
          onClick={() => handleDeleteClick(campaign.id)}
          color="error"
        >
          <Delete fontSize="small" />
        </IconButton>
      </Tooltip>
    );

    return actions;
  };

  const columns = [
    {
      id: 'campaign',
      label: 'Campaign',
      render: (_value: any, row: Campaign) => {
        // Add safety checks for all campaign fields
        if (!row) return <Typography variant="body2">No data</Typography>;
        
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {getPlatformIcon(row.platform || '')}
            <Box>
              <Typography variant="body2" fontWeight="medium">
                {row.name || 'Unnamed Campaign'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {row.client || 'No Client'} • {row.objective || 'Unknown'}
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                {(row.tags || []).slice(0, 2).map((tag, index) => (
                  <Chip key={`${tag}-${index}`} size="small" label={tag} variant="outlined" sx={{ fontSize: '0.6rem', height: 16 }} />
                ))}
              </Box>
            </Box>
          </Box>
        );
      },
    },
    {
      id: 'status',
      label: 'Status',
      render: (_value: any, row: Campaign) => {
        if (!row) return <Typography variant="body2">No data</Typography>;
        
        return (
          <Box>
            {getStatusChip(row.status || 'draft')}
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              {getPerformanceChip(row.performance || 'average')}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: 'budget',
      label: 'Budget & Spend',
      render: (_value: any, row: Campaign) => {
        if (!row) return <Typography variant="body2">No data</Typography>;
        
        const spent = row.spent || 0;
        const budget = row.budget || 0;
        const dailyBudget = row.dailyBudget || 0;
        const spendPercentage = budget > 0 ? (spent / budget) * 100 : 0;
        
        return (
          <Box>
            <Typography variant="body2" fontWeight="medium">
              ${spent.toLocaleString()} / ${budget.toLocaleString()}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={spendPercentage}
              sx={{ mt: 0.5, height: 4 }}
              color={spendPercentage > 90 ? 'error' : 'primary'}
            />
            <Typography variant="caption" color="text.secondary">
              Daily: ${dailyBudget.toLocaleString()}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: 'performance',
      label: 'Performance',
      render: (_value: any, row: Campaign) => {
        if (!row) return <Typography variant="body2">No data</Typography>;
        
        const cpc = row.cpc || 0;
        const ctr = row.ctr || 0;
        const roas = row.roas || 0;
        
        return (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <AttachMoney fontSize="small" color="action" />
              <Typography variant="body2">
                ${cpc.toFixed(2)} CPC
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
              <Mouse fontSize="small" color="action" />
              <Typography variant="body2">
                {ctr.toFixed(1)}% CTR
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {roas >= 2 ? (
                <TrendingUp fontSize="small" color="success" />
              ) : (
                <TrendingDown fontSize="small" color="error" />
              )}
              <Typography variant="body2">
                {roas.toFixed(1)}x ROAS
              </Typography>
            </Box>
          </Box>
        );
      },
    },
    {
      id: 'metrics',
      label: 'Metrics',
      render: (_value: any, row: Campaign) => {
        if (!row) return <Typography variant="body2">No data</Typography>;
        
        const impressions = row.impressions || 0;
        const clicks = row.clicks || 0;
        const conversions = row.conversions || 0;
        
        return (
          <Box>
            <Typography variant="caption" color="text.secondary">
              {impressions.toLocaleString()} impressions
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {clicks.toLocaleString()} clicks
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {conversions} conversions
            </Typography>
          </Box>
        );
      },
    },
    {
      id: 'dates',
      label: 'Duration',
      render: (_value: any, row: Campaign) => {
        // Add safety checks for date fields
        const startDate = row?.startDate ? new Date(row.startDate).toLocaleDateString() : 'Not set';
        const endDate = row?.endDate ? new Date(row.endDate).toLocaleDateString() : 'Not set';
        
        return (
          <Box>
            <Typography variant="caption" color="text.secondary">
              Start: {startDate}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              End: {endDate}
            </Typography>
          </Box>
        );
      },
    },
    {
      id: 'actions',
      label: 'Actions',
      render: (row: Campaign) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {getCampaignActions(row)}
        </Box>
      ),
    },
  ];

  if (isLoading) {
    return <LoadingSpinner variant="circular" size="large" message="Loading campaigns..." />;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Campaigns
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage and monitor your advertising campaigns across all platforms.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileDownload />}
          >
            Export
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/campaigns/new')}
          >
            New Campaign
          </Button>
          <IconButton onClick={handleMenuClick}>
            <MoreVert />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={() => { handleMenuClose(); setFilterDialogOpen(true); }}>
              <FilterList sx={{ mr: 1 }} /> Advanced Filters
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <ContentCopy sx={{ mr: 1 }} /> Duplicate Selected
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <Assessment sx={{ mr: 1 }} /> Bulk Analytics
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Search and Quick Filters */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
        <SearchBar
          value={searchQuery}
          onSearch={setSearchQuery}
          placeholder="Search campaigns by name, client, or objective..."
          sx={{ flex: 1 }}
        />
        <Button
          variant="outlined"
          startIcon={<FilterList />}
          onClick={() => setFilterDialogOpen(true)}
        >
          Filters
        </Button>
        {selectedCampaigns.length > 0 && (
          <>
            <Typography variant="body2" color="text.secondary">
              {selectedCampaigns.length} selected
            </Typography>
            <Button
              variant="outlined"
              startIcon={<MoreVert />}
              onClick={handleBulkMenuClick}
            >
              Bulk Actions
            </Button>
            <Menu
              anchorEl={bulkActionAnchor}
              open={Boolean(bulkActionAnchor)}
              onClose={handleBulkMenuClose}
            >
              <MenuItem onClick={() => handleBulkOperation('pause')}>
                <Pause sx={{ mr: 1 }} /> Pause Selected
              </MenuItem>
              <MenuItem onClick={() => handleBulkOperation('resume')}>
                <PlayArrow sx={{ mr: 1 }} /> Resume Selected
              </MenuItem>
              <MenuItem onClick={() => handleBulkOperation('stop')}>
                <Stop sx={{ mr: 1 }} /> Stop Selected
              </MenuItem>
              <MenuItem onClick={() => handleBulkOperation('delete')}>
                <Delete sx={{ mr: 1 }} /> Delete Selected
              </MenuItem>
            </Menu>
          </>
        )}
      </Box>

      {/* Campaigns Table */}
      <Card>
        <DataTable
          data={campaigns || []}
          columns={columns}
          loading={isLoading}
          pagination={{
            page,
            rowsPerPage,
            total: campaigns?.length || 0,
            onPageChange: setPage,
            onRowsPerPageChange: setRowsPerPage,
          }}
          selectable
          onSelectionChange={setSelectedCampaigns}
        />
      </Card>

      {/* Filter Dialog */}
      <Dialog open={filterDialogOpen} onClose={() => setFilterDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Advanced Filters</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  label="Status"
                  onChange={(e: SelectChangeEvent) => handleFilterChange('status', e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="paused">Paused</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="draft">Draft</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Platform</InputLabel>
                <Select
                  value={filters.platform}
                  label="Platform"
                  onChange={(e: SelectChangeEvent) => handleFilterChange('platform', e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="google">Google</MenuItem>
                  <MenuItem value="facebook">Facebook</MenuItem>
                  <MenuItem value="instagram">Instagram</MenuItem>
                  <MenuItem value="linkedin">LinkedIn</MenuItem>
                  <MenuItem value="twitter">Twitter</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Performance</InputLabel>
                <Select
                  value={filters.performance}
                  label="Performance"
                  onChange={(e: SelectChangeEvent) => handleFilterChange('performance', e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="excellent">Excellent</MenuItem>
                  <MenuItem value="good">Good</MenuItem>
                  <MenuItem value="average">Average</MenuItem>
                  <MenuItem value="poor">Poor</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Client"
                value={filters.client}
                onChange={(e) => handleFilterChange('client', e.target.value)}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setFilters({ status: '', platform: '', performance: '', dateRange: '', client: '' });
            setFilterDialogOpen(false);
          }}>
            Clear
          </Button>
          <Button onClick={() => setFilterDialogOpen(false)} variant="contained">
            Apply
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={() => campaignToDelete && deleteCampaignMutation.mutate(campaignToDelete)}
        title="Delete Campaign"
        message="Are you sure you want to delete this campaign? This action cannot be undone."
        variant="error"
        loading={deleteCampaignMutation.isPending}
      />
    </Box>
  );
};

export default CampaignsList;