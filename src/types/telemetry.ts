export type DataSourceMode = 'HARDWARE' | 'DEMO';

export type MqttConnectionStatus =
  | 'CONNECTING'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'DISCONNECTED'
  | 'ERROR';

export type Esp32ConnectionStatus = 'ONLINE' | 'OFFLINE' | 'UNKNOWN';

export type SensorStatus = 'ACTIVE' | 'ERROR' | 'UNKNOWN';

export type GpsStatus = 'FIX' | 'NO FIX' | 'ERROR' | 'UNKNOWN';

export type SystemHealthStatus = 'NORMAL' | 'WARNING' | 'ERROR' | 'OFFLINE' | 'UNKNOWN';

export type DemoScenario = 'NORMAL' | 'INA219_ERROR' | 'GPS_NO_FIX' | 'OFFLINE';

export type TimeRange = '15m' | '1h' | '6h' | '24h';

export interface GeneratorData {
  /** Generator voltage in Volts (V), null when INA219 is unavailable/error */
  voltage: number | null;
  /** Generator current in Amperes (A), null when INA219 is unavailable/error */
  current: number | null;
  /** Generator power in Watts (W), null when INA219 is unavailable/error */
  power: number | null;
  /** True if reported power diverges significantly from V * I */
  power_consistency_warning?: boolean;
}

export interface GpsData {
  /** Decimal latitude, null when GPS has no FIX or is in ERROR */
  latitude: number | null;
  /** Decimal longitude, null when GPS has no FIX or is in ERROR */
  longitude: number | null;
  /** Locked satellite count, null when GPS sensor is unavailable/error */
  satellites: number | null;
  status: GpsStatus;
}

export interface SensorsData {
  ina219: SensorStatus;
  gps: SensorStatus;
}

export interface TelemetryRecord {
  id: number | string;
  device_id: string;
  timestamp: string;
  received_at: string;
  generator: GeneratorData;
  gps: GpsData;
  sensors: SensorsData;
  device_connection_status: Esp32ConnectionStatus;
  system_status: SystemHealthStatus;
}

export interface LastValidGps {
  latitude: number;
  longitude: number;
  satellites: number | null;
  timestamp: string;
  received_at: string;
}

export interface BackendDeviceState {
  server_time: string;
  offline_timeout_ms: number;
  esp32_status: Esp32ConnectionStatus;
  system_status: SystemHealthStatus;
  total_records: number;
  latest: TelemetryRecord | null;
  last_valid_gps: LastValidGps | null;
}

export interface LocalizedText {
  en: string;
  id: string;
}

export interface SystemEvent {
  id: string;
  timestamp: string;
  severity: 'NORMAL' | 'WARNING' | 'ERROR' | 'INFO';
  title: LocalizedText;
  description: LocalizedText;
  source: string;
  read: boolean;
}

export interface MetricSummaryStats {
  latest: number | null;
  avg: number | null;
  min: number | null;
  max: number | null;
  validCount: number;
}
