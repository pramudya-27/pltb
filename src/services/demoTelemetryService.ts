import type { DemoScenario, LastValidGps, TelemetryRecord, TimeRange } from '@/types/telemetry';

let demoSeq = 500;

function round(val: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(val * f) / f;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

// Reference DEMO coordinates matching the example ESP32-C3 Serial Monitor output (Jakarta)
const DEMO_LAT = -6.2;
const DEMO_LNG = 106.816666;

/**
 * Generates an isolated in-memory DEMO telemetry dataset strictly matching the
 * 8 actual ESP32-C3 INA219 + GPS parameters. Never touches or mixes with hardware SQLite DB.
 */
export function generateInitialDemoHistory(now = new Date()): TelemetryRecord[] {
  const records: TelemetryRecord[] = [];
  const count = 48;
  const startMs = now.getTime() - 60 * 60 * 1000;

  let voltage = 12.15;
  let current = 0.31;

  for (let i = 0; i < count; i += 1) {
    demoSeq += 1;
    const ts = new Date(Math.round(startMs + (i / (count - 1)) * 60 * 60 * 1000)).toISOString();
    voltage = round(clamp(voltage + Math.sin(i * 0.45) * 0.14 + (12.45 - voltage) * 0.15, 11.4, 13.6), 2);
    current = round(clamp(current + Math.cos(i * 0.35) * 0.025 + (0.35 - current) * 0.15, 0.12, 0.68), 3);
    const power = round(voltage * current, 3);

    records.push({
      id: `DEMO-${demoSeq}`,
      device_id: 'ESP32-HA-PLTB-01 (DEMO)',
      timestamp: ts,
      received_at: ts,
      generator: {
        voltage,
        current,
        power,
        power_consistency_warning: false,
      },
      gps: {
        latitude: DEMO_LAT,
        longitude: DEMO_LNG,
        satellites: 8,
        status: 'FIX',
      },
      sensors: {
        ina219: 'ACTIVE',
        gps: 'ACTIVE',
      },
      device_connection_status: 'ONLINE',
      system_status: 'NORMAL',
    });
  }

  return records;
}

export function generateNextDemoRecord(prev: TelemetryRecord | null, scenario: DemoScenario): TelemetryRecord {
  demoSeq += 1;
  const nowIso = new Date().toISOString();

  const prevV = prev?.generator.voltage ?? 12.45;
  const prevI = prev?.generator.current ?? 0.35;

  const isInaError = scenario === 'INA219_ERROR';
  const isGpsNoFix = scenario === 'GPS_NO_FIX';

  const voltage = isInaError
    ? null
    : round(clamp(prevV + (Math.random() - 0.5) * 0.22 + (12.45 - prevV) * 0.2, 11.2, 13.9), 2);
  const current = isInaError
    ? null
    : round(clamp(prevI + (Math.random() - 0.5) * 0.04 + (0.35 - prevI) * 0.2, 0.1, 0.75), 3);
  const power = voltage !== null && current !== null ? round(voltage * current, 3) : null;

  const systemStatus = isInaError ? 'ERROR' : isGpsNoFix ? 'WARNING' : 'NORMAL';

  return {
    id: `DEMO-${demoSeq}`,
    device_id: 'ESP32-HA-PLTB-01 (DEMO)',
    timestamp: nowIso,
    received_at: nowIso,
    generator: {
      voltage,
      current,
      power,
      power_consistency_warning: false,
    },
    gps: {
      latitude: isGpsNoFix ? null : DEMO_LAT,
      longitude: isGpsNoFix ? null : DEMO_LNG,
      satellites: isGpsNoFix ? 2 : 8,
      status: isGpsNoFix ? 'NO FIX' : 'FIX',
    },
    sensors: {
      ina219: isInaError ? 'ERROR' : 'ACTIVE',
      gps: 'ACTIVE',
    },
    device_connection_status: 'ONLINE',
    system_status: systemStatus,
  };
}

export function extractLastValidGps(history: TelemetryRecord[]): LastValidGps | null {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const row = history[i];
    if (row.gps.latitude !== null && row.gps.longitude !== null) {
      return {
        latitude: row.gps.latitude,
        longitude: row.gps.longitude,
        satellites: row.gps.satellites,
        timestamp: row.timestamp,
        received_at: row.received_at,
      };
    }
  }
  return null;
}

export function filterRecordsByTimeRange(records: TelemetryRecord[], range: TimeRange | 'all'): TelemetryRecord[] {
  if (range === 'all' || records.length === 0) return records;
  const windowMap: Record<TimeRange, number> = {
    '15m': 15 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '6h': 6 * 60 * 60 * 1000,
    '24h': 24 * 60 * 60 * 1000,
  };

  const latestMs = Math.max(Date.now(), new Date(records[records.length - 1].timestamp).getTime());
  const cutoff = latestMs - windowMap[range];
  return records.filter((r) => new Date(r.timestamp).getTime() >= cutoff);
}
