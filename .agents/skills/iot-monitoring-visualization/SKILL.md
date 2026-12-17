---
name: iot-monitoring-visualization
description: >-
  Guidelines for physically coherent IoT wind turbine (PLTB) telemetry simulation,
  Recharts time-series visualization, battery state modeling, and Leaflet GPS
  mapping with clear measurement-point semantics.
---

# IoT Monitoring & Telemetry Visualization

## Scope

Applies to telemetry simulation algorithms (`src/services/mock/`), Recharts line/area/composed charts (`src/components/charts/`), battery gauges (`src/components/monitoring/`), and Leaflet OpenStreetMap views (`src/components/maps/`).

## Engineering Rules

1. **Physically Coherent Simulation (No Wild Random Jumps)**
   - Model a realistic small-scale 24V DC wind turbine (PLTB) system (nominal 24V battery bank, ~300W–500W rated small wind generator after 3-phase rectifier + MPPT charge controller):
     - Wind speed evolves via bounded mean-reverting random walk (`v_{t+1} = v_t + alpha * (v_mean - v_t) + noise`).
     - DC Bus Voltage (post-rectifier / charge controller output) stays smoothly bounded:
       - `NORMAL`: `24.2V – 28.4V`
       - `WARNING` (over-voltage / gust or low-voltage sag): `28.8V – 30.2V` or `22.0V – 23.0V`
       - `CRITICAL` (under-voltage cutoff / dump-load fault): `< 21.6V` or `> 30.8V`
     - DC Current (`A`) correlates smoothly with wind speed and load (`0.5A – 16.5A`).
     - Instantaneous Power strictly satisfies $P = V \times I$ (within sensor precision).
     - Cumulative Energy integrates $\Delta E = P \times \Delta t / 3600$ in `Wh` (formatted to `kWh` when $\ge 1000\text{ Wh}$).
     - Battery State of Charge (`%`) updates gradually from net charge/discharge current and is explicitly labeled as an **estimated simulation value** (not direct coulomb-counter hardware telemetry).

2. **Measurement Point Clarity (AC vs DC Separation)**
   - Never mix raw 3-phase AC turbine alternator readings with rectified DC bus or battery terminal readings without explicit point labels.
   - Label every electrical chart and KPI with its exact sensor tap point (e.g., `DC Bus — Post-Rectifier (INA226 / ACS712)` or `Battery Bank — 24V Nominal Terminal`).

3. **Chart Ergonomics & Readability**
   - Always wrap Recharts visualizations in `<ResponsiveContainer width="100%" height={...}>` inside a container with `min-w-0` so charts never clip or overflow flex/grid parents.
   - Use subtle dashed gridlines (`#293548`), compact monospace axis ticks, and high-contrast custom SCADA tooltips displaying exact timestamp, metric label, value, and unit.
   - Support interactive time-range filtering (`15m`, `1h`, `6h`, `24h`) that dynamically slices/resamples data without breaking layout.
   - Disable jarring full-redraw animations on live ticks (`isAnimationActive={false}`) so streaming data updates crisply like a real HMI oscilloscope/trend chart.

4. **GPS Map Standards (Leaflet + OpenStreetMap)**
   - Clearly label coordinates and location metadata as `DEMO / SIMULATED COORDINATES`.
   - Use clean custom SVG/DivIcon markers styled for the SCADA palette (avoid broken default Leaflet PNG icon paths in Vite builds).
   - Display latitude/longitude to 6 decimal places in monospace, satellite count, HDOP, fix quality, and last GPS update timestamp.

## Implementation Guidelines

- Pre-seed historical telemetry spanning at least 24 hours (e.g., 144–240 realistic data points) on startup so time filters (`15m`, `1h`, `6h`, `24h`), Historical Data tables, and Battery History charts are immediately rich and inspectable.
- When `OFFLINE` mode is active, freeze incoming telemetry updates, set device/sensor statuses to `OFFLINE` / `STALE`, and log a `Device disconnected` event.
- Ensure CSV export outputs clean RFC-4180 compliant rows with explicit unit headers (`Timestamp,Voltage_V,Current_A,Power_W,Energy_Wh,Battery_SOC_Pct,Status`).

## Best Practices

- Show reference threshold lines (`ReferenceLine` in Recharts) for Warning and Critical voltage limits so operators can visually judge margin at a glance.
- Keep chart legends interactive or cleanly structured so overlapping series remain distinguishable on smaller screens.

## Validation Checklist

- [ ] Power readings consistently match `Voltage × Current` across live and historical data.
- [ ] Consecutive live ticks transition smoothly without erratic spikes.
- [ ] All electrical panels explicitly identify DC bus vs battery terminal measurement points.
- [ ] Battery SOC clearly notes that it is an estimated simulation value.
- [ ] Leaflet map renders tiles, custom marker, popup, and simulation disclaimer with zero broken marker icons.
- [ ] Time-range filters dynamically update chart series and summary stats.
