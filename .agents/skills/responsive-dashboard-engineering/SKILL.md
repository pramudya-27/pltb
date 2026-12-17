---
name: responsive-dashboard-engineering
description: >-
  Multi-breakpoint responsive engineering standards (1920px, 1366px, 768px, 390px,
  360px) ensuring zero horizontal page overflow, mobile drawer navigation, fluid
  SCADA grids, and readable charts/tables across all devices.
---

# Responsive Dashboard Engineering

## Scope

Applies to the application shell (`Sidebar`, `Topbar`, `MobileDrawer`), page grid layouts, KPI cards, chart containers, Leaflet maps, and historical data tables across desktop (`1920px`), laptop (`1366px`), tablet (`768px`), and mobile (`390px`, `360px`) viewports.

## Engineering Rules

1. **Zero Horizontal Page Overflow**
   - `document.documentElement.scrollWidth <= window.innerWidth` MUST hold on every route at `360px`, `390px`, `768px`, `1366px`, and `1920px`.
   - Every flex child and grid column containing charts, tables, or long text MUST include `min-w-0` to prevent implicit CSS Grid/Flexbox overflow.

2. **Adaptive Navigation Chrome**
   - **Desktop (`lg:` >= 1024px)**: Persistent left sidebar collapsible between expanded (`w-64` / `256px`) and compact icon-only (`w-[72px]`) modes with tooltips on collapsed items.
   - **Tablet & Mobile (`< 1024px`)**: Sidebar collapses into an accessible slide-over Drawer triggered from the top bar hamburger button, automatically closing on route navigation or Escape key.

3. **Fluid Breakpoint Grids**
   - KPI summary grids:
     - Mobile (`360px–639px`): `grid-cols-1` or `grid-cols-2` with compact padding (`p-3.5`) so numbers never wrap awkwardly.
     - Tablet (`768px`): `grid-cols-2` or `grid-cols-3`.
     - Laptop (`1366px`) & Desktop (`1920px`): `grid-cols-5` (for the 5 primary Overview KPIs) or `grid-cols-4`.
   - Multi-panel sections: stack vertically (`grid-cols-1`) below `xl:` or `lg:`, expanding into asymmetric SCADA proportions (`lg:grid-cols-12` with `8/4` or `7/5` splits) on desktop.

4. **Table & Chart Responsiveness**
   - Historical Data table: wrap in an `overflow-x-auto` container with sticky/clear headers on tablet/desktop, AND provide a clean stacked mobile card list view (or cleanly bounded horizontal scroll container) below `md:` so 360px users can inspect every telemetry record comfortably.
   - Charts: adjust heights (`h-[240px] sm:h-[280px] lg:h-[320px]`) and reduce X-axis tick density (`minTickGap={32}`) on narrow screens so labels never collide.

5. **Top Navigation Bar Compression**
   - At `360px–390px`, keep the topbar single-row and uncluttered: menu trigger, compact system title/status pill, simulation mode indicator, and notification bell. Secondary metadata (full date/time clock, ESP32 device ID) gracefully hides or moves into the page header bar.

## Implementation Guidelines

- Use Tailwind responsive utilities consistently (`sm:`, `md:`, `lg:`, `xl:`, `2xl:`) without brittle pixel-locked containers.
- Constrain ultra-wide `1920px` content readability with `max-w-[1680px] mx-auto w-full` inside the scrollable main pane so panels maintain crisp density rather than stretching thin.
- Test touch target sizing on mobile: interactive buttons and filter tabs should have at least `36px–40px` height.

## Best Practices

- Use `truncate` and `whitespace-nowrap` strategically on badges and metadata strips inside `min-w-0` wrappers.
- Wrap segmented filter controls with `flex-wrap` so time-range selectors and search bars flow cleanly onto a second line on `360px` screens instead of pushing the page wider.

## Validation Checklist

- [ ] No horizontal scrollbar on `<body>` at `360px`, `390px`, `768px`, `1366px`, and `1920px`.
- [ ] Desktop sidebar expands/collapses cleanly; mobile drawer opens, navigates, and closes smoothly.
- [ ] All charts render fully inside panel borders with zero clipped axes or overflowing tooltips.
- [ ] Historical Data search, date filter, sort, pagination, and CSV export remain usable at `360px`.
- [ ] GPS map maintains a usable height (`h-[320px]` on mobile, `h-[460px]+` on desktop) and never traps page scroll awkwardly.
