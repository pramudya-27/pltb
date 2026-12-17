import { format, formatDistanceToNow } from 'date-fns';
import { enUS, id as idLocale } from 'date-fns/locale';
import type { Language } from '@/i18n/translations';
import type { MetricSummaryStats, TelemetryRecord } from '@/types/telemetry';

function getDateLocale(lang: Language) {
  return lang === 'id' ? idLocale : enUS;
}

export function formatVoltage(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return value.toFixed(2);
}

export function formatCurrent(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return value.toFixed(3);
}

export function formatPower(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return value.toFixed(3);
}

export function formatDecimalCoordinate(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return value.toFixed(6);
}

export function formatCoordinate(value: number | null, axis: 'lat' | 'lng', lang: Language = 'id'): string {
  if (value === null || !Number.isFinite(value)) return '—';
  if (lang === 'id') {
    const hemisphere = axis === 'lat' ? (value >= 0 ? 'LU' : 'LS') : value >= 0 ? 'BT' : 'BB';
    return `${Math.abs(value).toFixed(6)}° ${hemisphere}`;
  }
  const hemisphere = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  return `${Math.abs(value).toFixed(6)}° ${hemisphere}`;
}

export function formatTimestamp(iso: string | null | undefined, pattern = 'yyyy-MM-dd HH:mm:ss', lang: Language = 'id'): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return format(date, pattern, { locale: getDateLocale(lang) });
}

export function formatClockDate(date: Date, lang: Language = 'id'): string {
  return format(date, 'EEE, dd MMM yyyy · HH:mm:ss', { locale: getDateLocale(lang) });
}

export function formatShortTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return format(date, 'HH:mm:ss');
}

export function formatAxisTime(iso: string, showDate = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return format(date, showDate ? 'dd/MM HH:mm' : 'HH:mm:ss');
}

export function formatRelativeTime(iso: string | null | undefined, lang: Language = 'id'): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return formatDistanceToNow(date, { addSuffix: true, locale: getDateLocale(lang) });
}

/**
 * Computes honest Latest, Average, Minimum, and Maximum strictly from
 * valid non-null numeric telemetry values inside the selected time window.
 */
export function computeMetricStats(
  records: TelemetryRecord[],
  selector: (r: TelemetryRecord) => number | null
): MetricSummaryStats {
  const validValues: number[] = [];
  for (const row of records) {
    const val = selector(row);
    if (typeof val === 'number' && Number.isFinite(val)) {
      validValues.push(val);
    }
  }

  if (validValues.length === 0) {
    return {
      latest: null,
      avg: null,
      min: null,
      max: null,
      validCount: 0,
    };
  }

  let sum = 0;
  let min = validValues[0];
  let max = validValues[0];
  for (const v of validValues) {
    sum += v;
    if (v < min) min = v;
    if (v > max) max = v;
  }

  return {
    latest: validValues[validValues.length - 1],
    avg: sum / validValues.length,
    min,
    max,
    validCount: validValues.length,
  };
}
