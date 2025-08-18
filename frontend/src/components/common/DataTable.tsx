import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Paper,
  Checkbox,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Box,
  Typography,
  Skeleton,
  Alert,
} from '@mui/material';
import {
  MoreVert,
  Edit,
  Delete,
  Visibility,
  FilterList,
} from '@mui/icons-material';
import { visuallyHidden } from '@mui/utils';

export interface Column<T = any> {
  id: keyof T;
  label: string;
  minWidth?: number;
  align?: 'right' | 'left' | 'center';
  sortable?: boolean;
  format?: (value: any, row: T) => React.ReactNode;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface TableAction<T = any> {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick: (row: T) => void;
  disabled?: (row: T) => boolean;
  hidden?: (row: T) => boolean;
}

interface DataTableProps<T = any> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  error?: string | null;
  selectable?: boolean;
  actions?: TableAction<T>[];
  onSelectionChange?: (selectedIds: string[]) => void;
  pagination?: {
    page: number;
    rowsPerPage: number;
    total: number;
    onPageChange: (page: number) => void;
    onRowsPerPageChange: (rowsPerPage: number) => void;
  };
  sorting?: {
    orderBy: keyof T;
    order: 'asc' | 'desc';
    onSort: (orderBy: keyof T, order: 'asc' | 'desc') => void;
  };
  emptyMessage?: string;
  getRowId?: (row: T) => string;
}

const DataTable = <T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  error = null,
  selectable = false,
  actions = [],
  onSelectionChange,
  pagination,
  sorting,
  emptyMessage = 'No data available',
  getRowId = (row) => row.id,
}: DataTableProps<T>) => {
  // Ensure data is always an array
  const safeData = Array.isArray(data) ? data : [];
  const [selected, setSelected] = useState<string[]>([]);
  const [actionAnchorEl, setActionAnchorEl] = useState<{
    element: HTMLElement;
    row: T;
  } | null>(null);

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = safeData.map(getRowId);
      setSelected(newSelected);
      onSelectionChange?.(newSelected);
    } else {
      setSelected([]);
      onSelectionChange?.([]);
    }
  };

  const handleClick = (id: string) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: string[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }

    setSelected(newSelected);
    onSelectionChange?.(newSelected);
  };

  const handleSort = (property: keyof T) => {
    if (!sorting) return;
    
    const isAsc = sorting.orderBy === property && sorting.order === 'asc';
    sorting.onSort(property, isAsc ? 'desc' : 'asc');
  };

  const handleActionClick = (event: React.MouseEvent<HTMLElement>, row: T) => {
    setActionAnchorEl({ element: event.currentTarget, row });
  };

  const handleActionClose = () => {
    setActionAnchorEl(null);
  };

  const isSelected = (id: string) => selected.indexOf(id) !== -1;

  const renderCell = (column: Column<T>, row: T) => {
    // Safety check: if row is undefined or null, return empty cell
    if (!row) {
      return '-';
    }
    
    const value = row[column.id];
    
    if (column.render) {
      try {
        return column.render(value, row);
      } catch (error) {
        console.warn('DataTable render error:', error);
        return '-';
      }
    }
    
    if (column.format) {
      try {
        return column.format(value, row);
      } catch (error) {
        console.warn('DataTable format error:', error);
        return '-';
      }
    }
    
    // Default rendering for common data types
    if (typeof value === 'boolean') {
      return (
        <Chip
          label={value ? 'Yes' : 'No'}
          color={value ? 'success' : 'default'}
          size="small"
        />
      );
    }
    
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    
    return value?.toString() || '-';
  };

  const LoadingSkeleton = () => (
    <TableBody>
      {Array.from({ length: pagination?.rowsPerPage || 10 }).map((_, index) => (
        <TableRow key={index}>
          {selectable && (
            <TableCell padding="checkbox">
              <Skeleton variant="rectangular" width={20} height={20} />
            </TableCell>
          )}
          {columns.map((column) => (
            <TableCell key={column.id as string}>
              <Skeleton variant="text" />
            </TableCell>
          ))}
          {actions.length > 0 && (
            <TableCell>
              <Skeleton variant="circular" width={24} height={24} />
            </TableCell>
          )}
        </TableRow>
      ))}
    </TableBody>
  );

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    color="primary"
                    indeterminate={selected.length > 0 && selected.length < safeData.length}
                    checked={safeData.length > 0 && selected.length === safeData.length}
                    onChange={handleSelectAllClick}
                    inputProps={{
                      'aria-label': 'select all items',
                    }}
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell
                  key={column.id as string}
                  align={column.align}
                  style={{ minWidth: column.minWidth }}
                  sortDirection={sorting?.orderBy === column.id ? sorting.order : false}
                >
                  {column.sortable && sorting ? (
                    <TableSortLabel
                      active={sorting.orderBy === column.id}
                      direction={sorting.orderBy === column.id ? sorting.order : 'asc'}
                      onClick={() => handleSort(column.id)}
                    >
                      {column.label}
                      {sorting.orderBy === column.id ? (
                        <Box component="span" sx={visuallyHidden}>
                          {sorting.order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                        </Box>
                      ) : null}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
              {actions.length > 0 && (
                <TableCell align="center" style={{ width: 60 }}>
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <TableBody>
              {safeData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={
                      columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0)
                    }
                    align="center"
                    sx={{ py: 8 }}
                  >
                    <Typography variant="body1" color="text.secondary">
                      {emptyMessage}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                safeData.map((row) => {
                  const rowId = getRowId(row);
                  const isItemSelected = isSelected(rowId);
                  const labelId = `enhanced-table-checkbox-${rowId}`;

                  return (
                    <TableRow
                      hover
                      onClick={selectable ? () => handleClick(rowId) : undefined}
                      role={selectable ? 'checkbox' : undefined}
                      aria-checked={selectable ? isItemSelected : undefined}
                      tabIndex={-1}
                      key={rowId}
                      selected={isItemSelected}
                      sx={{ cursor: selectable ? 'pointer' : 'default' }}
                    >
                      {selectable && (
                        <TableCell padding="checkbox">
                          <Checkbox
                            color="primary"
                            checked={isItemSelected}
                            inputProps={{
                              'aria-labelledby': labelId,
                            }}
                          />
                        </TableCell>
                      )}
                      {columns.map((column) => (
                        <TableCell key={column.id as string} align={column.align}>
                          {renderCell(column, row)}
                        </TableCell>
                      ))}
                      {actions.length > 0 && (
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleActionClick(e, row);
                            }}
                          >
                            <MoreVert />
                          </IconButton>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          )}
        </Table>
      </TableContainer>
      
      {pagination && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={pagination.total}
          rowsPerPage={pagination.rowsPerPage}
          page={pagination.page}
          onPageChange={(_, newPage) => pagination.onPageChange(newPage)}
          onRowsPerPageChange={(e) =>
            pagination.onRowsPerPageChange(parseInt(e.target.value, 10))
          }
        />
      )}

      {/* Actions Menu */}
      <Menu
        anchorEl={actionAnchorEl?.element}
        open={Boolean(actionAnchorEl)}
        onClose={handleActionClose}
        onClick={handleActionClose}
      >
        {actionAnchorEl &&
          actions
            .filter((action) => !action.hidden?.(actionAnchorEl.row))
            .map((action) => (
              <MenuItem
                key={action.id}
                onClick={() => action.onClick(actionAnchorEl.row)}
                disabled={action.disabled?.(actionAnchorEl.row)}
              >
                <ListItemIcon>{action.icon}</ListItemIcon>
                <ListItemText>{action.label}</ListItemText>
              </MenuItem>
            ))}
      </Menu>
    </Paper>
  );
};

export default DataTable;