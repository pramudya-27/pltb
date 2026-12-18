import mqtt from 'mqtt';
import { createClient } from '@supabase/supabase-js';

/**
 * Server-side MQTT -> Supabase PostgreSQL bridge.
 * Berjalan terpisah dari browser dengan SUPABASE_SERVICE_ROLE_KEY (atau Edge Function ingest-telemetry).
 * Kegagalan koneksi database TIDAK PERNAH menghentikan tampilan realtime MQTT di frontend.
 */
export function startMqttSupabaseBridge({ onValidatedRecord } = {}) {
  const mqttBrokerUrl = (process.env.MQTT_BROKER_URL || 'mqtts://broker.mqtty.com:8883').trim();
  const mqttTopic = (process.env.MQTT_TOPIC || 'hayanaka/pltb/ESP32-HA-PLTB-01/telemetry').trim();
  const mqttUsername = (process.env.MQTT_USERNAME || '').trim() || undefined;
  const mqttPassword = (process.env.MQTT_PASSWORD || '').trim() || undefined;

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const edgeIngestSecret = (process.env.DEVICE_INGEST_SECRET || '').trim();

  const supabaseAdmin =
    supabaseUrl && serviceRoleKey
      ? createClient(supabaseUrl, serviceRoleKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        })
      : null;

  if (!mqttBrokerUrl) {
    console.log('[MQTT-Bridge] Disabled (no MQTT_BROKER_URL configured).');
    return null;
  }

  console.log(`[MQTT-Bridge] Connecting to ${mqttBrokerUrl} (topic: ${mqttTopic})`);
  const client = mqtt.connect(mqttBrokerUrl, {
    clientId: `hayanaka-bridge-${Math.random().toString(16).slice(2, 10)}`,
    clean: true,
    connectTimeout: 10000,
    reconnectPeriod: 5000,
    keepalive: 30,
    username: mqttUsername,
    password: mqttPassword,
  });

  client.on('connect', () => {
    console.log(`[MQTT-Bridge] Connected & subscribing to ${mqttTopic}`);
    client.subscribe(mqttTopic, { qos: 0 }, (err) => {
      if (err) {
        console.error('[MQTT-Bridge] Subscribe error:', err.message);
      }
    });
  });

  client.on('error', (err) => {
    console.error('[MQTT-Bridge] Broker error:', err?.message || err);
  });

  client.on('message', async (topic, buf) => {
    let raw;
    try {
      raw = JSON.parse(buf.toString());
    } catch {
      return;
    }

    if (!raw || typeof raw !== 'object') return;

    const deviceId =
      typeof raw.device_id === 'string' && raw.device_id.trim()
        ? raw.device_id.trim()
        : topic.split('/')[2] || 'ESP32-HA-PLTB-01';

    const parsedMs = raw.timestamp ? Date.parse(raw.timestamp) : NaN;
    const measuredAt = Number.isFinite(parsedMs)
      ? new Date(parsedMs).toISOString()
      : new Date().toISOString();

    if (typeof onValidatedRecord === 'function') {
      try {
        onValidatedRecord({ ...raw, device_id: deviceId, timestamp: measuredAt });
      } catch {
        // Ignore local SQLite listener errors
      }
    }

    // Simpan ke Supabase PostgreSQL bila dikonfigurasi (via service_role atau Edge Function)
    if (supabaseAdmin) {
      try {
        const gen = raw.generator ?? raw;
        const gps = raw.gps ?? raw;
        const sensors = raw.sensors ?? {};

        const inaStatus = String(sensors.ina219 ?? 'ACTIVE').toUpperCase();
        const gpsSensorStatus = String(sensors.gps ?? 'ACTIVE').toUpperCase();
        const gpsStatus = String(gps.status ?? 'UNKNOWN').toUpperCase();

        const inaOk = inaStatus !== 'ERROR';
        const gpsFix = gpsStatus === 'FIX';

        const toNum = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

        const voltage = inaOk ? toNum(gen.voltage) : null;
        const current = inaOk ? toNum(gen.current) : null;
        const power = inaOk ? toNum(gen.power) : null;
        const latitude = gpsFix ? toNum(gps.latitude ?? raw.lat) : null;
        const longitude = gpsFix ? toNum(gps.longitude ?? raw.lng) : null;
        const satRaw = toNum(gps.satellites);
        const satellites = satRaw !== null ? Math.round(satRaw) : null;
        const systemStatus =
          inaStatus === 'ERROR' || gpsSensorStatus === 'ERROR' || gpsStatus === 'ERROR'
            ? 'ERROR'
            : gpsStatus === 'NO FIX'
              ? 'WARNING'
              : 'NORMAL';

        const { error: monErr } = await supabaseAdmin.from('monitoring_data').upsert(
          {
            device_id: deviceId,
            voltage,
            current,
            power,
            latitude,
            longitude,
            satellites,
            gps_status: gpsStatus,
            ina219_status: inaStatus,
            gps_sensor_status: gpsSensorStatus,
            system_status: systemStatus,
            measured_at: measuredAt,
          },
          { onConflict: 'device_id,measured_at', ignoreDuplicates: true }
        );
        if (monErr) console.error('[MQTT-Bridge] Supabase monitoring_data error:', monErr.message);

        const { error: gpsErr } = await supabaseAdmin.from('gps_data').upsert(
          {
            device_id: deviceId,
            latitude,
            longitude,
            satellites,
            gps_status: gpsStatus,
            measured_at: measuredAt,
          },
          { onConflict: 'device_id,measured_at', ignoreDuplicates: true }
        );
        if (gpsErr) console.error('[MQTT-Bridge] Supabase gps_data error:', gpsErr.message);
      } catch (err) {
        console.error('[MQTT-Bridge] Unexpected Supabase error:', err?.message || err);
      }
    } else if (supabaseUrl && edgeIngestSecret) {
      try {
        const res = await fetch(`${supabaseUrl}/functions/v1/ingest-telemetry`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-device-secret': edgeIngestSecret,
          },
          body: JSON.stringify({ ...raw, device_id: deviceId, timestamp: measuredAt }),
        });
        if (!res.ok) {
          console.error('[MQTT-Bridge] Edge ingest HTTP', res.status);
        }
      } catch (err) {
        console.error('[MQTT-Bridge] Edge ingest network error:', err?.message || err);
      }
    }
  });

  return client;
}
