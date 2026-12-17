---
name: react-frontend-architecture
description: >-
  Modular React + TypeScript + Vite frontend architecture, service-layer abstraction
  for future ESP32/API migration, strict typing, state management, and component
  decomposition rules for PLTB Energy Monitoring System.
---

# React Frontend Architecture

## Scope

Applies to folder organization, TypeScript domain models, service abstractions, hooks, context providers, routing, and reusable UI primitives in `src/`.

## Engineering Rules

1. **Strict Service Abstraction (Mock-to-API Swap Ready)**
   - UI components and pages MUST NEVER import raw generators from `src/services/mock/*` directly.
   - All data access flows through `src/services/telemetryService.ts` and `src/hooks/` (via `TelemetryContext`).
   - Replacing mock telemetry with an ESP32 REST/WebSocket/MQTT backend must only require implementing the `ITelemetryProvider` interface in `src/services/`.

2. **TypeScript Discipline**
   - Compile with `strict: true`, `noUnusedLocals: true`, and `noUnusedParameters: true`.
   - Define explicit domain interfaces in `src/types/` (`TelemetryPoint`, `BatteryState`, `DeviceInfo`, `GpsLocation`, `SystemEvent`, `SimulationMode`, `TimeRange`).
   - Avoid `any`; use discriminated unions for status enums and view states (`loading | ready | error | empty`).

3. **Component Granularity & Single Responsibility**
   - Separate layout chrome (`components/layout/`), reusable primitives (`components/ui/`), domain widgets (`components/dashboard/`, `components/monitoring/`, `components/charts/`, `components/maps/`), and route pages (`pages/`).
   - Keep individual component files concise and focused (~100–280 lines). Extract sub-panels, table toolbars, or chart tooltips into dedicated modules when a file grows beyond one clear responsibility.

4. **Zero Dead Controls**
   - Every button, toggle, filter, dropdown, search input, pagination control, and sidebar item must trigger real state transitions or actions. No placeholder `onClick={() => {}}` handlers.

5. **Consistent State & Cleanup**
   - Centralize live simulation timers, scenario overrides (`NORMAL` / `WARNING` / `CRITICAL` / `OFFLINE`), transmission intervals, notifications, and view-state testing inside a single provider (`TelemetryProvider`) so all 6 routes stay synchronized.
   - Always clean up `setInterval` / `setTimeout` subscriptions on unmount.

## Implementation Guidelines

- Use `@/` path aliases configured in `tsconfig.app.json` and `vite.config.ts`.
- Build reusable `shadcn/ui` primitives in `src/components/ui/` backed by Radix UI (`Dialog`, `DropdownMenu`, `Select`, `Switch`, `Tabs`, `Tooltip`) and `class-variance-authority`.
- Centralize route definitions and page metadata (titles, icons, paths) in `src/routes/routes.ts` so desktop sidebar, mobile drawer, and page breadcrumbs stay in sync.
- Derive aggregated statistics (min/avg/max voltage, peak power, total Wh) via `useMemo` from the canonical telemetry buffer.

## Best Practices

- Provide explicit UI state wrappers (`LoadingState`, `EmptyState`, `ErrorState`) so every data-driven panel handles edge cases gracefully and can be verified during QA.
- Keep formatting helpers (`formatVoltage`, `formatCurrent`, `formatPower`, `formatEnergy`, `exportToCsv`) as pure functions in `src/utils/`.
- Prefer immutable updates on telemetry ring buffers (cap live buffer length to prevent memory leaks during long monitoring sessions).

## Validation Checklist

- [ ] `src/pages/*` never imports directly from `src/services/mock/*`.
- [ ] `npm run typecheck` passes with zero errors and zero `any` escape hatches.
- [ ] All 6 routes (`/`, `/energy`, `/battery`, `/gps`, `/history`, `/settings`) are registered in `src/routes/`.
- [ ] Changing simulation mode (`NORMAL`, `WARNING`, `CRITICAL`, `OFFLINE`) updates Overview, Energy, Battery, GPS, Notifications, and Status badges simultaneously.
- [ ] No unused variables, dead buttons, or TODO stubs exist in core functionality.
