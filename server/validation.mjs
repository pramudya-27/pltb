const VALID_SENSOR_STATES = new Set(['ACTIVE', 'ERROR', 'UNKNOWN']);
const VALID_GPS_STATES = new Set(['FIX', 'NO FIX', 'ERROR', 'UNKNOWN']);

function normalizeSensorState(value) {
  if (typeof value !== 'string') return 'UNKNOWN';
  const upper = value.trim().toUpperCase();
  if (upper === 'AKTIF') return 'ACTIVE';
  if (VALID_SENSOR_STATES.has(upper)) return upper;
  return null;
}

function normalizeGpsStatus(value) {
  if (typeof value !== 'string') return 'UNKNOWN';
  const upper = value.trim().toUpperCase().replace(/_/g, ' ');
  if (upper === 'NOFIX') return 'NO FIX';
  if (VALID_GPS_STATES.has(upper)) return upper;
  return null;
}

function parseOptionalFiniteNumber(value, fieldName, min, max, errors) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    errors.push(`${fieldName} must be a finite number or null`);
    return null;
  }
  if (num < min || num > max) {
    errors.push(`${fieldName} out of valid range [${min}, ${max}]`);
    return null;
  }
  return num;
}

/**
 * Validates and normalizes incoming ESP32-C3 telemetry JSON.
 * Strictly preserves null for unavailable sensor values instead of coercing to 0.
 */
export function validateTelemetryPayload(body) {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Payload must be a JSON object'] };
  }

  const deviceId = typeof body.device_id === 'string' ? body.device_id.trim() : '';
  if (!deviceId || deviceId.length > 64) {
    errors.push('device_id is required and must be a string (1-64 chars)');
  }

  const receivedAt = new Date().toISOString();
  let timestamp = receivedAt;
  if (body.timestamp !== undefined && body.timestamp !== null && body.timestamp !== '') {
    if (typeof body.timestamp !== 'string') {
      errors.push('timestamp must be an ISO-8601 string');
    } else {
      const parsedDate = new Date(body.timestamp);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.push('timestamp is not a valid ISO-8601 date');
      } else {
        timestamp = parsedDate.toISOString();
      }
    }
  }

  const sensorsRaw = body.sensors && typeof body.sensors === 'object' ? body.sensors : {};
  const ina219Status = normalizeSensorState(sensorsRaw.ina219);
  if (ina219Status === null) {
    errors.push('sensors.ina219 must be ACTIVE, ERROR, or UNKNOWN');
  }

  const gpsSensorStatus = normalizeSensorState(sensorsRaw.gps);
  if (gpsSensorStatus === null) {
    errors.push('sensors.gps must be ACTIVE, ERROR, or UNKNOWN');
  }

  const gpsRaw = body.gps && typeof body.gps === 'object' ? body.gps : {};
  let gpsStatus = normalizeGpsStatus(gpsRaw.status);
  if (gpsStatus === null) {
    errors.push('gps.status must be FIX, NO FIX, ERROR, or UNKNOWN');
  }
  if (gpsSensorStatus === 'ERROR' && gpsStatus !== 'ERROR') {
    gpsStatus = 'ERROR';
  }

  const genRaw = body.generator && typeof body.generator === 'object' ? body.generator : {};

  let voltage = null;
  let current = null;
  let power = null;
  let powerConsistencyWarning = 0;

  // Only accept electrical readings when INA219 is ACTIVE (never treat ERROR/missing as 0)
  if (ina219Status === 'ACTIVE') {
    voltage = parseOptionalFiniteNumber(genRaw.voltage, 'generator.voltage', -50, 200, errors);
    current = parseOptionalFiniteNumber(genRaw.current, 'generator.current', -100, 200, errors);
    power = parseOptionalFiniteNumber(genRaw.power, 'generator.power', -5000, 50000, errors);

    if (voltage !== null && current !== null) {
      const expectedPower = Number((voltage * current).toFixed(3));
      if (power === null) {
        // Derive power only when both measured V and I are valid and power was omitted
        power = expectedPower;
      } else {
        const diff = Math.abs(power - expectedPower);
        const tolerance = Math.max(0.25, Math.abs(expectedPower) * 0.08);
        if (diff > tolerance) {
          powerConsistencyWarning = 1;
        }
      }
    }
  }

  let latitude = null;
  let longitude = null;
  let satellites = null;

  if (gpsSensorStatus !== 'ERROR' && gpsStatus !== 'ERROR') {
    satellites = parseOptionalFiniteNumber(gpsRaw.satellites, 'gps.satellites', 0, 64, errors);
    if (satellites !== null) {
      satellites = Math.round(satellites);
    }
  }

  // Only store decimal coordinates when GPS actually reports a valid FIX
  if (gpsStatus === 'FIX' && gpsSensorStatus !== 'ERROR') {
    latitude = parseOptionalFiniteNumber(gpsRaw.latitude, 'gps.latitude', -90, 90, errors);
    longitude = parseOptionalFiniteNumber(gpsRaw.longitude, 'gps.longitude', -180, 180, errors);
    if (latitude === null || longitude === null) {
      errors.push('gps.latitude and gps.longitude are required when gps.status is FIX');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  let systemStatus = 'NORMAL';
  if (ina219Status === 'ERROR' || gpsStatus === 'ERROR' || gpsSensorStatus === 'ERROR') {
    systemStatus = 'ERROR';
  } else if (ina219Status === 'UNKNOWN' && gpsStatus === 'UNKNOWN') {
    systemStatus = 'UNKNOWN';
  } else if (ina219Status !== 'ACTIVE' || gpsStatus !== 'FIX' || powerConsistencyWarning === 1) {
    systemStatus = 'WARNING';
  }

  return {
    valid: true,
    record: {
      device_id: deviceId,
      timestamp,
      received_at: receivedAt,
      generator_voltage: voltage,
      generator_current: current,
      generator_power: power,
      power_consistency_warning: powerConsistencyWarning,
      gps_latitude: latitude,
      gps_longitude: longitude,
      gps_satellites: satellites,
      gps_status: gpsStatus,
      ina219_status: ina219Status,
      gps_sensor_status: gpsSensorStatus,
      device_connection_status: 'ONLINE',
      system_status: systemStatus,
    },
  };
}
