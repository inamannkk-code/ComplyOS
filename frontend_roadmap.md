# ComplyOS: Frontend Implementation Roadmap

## Next.js 15 & ShadCN Architecture Specification

---

## 1. Directory Structure & App Routing (App Router)

ComplyOS utilizes the **Next.js 15 App Router** for page routing, nesting layouts, and loading states. Route groups organize sections for public access, staff workflows, and client portals.

```
src/app/
├── layout.tsx                # Global HTML, Inter font imports, and Providers wrapper
├── providers.tsx             # Theme, Auth, and TanStack Query client providers
├── page.tsx                  # Public landing / redirection routing page
├── (auth)/                   # Authentication Route Group (Uses blank layout)
│   ├── layout.tsx
│   ├── login/
│   │   └── page.tsx          # Login page with Cloudflare Turnstile integration
│   ├── magic-link/
│   │   └── page.tsx          # Token validation landing page
│   └── reset-password/
│       └── page.tsx
├── (dashboard)/              # Staff Operational Dashboard Group
│   ├── layout.tsx            # Left Sidebar + Top Header layout
│   ├── page.tsx              # Staff Landing (Partner/Manager dashboard view)
│   ├── crm/
│   │   ├── page.tsx          # CRM Client List (filters, search, export)
│   │   ├── [clientId]/
│   │   │   └── page.tsx      # Client Details (KYC details, companies, contacts)
│   │   └── leads/
│   ├── jobs/
│   │   ├── page.tsx          # Job Cards Kanban / List view
│   │   └── [jobId]/
│   │       └── page.tsx      # Job card detail showing checklist tasks
│   ├── dms/
│   │   └── page.tsx          # Document cabinets cabinet directory view
│   ├── billing/
│   │   ├── page.tsx          # Invoice lists, billing rates and expense cards
│   │   └── [invoiceId]/
│   └── hr/
└── (portal)/                 # External Client Portal Group (Uses white-label layout)
    ├── layout.tsx            # Client Portal layout (simplified navigation)
    ├── page.tsx              # Client Landing (vault and request checklist)
    └── billing/
```

---

## 2. State Management & Shared Context

To optimize performance, ComplyOS separates global state, server cache, and local form states.

```
       ┌────────────────────────────────────────────────────────┐
       │                       APP STATE                        │
       └────────────────────────────────────────────────────────┘
            │                       │                       │
            ▼                       ▼                       ▼
 ┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
 │    ZUSTAND STORE    │ │    SERVER CACHE     │ │    REACT CONTEXT    │
 │ (Lightweight UI)    │ │  (TanStack Query)   │ │  (System Context)  │
 │ - Sidebar toggles   │ │ - Client profiles   │ │ - Authentication  │
 │ - Search queries    │ │ - Job status lists  │ │ - Active tenant   │
 │ - Filter selections │ │ - Invoices ledger   │ │ - Running timer   │
 └─────────────────────┘ └─────────────────────┘ └─────────────────────┘
```

### 2.1 React Context Providers

1.  **`AuthContext`:** Manages current user session (token expiration timers, active permissions, logout redirects).
2.  **`TenantContext`:** Holds active tenant ID and subdomain metadata, injecting the `X-Tenant-ID` header into API client requests.
3.  **`TimerContext` (Active Clock):** Drives the global billable hours timer. Runs a synchronized background process tracking the active client, job, and task, displaying a running timer in the top header.

### 2.2 Zustand Stores (Lightweight UI State)

- _Sidebar Store:_ Tracks sidebar open/collapsed state.
- _Filter Store:_ Retains active filter parameters across routing updates, preventing layout flashes when navigating between pages.

---

## 3. TanStack Query Caching & Mutations

Server data fetching is managed entirely by TanStack Query, which separates data queries from UI logic.

### 3.1 Query Key Factory Pattern

A query key factory pattern is enforced across all feature domains to prevent key typos and manage cache invalidations.

```typescript
export const clientKeys = {
  all: ['clients'] as const,
  lists: () => [...clientKeys.all, 'list'] as const,
  list: (filters: string) => [...clientKeys.lists(), { filters }] as const,
  details: () => [...clientKeys.all, 'detail'] as const,
  detail: (id: string) => [...clientKeys.details(), id] as const,
};
```

### 3.2 Global Query Client Configurations

- `staleTime`: Set to 2 Minutes. Helps reduce database queries when users switch tabs.
- `gcTime`: Set to 5 Minutes.
- `refetchOnWindowFocus`: Enabled for critical data (deadlines, tickets), but disabled for static configuration sets.

### 3.3 Mutation and Cache Sync Workflow

Updates (e.g., editing a task) follow an optimistic update flow:

```
 User triggers update ──► Optimistically update cache ──► Send API request
                                                                │
        ┌───────────────────────────────────────────────────────┴───────────────────────────────────────────────────────┐
        ▼                                                                                                               ▼
[API Success]                                                                                                   [API Failure]
Keep cache changes, invalidates key                                                                             Roll back cache,
                                                                                                                trigger error toast
```

---

## 4. Form Lifecycle & Validation Pipeline

Form inputs are validated on the client side before submission to reduce server load.

```
 User inputs text ──► [Zod Validator] ──► Validation Errors?
                                              │
                      ┌───────────────────────┴───────────────────────┐
                      ▼                                               ▼
                   { Yes }                                         { No }
        Display inline validation errors                 Pass payload to API request
```

1.  **Form Schema Definitions:** All forms define a strict Zod validator schema (e.g. `createClientSchema`).
2.  **React Hook Form:** Forms bind input fields to schema definitions using Zod resolvers, validation triggers on-change after a field is touched.
3.  **Accessible Error Displays:** Inputs with errors highlight borders in red and toggle ARIA message attributes (`aria-invalid="true"`), displaying error text directly underneath.

---

## 5. Error Boundaries & Loading States

- **Global Error Boundaries:** Next.js `error.tsx` components wrap routing pages. Uncaught runtime exceptions log to observability backends while rendering a fallback component to let users refresh the route.
- **React Suspense:** UI features (such as tables or stats grids) wrap data-fetching hooks in Suspense blocks.
- **Skeleton Placeholders:** Skeletons mimic the target layout (e.g., text lines, table cells, or card grids) with pulsing animations while data is loading.

---

## 6. Reusable Component Specifications

### 6.1 Interactive Breadcrumbs

- _Design:_ Horizontal paths using the Inter font (`14px`, regular weight) separated by forward slashes `/`.
- _States:_
  - Active/Current: `--text-primary` color, not clickable.
  - Ancestor path items: `--text-muted` color, hover triggers `--color-primary` color and underline.

### 6.2 Data Tables (ShadCN Table primitive)

- _Dense Headers:_ Height is 40px, background is `--bg-surface`, border is `1px` solid, text is `--text-muted`.
- _Rows:_ Minimal padding (`8px 16px`). Hover transitions rows to `--bg-hover`.
- _Keyboard Operations:_ Row items are focusable, allowing row opening via the `Enter` key.
- _Column Management:_ Toggle dropdown to hide/show columns, saving configurations to local storage.

### 6.3 Metric Charts (Recharts wrapper)

- _Palette:_ Strictly solid primary colors (`--color-primary` and `--color-accent`) with muted lines (`--border-color`).
- _Hover State:_ Tooltip cards render with shadow elevations (`--shadow-md`), displaying details at the cursor position.

### 6.4 Dialog Overlays

- _Styling:_ Floating modal aligned in the center. Includes a dark background overlay (`--bg-backdrop`).
- _Operations:_ Pressing the `Escape` key closes the dialog, and focus is locked within the dialog while it is active.

---

## 7. Responsive Breakpoints & Accessibility (A11y)

### 7.1 Responsive Grid Breakpoint Policy

| Viewport Prefix       | Screen Width Boundary | UI Structural Adjustments                                                                  |
| :-------------------- | :-------------------- | :----------------------------------------------------------------------------------------- |
| **Mobile (`sm`)**     | `< 640px`             | Sidebar collapses into a hamburger icon. Layout switches to single-column card feeds.      |
| **Tablet (`md`)**     | `640px - 1024px`      | Tables hide secondary columns. Grid layouts switch to dual-column configurations.          |
| **Desktop (`lg`)**    | `1024px - 1280px`     | Desktop layouts enabled. Sidebar visible (240px wide).                                     |
| **Ultra-wide (`xl`)** | `> 1280px`            | Max-width constraints applied to content canvas (1440px max) to maintain visual hierarchy. |

### 7.2 Accessibility Controls (WAI-ARIA Checklist)

- **Interactive Controls:** All custom buttons and click handlers use semantic HTML elements (`<button>`, `<a>`) or assign `role="button"` and `tabIndex={0}` attributes.
- **Screen Reader Labels:** Form inputs require `aria-labelledby` or `aria-describedby` mappings referencing their corresponding labels or helper text.
- **Focus Ring Indicator:** Focus outlines are visible on all interactive elements when navigated via keyboard (`focus-visible`).

### 7.3 Keyboard Navigation Mapping

- `Tab` / `Shift + Tab` - Navigate forward and backward through interactive elements.
- `Enter` / `Space` - Activate buttons, links, checkbox controls, and trigger dropdown selections.
- `Escape` - Close active dialogs, slide-out drawers, and dropdown menus.
- `Arrow Keys` - Move focus between list options (e.g. dropdown items, tabs).

---

## 8. Phased Frontend Implementation Plan

```
                   [ Phase 1: Foundations & Auth ]
                   - Design tokens, buttons, layouts
                   - Authentication & Magic Links
                                  │
                                  ▼
                    [ Phase 2: CRM & Contact Hub ]
                    - Client onboarding forms
                    - Clients tables & search
                                  │
                                  ▼
                   [ Phase 3: Workflows & DMS Vault ]
                   - Job cards Kanban boards
                   - Secure folder directory trees
                                  │
                                  ▼
                   [ Phase 4: Billing & Time logs ]
                   - Timesheet active timers
                   - Invoices creation interfaces
                                  │
                                  ▼
                   [ Phase 5: Helpdesk & Analytics ]
                   - Support tickets channels
                   - Interactive performance charts
```

### Phase 1: Core Foundation & Auth (Week 1)

- Setup design system colors, font configurations, and border styles.
- Implement layout templates (Auth layout, Sidebar shell, Header elements).
- Create the login module, MFA prompt screens, and magic link validation routes.

### Phase 2: CRM & Contact Directory (Week 2)

- Implement client onboarding flows.
- Build client list directories with filtering controls.
- Create company profile tabs, director listings, and contact card widgets.

### Phase 3: Job Cards & DMS (Week 3)

- Build the Job Cards Kanban interface, supporting status transitions.
- Implement the active checklist module with task checkbox controls.
- Create the DMS folder explorer view, file drag-and-drop zones, and share link dialog wrappers.

### Phase 4: Timesheets & Billing (Week 4)

- Implement the time logging component, including the active header timer.
- Create timesheet approval boards for managers.
- Build invoice templates and payment link pages.

### Phase 5: Helpdesk, KB, & Reports (Week 5)

- Build the support ticket page, including agent chat channels.
- Implement the knowledge base directory, including search inputs.
- Create reporting dashboards using charting components.
