import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  Alert,
  Autocomplete,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Send,
  Campaign,
  Warning,
  Lightbulb,
  Support,
  Settings,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import DashboardHeader from '../../components/dashboard/DashboardHeader';
import { NotificationType, NotificationPriority, NotificationTemplate, NotificationTarget } from '../../types/notification';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
  </div>
);

const NotificationManagement: React.FC = () => {
  const { t } = useTranslation();
  const [tabValue, setTabValue] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);

  // Mock data
  const [templates, setTemplates] = useState<NotificationTemplate[]>([
    {
      id: '1',
      name: 'Campaign Performance Alert',
      type: 'campaign',
      title: 'Campaign Performance Update',
      message: 'Your campaign {{campaignName}} has {{status}}',
      priority: 'medium',
      targets: [{ type: 'role', value: 'agency' }],
      isActive: true,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      id: '2',
      name: 'System Maintenance Notice',
      type: 'system',
      title: 'Scheduled Maintenance',
      message: 'System maintenance scheduled for {{date}} at {{time}}',
      priority: 'high',
      targets: [{ type: 'role', value: 'all' }],
      isActive: true,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10'),
    },
  ]);

  const [formData, setFormData] = useState({
    name: '',
    type: 'campaign' as NotificationType,
    title: '',
    message: '',
    priority: 'medium' as NotificationPriority,
    targets: [] as NotificationTarget[],
    isActive: true,
  });

  const notificationTypes = [
    { value: 'campaign', label: 'Campaign', icon: <Campaign /> },
    { value: 'alert', label: 'Alert', icon: <Warning /> },
    { value: 'recommendation', label: 'Recommendation', icon: <Lightbulb /> },
    { value: 'support', label: 'Support', icon: <Support /> },
    { value: 'system', label: 'System', icon: <Settings /> },
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low', color: 'default' },
    { value: 'medium', label: 'Medium', color: 'primary' },
    { value: 'high', label: 'High', color: 'warning' },
    { value: 'urgent', label: 'Urgent', color: 'error' },
  ];

  const roleOptions = [
    { value: 'all', label: 'All Users' },
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    { value: 'tech_support', label: 'Tech Support' },
    { value: 'agency', label: 'Agency' },
    { value: 'media_buyer', label: 'Media Buyer' },
  ];

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenDialog = (template?: NotificationTemplate) => {
    if (template) {
      setSelectedTemplate(template);
      setFormData({
        name: template.name,
        type: template.type,
        title: template.title,
        message: template.message,
        priority: template.priority,
        targets: template.targets,
        isActive: template.isActive,
      });
    } else {
      setSelectedTemplate(null);
      setFormData({
        name: '',
        type: 'campaign',
        title: '',
        message: '',
        priority: 'medium',
        targets: [],
        isActive: true,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedTemplate(null);
  };

  const handleSaveTemplate = () => {
    const newTemplate: NotificationTemplate = {
      id: selectedTemplate?.id || Date.now().toString(),
      ...formData,
      createdAt: selectedTemplate?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    if (selectedTemplate) {
      setTemplates(prev => prev.map(t => t.id === selectedTemplate.id ? newTemplate : t));
    } else {
      setTemplates(prev => [...prev, newTemplate]);
    }

    handleCloseDialog();
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  const handleSendNotification = () => {
    // Implementation for sending notification
    setSendDialogOpen(false);
  };

  const getTypeIcon = (type: NotificationType) => {
    const typeData = notificationTypes.find(t => t.value === type);
    return typeData?.icon;
  };

  const getPriorityColor = (priority: NotificationPriority) => {
    const priorityData = priorityOptions.find(p => p.value === priority);
    return priorityData?.color as any;
  };

  return (
    <Box>
      <DashboardHeader
        title={t('notifications.management.title')}
        subtitle={t('notifications.management.subtitle')}
        breadcrumbs={[
          { label: t('navigation.dashboard'), path: '/admin/overview' },
          { label: t('notifications.management.title') },
        ]}
      />

      <Card>
        <CardContent>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange}>
              <Tab label={t('notifications.management.templates')} />
              <Tab label={t('notifications.management.send')} />
              <Tab label={t('notifications.management.history')} />
            </Tabs>
          </Box>

          {/* Templates Tab */}
          <TabPanel value={tabValue} index={0}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6">
                {t('notifications.management.templates')}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog()}
              >
                {t('notifications.management.createTemplate')}
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>{t('common.name')}</TableCell>
                    <TableCell>{t('common.type')}</TableCell>
                    <TableCell>{t('common.priority')}</TableCell>
                    <TableCell>{t('notifications.management.targets')}</TableCell>
                    <TableCell>{t('common.status')}</TableCell>
                    <TableCell>{t('common.actions')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {templates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getTypeIcon(template.type)}
                          <Box>
                            <Typography variant="subtitle2">{template.name}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {template.title}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={template.type}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={template.priority}
                          size="small"
                          color={getPriorityColor(template.priority)}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {template.targets.map((target, index) => (
                            <Chip
                              key={index}
                              label={target.value}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={template.isActive ? t('common.active') : t('common.inactive')}
                          size="small"
                          color={template.isActive ? 'success' : 'default'}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(template)}
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteTemplate(template.id)}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </TabPanel>

          {/* Send Notification Tab */}
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              {t('notifications.management.sendNotification')}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ flex: 1, minWidth: '300px' }}>
                  <FormControl fullWidth>
                    <InputLabel>{t('notifications.management.selectTemplate')}</InputLabel>
                    <Select
                      value=""
                      label={t('notifications.management.selectTemplate')}
                    >
                      {templates.map((template) => (
                        <MenuItem key={template.id} value={template.id}>
                          {template.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <Box sx={{ flex: 1, minWidth: '300px' }}>
                  <Autocomplete
                    multiple
                    options={roleOptions}
                    getOptionLabel={(option) => option.label}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={t('notifications.management.selectTargets')}
                      />
                    )}
                  />
                </Box>
              </Box>

              <TextField
                fullWidth
                label={t('common.title')}
                variant="outlined"
              />

              <TextField
                fullWidth
                multiline
                rows={4}
                label={t('common.message')}
                variant="outlined"
              />

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<Send />}
                  onClick={handleSendNotification}
                >
                  {t('notifications.management.sendNow')}
                </Button>
                <Button variant="outlined">
                  {t('notifications.management.schedule')}
                </Button>
              </Box>
            </Box>
          </TabPanel>

          {/* History Tab */}
          <TabPanel value={tabValue} index={2}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              {t('notifications.management.history')}
            </Typography>
            <Alert severity="info">
              {t('notifications.management.historyPlaceholder')}
            </Alert>
          </TabPanel>
        </CardContent>
      </Card>

      {/* Template Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedTemplate
            ? t('notifications.management.editTemplate')
            : t('notifications.management.createTemplate')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ flex: 1, minWidth: '300px' }}>
                <TextField
                  fullWidth
                  label={t('common.name')}
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </Box>

              <Box sx={{ flex: 1, minWidth: '300px' }}>
                <FormControl fullWidth>
                  <InputLabel>{t('common.type')}</InputLabel>
                  <Select
                    value={formData.type}
                    label={t('common.type')}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as NotificationType }))}
                  >
                    {notificationTypes.map((type) => (
                      <MenuItem key={type.value} value={type.value}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {type.icon}
                          {type.label}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>

            <TextField
              fullWidth
              label={t('common.title')}
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            />

            <TextField
              fullWidth
              multiline
              rows={4}
              label={t('common.message')}
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              helperText={t('notifications.management.templateHelp')}
            />

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ flex: 1, minWidth: '300px' }}>
                <FormControl fullWidth>
                  <InputLabel>{t('common.priority')}</InputLabel>
                  <Select
                    value={formData.priority}
                    label={t('common.priority')}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as NotificationPriority }))}
                  >
                    {priorityOptions.map((priority) => (
                      <MenuItem key={priority.value} value={priority.value}>
                        {priority.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box sx={{ flex: 1, minWidth: '300px' }}>
                <Autocomplete
                  multiple
                  options={roleOptions}
                  getOptionLabel={(option) => option.label}
                  value={roleOptions.filter(role => 
                    formData.targets.some(target => target.value === role.value)
                  )}
                  onChange={(_, newValue) => {
                    setFormData(prev => ({
                      ...prev,
                      targets: newValue.map(role => ({ type: 'role' as const, value: role.value }))
                    }));
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={t('notifications.management.targets')}
                    />
                  )}
                />
              </Box>
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                />
              }
              label={t('common.active')}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleSaveTemplate} variant="contained">
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default NotificationManagement;
