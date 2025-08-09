import React from 'react';
import {
  Menu,
  MenuProps,
  Box,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  Divider,
  Button,
  Chip,
  Badge,
} from '@mui/material';
import {
  Notifications,
  Campaign,
  Analytics,
  Warning,
  CheckCircle,
  Error,
  Info,
  Close,
  MarkEmailRead,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: 'campaign' | 'analytics' | 'system' | 'billing' | 'general';
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

interface NotificationCenterProps extends Omit<MenuProps, 'children'> {
  onClose: () => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({
  onClose,
  ...menuProps
}) => {
  // Mock notifications - in real app, this would come from a store or API
  const [notifications, setNotifications] = React.useState<Notification[]>([
    {
      id: '1',
      title: 'Campaign Performance Alert',
      message: 'Your Facebook campaign "Summer Sale" is performing 25% below target.',
      type: 'warning',
      category: 'campaign',
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      read: false,
    },
    {
      id: '2',
      title: 'New Analytics Report',
      message: 'Weekly performance report is now available for download.',
      type: 'info',
      category: 'analytics',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      read: false,
    },
    {
      id: '3',
      title: 'System Maintenance',
      message: 'Scheduled maintenance will occur tonight from 2-4 AM EST.',
      type: 'info',
      category: 'system',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
      read: true,
    },
    {
      id: '4',
      title: 'Payment Successful',
      message: 'Your monthly subscription payment has been processed.',
      type: 'success',
      category: 'billing',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      read: true,
    },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (category: string, type: string) => {
    const iconProps = { fontSize: 'small' as const };
    
    if (category === 'campaign') return <Campaign {...iconProps} />;
    if (category === 'analytics') return <Analytics {...iconProps} />;
    
    switch (type) {
      case 'success':
        return <CheckCircle {...iconProps} />;
      case 'warning':
        return <Warning {...iconProps} />;
      case 'error':
        return <Error {...iconProps} />;
      default:
        return <Info {...iconProps} />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'success.main';
      case 'warning':
        return 'warning.main';
      case 'error':
        return 'error.main';
      default:
        return 'info.main';
    }
  };

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <Menu
      {...menuProps}
      onClose={onClose}
      PaperProps={{
        elevation: 8,
        sx: {
          overflow: 'visible',
          filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
          mt: 1.5,
          width: 400,
          maxHeight: 500,
          '&:before': {
            content: '""',
            display: 'block',
            position: 'absolute',
            top: 0,
            right: 14,
            width: 10,
            height: 10,
            bgcolor: 'background.paper',
            transform: 'translateY(-50%) rotate(45deg)',
            zIndex: 0,
          },
        },
      }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
    >
      {/* Header */}
      <Box sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Notifications fontSize="small" />
            <Typography variant="h6">Notifications</Typography>
            {unreadCount > 0 && (
              <Badge badgeContent={unreadCount} color="error" />
            )}
          </Box>
          {unreadCount > 0 && (
            <Button
              size="small"
              startIcon={<MarkEmailRead />}
              onClick={handleMarkAllAsRead}
            >
              Mark all read
            </Button>
          )}
        </Box>
      </Box>

      {/* Notifications List */}
      <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
        {notifications.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Notifications sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
            <Typography variant="body2" color="text.secondary">
              No notifications
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {notifications.map((notification, index) => (
              <React.Fragment key={notification.id}>
                <ListItem
                  sx={{
                    alignItems: 'flex-start',
                    bgcolor: notification.read ? 'transparent' : 'action.hover',
                    '&:hover': {
                      bgcolor: 'action.selected',
                    },
                  }}
                >
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        bgcolor: getNotificationColor(notification.type),
                        width: 32,
                        height: 32,
                      }}
                    >
                      {getNotificationIcon(notification.category, notification.type)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    disableTypography
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                        <Typography
                          variant="subtitle2"
                          component="div"
                          sx={{
                            fontWeight: notification.read ? 400 : 600,
                            flexGrow: 1,
                          }}
                        >
                          {notification.title}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteNotification(notification.id)}
                          sx={{ mt: -0.5 }}
                        >
                          <Close fontSize="small" />
                        </IconButton>
                      </Box>
                    }
                    secondary={
                      <Box sx={{ mt: 0.5 }}>
                        <Typography
                          variant="body2"
                          component="div"
                          color="text.secondary"
                          sx={{ mb: 1 }}
                        >
                          {notification.message}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={notification.category}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.75rem' }}
                          />
                          <Typography variant="caption" component="span" color="text.disabled">
                            {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                          </Typography>
                          {!notification.read && (
                            <Button
                              size="small"
                              onClick={() => handleMarkAsRead(notification.id)}
                              sx={{ ml: 'auto', minWidth: 'auto', p: 0.5 }}
                            >
                              Mark read
                            </Button>
                          )}
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
                {index < notifications.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Box>

      {/* Footer */}
      {notifications.length > 0 && (
        <>
          <Divider />
          <Box sx={{ p: 1 }}>
            <Button
              fullWidth
              variant="text"
              onClick={() => {
                // Navigate to full notifications page
                onClose();
              }}
            >
              View All Notifications
            </Button>
          </Box>
        </>
      )}
    </Menu>
  );
};

export default NotificationCenter;