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
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Switch,
  Accordion,
  AccordionSummary,
  AccordionDetails,

} from '@mui/material';
import {
  Add,
  MoreVert,
  Edit,
  Delete,
  Security,
  AdminPanelSettings,
  People,
  Business,
  Support,
  ExpandMore,
  Visibility,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import DataTable from '../../../components/common/DataTable';
import SearchBar from '../../../components/common/SearchBar';
import StatsCard from '../../../components/common/StatsCard';

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
  resource: string;
  action: string;
}

interface Role {
  id: string;
  name: string;
  displayName: string;
  description: string;
  level: number;
  isSystem: boolean;
  userCount: number;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

interface RoleStats {
  totalRoles: number;
  systemRoles: number;
  customRoles: number;
  totalPermissions: number;
  permissionsByCategory: Record<string, number>;
}

const RolesPermissions: React.FC = () => {
  const { t } = useTranslation();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // Fetch roles stats
  const { data: stats } = useQuery({
    queryKey: ['roles-stats'],
    queryFn: async (): Promise<RoleStats> => {
      const response = await fetch('/api/v1/superadmin/platform-management/roles/stats', {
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

  // Fetch roles list
  const { data: roles, isLoading } = useQuery({
    queryKey: ['roles', searchQuery],
    queryFn: async (): Promise<Role[]> => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`/api/v1/superadmin/platform-management/roles?${params}`, {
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

  // Fetch all permissions
  const { data: allPermissions } = useQuery({
    queryKey: ['permissions'],
    queryFn: async (): Promise<Permission[]> => {
      const response = await fetch('/api/v1/superadmin/platform-management/permissions', {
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
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleActionClick = (event: React.MouseEvent<HTMLElement>, role: Role) => {
    event.stopPropagation();
    setSelectedRole(role);
    setActionMenuAnchor(event.currentTarget);
  };

  const handleActionClose = () => {
    setActionMenuAnchor(null);
    setSelectedRole(null);
  };

  const handleDialogOpen = (type: 'create' | 'edit' | 'view', role?: Role) => {
    setDialogType(type);
    setSelectedRole(role || null);
    setSelectedPermissions(role?.permissions.map(p => p.id) || []);
    setDialogOpen(true);
    handleActionClose();
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedRole(null);
    setSelectedPermissions([]);
  };

  const handlePermissionToggle = (permissionId: string) => {
    setSelectedPermissions(prev =>
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const getRoleIcon = (roleName: string) => {
    switch (roleName.toLowerCase()) {
      case 'super_admin':
        return <AdminPanelSettings color="error" />;
      case 'admin':
        return <Security color="warning" />;
      case 'tech_support':
        return <Support color="info" />;
      case 'agency':
        return <Business color="primary" />;
      case 'media_buyer':
        return <People color="secondary" />;
      default:
        return <Security />;
    }
  };

  const getRoleColor = (roleName: string) => {
    switch (roleName.toLowerCase()) {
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

  const groupPermissionsByCategory = (permissions: Permission[]) => {
    return permissions.reduce((acc, permission) => {
      if (!acc[permission.category]) {
        acc[permission.category] = [];
      }
      acc[permission.category].push(permission);
      return acc;
    }, {} as Record<string, Permission[]>);
  };

  const columns = [
    {
      id: 'name' as keyof Role,
      label: t('roles.name'),
      render: (row: Role) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {getRoleIcon(row.name)}
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {row.displayName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.description}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'level' as keyof Role,
      label: t('roles.level'),
      render: (row: Role) => (
        <Chip
          size="small"
          label={`Level ${row.level}`}
          color={getRoleColor(row.name) as any}
          variant="outlined"
        />
      ),
    },
    {
      id: 'isSystem' as keyof Role,
      label: t('roles.type'),
      render: (row: Role) => (
        <Chip
          size="small"
          label={row.isSystem ? t('roles.system') : t('roles.custom')}
          color={row.isSystem ? 'default' : 'primary'}
          variant={row.isSystem ? 'filled' : 'outlined'}
        />
      ),
    },
    {
      id: 'userCount' as keyof Role,
      label: t('roles.users'),
      render: (row: Role) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <People fontSize="small" color="action" />
          <Typography variant="body2">{row.userCount}</Typography>
        </Box>
      ),
    },
    {
      id: 'permissions' as keyof Role,
      label: t('roles.permissions'),
      render: (row: Role) => (
        <Typography variant="body2">
          {row.permissions.length} {t('roles.permissionsCount')}
        </Typography>
      ),
    },
    {
      id: 'updatedAt' as keyof Role,
      label: t('roles.lastModified'),
      render: (row: Role) => (
        <Typography variant="body2" color="text.secondary">
          {new Date(row.updatedAt).toLocaleDateString()}
        </Typography>
      ),
    },
    {
      id: 'actions' as keyof Role,
      label: t('common.actions'),
      render: (row: Role) => (
        <IconButton
          size="small"
          onClick={(e) => handleActionClick(e, row)}
          disabled={row.isSystem}
        >
          <MoreVert />
        </IconButton>
      ),
    },
  ];

  const permissionCategories = allPermissions ? groupPermissionsByCategory(allPermissions) : {};

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('platform.roles.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {t('platform.roles.description')}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleDialogOpen('create')}
        >
          {t('roles.create')}
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('roles.stats.total')}
            value={stats?.totalRoles || 0}
            icon={<Security />}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('roles.stats.system')}
            value={stats?.systemRoles || 0}
            icon={<AdminPanelSettings />}
            color="info"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('roles.stats.custom')}
            value={stats?.customRoles || 0}
            icon={<People />}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard
            title={t('roles.stats.permissions')}
            value={stats?.totalPermissions || 0}
            icon={<Security />}
            color="success"
          />
        </Grid>
      </Grid>

      {/* Roles Table */}
      <Card>
        <CardContent>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">{t('roles.list')}</Typography>
            <Box sx={{ width: 300 }}>
              <SearchBar
                value={searchQuery}
                onSearch={handleSearch}
                placeholder={t('roles.search')}
                size="small"
                fullWidth={false}
              />
            </Box>
          </Box>
          
          <DataTable
            data={roles || []}
            columns={columns}
            loading={isLoading}
            pagination={{
              page: 0,
              rowsPerPage: 10,
              total: roles?.length || 0,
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
        <MenuItem onClick={() => handleDialogOpen('view', selectedRole!)}>
          <Visibility sx={{ mr: 1 }} />
          {t('common.view')}
        </MenuItem>
        <MenuItem onClick={() => handleDialogOpen('edit', selectedRole!)}>
          <Edit sx={{ mr: 1 }} />
          {t('common.edit')}
        </MenuItem>
        <MenuItem onClick={handleActionClose}>
          <Delete sx={{ mr: 1 }} />
          {t('common.delete')}
        </MenuItem>
      </Menu>

      {/* Role Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          {dialogType === 'create' && t('roles.create')}
          {dialogType === 'edit' && t('roles.edit')}
          {dialogType === 'view' && t('roles.view')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label={t('roles.displayName')}
                  value={selectedRole?.displayName || ''}
                  disabled={dialogType === 'view'}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label={t('roles.description')}
                  multiline
                  rows={3}
                  value={selectedRole?.description || ''}
                  disabled={dialogType === 'view'}
                  sx={{ mb: 2 }}
                />
                <FormControl fullWidth>
                  <InputLabel>{t('roles.level')}</InputLabel>
                  <Select
                    value={selectedRole?.level || 1}
                    label={t('roles.level')}
                    disabled={dialogType === 'view'}
                  >
                    <MenuItem value={1}>Level 1 (Basic)</MenuItem>
                    <MenuItem value={2}>Level 2 (Intermediate)</MenuItem>
                    <MenuItem value={3}>Level 3 (Advanced)</MenuItem>
                    <MenuItem value={4}>Level 4 (Admin)</MenuItem>
                    <MenuItem value={5}>Level 5 (Super Admin)</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="h6" gutterBottom>
                  {t('roles.permissions')}
                </Typography>
                <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                  {Object.entries(permissionCategories).map(([category, permissions]) => (
                    <Accordion key={category} defaultExpanded>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle2" sx={{ textTransform: 'capitalize' }}>
                          {category} ({permissions.length})
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <List dense>
                          {permissions.map((permission) => (
                            <ListItem key={permission.id} divider>
                              <ListItemText
                                primary={permission.name}
                                secondary={permission.description}
                              />
                              <ListItemSecondaryAction>
                                <Switch
                                  checked={selectedPermissions.includes(permission.id)}
                                  onChange={() => handlePermissionToggle(permission.id)}
                                  disabled={dialogType === 'view'}
                                />
                              </ListItemSecondaryAction>
                            </ListItem>
                          ))}
                        </List>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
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

export default RolesPermissions;
