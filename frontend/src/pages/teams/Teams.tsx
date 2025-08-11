import React, { useState, useEffect } from 'react';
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
  AvatarGroup,
  Grid,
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
  Edit,
  Delete,
  Group,
  Business,
  PersonAdd,
  Refresh,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SearchBar from '../../components/common/SearchBar';
import StatsCard from '../../components/common/StatsCard';
import { apiClient } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { toast } from 'sonner';
import { Team } from '../../types/auth';

const Teams: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch teams
  const {
    data: teamsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['teams', searchTerm, filterStatus, page, rowsPerPage],
    queryFn: () =>
      apiClient.get('/teams', {
        params: {
          search: searchTerm,
          status: filterStatus,
          page: page + 1,
          limit: rowsPerPage,
        },
      }).then(res => res.data),
  });

  const teams = teamsData?.data || [];
  const totalTeams = teamsData?.total || 0;

  // Stats data
  const statsData = [
    {
      title: 'Total Teams',
      value: totalTeams.toString(),
      icon: <Group />,
      color: 'primary' as const,
    },
    {
      title: 'Active Teams',
      value: teams.filter((t: any) => t.status === 'active').length.toString(),
      icon: <Business />,
      color: 'success' as const,
    },
    {
      title: 'Total Members',
      value: teams.reduce((acc: number, team: any) => acc + (team.memberCount || 0), 0).toString(),
      icon: <PersonAdd />,
      color: 'info' as const,
    },
  ];

  const columns = [
    {
      id: 'name',
      label: 'Team Name',
      render: (row: any) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
            {row.name?.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight="medium">
              {row.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.description}
            </Typography>
          </Box>
        </Box>
      ),
    },
    {
      id: 'members',
      label: 'Members',
      render: (row: any) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AvatarGroup max={4} sx={{ '& .MuiAvatar-root': { width: 24, height: 24, fontSize: '0.75rem' } }}>
            {row.members?.map((member: any, index: number) => (
              <Avatar key={index} src={member.avatar}>
                {member.name?.charAt(0)}
              </Avatar>
            ))}
          </AvatarGroup>
          <Typography variant="body2" color="text.secondary">
            {row.memberCount || 0} members
          </Typography>
        </Box>
      ),
    },
    {
      id: 'status',
      label: 'Status',
      render: (row: any) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'active' ? 'success' : 'warning'}
        />
      ),
    },
    {
      id: 'campaigns',
      label: 'Campaigns',
      render: (row: any) => (
        <Typography variant="body2">
          {row.campaignCount || 0}
        </Typography>
      ),
    },
    {
      id: 'actions',
      label: 'Actions',
      render: (row: any) => (
        <IconButton
          onClick={(e) => {
            setAnchorEl(e.currentTarget);
            setSelectedTeam(row);
          }}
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
          Team Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Create Team
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {statsData.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <StatsCard {...stat} />
          </Grid>
        ))}
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search teams..."
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e: SelectChangeEvent) => setFilterStatus(e.target.value)}
                  label="Status"
                >
                  <MenuItem value="">All Status</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('');
                }}
                fullWidth
              >
                Reset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Teams Table */}
      <Card>
        <DataTable
          columns={columns}
          data={teams}
          pagination={{
            page,
            rowsPerPage,
            total: totalTeams,
            onPageChange: setPage,
            onRowsPerPageChange: setRowsPerPage,
          }}
          selectable
          onSelectionChange={setSelectedTeams}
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

export default Teams;