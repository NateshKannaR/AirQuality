# Accessibility Standards (WCAG 2.1 AA) — AIRWISE AI

> **Evaluation Pillar:** Accessibility — Inclusive & Usable Design  
> **Repository:** [NateshKannaR/AirQuality](https://github.com/NateshKannaR/AirQuality)

---

## 1. Automated Verification (`@axe-core/playwright`)

Every view in AIRWISE AI is scanned continuously via [`e2e/accessibility.spec.ts`](e2e/accessibility.spec.ts) against `wcag2a`, `wcag2aa`, `wcag21a`, and `wcag21aa` rules in **both Light Mode and Dark Mode**, across **Desktop Chrome** and **Mobile Pixel 7** viewports:
- Landing Page
- Air Dashboard
- AI Assistant
- Daily Routine
- Indoor Air Lab
- Mobility Planner
- Community Impact
- Alert Center
- Impact Calculator
- Family Profile

---

## 2. Semantic Structure & Keyboard Navigation

- **Skip Navigation & Landmarks**: A focusable `<a className="skip" href="#main-content">Skip to main content</a>` link precedes navigation landmarks (`<header>`, `<nav aria-label="Dashboard navigation">`, `<main id="main-content" tabIndex={-1}>`, `<footer>`).
- **Focus Management & Escape Recovery**:
  - Navigating between views moves keyboard focus safely to `#main-content` (`preventScroll: true`).
  - Opening the mobile sidebar drawer moves focus to the `Close menu` button, applies `inert={menu}` to background workspace content, and pressing `Escape` closes the drawer and restores focus to `Open menu` ([`app/airwise.tsx`](app/airwise.tsx)).
- **High-Contrast Focus Rings**: `:focus-visible` in [`app/styles/base.css`](app/styles/base.css) applies a `3px solid var(--focus)` outline on links, buttons, inputs, selects, textareas, summaries, and scrollable `[tabindex="0"]` containers.
- **Scrollable Region Accessibility**: Horizontally scrollable data tables (`Dashboard`, `Mobility`) and the scrollable chat log (`Assistant`) declare `tabIndex={0}`, `role="region"` / `role="log"`, and explicit `aria-label` descriptions (`scrollable-region-focusable`).

---

## 3. Data Visualization & Form Accessibility

- **Chart Twin Representation**: The decorative Recharts `<AreaChart>` (`aria-hidden="true"`) in [`AqiTrendCard.tsx`](app/features/dashboard/AqiTrendCard.tsx) is paired with:
  1. An `.sr-only` range summary reporting minimum and maximum US AQI values.
  2. An expandable `<details className="chart-table">` containing a standard `<table>` with `<th scope="col">` headers for every hourly reading.
- **Explicit Programmatic Form Labels**: `NumberField`, `SelectField`, and `ChecklistGroup` bind labels to inputs deterministically via React `useId()`, while form controls in `Household`, `Indoor`, and `Assistant` pair explicit `<label htmlFor="...">` elements with `aria-label` attributes.
- **Live Status Regions**: Toast confirmations, geolocation/search updates, AI loading progress (`role="status"`), error banners (`role="alert"`), and live totals (`aria-live="polite"`) announce dynamic state changes to screen readers.

---

## 4. Visual Contrast & Motion Safety

- **Light & Dark Theme Tokens**: Theme tokens in [`app/styles/base.css`](app/styles/base.css) (`--text`, `--muted`, `--accent`, `--toast-bg`, `--danger-text`, `--warning-text`, `--info-text`) maintain WCAG 2.1 AA contrast across cards, banners, and toasts in both light and dark themes.
- **Color Independence**: Pollution severity always pairs color tokens with explicit text labels (`Good`, `Moderate`, `Unhealthy`, `Threshold reached`, etc.).
- **Reduced Motion**: [`app/styles/responsive.css`](app/styles/responsive.css) honors `@media (prefers-reduced-motion: reduce)` by disabling animations, transitions, and smooth scrolling.
