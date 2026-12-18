import mqtt, { type MqttClient } from 'mqtt';
import type {
  GpsStatus,
  MqttConnectionStatus,
  SensorStatus,
  SystemHealthStatus,
  TelemetryRecord,
} from '@/types/telemetry';

export const DEFAULT_MQTT_BROKER_URL =
  (import.meta.env.VITE_MQTT_BROKER_URL as string | undefined)?.trim() ||
  'wss://broker.mqtty.com:8884/mqtt';

export const DEFAULT_MQTT_TOPIC =
  (import.meta.env.VITE_MQTT_TOPIC as string | undefined)?.trim() ||
  'hayanaka/pltb/ESP32-HA-PLTB-01/telemetry';

function toNullableNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

function normalizeSensorStatus(raw: unknown, fallback: SensorStatus = 'ACTIVE'): SensorStatus {
  if (typeof raw !== 'string') return fallback;
  const up = raw.trim().toUpperCase();
  if (up === 'ACTIVE' || up === 'AKTIF' || up === 'OK') return 'ACTIVE';
  if (up === 'ERROR' || up === 'ERR' || up === 'FAIL') return 'ERROR';
  return 'UNKNOWN';
}

function normalizeGpsStatus(raw: unknown, lat: number | null, lng: number | null): GpsStatus {
  if (typeof raw === 'string') {
    const up = raw.trim().toUpperCase();
    if (up === 'FIX' || up === '3D FIX' || up === '2D FIX') return 'FIX';
    if (up === 'NO FIX' || up === 'NO_FIX' || up === 'NONE') return 'NO FIX';
    if (up === 'ERROR' || up === 'ERR') return 'ERROR';
    if (up === 'UNKNOWN') return 'UNKNOWN';
  }
  if (lat !== null && lng !== null) return 'FIX';
  return 'NO FIX';
}

/**
 * Parses an incoming ESP32 MQTT JSON message into TelemetryRecord without mutating
 * real physical values. Preserves null when sensors are ERROR or GPS is NO FIX.
 */
export function parseMqttTelemetryPayload(rawText: string, topic: string): TelemetryRecord | null {
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    return null;
  }

  if (!payload || typeof payload !== 'object') return null;

  const deviceId =
    typeof payload.device_id === 'string' && payload.device_id.trim()
      ? payload.device_id.trim()
      : topic.split('/')[2] || 'ESP32-HA-PLTB-01';

  const nowIso = new Date().toISOString();
  const rawTs = typeof payload.timestamp === 'string' ? payload.timestamp : nowIso;
  const parsedMs = Date.parse(rawTs);
  const timestampIso = Number.isFinite(parsedMs) ? new Date(parsedMs).toISOString() : nowIso;

  const genObj = (payload.generator as Record<string, unknown> | undefined) ?? payload;
  const gpsObj = (payload.gps as Record<string, unknown> | undefined) ?? payload;
  const sensorsObj = (payload.sensors as Record<string, unknown> | undefined) ?? {};

  const ina219Status = normalizeSensorStatus(
    sensorsObj.ina219 ?? payload.ina219_status,
    genObj.voltage !== undefined || genObj.current !== undefined ? 'ACTIVE' : 'UNKNOWN'
  );
  const gpsSensorStatus = normalizeSensorStatus(
    sensorsObj.gps ?? payload.gps_sensor_status,
    'ACTIVE'
  );

  const rawLat = toNullableNumber(gpsObj.latitude ?? payload.lat);
  const rawLng = toNullableNumber(gpsObj.longitude ?? payload.lng);
  const gpsStatus = normalizeGpsStatus(
    gpsObj.status ?? payload.gps_status,
    rawLat,
    rawLng
  );

  const inaValid = ina219Status !== 'ERROR';
  const voltage = inaValid ? toNullableNumber(genObj.voltage) : null;
  const current = inaValid ? toNullableNumber(genObj.current) : null;
  const power = inaValid ? toNullableNumber(genObj.power) : null;

  let powerConsistencyWarning = false;
  if (voltage !== null && current !== null && power !== null) {
    const expected = voltage * current;
    const diff = Math.abs(power - expected);
    if (diff > Math.max(0.25, expected * 0.15)) {
      powerConsistencyWarning = true;
    }
  }

  const gpsFixValid = gpsStatus === 'FIX';
  const latitude = gpsFixValid ? rawLat : null;
  const longitude = gpsFixValid ? rawLng : null;
  const satRaw = toNullableNumber(gpsObj.satellites ?? payload.satellites);
  const satellites = satRaw !== null ? Math.round(satRaw) : null;

  let systemStatus: SystemHealthStatus = 'NORMAL';
  if (ina219Status === 'ERROR' || gpsSensorStatus === 'ERROR' || gpsStatus === 'ERROR') {
    systemStatus = 'ERROR';
  } else if (gpsStatus === 'NO FIX') {
    systemStatus = 'WARNING';
  }

  return {
    id: `MQTT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    device_id: deviceId,
    timestamp: timestampIso,
    received_at: nowIso,
    generator: {
      voltage,
      current,
      power,
      power_consistency_warning: powerConsistencyWarning,
    },
    gps: {
      latitude,
      longitude,
      satellites,
      status: gpsStatus,
    },
    sensors: {
      ina219: ina219Status,
      gps: gpsSensorStatus,
    },
    device_connection_status: 'ONLINE',
    system_status: systemStatus,
  };
}

export interface MqttTelemetryCallbacks {
  onStatusChange: (status: MqttConnectionStatus, errorMessage?: string) => void;
  onMessage: (record: TelemetryRecord) => void;
}

/**
 * Connects directly to the WebSocket over TLS MQTT broker (wss://broker.mqtty.com:8884/mqtt)
 * for primary real-time telemetry streaming independent of database availability.
 */
export function subscribeMqttTelemetry(callbacks: MqttTelemetryCallbacks): () => void {
  const brokerUrl = DEFAULT_MQTT_BROKER_URL;
  const topic = DEFAULT_MQTT_TOPIC;
  const username = (import.meta.env.VITE_MQTT_USERNAME as string | undefined)?.trim() || undefined;
  const password = (import.meta.env.VITE_MQTT_PASSWORD as string | undefined)?.trim() || undefined;

  callbacks.onStatusChange('CONNECTING');

  const clientId = `hayanaka-web-${Math.random().toString(16).slice(2, 10)}`;
  let client: MqttClient | null = null;

  try {
    client = mqtt.connect(brokerUrl, {
      clientId,
      clean: true,
      connectTimeout: 8000,
      reconnectPeriod: 3500,
      keepalive: 30,
      username,
      password,
    });
  } catch (err) {
    callbacks.onStatusChange(
      'ERROR',
      err instanceof Error ? err.message : 'Failed to initialize MQTT client'
    );
    return () => undefined;
  }

  client.on('connect', () => {
    callbacks.onStatusChange('CONNECTED');
    client?.subscribe(topic, { qos: 0 }, (err) => {
      if (err) {
        callbacks.onStatusChange('ERROR', err.message);
      }
    });
  });

  client.on('reconnect', () => {
    callbacks.onStatusChange('RECONNECTING');
  });

  client.on('offline', () => {
    callbacks.onStatusChange('DISCONNECTED');
  });

  client.on('close', () => {
    callbacks.onStatusChange('DISCONNECTED');
  });

  client.on('error', (err) => {
    callbacks.onStatusChange('ERROR', err?.message || 'MQTT broker connection error');
  });

  client.on('message', (msgTopic, payloadBuffer) => {
    const raw = payloadBuffer.toString();
    const record = parseMqttTelemetryPayload(raw, msgTopic);
    if (record) {
      callbacks.onMessage(record);
    }
  });

  return () => {
    try {
      client?.end(true);
    } catch {
      // Ignore cleanup errors
    }
  };
}
