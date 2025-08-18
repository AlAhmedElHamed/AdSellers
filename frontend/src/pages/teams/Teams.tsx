import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
  CircularProgress,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Edit,
  Delete,
  Group,
  Business,
  PersonAdd,
  Refresh,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../services/api';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatsCard from '../../components/common/StatsCard';

const Teams: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);


  // Fetch teams
  const {
    data: teamsData,
    isLoading,
  } = useQuery({
    queryKey: ['teamMembers', searchTerm, filterRole, page, rowsPerPage],
    queryFn: () =>
      apiClient.get('/agency/team', {
        params: {
          search: searchTerm,
          role: filterRole,
          page: page + 1,
          limit: rowsPerPage,
        },
      }).then(res => res.data),
  });

  const teamMembers = teamsData?.data?.teamMembers || [];
  const totalMembers = teamsData?.data?.pagination?.total || 0;

  // Stats data
  const statsData = [
    {
      title: 'Total Members',
      value: totalMembers.toString(),
      icon: <Group />,
      color: 'primary' as const,
    },
    {
      title: 'Media Buyers',
      value: teamMembers.filter((m: any) => m.role === 'mediabuyer').length.toString(),
      icon: <Business />,
      color: 'success' as const,
    },
    {
      title: 'Active Members',
      value: teamMembers.filter((m: any) => m.status !== 'INACTIVE').length.toString(),
      icon: <PersonAdd />,
      color: 'info' as const,
    },
  ];

  const columns = [
    {
      id: 'user',
      label: 'Team Member',
      render: (_value: any, row: any) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
            {row.user?.name?.charAt(0) || '?'}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {row.user?.name || 'Unknown'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.user?.email || ''}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'role',
      label: 'Role',
      render: (_value: any, row: any) => (
        <Chip
          label={row?.role || 'Member'}
          color={'primary'}
          size="small"
        />
      ),
    },
    {
      id: 'team',
      label: 'Team',
      render: (_value: any, row: any) => (
        <Typography variant="body2">
          {row.team?.name || 'Unknown Team'}
        </Typography>
      ),
    },
    {
      id: 'campaigns',
      label: 'Active Campaigns',
      render: (_value: any, row: any) => (
        <Typography variant="body2">
          {row?.activeCampaigns || 0}
        </Typography>
      ),
    },
    {
      id: 'actions',
      label: 'Actions',
      render: (_value: any, _row: any) => (
        <IconButton
          onClick={(e) => {
            setAnchorEl(e.currentTarget);
          }}
        >
          <MoreVert />
        </IconButton>
      ),
    },
  ];

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Team Members
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage your agency team members
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => {/* TODO: Implement add member dialog */}}
        >
          Add Member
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
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <SearchBar
                value={searchTerm}
                onSearch={setSearchTerm}
                placeholder="Search team members..."
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select
                  value={filterRole}
                  onChange={(e: SelectChangeEvent) => setFilterRole(e.target.value)}
                  label="Role"
                >
                  <MenuItem value="">All Roles</MenuItem>
                  <MenuItem value="mediabuyer">Media Buyer</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                  <MenuItem value="manager">Manager</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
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

      {/* Team Members Table */}
      <Card>
        <DataTable
          data={teamMembers}
          columns={columns}
          loading={isLoading}
          pagination={{
            page,
            rowsPerPage,
            total: totalMembers,
            onPageChange: setPage,
            onRowsPerPageChange: setRowsPerPage,
          }}
          selectable
          onSelectionChange={() => {/* TODO: Implement bulk actions */}}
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
            setAnchorEl(null);
            // TODO: Implement edit member dialog
          }}
        >
          <Edit sx={{ mr: 1 }} /> Edit Member
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            // TODO: Implement remove member confirmation
          }}
          sx={{ color: 'error.main' }}
        >
          <Delete sx={{ mr: 1 }} /> Remove Member
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Teams;