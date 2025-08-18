import React, { useState, useCallback } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Grid,

} from '@mui/material';
import {
  Add,
  MoreVert,
  Edit,
  Delete,
  Business,
  People,
  Campaign,
  TrendingUp,
  Visibility,
  Block,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import DataTable from '../../../components/common/DataTable';
import SearchBar from '../../../components/common/SearchBar';
import StatsCard from '../../../components/common/StatsCard';

interface Organization {
  id: string;
  name: string;
  type: 'agency' | 'enterprise' | 'startup';
  status: 'active' | 'suspended' | 'pending';
  email: string;
  phone?: string;
  website?: string;
  address?: string;
  userCount: number;
  campaignCount: number;
  totalRevenue: number;
  createdAt: string;
  lastActivity: string;
  subscription: {
    plan: string;
    status: 'active' | 'expired' | 'trial';
    expiresAt: string;
  };
}

interface OrganizationStats {
  totalOrganizations: number;
  activeOrganizations: number;
  suspendedOrganizations: number;
  pendingOrganizations: number;
  totalRevenue: number;
  averageRevenue: number;
}

const Organizations: React.FC = () => {
  const { t } = useTranslation();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'create' | 'edit' | 'view'>('create');

  // Fetch organizations stats
  const { data: stats } = useQuery({
    queryKey: ['organization-stats'],
    queryFn: async (): Promise<OrganizationStats> => {
      const response = await fetch('/api/v1/superadmin/platform-management/organizations/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.data || result;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch organizations list
  const { data: organizations, isLoading } = useQuery({
    queryKey: ['organizations', searchQuery],
    queryFn: async (): Promise<Organization[]> => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`/api/v1/superadmin/platform-management/organizations?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.data || [];
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleActionClick = (event: React.MouseEvent<HTMLElement>, org: Organization) => {
    event.stopPropagation();
    setSelectedOrg(org);
    setActionMenuAnchor(event.currentTarget);
  };

  const handleActionClose = () => {
    setActionMenuAnchor(null);
    setSelectedOrg(null);
  };

  const handleDialogOpen = (type: 'create' | 'edit' | 'view', org?: Organization) => {
    setDialogType(type);
    setSelectedOrg(org || null);
    setDialogOpen(true);
    handleActionClose();
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedOrg(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'suspended':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'agency':
        return <Business fontSize="small" />;
      case 'enterprise':
        return <TrendingUp fontSize="small" />;
      case 'startup':
        return <Campaign fontSize="small" />;
      default:
        return <Business fontSize="small" />;
    }
  };

  const columns = [
    {
      id: 'name' as keyof Organization,
      label: t('organizations.name'),
      render: (row: Organization) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {getTypeIcon(row.type)}
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {row.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.email}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'type' as keyof Organization,
      label: t('organizations.type'),
      render: (row: Organization) => (
        <Chip
          size="small"
          label={row.type}
          variant="outlined"
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      id: 'status' as keyof Organization,
      label: t('organizations.status'),
      render: (row: Organization) => (
        <Chip
          size="small"
          label={row.status}
          color={getStatusColor(row.status) as any}
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      id: 'userCount' as keyof Organization,
      label: t('organizations.users'),
      render: (row: Organization) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <People fontSize="small" color="action" />
          <Typography variant="body2">{row.userCount}</Typography>
        </Box>
      ),
    },
    {
      id: 'campaignCount' as keyof Organization,
      label: t('organizations.campaigns'),
      render: (row: Organization) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Campaign fontSize="small" color="action" />
          <Typography variant="body2">{row.campaignCount}</Typography>
        </Box>
      ),
    },
    {
      id: 'totalRevenue' as keyof Organization,
      label: t('organizations.revenue'),
      render: (row: Organization) => (
        <Typography variant="body2" fontWeight="medium">
          ${row.totalRevenue.toLocaleString()}
        </Typography>
      ),
    },
    {
      id: 'subscription' as keyof Organization,
      label: t('organizations.subscription'),
      render: (row: Organization) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {row.subscription.plan}
          </Typography>
          <Chip
            size="small"
            label={row.subscription.status}
            color={getStatusColor(row.subscription.status) as any}
            variant="outlined"
          />
        </Box>
      ),
    },
    {
      id: 'actions' as keyof Organization,
      label: t('common.actions'),
      render: (row: Organization) => (
        <IconButton
          size="small"
          onClick={(e) => handleActionClick(e, row)}
        >
          <MoreVert />
        </IconButton>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('platform.organizations.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('platform.organizations.description')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleDialogOpen('create')}
        >
          {t('organizations.create')}
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('organizations.stats.total')}
            value={stats?.totalOrganizations || 0}
            icon={<Business />}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('organizations.stats.active')}
            value={stats?.activeOrganizations || 0}
            icon={<People />}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('organizations.stats.suspended')}
            value={stats?.suspendedOrganizations || 0}
            icon={<Block />}
            color="error"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('organizations.stats.revenue')}
            value={`$${(stats?.totalRevenue || 0).toLocaleString()}`}
            icon={<TrendingUp />}
            color="info"
          />
        </Grid>
      </Grid>

      {/* Organizations Table */}
      <Card>
        <CardContent>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">{t('organizations.list')}</Typography>
            <Box sx={{ width: 300 }}>
              <SearchBar
                value={searchQuery}
                onSearch={handleSearch}
                placeholder={t('organizations.search')}
                size="small"
                fullWidth={false}
              />
            </Box>
          </Box>
          
          <DataTable
            data={organizations || []}
            columns={columns}
            loading={isLoading}
            pagination={{
              page: 0,
              rowsPerPage: 10,
              total: organizations?.length || 0,
              onPageChange: () => {},
              onRowsPerPageChange: () => {}
            }}
          />
        </CardContent>
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={handleActionClose}
      >
        <MenuItem onClick={() => handleDialogOpen('view', selectedOrg!)}>
          <Visibility sx={{ mr: 1 }} />
          {t('common.view')}
        </MenuItem>
        <MenuItem onClick={() => handleDialogOpen('edit', selectedOrg!)}>
          <Edit sx={{ mr: 1 }} />
          {t('common.edit')}
        </MenuItem>
        <MenuItem onClick={handleActionClose}>
          <Delete sx={{ mr: 1 }} />
          {t('common.delete')}
        </MenuItem>
      </Menu>

      {/* Organization Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {dialogType === 'create' && t('organizations.create')}
          {dialogType === 'edit' && t('organizations.edit')}
          {dialogType === 'view' && t('organizations.view')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t('organizations.name')}
                  value={selectedOrg?.name || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>{t('organizations.type')}</InputLabel>
                  <Select
                    value={selectedOrg?.type || 'agency'}
                    label={t('organizations.type')}
                    disabled={dialogType === 'view'}
                  >
                    <MenuItem value="agency">Agency</MenuItem>
                    <MenuItem value="enterprise">Enterprise</MenuItem>
                    <MenuItem value="startup">Startup</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t('organizations.email')}
                  value={selectedOrg?.email || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t('organizations.phone')}
                  value={selectedOrg?.phone || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label={t('organizations.website')}
                  value={selectedOrg?.website || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label={t('organizations.address')}
                  value={selectedOrg?.address || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>
            {t('common.cancel')}
          </Button>
          {dialogType !== 'view' && (
            <Button variant="contained" onClick={handleDialogClose}>
              {dialogType === 'create' ? t('common.create') : t('common.save')}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Organizations;
