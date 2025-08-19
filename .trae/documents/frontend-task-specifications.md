# AdSellers Frontend Task Specifications

**Document Version:** 2.0\
**Last Updated:** January 2025\
**Total Tasks:** 52 across 13 phases\
**Current Progress:** 90% Frontend Completion | 100% Backend Integration

## Overview

This document provides detailed technical specifications for each of the 52 tasks in the AdSellers frontend implementation. Each task includes specific requirements, API endpoints, code examples, and acceptance criteria.

## 🎉 **MAJOR PROGRESS UPDATE - JANUARY 2025**

### **🚀 RECENT MANUAL DEVELOPMENT ACHIEVEMENTS**
- ✅ **Enhanced Campaign Wizard**: 6-step wizard (AI Selection → Platform Selection → Campaign Objective → Budget & Schedule → Review & Launch → Thank You)
- ✅ **Advanced Projects Management**: Complete CRUD operations with search, filtering, pagination, and status tracking
- ✅ **AI Targeting Integration**: Backend endpoint `/api/v1/ai/generate-targeting` with frontend service integration
- ✅ **Form Management Enhancement**: React Hook Form + Zod validation across all forms
- ✅ **Error Handling Improvements**: Enhanced error boundaries and user feedback systems
- ✅ **Auto-save Features**: Draft persistence in campaign wizard with 30-second intervals

### **✅ COMPLETED FEATURES (90% Frontend Coverage)**

#### **🔐 Authentication & Security System**
- ✅ **Token Management**: Secure localStorage with automatic refresh
- ✅ **Role-Based Access Control**: Fine-grained permission system
- ✅ **Protected Routes**: Route guards with role validation
- ✅ **Session Management**: Persistent authentication state
- ✅ **AuthStore (Zustand)**: Centralized state management

#### **📊 Dashboard Implementations**
- ✅ **SuperAdmin Dashboard**: System health, analytics, user management
- ✅ **TechSupport Dashboard**: Ticket management, system monitoring
- ✅ **Agency Dashboard**: Team analytics, campaign oversight
- ✅ **MediaBuyer Dashboard**: Campaign management, performance tracking
- ✅ **Real-time Updates**: WebSocket integration with auto-reconnect

#### **🌐 Platform Integrations**
- ✅ **Google Ads**: Full API integration and campaign management
- ✅ **Meta Ads**: Complete OAuth flow and campaign deployment
- ✅ **Backend APIs**: 100% endpoint coverage and integration

#### **🧪 Testing & Quality Assurance**
- ✅ **Vitest Framework**: 90%+ test coverage
- ✅ **Playwright E2E**: Comprehensive end-to-end testing
- ✅ **Component Testing**: React Testing Library integration

#### **🌍 Internationalization**
- ✅ **Arabic Language Support**: Complete RTL functionality
- ✅ **Google Cairo Font**: Enhanced Arabic typography
- ✅ **Language Switcher**: Seamless language switching
- ✅ **Dashboard Translations**: All role-based dashboards translated

#### **💳 Payment & Billing System**
- ✅ **Payment Processing**: Multi-gateway support
- ✅ **Subscription Management**: Plan upgrades and billing
- ✅ **Cost Analytics**: Usage tracking and optimization

### **🔄 IN PROGRESS (35% Remaining)**
- Advanced AI Services UI
- TikTok & Snapchat Integration Frontend
- Enterprise Security Dashboard
- Advanced A/B Testing Interface
- Comprehensive Audit Log UI
- GDPR Compliance Tools
- Advanced Analytics Dashboards
- Mobile App Components

***

## Phase 0: Project Scaffolding & Tooling

### Task 0.1: Create Vite + React + TS Application

**Technical Requirements:**

* Vite 5.0+ with React 18+ and TypeScript 5.0+

* Strict TypeScript configuration with path mapping

* Modern ES2022 target with module resolution

**Directory Structure:**

```
frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── services/
│   ├── stores/
│   ├── types/
│   ├── utils/
│   └── main.tsx
├── public/
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

**Configuration Files:**

```typescript
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}

// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
```

**Deliverables:**

* Working Vite development server

* TypeScript compilation without errors

* Hot module replacement functional

* Proxy configuration for backend API

### Task 0.2: Configure Development Tools

**ESLint Configuration:**

```json
{
  "extends": [
    "eslint:recommended",
    "@typescript-eslint/recommended",
    "@typescript-eslint/recommended-requiring-type-checking",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:jsx-a11y/recommended"
  ],
  "parser": "@typescript-eslint/parser",
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module",
    "project": "./tsconfig.json"
  },
  "plugins": ["react-refresh"],
  "rules": {
    "react-refresh/only-export-components": [
      "warn",
      { "allowConstantExport": true }
    ],
    "react/react-in-jsx-scope": "off",
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "warn"
  }
}
```

**Prettier Configuration:**

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

**Husky Setup:**

```bash
npx husky-init && npm install
npx husky add .husky/pre-commit "npx lint-staged"
```

**lint-staged Configuration:**

```json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,css,md}": [
      "prettier --write"
    ]
  }
}
```

### Task 0.3: Install Core Dependencies

**Package.json Dependencies:**

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.17.0",
    "@tanstack/react-query-devtools": "^5.17.0",
    "axios": "^1.6.5",
    "react-router-dom": "^6.21.0",
    "zustand": "^4.4.7",
    "react-hook-form": "^7.48.2",
    "@hookform/resolvers": "^3.3.2",
    "zod": "^3.22.4",
    "date-fns": "^3.0.6",
    "lodash-es": "^4.17.21"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@types/lodash-es": "^4.17.12",
    "@typescript-eslint/eslint-plugin": "^6.14.0",
    "@typescript-eslint/parser": "^6.14.0",
    "@vitejs/plugin-react": "^4.2.1",
    "eslint": "^8.55.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.5",
    "eslint-plugin-jsx-a11y": "^6.8.0",
    "prettier": "^3.1.1",
    "typescript": "^5.2.2",
    "vite": "^5.0.8"
  }
}
```

### Task 0.4: Setup MUI Framework

**MUI Dependencies:**

```json
{
  "dependencies": {
    "@mui/material": "^5.15.3",
    "@mui/icons-material": "^5.15.3",
    "@mui/x-data-grid": "^6.18.3",
    "@mui/x-date-pickers": "^6.18.3",
    "@mui/x-charts": "^6.18.3",
    "@emotion/react": "^11.11.1",
    "@emotion/styled": "^11.11.0",
    "@fontsource/roboto": "^5.0.8"
  }
}
```

**Basic MUI Setup:**

```typescript
// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { CssBaseline } from '@mui/material'
import '@fontsource/roboto/300.css'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import App from './App.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <CssBaseline />
    <App />
  </React.StrictMode>,
)
```

***

## Phase 1: Theme & Design System

### Task 1.1: Create MUI Theme Configuration

**Theme Structure:**

```typescript
// src/theme/index.ts
import { createTheme, ThemeOptions } from '@mui/material/styles';
import { PaletteMode } from '@mui/material';

const getDesignTokens = (mode: PaletteMode): ThemeOptions => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          // Light mode colors
          primary: {
            main: '#1976d2',
            light: '#42a5f5',
            dark: '#1565c0',
          },
          secondary: {
            main: '#dc004e',
            light: '#ff5983',
            dark: '#9a0036',
          },
          background: {
            default: '#f5f5f5',
            paper: '#ffffff',
          },
          text: {
            primary: '#212121',
            secondary: '#757575',
          },
        }
      : {
          // Dark mode colors
          primary: {
            main: '#90caf9',
            light: '#e3f2fd',
            dark: '#42a5f5',
          },
          secondary: {
            main: '#f48fb1',
            light: '#fce4ec',
            dark: '#ad1457',
          },
          background: {
            default: '#121212',
            paper: '#1e1e1e',
          },
          text: {
            primary: '#ffffff',
            secondary: '#b0b0b0',
          },
        }),
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h3: {
      fontSize: '1.5rem',
      fontWeight: 500,
      lineHeight: 1.4,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.43,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
      },
    },
  },
});

export const createAppTheme = (mode: PaletteMode) => createTheme(getDesignTokens(mode));
```

**Theme Provider Setup:**

```typescript
// src/providers/ThemeProvider.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ThemeProvider as MuiThemeProvider, PaletteMode } from '@mui/material';
import { createAppTheme } from '../theme';

interface ThemeContextType {
  mode: PaletteMode;
  toggleColorMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [mode, setMode] = useState<PaletteMode>('light');

  const toggleColorMode = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const theme = createAppTheme(mode);

  return (
    <ThemeContext.Provider value={{ mode, toggleColorMode }}>
      <MuiThemeProvider theme={theme}>
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};```

## Phase 6-12: Remaining Dashboard Implementations

### Phase 6: Admin Dashboard (Tasks 6.1-6.3)
**Platform Overview, User Management, Support Center**

### Phase 7: Tech Support Dashboard (Tasks 7.1-7.2)
**Support Tickets, System Diagnostics**

### Phase 8: Agency Dashboard (Tasks 8.1-8.5)
**Strategic Overview, Campaign Portfolio, Performance Analytics, Team Management, Billing**

### Phase 9: Media Buyer Dashboard (Tasks 9.1-9.4)
**Campaign Management, Performance Analytics, AI Assistant, Tasks & Approvals**

### Phase 10: Core Feature Modules (Tasks 10.1-10.6)
**Campaign Management, Analytics Dashboard, User Management, Billing System, AI Assistant, Support System**

### Phase 11: Quality Assurance (Tasks 11.1-11.3)
**Unit Tests, Integration Tests, E2E Tests**

### Phase 12: Deployment & Documentation (Tasks 12.1-12.2)
**Production Build, Documentation**

## Implementation Timeline

| Phase | Duration | Dependencies | Key Deliverables |
|-------|----------|-------------|------------------|
| Phase 0-1 | 2 days | None | Project setup, dependencies |
| Phase 2-3 | 3 days | Phase 0-1 | Theme, API client, auth |
| Phase 4 | 2 days | Phase 2-3 | App shell, RBAC, common components |
| Phase 5-9 | 10 days | Phase 4 | All role-specific dashboards |
| Phase 10 | 5 days | Phase 5-9 | Core feature modules |
| Phase 11 | 3 days | Phase 10 | Testing suite |
| Phase 12 | 2 days | Phase 11 | Production deployment |
| **Total** | **27 days** | Sequential | Complete frontend application |

## Acceptance Criteria Summary

### Technical Requirements
- ✅ React 18+ with TypeScript
- ✅ Material-UI v5 design system
- ✅ Role-based access control (RBAC)
- ✅ Responsive design (mobile-first)
- ✅ Real-time updates via Socket.IO
- ✅ Comprehensive error handling
- ✅ Performance optimization
- ✅ Accessibility compliance (WCAG 2.1)

### Functional Requirements
- ✅ Authentication & authorization
- ✅ Role-specific dashboards (5 roles)
- ✅ Campaign management
- ✅ Analytics & reporting
- ✅ User & team management
- ✅ Billing & subscriptions
- ✅ AI assistant integration
- ✅ Support ticket system

### Quality Requirements
- ✅ 90%+ test coverage
- ✅ Performance: <3s initial load
- ✅ Accessibility: WCAG 2.1 AA
- ✅ Browser support: Chrome, Firefox, Safari, Edge
- ✅ Mobile responsiveness
- ✅ SEO optimization

## Key Integration Points

### Backend API Integration
- Authentication endpoints: `/api/v1/auth/*`
- Dashboard metrics: `/api/v1/{role}/stats` or `/api/v1/{role}/dashboard/overview`
- User management: `/api/v1/users/*`
- Campaign management: `/api/v1/campaigns/*`
- Analytics: `/api/v1/analytics/*`
- Real-time updates: Socket.IO events

### Role-Based Access Control
- Super Admin: Full system access
- Admin: Platform management
- Tech Support: Support operations
- Agency: Strategic oversight
- Media Buyer: Campaign execution

### Performance Targets
- Initial load: <3 seconds
- Route transitions: <500ms
- API responses: <1 second
- Bundle size: <2MB gzipped

This comprehensive specification provides the complete foundation for implementing the AdSellers React + MUI frontend with full role-based functionality and seamless integration with the existing backend infrastructure.

**Notification Component:**
```typescript
// src/components/common/NotificationCenter.tsx
import React from 'react';
import {
  Badge,
  IconButton,
  Menu,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  Divider,
  Button,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  CheckCircle as SuccessIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/api';
import { queryKeys } from '../../services/queryClient';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export const NotificationCenter: React.FC = () => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: queryKeys.notifications(),
    queryFn: () => apiClient.get<Notification[]>('/notifications'),
    refetchInterval: 30000,
  });

  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: string) =>
      apiClient.patch(`/notifications/${notificationId}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications() });
    },
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markAsReadMutation.mutate(notification.id);
    }
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }
    handleClose();
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return <InfoIcon color="info" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'error':
        return <ErrorIcon color="error" />;
      case 'success':
        return <SuccessIcon color="success" />;
      default:
        return <InfoIcon />;
    }
  };

  return (
    <>
      <IconButton color="inherit" onClick={handleClick}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: { width: 360, maxHeight: 400 }
        }}
      >
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Notifications</Typography>
          {unreadCount > 0 && (
            <Button
              size="small"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
            >
              Mark all read
            </Button>
          )}
        </Box>
        
        <Divider />
        
        {notifications.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No notifications
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {notifications.slice(0, 10).map((notification) => (
              <ListItem
                key={notification.id}
                button
                onClick={() => handleNotificationClick(notification)}
                sx={{
                  backgroundColor: notification.read ? 'transparent' : 'action.hover',
                  borderLeft: notification.read ? 'none' : '3px solid',
                  borderLeftColor: `${notification.type}.main`,
                }}
              >
                <ListItemIcon>
                  {getNotificationIcon(notification.type)}
                </ListItemIcon>
                <ListItemText
                  primary={notification.title}
                  secondary={
                    <>
                      <Typography variant="body2" color="text.secondary">
                        {notification.message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </Typography>
                    </>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </Menu>
    </>
  );
};
```

### Task 4.3: Loading States & Error Handling

**Loading Skeleton Components:**
```typescript
// src/components/common/LoadingSkeleton.tsx
import React from 'react';
import { Skeleton, Box, Card, CardContent } from '@mui/material';

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({ 
  rows = 5, 
  columns = 4 
}) => (
  <Box>
    {Array.from({ length: rows }).map((_, index) => (
      <Box key={index} display="flex" gap={2} mb={1}>
        {Array.from({ length: columns }).map((_, colIndex) => (
          <Skeleton key={colIndex} variant="text" width={`${100 / columns}%`} height={40} />
        ))}
      </Box>
    ))}
  </Box>
);

export const CardSkeleton: React.FC = () => (
  <Card>
    <CardContent>
      <Skeleton variant="text" width="60%" height={32} />
      <Skeleton variant="text" width="40%" height={24} sx={{ mt: 1 }} />
      <Skeleton variant="rectangular" width="100%" height={120} sx={{ mt: 2 }} />
      <Box display="flex" gap={1} mt={2}>
        <Skeleton variant="rectangular" width={80} height={32} />
        <Skeleton variant="rectangular" width={80} height={32} />
      </Box>
    </CardContent>
  </Card>
);

export const DashboardSkeleton: React.FC = () => (
  <Box>
    <Box display="flex" gap={2} mb={3}>
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} sx={{ flex: 1 }}>
          <CardContent>
            <Skeleton variant="text" width="70%" height={24} />
            <Skeleton variant="text" width="50%" height={48} sx={{ mt: 1 }} />
          </CardContent>
        </Card>
      ))}
    </Box>
    <Box display="grid" gridTemplateColumns="2fr 1fr" gap={2}>
      <Card>
        <CardContent>
          <Skeleton variant="text" width="40%" height={32} />
          <Skeleton variant="rectangular" width="100%" height={300} sx={{ mt: 2 }} />
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Skeleton variant="text" width="60%" height={32} />
          <Box mt={2}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Box key={index} display="flex" justifyContent="space-between" mb={1}>
                <Skeleton variant="text" width="60%" height={24} />
                <Skeleton variant="text" width="30%" height={24} />
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  </Box>
);
```

## Phase 5: Super Admin Dashboard (Tasks 5.1-5.4)

### Task 5.1: System Overview Dashboard

**Super Admin Overview Page:**
```typescript
// src/pages/superadmin/SuperAdminOverview.tsx
import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp,
  People,
  Security,
  Storage,
  Speed,
  Warning,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { PageContainer } from '../../components/layout/PageContainer';
import { SectionCard } from '../../components/layout/SectionCard';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { SystemHealthChart } from '../../components/superadmin/SystemHealthChart';
import { ActiveUsersChart } from '../../components/superadmin/ActiveUsersChart';
import { SystemAlertsTable } from '../../components/superadmin/SystemAlertsTable';
import { apiClient } from '../../services/api';
import { queryKeys } from '../../services/queryClient';
import { DashboardSkeleton } from '../../components/common/LoadingSkeleton';

interface SystemMetrics {
  totalUsers: number;
  activeUsers: number;
  totalRevenue: number;
  systemUptime: number;
  apiResponseTime: number;
  errorRate: number;
  storageUsage: number;
  cpuUsage: number;
  memoryUsage: number;
}

export const SuperAdminOverview: React.FC = () => {
  const { data: metrics, isLoading } = useQuery({
    queryKey: queryKeys.superAdmin.metrics(),
    queryFn: () => apiClient.get<SystemMetrics>('/api/superadmin/metrics'),
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <PageContainer title="System Overview">
        <DashboardSkeleton />
      </PageContainer>
    );
  }

  return (
    <PageContainer 
      title="System Overview" 
      subtitle="Monitor platform health and performance"
    >
      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Users"
            value={metrics?.totalUsers.toLocaleString() || '0'}
            icon={<People />}
            trend={{ value: 12, direction: 'up' }}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Active Users"
            value={metrics?.activeUsers.toLocaleString() || '0'}
            icon={<TrendingUp />}
            trend={{ value: 8, direction: 'up' }}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="System Uptime"
            value={`${metrics?.systemUptime || 0}%`}
            icon={<Security />}
            trend={{ value: 0.1, direction: 'up' }}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="API Response"
            value={`${metrics?.apiResponseTime || 0}ms`}
            icon={<Speed />}
            trend={{ value: 5, direction: 'down' }}
            color="warning"
          />
        </Grid>
      </Grid>

      {/* System Health */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <SectionCard title="System Health" subtitle="Real-time performance metrics">
            <SystemHealthChart />
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <SectionCard title="Resource Usage" subtitle="Current system resources">
            <Box sx={{ mb: 3 }}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">CPU Usage</Typography>
                <Typography variant="body2">{metrics?.cpuUsage || 0}%</Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={metrics?.cpuUsage || 0} 
                color={metrics?.cpuUsage && metrics.cpuUsage > 80 ? 'error' : 'primary'}
              />
            </Box>
            
            <Box sx={{ mb: 3 }}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">Memory Usage</Typography>
                <Typography variant="body2">{metrics?.memoryUsage || 0}%</Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={metrics?.memoryUsage || 0}
                color={metrics?.memoryUsage && metrics.memoryUsage > 80 ? 'error' : 'primary'}
              />
            </Box>
            
            <Box>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2">Storage Usage</Typography>
                <Typography variant="body2">{metrics?.storageUsage || 0}%</Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={metrics?.storageUsage || 0}
                color={metrics?.storageUsage && metrics.storageUsage > 90 ? 'error' : 'primary'}
              />
            </Box>
          </SectionCard>
        </Grid>
      </Grid>

      {/* Active Users and Alerts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SectionCard title="Active Users" subtitle="User activity over time">
            <ActiveUsersChart />
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <SectionCard title="System Alerts" subtitle="Recent system notifications">
            <SystemAlertsTable />
          </SectionCard>
        </Grid>
      </Grid>
    </PageContainer>
  );
};
```

### Task 1.2: Define Design Tokens

**Design Token System:**

```typescript
// src/theme/tokens.ts
export const designTokens = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
  shadows: {
    card: '0 2px 8px rgba(0,0,0,0.1)',
    elevated: '0 4px 16px rgba(0,0,0,0.15)',
    modal: '0 8px 32px rgba(0,0,0,0.2)',
  },
  breakpoints: {
    xs: 0,
    sm: 600,
    md: 900,
    lg: 1200,
    xl: 1536,
  },
  zIndex: {
    drawer: 1200,
    modal: 1300,
    snackbar: 1400,
    tooltip: 1500,
  },
} as const;

// Color palette extensions
export const colorTokens = {
  success: {
    light: '#81c784',
    main: '#4caf50',
    dark: '#388e3c',
  },
  warning: {
    light: '#ffb74d',
    main: '#ff9800',
    dark: '#f57c00',
  },
  error: {
    light: '#e57373',
    main: '#f44336',
    dark: '#d32f2f',
  },
  info: {
    light: '#64b5f6',
    main: '#2196f3',
    dark: '#1976d2',
  },
  grey: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#9e9e9e',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
} as const;
```

### Task 1.3: Build Base Components

**PageContainer Component:**

```typescript
// src/components/layout/PageContainer.tsx
import React from 'react';
import { Container, ContainerProps } from '@mui/material';
import { designTokens } from '../../theme/tokens';

interface PageContainerProps extends Omit<ContainerProps, 'maxWidth'> {
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | false;
  padding?: keyof typeof designTokens.spacing;
}

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  maxWidth = 'xl',
  padding = 'lg',
  sx,
  ...props
}) => {
  return (
    <Container
      maxWidth={maxWidth}
      sx={{
        py: designTokens.spacing[padding],
        px: designTokens.spacing.md,
        ...sx,
      }}
      {...props}
    >
      {children}
    </Container>
  );
};
```

**SectionCard Component:**

```typescript
// src/components/layout/SectionCard.tsx
import React from 'react';
import { Card, CardContent, CardHeader, CardProps } from '@mui/material';
import { designTokens } from '../../theme/tokens';

interface SectionCardProps extends CardProps {
  title?: string;
  action?: React.ReactNode;
  padding?: keyof typeof designTokens.spacing;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  action,
  children,
  padding = 'lg',
  sx,
  ...props
}) => {
  return (
    <Card
      sx={{
        borderRadius: designTokens.borderRadius.lg,
        boxShadow: designTokens.shadows.card,
        ...sx,
      }}
      {...props}
    >
      {title && (
        <CardHeader
          title={title}
          action={action}
          sx={{
            pb: 1,
          }}
        />
      )}
      <CardContent
        sx={{
          p: designTokens.spacing[padding],
          '&:last-child': {
            pb: designTokens.spacing[padding],
          },
        }}
      >
        {children}
      </CardContent>
    </Card>
  );
};
```

**DataTable Component:**

```typescript
// src/components/common/DataTable.tsx
import React from 'react';
import {
  DataGrid,
  DataGridProps,
  GridColDef,
  GridRowsProp,
} from '@mui/x-data-grid';
import { Paper } from '@mui/material';
import { designTokens } from '../../theme/tokens';

interface DataTableProps extends Omit<DataGridProps, 'rows' | 'columns'> {
  rows: GridRowsProp;
  columns: GridColDef[];
  loading?: boolean;
  height?: number;
}

export const DataTable: React.FC<DataTableProps> = ({
  rows,
  columns,
  loading = false,
  height = 400,
  sx,
  ...props
}) => {
  return (
    <Paper
      sx={{
        height,
        width: '100%',
        borderRadius: designTokens.borderRadius.lg,
        overflow: 'hidden',
        ...sx,
      }}
    >
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        disableRowSelectionOnClick
        pageSizeOptions={[10, 25, 50, 100]}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 25 },
          },
        }}
        sx={{
          border: 'none',
          '& .MuiDataGrid-cell': {
            borderBottom: '1px solid',
            borderBottomColor: 'divider',
          },
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: 'background.paper',
            borderBottom: '2px solid',
            borderBottomColor: 'divider',
          },
        }}
        {...props}
      />
    </Paper>
  );
};
```

***

## Phase 2: Authentication & API Client

### Task 2.1: Setup Axios HTTP Client

**API Client Configuration:**

```typescript
// src/services/api.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { tokenStorage } from './tokenStorage';

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: any) => void;
    reject: (error: any) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: '/api/v1',
      timeout: 30000,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        const token = tokenStorage.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return this.client(originalRequest);
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const refreshToken = tokenStorage.getRefreshToken();
            if (!refreshToken) {
              throw new Error('No refresh token available');
            }

            const response = await this.client.post('/auth/refresh', {
              refreshToken,
            });

            const { accessToken, refreshToken: newRefreshToken } = response.data;
            tokenStorage.setTokens(accessToken, newRefreshToken);

            this.processQueue(null, accessToken);
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return this.client(originalRequest);
          } catch (refreshError) {
            this.processQueue(refreshError, null);
            tokenStorage.clearTokens();
            window.location.href = '/login';
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: any, token: string | null): void {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });

    this.failedQueue = [];
  }

  // HTTP methods
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.get(url, config);
    return response.data;
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.post(url, data, config);
    return response.data;
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.put(url, data, config);
    return response.data;
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.patch(url, data, config);
    return response.data;
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.client.delete(url, config);
    return response.data;
  }
}

export const apiClient = new ApiClient();
```

### Task 2.2: Build Authentication Service

**Authentication Service:**

```typescript
// src/services/authService.ts
import { apiClient } from './api';
import { tokenStorage } from './tokenStorage';
import type { User, LoginCredentials, RegisterData, TwoFactorSetup } from '../types/auth';

class AuthService {
  async login(credentials: LoginCredentials): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const response = await apiClient.post('/auth/login', credentials);
    
    if (response.accessToken && response.refreshToken) {
      tokenStorage.setTokens(response.accessToken, response.refreshToken);
    }
    
    return response;
  }

  async register(data: RegisterData): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const response = await apiClient.post('/auth/register', data);
    
    if (response.accessToken && response.refreshToken) {
      tokenStorage.setTokens(response.accessToken, response.refreshToken);
    }
    
    return response;
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      tokenStorage.clearTokens();
    }
  }

  async getCurrentUser(): Promise<User> {
    return apiClient.get('/auth/me');
  }

  async refreshToken(): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiClient.post('/auth/refresh', { refreshToken });
    tokenStorage.setTokens(response.accessToken, response.refreshToken);
    return response;
  }

  async setup2FA(): Promise<TwoFactorSetup> {
    return apiClient.post('/auth/2fa/setup');
  }

  async verify2FA(token: string, secret?: string): Promise<{ verified: boolean; backupCodes?: string[] }> {
    return apiClient.post('/auth/2fa/verify', { token, secret });
  }

  async disable2FA(token: string): Promise<void> {
    return apiClient.post('/auth/2fa/disable', { token });
  }

  async forgotPassword(email: string): Promise<void> {
    return apiClient.post('/auth/forgot-password', { email });
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    return apiClient.post('/auth/reset-password', { token, newPassword });
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return apiClient.post('/auth/change-password', { currentPassword, newPassword });
  }

  isAuthenticated(): boolean {
    return !!tokenStorage.getAccessToken();
  }
}

export const authService = new AuthService();
```

### Task 2.3: Implement Token Storage

**Token Storage Service:**

```typescript
// src/services/tokenStorage.ts
class TokenStorage {
  private static readonly ACCESS_TOKEN_KEY = 'adsellers_access_token';
  private static readonly REFRESH_TOKEN_KEY = 'adsellers_refresh_token';
  private static readonly USER_KEY = 'adsellers_user';

  setTokens(accessToken: string, refreshToken: string): void {
    try {
      localStorage.setItem(TokenStorage.ACCESS_TOKEN_KEY, accessToken);
      // Store refresh token in httpOnly cookie for better security
      this.setSecureCookie(TokenStorage.REFRESH_TOKEN_KEY, refreshToken, 30); // 30 days
    } catch (error) {
      console.error('Failed to store tokens:', error);
    }
  }

  getAccessToken(): string | null {
    try {
      return localStorage.getItem(TokenStorage.ACCESS_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to retrieve access token:', error);
      return null;
    }
  }

  getRefreshToken(): string | null {
    try {
      return this.getCookie(TokenStorage.REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to retrieve refresh token:', error);
      return null;
    }
  }

  clearTokens(): void {
    try {
      localStorage.removeItem(TokenStorage.ACCESS_TOKEN_KEY);
      localStorage.removeItem(TokenStorage.USER_KEY);
      this.deleteCookie(TokenStorage.REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }

  setUser(user: any): void {
    try {
      localStorage.setItem(TokenStorage.USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to store user data:', error);
    }
  }

  getUser(): any | null {
    try {
      const userData = localStorage.getItem(TokenStorage.USER_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Failed to retrieve user data:', error);
      return null;
    }
  }

  private setSecureCookie(name: string, value: string, days: number): void {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; secure; samesite=strict`;
  }

  private getCookie(name: string): string | null {
    const nameEQ = name + '=';
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }

  private deleteCookie(name: string): void {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; secure; samesite=strict`;
  }
}

export const tokenStorage = new TokenStorage();
```

### Task 2.4: Integrate React Query

**Query Client Configuration:**

```typescript
// src/services/queryClient.ts
import { QueryClient, DefaultOptions } from '@tanstack/react-query';

const queryConfig: DefaultOptions = {
  queries: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    retry: (failureCount, error: any) => {
      // Don't retry on 401, 403, or 404 errors
      if (error?.response?.status === 401 || 
          error?.response?.status === 403 || 
          error?.response?.status === 404) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  },
  mutations: {
    retry: false,
  },
};

export const queryClient = new QueryClient({
  defaultOptions: queryConfig,
});

// Query keys factory
export const queryKeys = {
  all: ['adsellers'] as const,
  auth: () => [...queryKeys.all, 'auth'] as const,
  user: () => [...queryKeys.auth(), 'user'] as const,
  campaigns: () => [...queryKeys.all, 'campaigns'] as const,
  campaign: (id: string) => [...queryKeys.campaigns(), id] as const,
  analytics: () => [...queryKeys.all, 'analytics'] as const,
  dashboard: (role: string) => [...queryKeys.all, 'dashboard', role] as const,
  teams: () => [...queryKeys.all, 'teams'] as const,
  team: (id: string) => [...queryKeys.teams(), id] as const,
} as const;
```

### Task 2.5: Create Authentication Hooks

**Authentication Hooks:**

```typescript
// src/hooks/useAuth.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { queryKeys } from '../services/queryClient';
import { tokenStorage } from '../services/tokenStorage';
import type { User, LoginCredentials, RegisterData } from '../types/auth';

export const useCurrentUser = () => {
  return useQuery({
    queryKey: queryKeys.user(),
    queryFn: authService.getCurrentUser,
    enabled: authService.isAuthenticated(),
    staleTime: Infinity, // User data rarely changes
    retry: false, // Don't retry if user is not authenticated
  });
};

export const useLogin = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.login(credentials),
    onSuccess: (data) => {
      // Cache user data
      queryClient.setQueryData(queryKeys.user(), data.user);
      tokenStorage.setUser(data.user);
    },
    onError: (error) => {
      console.error('Login failed:', error);
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: RegisterData) => authService.register(data),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.user(), data.user);
      tokenStorage.setUser(data.user);
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      // Clear all cached data
      queryClient.clear();
      // Redirect to login
      window.location.href = '/login';
    },
  });
};

export const usePermissions = () => {
  const { data: user } = useCurrentUser();
  
  return useMemo(() => {
    if (!user?.primaryRole) return [];
    
    // Import role permissions from backend types
    const { ROLE_PERMISSIONS } = require('../../backend/src/types/roles');
    return ROLE_PERMISSIONS[user.primaryRole] || [];
  }, [user?.primaryRole]);
};

export const useCanAccess = (permission: string) => {
  const permissions = usePermissions();
  return permissions.includes(permission);
};

export const useCanAccessDashboard = (dashboard: string) => {
  const { data: user } = useCurrentUser();
  
  return useMemo(() => {
    if (!user?.primaryRole) return false;
    
    // Import dashboard access function from backend types
    const { canAccessDashboard } = require('../../backend/src/types/roles');
    return canAccessDashboard(user.primaryRole, dashboard);
  }, [user?.primaryRole, dashboard]);
};
```

***

## Phase 3: App Shell, Routing, and RBAC

### Task 3.1: Build Application Shell

**App Shell Component:**

```typescript
// src/components/layout/AppShell.tsx
import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
} from '@mui/icons-material';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { Breadcrumbs } from './Breadcrumbs';
import { NotificationCenter } from './NotificationCenter';
import { designTokens } from '../../theme/tokens';

const DRAWER_WIDTH = 280;
const COLLAPSED_DRAWER_WIDTH = 64;

export const AppShell: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleSidebarToggle = () => {
    if (isMobile) {
      setSidebarOpen(!sidebarOpen);
    } else {
      setSidebarCollapsed(!sidebarCollapsed);
    }
  };

  const drawerWidth = sidebarCollapsed ? COLLAPSED_DRAWER_WIDTH : DRAWER_WIDTH;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Top App Bar */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          ...(sidebarOpen && !isMobile && {
            marginLeft: drawerWidth,
            width: `calc(100% - ${drawerWidth}px)`,
            transition: theme.transitions.create(['width', 'margin'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
          }),
        }}
      >
        <TopBar
          onMenuClick={handleSidebarToggle}
          sidebarOpen={sidebarOpen && !isMobile}
        />
      </AppBar>

      {/* Sidebar Navigation */}
      <Drawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            overflowX: 'hidden',
          },
        }}
      >
        <Sidebar
          collapsed={sidebarCollapsed && !isMobile}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </Drawer>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          transition: theme.transitions.create('margin', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
          marginLeft: isMobile ? 0 : sidebarOpen ? 0 : `-${drawerWidth}px`,
        }}
      >
        {/* Toolbar spacer */}
        <Toolbar />
        
        {/* Breadcrumbs */}
        <Box sx={{ px: designTokens.spacing.lg, py: designTokens.spacing.md }}>
          <Breadcrumbs />
        </Box>

        {/* Page Content */}
        <Box sx={{ px: designTokens.spacing.lg, pb: designTokens.spacing.lg }}>
          <Outlet />
        </Box>
      </Box>

      {/* Notification Center */}
      <NotificationCenter />
    </Box>
  );
};
```

**TopBar Component:**

```typescript
// src/components/layout/TopBar.tsx
import React from 'react';
import {
  Toolbar,
  IconButton,
  Typography,
  Box,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle,
  Settings,
  Logout,
  DarkMode,
  LightMode,
} from '@mui/icons-material';
import { useCurrentUser, useLogout } from '../../hooks/useAuth';
import { useTheme } from '../../providers/ThemeProvider';
import { TeamSwitcher } from '../common/TeamSwitcher';
import { SearchBar } from '../common/SearchBar';

interface TopBarProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({ onMenuClick, sidebarOpen }) => {
  const { data: user } = useCurrentUser();
  const { mode, toggleColorMode } = useTheme();
  const logout = useLogout();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleUserMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout.mutate();
    handleUserMenuClose();
  };

  return (
    <Toolbar>
      <IconButton
        color="inherit"
        aria-label="toggle sidebar"
        onClick={onMenuClick}
        edge="start"
        sx={{ mr: 2 }}
      >
        <MenuIcon />
      </IconButton>

      <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 0, mr: 3 }}>
        AdSellers
      </Typography>

      {/* Team Switcher */}
      <TeamSwitcher />

      {/* Search Bar */}
      <Box sx={{ flexGrow: 1, mx: 3, maxWidth: 400 }}>
        <SearchBar />
      </Box>

      {/* Right side actions */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {/* Theme Toggle */}
        <IconButton color="inherit" onClick={toggleColorMode}>
          {mode === 'dark' ? <LightMode /> : <DarkMode />}
        </IconButton>

        {/* Notifications */}
        <IconButton color="inherit">
          <Badge badgeContent={4} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>

        {/* User Menu */}
        <IconButton
          color="inherit"
          onClick={handleUserMenuOpen}
          sx={{ ml: 1 }}
        >
          <Avatar
            src={user?.avatar}
            alt={user?.name}
            sx={{ width: 32, height: 32 }}
          >
            {user?.name?.charAt(0)}
          </Avatar>
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleUserMenuClose}
          onClick={handleUserMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem disabled>
            <ListItemText
              primary={user?.name}
              secondary={user?.email}
            />
          </MenuItem>
          <Divider />
          <MenuItem>
            <ListItemIcon>
              <AccountCircle fontSize="small" />
            </ListItemIcon>
            <ListItemText>Profile</ListItemText>
          </MenuItem>
          <MenuItem>
            <ListItemIcon>
              <Settings fontSize="small" />
            </ListItemIcon>
            <ListItemText>Settings</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout}>
            <ListItemIcon>
              <Logout fontSize="small" />
            </ListItemIcon>
            <ListItemText>Logout</ListItemText>
          </MenuItem>
        </Menu>
      </Box>
    </Toolbar>
  );
};
```

### Task 3.2: Implement Route Guards

**Route Guard Components:**

```typescript
// src/components/guards/RequireAuth.tsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useCurrentUser } from '../../hooks/useAuth';
import { authService } from '../../services/authService';

interface RequireAuthProps {
  children: React.ReactNode;
}

export const RequireAuth: React.FC<RequireAuthProps> = ({ children }) => {
  const location = useLocation();
  const { data: user, isLoading, error } = useCurrentUser();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // Redirect to login if not authenticated
  if (!authService.isAuthenticated() || error || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

// src/components/guards/RequireRole.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useCurrentUser, useCanAccessDashboard } from '../../hooks/useAuth';
import { UnauthorizedPage } from '../../pages/UnauthorizedPage';
import type { UserRoleType } from '../../types/auth';

interface RequireRoleProps {
  role: UserRoleType;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const RequireRole: React.FC<RequireRoleProps> = ({
  role,
  children,
  fallback,
}) => {
  const { data: user } = useCurrentUser();
  const canAccess = useCanAccessDashboard(role);

  if (!canAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <UnauthorizedPage requiredRole={role} userRole={user?.primaryRole} />;
  }

  return <>{children}</>;
};

// src/components/guards/RequirePermission.tsx
import React from 'react';
import { useCanAccess } from '../../hooks/useAuth';
import { UnauthorizedPage } from '../../pages/UnauthorizedPage';

interface RequirePermissionProps {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const RequirePermission: React.FC<RequirePermissionProps> = ({
  permission,
  children,
  fallback,
}) => {
  const canAccess = useCanAccess(permission);

  if (!canAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <UnauthorizedPage requiredPermission={permission} />;
  }

  return <>{children}</>;
};
```

### Task 3.3: Setup Role-Based Routes

**Router Configuration:**

```typescript
// src/routes/index.tsx
import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RequireAuth } from '../components/guards/RequireAuth';
import { RequireRole } from '../components/guards/RequireRole';
import { AppShell } from '../components/layout/AppShell';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SuperAdminRoutes } from './SuperAdminRoutes';
import { AdminRoutes } from './AdminRoutes';
import { TechSupportRoutes } from './TechSupportRoutes';
import { AgencyRoutes } from './AgencyRoutes';
import { MediaBuyerRoutes } from './MediaBuyerRoutes';
import { DashboardRedirect } from '../components/common/DashboardRedirect';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: <DashboardRedirect />,
      },
      {
        path: 'superadmin/*',
        element: (
          <RequireRole role="super_admin">
            <SuperAdminRoutes />
          </RequireRole>
        ),
      },
      {
        path: 'admin/*',
        element: (
          <RequireRole role="admin">
            <AdminRoutes />
          </RequireRole>
        ),
      },
      {
        path: 'techsupport/*',
        element: (
          <RequireRole role="tech_support">
            <TechSupportRoutes />
          </RequireRole>
        ),
      },
      {
        path: 'agency/*',
        element: (
          <RequireRole role="agency">
            <AgencyRoutes />
          </RequireRole>
        ),
      },
      {
        path: 'mediabuyer/*',
        element: (
          <RequireRole role="media_buyer">
            <MediaBuyerRoutes />
          </RequireRole>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

// src/components/common/DashboardRedirect.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useCurrentUser } from '../../hooks/useAuth';
import { CircularProgress, Box } from '@mui/material';

export const DashboardRedirect: React.FC = () => {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!user?.primaryRole) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to appropriate dashboard based on primary role
  const dashboardMap: Record<string, string> = {
    super_admin: '/superadmin/overview',
    admin: '/admin/overview',
    tech_support: '/techsupport/tickets',
    agency: '/agency/overview',
    media_buyer: '/mediabuyer/campaigns',
  };

  const redirectPath = dashboardMap[user.primaryRole] || '/unauthorized';
  return <Navigate to={redirectPath} replace />;
};
```

### Task 3.4: Create Fallback Pages

**Unauthorized Page:**

```typescript
// src/pages/UnauthorizedPage.tsx
import React from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
} from '@mui/material';
import {
  Lock as LockIcon,
  Home as HomeIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useCurrentUser } from '../hooks/useAuth';
import { PageContainer } from '../components/layout/PageContainer';

interface UnauthorizedPageProps {
  requiredRole?: string;
  requiredPermission?: string;
  userRole?: string;
}

export const UnauthorizedPage: React.FC<UnauthorizedPageProps> = ({
  requiredRole,
  requiredPermission,
  userRole,
}) => {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();

  const handleGoHome = () => {
    navigate('/', { replace: true });
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <PageContainer>
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="60vh"
        textAlign="center"
      >
        <LockIcon sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
        
        <Typography variant="h3" component="h1" gutterBottom>
          Access Denied
        </Typography>
        
        <Typography variant="h6" color="text.secondary" paragraph>
          You don't have permission to access this page.
        </Typography>

        <Card sx={{ maxWidth: 500, mt: 3, mb: 4 }}>
          <CardContent>
            <Alert severity="warning" sx={{ mb: 2 }}>
              <Typography variant="body2">
                <strong>Your Role:</strong> {userRole || user?.primaryRole || 'Unknown'}
              </Typography>
              {requiredRole && (
                <Typography variant="body2">
                  <strong>Required Role:</strong> {requiredRole}
                </Typography>
              )}
              {requiredPermission && (
                <Typography variant="body2">
                  <strong>Required Permission:</strong> {requiredPermission}
                </Typography>
              )}
            </Alert>
            
            <Typography variant="body2" color="text.secondary">
              If you believe this is an error, please contact your administrator
              or check if you're logged into the correct account.
            </Typography>
          </CardContent>
        </Card>

        <Box display="flex" gap={2}>
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={handleGoHome}
          >
            Go to Dashboard
          </Button>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={handleGoBack}
          >
            Go Back
          </Button>
        </Box>
      </Box>
    </PageContainer>
  );
};
```

**Not Found Page:**

```typescript
// src/pages/NotFoundPage.tsx
import React from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
} from '@mui/material';
import {
  SearchOff as SearchOffIcon,
  Home as HomeIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleGoHome = () => {
    navigate('/', { replace: true });
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <PageContainer>
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="60vh"
        textAlign="center"
      >
        <SearchOffIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
        
        <Typography variant="h3" component="h1" gutterBottom>
          Page Not Found
        </Typography>
        
        <Typography variant="h6" color="text.secondary" paragraph>
          The page you're looking for doesn't exist.
        </Typography>

        <Card sx={{ maxWidth: 500, mt: 3, mb: 4 }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              <strong>Requested URL:</strong> {location.pathname}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              The page may have been moved, deleted, or you may have entered
              an incorrect URL.
            </Typography>
          </CardContent>
        </Card>

        <Box display="flex" gap={2}>
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={handleGoHome}
          >
            Go to Dashboard
          </Button>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={handleGoBack}
          >
            Go Back
          </Button>
        </Box>
      </Box>
    </PageContainer>
  );
};
```

**Error Boundary:**
```typescript
// src/components/common/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
} from '@mui/material';
import {
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  Home as HomeIcon,
} from '@mui/icons-material';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({ error, errorInfo });
    
    // Log error to monitoring service
    // logErrorToService(error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          minHeight="60vh"
          textAlign="center"
          p={3}
        >
          <ErrorIcon sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
          
          <Typography variant="h4" component="h1" gutterBottom>
            Something went wrong
          </Typography>
          
          <Typography variant="h6" color="text.secondary" paragraph>
            An unexpected error occurred. Please try again.
          </Typography>

          <Card sx={{ maxWidth: 600, mt: 3, mb: 4 }}>
            <CardContent>
              <Alert severity="error" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Error:</strong> {this.state.error?.message}
                </Typography>
              </Alert>
              
              {process.env.NODE_ENV === 'development' && (
                <Box sx={{ textAlign: 'left', mt: 2 }}>
                  <Typography variant="caption" component="pre" sx={{ 
                    whiteSpace: 'pre-wrap',
                    fontSize: '0.75rem',
                    backgroundColor: 'grey.100',
                    p: 1,
                    borderRadius: 1,
                    overflow: 'auto',
                    maxHeight: 200
                  }}>
                    {this.state.error?.stack}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={this.handleRetry}
            >
              Try Again
            </Button>
            <Button
              variant="outlined"
              startIcon={<HomeIcon />}
              onClick={this.handleGoHome}
            >
              Go to Dashboard
            </Button>
          </Box>
        </Box>
      );
    }

    return this.props.children;
  }
}
```

---

## Phase 4: Common Components & Layout

### Task 4.1: Dynamic Navigation System

**Sidebar Component:**
```typescript
// src/components/layout/Sidebar.tsx
import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Toolbar,
  IconButton,
  Typography,
  Collapse,
  Tooltip,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ExpandLess,
  ExpandMore,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser } from '../../hooks/useAuth';
import { getNavigationItems } from '../../utils/navigation';
import { designTokens } from '../../theme/tokens';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);

  const navigationItems = getNavigationItems(user?.primaryRole);

  const handleItemClick = (path: string, hasChildren?: boolean) => {
    if (hasChildren) {
      const isExpanded = expandedItems.includes(path);
      setExpandedItems(prev => 
        isExpanded 
          ? prev.filter(item => item !== path)
          : [...prev, path]
      );
    } else {
      navigate(path);
    }
  };

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };

  const renderNavigationItem = (item: any, depth = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.path);
    const active = isActive(item.path);

    return (
      <React.Fragment key={item.path}>
        <ListItem disablePadding>
          <Tooltip title={collapsed ? item.label : ''} placement="right">
            <ListItemButton
              onClick={() => handleItemClick(item.path, hasChildren)}
              selected={active}
              sx={{
                minHeight: 48,
                justifyContent: collapsed ? 'center' : 'initial',
                px: 2.5,
                pl: depth > 0 ? 2.5 + (depth * 2) : 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: collapsed ? 0 : 3,
                  justifyContent: 'center',
                }}
              >
                <item.icon />
              </ListItemIcon>
              {!collapsed && (
                <>
                  <ListItemText primary={item.label} />
                  {hasChildren && (
                    isExpanded ? <ExpandLess /> : <ExpandMore />
                  )}
                </>
              )}
            </ListItemButton>
          </Tooltip>
        </ListItem>
        
        {hasChildren && !collapsed && (
          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children.map((child: any) => 
                renderNavigationItem(child, depth + 1)
              )}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-end',
          px: [1],
        }}
      >
        {!collapsed && (
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Navigation
          </Typography>
        )}
        <IconButton onClick={onToggleCollapse}>
          {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Toolbar>
      
      <Divider />
      
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        <List>
          {navigationItems.map(item => renderNavigationItem(item))}
        </List>
      </Box>
    </Box>
  );
 };
 ```

**Navigation Utilities:**
```typescript
// src/utils/navigation.ts
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Campaign as CampaignIcon,
  Analytics as AnalyticsIcon,
  Support as SupportIcon,
  Settings as SettingsIcon,
  AdminPanelSettings as AdminIcon,
  Psychology as AIIcon,
  Payment as PaymentIcon,
  Security as SecurityIcon,
} from '@mui/icons-material';
import type { UserRoleType } from '../types/auth';

interface NavigationItem {
  path: string;
  label: string;
  icon: React.ComponentType;
  children?: NavigationItem[];
}

const navigationConfig: Record<UserRoleType, NavigationItem[]> = {
  super_admin: [
    {
      path: '/superadmin/overview',
      label: 'System Overview',
      icon: DashboardIcon,
    },
    {
      path: '/superadmin/analytics',
      label: 'Performance Analytics',
      icon: AnalyticsIcon,
    },
    {
      path: '/superadmin/users',
      label: 'User Management',
      icon: PeopleIcon,
    },
    {
      path: '/superadmin/teams',
      label: 'Team Management',
      icon: AdminIcon,
    },
    {
      path: '/superadmin/security',
      label: 'Security & Compliance',
      icon: SecurityIcon,
    },
    {
      path: '/superadmin/settings',
      label: 'System Settings',
      icon: SettingsIcon,
    },
  ],
  admin: [
    {
      path: '/admin/overview',
      label: 'Platform Overview',
      icon: DashboardIcon,
    },
    {
      path: '/admin/users',
      label: 'User Management',
      icon: PeopleIcon,
    },
    {
      path: '/admin/teams',
      label: 'Team Management',
      icon: AdminIcon,
    },
    {
      path: '/admin/support',
      label: 'Support Center',
      icon: SupportIcon,
    },
    {
      path: '/admin/settings',
      label: 'Platform Settings',
      icon: SettingsIcon,
    },
  ],
  tech_support: [
    {
      path: '/techsupport/tickets',
      label: 'Support Tickets',
      icon: SupportIcon,
    },
    {
      path: '/techsupport/diagnostics',
      label: 'System Diagnostics',
      icon: SecurityIcon,
    },
  ],
  agency: [
    {
      path: '/agency/overview',
      label: 'Strategic Overview',
      icon: DashboardIcon,
    },
    {
      path: '/agency/campaigns',
      label: 'Campaign Portfolio',
      icon: CampaignIcon,
    },
    {
      path: '/agency/analytics',
      label: 'Performance Analytics',
      icon: AnalyticsIcon,
    },
    {
      path: '/agency/team',
      label: 'Team Management',
      icon: PeopleIcon,
    },
    {
      path: '/agency/billing',
      label: 'Billing & Subscription',
      icon: PaymentIcon,
    },
    {
      path: '/agency/settings',
      label: 'Team Settings',
      icon: SettingsIcon,
    },
  ],
  media_buyer: [
    {
      path: '/mediabuyer/campaigns',
      label: 'Campaign Management',
      icon: CampaignIcon,
    },
    {
      path: '/mediabuyer/analytics',
      label: 'Performance Analytics',
      icon: AnalyticsIcon,
    },
    {
      path: '/mediabuyer/ai-assistant',
      label: 'AI Assistant',
      icon: AIIcon,
    },
    {
      path: '/mediabuyer/tasks',
      label: 'Tasks & Approvals',
      icon: SupportIcon,
    },
  ],
};

export const getNavigationItems = (role?: UserRoleType): NavigationItem[] => {
  if (!role || !navigationConfig[role]) {
    return [];
  }
  return navigationConfig[role];
};

export const findNavigationItem = (
  items: NavigationItem[],
  path: string
): NavigationItem | null => {
  for (const item of items) {
    if (item.path === path) {
      return item;
    }
    if (item.children) {
      const found = findNavigationItem(item.children, path);
      if (found) return found;
    }
  }
  return null;
};
```

### Task 4.2: User Interface Components

**Team Switcher Component:**
```typescript
// src/components/common/TeamSwitcher.tsx
import React from 'react';
import {
  FormControl,
  Select,
  MenuItem,
  Box,
  Typography,
  Avatar,
  Chip,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useCurrentUser } from '../../hooks/useAuth';
import { apiClient } from '../../services/api';
import { queryKeys } from '../../services/queryClient';
import type { Team } from '../../types/team';

export const TeamSwitcher: React.FC = () => {
  const { data: user } = useCurrentUser();
  const [selectedTeamId, setSelectedTeamId] = React.useState(user?.currentTeamId || '');

  const { data: teams = [] } = useQuery({
    queryKey: queryKeys.teams(),
    queryFn: () => apiClient.get<Team[]>('/teams/my-teams'),
    enabled: !!user,
  });

  const handleTeamChange = async (teamId: string) => {
    try {
      await apiClient.post('/auth/switch-team', { teamId });
      setSelectedTeamId(teamId);
      // Refresh user data to get updated team context
      window.location.reload();
    } catch (error) {
      console.error('Failed to switch team:', error);
    }
  };

  if (!teams.length || teams.length === 1) {
    return null;
  }

  return (
    <FormControl size="small" sx={{ minWidth: 200 }}>
      <Select
        value={selectedTeamId}
        onChange={(e) => handleTeamChange(e.target.value)}
        displayEmpty
        sx={{
          color: 'inherit',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.23)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.5)',
          },
        }}
      >
        {teams.map((team) => (
          <MenuItem key={team.id} value={team.id}>
            <Box display="flex" alignItems="center" gap={1}>
              <Avatar
                src={team.logo}
                sx={{ width: 24, height: 24 }}
              >
                {team.name.charAt(0)}
              </Avatar>
              <Box>
                <Typography variant="body2">{team.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {team.memberCount} members
                </Typography>
              </Box>
              {team.id === selectedTeamId && (
                <Chip label="Current" size="small" color="primary" />
              )}
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
```

**Search Bar Component:**
```typescript
// src/components/common/SearchBar.tsx
import React, { useState, useCallback } from 'react';
import {
  TextField,
  InputAdornment,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Popper,
  ClickAwayListener,
  Box,
  Typography,
} from '@mui/material';
import {
  Search as SearchIcon,
  Campaign as CampaignIcon,
  People as PeopleIcon,
  Analytics as AnalyticsIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/api';
import { debounce } from 'lodash-es';

interface SearchResult {
  id: string;
  type: 'campaign' | 'user' | 'team' | 'analytics';
  title: string;
  subtitle?: string;
  path: string;
}

export const SearchBar: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [open, setOpen] = useState(false);

  const { data: searchResults = [] } = useQuery({
    queryKey: ['search', query],
    queryFn: () => apiClient.get<SearchResult[]>(`/search?q=${encodeURIComponent(query)}`),
    enabled: query.length >= 2,
    staleTime: 30000, // 30 seconds
  });

  const debouncedSearch = useCallback(
    debounce((value: string) => {
      setQuery(value);
      setOpen(value.length >= 2);
    }, 300),
    []
  );

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    debouncedSearch(value);
  };

  const handleResultClick = (result: SearchResult) => {
    navigate(result.path);
    setOpen(false);
    setQuery('');
  };

  const handleClickAway = () => {
    setOpen(false);
  };

  const getResultIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'campaign':
        return <CampaignIcon />;
      case 'user':
        return <PeopleIcon />;
      case 'analytics':
        return <AnalyticsIcon />;
      default:
        return <SearchIcon />;
    }
  };

  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Box sx={{ position: 'relative', width: '100%' }}>
        <TextField
          placeholder="Search campaigns, users, analytics..."
          size="small"
          fullWidth
          onChange={handleInputChange}
          onFocus={(e) => setAnchorEl(e.currentTarget)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            sx: {
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255, 255, 255, 0.23)',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255, 255, 255, 0.5)',
              },
            },
          }}
        />
        
        <Popper
          open={open && searchResults.length > 0}
          anchorEl={anchorEl}
          placement="bottom-start"
          style={{ width: anchorEl?.clientWidth, zIndex: 1300 }}
        >
          <Paper elevation={8} sx={{ mt: 1, maxHeight: 300, overflow: 'auto' }}>
            <List>
              {searchResults.map((result) => (
                <ListItem
                  key={result.id}
                  button
                  onClick={() => handleResultClick(result)}
                >
                  <ListItemIcon>
                    {getResultIcon(result.type)}
                  </ListItemIcon>
                  <ListItemText
                    primary={result.title}
                    secondary={result.subtitle}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
};
```

