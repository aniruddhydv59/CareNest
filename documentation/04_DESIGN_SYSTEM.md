# 04 — Design System

## 1. Visual Direction & Healthcare Brand Philosophy

Swasth Bharat Yojna's visual identity reflects **clinical clarity, institutional trust, and high legibility**:

- **Calm Clinical Aesthetic:** Crisp slate canvases (`#f8fafc`), high-contrast white surface cards (`#ffffff`), subtle 1px hairline borders (`#e2e8f0`), restrained clinical teal (`#0f766e`) for primary actions, and clinical steel-blue (`#1e4d6b`) for secondary hierarchy.
- **Zero Decorative Clutter:** Avoid flashy multi-stop gradients, heavy drop shadows, neon accents, or government-website styling.
- **Plain-Language Clarity:** Every status badge, action button, and disclosure banner pairs unmistakable color coding with explicit text labels and icons (never color alone).

---

## 2. Design Tokens (`src/styles/tokens.css`)

All design tokens are defined centrally via Tailwind CSS v4 `@theme` in `src/styles/tokens.css`:

### Color Tokens

| Token Group | Token Name | Value | Purpose & WCAG Contrast Note |
|---|---|---|---|
| **Brand Primary** | `--color-brand-700` | `#0f766e` | Primary CTA buttons, focus rings, active nav states (`> 5.4:1` contrast with `#ffffff`) |
| **Brand Hover** | `--color-brand-800` | `#115e59` | Hover/pressed primary action states |
| **Brand Scale** | `--color-brand-50` .. `-950` | `#f0fdfa` .. `#042f2e` | Subtle selected surfaces (`-50`), chips/borders (`-100`/`-200`), deep accents (`-900`/`-950`) |
| **Secondary Accent** | `--color-secondary-700` | `#1e4d6b` | Secondary CTAs and structured clinical contrast (`8.9:1` on `#ffffff`) |
| **Secondary Scale** | `--color-secondary-50` .. `-900` | `#f0f6fa` .. `#123146` | Supporting secondary tags, tabs, and surfaces |
| **Canvas** | `--color-surface-canvas` | `#f8fafc` | Page background |
| **Card / Elevated** | `--color-surface-card` / `-elevated` | `#ffffff` | Primary cards, forms, modals, dropdowns, toasts |
| **Subtle / Muted** | `--color-surface-subtle` / `-muted` | `#f1f5f9` / `#e2e8f0` | Table headers, secondary panels, skeletons, code tags |
| **Overlay** | `--color-surface-overlay` | `rgb(15 23 42 / 0.55)` | Modal backdrop scrim |
| **Primary Ink** | `--color-ink-primary` | `#0f172a` | Headings and primary body copy (`> 15:1` on white) |
| **Secondary Ink** | `--color-ink-secondary` | `#334155` | Supporting paragraphs and labels (`> 9:1` on white) |
| **Muted / Placeholder Ink** | `--color-ink-muted` / `-placeholder` | `#475569` / `#64748b` | Captions, metadata (`> 7:1`), input placeholders (`> 4.7:1`) |
| **Borders** | `--color-border-subtle` / `-strong` / `-control` | `#e2e8f0` / `#cbd5e1` / `#748498` | Card dividers (`subtle`/`strong`) and WCAG 1.4.11 (`3.79:1`) form control outlines (`control`) |
| **Success** | `--color-status-success-*` | `#ecfdf5` / `#a7f3d0` / `#065f46` / `#047857` | Verified profiles, approved states (`-bg`/`-border`/`-text`/`-accent`) |
| **Warning** | `--color-status-warning-*` | `#fffbeb` / `#fde68a` / `#92400e` / `#b45309` | Pending reviews, 30-day countdown alerts, correction requests |
| **Danger** | `--color-status-danger-*` | `#fef2f2` / `#fecaca` / `#991b1b` / `#b91c1c` | Form errors, rejections, expired verification deadlines, danger actions |
| **Info / Simulation** | `--color-status-info-*` | `#eff6ff` / `#bfdbfe` / `#1e40af` / `#1d4ed8` | Simulation disclosures and informational notices |
| **Focus Rings** | `--color-focus-ring` / `-danger` | `#0f766e` / `#b91c1c` | Accessible keyboard `:focus-visible` outlines |

---

## 3. Typography & Hierarchy

- **Primary Sans Stack:** `--font-sans: 'Inter', 'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif` (with clinical numeral legibility via `font-feature-settings` in `globals.css`).
- **Monospace Stack:** `--font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (route paths, PIN codes, application IDs, and ₹50 simulation receipt IDs).
- **Typography Scale (`size / line-height`):**
  - `--text-xs`: `0.75rem / 1.125rem` (`12px / 18px`)
  - `--text-sm`: `0.875rem / 1.375rem` (`14px / 22px`)
  - `--text-base`: `1rem / 1.5rem` (`16px / 24px`)
  - `--text-lg`: `1.125rem / 1.625rem` (`18px / 26px`)
  - `--text-xl`: `1.25rem / 1.75rem` (`20px / 28px`)
  - `--text-2xl`: `1.5rem / 2rem` (`24px / 32px`)
  - `--text-3xl`: `1.875rem / 2.375rem` (`30px / 38px`)
  - `--text-4xl`: `2.25rem / 2.75rem` (`36px / 44px`)
- **Font Weights & Tracking:** `--font-weight-regular` (`400`), `--font-weight-medium` (`500`), `--font-weight-semibold` (`600`), `--font-weight-bold` (`700`); tracking `--tracking-tight` (`-0.02em`), `--tracking-normal` (`0em`), `--tracking-wide` (`0.02em`).
- **Hierarchy:** Strict heading sequence (`h1` -> `h2` -> `h3`) without skipped levels, and `tabular-nums` for counters, pagination, and INR amounts.

---

## 4. Spacing, Radii, Elevation, Containers & Breakpoints

- **Spacing Scale:** Built on Tailwind v4's `4px` base unit (`--spacing: 0.25rem`) plus semantic section tokens (`--spacing-section-sm: 2rem`, `--spacing-section-md: 3rem`, `--spacing-section-lg: 4rem`).
- **Border Radii:**
  - `--radius-xs` (`0.25rem`), `--radius-sm` (`0.375rem`), `--radius-md` (`0.5rem`), `--radius-lg` (`0.75rem`), `--radius-xl` (`1rem`), `--radius-full` (`9999px`).
- **Clinical Elevation:** Hairline 1px borders paired with restrained shadows (`--shadow-xs`, `--shadow-card`, `--shadow-dropdown`, `--shadow-modal`, `--shadow-toast`).
- **Container Widths:** `--container-content-narrow` (`48rem`), `--container-content-default` (`72rem`), `--container-content-wide` (`80rem`), `--container-content-max` (`90rem`).
- **Responsive Breakpoints:** Mobile-first base (`320px+`), `--breakpoint-sm` (`40rem` / `640px`), `--breakpoint-md` (`48rem` / `768px`), `--breakpoint-lg` (`64rem` / `1024px`), `--breakpoint-xl` (`80rem` / `1280px`), `--breakpoint-2xl` (`96rem` / `1536px`).

---

## 5. Required UI States

Every interactive page and data-driven widget in Phase 2+ builds on the standardized Phase 1 state primitives (`src/components/feedback/`):

1. **Loading (`LoadingState` / `Skeleton` / `SkeletonText`):** Accessible `role="status"` + `aria-busy="true"` placeholders with spinner and skeleton variants respecting `prefers-reduced-motion`.
2. **Empty (`EmptyState`):** Plain-language explanation with constructive primary/secondary actions.
3. **Error (`ErrorState` / `Alert` / `ErrorBoundary`):** Inline `role="alert"` banner with clear cause, optional diagnostic code block, and safe retry action.
4. **Success (`SuccessState`):** `role="status"` confirmation paired with mandatory compliance/simulation `notice` banner (e.g., simulated ₹50 receipt or non-guarantee disclosure).
5. **Simulation Notice (`SimulationBanner`):** Persistent disclosure wherever simulated auth, OTP, payment, or underwriting status is displayed.

---

## 6. Iconography, Charts, & Motion

- **Icons (`lucide-react`):** Consistent `1.75`–`2` stroke weight, sized `16px` (`h-4 w-4`) inline and `20px` (`h-5 w-5`) in headers/modals; decorative icons always marked `aria-hidden="true"`.
- **Charts (`recharts`):** Wrapped in `ResponsiveContainer` inside `min-w-0` grid/flex containers with accessible summaries (Phases 3–6).
- **Motion:** Subtle `150ms`–`200ms` transitions (`--duration-fast: 150ms`, `--duration-base: 200ms`, `--ease-standard`); `globals.css` enforces `@media (prefers-reduced-motion: reduce)` globally, collapsing transitions/animations and disabling `.animate-spin` / `.animate-pulse`.

---

## 7. WCAG 2.2 AA Accessibility Baseline

- Minimum `4.5:1` contrast for normal text and `3:1` for large text, icons, and interactive control borders (`--color-border-control`).
- Global visible keyboard focus ring (`:focus-visible` with `2px solid #0f766e` and `2px` offset; danger focus ring `#b91c1c` on invalid fields and danger buttons).
- Skip-to-main-content links embedded in all five layout shells (`PublicLayout`, `AuthLayout`, `CitizenLayout`, `AdminLayout`, `SuperAdminLayout`).
- Touch-friendly minimum `44px × 44px` (`min-h-11` / `min-w-11`) interactive controls across mobile and tablet breakpoints, and `16px` (`text-base sm:text-sm`) mobile form inputs to prevent unintended zoom.
