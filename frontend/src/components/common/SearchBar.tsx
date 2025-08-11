import React, { useState, useCallback, useEffect } from 'react';
import {
  TextField,
  InputAdornment,
  IconButton,
  Box,
  Chip,
  Autocomplete,
  Paper,
  Typography,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Search,
  Clear,
  FilterList,
  Close,
} from '@mui/icons-material';
import { debounce } from 'lodash';

export interface SearchFilter {
  id: string;
  label: string;
  value: string;
  color?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
}

export interface SearchSuggestion {
  id: string;
  label: string;
  category?: string;
  description?: string;
}

export interface SearchBarProps {
  value?: string;
  placeholder?: string;
  onSearch?: (query: string) => void;
  onFilterChange?: (filters: SearchFilter[]) => void;
  suggestions?: SearchSuggestion[];
  filters?: SearchFilter[];
  showFilters?: boolean;
  debounceMs?: number;
  size?: 'small' | 'medium';
  fullWidth?: boolean;
  variant?: 'outlined' | 'filled' | 'standard';
  loading?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  autoFocus?: boolean;
}

const defaultFilters: SearchFilter[] = [];
const defaultSuggestions: SearchSuggestion[] = [];

const SearchBar: React.FC<SearchBarProps> = ({
  value = '',
  placeholder = 'Search...',
  onSearch,
  onFilterChange,
  suggestions = defaultSuggestions,
  filters = defaultFilters,
  showFilters = false,
  debounceMs = 300,
  size = 'medium',
  fullWidth = true,
  variant = 'outlined',
  loading = false,
  disabled = false,
  clearable = true,
  autoFocus = false,
}) => {
  const theme = useTheme();
  const [searchValue, setSearchValue] = useState(value);
  const [activeFilters, setActiveFilters] = useState<SearchFilter[]>(filters);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      onSearch?.(query);
    }, debounceMs),
    [onSearch, debounceMs]
  );

  // Handle search input change
  const handleSearchChange = (newValue: string) => {
    setSearchValue(newValue);
    debouncedSearch(newValue);
  };

  // Handle filter addition
  const handleAddFilter = (filter: SearchFilter) => {
    const newFilters = [...activeFilters, filter];
    setActiveFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  // Handle filter removal
  const handleRemoveFilter = (filterId: string) => {
    const newFilters = activeFilters.filter(f => f.id !== filterId);
    setActiveFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  // Handle clear all
  const handleClear = () => {
    setSearchValue('');
    setActiveFilters([]);
    onSearch?.('');
    onFilterChange?.([]);
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    setSearchValue(suggestion.label);
    setShowSuggestions(false);
    onSearch?.(suggestion.label);
  };

  // Update internal state when external value changes
  useEffect(() => {
    if (value !== searchValue) {
      setSearchValue(value);
    }
  }, [value, searchValue]);

  // Update internal filters when external filters change
  useEffect(() => {
    if (JSON.stringify(filters) !== JSON.stringify(activeFilters)) {
      setActiveFilters(filters);
    }
  }, [filters, activeFilters]);

  // Group suggestions by category
  const groupedSuggestions = suggestions.reduce((acc, suggestion) => {
    const category = suggestion.category || 'General';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(suggestion);
    return acc;
  }, {} as Record<string, SearchSuggestion[]>);

  return (
    <Box sx={{ width: fullWidth ? '100%' : 'auto' }}>
      {/* Search Input */}
      <Autocomplete
        freeSolo
        options={suggestions}
        getOptionLabel={(option) => 
          typeof option === 'string' ? option : option.label
        }
        value={searchValue}
        onInputChange={(_, newValue) => handleSearchChange(newValue)}
        onChange={(_, newValue) => {
          if (typeof newValue === 'object' && newValue) {
            handleSuggestionSelect(newValue);
          }
        }}
        open={showSuggestions && suggestions.length > 0}
        onOpen={() => setShowSuggestions(true)}
        onClose={() => setShowSuggestions(false)}
        disabled={disabled}
        loading={loading}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={placeholder}
            variant={variant}
            size={size}
            fullWidth={fullWidth}
            autoFocus={autoFocus}
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  {loading && (
                    <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                      {/* Loading indicator handled by Autocomplete */}
                    </Box>
                  )}
                  {clearable && (searchValue || activeFilters.length > 0) && (
                    <IconButton
                      size="small"
                      onClick={handleClear}
                      disabled={disabled}
                    >
                      <Clear />
                    </IconButton>
                  )}
                  {showFilters && (
                    <IconButton
                      size="small"
                      disabled={disabled}
                    >
                      <FilterList />
                    </IconButton>
                  )}
                </InputAdornment>
              ),
            }}
          />
        )}
        renderOption={(props, option) => (
          <Box component="li" {...props}>
            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
              <Typography variant="body2">{option.label}</Typography>
              {option.description && (
                <Typography variant="caption" color="text.secondary">
                  {option.description}
                </Typography>
              )}
            </Box>
          </Box>
        )}
        PaperComponent={({ children, ...props }) => (
          <Paper {...props} sx={{ mt: 1 }}>
            {Object.entries(groupedSuggestions).map(([category, items], index) => (
              <Box key={category}>
                {index > 0 && <Divider />}
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ px: 2, py: 1, display: 'block', fontWeight: 'medium' }}
                >
                  {category}
                </Typography>
                {items.map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      px: 2,
                      py: 1,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: 'action.hover',
                      },
                    }}
                    onClick={() => handleSuggestionSelect(item)}
                  >
                    <Typography variant="body2">{item.label}</Typography>
                    {item.description && (
                      <Typography variant="caption" color="text.secondary">
                        {item.description}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            ))}
          </Paper>
        )}
      />

      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            mt: 1,
          }}
        >
          {activeFilters.map((filter) => (
            <Chip
              key={filter.id}
              label={`${filter.label}: ${filter.value}`}
              color={filter.color || 'default'}
              size={size}
              onDelete={() => handleRemoveFilter(filter.id)}
              deleteIcon={<Close />}
              disabled={disabled}
              sx={{
                '& .MuiChip-deleteIcon': {
                  fontSize: size === 'small' ? '16px' : '18px',
                },
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default SearchBar;