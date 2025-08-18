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
import { useTranslation } from 'react-i18next';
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
  ManageAccounts,
  AttachMoney,
  Shield,
  Api,
  Insights,
  CloudSync,
  FolderOpen,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { UserRoleType, hasPermission } from '../../types/auth';
import Logo from '../common/Logo';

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
  const { t } = useTranslation();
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

  const getRoleBasedPath = (basePath: string): string => {
    if (!user?.role) return basePath;
    
    const rolePathMap: Record<UserRoleType, string> = {
      'super_admin': '/superadmin',
      'admin': '/admin',
      'tech_support': '/support',
      'agency': '/agency',
      'media_buyer': '/mediabuyer'
    };
    
    const rolePrefix = rolePathMap[user.role as UserRoleType] || '';
    return `${rolePrefix}${basePath}`;
  };

  const navigationItems: NavigationItem[] = [
    {
      id: 'dashboard',
      label: t('navigation.dashboard'),
      icon: <Dashboard />,
      children: [
        {
          id: 'super-admin-dashboard',
          label: t('dashboard.superAdmin.title'),
          icon: <AdminPanelSettings />,
          path: '/superadmin/overview',
          roles: ['super_admin'],
        },
        {
          id: 'admin-dashboard',
          label: t('dashboard.admin.title'),
          icon: <Settings />,
          path: '/admin/overview',
          roles: ['admin'],
        },
        {
          id: 'tech-support-dashboard',
          label: t('dashboard.techSupport.title'),
          icon: <Support />,
          path: '/support/overview',
          roles: ['tech_support'],
        },
        {
          id: 'agency-dashboard',
          label: t('dashboard.agency.title'),
          icon: <Business />,
          path: '/agency/overview',
          roles: ['agency'],
        },
        {
          id: 'media-buyer-dashboard',
          label: t('dashboard.mediaBuyer.title'),
          icon: <TrendingUp />,
          path: '/mediabuyer/campaigns',
          roles: ['media_buyer'],
        },
      ],
    },
    // Core Features Group
    {
      id: 'core-features',
      label: 'Core Features',
      icon: <Campaign />,
      children: [
        {
          id: 'projects',
          label: t('navigation.projects'),
          icon: <FolderOpen />,
          path: getRoleBasedPath('/projects'),
          roles: ['super_admin', 'admin', 'agency', 'media_buyer'],
        },
        {
          id: 'campaigns',
          label: t('navigation.campaigns'),
          icon: <Campaign />,
          path: getRoleBasedPath('/campaigns'),
          roles: ['super_admin', 'admin', 'agency', 'media_buyer'],
          permissions: ['campaign:read'],
        },
        {
          id: 'analytics',
          label: t('navigation.analytics'),
          icon: <Analytics />,
          path: getRoleBasedPath('/analytics'),
          roles: ['super_admin', 'admin', 'agency', 'media_buyer'],
          permissions: ['analytics:read'],
        },
        {
          id: 'ai-assistant',
          label: t('navigation.aiAssistant'),
          icon: <SmartToy />,
          path: getRoleBasedPath('/ai-assistant'),
          roles: ['super_admin', 'admin', 'agency', 'media_buyer'],
        },
      ],
    },
    // Standard Management Group
    {
      id: 'standard-management',
      label: 'Management',
      icon: <People />,
      children: [
        {
          id: 'users',
          label: t('navigation.userManagement'),
          icon: <People />,
          path: getRoleBasedPath('/users'),
          roles: ['super_admin', 'admin', 'tech_support', 'media_buyer'],
          permissions: ['user:read'],
        },
        {
          id: 'teams',
          label: t('navigation.teamManagement'),
          icon: <Group />,
          path: getRoleBasedPath('/teams'),
          roles: ['super_admin', 'admin', 'agency', 'tech_support', 'media_buyer'],
          permissions: ['team:read'],
        },
        {
          id: 'notifications',
          label: t('navigation.notifications'),
          icon: <Notifications />,
          path: getRoleBasedPath('/notifications'),
          roles: ['super_admin', 'admin'],
          permissions: ['notification:manage'],
        },
        {
          id: 'billing',
          label: t('navigation.billing'),
          icon: <Payment />,
          path: getRoleBasedPath('/billing'),
          roles: ['super_admin', 'admin', 'agency'],
          permissions: ['billing:read'],
        },
        {
          id: 'reports',
          label: t('navigation.reports'),
          icon: <Assessment />,
          path: getRoleBasedPath('/reports'),
          roles: ['super_admin', 'admin', 'agency', 'tech_support', 'media_buyer'],
        },
      ],
    },
    // Enhanced SuperAdmin-specific navigation sections
    {
      id: 'platform-management',
      label: t('navigation.platformManagement'),
      icon: <ManageAccounts />,
      roles: ['super_admin'],
      children: [
        {
          id: 'organizations',
          label: t('navigation.organizations'),
          icon: <Business />,
          path: '/superadmin/platform/organizations',
          roles: ['super_admin'],
        },
        {
          id: 'global-users',
          label: t('navigation.globalUsers'),
          icon: <People />,
          path: '/superadmin/platform/users',
          roles: ['super_admin'],
        },
        {
          id: 'roles-permissions',
          label: t('navigation.rolesPermissions'),
          icon: <Security />,
          path: '/superadmin/platform/roles',
          roles: ['super_admin'],
        },
      ],
    },
    {
      id: 'financial-management',
      label: t('navigation.financialManagement'),
      icon: <AttachMoney />,
      roles: ['super_admin'],
      children: [
        {
          id: 'revenue-analytics',
          label: t('navigation.revenueAnalytics'),
          icon: <TrendingUp />,
          path: '/superadmin/financial/revenue',
          roles: ['super_admin'],
        },
        {
          id: 'billing-oversight',
          label: t('navigation.billingOversight'),
          icon: <AccountBalance />,
          path: '/superadmin/financial/billing',
          roles: ['super_admin'],
        },
        {
          id: 'payment-processing',
          label: t('navigation.paymentProcessing'),
          icon: <Payment />,
          path: '/superadmin/financial/payments',
          roles: ['super_admin'],
        },
      ],
    },
    {
      id: 'system-administration',
      label: t('navigation.systemAdministration'),
      icon: <Settings />,
      roles: ['super_admin'],
      children: [
        {
          id: 'system-health',
          label: t('navigation.systemHealth'),
          icon: <Security />,
          path: '/superadmin/system/health',
          roles: ['super_admin'],
        },
        {
          id: 'system-config',
          label: t('navigation.systemConfiguration'),
          icon: <Settings />,
          path: '/superadmin/system/config',
          roles: ['super_admin'],
        },
        {
          id: 'database-admin',
          label: t('navigation.databaseAdmin'),
          icon: <Storage />,
          path: '/superadmin/system/database',
          roles: ['super_admin'],
        },
        {
          id: 'backup-recovery',
          label: t('navigation.backupRecovery'),
          icon: <CloudSync />,
          path: '/superadmin/system/backup',
          roles: ['super_admin'],
        },
      ],
    },
    {
      id: 'security-compliance',
      label: t('navigation.securityCompliance'),
      icon: <Shield />,
      roles: ['super_admin'],
      children: [
        {
          id: 'security-dashboard',
          label: t('navigation.securityDashboard'),
          icon: <Security />,
          path: '/superadmin/security/dashboard',
          roles: ['super_admin'],
        },
        {
          id: 'compliance-reports',
          label: t('navigation.complianceReports'),
          icon: <Assessment />,
          path: '/superadmin/security/compliance',
          roles: ['super_admin'],
        },
        {
          id: 'data-protection',
          label: t('navigation.dataProtection'),
          icon: <Shield />,
          path: '/superadmin/security/data-protection',
          roles: ['super_admin'],
        },
      ],
    },
    {
      id: 'advanced-analytics',
      label: t('navigation.advancedAnalytics'),
      icon: <Insights />,
      roles: ['super_admin'],
      children: [
        {
          id: 'cross-platform-insights',
          label: t('navigation.crossPlatformInsights'),
          icon: <Analytics />,
          path: '/superadmin/analytics/insights',
          roles: ['super_admin'],
        },
        {
          id: 'ai-performance',
          label: t('navigation.aiPerformance'),
          icon: <SmartToy />,
          path: '/superadmin/analytics/ai-metrics',
          roles: ['super_admin'],
        },
        {
          id: 'user-behavior',
          label: t('navigation.userBehavior'),
          icon: <People />,
          path: '/superadmin/analytics/user-behavior',
          roles: ['super_admin'],
        },
      ],
    },
    {
      id: 'api-management',
      label: t('navigation.apiManagement'),
      icon: <Api />,
      roles: ['super_admin'],
      children: [
        {
          id: 'api-monitoring',
          label: t('navigation.apiMonitoring'),
          icon: <Speed />,
          path: '/superadmin/api/monitoring',
          roles: ['super_admin'],
        },
        {
          id: 'api-keys',
          label: t('navigation.apiKeys'),
          icon: <Security />,
          path: '/superadmin/api/keys',
          roles: ['super_admin'],
        },
        {
          id: 'integrations',
          label: t('navigation.integrations'),
          icon: <CloudSync />,
          path: '/superadmin/api/integrations',
          roles: ['super_admin'],
        },
      ],
    },
    {
      id: 'support',
      label: t('navigation.support'),
      icon: <Help />,
      children: [
        {
          id: 'help-center',
          label: t('navigation.helpCenter'),
          icon: <Help />,
          path: getRoleBasedPath('/help'),
          roles: ['super_admin', 'admin', 'tech_support', 'agency', 'media_buyer'],
        },
        {
          id: 'contact-support',
          label: t('navigation.contactSupport'),
          icon: <Support />,
          path: getRoleBasedPath('/contact'),
          roles: ['super_admin', 'admin', 'tech_support', 'agency', 'media_buyer'],
        },
        {
          id: 'bug-reports',
          label: t('navigation.bugReports'),
          icon: <BugReport />,
          path: getRoleBasedPath('/bugs'),
          roles: ['super_admin', 'admin', 'tech_support', 'agency', 'media_buyer'],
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
            component={item.path ? 'button' : 'div'}
            role={item.path ? 'menuitem' : 'button'}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-haspopup={hasChildren ? 'true' : undefined}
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
            <Box component="div" sx={{ pl: 0 }}>
              {item.children?.map(child => renderNavigationItem(child, level + 1))}
            </Box>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  const getRoleDisplayName = (role: string) => {
    const roleMap: Record<string, string> = {
      super_admin: t('dashboard.superAdmin.title'),
      admin: t('dashboard.admin.title'),
      tech_support: t('dashboard.techSupport.title'),
      agency: t('dashboard.agency.title'),
      media_buyer: t('dashboard.mediaBuyer.title'),
    };
    return roleMap[role] || role;
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
          <Logo size="small" variant="icon" />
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
        <List component="nav" aria-label="main navigation">
          {navigationItems.map(item => renderNavigationItem(item))}
        </List>
      </Box>
      
      <Divider />
      
      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          {t('common.version')} {import.meta.env.VITE_APP_VERSION}
        </Typography>
      </Box>
    </Box>
  );
};

export default Sidebar;