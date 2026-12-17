---
name: frontend-quality-assurance
description: >-
  End-to-end frontend verification checklist, TypeScript strictness checks, Vite
  production build validation, runtime route inspection, interactive flow testing,
  and responsive viewport auditing for PLTB Energy Monitoring System.
---

# Frontend Quality Assurance

## Scope

Applies to pre-release verification of all pages, interactive controls, simulated telemetry behaviors, TypeScript compilation, production bundle integrity, and responsive rendering.

## Verification Rules

1. **Zero-Error Static Gates**
   - `npm run typecheck` (`tsc -b --noEmit`) MUST exit with code `0`.
   - `npm run build` (`tsc -b && vite build`) MUST exit with code `0` with clean chunk output and no unresolved import or CSS warnings.

2. **Honest Evidence Requirement**
   - Never claim a test, build, route check, or responsive audit passed unless the command or live browser check was actually executed and observed after the final code edit.

3. **Full Route & Interactive Surface Verification**
   - Verify all 6 routes load with zero console errors and zero uncaught runtime exceptions:
     1. `/` — Overview Dashboard
     2. `/energy` — Energy Monitoring
     3. `/battery` — Battery Monitoring
     4. `/gps` — GPS Tracking
     5. `/history` — Historical Data
     6. `/settings` — Device Settings

4. **Mandatory Interactive Feature Checks**
   - Sidebar collapse/expand (desktop) and drawer toggle (mobile).
   - Live telemetry updates and simulation scenario switching (`NORMAL`, `WARNING`, `CRITICAL`, `OFFLINE`).
   - Chart time-range filter switching (`15m`, `1h`, `6h`, `24h`) and hover tooltip rendering.
   - Notification dropdown open, mark-as-read, and clear/filter actions.
   - Historical Data search query filtering, date range filtering, column sorting (asc/desc), pagination navigation, and CSV download trigger.
   - View state checks: loading state, empty search state, and simulated error state recovery.
   - Device Settings simulated interval update, theme switch (dark/light), and explicit non-hardware disclaimer visibility.

5. **Responsive & Visual Integrity Audit**
   - Inspect layouts across desktop (`1920px` / `1366px`), tablet (`768px`), and mobile (`390px` / `360px`).
   - Confirm `document.documentElement.scrollWidth <= window.innerWidth` at every breakpoint.
   - Confirm Leaflet tiles and custom marker load cleanly with readable popups.

## Execution Runbook

```bash
# 1. TypeScript strict check
npm run typecheck

# 2. Production bundle build
npm run build

# 3. Run dev server for live browser verification
npm run dev
```

## Validation Checklist

- [ ] `npm run typecheck` passes with 0 errors.
- [ ] `npm run build` completes cleanly with valid `dist/` output.
- [ ] Zero browser console errors or React runtime warnings across all 6 routes.
- [ ] Every KPI displays accurate units (`V`, `A`, `W`, `Wh`/`kWh`, `%`).
- [ ] CSV export produces a valid file containing filtered records.
- [ ] Zero horizontal overflow on `360px`, `390px`, `768px`, `1366px`, and `1920px`.
- [ ] All buttons, dropdowns, switches, and tabs perform observable actions.
