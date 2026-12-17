import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import initSqlJs from 'sql.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DB_DIR = path.join(__dirname, 'data');
const DEFAULT_DB_PATH = process.env.PLTB_DB_PATH || path.join(DEFAULT_DB_DIR, 'telemetry.sqlite');

let SQL = null;
let db = null;
let dbFilePath = DEFAULT_DB_PATH;

function persistToDisk() {
  if (!db) return;
  const dir = path.dirname(dbFilePath);
  fs.mkdirSync(dir, { recursive: true });
  const binary = db.export();
  const tmpPath = `${dbFilePath}.tmp`;
  fs.writeFileSync(tmpPath, Buffer.from(binary));
  fs.renameSync(tmpPath, dbFilePath);
}

function mapRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    device_id: String(row.device_id),
    timestamp: String(row.timestamp),
    received_at: String(row.received_at),
    generator: {
      voltage: row.generator_voltage === null ? null : Number(row.generator_voltage),
      current: row.generator_current === null ? null : Number(row.generator_current),
      power: row.generator_power === null ? null : Number(row.generator_power),
      power_consistency_warning: Boolean(row.power_consistency_warning),
    },
    gps: {
      latitude: row.gps_latitude === null ? null : Number(row.gps_latitude),
      longitude: row.gps_longitude === null ? null : Number(row.gps_longitude),
      satellites: row.gps_satellites === null ? null : Number(row.gps_satellites),
      status: String(row.gps_status),
    },
    sensors: {
      ina219: String(row.ina219_status),
      gps: String(row.gps_sensor_status),
    },
    device_connection_status: String(row.device_connection_status),
    system_status: String(row.system_status),
  };
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    return results;
  } finally {
    stmt.free();
  }
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export async function initDatabase(customPath) {
  if (customPath) {
    dbFilePath = customPath;
  }
  if (!SQL) {
    SQL = await initSqlJs();
  }

  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });

  if (fs.existsSync(dbFilePath)) {
    const fileBuffer = fs.readFileSync(dbFilePath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS telemetry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      received_at TEXT NOT NULL,
      generator_voltage REAL,
      generator_current REAL,
      generator_power REAL,
      power_consistency_warning INTEGER NOT NULL DEFAULT 0,
      gps_latitude REAL,
      gps_longitude REAL,
      gps_satellites INTEGER,
      gps_status TEXT NOT NULL DEFAULT 'UNKNOWN',
      ina219_status TEXT NOT NULL DEFAULT 'UNKNOWN',
      gps_sensor_status TEXT NOT NULL DEFAULT 'UNKNOWN',
      device_connection_status TEXT NOT NULL DEFAULT 'ONLINE',
      system_status TEXT NOT NULL DEFAULT 'UNKNOWN',
      UNIQUE(device_id, timestamp)
    );
  `);

  db.run('CREATE INDEX IF NOT EXISTS idx_telemetry_timestamp ON telemetry(timestamp DESC);');
  db.run('CREATE INDEX IF NOT EXISTS idx_telemetry_device_time ON telemetry(device_id, timestamp DESC);');

  persistToDisk();
  return dbFilePath;
}

export function getDbPath() {
  return dbFilePath;
}

export function insertTelemetryRecord(record) {
  const existing = queryOne(
    'SELECT * FROM telemetry WHERE device_id = ? AND timestamp = ? LIMIT 1',
    [record.device_id, record.timestamp]
  );

  if (existing) {
    return {
      inserted: false,
      duplicate: true,
      row: mapRow(existing),
    };
  }

  db.run(
    `INSERT INTO telemetry (
      device_id, timestamp, received_at,
      generator_voltage, generator_current, generator_power, power_consistency_warning,
      gps_latitude, gps_longitude, gps_satellites, gps_status,
      ina219_status, gps_sensor_status,
      device_connection_status, system_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      record.device_id,
      record.timestamp,
      record.received_at,
      record.generator_voltage,
      record.generator_current,
      record.generator_power,
      record.power_consistency_warning,
      record.gps_latitude,
      record.gps_longitude,
      record.gps_satellites,
      record.gps_status,
      record.ina219_status,
      record.gps_sensor_status,
      record.device_connection_status,
      record.system_status,
    ]
  );

  persistToDisk();

  const saved = queryOne(
    'SELECT * FROM telemetry WHERE device_id = ? AND timestamp = ? ORDER BY id DESC LIMIT 1',
    [record.device_id, record.timestamp]
  );

  return {
    inserted: true,
    duplicate: false,
    row: mapRow(saved),
  };
}

export function getLatestTelemetry(deviceId) {
  const latestRow = deviceId
    ? queryOne('SELECT * FROM telemetry WHERE device_id = ? ORDER BY timestamp DESC, id DESC LIMIT 1', [deviceId])
    : queryOne('SELECT * FROM telemetry ORDER BY timestamp DESC, id DESC LIMIT 1');

  const lastValidGpsRow = deviceId
    ? queryOne(
        `SELECT * FROM telemetry
         WHERE device_id = ? AND gps_latitude IS NOT NULL AND gps_longitude IS NOT NULL
         ORDER BY timestamp DESC, id DESC LIMIT 1`,
        [deviceId]
      )
    : queryOne(
        `SELECT * FROM telemetry
         WHERE gps_latitude IS NOT NULL AND gps_longitude IS NOT NULL
         ORDER BY timestamp DESC, id DESC LIMIT 1`
      );

  const countRow = deviceId
    ? queryOne('SELECT COUNT(*) as total FROM telemetry WHERE device_id = ?', [deviceId])
    : queryOne('SELECT COUNT(*) as total FROM telemetry');

  return {
    latest: mapRow(latestRow),
    lastValidGps: mapRow(lastValidGpsRow),
    totalRecords: countRow ? Number(countRow.total) : 0,
  };
}

const RANGE_MS = {
  '15m': 15 * 60 * 1000,
  '1h': 60 * 60 * 1000,
  '6h': 6 * 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
};

export function getTelemetryHistory({ deviceId, range = '24h', from, to, limit = 1000 } = {}) {
  const conditions = [];
  const params = [];

  if (deviceId) {
    conditions.push('device_id = ?');
    params.push(deviceId);
  }

  if (from) {
    const parsedFrom = new Date(from);
    if (!Number.isNaN(parsedFrom.getTime())) {
      conditions.push('timestamp >= ?');
      params.push(parsedFrom.toISOString());
    }
  } else if (range && range !== 'all' && RANGE_MS[range]) {
    // Anchor window to current time or latest record timestamp so recently stored records remain queryable
    const latest = queryOne('SELECT timestamp FROM telemetry ORDER BY timestamp DESC LIMIT 1');
    const anchorMs = Math.max(Date.now(), latest ? new Date(latest.timestamp).getTime() : 0);
    const cutoffIso = new Date(anchorMs - RANGE_MS[range]).toISOString();
    conditions.push('timestamp >= ?');
    params.push(cutoffIso);
  }

  if (to) {
    const parsedTo = new Date(to);
    if (!Number.isNaN(parsedTo.getTime())) {
      conditions.push('timestamp <= ?');
      params.push(parsedTo.toISOString());
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(5000, Math.max(1, Number(limit) || 1000));

  const rows = queryAll(
    `SELECT * FROM telemetry ${whereClause} ORDER BY timestamp ASC, id ASC LIMIT ?`,
    [...params, safeLimit]
  );

  return rows.map(mapRow);
}

export function getTotalTelemetryCount() {
  const row = queryOne('SELECT COUNT(*) as total FROM telemetry');
  return row ? Number(row.total) : 0;
}
