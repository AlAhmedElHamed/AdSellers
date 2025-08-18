import React, { useEffect } from 'react';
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
  Autocomplete,
  Alert,
  Paper,
  Button,
} from '@mui/material';
import { Lightbulb } from '@mui/icons-material';
import { useFormContext, Controller } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../services/api';
import { useCurrentUser } from '../../../hooks/useAuth';
import { ProjectService } from '../../../services/projectService';
import { toast } from 'sonner';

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

interface Project {
  id: string;
  name: string;
  industry?: string;
  status?: 'active' | 'inactive';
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
    setValue,
  } = useFormContext();

  const { data: currentUser } = useCurrentUser();

  const queryClient = useQueryClient();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await ProjectService.getProjects();
      return res.projects ?? [];
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: (projectData: { name: string }) => 
      ProjectService.createProject({
        name: projectData.name,
        description: `Campaign project: ${projectData.name}`,
        status: 'active' as const,
      }),
    onSuccess: (newProject) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      if (newProject && newProject.id) {
        setValue('projectId', newProject.id);
        toast.success(`Project "${newProject.name}" created successfully`);
      } else {
        console.error('Project created but response is missing project data:', newProject);
        toast.success('Project created successfully');
        // Refetch projects to get the latest list
        queryClient.refetchQueries({ queryKey: ['projects'] });
      }
    },
    onError: (error: any) => {
      console.error('Project creation error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create project';
      toast.error(errorMessage);
    },
  });

  // Get role-appropriate endpoint for users
  const getUsersEndpoint = () => {
    const role = currentUser?.role;
    switch (role) {
      case 'media_buyer':
        return '/mediabuyer/users';
      case 'agency':
        return '/agency/users';
      case 'admin':
        return '/admin/users';
      case 'super_admin':
        return '/superadmin/users';
      case 'tech_support':
        return '/techsupport/users';
      default:
        return '/admin/users'; // Default fallback
    }
  };

  // Get role-appropriate endpoint for teams
  const getTeamsEndpoint = () => {
    const role = currentUser?.role;
    switch (role) {
      case 'media_buyer':
        return '/mediabuyer/teams';
      case 'agency':
        return '/agency/teams';
      case 'admin':
        return '/admin/teams';
      case 'super_admin':
        return '/superadmin/teams';
      case 'tech_support':
        return '/techsupport/teams';
      default:
        return '/admin/teams'; // Default fallback
    }
  };

  const { data: users = [] } = useQuery({
    queryKey: ['users', currentUser?.role],
    queryFn: async () => {
      const response = await apiClient.get<{success: boolean, data: User[]}>(getUsersEndpoint());
      return response.data.data || [];
    },
    enabled: !!currentUser?.role,
  });

  const { data: teams = [] } = useQuery({
    queryKey: ['teams', currentUser?.role],
    queryFn: async () => {
      const response = await apiClient.get<{success: boolean, data: Team[]}>(getTeamsEndpoint());
      return response.data.data || [];
    },
    enabled: !!currentUser?.role,
  });

  // Set default assigned to current user
  useEffect(() => {
    if (currentUser && !watch('assignedTo')) {
      setValue('assignedTo', currentUser.id);
    }
  }, [currentUser, setValue, watch]);

  // Check if user is part of a team
  const isUserInTeam = teams.some(team => 
    users.some(user => user.id === currentUser?.id)
  );

  return (
    <Box sx={{ maxWidth: '100%' }}>
      {/* Step Title */}
      <Box sx={{ mb: 6 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 700, 
            color: '#2D3748',
            mb: 1,
            fontSize: '28px'
          }}
        >
          Campaign Details
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: 'grey.600',
            fontSize: '16px'
          }}
        >
          Let's start with the basic information about your campaign
        </Typography>
      </Box>
      
      {/* Campaign Information Section */}
      <Box sx={{ mb: 8 }}>
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 600, 
              color: '#2D3748',
              mb: 3,
              fontSize: '18px'
            }}
          >
            Campaign Information
          </Typography>
        </Box>
        
        <Grid container spacing={4}>
          <Grid item xs={12}>
            <Controller
              name="name"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <Box sx={{ mb: 4 }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontWeight: 500, 
                      color: '#2D3748',
                      mb: 1.5
                    }}
                  >
                    Campaign Name *
                  </Typography>
                  <TextField
                    {...field}
                    fullWidth
                    error={!!error}
                    helperText={error?.message}
                    placeholder="Enter a descriptive name for your campaign"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 3,
                        backgroundColor: 'white',
                        border: '2px solid #E2E8F0',
                        '&:hover': {
                          borderColor: '#CBD5E0',
                        },
                        '&.Mui-focused': {
                          borderColor: '#FF8A65',
                          backgroundColor: 'white',
                        },
                        '& fieldset': {
                          border: 'none',
                        },
                        height: '56px',
                      },
                      '& .MuiInputBase-input': {
                        fontSize: '16px',
                        padding: '16px 20px',
                      },
                    }}
                  />
                </Box>
              )}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Controller
              name="description"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <Box sx={{ mb: 4 }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontWeight: 500, 
                      color: '#2D3748',
                      mb: 1.5
                    }}
                  >
                    Description
                  </Typography>
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={4}
                    error={!!error}
                    helperText={error?.message}
                    placeholder="Describe your campaign objectives and target audience"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 3,
                        backgroundColor: 'white',
                        border: '2px solid #E2E8F0',
                        '&:hover': {
                          borderColor: '#CBD5E0',
                        },
                        '&.Mui-focused': {
                          borderColor: '#FF8A65',
                          backgroundColor: 'white',
                        },
                        '& fieldset': {
                          border: 'none',
                        },
                      },
                      '& .MuiInputBase-input': {
                        fontSize: '16px',
                        padding: '16px 20px',
                      },
                    }}
                  />
                </Box>
              )}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Project Assignment Section */}
      <Box>
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 600, 
              color: '#2D3748',
              mb: 3,
              fontSize: '18px'
            }}
          >
            Project Assignment
          </Typography>
        </Box>
        
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Controller
              name="projectId"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <Box sx={{ mb: 4 }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontWeight: 500, 
                      color: '#2D3748',
                      mb: 1.5
                    }}
                  >
                    Project/Client *
                  </Typography>
                  <Autocomplete
                    {...field}
                    options={Array.isArray(projects) ? projects : []}
                    getOptionLabel={(option) => {
                      if (typeof option === 'string') return option;
                      return option?.name || '';
                    }}
                    isOptionEqualToValue={(option, value) => {
                      if (!option || !value) return false;
                      return option.id === value.id;
                    }}
                    freeSolo
                    selectOnFocus
                    clearOnBlur
                    handleHomeEndKeys
                    filterOptions={(options, params) => {
                      const { inputValue } = params;
                      
                      // Filter existing projects that match the input
                      const filtered = options.filter(option => 
                        option.name.toLowerCase().includes(inputValue.toLowerCase())
                      );
                      
                      // Check for exact match (case insensitive)
                      const exactMatch = options.find(option => 
                        option.name.toLowerCase() === inputValue.toLowerCase()
                      );
                      
                      // Check for very similar match (fuzzy matching)
                      const similarMatch = options.find(option => {
                        const optionName = option.name.toLowerCase();
                        const input = inputValue.toLowerCase();
                        return optionName.includes(input) || input.includes(optionName);
                      });
                      
                      // Only show "Create new" option if:
                      // 1. Input is not empty
                      // 2. No exact match exists
                      // 3. Input is at least 3 characters long
                      // 4. No very similar match exists
                      if (inputValue.trim() !== '' && 
                          !exactMatch && 
                          inputValue.trim().length >= 3 && 
                          !similarMatch) {
                        filtered.push({
                          id: 'create-new',
                          name: `Create "${inputValue.trim()}"`,
                          isCreateOption: true,
                        } as any);
                      }
                      
                      return filtered;
                    }}
                    renderOption={(props, option: any) => {
                      const { key, ...otherProps } = props;
                      if (option.isCreateOption) {
                        return (
                          <Box
                            key={key}
                            component="li"
                            {...otherProps}
                            sx={{
                              backgroundColor: '#F7FAFC',
                              borderTop: '1px solid #E2E8F0',
                              fontStyle: 'italic',
                              color: '#4A5568',
                            }}
                          >
                            {option.name}
                          </Box>
                        );
                      }
                      return (
                        <Box key={key} component="li" {...otherProps}>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {option.name}
                            </Typography>
                            {option.description && (
                              <Typography variant="caption" sx={{ color: 'grey.600' }}>
                                {option.description}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      );
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        error={!!error}
                        helperText={error?.message || 'Search for existing project or type to create new one'}
                        placeholder="Search or enter project/client name"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 3,
                            backgroundColor: 'white',
                            border: '2px solid #E2E8F0',
                            '&:hover': {
                              borderColor: '#CBD5E0',
                            },
                            '&.Mui-focused': {
                              borderColor: '#FF8A65',
                              backgroundColor: 'white',
                            },
                            '& fieldset': {
                              border: 'none',
                            },
                            height: '56px',
                          },
                          '& .MuiInputBase-input': {
                            fontSize: '16px',
                            padding: '16px 20px !important',
                          },
                        }}
                      />
                    )}
                    onChange={(_, newValue) => {
                      if (newValue && typeof newValue === 'object' && (newValue as any).isCreateOption) {
                        const projectName = (newValue as any).name.replace('Create "', '').replace('"', '');
                        createProjectMutation.mutate({ name: projectName });
                      } else {
                        field.onChange(newValue);
                      }
                    }}
                    value={field.value || null}
                    loading={createProjectMutation.isPending}
                  />
                </Box>
              )}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Controller
              name="assignedTo"
              control={control}
              render={({ field, fieldState: { error } }) => {
                // Filter users to show only team members if user is in a team
                const availableUsers = currentUser?.teamId 
                  ? users.filter(user => user.teamId === currentUser.teamId)
                  : [currentUser].filter(Boolean);
                
                return (
                  <Box sx={{ mb: 4 }}>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        fontWeight: 500, 
                        color: '#2D3748',
                        mb: 1.5
                      }}
                    >
                      Assigned To *
                    </Typography>
                    <FormControl fullWidth error={!!error}>
                      <Select
                        {...field}
                        displayEmpty
                        sx={{
                          borderRadius: 3,
                          backgroundColor: 'white',
                          border: '2px solid #E2E8F0',
                          '&:hover': {
                            borderColor: '#CBD5E0',
                          },
                          '&.Mui-focused': {
                            borderColor: '#FF8A65',
                            backgroundColor: 'white',
                          },
                          '& fieldset': {
                            border: 'none',
                          },
                          height: '56px',
                          '& .MuiSelect-select': {
                            fontSize: '16px',
                            padding: '16px 20px',
                          },
                        }}
                      >
                        <MenuItem value="" disabled>
                          <Typography sx={{ color: 'grey.500' }}>Select assignee</Typography>
                        </MenuItem>
                        {availableUsers.map((user) => (
                          <MenuItem key={user.id} value={user.id}>
                            {user.name} {user.id === currentUser?.id && '(You)'}
                          </MenuItem>
                        ))}
                      </Select>
                      {error && <FormHelperText sx={{ mt: 1, fontSize: '14px' }}>{error.message}</FormHelperText>}
                    </FormControl>
                    {!currentUser?.teamId && (
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: '#718096',
                          mt: 1,
                          display: 'block'
                        }}
                      >
                        Join a team to assign campaigns to team members
                      </Typography>
                    )}
                  </Box>
                );
              }}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Controller
              name="tags"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <Box sx={{ mb: 4 }}>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      fontWeight: 500, 
                      color: '#2D3748',
                      mb: 1.5
                    }}
                  >
                    Tags
                  </Typography>
                  <FormControl fullWidth error={!!error}>
                    <Select
                      {...field}
                      multiple
                      value={field.value || []}
                      input={<OutlinedInput />}
                      displayEmpty
                      sx={{
                        borderRadius: 3,
                        backgroundColor: 'white',
                        border: '2px solid #E2E8F0',
                        '&:hover': {
                          borderColor: '#CBD5E0',
                        },
                        '&.Mui-focused': {
                          borderColor: '#FF8A65',
                          backgroundColor: 'white',
                        },
                        '& fieldset': {
                          border: 'none',
                        },
                        minHeight: '56px',
                        '& .MuiSelect-select': {
                          fontSize: '16px',
                          padding: '16px 20px',
                        },
                      }}
                      renderValue={(selected) => {
                        if ((selected as string[]).length === 0) {
                          return <Typography sx={{ color: 'grey.500' }}>Select tags for your campaign</Typography>;
                        }
                        return (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {(selected as string[]).map((value) => (
                              <Chip 
                                key={value} 
                                label={value} 
                                size="small" 
                                sx={{
                                  backgroundColor: '#FF8A65',
                                  color: 'white',
                                  '& .MuiChip-deleteIcon': {
                                    color: 'white',
                                  },
                                }}
                              />
                            ))}
                          </Box>
                        );
                      }}
                    >
                      {COMMON_TAGS.map((tag) => (
                        <MenuItem key={tag} value={tag}>
                          {tag}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText sx={{ mt: 1, fontSize: '14px' }}>
                      {error?.message || 'Select tags to help organize and categorize your campaign'}
                    </FormHelperText>
                  </FormControl>
                </Box>
              )}
            />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default BasicInfoStep;