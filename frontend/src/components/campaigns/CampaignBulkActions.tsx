import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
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
  Chip,
  Alert,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Collapse,
  Stack,
} from '@mui/material';
import {
  MoreVert as MoreIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Edit as EditIcon,
  Archive as ArchiveIcon,
  Unarchive as UnarchiveIcon,
  Label as TagIcon,
  Person as PersonIcon,
  Group as TeamIcon,
  AttachMoney as BudgetIcon,
  Close as CloseIcon,
  Warning as WarningIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from '@mui/icons-material';
import { Campaign, CampaignStatus } from '../../types/campaign';

interface CampaignBulkActionsProps {
  selectedCampaigns: Campaign[];
  onClearSelection: () => void;
  onBulkStatusChange: (campaignIds: string[], status: CampaignStatus) => Promise<void>;
  onBulkDelete: (campaignIds: string[]) => Promise<void>;
  onBulkDuplicate: (campaignIds: string[]) => Promise<void>;
  onBulkEdit: (campaignIds: string[], updates: Partial<Campaign>) => Promise<void>;
  teams?: string[];
  users?: string[];
  availableTags?: string[];
}

type BulkAction = 
  | 'activate'
  | 'pause'
  | 'delete'
  | 'duplicate'
  | 'edit_team'
  | 'edit_assignee'
  | 'edit_tags'
  | 'edit_budget'
  | 'archive'
  | 'unarchive';

interface BulkOperationResult {
  success: string[];
  failed: { id: string; error: string }[];
}

export const CampaignBulkActions: React.FC<CampaignBulkActionsProps> = ({
  selectedCampaigns,
  onClearSelection,
  onBulkStatusChange,
  onBulkDelete,
  onBulkDuplicate,
  onBulkEdit,
  teams = [],
  users = [],
  availableTags = [],
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState<BulkAction | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BulkOperationResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  
  // Form states for different actions
  const [editForm, setEditForm] = useState({
    team: '',
    assignedTo: '',
    tags: [] as string[],
    budgetMultiplier: 1,
    budgetAmount: '',
  });

  const selectedIds = selectedCampaigns.map(c => c.id);
  const selectedCount = selectedCampaigns.length;

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleActionClick = (action: BulkAction) => {
    setCurrentAction(action);
    setAnchorEl(null);
    
    // For simple actions, execute immediately
    if (['activate', 'pause', 'delete', 'duplicate', 'archive', 'unarchive'].includes(action)) {
      handleExecuteAction(action);
    } else {
      // For complex actions, open dialog
      setDialogOpen(true);
    }
  };

  const handleExecuteAction = async (action: BulkAction) => {
    setLoading(true);
    setResult(null);
    
    try {
      switch (action) {
        case 'activate':
          await onBulkStatusChange(selectedIds, 'active');
          setResult({ success: selectedIds, failed: [] });
          break;
          
        case 'pause':
          await onBulkStatusChange(selectedIds, 'paused');
          setResult({ success: selectedIds, failed: [] });
          break;
          
        case 'delete':
          await onBulkDelete(selectedIds);
          setResult({ success: selectedIds, failed: [] });
          break;
          
        case 'duplicate':
          await onBulkDuplicate(selectedIds);
          setResult({ success: selectedIds, failed: [] });
          break;
          
        case 'edit_team':
          await onBulkEdit(selectedIds, { team: editForm.team });
          setResult({ success: selectedIds, failed: [] });
          break;
          
        case 'edit_assignee':
          await onBulkEdit(selectedIds, { assignedTo: editForm.assignedTo });
          setResult({ success: selectedIds, failed: [] });
          break;
          
        case 'edit_tags':
          await onBulkEdit(selectedIds, { tags: editForm.tags });
          setResult({ success: selectedIds, failed: [] });
          break;
          
        case 'edit_budget':
          const budgetUpdates: Partial<Campaign> = {};
          if (editForm.budgetAmount) {
            budgetUpdates.budget = parseFloat(editForm.budgetAmount);
          } else {
            // Apply multiplier to existing budgets
            budgetUpdates.budget = selectedCampaigns[0].budget * editForm.budgetMultiplier;
          }
          await onBulkEdit(selectedIds, budgetUpdates);
          setResult({ success: selectedIds, failed: [] });
          break;
      }
      
      setShowResult(true);
      setDialogOpen(false);
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        setShowResult(false);
        onClearSelection();
      }, 3000);
      
    } catch (error) {
      setResult({
        success: [],
        failed: selectedIds.map(id => ({ id, error: 'Operation failed' }))
      });
      setShowResult(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCurrentAction(null);
    setEditForm({
      team: '',
      assignedTo: '',
      tags: [],
      budgetMultiplier: 1,
      budgetAmount: '',
    });
  };

  const getActionTitle = (action: BulkAction) => {
    switch (action) {
      case 'edit_team': return 'Change Team';
      case 'edit_assignee': return 'Change Assignee';
      case 'edit_tags': return 'Update Tags';
      case 'edit_budget': return 'Update Budget';
      default: return 'Bulk Action';
    }
  };

  const canExecuteAction = (action: BulkAction) => {
    switch (action) {
      case 'edit_team': return editForm.team.length > 0;
      case 'edit_assignee': return editForm.assignedTo.length > 0;
      case 'edit_tags': return editForm.tags.length > 0;
      case 'edit_budget': return editForm.budgetAmount.length > 0 || editForm.budgetMultiplier !== 1;
      default: return true;
    }
  };

  const getStatusCounts = () => {
    const counts = selectedCampaigns.reduce((acc, campaign) => {
      acc[campaign.status] = (acc[campaign.status] || 0) + 1;
      return acc;
    }, {} as Record<CampaignStatus, number>);
    
    return counts;
  };

  const statusCounts = getStatusCounts();

  if (selectedCount === 0) {
    return null;
  }

  return (
    <>
      {/* Bulk Actions Bar */}
      <Paper 
        sx={{ 
          p: 2, 
          mb: 2, 
          bgcolor: 'primary.50',
          border: 1,
          borderColor: 'primary.200',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ mr: 2 }}>
              {selectedCount} campaign{selectedCount > 1 ? 's' : ''} selected
            </Typography>
            
            {/* Status breakdown */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              {Object.entries(statusCounts).map(([status, count]) => (
                <Chip
                  key={status}
                  label={`${count} ${status}`}
                  size="small"
                  variant="outlined"
                />
              ))}
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Quick Actions */}
            <Button
              size="small"
              startIcon={<PlayIcon />}
              onClick={() => handleActionClick('activate')}
              disabled={loading || !selectedCampaigns.some(c => c.status !== 'active')}
            >
              Activate
            </Button>
            
            <Button
              size="small"
              startIcon={<PauseIcon />}
              onClick={() => handleActionClick('pause')}
              disabled={loading || !selectedCampaigns.some(c => c.status === 'active')}
            >
              Pause
            </Button>
            
            <Button
              size="small"
              startIcon={<CopyIcon />}
              onClick={() => handleActionClick('duplicate')}
              disabled={loading}
            >
              Duplicate
            </Button>
            
            {/* More Actions Menu */}
            <IconButton onClick={handleMenuClick} disabled={loading}>
              <MoreIcon />
            </IconButton>
            
            <IconButton onClick={onClearSelection} disabled={loading}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
        
        {loading && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Processing {selectedCount} campaigns...
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Result Message */}
      <Collapse in={showResult && result !== null}>
        <Alert 
          severity={result?.failed.length === 0 ? 'success' : 'error'}
          sx={{ mb: 2 }}
          action={
            <IconButton size="small" onClick={() => setShowResult(false)}>
              <CloseIcon />
            </IconButton>
          }
        >
          {result?.failed.length === 0 ? (
            `Successfully processed ${result?.success.length} campaigns`
          ) : (
            `${result?.success.length} succeeded, ${result?.failed.length} failed`
          )}
        </Alert>
      </Collapse>

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleActionClick('edit_team')}>
          <TeamIcon sx={{ mr: 1 }} /> Change Team
        </MenuItem>
        <MenuItem onClick={() => handleActionClick('edit_assignee')}>
          <PersonIcon sx={{ mr: 1 }} /> Change Assignee
        </MenuItem>
        <MenuItem onClick={() => handleActionClick('edit_tags')}>
          <TagIcon sx={{ mr: 1 }} /> Update Tags
        </MenuItem>
        <MenuItem onClick={() => handleActionClick('edit_budget')}>
          <BudgetIcon sx={{ mr: 1 }} /> Update Budget
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleActionClick('archive')}>
          <ArchiveIcon sx={{ mr: 1 }} /> Archive
        </MenuItem>
        <MenuItem 
          onClick={() => handleActionClick('delete')}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Edit Dialog */}
      <Dialog 
        open={dialogOpen} 
        onClose={handleDialogClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {currentAction && getActionTitle(currentAction)}
          <Typography variant="body2" color="text.secondary">
            Updating {selectedCount} campaign{selectedCount > 1 ? 's' : ''}
          </Typography>
        </DialogTitle>
        
        <DialogContent>
          {currentAction === 'edit_team' && (
            <FormControl fullWidth sx={{ mt: 1 }}>
              <InputLabel>Team</InputLabel>
              <Select
                value={editForm.team}
                onChange={(e) => setEditForm(prev => ({ ...prev, team: e.target.value }))}
              >
                {teams.map((team) => (
                  <MenuItem key={team} value={team}>
                    {team}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          
          {currentAction === 'edit_assignee' && (
            <FormControl fullWidth sx={{ mt: 1 }}>
              <InputLabel>Assignee</InputLabel>
              <Select
                value={editForm.assignedTo}
                onChange={(e) => setEditForm(prev => ({ ...prev, assignedTo: e.target.value }))}
              >
                {users.map((user) => (
                  <MenuItem key={user} value={user}>
                    {user}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          
          {currentAction === 'edit_tags' && (
            <FormControl fullWidth sx={{ mt: 1 }}>
              <InputLabel>Tags</InputLabel>
              <Select
                multiple
                value={editForm.tags}
                onChange={(e) => setEditForm(prev => ({ ...prev, tags: e.target.value as string[] }))}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} size="small" />
                    ))}
                  </Box>
                )}
              >
                {availableTags.map((tag) => (
                  <MenuItem key={tag} value={tag}>
                    {tag}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          
          {currentAction === 'edit_budget' && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="New Budget Amount"
                type="number"
                value={editForm.budgetAmount}
                onChange={(e) => setEditForm(prev => ({ ...prev, budgetAmount: e.target.value }))}
                helperText="Leave empty to use multiplier instead"
              />
              
              <Typography variant="body2" color="text.secondary">
                Or multiply existing budgets by:
              </Typography>
              
              <Box sx={{ px: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Multiplier: {editForm.budgetMultiplier}x
                </Typography>
                <input
                  type="range"
                  min="0.1"
                  max="5"
                  step="0.1"
                  value={editForm.budgetMultiplier}
                  onChange={(e) => setEditForm(prev => ({ ...prev, budgetMultiplier: parseFloat(e.target.value) }))}
                  style={{ width: '100%' }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                  <Typography variant="caption">0.1x</Typography>
                  <Typography variant="caption">5x</Typography>
                </Box>
              </Box>
            </Stack>
          )}
          
          {/* Preview affected campaigns */}
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              Affected Campaigns:
            </Typography>
            <List dense sx={{ maxHeight: 200, overflow: 'auto' }}>
              {selectedCampaigns.slice(0, 10).map((campaign) => (
                <ListItem key={campaign.id}>
                  <ListItemText 
                    primary={campaign.name}
                    secondary={`${campaign.platform} • ${campaign.status}`}
                  />
                </ListItem>
              ))}
              {selectedCampaigns.length > 10 && (
                <ListItem>
                  <ListItemText 
                    primary={`... and ${selectedCampaigns.length - 10} more campaigns`}
                    sx={{ fontStyle: 'italic' }}
                  />
                </ListItem>
              )}
            </List>
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button 
            onClick={() => currentAction && handleExecuteAction(currentAction)}
            variant="contained"
            disabled={!currentAction || !canExecuteAction(currentAction) || loading}
          >
            {loading ? 'Processing...' : 'Apply Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CampaignBulkActions;