import React, { useState, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Checkbox,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Alert,
  Tooltip,
  LinearProgress,
  Avatar,
  Stack,
} from '@mui/material';
import {
  Add as AddIcon,
  FilterList as FilterIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  ContentCopy as CopyIcon,
  GetApp as ExportIcon,
  Visibility as ViewIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Remove as RemoveIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, isAfter, isBefore } from 'date-fns';
import { apiClient } from '../../services/api/apiClient';
import { Campaign, CampaignFilters, CampaignStatus } from '../../types/campaign';
import { CampaignWizard } from './CampaignWizard';
import { useAuthStore } from '../../stores/authStore';

interface CampaignListProps {
  teamId?: string;
  showCreateButton?: boolean;
}

const statusColors: Record<CampaignStatus, 'success' | 'warning' | 'error' | 'info' | 'default'> = {
  active: 'success',
  paused: 'warning',
  draft: 'info',
  completed: 'default',
  cancelled: 'error',
};

const platformIcons: Record<string, string> = {
  meta: '📘',
  tiktok: '🎵',
  snapchat: '👻',
  google: '🔍',
  linkedin: '💼',
};

export const CampaignList: React.FC<CampaignListProps> = ({
  teamId,
  showCreateButton = true,
}) => {
  const { user } = useAuthStore();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [filters, setFilters] = useState<CampaignFilters>({
    status: undefined,
    platform: undefined,
    teamId,
    search: '',
    dateRange: { start: '', end: '' },
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedCampaignForMenu, setSelectedCampaignForMenu] = useState<Campaign | null>(null);
  const [bulkActionAnchor, setBulkActionAnchor] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [campaignToDelete, setCampaignToDelete] = useState<Campaign | null>(null);

  const queryClient = useQueryClient();

  // Fetch campaigns
  const {
    data: campaignsResponse,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['campaigns', filters, page, rowsPerPage],
    queryFn: () => {
      // Use role-specific endpoints
      const endpoint = user?.role === 'agency' ? '/agency/campaigns' : 
                      user?.role === 'mediabuyer' ? '/mediabuyer/campaigns' : 
                      '/campaigns';
      
      return apiClient.get(endpoint, {
        params: {
          ...filters,
          page: page + 1,
          limit: rowsPerPage,
        },
      }).then(res => {
        // Debug logging for CampaignList component
        console.log('🔍 CampaignList API Response:', {
          status: res.status,
          data: res.data,
          dataKeys: Object.keys(res.data || {}),
          campaigns: res.data?.data?.campaigns,
          campaignsCount: res.data?.data?.campaigns?.length || 0
        });
        return res.data;
      });
    },
  });

  const campaigns = campaignsResponse?.data?.campaigns || campaignsResponse?.data || [];
  const totalCount = campaignsResponse?.data?.pagination?.total || campaignsResponse?.total || 0;

  // Mutations
  const updateCampaignMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Campaign> }) =>
      apiClient.put(`/campaigns/${id}`, data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });

  const deleteCampaignMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/campaigns/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      setDeleteDialogOpen(false);
      setCampaignToDelete(null);
    },
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: ({ ids, data }: { ids: string[]; data: Partial<Campaign> }) =>
      apiClient.post('/campaigns/bulk-update', { ids, data }).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      setSelectedCampaigns([]);
    },
  });

  // Handlers
  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedCampaigns(campaigns.map((campaign: Campaign) => campaign.id));
    } else {
      setSelectedCampaigns([]);
    }
  };

  const handleSelectCampaign = (campaignId: string) => {
    setSelectedCampaigns(prev => {
      if (prev.includes(campaignId)) {
        return prev.filter(id => id !== campaignId);
      } else {
        return [...prev, campaignId];
      }
    });
  };

  const handleStatusChange = (campaign: Campaign, newStatus: CampaignStatus) => {
    updateCampaignMutation.mutate({
      id: campaign.id,
      data: { status: newStatus },
    });
  };

  const handleBulkStatusChange = (newStatus: CampaignStatus) => {
    bulkUpdateMutation.mutate({
      ids: selectedCampaigns,
      data: { status: newStatus },
    });
    setBulkActionAnchor(null);
  };

  const handleDeleteCampaign = (campaign: Campaign) => {
    setCampaignToDelete(campaign);
    setDeleteDialogOpen(true);
    setActionMenuAnchor(null);
  };

  const confirmDelete = () => {
    if (campaignToDelete) {
      deleteCampaignMutation.mutate(campaignToDelete.id);
    }
  };

  const handleDuplicateCampaign = (campaign: Campaign) => {
    const duplicatedCampaign = {
      ...campaign,
      name: `${campaign.name} (Copy)`,
      status: 'draft' as CampaignStatus,
    };
    delete (duplicatedCampaign as any).id;
    setEditingCampaign(duplicatedCampaign as Campaign);
    setShowWizard(true);
    setActionMenuAnchor(null);
  };

  const handleExportCampaigns = () => {
    const csvContent = [
      ['Name', 'Platform', 'Status', 'Budget', 'Start Date', 'Performance'].join(','),
      ...campaigns.map((campaign: Campaign) => [
        campaign.name,
        campaign.platform,
        campaign.status,
        campaign.budget,
        campaign.startDate,
        `${campaign.impressions || 0} impressions`,
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campaigns.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((campaign: Campaign) => {
      if (filters.search && !campaign.name.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }
      if (filters.status && campaign.status !== filters.status) {
        return false;
      }
      if (filters.platform && campaign.platform !== filters.platform) {
        return false;
      }
      if (filters.dateRange?.start && isBefore(new Date(campaign.startDate), new Date(filters.dateRange.start))) {
        return false;
      }
      if (filters.dateRange?.end && isAfter(new Date(campaign.startDate), new Date(filters.dateRange.end))) {
        return false;
      }
      return true;
    });
  }, [campaigns, filters]);

  const getPerformanceIndicator = (campaign: Campaign) => {
    const clicks = campaign.clicks || campaign.performance?.clicks || 0;
    const impressions = campaign.impressions || campaign.performance?.impressions || 0;
    
    if (!impressions) return null;

    const ctr = clicks && impressions 
      ? (clicks / impressions) * 100 
      : 0;
    
    const isGoodPerformance = ctr > 2; // 2% CTR threshold
    
    return (
      <Tooltip title={`CTR: ${ctr.toFixed(2)}%`}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {isGoodPerformance ? (
            <TrendingUpIcon color="success" fontSize="small" />
          ) : (
            <TrendingDownIcon color="error" fontSize="small" />
          )}
          <Typography variant="caption" sx={{ ml: 0.5 }}>
            {ctr.toFixed(1)}%
          </Typography>
        </Box>
      </Tooltip>
    );
  };

  if (error) {
    return (
      <Alert severity="error">
        Failed to load campaigns: {error.message}
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">Campaigns</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            startIcon={<FilterIcon />}
            onClick={() => setShowFilters(!showFilters)}
            variant={showFilters ? 'contained' : 'outlined'}
          >
            Filters
          </Button>
          <Button
            startIcon={<ExportIcon />}
            onClick={handleExportCampaigns}
            variant="outlined"
          >
            Export
          </Button>
          {showCreateButton && (
            <Button
              startIcon={<AddIcon />}
              onClick={() => setShowWizard(true)}
              variant="contained"
            >
              Create Campaign
            </Button>
          )}
        </Box>
      </Box>

      {/* Filters */}
      {showFilters && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Search campaigns"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filters.status || ''}
                    label="Status"
                    onChange={(e) => setFilters({ ...filters, status: e.target.value as CampaignStatus || undefined })}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="paused">Paused</MenuItem>
                    <MenuItem value="draft">Draft</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                    <MenuItem value="cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Platform</InputLabel>
                  <Select
                    value={filters.platform || ''}
                    label="Platform"
                    onChange={(e) => setFilters({ ...filters, platform: e.target.value || undefined })}
                  >
                    <MenuItem value="">All</MenuItem>
                    <MenuItem value="meta">Meta</MenuItem>
                    <MenuItem value="tiktok">TikTok</MenuItem>
                    <MenuItem value="snapchat">Snapchat</MenuItem>
                    <MenuItem value="google">Google</MenuItem>
                    <MenuItem value="linkedin">LinkedIn</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <TextField
                  fullWidth
                  label="Start Date"
                  type="date"
                  value={filters.dateRange?.start || ''}
                  onChange={(e) => setFilters({
                    ...filters,
                    dateRange: { ...filters.dateRange, start: e.target.value }
                  })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <TextField
                  fullWidth
                  label="End Date"
                  type="date"
                  value={filters.dateRange?.end || ''}
                  onChange={(e) => setFilters({
                    ...filters,
                    dateRange: { ...filters.dateRange, end: e.target.value }
                  })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={1}>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => setFilters({
                    status: undefined,
                    platform: undefined,
                    teamId,
                    search: '',
                    dateRange: { start: '', end: '' },
                  })}
                >
                  Clear
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Bulk Actions */}
      {selectedCampaigns.length > 0 && (
        <Card sx={{ mb: 2, bgcolor: 'primary.50' }}>
          <CardContent sx={{ py: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="body2">
                {selectedCampaigns.length} campaign{selectedCampaigns.length > 1 ? 's' : ''} selected
              </Typography>
              <Box>
                <Button
                  size="small"
                  onClick={(e) => setBulkActionAnchor(e.currentTarget)}
                  endIcon={<MoreIcon />}
                >
                  Bulk Actions
                </Button>
                <Menu
                  anchorEl={bulkActionAnchor}
                  open={Boolean(bulkActionAnchor)}
                  onClose={() => setBulkActionAnchor(null)}
                >
                  <MenuItem onClick={() => handleBulkStatusChange('active')}>
                    <PlayIcon sx={{ mr: 1 }} /> Activate
                  </MenuItem>
                  <MenuItem onClick={() => handleBulkStatusChange('paused')}>
                    <PauseIcon sx={{ mr: 1 }} /> Pause
                  </MenuItem>
                  <MenuItem onClick={() => handleBulkStatusChange('cancelled')}>
                    <RemoveIcon sx={{ mr: 1 }} /> Cancel
                  </MenuItem>
                </Menu>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Campaign Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={selectedCampaigns.length > 0 && selectedCampaigns.length < campaigns.length}
                    checked={campaigns.length > 0 && selectedCampaigns.length === campaigns.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                <TableCell>Campaign</TableCell>
                <TableCell>Platform</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Budget</TableCell>
                <TableCell>Performance</TableCell>
                <TableCell>Dates</TableCell>
                <TableCell>Team</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9}>
                    <LinearProgress />
                  </TableCell>
                </TableRow>
              ) : filteredCampaigns.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No campaigns found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCampaigns.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((campaign: Campaign) => (
                  <TableRow key={campaign.id} hover>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedCampaigns.includes(campaign.id)}
                        onChange={() => handleSelectCampaign(campaign.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2">{campaign.name}</Typography>
                        {campaign.description && (
                          <Typography variant="caption" color="text.secondary">
                            {campaign.description}
                          </Typography>
                        )}
                        {campaign.tags && campaign.tags.length > 0 && (
                          <Box sx={{ mt: 0.5 }}>
                            {campaign.tags.slice(0, 2).map((tag, index) => (
                              <Chip key={index} label={tag} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                            ))}
                            {campaign.tags.length > 2 && (
                              <Chip label={`+${campaign.tags.length - 2}`} size="small" />
                            )}
                          </Box>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ fontSize: '1.2rem', mr: 1 }}>
                          {platformIcons[campaign.platform || ''] || '📱'}
                        </Box>
                        <Typography variant="body2">
                          {campaign.platform ? campaign.platform.charAt(0).toUpperCase() + campaign.platform.slice(1) : 'Unknown'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={campaign.status}
                        color={statusColors[campaign.status]}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">${campaign.budget.toLocaleString()}</Typography>
                      {campaign.dailyBudget && (
                        <Typography variant="caption" color="text.secondary">
                          ${campaign.dailyBudget}/day
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {campaign.performance ? (
                        <Box>
                          <Typography variant="body2">
                            {campaign.performance.impressions?.toLocaleString() || 0} impressions
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {campaign.performance.clicks?.toLocaleString() || 0} clicks
                          </Typography>
                          {getPerformanceIndicator(campaign)}
                        </Box>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          No data
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {format(new Date(campaign.startDate), 'MMM dd, yyyy')}
                      </Typography>
                      {campaign.endDate && (
                        <Typography variant="caption" color="text.secondary">
                          to {format(new Date(campaign.endDate), 'MMM dd, yyyy')}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {campaign.assignedTo && (
                          <Avatar sx={{ width: 24, height: 24, mr: 1, fontSize: '0.75rem' }}>
                            {campaign.assignedTo.charAt(0).toUpperCase()}
                          </Avatar>
                        )}
                        <Box>
                          <Typography variant="caption">{campaign.team || 'No team'}</Typography>
                          {campaign.assignedTo && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              {campaign.assignedTo}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5}>
                        {campaign.status === 'active' ? (
                          <Tooltip title="Pause campaign">
                            <IconButton
                              size="small"
                              onClick={() => handleStatusChange(campaign, 'paused')}
                            >
                              <PauseIcon />
                            </IconButton>
                          </Tooltip>
                        ) : campaign.status === 'paused' ? (
                          <Tooltip title="Resume campaign">
                            <IconButton
                              size="small"
                              onClick={() => handleStatusChange(campaign, 'active')}
                            >
                              <PlayIcon />
                            </IconButton>
                          </Tooltip>
                        ) : null}
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            setActionMenuAnchor(e.currentTarget);
                            setSelectedCampaignForMenu(campaign);
                          }}
                        >
                          <MoreIcon />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={totalCount}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={() => setActionMenuAnchor(null)}
      >
        <MenuItem onClick={() => {
          // Navigate to campaign details
          setActionMenuAnchor(null);
        }}>
          <ViewIcon sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={() => {
          setEditingCampaign(selectedCampaignForMenu);
          setShowWizard(true);
          setActionMenuAnchor(null);
        }}>
          <EditIcon sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={() => selectedCampaignForMenu && handleDuplicateCampaign(selectedCampaignForMenu)}>
          <CopyIcon sx={{ mr: 1 }} /> Duplicate
        </MenuItem>
        <MenuItem onClick={() => selectedCampaignForMenu && handleDeleteCampaign(selectedCampaignForMenu)}>
          <DeleteIcon sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Campaign</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{campaignToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={confirmDelete}
            color="error"
            variant="contained"
            disabled={deleteCampaignMutation.isPending}
          >
            {deleteCampaignMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Campaign Wizard */}
      {showWizard && (
        <CampaignWizard
          onClose={() => {
            setShowWizard(false);
            setEditingCampaign(null);
          }}
          onSuccess={() => {
            setShowWizard(false);
            setEditingCampaign(null);
            queryClient.invalidateQueries({ queryKey: ['campaigns'] });
          }}
          editCampaign={editingCampaign || undefined}
        />
      )}
    </Box>
  );
};

export default CampaignList;