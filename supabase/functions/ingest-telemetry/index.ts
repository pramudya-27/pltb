import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { constantTimeEqual, createServiceRoleClient } from '../_shared/supabaseAdmin.ts';

function toNullableNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

/**
 * Edge Function: ingest-telemetry
 * Jalur server-side aman untuk menyimpan data MQTT / ESP32-C3 ke tabel
 * monitoring_data & gps_data menggunakan service_role + header rahasia DEVICE_INGEST_SECRET.
 */
serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const deviceSecret = Deno.env.get('DEVICE_INGEST_SECRET');
  const providedSecret = req.headers.get('x-device-secret');

  if (!deviceSecret || !constantTimeEqual(providedSecret, deviceSecret)) {
    return jsonResponse({ ok: false, error: 'Unauthorized device ingestion request.' }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  const deviceId =
    typeof body.device_id === 'string' && body.device_id.trim()
      ? body.device_id.trim()
      : 'ESP32-HA-PLTB-01';

  const rawTs = typeof body.timestamp === 'string' ? body.timestamp : new Date().toISOString();
  const parsedMs = Date.parse(rawTs);
  const measuredAt = Number.isFinite(parsedMs)
    ? new Date(parsedMs).toISOString()
    : new Date().toISOString();

  const gen = (body.generator as Record<string, unknown> | undefined) ?? body;
  const gps = (body.gps as Record<string, unknown> | undefined) ?? body;
  const sensors = (body.sensors as Record<string, unknown> | undefined) ?? {};

  const ina219Status =
    typeof sensors.ina219 === 'string' ? sensors.ina219.toUpperCase() : 'ACTIVE';
  const gpsSensorStatus =
    typeof sensors.gps === 'string' ? sensors.gps.toUpperCase() : 'ACTIVE';
  const gpsStatus =
    typeof gps.status === 'string'
      ? gps.status.toUpperCase()
      : typeof body.gps_status === 'string'
        ? body.gps_status.toUpperCase()
        : 'UNKNOWN';

  const inaValid = ina219Status !== 'ERROR';
  const gpsFixValid = gpsStatus === 'FIX';

  const voltage = inaValid ? toNullableNumber(gen.voltage) : null;
  const current = inaValid ? toNullableNumber(gen.current) : null;
  const power = inaValid ? toNullableNumber(gen.power) : null;

  const latitude = gpsFixValid ? toNullableNumber(gps.latitude ?? body.lat) : null;
  const longitude = gpsFixValid ? toNullableNumber(gps.longitude ?? body.lng) : null;
  const satRaw = toNullableNumber(gps.satellites);
  const satellites = satRaw !== null ? Math.round(satRaw) : null;

  const systemStatus =
    ina219Status === 'ERROR' || gpsSensorStatus === 'ERROR' || gpsStatus === 'ERROR'
      ? 'ERROR'
      : gpsStatus === 'NO FIX'
        ? 'WARNING'
        : 'NORMAL';

  try {
    const adminClient = createServiceRoleClient();

    // Upsert with ignoreDuplicates mencegah data double saat retry
    const { error: monErr } = await adminClient
      .from('monitoring_data')
      .upsert(
        {
          device_id: deviceId,
          voltage,
          current,
          power,
          latitude,
          longitude,
          satellites,
          gps_status: gpsStatus,
          ina219_status: ina219Status,
          gps_sensor_status: gpsSensorStatus,
          system_status: systemStatus,
          measured_at: measuredAt,
        },
        { onConflict: 'device_id,measured_at', ignoreDuplicates: true }
      );

    if (monErr) {
      return jsonResponse({ ok: false, error: monErr.message }, 500);
    }

    const { error: gpsErr } = await adminClient
      .from('gps_data')
      .upsert(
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

    if (gpsErr) {
      return jsonResponse({ ok: false, error: gpsErr.message }, 500);
    }

    return jsonResponse({ ok: true, device_id: deviceId, measured_at: measuredAt }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse({ ok: false, error: message }, 500);
  }
});
