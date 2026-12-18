import { supabase } from '@/lib/supabase';
import type {
  GpsStatus,
  SensorStatus,
  SystemHealthStatus,
  TelemetryRecord,
  TimeRange,
} from '@/types/telemetry';

export type HistoryTimeRange = TimeRange | '7d' | 'all';
export type HistorySortField =
  | 'measured_at'
  | 'voltage'
  | 'current'
  | 'power'
  | 'latitude'
  | 'longitude'
  | 'satellites'
  | 'system_status';

interface MonitoringRowDb {
  id: number;
  device_id: string;
  voltage: number | null;
  current: number | null;
  power: number | null;
  latitude: number | null;
  longitude: number | null;
  satellites: number | null;
  gps_status: string | null;
  ina219_status: string | null;
  gps_sensor_status: string | null;
  system_status: string | null;
  measured_at: string;
  created_at: string;
}

function mapDbRowToTelemetryRecord(row: MonitoringRowDb): TelemetryRecord {
  const gpsStatus = (row.gps_status?.toUpperCase() || 'UNKNOWN') as GpsStatus;
  const inaStatus = (row.ina219_status?.toUpperCase() || 'UNKNOWN') as SensorStatus;
  const gpsSensorStatus = (row.gps_sensor_status?.toUpperCase() || 'UNKNOWN') as SensorStatus;
  const sysStatus = (row.system_status?.toUpperCase() || 'NORMAL') as SystemHealthStatus;

  return {
    id: row.id,
    device_id: row.device_id,
    timestamp: row.measured_at || row.created_at,
    received_at: row.created_at || row.measured_at,
    generator: {
      voltage: row.voltage,
      current: row.current,
      power: row.power,
    },
    gps: {
      latitude: row.latitude,
      longitude: row.longitude,
      satellites: row.satellites,
      status: gpsStatus,
    },
    sensors: {
      ina219: inaStatus,
      gps: gpsSensorStatus,
    },
    device_connection_status: 'ONLINE',
    system_status: sysStatus,
  };
}

function getCutoffIso(range: HistoryTimeRange): string | null {
  if (range === 'all') return null;
  const msMap: Record<Exclude<HistoryTimeRange, 'all'>, number> = {
    '15m': 15 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '6h': 6 * 60 * 60 * 1000,
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
  };
  return new Date(Date.now() - msMap[range]).toISOString();
}

export interface FetchHistoryParams {
  range: HistoryTimeRange;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sortField: HistorySortField;
  sortDir: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface FetchHistoryResult {
  records: TelemetryRecord[];
  totalCount: number;
}

/**
 * Mengambil halaman data historis dari Supabase (dilindungi RLS khusus Admin).
 */
export async function fetchSupabaseHistoryPage(
  params: FetchHistoryParams
): Promise<FetchHistoryResult> {
  const fromIdx = Math.max(0, (params.page - 1) * params.pageSize);
  const toIdx = fromIdx + params.pageSize - 1;

  let query = supabase
    .from('monitoring_data')
    .select(
      'id, device_id, voltage, current, power, latitude, longitude, satellites, gps_status, ina219_status, gps_sensor_status, system_status, measured_at, created_at',
      { count: 'exact' }
    );

  const cutoffIso = getCutoffIso(params.range);
  if (cutoffIso) {
    query = query.gte('measured_at', cutoffIso);
  }
  if (params.dateFrom) {
    query = query.gte('measured_at', `${params.dateFrom}T00:00:00.000Z`);
  }
  if (params.dateTo) {
    query = query.lte('measured_at', `${params.dateTo}T23:59:59.999Z`);
  }

  const trimmed = params.search?.trim();
  if (trimmed) {
    const escaped = trimmed.replace(/[%_,()]/g, '');
    if (escaped) {
      query = query.or(
        `device_id.ilike.%${escaped}%,system_status.ilike.%${escaped}%,gps_status.ilike.%${escaped}%`
      );
    }
  }

  query = query
    .order(params.sortField, { ascending: params.sortDir === 'asc', nullsFirst: false })
    .range(fromIdx, toIdx);

  const { data, count, error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  const rows = ((data as MonitoringRowDb[] | null) ?? []).map(mapDbRowToTelemetryRecord);
  return {
    records: rows,
    totalCount: count ?? rows.length,
  };
}

/**
 * Mengambil seri kronologis (ascending) untuk grafik historis Tegangan, Arus, Daya & GPS.
 */
export async function fetchSupabaseHistorySeries(
  range: HistoryTimeRange,
  dateFrom?: string,
  dateTo?: string,
  limit = 400
): Promise<TelemetryRecord[]> {
  let query = supabase
    .from('monitoring_data')
    .select(
      'id, device_id, voltage, current, power, latitude, longitude, satellites, gps_status, ina219_status, gps_sensor_status, system_status, measured_at, created_at'
    );

  const cutoffIso = getCutoffIso(range);
  if (cutoffIso) {
    query = query.gte('measured_at', cutoffIso);
  }
  if (dateFrom) {
    query = query.gte('measured_at', `${dateFrom}T00:00:00.000Z`);
  }
  if (dateTo) {
    query = query.lte('measured_at', `${dateTo}T23:59:59.999Z`);
  }

  const { data, error } = await query
    .order('measured_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(error.message);
  }

  return ((data as MonitoringRowDb[] | null) ?? [])
    .map(mapDbRowToTelemetryRecord)
    .reverse();
}
