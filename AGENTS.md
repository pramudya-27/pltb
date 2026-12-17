# AGENTS.md — PLTB Energy Monitoring System

## 1. Project Overview

**PLTB Energy Monitoring System** is a SCADA-inspired Industrial IoT frontend dashboard designed to monitor a small-scale wind power plant (*Pembangkit Listrik Tenaga Bayu* / PLTB).

In production, the system will receive telemetry from an **ESP32** node measuring DC bus voltage, current, power, cumulative energy, battery bank status, and GPS coordinates. In the current phase, the project is strictly **Frontend + Isolated Simulation Layer** — no real backend, database, or hardware control is implemented.

---

## 2. Technology Stack

| Layer | Technology | Version |
| :--- | :--- | :--- |
| Framework | React + Vite | React 18.3, Vite 5.4 |
| Language | TypeScript (strict mode) | 5.6 |
| Styling | Tailwind CSS + CSS Variables | 3.4 |
| UI Primitives | shadcn/ui (Radix UI + CVA + `tailwind-merge`) | Radix 1.1 |
| Icons | Lucide React | 0.468 |
| Charts | Recharts | 2.15 |
| Routing | React Router DOM | 6.28 |
| Maps | Leaflet + React Leaflet (OpenStreetMap) | 1.9 / 4.2 |
| Date / Time | date-fns | 3.6 |

---

## 3. Coding Conventions

- **TypeScript Strictness**: `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`. Never introduce `any` unless strictly unavoidable and documented.
- **Imports**: Always use the `@/` path alias for internal imports (e.g., `@/components/ui/button`, `@/services/telemetryService`).
- **Naming**:
  - React components & pages: `PascalCase.tsx`
  - Hooks: `useCamelCase.ts`
  - Utilities, services, mock modules, types: `camelCase.ts`
- **Service Boundary**: Pages and UI components must consume telemetry through `useTelemetry()` / `src/services/telemetryService.ts` and NEVER import directly from `src/services/mock/`.
- **Honest UI**: Never present simulated metrics, GPS coordinates, or device configuration settings as real hardware values or physical ESP32 commands. Always display `DEMO MODE` / `SIMULATED` indicators clearly.
- **No Dead Controls**: Every rendered button, filter, tab, switch, and navigation link must perform a real, testable action.

---

## 4. Design System (SCADA / HMI)

### Color Palette (Dark Industrial Default)

| Token | Hex | Purpose |
| :--- | :--- | :--- |
| `--scada-bg` | `#0B1120` | Primary application canvas |
| `--scada-secondary` | `#111827` | Sidebar and top navigation bar |
| `--scada-panel` | `#172033` | Data panels, cards, charts, tables |
| `--scada-border` | `#293548` | Crisp 1px structural dividers |
| `--scada-primary` | `#38BDF8` | Primary telemetry accents & active state |
| `--scada-success` | `#22C55E` | `ONLINE`, `NORMAL`, healthy charging |
| `--scada-warning` | `#F59E0B` | `WARNING`, caution thresholds, demo notices |
| `--scada-danger` | `#EF4444` | `OFFLINE`, `CRITICAL`, fault alarms |
| `--scada-text` | `#F8FAFC` | Primary text & telemetry numerals |
| `--scada-muted` | `#94A3B8` | Labels, units, secondary metadata |

### Typography
- **Inter**: Navigation, panel headings, descriptions, labels.
- **JetBrains Mono** (`tabular-nums`): Measurements, timestamps, coordinates, device IDs, table figures.

### Status Encoding
- Every status indicator must pair color with explicit text (`ONLINE`, `OFFLINE`, `NORMAL`, `WARNING`, `CRITICAL`). Never rely on color alone.

---

## 5. Folder Structure

```text
src/
├── assets/               # Brand SVG logo and static assets
├── components/
│   ├── layout/           # AppShell, Sidebar, Topbar, MobileDrawer, NotificationMenu
│   ├── dashboard/        # SummaryKpiGrid, DeviceStatusPanel, RecentActivityPanel, BatteryOverviewCard
│   ├── charts/           # TelemetryTrendChart, MultiMetricCharts, BatteryHistoryChart
│   ├── monitoring/       # BatteryGauge, MeasurementPointBanner, ViewStateGuard
│   ├── maps/             # TurbineLocationMap (Leaflet + OSM)
│   └── ui/               # shadcn/ui components (Button, Card, Badge, Table, Select, Tabs, etc.)
├── hooks/                # useTelemetry, useTheme, useClock
├── pages/                # Overview, EnergyMonitoring, BatteryMonitoring, GPSTracking, HistoricalData, DeviceSettings
├── routes/               # AppRoutes and navigation metadata
├── services/
│   ├── telemetryService.ts  # Service interface & abstraction layer
│   └── mock/                # mockTelemetry.ts, mockDevice.ts, mockBattery.ts, mockLocation.ts
├── styles/               # globals.css (design tokens, Leaflet dark overrides, scrollbars)
├── types/                # Domain TypeScript types
├── utils/                # cn, formatters, csvExport
├── App.tsx
└── main.tsx
```

---

## 6. Workspace Skills

Five domain skills live in `.agents/skills/`:
1. `industrial-dashboard-design` — SCADA visual language, tokens, typography, status rules.
2. `react-frontend-architecture` — Service abstraction, strict typing, state management.
3. `iot-monitoring-visualization` — Physically coherent telemetry math, Recharts, Leaflet.
4. `responsive-dashboard-engineering` — Breakpoint standards (`360px` to `1920px`) & overflow prevention.
5. `frontend-quality-assurance` — Typecheck, build, runtime, and interactive QA protocol.

---

## 7. Development Rules & Definition of Done

Before marking any feature or release complete:
1. All 6 pages render cleanly with realistic, synchronized simulated telemetry.
2. All interactive features (navigation, filters, search, sorting, pagination, CSV export, notifications, theme, scenario simulation, loading/empty/error states) work end-to-end.
3. `npm run typecheck` succeeds with zero errors.
4. `npm run build` succeeds cleanly.
5. Verified live in the browser across desktop, tablet, and mobile viewports with zero console errors and zero horizontal overflow.
