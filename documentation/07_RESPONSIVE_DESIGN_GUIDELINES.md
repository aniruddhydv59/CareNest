# 07 — Responsive Design Guidelines

## 1. Mobile-First Breakpoint Strategy

Swasth Bharat Yojna is engineered **mobile-first**: base CSS classes target narrow mobile screens (`320px+`), progressively enhancing layouts at Tailwind's responsive breakpoints:

| Breakpoint | Min Width | Primary Layout Behavior |
|---|---|---|
| Base (`default`) | `320px` | Single-column stack, full-width buttons, bottom/drawer mobile nav, card-stacked table alternatives |
| `sm` | `640px` | 2-column compact stat grids, inline form actions, expanded horizontal padding (`sm:px-6`) |
| `md` | `768px` | 2-column form layouts, tablet comparison grids, collapsible sidebar rail options |
| `lg` | `1024px` | Persistent Admin/Citizen/Super Admin side navigation (`240px–264px`), 3-column summary grids, full data tables |
| `xl` | `1280px` | Multi-pane review views (e.g., Admin Document Review side-by-side layout) |
| `2xl` | `1536px` | Max-width bounded containers (`max-w-7xl` / `1280px`–`1440px`) preventing over-stretched prose on ultrawide monitors |

---

## 2. Mandatory 7-Viewport QA Matrix

Every Phase 1+ PR and milestone must be verified across all **7 target viewport widths** with **zero horizontal overflow** (`document.documentElement.scrollWidth <= window.innerWidth`):

| Viewport Width | Device Class | Critical Checks |
|---|---|---|
| **320px** | Small Mobile | No clipped text, long IDs/PINs wrap cleanly (`break-words`), `SimulationBanner` stacks cleanly, zero horizontal scrollbar |
| **375px** | Standard Mobile | Form inputs comfortably readable (`>= 16px` input font prevents iOS zoom), `min-h-11` tap targets |
| **425px** | Large Mobile | Multi-step stepper labels wrap or abbreviate cleanly without colliding |
| **768px** | Tablet Portrait | Plan comparison & dashboard grids shift smoothly to 2 columns; mobile drawer transition clean |
| **1024px** | Laptop | Portal sidebar + main content fit cleanly without compressing tables or Recharts labels |
| **1440px** | Standard Desktop | Optimal `max-w-7xl` whitespace balance, multi-column analytics, clear table column spacing |
| **1920px** | Large Desktop | Centered container max-width prevents excessive line lengths (`<= 75ch` for prose) |

---

## 3. Adaptive Pattern Standards

### Overflow Prevention
- Root `html` and `body` apply `overflow-x: clip` (preserving sticky header compatibility while preventing accidental viewport blowouts).
- Long strings (mock receipt numbers, application IDs, filenames) use `break-all` or `truncate` with accessible tooltips/full-text expansion.

### Responsive Navigation
- **Public Header:** Compact hamburger menu (`aria-expanded`, `aria-controls`) below `lg`; horizontal nav links from `lg+`.
- **Portal Sidebars (`Citizen`, `Admin`, `Super Admin`):** Slide-over drawer with backdrop and focus trap below `lg`; fixed/sticky sidebar rail on `lg+`.

### Responsive Tables & Comparisons
- **Data Tables (Applications, Verification Queue, Audit Logs, Payments):**
  - Mobile (`< md`): Transform each row into a labeled vertical summary card (`<dl>` key/value pairs) or provide explicitly scoped `overflow-x-auto` container with visible scroll cues.
  - Desktop (`>= md`): Structured semantic `<table>` (`<thead>`, `<th scope="col">`, `<tbody>`).

### Responsive Charts (`Recharts`)
- Always enclose charts in `<ResponsiveContainer width="100%" height={280}>` (or explicit container min-height) inside a `min-w-0` grid/flex child so CSS Grid/Flexbox does not collapse or overflow on resize.
- Provide concise data summaries or toggleable table views for screen readers and `320px` viewports.

### Touch & Input Ergonomics
- All interactive controls maintain a minimum `44px` height (`min-h-11`) and at least `8px` spacing between adjacent action buttons to prevent mis-taps on touchscreens.
