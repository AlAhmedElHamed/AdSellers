import React, { useState, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Tabs,
  Tab,
  Fab,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Add as AddIcon,
  ViewList as ListIcon,
  ViewModule as GridIcon,
  Analytics as AnalyticsIcon,
  TrendingUp as OptimizeIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  CampaignList,
  CampaignWizard,
  Campaign,
  CampaignFiltersType,
  CampaignStatus,
  CampaignCreateData,
  CampaignUpdateData,
} from '../components/campaigns';
import { CampaignAnalytics } from '../components/analytics';
import { CampaignOptimization } from '../components/optimization';
import { apiClient } from '../lib/api-client';
import { useAuthStore } from '../stores/authStore';
import { useCampaignStore } from '../stores/campaignStore';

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
      id={`campaign-tabpanel-${index}`}
      aria-labelledby={`campaign-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `campaign-tab-${index}`,
    'aria-controls': `campaign-tabpanel-${index}`,
  };
}

export const CampaignsPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { filters, setFilters, clearFilters } = useCampaignStore();
  
  const [activeTab, setActiveTab] = useState(0);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Fetch campaigns
  const {
    data: campaigns = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['campaigns', filters],
    queryFn: () => apiClient.campaigns.list(filters),
    staleTime: 30000, // 30 seconds
  });

  // Fetch metadata for filters
  const { data: metadata } = useQuery({
    queryKey: ['campaigns', 'metadata'],
    queryFn: () => apiClient.campaigns.getMetadata(),
    staleTime: 300000, // 5 minutes
  });

  // Create campaign mutation
  const createCampaignMutation = useMutation({
    mutationFn: (data: CampaignCreateData) => apiClient.campaigns.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign created successfully!');
      setWizardOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create campaign');
    },
  });

  // Update campaign mutation
  const updateCampaignMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CampaignUpdateData }) =>
      apiClient.campaigns.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign updated successfully!');
      setEditingCampaign(null);
      setWizardOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update campaign');
    },
  });

  // Delete campaign mutation
  const deleteCampaignMutation = useMutation({
    mutationFn: (id: string) => apiClient.campaigns.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign deleted successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete campaign');
    },
  });

  // Bulk operations mutations
  const bulkStatusChangeMutation = useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: CampaignStatus }) =>
      apiClient.campaigns.bulkStatusChange(ids, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign status updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update campaign status');
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: string[]) => apiClient.campaigns.bulkDelete(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaigns deleted successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete campaigns');
    },
  });

  const bulkDuplicateMutation = useMutation({
    mutationFn: (ids: string[]) => apiClient.campaigns.bulkDuplicate(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaigns duplicated successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to duplicate campaigns');
    },
  });

  const bulkEditMutation = useMutation({
    mutationFn: ({ ids, updates }: { ids: string[]; updates: Partial<Campaign> }) =>
      apiClient.campaigns.bulkEdit(ids, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaigns updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update campaigns');
    },
  });

  // Event handlers
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleCreateCampaign = () => {
    setEditingCampaign(null);
    setWizardOpen(true);
  };

  const handleEditCampaign = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setWizardOpen(true);
  };

  const handleDeleteCampaign = async (campaign: Campaign) => {
    if (window.confirm(`Are you sure you want to delete "${campaign.name}"?`)) {
      deleteCampaignMutation.mutate(campaign.id);
    }
  };

  const handleDuplicateCampaign = (campaign: Campaign) => {
    bulkDuplicateMutation.mutate([campaign.id]);
  };

  const handleStatusChange = (campaign: Campaign, status: CampaignStatus) => {
    bulkStatusChangeMutation.mutate({ ids: [campaign.id], status });
  };

  const handleFiltersChange = useCallback((newFilters: CampaignFiltersType) => {
    setFilters(newFilters);
  }, [setFilters]);

  const handleWizardSubmit = async (data: CampaignCreateData) => {
    if (editingCampaign) {
      updateCampaignMutation.mutate({
        id: editingCampaign.id,
        data: data as CampaignUpdateData,
      });
    } else {
      createCampaignMutation.mutate(data);
    }
  };

  const handleWizardClose = () => {
    setWizardOpen(false);
    setEditingCampaign(null);
  };

  // Check permissions
  const canCreateCampaigns = user?.permissions?.includes('campaigns:create') ?? false;
  const canEditCampaigns = user?.permissions?.includes('campaigns:update') ?? false;
  const canDeleteCampaigns = user?.permissions?.includes('campaigns:delete') ?? false;

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="error" gutterBottom>
            Failed to load campaigns
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {error.message || 'An unexpected error occurred'}
          </Typography>
          <Button variant="contained" onClick={() => refetch()}>
            Retry
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Campaigns
        </Typography>
        
        {!isMobile && canCreateCampaigns && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateCampaign}
            size="large"
          >
            Create Campaign
          </Button>
        )}
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label="campaign management tabs"
          variant={isMobile ? 'scrollable' : 'standard'}
          scrollButtons="auto"
        >
          <Tab
            label="All Campaigns"
            icon={<ListIcon />}
            iconPosition="start"
            {...a11yProps(0)}
          />
          <Tab
            label="Analytics"
            icon={<AnalyticsIcon />}
            iconPosition="start"
            {...a11yProps(1)}
          />
          <Tab
            label="Optimization"
            icon={<OptimizeIcon />}
            iconPosition="start"
            {...a11yProps(2)}
          />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      <TabPanel value={activeTab} index={0}>
        <CampaignList
          campaigns={campaigns}
          loading={isLoading}
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onClearFilters={clearFilters}
          onEdit={canEditCampaigns ? handleEditCampaign : undefined}
          onDelete={canDeleteCampaigns ? handleDeleteCampaign : undefined}
          onDuplicate={canCreateCampaigns ? handleDuplicateCampaign : undefined}
          onStatusChange={canEditCampaigns ? handleStatusChange : undefined}
          onBulkStatusChange={canEditCampaigns ? 
            (ids, status) => bulkStatusChangeMutation.mutate({ ids, status }) : undefined
          }
          onBulkDelete={canDeleteCampaigns ? 
            (ids) => bulkDeleteMutation.mutate(ids) : undefined
          }
          onBulkDuplicate={canCreateCampaigns ? 
            (ids) => bulkDuplicateMutation.mutate(ids) : undefined
          }
          onBulkEdit={canEditCampaigns ? 
            (ids, updates) => bulkEditMutation.mutate({ ids, updates }) : undefined
          }
          teams={metadata?.teams || []}
          users={metadata?.users || []}
          tags={metadata?.tags || []}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <CampaignAnalytics
          campaigns={campaigns || []}
          showCampaignSelector={true}
        />
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        <CampaignOptimization
          campaigns={campaigns || []}
          showCampaignSelector={true}
        />
      </TabPanel>

      {/* Mobile FAB */}
      {isMobile && canCreateCampaigns && (
        <Fab
          color="primary"
          aria-label="create campaign"
          onClick={handleCreateCampaign}
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
          }}
        >
          <AddIcon />
        </Fab>
      )}

      {/* Campaign Wizard Dialog */}
      <CampaignWizard
        open={wizardOpen}
        onClose={handleWizardClose}
        onSubmit={handleWizardSubmit}
        initialData={editingCampaign}
        loading={createCampaignMutation.isPending || updateCampaignMutation.isPending}
        teams={metadata?.teams || []}
        users={metadata?.users || []}
        availableTags={metadata?.tags || []}
      />
    </Container>
  );
};

export default CampaignsPage;