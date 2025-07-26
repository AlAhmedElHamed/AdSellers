# AdSellers UI/UX Design System

**Date**: January 2025  
**Project**: AdSellers - AI-Powered Campaign Automation Platform  
**Purpose**: Comprehensive design system for role-based dashboard interfaces  
**Target**: Consistent, accessible, and beautiful user experience across all roles

---

## Design Philosophy

### Core Principles
1. **Role-Centric Design**: Each role gets tailored interfaces optimized for their specific workflows
2. **Data-Dense Clarity**: Present complex information in digestible, actionable formats
3. **AI-First Experience**: Seamlessly integrate AI recommendations and insights
4. **Performance-Focused**: Fast, responsive interfaces that handle real-time data
5. **Accessibility-First**: WCAG 2.1 AA compliance across all components

---

## 1. Color System

### Brand Colors
```scss
// Primary Brand Palette
$primary-500: #3b82f6; // Primary brand color
$primary-600: #2563eb;
$primary-700: #1d4ed8;

// Secondary Palette (Emerald for success/growth)
$secondary-500: #10b981; // Secondary brand color
$secondary-600: #059669;

// Semantic Colors
$success: #10b981;    // Green for positive metrics
$warning: #f59e0b;    // Amber for warnings
$error: #ef4444;      // Red for errors
$info: #3b82f6;       // Blue for information

// Role-Specific Accent Colors
$super-admin-accent: #7c3aed;    // Deep Purple (Authority)
$tech-support-accent: #ea580c;   // Orange (Helpful)
$admin-accent: #4f46e5;          // Indigo (Professional)
$agency-accent: #0d9488;         // Teal (Strategic)
$media-buyer-accent: #e11d48;    // Rose (Action-oriented)
```

---

## 2. Typography System

### Font Stack
```scss
$font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
$font-mono: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
```

### Type Scale
```scss
.text-h1 { font-size: 2.25rem; font-weight: 700; line-height: 1.2; }
.text-h2 { font-size: 1.875rem; font-weight: 600; line-height: 1.3; }
.text-h3 { font-size: 1.5rem; font-weight: 600; line-height: 1.4; }
.text-base { font-size: 1rem; font-weight: 400; line-height: 1.6; }
.text-sm { font-size: 0.875rem; font-weight: 400; line-height: 1.5; }

// Specialized Text
.text-metric {
  font-family: $font-mono;
  font-weight: 600;
  letter-spacing: -0.025em;
}
```

---

## 3. Component Design Specifications

### Dashboard Cards
```scss
.dashboard-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  
  &:hover {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    border-color: #d1d5db;
  }
  
  .card-header {
    padding: 1.5rem 1.5rem 0 1.5rem;
    border-bottom: 1px solid #f3f4f6;
    margin-bottom: 1.5rem;
  }
  
  .card-content {
    padding: 0 1.5rem 1.5rem 1.5rem;
  }
}

// Metric Card Variant
.dashboard-card--metric {
  text-align: center;
  
  .metric-value {
    font-size: 2.25rem;
    font-weight: 700;
    font-family: $font-mono;
    color: $primary-600;
    margin-bottom: 0.5rem;
  }
  
  .metric-trend {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    margin-top: 0.5rem;
    font-size: 0.875rem;
    
    &.positive { color: $success; }
    &.negative { color: $error; }
    &.neutral { color: #6b7280; }
  }
}
```

### Navigation Components
```scss
.navigation-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  height: 64px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
}

.sidebar-menu {
  padding: 1.5rem 0;
  
  .menu-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1.5rem;
    color: #374151;
    text-decoration: none;
    transition: all 0.2s ease;
    
    &:hover {
      background: #f3f4f6;
      color: $primary-600;
    }
    
    &.active {
      background: $primary-50;
      color: $primary-600;
      border-right: 3px solid $primary-600;
    }
  }
}
```

### Button System
```scss
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &.btn-primary {
    background: $primary-600;
    color: white;
    
    &:hover:not(:disabled) {
      background: $primary-700;
    }
  }
  
  &.btn-secondary {
    background: white;
    color: $primary-600;
    border-color: $primary-600;
    
    &:hover:not(:disabled) {
      background: $primary-50;
    }
  }
  
  &.btn-success {
    background: $success;
    color: white;
  }
  
  &.btn-danger {
    background: $error;
    color: white;
  }
}
```

### Data Tables
```scss
.data-table {
  width: 100%;
  border-collapse: collapse;
  
  thead {
    background: #f9fafb;
    
    th {
      padding: 0.75rem 1rem;
      text-align: left;
      font-weight: 600;
      font-size: 0.875rem;
      color: #374151;
      border-bottom: 1px solid #e5e7eb;
    }
  }
  
  tbody {
    tr {
      border-bottom: 1px solid #f3f4f6;
      transition: background-color 0.2s ease;
      
      &:hover {
        background: #f9fafb;
      }
    }
    
    td {
      padding: 1rem;
      font-size: 0.875rem;
      color: #374151;
      
      &.numeric {
        text-align: right;
        font-family: $font-mono;
      }
    }
  }
}
```

---

## 4. Role-Specific Design Patterns

### Super Admin Interface
```scss
.super-admin-theme {
  .admin-header {
    background: linear-gradient(135deg, $super-admin-accent 0%, #5b21b6 100%);
    color: white;
  }
  
  .critical-alert {
    background: linear-gradient(90deg, #fee2e2 0%, #fecaca 100%);
    border-left: 4px solid $error;
    padding: 1rem;
    border-radius: 0 8px 8px 0;
  }
}
```

### TechSupport Interface
```scss
.tech-support-theme {
  .priority-critical { border-left: 4px solid $error; }
  .priority-high { border-left: 4px solid #f97316; }
  .priority-medium { border-left: 4px solid $warning; }
  .priority-low { border-left: 4px solid #6b7280; }
}
```

### Agency Interface
```scss
.agency-theme {
  .performance-card {
    position: relative;
    
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, $agency-accent 0%, #0f766e 100%);
    }
  }
}
```

### MediaBuyer Interface
```scss
.media-buyer-theme {
  .platform-meta { border-top: 3px solid #1877f2; }
  .platform-tiktok { border-top: 3px solid #000000; }
  .platform-snapchat { border-top: 3px solid #fffc00; }
  
  .performance-excellent { color: $success; }
  .performance-good { color: #84cc16; }
  .performance-average { color: $warning; }
  .performance-poor { color: $error; }
}
```

---

## 5. Responsive Design

### Breakpoints
```scss
$breakpoints: (
  'sm': 640px,
  'md': 768px,
  'lg': 1024px,
  'xl': 1280px
);
```

### Mobile Layout
```scss
.dashboard-mobile {
  .dashboard-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .mobile-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    border-top: 1px solid #e5e7eb;
    padding: 0.75rem;
    z-index: 50;
  }
}
```

---

## 6. Animation & Accessibility

### Animations
```scss
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-hover {
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1);
  }
}
```

### Accessibility
```scss
:focus-visible {
  outline: 2px solid $primary-600;
  outline-offset: 2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

---

## Implementation Guidelines

### CSS Architecture
- Use CSS modules or styled-components for component isolation
- Follow BEM methodology for class naming
- Implement CSS custom properties for theme switching
- Use PostCSS for vendor prefixing and optimization

### Component Library Structure
```
components/
├── shared/          # Reusable components
├── super-admin/     # Super Admin specific
├── tech-support/    # TechSupport specific
├── admin/           # Admin specific
├── agency/          # Agency specific
└── media-buyer/     # MediaBuyer specific
```

This design system ensures consistent, accessible, and beautiful interfaces across all role-based dashboards while maintaining the flexibility needed for each role's unique requirements.
