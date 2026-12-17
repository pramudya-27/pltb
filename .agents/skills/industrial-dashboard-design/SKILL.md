---
name: industrial-dashboard-design
description: >-
  SCADA/HMI industrial monitoring visual design system, semantic color discipline,
  telemetry typography, high-density panel layout, and operator readability standards
  for the PLTB Energy Monitoring System.
---

# Industrial Dashboard Design (SCADA / HMI)

## Scope

Applies to all visual components, layout shells, telemetry panels, KPI cards, status indicators, charts, tables, and alerts across the **PLTB Energy Monitoring System**.

## Design & Engineering Rules

1. **Color Discipline (Semantic-First)**
   - Use dark industrial surfaces as the primary operator view:
     - Base canvas: `#0B1120` (`--scada-bg`)
     - Secondary chrome (sidebar / topbar): `#111827` (`--scada-secondary`)
     - Panel surface: `#172033` (`--scada-panel`)
     - Structural 1px borders: `#293548` (`--scada-border`)
   - Reserve accent hues strictly for meaning:
     - Primary telemetry / active selection: `#38BDF8`
     - `ONLINE` / `NORMAL` / charging healthy: `#22C55E`
     - `WARNING` / threshold caution / DEMO tag: `#F59E0B`
     - `OFFLINE` / `CRITICAL` / alarm / fault: `#EF4444`
   - Never apply decorative neon glows, heavy multi-stop gradients, or frosted glassmorphism over telemetry panels.

2. **Typography & Tabular Numerals**
   - UI labels, navigation, headings, and descriptions: `Inter`.
   - Every numeric measurement, timestamp, coordinate, voltage/current/power value, SOC %, and device ID: `JetBrains Mono` with `tabular-nums` so live updates never cause horizontal layout jitter.
   - Units (`V`, `A`, `W`, `Wh`, `kWh`, `%`, `m/s`, `dBm`) must be rendered adjacent to values at a slightly reduced visual weight (`text-scada-muted`) for instant scannability.

3. **Status Indicators (Zero Color-Only Encoding)**
   - Never communicate equipment state by color dot alone.
   - Every status badge must pair an icon or indicator dot with an explicit uppercase text label (`ONLINE`, `OFFLINE`, `NORMAL`, `WARNING`, `CRITICAL`, `CHARGING`, `DISCHARGING`, `IDLE`).

4. **Panel Anatomy & Information Hierarchy**
   - Every SCADA panel follows a deterministic 3-part anatomy:
     1. Compact header bar (`border-b border-scada-border`) with uppercase micro-label or title, measurement point context (e.g., `DC BUS`), and right-aligned status/controls.
     2. Primary readout or visualization zone with generous internal breathing room (`p-4` or `p-5`).
     3. Optional footer metadata strip showing sampling rate, range bounds, or simulation disclaimer.

5. **Simulation Honesty**
   - Whenever displaying simulated telemetry, coordinates, or firmware configs, surface a clear `DEMO MODE` or `SIMULATED` indicator so operators never mistake mock readings for live ESP32 field telemetry.

## Implementation Guidelines

- Use CSS custom properties in `src/styles/globals.css` mapped into Tailwind semantic tokens (`bg-scada-bg`, `bg-scada-panel`, `border-scada-border`, `text-scada-primary`, etc.) rather than hardcoding hex colors inside JSX.
- Keep border radii crisp and restrained (`rounded-md` / `6px` for panels, `rounded` / `4px` for badges and inputs).
- Maintain a minimum 4.5:1 text contrast ratio for body text and 7:1+ for primary telemetry numerals (`#F8FAFC` on `#172033`).
- Use consistent 16px (`gap-4`) grid spacing on desktop and 12px (`gap-3`) on mobile viewports.

## Best Practices

- Align all KPI cards on an equal-height grid where the primary value sits on the same baseline across columns.
- Include measurement-point annotations (e.g., `Rectified DC Bus`, `Battery Terminal`) whenever electrical readings could be confused between AC generator output and DC bus.
- Highlight active alarms using a subtle left-edge semantic bar (`border-l-2 border-l-scada-danger`) rather than flooding entire cards in red.

## Validation Checklist

- [ ] No hardcoded decorative gradients or glassmorphism overlays on panels.
- [ ] All numerical measurements use `font-mono tabular-nums` and explicit engineering units.
- [ ] Every status indicator displays a clear text label alongside its semantic color.
- [ ] Panel borders are crisp 1px `#293548` with clear visual hierarchy against `#0B1120`.
- [ ] `DEMO MODE` badge is visibly rendered in the header and on simulated GPS/settings panels.
- [ ] Light and dark theme variables both preserve legibility and semantic status clarity.
