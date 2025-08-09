import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
  Chip,
  Collapse,
} from '@mui/material';
import {
  Dashboard,
  Campaign,
  Analytics,
  SmartToy,
  People,
  Settings,
  Support,
  Payment,
  Security,
  AdminPanelSettings,
  Business,
  TrendingUp,
  ExpandLess,
  ExpandMore,
  Notifications,
  Help,
  BugReport,
  Storage,
  Group,
  AccountBalance,
  Assessment,
  Speed,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { UserRoleType, hasPermission } from '../../types/auth';

interface SidebarProps {
  onItemClick?: () => void;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
  roles?: UserRoleType[];
  permissions?: string[];
  children?: NavigationItem[];
  badge?: string | number;
}

const Sidebar: React.FC<SidebarProps> = ({ onItemClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const [expandedItems, setExpandedItems] = React.useState<string[]>(['dashboard']);

  const handleItemClick = (item: NavigationItem) => {
    if (item.path) {
      navigate(item.path);
      onItemClick?.();
    }
    
    if (item.children) {
      setExpandedItems(prev => 
        prev.includes(item.id)
          ? prev.filter(id => id !== item.id)
          : [...prev, item.id]
      );
    }
  };

  const isItemVisible = (item: NavigationItem): boolean => {
    if (!user) return false;
    
    // Check role-based access
    if (item.roles && !item.roles.includes(user.role as UserRoleType)) {
      return false;
    }
    
    // Check permission-based access
    if (item.permissions) {
      return item.permissions.every(permission => 
        hasPermission(user.role as UserRoleType, permission)
      );
    }
    
    return true;
  };

  const isItemActive = (path?: string): boolean => {
    if (!path) return false;
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const navigationItems: NavigationItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <Dashboard />,
      children: [
        {
          id: 'super-admin-dashboard',
          label: 'Super Admin',
          icon: <AdminPanelSettings />,
          path: '/dashboard/super-admin',
          roles: ['super_admin'],
        },
        {
          id: 'admin-dashboard',
          label: 'Admin',
          icon: <Settings />,
          path: '/dashboard/admin',
          roles: ['admin'],
        },
        {
          id: 'tech-support-dashboard',
          label: 'Tech Support',
          icon: <Support />,
          path: '/dashboard/tech-support',
          roles: ['tech_support'],
        },
        {
          id: 'agency-dashboard',
          label: 'Agency',
          icon: <Business />,
          path: '/dashboard/agency',
          roles: ['agency'],
        },
        {
          id: 'media-buyer-dashboard',
          label: 'Media Buyer',
          icon: <TrendingUp />,
          path: '/dashboard/media-buyer',
          roles: ['media_buyer'],
        },
      ],
    },
    {
      id: 'campaigns',
      label: 'Campaigns',
      icon: <Campaign />,
      path: '/campaigns',
      roles: ['super_admin', 'admin', 'agency', 'media_buyer'],
      permissions: ['campaigns.view'],
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: <Analytics />,
      path: '/analytics',
      roles: ['super_admin', 'admin', 'agency', 'media_buyer'],
      permissions: ['analytics.view'],
    },
    {
      id: 'ai-assistant',
      label: 'AI Assistant',
      icon: <SmartToy />,
      path: '/ai-assistant',
      roles: ['super_admin', 'admin', 'agency', 'media_buyer'],
      permissions: ['ai.access'],
    },
    {
      id: 'users',
      label: 'User Management',
      icon: <People />,
      path: '/users',
      roles: ['super_admin', 'admin'],
      permissions: ['users.view'],
    },
    {
      id: 'teams',
      label: 'Team Management',
      icon: <Group />,
      path: '/teams',
      roles: ['super_admin', 'admin', 'agency'],
      permissions: ['teams.view'],
    },
    {
      id: 'billing',
      label: 'Billing',
      icon: <Payment />,
      path: '/billing',
      roles: ['super_admin', 'admin', 'agency'],
      permissions: ['billing.view'],
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: <Assessment />,
      path: '/reports',
      roles: ['super_admin', 'admin', 'agency'],
      permissions: ['reports.view'],
    },
    {
      id: 'system',
      label: 'System',
      icon: <Storage />,
      children: [
        {
          id: 'system-health',
          label: 'System Health',
          icon: <Security />,
          path: '/system/health',
          roles: ['super_admin', 'tech_support'],
          permissions: ['system.monitor'],
        },
        {
          id: 'performance-monitoring',
          label: 'Performance Monitor',
          icon: <Speed />,
          path: '/system/performance',
          roles: ['super_admin', 'admin', 'tech_support'],
          permissions: ['system.monitor'],
        },
        {
          id: 'audit-logs',
          label: 'Audit Logs',
          icon: <Security />,
          path: '/system/audit',
          roles: ['super_admin', 'admin'],
          permissions: ['system.audit'],
        },
        {
          id: 'notifications',
          label: 'Notifications',
          icon: <Notifications />,
          path: '/system/notifications',
          roles: ['super_admin', 'admin'],
          permissions: ['system.notifications'],
        },
      ],
    },
    {
      id: 'support',
      label: 'Support',
      icon: <Help />,
      children: [
        {
          id: 'help-center',
          label: 'Help Center',
          icon: <Help />,
          path: '/support/help',
        },
        {
          id: 'contact-support',
          label: 'Contact Support',
          icon: <Support />,
          path: '/support/contact',
        },
        {
          id: 'bug-reports',
          label: 'Bug Reports',
          icon: <BugReport />,
          path: '/support/bugs',
          roles: ['super_admin', 'admin', 'tech_support'],
        },
      ],
    },
  ];

  const renderNavigationItem = (item: NavigationItem, level: number = 0) => {
    if (!isItemVisible(item)) return null;

    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.id);
    const isActive = isItemActive(item.path);
    const hasVisibleChildren = item.children?.some(child => isItemVisible(child));

    return (
      <React.Fragment key={item.id}>
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => handleItemClick(item)}
            selected={isActive}
            sx={{
              pl: 2 + level * 2,
              borderRadius: 1,
              mx: 1,
              mb: 0.5,
              '&.Mui-selected': {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
                '& .MuiListItemIcon-root': {
                  color: 'primary.contrastText',
                },
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 40,
                color: isActive ? 'inherit' : 'text.secondary',
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.label}
              primaryTypographyProps={{
                variant: 'body2',
                fontWeight: isActive ? 600 : 400,
              }}
            />
            {item.badge && (
              <Chip
                label={item.badge}
                size="small"
                color="error"
                sx={{ height: 20, fontSize: '0.75rem' }}
              />
            )}
            {hasChildren && hasVisibleChildren && (
              isExpanded ? <ExpandLess /> : <ExpandMore />
            )}
          </ListItemButton>
        </ListItem>
        
        {hasChildren && hasVisibleChildren && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children?.map(child => renderNavigationItem(child, level + 1))}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  const getRoleDisplayName = (role: string) => {
    const roleMap: Record<string, string> = {
      super_admin: 'Super Admin',
      admin: 'Admin',
      tech_support: 'Tech Support',
      agency: 'Agency',
      media_buyer: 'Media Buyer',
    };
    return roleMap[role] || role;
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1,
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography variant="h6" color="primary.contrastText" fontWeight="bold">
              A
            </Typography>
          </Box>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              AdSellers
            </Typography>
            {user && (
              <Typography variant="caption" color="text.secondary">
                {getRoleDisplayName(user.role as UserRoleType)}
              </Typography>
            )}
          </Box>
        </Box>
      </Toolbar>
      
      <Divider />
      
      <Box sx={{ flexGrow: 1, overflow: 'auto', py: 1 }}>
        <List>
          {navigationItems.map(item => renderNavigationItem(item))}
        </List>
      </Box>
      
      <Divider />
      
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Version 1.0.0
        </Typography>
      </Box>
    </Box>
  );
};

export default Sidebar;