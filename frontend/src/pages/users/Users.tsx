import React, { useState } from 'react';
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
  Avatar,
  Grid,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Edit,
  Delete,
  Block,
  CheckCircle,
  PersonAdd,
  Refresh,
} from '@mui/icons-material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import StatsCard from '../../components/common/StatsCard';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'super_admin' | 'admin' | 'agency' | 'media_buyer' | 'tech_support';
  status: 'active' | 'pending' | 'banned';
}

const Users: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch users
  const {
    data: usersData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['users', searchTerm, filterRole, page, rowsPerPage],
    queryFn: () =>
      apiClient.get('/admin/users', {
        params: {
          search: searchTerm,
          role: filterRole,
          page: page + 1,
          limit: rowsPerPage,
        },
      }).then(res => res.data),
  });

  const users = usersData?.data?.users || [];
  const totalUsers = usersData?.data?.pagination?.totalUsers || 0;

  // Stats data
  const statsData = [
    {
      title: 'Total Users',
      value: totalUsers.toString(),
      icon: <PersonAdd />,
      color: 'primary' as const,
    },
    {
      title: 'Active Users',
      value: users.filter((u: User) => u.status === 'active').length.toString(),
      icon: <CheckCircle />,
      color: 'success' as const,
    },
    {
      title: 'Pending Users',
      value: users.filter((u: User) => u.status === 'pending').length.toString(),
      icon: <Block />,
      color: 'warning' as const,
    },
  ];

  const columns = [
    {
      id: 'name' as keyof User,
      label: 'Name',
      render: (_value: any, row: User) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar src={row.avatar} sx={{ width: 32, height: 32 }}>
            {row.name?.charAt(0) || '?'}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {row.name || 'Unknown User'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.email || 'No email'}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'role' as keyof User,
      label: 'Role',
      render: (_value: any, row: User) => (
        <Chip
          label={row.role || 'No role'}
          size="small"
          color={row.role === 'super_admin' ? 'error' : 'primary'}
        />
      ),
    },
    {
      id: 'status' as keyof User,
      label: 'Status',
      render: (_value: any, row: User) => (
        <Chip
          label={row.status || 'unknown'}
          size="small"
          color={row.status === 'active' ? 'success' : 'warning'}
        />
      ),
    },
    {
      id: 'actions' as keyof User,
      label: 'Actions',
      render: (_value: any, row: User) => (
        <IconButton
          onClick={(e) => {
            setSelectedUser(row);
            setAnchorEl(e.currentTarget);
          }}
          size="small"
        >
          <MoreVert />
        </IconButton>
      ),
    },
  ];

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          User Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Add User
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {statsData.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
            <StatsCard {...stat} />
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid size={{ xs: 12, sm: 12, md: 6, lg: 5 }}>
              <SearchBar
                value={searchTerm}
                onSearch={setSearchTerm}
                placeholder="Search users..."
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select
                  value={filterRole}
                  onChange={(e: SelectChangeEvent) => setFilterRole(e.target.value)}
                  label="Role"
                >
                  <MenuItem value="">All Roles</MenuItem>
                  <MenuItem value="super_admin">Super Admin</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="agency">Agency</MenuItem>
                  <MenuItem value="media_buyer">Media Buyer</MenuItem>
                  <MenuItem value="tech_support">Tech Support</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2 }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => {
                  setSearchTerm('');
                  setFilterRole('');
                }}
                fullWidth
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <DataTable
          columns={columns}
          data={users}
          pagination={{
            page,
            rowsPerPage,
            total: totalUsers,
            onPageChange: setPage,
            onRowsPerPageChange: setRowsPerPage,
          }}
          selectable
          onSelectionChange={setSelectedUsers}
        />
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem
          onClick={() => {
            setEditDialogOpen(true);
            setAnchorEl(null);
          }}
        >
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            // Handle delete
            setAnchorEl(null);
          }}
        >
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Users;