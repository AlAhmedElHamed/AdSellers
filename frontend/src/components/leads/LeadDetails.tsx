import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Avatar,
  Divider,
  Stack,
  Paper,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  LinearProgress,
  Tooltip,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Rating,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Star as StarIcon,
  StarBorder as StarBorderIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  Event as EventIcon,
  Assignment as TaskIcon,
  Note as NoteIcon,
  Attachment as AttachmentIcon,
  Timeline as TimelineIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  Add as AddIcon,
  MoreVert as MoreIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  AccessTime as AccessTimeIcon,
  LocationOn as LocationIcon,
  Language as WebsiteIcon,
  LinkedIn as LinkedInIcon,
  Twitter as TwitterIcon,
  Facebook as FacebookIcon,
} from '@mui/icons-material';
import { format, formatDistanceToNow, isToday, isTomorrow } from 'date-fns';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  AreaChart,
  Area,
} from 'recharts';
import {
  Lead,
  LeadActivity,
  LeadStatus,
  LeadGrade,
  LeadSource,
  LeadActivityType,
  LeadScoringRule,
  LeadEmail,
  LeadCall,
  LeadMeeting,
} from '../../types/lead';

interface LeadDetailsProps {
  lead: Lead;
  activities?: LeadActivity[];
  scoringRules?: LeadScoringRule[];
  loading?: boolean;
  onBack?: () => void;
  onEdit?: (lead: Lead) => void;
  onDelete?: (leadId: string) => void;
  onStatusChange?: (leadId: string, status: LeadStatus) => void;
  onGradeChange?: (leadId: string, grade: LeadGrade) => void;
  onScoreUpdate?: (leadId: string, score: number) => void;
  onAddActivity?: (leadId: string, activity: Partial<LeadActivity>) => void;
  onScheduleCall?: (leadId: string) => void;
  onScheduleMeeting?: (leadId: string) => void;
  onSendEmail?: (leadId: string) => void;
  onAddNote?: (leadId: string, note: string) => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`lead-tabpanel-${index}`}
      aria-labelledby={`lead-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const statusColors: Record<LeadStatus, string> = {
  new: '#2196F3',
  contacted: '#FF9800',
  qualified: '#4CAF50',
  proposal: '#9C27B0',
  negotiation: '#FF5722',
  closed_won: '#4CAF50',
  closed_lost: '#F44336',
  nurturing: '#607D8B',
  unqualified: '#9E9E9E',
};

const gradeColors: Record<LeadGrade, string> = {
  hot: '#F44336',
  warm: '#FF9800',
  cold: '#2196F3',
  unqualified: '#9E9E9E',
};

const activityIcons: Record<LeadActivityType, React.ReactNode> = {
  email_sent: <EmailIcon />,
  email_opened: <EmailIcon color="success" />,
  email_clicked: <EmailIcon color="primary" />,
  call_made: <PhoneIcon />,
  call_answered: <PhoneIcon color="success" />,
  call_missed: <PhoneIcon color="error" />,
  meeting_scheduled: <EventIcon />,
  meeting_completed: <EventIcon color="success" />,
  meeting_cancelled: <EventIcon color="error" />,
  form_submitted: <TaskIcon />,
  page_visited: <WebsiteIcon />,
  document_downloaded: <AttachmentIcon />,
  note_added: <NoteIcon />,
  status_changed: <TimelineIcon />,
  score_updated: <TrendingUpIcon />,
  task_created: <TaskIcon />,
  task_completed: <CheckCircleIcon />,
};

export const LeadDetails: React.FC<LeadDetailsProps> = ({
  lead,
  activities = [],
  scoringRules = [],
  loading = false,
  onBack,
  onEdit,
  onDelete,
  onStatusChange,
  onGradeChange,
  onScoreUpdate,
  onAddActivity,
  onScheduleCall,
  onScheduleMeeting,
  onSendEmail,
  onAddNote,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [editedLead, setEditedLead] = useState<Lead>(lead);

  // Mock data for demonstration
  const mockActivities: LeadActivity[] = [
    {
      id: '1',
      leadId: lead.id,
      type: 'email_sent',
      description: 'Welcome email sent',
      metadata: { subject: 'Welcome to our platform', template: 'welcome' },
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      userId: 'user1',
    },
    {
      id: '2',
      leadId: lead.id,
      type: 'email_opened',
      description: 'Email opened',
      metadata: { subject: 'Welcome to our platform', openedAt: new Date().toISOString() },
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      userId: 'user1',
    },
    {
      id: '3',
      leadId: lead.id,
      type: 'page_visited',
      description: 'Visited pricing page',
      metadata: { url: '/pricing', duration: 120 },
      createdAt: new Date(Date.now() - 900000).toISOString(),
    },
    {
      id: '4',
      leadId: lead.id,
      type: 'call_made',
      description: 'Follow-up call attempted',
      metadata: { duration: 0, outcome: 'no_answer' },
      createdAt: new Date(Date.now() - 300000).toISOString(),
      userId: 'user1',
    },
  ];

  const mockScoringRules: LeadScoringRule[] = [
    {
      id: '1',
      name: 'Email Engagement',
      description: 'Points for email interactions',
      condition: 'email_opened',
      points: 10,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'Page Visit',
      description: 'Points for website visits',
      condition: 'page_visited',
      points: 5,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      name: 'Company Size',
      description: 'Points based on company size',
      condition: 'company_size_large',
      points: 25,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const leadActivities = activities.length > 0 ? activities : mockActivities;
  const leadScoringRules = scoringRules.length > 0 ? scoringRules : mockScoringRules;

  const scoreHistory = [
    { date: '2024-01-01', score: 45 },
    { date: '2024-01-02', score: 55 },
    { date: '2024-01-03', score: 62 },
    { date: '2024-01-04', score: 68 },
    { date: '2024-01-05', score: lead.score || 75 },
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleSaveEdit = () => {
    onEdit?.(editedLead);
    setEditDialogOpen(false);
  };

  const handleAddNote = () => {
    if (newNote.trim()) {
      onAddNote?.(lead.id, newNote);
      setNewNote('');
      setNoteDialogOpen(false);
    }
  };

  const getActivityColor = (type: LeadActivityType) => {
    switch (type) {
      case 'email_opened':
      case 'call_answered':
      case 'meeting_completed':
      case 'task_completed':
        return 'success';
      case 'call_missed':
      case 'meeting_cancelled':
        return 'error';
      case 'email_clicked':
      case 'form_submitted':
        return 'primary';
      default:
        return 'default';
    }
  };

  const formatActivityTime = (createdAt: string) => {
    const date = new Date(createdAt);
    if (isToday(date)) {
      return `Today at ${format(date, 'HH:mm')}`;
    } else if (isTomorrow(date)) {
      return `Tomorrow at ${format(date, 'HH:mm')}`;
    }
    return format(date, 'MMM dd, HH:mm');
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    if (score >= 40) return 'info';
    return 'error';
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={onBack} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        
        <Avatar 
          sx={{ 
            width: 56, 
            height: 56, 
            mr: 2,
            bgcolor: gradeColors[lead.grade || 'cold'],
            fontSize: '1.5rem'
          }}
        >
          {lead.firstName?.[0] || lead.email[0].toUpperCase()}
        </Avatar>
        
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h4" component="h1">
            {lead.firstName} {lead.lastName}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
            <Chip 
              label={lead.status} 
              sx={{ 
                bgcolor: statusColors[lead.status],
                color: 'white',
              }}
            />
            <Chip 
              label={lead.grade || 'cold'} 
              variant="outlined"
              sx={{ 
                borderColor: gradeColors[lead.grade || 'cold'],
                color: gradeColors[lead.grade || 'cold'],
              }}
            />
            <Typography variant="body2" color="text.secondary">
              Score: {lead.score || 0}
            </Typography>
          </Box>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<EmailIcon />}
            onClick={() => onSendEmail?.(lead.id)}
          >
            Email
          </Button>
          <Button
            variant="outlined"
            startIcon={<PhoneIcon />}
            onClick={() => onScheduleCall?.(lead.id)}
          >
            Call
          </Button>
          <Button
            variant="outlined"
            startIcon={<EventIcon />}
            onClick={() => onScheduleMeeting?.(lead.id)}
          >
            Meeting
          </Button>
          <IconButton onClick={() => setEditDialogOpen(true)}>
            <EditIcon />
          </IconButton>
          <IconButton onClick={() => onDelete?.(lead.id)} color="error">
            <DeleteIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Quick Actions */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lead Score
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="h3" color={getScoreColor(lead.score || 0)}>
                  {lead.score || 0}
                </Typography>
                <Box sx={{ ml: 2, flexGrow: 1 }}>
                  <LinearProgress 
                    variant="determinate" 
                    value={lead.score || 0} 
                    color={getScoreColor(lead.score || 0)}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {lead.score && lead.score >= 80 ? 'Hot Lead' :
                 lead.score && lead.score >= 60 ? 'Warm Lead' :
                 lead.score && lead.score >= 40 ? 'Cold Lead' : 'Unqualified'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Status
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={lead.status}
                  onChange={(e) => onStatusChange?.(lead.id, e.target.value as LeadStatus)}
                >
                  <MenuItem value="new">New</MenuItem>
                  <MenuItem value="contacted">Contacted</MenuItem>
                  <MenuItem value="qualified">Qualified</MenuItem>
                  <MenuItem value="proposal">Proposal</MenuItem>
                  <MenuItem value="negotiation">Negotiation</MenuItem>
                  <MenuItem value="closed_won">Closed Won</MenuItem>
                  <MenuItem value="closed_lost">Closed Lost</MenuItem>
                  <MenuItem value="nurturing">Nurturing</MenuItem>
                  <MenuItem value="unqualified">Unqualified</MenuItem>
                </Select>
              </FormControl>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Grade
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={lead.grade || 'cold'}
                  onChange={(e) => onGradeChange?.(lead.id, e.target.value as LeadGrade)}
                >
                  <MenuItem value="hot">🔥 Hot</MenuItem>
                  <MenuItem value="warm">🌡️ Warm</MenuItem>
                  <MenuItem value="cold">❄️ Cold</MenuItem>
                  <MenuItem value="unqualified">❌ Unqualified</MenuItem>
                </Select>
              </FormControl>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Last Activity
              </Typography>
              <Typography variant="body1">
                {leadActivities.length > 0 ? 
                  formatDistanceToNow(new Date(leadActivities[0].createdAt)) + ' ago' :
                  'No activity'
                }
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {leadActivities.length > 0 ? leadActivities[0].description : 'No recent activity'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ width: '100%' }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="lead details tabs">
          <Tab label="Overview" />
          <Tab label="Activity Timeline" />
          <Tab label="Scoring" />
          <Tab label="Communications" />
        </Tabs>
        
        {/* Overview Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            {/* Contact Information */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Contact Information
                  </Typography>
                  
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <EmailIcon sx={{ mr: 2, color: 'text.secondary' }} />
                      <Box>
                        <Typography variant="body1">{lead.email}</Typography>
                        <Typography variant="caption" color="text.secondary">Email</Typography>
                      </Box>
                    </Box>
                    
                    {lead.phone && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <PhoneIcon sx={{ mr: 2, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body1">{lead.phone}</Typography>
                          <Typography variant="caption" color="text.secondary">Phone</Typography>
                        </Box>
                      </Box>
                    )}
                    
                    {lead.company && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <BusinessIcon sx={{ mr: 2, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body1">{lead.company}</Typography>
                          <Typography variant="caption" color="text.secondary">Company</Typography>
                        </Box>
                      </Box>
                    )}
                    
                    {lead.position && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <PersonIcon sx={{ mr: 2, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body1">{lead.position}</Typography>
                          <Typography variant="caption" color="text.secondary">Position</Typography>
                        </Box>
                      </Box>
                    )}
                    
                    {lead.location && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <LocationIcon sx={{ mr: 2, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body1">{lead.location}</Typography>
                          <Typography variant="caption" color="text.secondary">Location</Typography>
                        </Box>
                      </Box>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Lead Source & Details */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Lead Details
                  </Typography>
                  
                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Source</Typography>
                      <Typography variant="body1">{lead.source || 'Unknown'}</Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">Created</Typography>
                      <Typography variant="body1">
                        {format(new Date(lead.createdAt), 'MMM dd, yyyy HH:mm')}
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">Last Updated</Typography>
                      <Typography variant="body1">
                        {format(new Date(lead.updatedAt), 'MMM dd, yyyy HH:mm')}
                      </Typography>
                    </Box>
                    
                    {lead.tags && lead.tags.length > 0 && (
                      <Box>
                        <Typography variant="caption" color="text.secondary">Tags</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                          {lead.tags.map((tag) => (
                            <Chip key={tag} label={tag} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            
            {/* Score History Chart */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Score History
                  </Typography>
                  
                  <Box sx={{ height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={scoreHistory}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(value) => format(new Date(value), 'MMM dd')}
                        />
                        <YAxis domain={[0, 100]} />
                        <RechartsTooltip 
                          labelFormatter={(value) => format(new Date(value), 'MMM dd, yyyy')}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="score" 
                          stroke="#8884d8" 
                          fill="#8884d8"
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>
        
        {/* Activity Timeline Tab */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Activity Timeline</Typography>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setNoteDialogOpen(true)}
            >
              Add Note
            </Button>
          </Box>
          
          <List>
            {leadActivities.map((activity, index) => (
              <React.Fragment key={activity.id}>
                <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                  <ListItemAvatar>
                    <Avatar 
                      sx={{ 
                        bgcolor: `${getActivityColor(activity.type)}.main`,
                        width: 40,
                        height: 40,
                      }}
                    >
                      {activityIcons[activity.type]}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body1">{activity.description}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatActivityTime(activity.createdAt)}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Box sx={{ mt: 1 }}>
                        {activity.metadata && (
                          <Typography variant="body2" color="text.secondary">
                            {JSON.stringify(activity.metadata, null, 2)}
                          </Typography>
                        )}
                        {activity.userId && (
                          <Typography variant="caption" color="text.secondary">
                            by User {activity.userId}
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                </ListItem>
                {index < leadActivities.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))}
          </List>
        </TabPanel>
        
        {/* Scoring Tab */}
        <TabPanel value={activeTab} index={2}>
          <Typography variant="h6" gutterBottom>
            Lead Scoring Rules
          </Typography>
          
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Rule</TableCell>
                  <TableCell>Condition</TableCell>
                  <TableCell align="right">Points</TableCell>
                  <TableCell align="center">Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leadScoringRules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {rule.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {rule.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={rule.condition} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        +{rule.points}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip 
                        label={rule.isActive ? 'Active' : 'Inactive'}
                        color={rule.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
        
        {/* Communications Tab */}
        <TabPanel value={activeTab} index={3}>
          <Typography variant="h6" gutterBottom>
            Communication History
          </Typography>
          
          <Stack spacing={2}>
            {/* Email Communications */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <EmailIcon sx={{ mr: 2 }} />
                  <Typography>Email Communications</Typography>
                  <Badge badgeContent={3} color="primary" sx={{ ml: 2 }} />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary">
                  Email communication history will be displayed here.
                </Typography>
              </AccordionDetails>
            </Accordion>
            
            {/* Call History */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <PhoneIcon sx={{ mr: 2 }} />
                  <Typography>Call History</Typography>
                  <Badge badgeContent={2} color="primary" sx={{ ml: 2 }} />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary">
                  Call history and recordings will be displayed here.
                </Typography>
              </AccordionDetails>
            </Accordion>
            
            {/* Meetings */}
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <EventIcon sx={{ mr: 2 }} />
                  <Typography>Meetings</Typography>
                  <Badge badgeContent={1} color="primary" sx={{ ml: 2 }} />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary">
                  Meeting history and notes will be displayed here.
                </Typography>
              </AccordionDetails>
            </Accordion>
          </Stack>
        </TabPanel>
      </Paper>
      
      {/* Edit Lead Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Lead</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="First Name"
                value={editedLead.firstName || ''}
                onChange={(e) => setEditedLead({ ...editedLead, firstName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Last Name"
                value={editedLead.lastName || ''}
                onChange={(e) => setEditedLead({ ...editedLead, lastName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={editedLead.email}
                onChange={(e) => setEditedLead({ ...editedLead, email: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone"
                value={editedLead.phone || ''}
                onChange={(e) => setEditedLead({ ...editedLead, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Company"
                value={editedLead.company || ''}
                onChange={(e) => setEditedLead({ ...editedLead, company: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Position"
                value={editedLead.position || ''}
                onChange={(e) => setEditedLead({ ...editedLead, position: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveEdit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
      
      {/* Add Note Dialog */}
      <Dialog open={noteDialogOpen} onClose={() => setNoteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Note</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Note"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNoteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddNote} variant="contained" disabled={!newNote.trim()}>
            Add Note
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LeadDetails;