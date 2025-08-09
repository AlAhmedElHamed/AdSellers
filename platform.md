# AdSellers React + MUI Frontend - Task Tracking

**Project Status:** 🟡 Planning Complete - Ready for Implementation  
**Last Updated:** 2025-08-08  
**Total Tasks:** 47 | **Completed:** 0 | **In Progress:** 0 | **Pending:** 47

## Project Overview

Building a new React + MUI frontend for AdSellers with role-based dashboards. Backend integration confirmed with:
- **Backend Roles:** `src/types/roles.ts` (USER_ROLES, ROLE_HIERARCHY, getAvailableDashboards)
- **API Routes:** `src/routes/` modules (dashboard, users, auth, campaigns, analytics, ai, payments, etc.)
- **Database:** Prisma schema entities (User, Role, UserRole, Team, Campaign, etc.)
- **API Base:** `/api/v1/*` confirmed in `src/server.ts`

## Task Status Legend
- 🟢 **Completed** - Task finished and verified
- 🟡 **In Progress** - Currently being worked on
- 🔴 **Blocked** - Waiting on dependencies or decisions
- ⚪ **Pending** - Not started yet
- 🔵 **Review** - Ready for review/testing

---

## Tech Stack & Architecture

**Frontend Stack:**
- React 18 + TypeScript, Vite build
- MUI v5 + MUI X, React Router (data routers)
- React Query (TanStack), Axios + interceptors
- React Hook Form + Zod, Recharts/MUI X Charts
- Socket.IO client, Vitest + RTL, ESLint/Prettier

**URL Structure:**
- Format: `website/*role*/*page*`
- Examples: `/superadmin/overview`, `/agency/campaigns`, `/mediabuyer/dashboard`

**Directory Structure:**
```
frontend/src/
├── app/          # Application shell, providers
├── routes/       # Route files per role/module
├── components/   # Shared UI components
├── features/     # Vertical slices (auth, campaigns, etc.)
├── entities/     # DTOs/types from Prisma models
├── services/     # API client, query keys, SDK wrappers
├── lib/          # Utils (RBAC guards), formatters
└── theme/        # MUI theme, palettes, tokens
```

---

## Task Phases Summary

| Phase | Name | Tasks | Status | Priority | Est. Days |
|-------|------|-------|--------|----------|----------|
| 0 | Project Scaffolding | 4 | ⚪ Pending | High | 1-2 |
| 1 | Theme & Design System | 3 | ⚪ Pending | High | 2-3 |
| 2 | Auth & API Client | 5 | ⚪ Pending | High | 3-4 |
| 3 | App Shell & RBAC | 4 | ⚪ Pending | High | 2-3 |
| 4 | Common Components | 4 | ⚪ Pending | Medium | 2-3 |
| 5 | Super Admin Dashboard | 3 | ⚪ Pending | Medium | 3-4 |
| 6 | Admin Dashboard | 4 | ⚪ Pending | Medium | 3-4 |
| 7 | Tech Support Dashboard | 2 | ⚪ Pending | Low | 2-3 |
| 8 | Agency Dashboard | 3 | ⚪ Pending | Medium | 3-4 |
| 9 | Media Buyer Dashboard | 3 | ⚪ Pending | Medium | 2-3 |
| 10 | Core Features | 12 | ⚪ Pending | High | 8-10 |
| 11 | Quality & Performance | 3 | ⚪ Pending | High | 3-4 |
| 12 | Docs & Deployment | 3 | ⚪ Pending | Medium | 2-3 |

**Total Estimated:** 36-46 days

---

## Phase 0 — Project Scaffolding & Tooling

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **0.1** Create Vite + React + TS app under `frontend/` | ⚪ Pending | - | High | 0.5d | - |
| **0.2** Configure ESLint, Prettier, Husky, lint-staged | ⚪ Pending | - | High | 0.5d | 0.1 |
| **0.3** Install core deps: TanStack Query, Axios, React Router | ⚪ Pending | - | High | 0.5d | 0.1 |
| **0.4** Setup MUI v5 + icons + fonts | ⚪ Pending | - | High | 0.5d | 0.1 |

**Acceptance Criteria:**
- ✅ `pnpm dev` starts the app successfully
- ✅ Lint and format commands pass
- ✅ MUI components render correctly

---

## Phase 1 — Theme & Design System

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **1.1** Create MUI theme with light/dark modes in `src/theme/` | ⚪ Pending | - | High | 1d | 0.4 |
| **1.2** Define palette, typography, spacing tokens | ⚪ Pending | - | High | 1d | 1.1 |
| **1.3** Build reusable components: Page, Card, SectionHeader, DataTable, LoadingState, ErrorState | ⚪ Pending | - | High | 1d | 1.2 |

**Acceptance Criteria:**
- ✅ Theme toggle works between light/dark modes
- ✅ All components follow theme consistently
- ✅ Responsive design on mobile/tablet/desktop

---

## Phase 2 — Auth + Session + API Client

**Backend APIs:** `/api/v1/auth/*`, `/api/v1/2fa/*`, `/api/v1/users/profile`

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **2.1** Setup Axios instance with `/api/v1` base, JWT interceptor, refresh flow | ⚪ Pending | - | High | 1d | 0.3 |
| **2.2** Build Auth SDK: login, logout, refresh, profile, 2FA endpoints | ⚪ Pending | - | High | 1d | 2.1 |
| **2.3** Implement secure token storage strategy | ⚪ Pending | - | High | 0.5d | 2.1 |
| **2.4** Integrate React Query with retry/backoff policies | ⚪ Pending | - | High | 1d | 2.1 |
| **2.5** Create `useCurrentUser()` and `usePermissions()` hooks | ⚪ Pending | - | High | 0.5d | 2.2, 2.4 |

**Acceptance Criteria:**
- ✅ Login/logout/refresh flows work
- ✅ `GET /users/profile` populates currentUser with primaryRole, team
- ✅ Token refresh handles expired sessions
- ✅ ROLE_PERMISSIONS mapped correctly

---

## Phase 3 — App Shell, Routing, and RBAC

**Backend Logic:** `src/types/roles.ts` (USER_ROLES, ROLE_HIERARCHY, getAvailableDashboards)

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **3.1** Build app shell: top bar, left nav, breadcrumbs, notifications | ⚪ Pending | - | High | 1d | 1.3, 2.5 |
| **3.2** Create route guards: RequireAuth, RequireRole using hasHigherRole/canAccessDashboard | ⚪ Pending | - | High | 1d | 2.5 |
| **3.3** Setup role-based route groups for all 5 dashboard types | ⚪ Pending | - | High | 0.5d | 3.2 |
| **3.4** Build fallback/access denied pages | ⚪ Pending | - | Medium | 0.5d | 1.3 |

**Acceptance Criteria:**
- ✅ User sees only allowed dashboards per getAvailableDashboards(userRole)
- ✅ Route guards block unauthorized access
- ✅ Navigation reflects user's role permissions

---

## Phase 4 — Common Components & Layout

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **4.1** Build dynamic navigation from available dashboards | ⚪ Pending | - | Medium | 1d | 3.1, 3.3 |
| **4.2** Create UserMenu, TeamSwitcher (GET /users/teams), Notifications | ⚪ Pending | - | Medium | 1d | 2.5 |
| **4.3** Add search box and quick actions | ⚪ Pending | - | Medium | 0.5d | 3.1 |
| **4.4** Ensure responsive layout (mobile/tablet/desktop) | ⚪ Pending | - | Medium | 0.5d | 1.3, 3.1 |

**Acceptance Criteria:**
- ✅ Navigation reflects user role and available dashboards
- ✅ Team switching updates context across app
- ✅ Responsive design works on all screen sizes

---

## Phase 5 — Super Admin Dashboard

**Backend APIs:** `/api/v1/dashboard/superadmin/overview`, `/api/v1/status/*`, `/api/v1/admin/*`

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **5.1** Build overview page with system health, user activity, team performance widgets | ⚪ Pending | - | Medium | 2d | 3.1, 1.3 |
| **5.2** Add ROAS/CTR charts and growth metrics from teamPerformance | ⚪ Pending | - | Medium | 1d | 5.1 |
| **5.3** Create navigation links to management pages (users, teams, roles, security) | ⚪ Pending | - | Medium | 0.5d | 5.1 |

**Acceptance Criteria:**
- ✅ Data loads from /dashboard/superadmin/overview
- ✅ All widgets render with real backend data
- ✅ Charts display team performance metrics correctly

---

## Phase 6 — Admin Dashboard

**Backend APIs:** `/api/v1/admin/*`, `/api/v1/users/*`, `/api/v1/security/*`

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **6.1** Build admin overview with platform metrics (users, active, suspended) | ⚪ Pending | - | Medium | 1d | 3.1, 1.3 |
| **6.2** Create users management: table, filters, details drawer, invite user | ⚪ Pending | - | Medium | 2d | 6.1 |
| **6.3** Build teams management: list, create, assign roles (UserRole/TeamMember) | ⚪ Pending | - | Medium | 1.5d | 6.1 |
| **6.4** Add security settings: rate limits view, API keys (if available) | ⚪ Pending | - | Low | 0.5d | 6.1 |

**Acceptance Criteria:**
- ✅ Admin can list users/teams and perform allowed actions
- ✅ User invitation flow works end-to-end
- ✅ Role assignment follows UserRole/TeamMember semantics

---

## Phase 7 — Tech Support Dashboard

**Backend APIs:** `/api/v1/support/*`, `/api/v1/status/*` (diagnostics)

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **7.1** Build ticket queue list/detail (or stub with read-only items) | ⚪ Pending | - | Low | 1.5d | 3.1, 1.3 |
| **7.2** Create diagnostics panel: system status, errors, AI error logs | ⚪ Pending | - | Low | 1d | 7.1 |

**Acceptance Criteria:**
- ✅ Support role sees diagnostics and tickets
- ✅ Cannot access admin-only areas (RBAC enforced)
- ✅ System status and error logs display correctly

---

## Phase 8 — Agency Dashboard

**Backend APIs:** `/api/v1/users/teams`, `/api/v1/campaigns/*`, `/api/v1/payments/*`

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **8.1** Build overview with team KPIs (spend, revenue, leads, conversions) | ⚪ Pending | - | Medium | 2d | 3.1, 1.3 |
| **8.2** Create team settings: update profile, manage members (TeamMember.role) | ⚪ Pending | - | Medium | 1.5d | 8.1 |
| **8.3** Add billing summary from payments/subscriptions | ⚪ Pending | - | Medium | 0.5d | 8.1 |

**Acceptance Criteria:**
- ✅ Data reflects current team context
- ✅ Team switching updates all views
- ✅ Member management follows TeamMember.role semantics

---

## Phase 9 — Media Buyer Dashboard

**Backend APIs:** `/api/v1/campaigns/*`, `/api/v1/analytics/*`, `/api/v1/ai/*`

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **9.1** Build campaigns list with statuses and quick create | ⚪ Pending | - | Medium | 1.5d | 3.1, 1.3 |
| **9.2** Add tasks/queue for pending approvals, creatives (optional) | ⚪ Pending | - | Low | 1d | 9.1 |
| **9.3** Create shortcuts to AI assistants (copy, targeting suggestions) | ⚪ Pending | - | Medium | 0.5d | 9.1 |

**Acceptance Criteria:**
- ✅ Campaigns list loads with filters
- ✅ Quick create campaign flow works
- ✅ AI assistant panels respond correctly

---

## Phase 10 — Core Feature Modules

**Backend APIs:** `/api/v1/campaigns/*`, `/api/v1/analytics/*`, `/api/v1/ai/*`, `/api/v1/payments/*`, `/api/v1/meta-ads/*`, `/api/v1/tiktok-ads/*`, `/api/v1/snapchat-ads/*`

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **10.1** Build campaigns list, detail, create/edit wizard pages | ⚪ Pending | - | High | 3d | 3.1, 1.3 |
| **10.2** Integrate AI suggestions in campaign wizard (src/routes/ai.ts) | ⚪ Pending | - | High | 2d | 10.1 |
| **10.3** Create platform account linking flows (Meta, TikTok, Snapchat) | ⚪ Pending | - | High | 2d | 10.1 |
| **10.4** Build analytics dashboards: performance metrics, ROAS, CTR, CPA | ⚪ Pending | - | High | 2d | 1.3 |
| **10.5** Add date range, segments, dimensions; CSV export functionality | ⚪ Pending | - | Medium | 1d | 10.4 |
| **10.6** Create AI assistants: campaign brief, creative variants, targeting | ⚪ Pending | - | High | 2d | 3.1, 1.3 |
| **10.7** Add async job progress/spinners for AI operations | ⚪ Pending | - | Medium | 1d | 10.6 |
| **10.8** Build billing overview: invoices, payment methods, plan changes | ⚪ Pending | - | Medium | 1.5d | 3.1, 1.3 |
| **10.9** Implement platform validation flows and error handling | ⚪ Pending | - | Medium | 1d | 10.3 |
| **10.10** Add campaign CRUD operations with proper role guards | ⚪ Pending | - | High | 1d | 10.1, 3.2 |
| **10.11** Create analytics chart rendering from backend endpoints | ⚪ Pending | - | High | 1.5d | 10.4 |
| **10.12** Implement AI prompt -> results flow with error handling and retries | ⚪ Pending | - | High | 1d | 10.6 |

**Acceptance Criteria:**
- ✅ Campaign CRUD works; platform sync tested on dev data
- ✅ Charts render from analytics endpoints; exports download
- ✅ AI prompts -> results with error handling and retries
- ✅ Billing read flows work; write flows guarded by role

---

## Phase 11 — Quality, Security, Performance

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **11.1** Implement route-level code splitting and React Query cache tuning | ⚪ Pending | - | High | 1.5d | All phases |
| **11.2** Add error boundaries and toast notification system | ⚪ Pending | - | High | 1d | 1.3 |
| **11.3** Test access control with role matrix from ROLE_PERMISSIONS | ⚪ Pending | - | High | 1.5d | 3.2, All dashboards |
| **11.4** Write unit tests for hooks/components; E2E for happy paths | ⚪ Pending | - | High | 2d | All phases |
| **11.5** Performance budget (TTI/LCP) and basic accessibility pass | ⚪ Pending | - | Medium | 1d | All phases |

**Acceptance Criteria:**
- ✅ CI green; key flows covered by tests
- ✅ Accessibility checks pass
- ✅ Performance metrics meet budget targets
- ✅ Role-based access control fully tested

---

## Phase 12 — Documentation, Release, Deployment

### Tasks

| Task | Status | Assignee | Priority | Est. | Dependencies |
|------|--------|----------|----------|------|-------------|
| **12.1** Create frontend README, .env.example, runbooks | ⚪ Pending | - | Medium | 1d | All phases |
| **12.2** Write API surface docs for services; RBAC mapping cheatsheet | ⚪ Pending | - | Medium | 1d | All phases |
| **12.3** Setup CI/CD pipeline: build, lint, test, preview deploy | ⚪ Pending | - | High | 1d | 11.4 |

**Acceptance Criteria:**
- ✅ One-click preview deployments work
- ✅ Versioned release notes available
- ✅ Documentation complete and accurate
- ✅ CI/CD pipeline fully functional

---

## RBAC Mapping (Frontend)

- Primary role comes from `users/profile` response (`primaryRole` as in `src/routes/users.ts`)
- Available dashboards computed from `getAvailableDashboards(primaryRole)`
- Route guards use `hasHigherRole` and `canAccessDashboard`
- When backend exposes `ROLE_PERMISSIONS`, surface per-page checks (e.g., `hasPermission('campaigns:write')`)

---

## API Endpoints (to confirm in `src/server.ts` mounts)

- Users: `/users/profile` (GET, PUT), `/users/avatar` (POST), `/users/teams` (GET)
- Dashboard: `/dashboard/superadmin/overview`
- Auth: `/auth/*`, Two-factor: `/2fa/*`
- Campaigns: `/campaigns/*`, Leads: `/leads/*`, Analytics: `/analytics/*`
- AI: `/ai/*`, Payments: `/payments/*`, Subscriptions: `/subscriptions/*`, Cost: `/cost/*`
- Platforms: `/meta-ads/*`, `/tiktok-ads/*`, `/snapchat-ads/*`
- Admin/Security/Support/Status: `/admin/*`, `/security/*`, `/support/*`, `/status/*`

Prefix confirmed: `/api/v1`.

---

## Acceptance Criteria Summary per Role

- Super Admin: System health, users summary, teams performance, alerts
- Admin: Users/teams CRUD (as permitted), security views
- Tech Support: Diagnostics, tickets/read-only data
- Agency: Team KPIs, members, billing, campaigns overview
- Media Buyer: Campaigns focus + AI tools

---

## Open Questions / To Confirm

- Exact router mount points in `src/server.ts`
- Available write endpoints for Admin/Agency (safeguard UI until confirmed)
- Socket.IO namespaces/events
- Ticketing model exposure for Tech Support
- Permissions contract shape returned by auth/profile

---

## Milestones & Timeline (suggested)

- M1 (Week 1): Phases 0–2
- M2 (Week 2): Phases 3–4
- M3 (Weeks 3–4): Phases 5–9
- M4 (Weeks 5–6): Phase 10
- M5 (Week 7): Phases 11–12

---

## Definition of Done

- Role dashboards implemented and gated correctly
- Core campaign/analytics/AI flows function against API
- Tests in place; performance targets met; docs and CI/CD ready
