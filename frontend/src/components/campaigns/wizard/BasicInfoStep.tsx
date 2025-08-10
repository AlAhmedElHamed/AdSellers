import React from 'react';
import {
  Box,
  TextField,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  FormHelperText,
} from '@mui/material';
import { useFormContext, Controller } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../services/api';

interface Team {
  id: string;
  name: string;
  description?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
}

const COMMON_TAGS = [
  'Brand Awareness',
  'Lead Generation',
  'E-commerce',
  'App Install',
  'Retargeting',
  'Lookalike',
  'Video Campaign',
  'Mobile First',
  'Desktop',
  'Holiday Campaign',
  'Seasonal',
  'Product Launch',
  'Test Campaign',
];

export const BasicInfoStep: React.FC = () => {
  const {
    control,
    formState: { errors },
    watch,
  } = useFormContext();

  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: async () => {
      const response = await apiClient.get<Team[]>('/teams');
      return response.data;
    },
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await apiClient.get<User[]>('/users');
      return response.data;
    },
  });

  const selectedTeamId = watch('teamId');

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Basic Campaign Information
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Provide the essential details for your campaign.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Campaign Name"
                fullWidth
                required
                error={!!errors.name}
                helperText={errors.name?.message as string}
                placeholder="e.g., Summer Sale 2024 - Meta Ads"
              />
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Description"
                fullWidth
                multiline
                rows={3}
                error={!!errors.description}
                helperText={errors.description?.message as string}
                placeholder="Describe the campaign goals, target audience, and key messaging..."
              />
            )}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="teamId"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth required error={!!errors.teamId}>
                <InputLabel>Team</InputLabel>
                <Select
                  {...field}
                  label="Team"
                >
                  {teams.map((team) => (
                    <MenuItem key={team.id} value={team.id}>
                      {team.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.teamId && (
                  <FormHelperText>{errors.teamId.message as string}</FormHelperText>
                )}
              </FormControl>
            )}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <Controller
            name="assignedTo"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.assignedTo}>
                <InputLabel>Assigned To</InputLabel>
                <Select
                  {...field}
                  label="Assigned To"
                  disabled={!selectedTeamId}
                >
                  <MenuItem value="">
                    <em>Unassigned</em>
                  </MenuItem>
                  {users
                    .filter((user) => 
                      // Filter users by team if needed
                      true // For now, show all users
                    )
                    .map((user) => (
                      <MenuItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </MenuItem>
                    ))}
                </Select>
                {errors.assignedTo && (
                  <FormHelperText>{errors.assignedTo.message as string}</FormHelperText>
                )}
              </FormControl>
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="tags"
            control={control}
            render={({ field: { value = [], onChange } }) => (
              <FormControl fullWidth>
                <InputLabel>Tags</InputLabel>
                <Select
                  multiple
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  input={<OutlinedInput label="Tags" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {(selected as string[]).map((tag) => (
                        <Chip key={tag} label={tag} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {COMMON_TAGS.map((tag) => (
                    <MenuItem key={tag} value={tag}>
                      {tag}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  Select tags to help organize and categorize your campaign
                </FormHelperText>
              </FormControl>
            )}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default BasicInfoStep;