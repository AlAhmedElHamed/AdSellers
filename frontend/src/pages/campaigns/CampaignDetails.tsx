import React, { useState } from 'react';
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Tab,
  Tabs,
  Avatar,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Paper,
  Alert,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  PlayArrow,
  Pause,
  Stop,
  ContentCopy,
  Share,
  MoreVert,
  TrendingUp,
  TrendingDown,
  AttachMoney,
  Visibility,
  Mouse,
  ShoppingCart,
  Speed,
  Timeline,
  Assessment,
  Warning,
  CheckCircle,
  Error,
  Info,
  Schedule,
  Group,
  Campaign as CampaignIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { apiClient } from '../../services/api';
import { toast } from 'sonner';

interface CampaignDetails {
  id: string;
  name: string;
  client: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  budget: number;
  spent: number;
  dailyBudget: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpm: number;
  roas: number;
  startDate: string;
  endDate: string;
  platform: 'google' | 'facebook' | 'instagram' | 'linkedin' | 'twitter';
  objective: string;
  description: string;
  targetAudience: string;
  keywords: string[];
  creatives: Creative[];
  performance: 'excellent' | 'good' | 'average' | 'poor';
  createdAt: string;
  updatedAt: string;
  assignedTo: TeamMember[];
  tags: string[];
  settings: CampaignSettings;
  alerts: CampaignAlert[];
  history: CampaignHistory[];
}

interface Creative {
  id: string;
  type: 'image' | 'video' | 'text';
  name: string;
  url?: string;
  content?: string;
  performance: {
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
  };
  status: 'active' | 'paused' | 'rejected';
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface CampaignSettings {
  bidStrategy: string;
  targetCPA: number;
  targetROAS: number;
  adSchedule: string;
  geoTargeting: string[];
  deviceTargeting: string[];
  languageTargeting: string[];
}

interface CampaignAlert {
  id: string;
  type: 'budget' | 'performance' | 'bid' | 'creative';
  severity: 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
  resolved: boolean;
}

interface CampaignHistory {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
}

const CampaignDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentTab, setCurrentTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Fetch campaign details
  const { data: campaign, isLoading, error } = useQuery({
    queryKey: ['campaign', id],
    queryFn: async (): Promise<CampaignDetails> => {
      const response = await apiClient.get(`/campaigns/${id}`);
      return response.data;
    },
    enabled: !!id,
  });

  // Update campaign status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      await apiClient.patch(`/campaigns/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
      toast.success('Campaign status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update campaign status');
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleStatusChange = (newStatus: string) => {
    updateStatusMutation.mutate(newStatus);
  };

  const getStatusChip = (status: string) => {
    const config = {
      active: { color: 'success' as const, label: 'Active' },
      paused: { color: 'warning' as const, label: 'Paused' },
      completed: { color: 'info' as const, label: 'Completed' },
      draft: { color: 'default' as const, label: 'Draft' },
    };
    const { color, label } = config[status as keyof typeof config] || config.draft;
    return <Chip color={color} label={label} />;
  };

  const getPerformanceChip = (performance: string) => {
    const config = {
      excellent: { color: 'success' as const, label: 'Excellent' },
      good: { color: 'info' as const, label: 'Good' },
      average: { color: 'warning' as const, label: 'Average' },
      poor: { color: 'error' as const, label: 'Poor' },
    };
    const { color, label } = config[performance as keyof typeof config] || config.average;
    return <Chip color={color} label={label} />;
  };

  const getAlertIcon = (type: string, severity: string) => {
    const icons = {
      high: <Error color="error" />,
      medium: <Warning color="warning" />,
      low: <Info color="info" />,
    };
    return icons[severity as keyof typeof icons] || icons.low;
  };

  const getPlatformIcon = (platform: string) => {
    return <Avatar sx={{ width: 32, height: 32 }}>{platform.charAt(0).toUpperCase()}</Avatar>;
  };

  if (isLoading) {
    return <LoadingSpinner variant="circular" size="large" message="Loading campaign details..." />;
  }

  if (error || !campaign) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="error" gutterBottom>
          Campaign not found
        </Typography>
        <Button variant="contained" onClick={() => navigate('/campaigns')}>
          Back to Campaigns
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <IconButton onClick={() => navigate('/campaigns')}>
            <ArrowBack />
          </IconButton>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              {getPlatformIcon(campaign.platform)}
              <Typography variant="h4">{campaign.name}</Typography>
              {getStatusChip(campaign.status)}
              {getPerformanceChip(campaign.performance)}
            </Box>
            <Typography variant="body1" color="text.secondary">
              {campaign.client} • {campaign.objective}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
              {campaign.tags.map((tag) => (
                <Chip key={tag} size="small" label={tag} variant="outlined" />
              ))}
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            {campaign.status === 'active' && (
              <Button
                variant="outlined"
                color="warning"
                startIcon={<Pause />}
                onClick={() => handleStatusChange('paused')}
              >
                Pause
              </Button>
            )}
            {campaign.status === 'paused' && (
              <Button
                variant="outlined"
                color="success"
                startIcon={<PlayArrow />}
                onClick={() => handleStatusChange('active')}
              >
                Resume
              </Button>
            )}
            {campaign.status !== 'completed' && (
              <Button
                variant="outlined"
                color="error"
                startIcon={<Stop />}
                onClick={() => handleStatusChange('completed')}
              >
                Stop
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<Edit />}
              onClick={() => navigate(`/campaigns/${id}/edit`)}
            >
              Edit
            </Button>
            <IconButton onClick={handleMenuClick}>
              <MoreVert />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleMenuClose}>
                <ContentCopy sx={{ mr: 1 }} /> Duplicate Campaign
              </MenuItem>
              <MenuItem onClick={handleMenuClose}>
                <Share sx={{ mr: 1 }} /> Share Campaign
              </MenuItem>
              <MenuItem onClick={() => { handleMenuClose(); navigate(`/campaigns/${id}/analytics`); }}>
                <Assessment sx={{ mr: 1 }} /> View Analytics
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {/* Active Alerts */}
        {campaign.alerts.filter(alert => !alert.resolved && alert.severity === 'high').length > 0 && (
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Critical Issues Detected
            </Typography>
            {campaign.alerts
              .filter(alert => !alert.resolved && alert.severity === 'high')
              .slice(0, 2)
              .map(alert => (
                <Typography key={alert.id} variant="body2">
                  • {alert.message}
                </Typography>
              ))}
          </Alert>
        )}
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Budget Utilization"
            value={`${((campaign.spent / campaign.budget) * 100).toFixed(1)}%`}
            subtitle={`$${campaign.spent.toLocaleString()} / $${campaign.budget.toLocaleString()}`}
            icon={<AttachMoney />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Impressions"
            value={campaign.impressions.toLocaleString()}
            icon={<Visibility />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Click-Through Rate"
            value={`${campaign.ctr}%`}
            subtitle={`${campaign.clicks.toLocaleString()} clicks`}
            icon={<Mouse />}
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Conversions"
            value={campaign.conversions}
            subtitle={`${campaign.roas}x ROAS`}
            icon={<ShoppingCart />}
            color="success"
            variant="gradient"
          />
        </Grid>
      </Grid>

      {/* Performance Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Overview
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="primary">
                      ${campaign.cpc}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cost per Click
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="secondary">
                      ${campaign.cpm}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cost per Mille
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="success.main">
                      {campaign.roas}x
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Return on Ad Spend
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" color="warning.main">
                      ${campaign.dailyBudget}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Daily Budget
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Campaign Info
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Duration
                </Typography>
                <Typography variant="body1">
                  {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                </Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Target Audience
                </Typography>
                <Typography variant="body1">
                  {campaign.targetAudience}
                </Typography>
              </Box>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Assigned Team
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  {campaign.assignedTo.map((member) => (
                    <Tooltip key={member.id} title={`${member.name} (${member.role})`}>
                      <Avatar src={member.avatar} sx={{ width: 32, height: 32 }}>
                        {member.name.charAt(0)}
                      </Avatar>
                    </Tooltip>
                  ))}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Detailed Tabs */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab label="Overview" />
            <Tab label="Creatives" />
            <Tab label="Settings" />
            <Tab label="Alerts" />
            <Tab label="History" />
          </Tabs>
        </Box>

        <CardContent>
          {currentTab === 0 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Campaign Description
              </Typography>
              <Typography variant="body1" paragraph>
                {campaign.description}
              </Typography>
              
              <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                Keywords
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {campaign.keywords.map((keyword, index) => (
                  <Chip key={index} label={keyword} variant="outlined" size="small" />
                ))}
              </Box>
            </Box>
          )}

          {currentTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Campaign Creatives
              </Typography>
              <Grid container spacing={2}>
                {campaign.creatives.map((creative) => (
                  <Grid item xs={12} sm={6} md={4} key={creative.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {creative.name}
                          </Typography>
                          <Chip
                            size="small"
                            label={creative.status}
                            color={creative.status === 'active' ? 'success' : creative.status === 'paused' ? 'warning' : 'error'}
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Type: {creative.type}
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Performance:
                          </Typography>
                          <Typography variant="body2">
                            {creative.performance.impressions.toLocaleString()} impressions
                          </Typography>
                          <Typography variant="body2">
                            {creative.performance.clicks.toLocaleString()} clicks ({creative.performance.ctr}% CTR)
                          </Typography>
                          <Typography variant="body2">
                            {creative.performance.conversions} conversions
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {currentTab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Campaign Settings
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom>
                        Bidding & Budget
                      </Typography>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Bid Strategy
                        </Typography>
                        <Typography variant="body1">
                          {campaign.settings.bidStrategy}
                        </Typography>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Target CPA
                        </Typography>
                        <Typography variant="body1">
                          ${campaign.settings.targetCPA}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Target ROAS
                        </Typography>
                        <Typography variant="body1">
                          {campaign.settings.targetROAS}x
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="subtitle1" gutterBottom>
                        Targeting
                      </Typography>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Geographic Targeting
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                          {campaign.settings.geoTargeting.map((geo, index) => (
                            <Chip key={index} label={geo} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Device Targeting
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                          {campaign.settings.deviceTargeting.map((device, index) => (
                            <Chip key={index} label={device} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Language Targeting
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                          {campaign.settings.languageTargeting.map((lang, index) => (
                            <Chip key={index} label={lang} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}

          {currentTab === 3 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Campaign Alerts
              </Typography>
              <List>
                {campaign.alerts.map((alert) => (
                  <React.Fragment key={alert.id}>
                    <ListItem>
                      <ListItemAvatar>
                        {getAlertIcon(alert.type, alert.severity)}
                      </ListItemAvatar>
                      <ListItemText
                        primary={alert.message}
                        secondary={`${alert.type} • ${new Date(alert.timestamp).toLocaleString()}`}
                      />
                      {alert.resolved ? (
                        <Chip size="small" label="Resolved" color="success" />
                      ) : (
                        <Button size="small" variant="outlined">
                          Resolve
                        </Button>
                      )}
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            </Box>
          )}

          {currentTab === 4 && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Campaign History
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Action</TableCell>
                      <TableCell>User</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Details</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {campaign.history.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>{entry.action}</TableCell>
                        <TableCell>{entry.user}</TableCell>
                        <TableCell>{new Date(entry.timestamp).toLocaleString()}</TableCell>
                        <TableCell>{entry.details}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default CampaignDetails;