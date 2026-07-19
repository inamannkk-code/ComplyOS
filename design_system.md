# ComplyOS: Enterprise UI Design System

## Design Specification & Component Guidelines

![ComplyOS Dashboard Mockup (Apple/Microsoft Style)](C:\Users\inama.gemini\antigravity\brain\4a452072-c35a-4bb2-b70c-2534e5f7d7de\complyos_dashboard_1784489341395.png)

---

## 1. Design Philosophy

ComplyOS is built with the minimalist aesthetics of **Apple** combined with the density and functionality of **Microsoft** and **Linear**.
The UI is optimized for high information density, readability, and speed. It avoids distractions—no gradients, no glassmorphism, no flashy colors. Instead, it relies on strict grid alignments, structural spacing, subtle borders, and a clear typographic hierarchy.

---

## 2. Foundations

### 2.1 The Color Palette (CSS Custom Variables)

The system utilizes CSS Custom Properties to establish the color palette. While Dark Mode is architecturally supported via token overrides, the theme is set strictly to Light Mode.

```css
:root {
  /* Theme Metadata */
  --color-scheme: light;

  /* Backgrounds */
  --bg-app: #f8f9fa; /* Very light grey */
  --bg-surface: #ffffff; /* Cards, Panels, Sidebar */
  --bg-input: #ffffff; /* Inputs, Selects */
  --bg-hover: #f1f3f5; /* Dropdown/List item hovers */
  --bg-active: #e9ecef; /* Selected list items */
  --bg-backdrop: rgba(33, 37, 41, 0.4); /* Modal backdrop */

  /* Brand Colors */
  --color-primary: #0066cc; /* Enterprise Blue (Rest) */
  --color-primary-hover: #0052a3;
  --color-primary-active: #003f80;
  --color-primary-light: #e6f0fa;

  /* Accent Colors */
  --color-accent: #10b981; /* Emerald Green (Rest) */
  --color-accent-hover: #059669;
  --color-accent-active: #047857;
  --color-accent-light: #ecfdf5;

  /* Status Colors */
  --color-info: #0d6efd; /* Informational Blue */
  --color-success: #198754; /* Success Green */
  --color-warning: #f59e0b; /* Amber Warning */
  --color-danger: #dc3545; /* Danger/Error Red */
  --color-danger-hover: #bd2130;
  --color-danger-light: #fdf2f2;

  /* Text Colors */
  --text-primary: #212529; /* Near Black for high readability */
  --text-secondary: #495057; /* Muted Grey for support labels */
  --text-muted: #6c757d; /* Disabled/Placeholder text */
  --text-on-primary: #ffffff; /* Text on Blue buttons */
  --text-on-accent: #ffffff; /* Text on Emerald buttons */

  /* Borders & Dividers */
  --border-color: #e2e8f0; /* Card and table dividers */
  --border-color-hover: #cbd5e1;
  --border-color-focus: #0066cc;

  /* Elevation Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02);
}

/* Dark Mode Architecture (Disabled/Ready for Future Use) */
/* 
[data-theme="dark"] {
  --color-scheme: dark;
  --bg-app: #0F172A;
  --bg-surface: #1E293B;
  --bg-input: #1E293B;
  --bg-hover: #334155;
  --bg-active: #475569;
  --text-primary: #F8FAFC;
  --text-secondary: #94A3B8;
  --border-color: #334155;
}
*/
```

### 2.2 Typography (Inter Scale)

We use the **Inter** font family, which is optimized for interface text. We load it with a system font fallback sequence:
`font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;`

| Token Name | Font Size       | Line Height | Font Weight    | Usage Example                |
| :--------- | :-------------- | :---------- | :------------- | :--------------------------- |
| `h1`       | 32px (2.0rem)   | 40px        | 600 (Semibold) | Page Headers                 |
| `h2`       | 24px (1.5rem)   | 32px        | 600 (Semibold) | Section Headings             |
| `h3`       | 18px (1.125rem) | 24px        | 500 (Medium)   | Modals / Small Cards         |
| `body`     | 14px (0.875rem) | 20px        | 400 (Regular)  | Primary Content / Input Text |
| `body-sm`  | 12px (0.75rem)  | 16px        | 400 (Regular)  | Table Headers / Metadata     |
| `button`   | 14px (0.875rem) | 20px        | 500 (Medium)   | Component Action Labels      |

### 2.3 Spacing (8px Grid System)

All padding, margin, width, and height definitions conform strictly to an 8px grid system.

```
$space-xs: 4px;
$space-sm: 8px;
$space-md: 16px;
$space-lg: 24px;
$space-xl: 32px;
$space-xxl: 48px;
```

### 2.4 Border Radii

Rounded corners are subtle and clean, providing a balanced, professional aesthetic:

- **Small Components (Buttons, Badges, Tag pills):** `border-radius: 6px;`
- **Medium Components (Inputs, Card shells, Dialog content):** `border-radius: 8px;`
- **Large Components (Slide-out panels, Page wraps):** `border-radius: 12px;`

---

## 3. Core Component Layout Guidelines

### 3.1 Sidebar & Navigation

- **Layout:** Vertical panel aligned to the left of the workspace. Width is fixed at 240px.
- **Styling:** Solid white background (`--bg-surface`), bordered on the right with a thin line (`1px solid --border-color`).
- **Navigation Elements:**
  - _Header Item:_ Logotype with 16px spacing.
  - _Navigation Links:_ Stacked vertically with 4px margins between links. Left and right padding are 12px, vertical is 8px.
  - _Normal State:_ Text color `--text-secondary`, icon color is inherited.
  - _Active/Selected State:_ Background color `--bg-active`, text color `--color-primary`, font weight `500 (Medium)`. Left side has a vertical accent indicator (`3px solid --color-primary`).

### 3.2 Header & Breadcrumbs

- **Layout:** Fixed top bar, 64px height.
- **Layout Structure:** Flexbox container, items aligned vertically in the center.
- **Elements:**
  - _Left Side:_ Breadcrumbs tracking the user's path (e.g., `Billing / Invoices / INV-2026-089`). Separated by a forward slash `/` using `--text-muted` and 8px of padding. Hovering over path components triggers `--color-primary` transitions.
  - _Center:_ Global Search Input.
  - _Right Side:_ Quick Add Button, Notification bell icon, and User Profile menu.

### 3.3 Tables

- **Layout:** Clean grids optimized for dense text.
- **Headers:** Set to 12px size (`body-sm`), `--text-muted` color, `500` font weight, uppercase, and padding is `12px 16px`. Underlined by a `1px` solid divider.
- **Rows:** Alternating rows do not use zebra colors. Rows utilize `--bg-surface` with thin borders. Hovering over a row highlights it with `--bg-hover` and adds a pointer cursor. Row height is 44px (Compact) or 56px (Standard).
- **Cells:** Padding is `12px 16px`, aligned vertically in the center. Numeric values are right-aligned.

### 3.4 Forms & Input Fields

- **Label:** Appears above the input field. Font size is 12px (`body-sm`), weight is `500 (Medium)`, color is `--text-secondary`.
- **Input Element:** Height is 36px. Border is `1px solid --border-color`, background is `--bg-input`. Focus state changes border to `--border-color-focus` with an outline-free offset shadow (`0 0 0 2px --color-primary-light`).
- **Error State:** Border changes to `--color-danger`. A validation warning in `--color-danger` (12px size) appears 4px below the input.

### 3.5 Buttons

Buttons use rounded corners (6px border radius) and a medium font weight:

1.  **Primary Button:** Background `--color-primary`, text `--text-on-primary`. Hover state changes background to `--color-primary-hover`. Focus state adds an outline shadow.
2.  **Secondary Button:** Background `--bg-surface`, border `1px solid --border-color`, text `--text-secondary`. Hover state changes background to `--bg-hover`.
3.  **Accent Button:** Background `--color-accent`, text `--text-on-accent`. Used for critical success states (e.g., "Submit Filing").
4.  **Destructive Button:** Background `--color-danger`, text `--text-on-primary`. Used for delete actions.

---

## 4. UI States

### 4.1 Empty States

Used when a screen or list has no data to display.

- **Layout:** Centered container with 48px top and bottom padding.
- **Components:**
  - _Illustration/Icon:_ Flat, outline icon in `--text-muted` (48px size).
  - _Headline:_ 16px size, `--text-primary` color, `500 (Medium)` weight.
  - _Body text:_ 14px size, `--text-secondary` color. Max width is 320px.
  - _Action Button:_ Primary button centered below to trigger action (e.g., "Create First Client").

### 4.2 Loading States & Skeletons

To keep the UI responsive during loads, components render skeleton placeholders.

- **Skeleton Blocks:** Gray rectangles (`--bg-active`) with a subtle animation pulsing between 40% and 100% opacity.
- **Table Skeleton:** Renders a 5-row table where cells are replaced by rounded skeleton lines of varying widths (e.g., 40%, 60%, 80%).

### 4.3 Error States

- **Page-Level Error:** Centered block featuring a warning icon (`--color-danger`), a 20px heading, and a descriptive error message. Includes two buttons: "Retry" and "Go Back".
- **Inline Toast Error:** Card with a red border (`1px solid --color-danger`), red background tint (`--color-danger-light`), and a message detail.

### 4.4 Notification UI

- **System Alerts:** Render as flat cards at the top right of the application view.
- **Layout Structure:**
  - Border is `1px solid --border-color`, background is `--bg-surface`. Includes a subtle elevation shadow (`--shadow-md`).
  - Icon on the left indicating notification type (e.g., a green checkmark for success, a red triangle for errors).
  - Title (14px, bold) and detail body (12px, muted text).
  - Close button (cross icon) in the top-right corner.

---

## 5. Layout & Navigation Matrix

```
+------------------------------------------------------------------------------------+
| SIDEBAR (240px)      | HEADER (Height: 64px)                                       |
| Logo & Brand         | Breadcrumbs / Path  |  [ Search ... ]  | Actions | Profile  |
| ──────────────────   +─────────────────────────────────────────────────────────────+
| - Dashboard [Active] | MAIN CANVAS (Background: --bg-app)                          |
| - Contacts           |                                                             |
| - Workflows          |  +-------------------------------------------------------+  |
| - DMS                |  | Stats Card Grid (White, Bordered, No Shadow)          |  |
| - Timesheets         |  | Client Count: 284 | WIP: $48k | Overdue: 4            |  |
| - Billing            |  +-------------------------------------------------------+  |
| - Audits             |                                                             |
|                      |  +-------------------------------------------------------+  |
|                      |  | Table Area (Clean dividers, hover highlights)          |  |
|                      |  | Columns: [ ] Client | Workflow | Status | Deadline     |  |
|                      |  | [ ] Acme Corp | GST Filing | In Progress | July 24    |  |
|                      |  | [ ] Delta Inc | Tax Audit  | Under Review | July 28   |  |
|                      |  +-------------------------------------------------------+  |
+----------------------+-------------------------------------------------------------+
```
