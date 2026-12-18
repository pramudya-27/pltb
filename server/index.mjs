import express from 'express';
import cors from 'cors';
import {
  getDbPath,
  getLatestTelemetry,
  getTelemetryHistory,
  getTotalTelemetryCount,
  initDatabase,
  insertTelemetryRecord,
} from './db.mjs';
import { validateTelemetryPayload } from './validation.mjs';
import { startMqttSupabaseBridge } from './supabaseIngest.mjs';

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';
const OFFLINE_TIMEOUT_MS = Number(process.env.OFFLINE_TIMEOUT_MS || 15000);

const app = express();
app.use(cors());
app.use(express.json({ limit: '64kb' }));

/** Connected SSE clients for real-time frontend updates */
const sseClients = new Set();
let lastBroadcastConnectionStatus = 'UNKNOWN';

function computeConnectionStatus(latestRecord) {
  if (!latestRecord) {
    return 'UNKNOWN';
  }
  const lastSeenMs = new Date(latestRecord.received_at || latestRecord.timestamp).getTime();
  if (Number.isNaN(lastSeenMs)) {
    return 'UNKNOWN';
  }
  const elapsedMs = Date.now() - lastSeenMs;
  return elapsedMs <= OFFLINE_TIMEOUT_MS ? 'ONLINE' : 'OFFLINE';
}

function buildDeviceStatePayload(deviceId) {
  const { latest, lastValidGps, totalRecords } = getLatestTelemetry(deviceId);
  const esp32Status = computeConnectionStatus(latest);

  let effectiveSystemStatus = 'UNKNOWN';
  if (latest) {
    if (esp32Status === 'OFFLINE') {
      effectiveSystemStatus = 'OFFLINE';
    } else {
      effectiveSystemStatus = latest.system_status;
    }
  }

  return {
    server_time: new Date().toISOString(),
    offline_timeout_ms: OFFLINE_TIMEOUT_MS,
    esp32_status: esp32Status,
    system_status: effectiveSystemStatus,
    total_records: totalRecords,
    latest,
    last_valid_gps: lastValidGps
      ? {
          latitude: lastValidGps.gps.latitude,
          longitude: lastValidGps.gps.longitude,
          satellites: lastValidGps.gps.satellites,
          timestamp: lastValidGps.timestamp,
          received_at: lastValidGps.received_at,
        }
      : null,
  };
}

function broadcastSse(eventName, payload) {
  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(serialized);
    } catch {
      sseClients.delete(res);
    }
  }
}

// Health Check Endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'HAYANAKA AEROTECH PLTB Telemetry API',
    database: getDbPath(),
    total_records: getTotalTelemetryCount(),
    offline_timeout_ms: OFFLINE_TIMEOUT_MS,
    server_time: new Date().toISOString(),
  });
});

// ESP32-C3 Ingestion Endpoint
app.post('/api/telemetry', (req, res) => {
  const validation = validateTelemetryPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({
      ok: false,
      error: 'Validation failed',
      details: validation.errors,
    });
  }

  try {
    const result = insertTelemetryRecord(validation.record);
    const state = buildDeviceStatePayload();
    lastBroadcastConnectionStatus = state.esp32_status;

    if (result.inserted) {
      broadcastSse('telemetry', {
        record: result.row,
        state,
      });
    }

    return res.status(result.inserted ? 201 : 200).json({
      ok: true,
      status: result.duplicate ? 'DUPLICATE_IGNORED' : 'STORED',
      duplicate: result.duplicate,
      record: result.row,
      esp32_status: state.esp32_status,
      system_status: state.system_status,
      received_at: result.row.received_at,
    });
  } catch (err) {
    console.error('[POST /api/telemetry] Database error:', err);
    return res.status(500).json({
      ok: false,
      error: 'Internal database error while storing telemetry',
    });
  }
});

// Latest Hardware Telemetry + Computed ESP32 Connection State
app.get('/api/telemetry/latest', (req, res) => {
  const deviceId = typeof req.query.device_id === 'string' ? req.query.device_id.trim() : undefined;
  res.json(buildDeviceStatePayload(deviceId));
});

// Persisted SQLite Historical Telemetry Query
app.get('/api/telemetry/history', (req, res) => {
  const deviceId = typeof req.query.device_id === 'string' ? req.query.device_id.trim() : undefined;
  const range = typeof req.query.range === 'string' ? req.query.range : '24h';
  const from = typeof req.query.from === 'string' ? req.query.from : undefined;
  const to = typeof req.query.to === 'string' ? req.query.to : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : 1500;

  const records = getTelemetryHistory({ deviceId, range, from, to, limit });
  const state = buildDeviceStatePayload(deviceId);

  res.json({
    ok: true,
    range,
    count: records.length,
    esp32_status: state.esp32_status,
    system_status: state.system_status,
    records,
  });
});

// Real-Time Server-Sent Events (SSE) Stream for Frontend
app.get('/api/telemetry/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  sseClients.add(res);

  const initialState = buildDeviceStatePayload();
  res.write(`event: snapshot\ndata: ${JSON.stringify(initialState)}\n\n`);

  const keepAliveTimer = setInterval(() => {
    try {
      res.write(`: heartbeat ${Date.now()}\n\n`);
    } catch {
      clearInterval(keepAliveTimer);
      sseClients.delete(res);
    }
  }, 10000);

  req.on('close', () => {
    clearInterval(keepAliveTimer);
    sseClients.delete(res);
  });
});

// Watchdog: Detects ESP32 OFFLINE transition when packets stop arriving past timeout
setInterval(() => {
  const state = buildDeviceStatePayload();
  if (state.esp32_status !== lastBroadcastConnectionStatus) {
    lastBroadcastConnectionStatus = state.esp32_status;
    broadcastSse('status', state);
  }
}, 2000);

async function startServer() {
  const dbPath = await initDatabase();
  const initialState = buildDeviceStatePayload();
  lastBroadcastConnectionStatus = initialState.esp32_status;

  app.listen(PORT, HOST, () => {
    console.log('======================================================');
    console.log('HAYANAKA AEROTECH — PLTB Telemetry Backend API');
    console.log(`Listening on : http://${HOST}:${PORT}`);
    console.log(`Database     : ${dbPath}`);
    console.log(`Offline TTL  : ${OFFLINE_TIMEOUT_MS} ms`);
    console.log(`Stored rows  : ${initialState.total_records}`);
    console.log('======================================================');

    // Aktifkan bridge MQTT -> Supabase & SQLite bila environment tersedia (non-blocking)
    if (process.env.ENABLE_MQTT_BRIDGE === 'true' || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.DEVICE_INGEST_SECRET) {
      startMqttSupabaseBridge({
        onValidatedRecord: (rawPayload) => {
          const check = validateTelemetryPayload(rawPayload);
          if (check.valid) {
            const stored = insertTelemetryRecord(check.record);
            if (stored.inserted) {
              const nextState = buildDeviceStatePayload();
              lastBroadcastConnectionStatus = nextState.esp32_status;
              broadcastSse('telemetry', { record: stored.row, state: nextState });
            }
          }
        },
      });
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start telemetry backend:', err);
  process.exit(1);
});
