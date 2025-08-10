import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Chip,
  Box,
  IconButton,
  Button,
  Menu,
  MenuItem,
  Avatar,
  LinearProgress,
  Tooltip,
  Stack,
  Divider,
} from '@mui/material';
import {
  MoreVert as MoreIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Visibility as ViewIcon,
  Schedule as ScheduleIcon,
  AttachMoney as MoneyIcon,
} from '@mui/icons-material';
import { format, differenceInDays, isAfter, isBefore } from 'date-fns';
import { Campaign, CampaignStatus } from '../../types/campaign';

interface CampaignCardProps {
  campaign: Campaign;
  onEdit?: (campaign: Campaign) => void;
  onDelete?: (campaign: Campaign) => void;
  onDuplicate?: (campaign: Campaign) => void;
  onStatusChange?: (campaign: Campaign, status: CampaignStatus) => void;
  onView?: (campaign: Campaign) => void;
}

const statusColors: Record<CampaignStatus, 'success' | 'warning' | 'error' | 'info' | 'default'> = {
  active: 'success',
  paused: 'warning',
  draft: 'info',
  completed: 'default',
  cancelled: 'error',
};

const platformIcons: Record<string, string> = {
  meta: '📘',
  tiktok: '🎵',
  snapchat: '👻',
  google: '🔍',
  linkedin: '💼',
};

const platformColors: Record<string, string> = {
  meta: '#1877F2',
  tiktok: '#000000',
  snapchat: '#FFFC00',
  google: '#4285F4',
  linkedin: '#0A66C2',
};

export const CampaignCard: React.FC<CampaignCardProps> = ({
  campaign,
  onEdit,
  onDelete,
  onDuplicate,
  onStatusChange,
  onView,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMenuAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  // Calculate campaign progress
  const getProgress = () => {
    if (!campaign.endDate) return null;
    
    const start = new Date(campaign.startDate);
    const end = new Date(campaign.endDate);
    const now = new Date();
    
    if (isBefore(now, start)) return 0;
    if (isAfter(now, end)) return 100;
    
    const totalDays = differenceInDays(end, start);
    const elapsedDays = differenceInDays(now, start);
    
    return Math.round((elapsedDays / totalDays) * 100);
  };

  // Calculate performance metrics
  const getPerformanceMetrics = () => {
    const performance = campaign.performance;
    if (!performance) return null;

    const ctr = performance.clicks && performance.impressions 
      ? (performance.clicks / performance.impressions) * 100 
      : 0;
    
    const cpc = performance.spend && performance.clicks
      ? performance.spend / performance.clicks
      : 0;
    
    const cpm = performance.spend && performance.impressions
      ? (performance.spend / performance.impressions) * 1000
      : 0;

    return { ctr, cpc, cpm };
  };

  // Get campaign status info
  const getStatusInfo = () => {
    const now = new Date();
    const start = new Date(campaign.startDate);
    const end = campaign.endDate ? new Date(campaign.endDate) : null;

    if (campaign.status === 'draft') {
      return { text: 'Draft', color: 'info' as const };
    }
    
    if (campaign.status === 'cancelled') {
      return { text: 'Cancelled', color: 'error' as const };
    }
    
    if (end && isAfter(now, end)) {
      return { text: 'Completed', color: 'default' as const };
    }
    
    if (isBefore(now, start)) {
      return { text: 'Scheduled', color: 'warning' as const };
    }
    
    return {
      text: campaign.status === 'active' ? 'Active' : 'Paused',
      color: statusColors[campaign.status],
    };
  };

  const progress = getProgress();
  const metrics = getPerformanceMetrics();
  const statusInfo = getStatusInfo();
  const daysRemaining = campaign.endDate 
    ? Math.max(0, differenceInDays(new Date(campaign.endDate), new Date()))
    : null;

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        '&:hover': {
          elevation: 4,
          transform: 'translateY(-2px)',
          transition: 'all 0.2s ease-in-out',
        },
      }}
    >
      {/* Platform indicator */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          bgcolor: platformColors[campaign.platform] || '#ccc',
        }}
      />

      <CardContent sx={{ flexGrow: 1, pb: 1 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flexGrow: 1, mr: 1 }}>
            <Typography variant="h6" component="h3" noWrap>
              {campaign.name}
            </Typography>
            {campaign.description && (
              <Typography 
                variant="body2" 
                color="text.secondary" 
                sx={{ 
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  mt: 0.5,
                }}
              >
                {campaign.description}
              </Typography>
            )}
          </Box>
          <IconButton size="small" onClick={handleMenuClick}>
            <MoreIcon />
          </IconButton>
        </Box>

        {/* Platform and Status */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ fontSize: '1.5rem', mr: 1 }}>
              {platformIcons[campaign.platform] || '📱'}
            </Box>
            <Typography variant="body2" color="text.secondary">
              {campaign.platform.charAt(0).toUpperCase() + campaign.platform.slice(1)}
            </Typography>
          </Box>
          <Chip
            label={statusInfo.text}
            color={statusInfo.color}
            size="small"
            variant="outlined"
          />
        </Box>

        {/* Budget Info */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <MoneyIcon color="action" sx={{ mr: 1, fontSize: '1.2rem' }} />
          <Box>
            <Typography variant="body2" fontWeight="medium">
              ${campaign.budget.toLocaleString()}
            </Typography>
            {campaign.dailyBudget && (
              <Typography variant="caption" color="text.secondary">
                ${campaign.dailyBudget}/day
              </Typography>
            )}
          </Box>
        </Box>

        {/* Schedule Info */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <ScheduleIcon color="action" sx={{ mr: 1, fontSize: '1.2rem' }} />
          <Box>
            <Typography variant="body2">
              {format(new Date(campaign.startDate), 'MMM dd, yyyy')}
            </Typography>
            {campaign.endDate && (
              <Typography variant="caption" color="text.secondary">
                to {format(new Date(campaign.endDate), 'MMM dd, yyyy')}
                {daysRemaining !== null && (
                  <span> ({daysRemaining} days left)</span>
                )}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Progress Bar */}
        {progress !== null && (
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                Progress
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {progress}%
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={progress} 
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
        )}

        {/* Performance Metrics */}
        {metrics && (
          <Box>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              Performance
            </Typography>
            <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
              <Box>
                <Typography variant="body2" fontWeight="medium">
                  {campaign.performance?.impressions?.toLocaleString() || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Impressions
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="medium">
                  {campaign.performance?.clicks?.toLocaleString() || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Clicks
                </Typography>
              </Box>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Typography variant="body2" fontWeight="medium">
                    {metrics.ctr.toFixed(1)}%
                  </Typography>
                  {metrics.ctr > 2 ? (
                    <TrendingUpIcon color="success" sx={{ ml: 0.5, fontSize: '1rem' }} />
                  ) : (
                    <TrendingDownIcon color="error" sx={{ ml: 0.5, fontSize: '1rem' }} />
                  )}
                </Box>
                <Typography variant="caption" color="text.secondary">
                  CTR
                </Typography>
              </Box>
            </Stack>
          </Box>
        )}

        {/* Tags */}
        {campaign.tags && campaign.tags.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {campaign.tags.slice(0, 3).map((tag, index) => (
                <Chip key={index} label={tag} size="small" variant="outlined" />
              ))}
              {campaign.tags.length > 3 && (
                <Chip 
                  label={`+${campaign.tags.length - 3}`} 
                  size="small" 
                  variant="outlined"
                  color="primary"
                />
              )}
            </Box>
          </Box>
        )}

        {/* Team Info */}
        {(campaign.team || campaign.assignedTo) && (
          <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {campaign.assignedTo && (
                <Avatar sx={{ width: 24, height: 24, mr: 1, fontSize: '0.75rem' }}>
                  {campaign.assignedTo.charAt(0).toUpperCase()}
                </Avatar>
              )}
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {campaign.team || 'No team'}
                </Typography>
                {campaign.assignedTo && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    {campaign.assignedTo}
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        )}
      </CardContent>

      <Divider />
      
      <CardActions sx={{ justifyContent: 'space-between', px: 2, py: 1 }}>
        <Box>
          {campaign.status === 'active' && onStatusChange && (
            <Tooltip title="Pause campaign">
              <IconButton 
                size="small" 
                onClick={() => onStatusChange(campaign, 'paused')}
                color="warning"
              >
                <PauseIcon />
              </IconButton>
            </Tooltip>
          )}
          {campaign.status === 'paused' && onStatusChange && (
            <Tooltip title="Resume campaign">
              <IconButton 
                size="small" 
                onClick={() => onStatusChange(campaign, 'active')}
                color="success"
              >
                <PlayIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
        
        <Button 
          size="small" 
          onClick={() => onView?.(campaign)}
          startIcon={<ViewIcon />}
        >
          View
        </Button>
      </CardActions>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => handleMenuAction(() => onView?.(campaign))}>
          <ViewIcon sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={() => handleMenuAction(() => onEdit?.(campaign))}>
          <EditIcon sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={() => handleMenuAction(() => onDuplicate?.(campaign))}>
          <CopyIcon sx={{ mr: 1 }} /> Duplicate
        </MenuItem>
        <Divider />
        <MenuItem 
          onClick={() => handleMenuAction(() => onDelete?.(campaign))}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>
    </Card>
  );
};

export default CampaignCard;