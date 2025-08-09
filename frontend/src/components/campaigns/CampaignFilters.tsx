import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  Collapse,
  IconButton,
  Grid,
  Autocomplete,
  Slider,
  Switch,
  FormControlLabel,
  Divider,
  Stack,
} from '@mui/material';
import {
  FilterList as FilterIcon,
  Clear as ClearIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { CampaignFilters as CampaignFiltersType, CampaignStatus, CampaignPlatform, CampaignObjective } from '../../types/campaign';

interface CampaignFiltersProps {
  filters: CampaignFiltersType;
  onFiltersChange: (filters: CampaignFiltersType) => void;
  onClearFilters: () => void;
  teams?: string[];
  users?: string[];
  tags?: string[];
}

const statusOptions: { value: CampaignStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'draft', label: 'Draft' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const platformOptions: { value: CampaignPlatform; label: string; icon: string }[] = [
  { value: 'meta', label: 'Meta (Facebook/Instagram)', icon: '📘' },
  { value: 'tiktok', label: 'TikTok', icon: '🎵' },
  { value: 'snapchat', label: 'Snapchat', icon: '👻' },
  { value: 'google', label: 'Google Ads', icon: '🔍' },
  { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
];

const objectiveOptions: { value: CampaignObjective; label: string }[] = [
  { value: 'brand_awareness', label: 'Brand Awareness' },
  { value: 'website_traffic', label: 'Website Traffic' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'lead_generation', label: 'Lead Generation' },
  { value: 'sales_conversions', label: 'Sales & Conversions' },
  { value: 'app_installs', label: 'App Installs' },
];

const performanceMetrics = [
  { key: 'impressions', label: 'Impressions' },
  { key: 'clicks', label: 'Clicks' },
  { key: 'spend', label: 'Spend' },
  { key: 'conversions', label: 'Conversions' },
];

export const CampaignFilters: React.FC<CampaignFiltersProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
  teams = [],
  users = [],
  tags = [],
}) => {
  const [expanded, setExpanded] = useState(false);
  const [budgetRange, setBudgetRange] = useState<[number, number]>([0, 100000]);
  const [performanceFilters, setPerformanceFilters] = useState({
    minImpressions: '',
    maxImpressions: '',
    minClicks: '',
    maxClicks: '',
    minSpend: '',
    maxSpend: '',
    minConversions: '',
    maxConversions: '',
  });

  const updateFilters = (updates: Partial<CampaignFiltersType>) => {
    onFiltersChange({ ...filters, ...updates });
  };

  const handleBudgetRangeChange = (event: Event, newValue: number | number[]) => {
    const range = newValue as [number, number];
    setBudgetRange(range);
    updateFilters({
      minBudget: range[0],
      maxBudget: range[1],
    });
  };

  const handlePerformanceFilterChange = (key: string, value: string) => {
    setPerformanceFilters(prev => ({ ...prev, [key]: value }));
    
    // Convert to number and update filters
    const numValue = value ? parseFloat(value) : undefined;
    const filterKey = key.replace('min', '').replace('max', '').toLowerCase();
    const isMin = key.startsWith('min');
    
    updateFilters({
      [`${isMin ? 'min' : 'max'}${filterKey.charAt(0).toUpperCase() + filterKey.slice(1)}`]: numValue,
    } as any);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.status?.length) count++;
    if (filters.platform?.length) count++;
    if (filters.objective?.length) count++;
    if (filters.team?.length) count++;
    if (filters.assignedTo?.length) count++;
    if (filters.tags?.length) count++;
    if (filters.startDateFrom || filters.startDateTo) count++;
    if (filters.endDateFrom || filters.endDateTo) count++;
    if (filters.minBudget || filters.maxBudget) count++;
    if (filters.minImpressions || filters.maxImpressions || 
        filters.minClicks || filters.maxClicks ||
        filters.minSpend || filters.maxSpend ||
        filters.minConversions || filters.maxConversions) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Paper sx={{ p: 2, mb: 2 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <FilterIcon sx={{ mr: 1 }} />
            <Typography variant="h6">Filters</Typography>
            {activeFiltersCount > 0 && (
              <Chip 
                label={activeFiltersCount} 
                size="small" 
                color="primary" 
                sx={{ ml: 1 }}
              />
            )}
          </Box>
          <Box>
            <Button
              size="small"
              onClick={onClearFilters}
              startIcon={<ClearIcon />}
              disabled={activeFiltersCount === 0}
            >
              Clear All
            </Button>
            <IconButton onClick={() => setExpanded(!expanded)}>
              {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Box>
        </Box>

        {/* Search */}
        <TextField
          fullWidth
          placeholder="Search campaigns..."
          value={filters.search || ''}
          onChange={(e) => updateFilters({ search: e.target.value })}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
          }}
          sx={{ mb: 2 }}
        />

        {/* Basic Filters */}
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                multiple
                value={filters.status || []}
                onChange={(e) => updateFilters({ status: e.target.value as CampaignStatus[] })}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip 
                        key={value} 
                        label={statusOptions.find(s => s.value === value)?.label} 
                        size="small" 
                      />
                    ))}
                  </Box>
                )}
              >
                {statusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Platform</InputLabel>
              <Select
                multiple
                value={filters.platform || []}
                onChange={(e) => updateFilters({ platform: e.target.value as CampaignPlatform[] })}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => {
                      const platform = platformOptions.find(p => p.value === value);
                      return (
                        <Chip 
                          key={value} 
                          label={`${platform?.icon} ${platform?.label}`}
                          size="small" 
                        />
                      );
                    })}
                  </Box>
                )}
              >
                {platformOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ marginRight: 8 }}>{option.icon}</span>
                      {option.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Objective</InputLabel>
              <Select
                multiple
                value={filters.objective || []}
                onChange={(e) => updateFilters({ objective: e.target.value as CampaignObjective[] })}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip 
                        key={value} 
                        label={objectiveOptions.find(o => o.value === value)?.label} 
                        size="small" 
                      />
                    ))}
                  </Box>
                )}
              >
                {objectiveOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              multiple
              size="small"
              options={teams}
              value={filters.team || []}
              onChange={(_, value) => updateFilters({ team: value })}
              renderInput={(params) => (
                <TextField {...params} label="Team" />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    variant="outlined"
                    label={option}
                    size="small"
                    {...getTagProps({ index })}
                  />
                ))
              }
            />
          </Grid>
        </Grid>

        {/* Advanced Filters */}
        <Collapse in={expanded}>
          <Divider sx={{ mb: 2 }} />
          
          <Typography variant="subtitle2" gutterBottom>
            Advanced Filters
          </Typography>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            {/* Assigned Users */}
            <Grid item xs={12} sm={6}>
              <Autocomplete
                multiple
                size="small"
                options={users}
                value={filters.assignedTo || []}
                onChange={(_, value) => updateFilters({ assignedTo: value })}
                renderInput={(params) => (
                  <TextField {...params} label="Assigned To" />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option}
                      size="small"
                      {...getTagProps({ index })}
                    />
                  ))
                }
              />
            </Grid>

            {/* Tags */}
            <Grid item xs={12} sm={6}>
              <Autocomplete
                multiple
                size="small"
                options={tags}
                value={filters.tags || []}
                onChange={(_, value) => updateFilters({ tags: value })}
                renderInput={(params) => (
                  <TextField {...params} label="Tags" />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option}
                      size="small"
                      {...getTagProps({ index })}
                    />
                  ))
                }
              />
            </Grid>
          </Grid>

          {/* Date Filters */}
          <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
            Date Range
          </Typography>
          
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} md={3}>
              <DatePicker
                label="Start Date From"
                value={filters.startDateFrom || null}
                onChange={(date) => updateFilters({ startDateFrom: date })}
                slotProps={{ textField: { size: 'small', fullWidth: true } }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <DatePicker
                label="Start Date To"
                value={filters.startDateTo || null}
                onChange={(date) => updateFilters({ startDateTo: date })}
                slotProps={{ textField: { size: 'small', fullWidth: true } }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <DatePicker
                label="End Date From"
                value={filters.endDateFrom || null}
                onChange={(date) => updateFilters({ endDateFrom: date })}
                slotProps={{ textField: { size: 'small', fullWidth: true } }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <DatePicker
                label="End Date To"
                value={filters.endDateTo || null}
                onChange={(date) => updateFilters({ endDateTo: date })}
                slotProps={{ textField: { size: 'small', fullWidth: true } }}
              />
            </Grid>
          </Grid>

          {/* Budget Range */}
          <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
            Budget Range: ${budgetRange[0].toLocaleString()} - ${budgetRange[1].toLocaleString()}
          </Typography>
          
          <Box sx={{ px: 2, mb: 2 }}>
            <Slider
              value={budgetRange}
              onChange={handleBudgetRangeChange}
              valueLabelDisplay="auto"
              min={0}
              max={100000}
              step={1000}
              marks={[
                { value: 0, label: '$0' },
                { value: 25000, label: '$25K' },
                { value: 50000, label: '$50K' },
                { value: 75000, label: '$75K' },
                { value: 100000, label: '$100K+' },
              ]}
            />
          </Box>

          {/* Performance Metrics */}
          <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
            Performance Metrics
          </Typography>
          
          <Grid container spacing={2}>
            {performanceMetrics.map((metric) => (
              <Grid item xs={12} sm={6} md={3} key={metric.key}>
                <Stack spacing={1}>
                  <Typography variant="caption" color="text.secondary">
                    {metric.label}
                  </Typography>
                  <TextField
                    size="small"
                    label={`Min ${metric.label}`}
                    type="number"
                    value={performanceFilters[`min${metric.key.charAt(0).toUpperCase() + metric.key.slice(1)}` as keyof typeof performanceFilters]}
                    onChange={(e) => handlePerformanceFilterChange(`min${metric.key.charAt(0).toUpperCase() + metric.key.slice(1)}`, e.target.value)}
                  />
                  <TextField
                    size="small"
                    label={`Max ${metric.label}`}
                    type="number"
                    value={performanceFilters[`max${metric.key.charAt(0).toUpperCase() + metric.key.slice(1)}` as keyof typeof performanceFilters]}
                    onChange={(e) => handlePerformanceFilterChange(`max${metric.key.charAt(0).toUpperCase() + metric.key.slice(1)}`, e.target.value)}
                  />
                </Stack>
              </Grid>
            ))}
          </Grid>

          {/* Additional Options */}
          <Box sx={{ mt: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={filters.hasEndDate || false}
                  onChange={(e) => updateFilters({ hasEndDate: e.target.checked })}
                />
              }
              label="Has End Date"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={filters.isActive || false}
                  onChange={(e) => updateFilters({ isActive: e.target.checked })}
                />
              }
              label="Currently Active"
            />
          </Box>
        </Collapse>
      </Paper>
    </LocalizationProvider>
  );
};

export default CampaignFilters;