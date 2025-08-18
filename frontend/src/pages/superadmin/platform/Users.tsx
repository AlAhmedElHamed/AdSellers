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
  Avatar,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {

  MoreVert,
  Edit,
  Delete,
  People,
  PersonAdd,
  Block,
  CheckCircle,
  Visibility,

} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import DataTable from '../../../components/common/DataTable';
import SearchBar from '../../../components/common/SearchBar';
import StatsCard from '../../../components/common/StatsCard';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'super_admin' | 'admin' | 'tech_support' | 'agency' | 'media_buyer';
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  avatar?: string;
  organizationId?: string;
  organizationName?: string;
  lastLogin?: string;
  createdAt: string;
  isVerified: boolean;
  permissions: string[];
}

interface UserStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  suspendedUsers: number;
  pendingUsers: number;
  usersByRole: {
    super_admin: number;
    admin: number;
    tech_support: number;
    agency: number;
    media_buyer: number;
  };
}

const Users: React.FC = () => {
  const { t } = useTranslation();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'create' | 'edit' | 'view'>('create');

  // Fetch users stats
  const { data: stats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: async (): Promise<UserStats> => {
      const response = await fetch('/api/v1/superadmin/platform-management/users/stats', {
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

  // Fetch users list
  const { data: users, isLoading } = useQuery({
    queryKey: ['platform-users', searchQuery, roleFilter, statusFilter],
    queryFn: async (): Promise<User[]> => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (roleFilter !== 'all') params.append('role', roleFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const response = await fetch(`/api/v1/superadmin/platform-management/users?${params}`, {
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

  const handleActionClick = (event: React.MouseEvent<HTMLElement>, user: User) => {
    event.stopPropagation();
    setSelectedUser(user);
    setActionMenuAnchor(event.currentTarget);
  };

  const handleActionClose = () => {
    setActionMenuAnchor(null);
    setSelectedUser(null);
  };

  const handleDialogOpen = (type: 'create' | 'edit' | 'view', user?: User) => {
    setDialogType(type);
    setSelectedUser(user || null);
    setDialogOpen(true);
    handleActionClose();
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedUser(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'default';
      case 'suspended':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'error';
      case 'admin':
        return 'warning';
      case 'tech_support':
        return 'info';
      case 'agency':
        return 'primary';
      case 'media_buyer':
        return 'secondary';
      default:
        return 'default';
    }
  };

  const formatRoleName = (role: string) => {
    return role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const columns = [
    {
      id: 'name' as keyof User,
      label: t('users.name'),
      render: (row: User) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={row.avatar}
            sx={{ width: 40, height: 40 }}
          >
            {`${row.firstName?.[0] || ''}${row.lastName?.[0] || ''}`}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {`${row.firstName || ''} ${row.lastName || ''}`.trim() || 'N/A'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.email}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'role' as keyof User,
      label: t('users.role'),
      render: (row: User) => (
        <Chip
          size="small"
          label={formatRoleName(row.role)}
          color={getRoleColor(row.role) as any}
          variant="outlined"
        />
      ),
    },
    {
      id: 'status' as keyof User,
      label: t('users.status'),
      render: (row: User) => (
        <Chip
          size="small"
          label={row.status}
          color={getStatusColor(row.status) as any}
          sx={{ textTransform: 'capitalize' }}
        />
      ),
    },
    {
      id: 'organizationName' as keyof User,
      label: t('users.organization'),
      render: (row: User) => (
        <Typography variant="body2">
          {row.organizationName || 'N/A'}
        </Typography>
      ),
    },
    {
      id: 'isVerified' as keyof User,
      label: t('users.verified'),
      render: (row: User) => (
        <Chip
          size="small"
          icon={row.isVerified ? <CheckCircle /> : <Block />}
          label={row.isVerified ? t('common.yes') : t('common.no')}
          color={row.isVerified ? 'success' : 'default'}
          variant="outlined"
        />
      ),
    },
    {
      id: 'lastLogin' as keyof User,
      label: t('users.lastLogin'),
      render: (row: User) => (
        <Typography variant="body2" color="text.secondary">
          {row.lastLogin ? new Date(row.lastLogin).toLocaleDateString() : 'Never'}
        </Typography>
      ),
    },
    {
      id: 'actions' as keyof User,
      label: t('common.actions'),
      render: (row: User) => (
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
            {t('platform.users.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('platform.users.description')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAdd />}
          onClick={() => handleDialogOpen('create')}
        >
          {t('users.create')}
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('users.stats.total')}
            value={stats?.totalUsers || 0}
            icon={<People />}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('users.stats.active')}
            value={stats?.activeUsers || 0}
            icon={<CheckCircle />}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('users.stats.suspended')}
            value={stats?.suspendedUsers || 0}
            icon={<Block />}
            color="error"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('users.stats.pending')}
            value={stats?.pendingUsers || 0}
            icon={<PersonAdd />}
            color="warning"
          />
        </Grid>
      </Grid>

      {/* Users Table */}
      <Card>
        <CardContent>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Typography variant="h6">{t('users.list')}</Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>{t('users.filterByRole')}</InputLabel>
                <Select
                  value={roleFilter}
                  label={t('users.filterByRole')}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <MenuItem value="all">{t('common.all')}</MenuItem>
                  <MenuItem value="super_admin">Super Admin</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="tech_support">Tech Support</MenuItem>
                  <MenuItem value="agency">Agency</MenuItem>
                  <MenuItem value="media_buyer">Media Buyer</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>{t('users.filterByStatus')}</InputLabel>
                <Select
                  value={statusFilter}
                  label={t('users.filterByStatus')}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">{t('common.all')}</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="suspended">Suspended</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                </Select>
              </FormControl>
              <Box sx={{ width: 300 }}>
                <SearchBar
                  value={searchQuery}
                  onSearch={handleSearch}
                  placeholder={t('users.search')}
                  size="small"
                  fullWidth={false}
                />
              </Box>
            </Box>
          </Box>
          
          <DataTable
            data={users || []}
            columns={columns}
            loading={isLoading}
            pagination={{
              page: 0,
              rowsPerPage: 10,
              total: users?.length || 0,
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
        <MenuItem onClick={() => handleDialogOpen('view', selectedUser!)}>
          <Visibility sx={{ mr: 1 }} />
          {t('common.view')}
        </MenuItem>
        <MenuItem onClick={() => handleDialogOpen('edit', selectedUser!)}>
          <Edit sx={{ mr: 1 }} />
          {t('common.edit')}
        </MenuItem>
        <MenuItem onClick={handleActionClose}>
          <Delete sx={{ mr: 1 }} />
          {t('common.delete')}
        </MenuItem>
      </Menu>

      {/* User Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {dialogType === 'create' && t('users.create')}
          {dialogType === 'edit' && t('users.edit')}
          {dialogType === 'view' && t('users.view')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t('users.firstName')}
                  value={selectedUser?.firstName || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t('users.lastName')}
                  value={selectedUser?.lastName || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t('users.email')}
                  value={selectedUser?.email || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t('users.phone')}
                  value={selectedUser?.phone || ''}
                  disabled={dialogType === 'view'}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>{t('users.role')}</InputLabel>
                  <Select
                    value={selectedUser?.role || 'media_buyer'}
                    label={t('users.role')}
                    disabled={dialogType === 'view'}
                  >
                    <MenuItem value="super_admin">Super Admin</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                    <MenuItem value="tech_support">Tech Support</MenuItem>
                    <MenuItem value="agency">Agency</MenuItem>
                    <MenuItem value="media_buyer">Media Buyer</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>{t('users.status')}</InputLabel>
                  <Select
                    value={selectedUser?.status || 'active'}
                    label={t('users.status')}
                    disabled={dialogType === 'view'}
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="suspended">Suspended</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={selectedUser?.isVerified || false}
                      disabled={dialogType === 'view'}
                    />
                  }
                  label={t('users.verified')}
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

export default Users;
