import type { DataSourceMode, TelemetryRecord } from '@/types/telemetry';
import { formatTimestamp } from '@/utils/formatters';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTelemetryToCsv(
  rows: TelemetryRecord[],
  mode: DataSourceMode,
  filenamePrefix = 'hayanaka-pltb-telemetry'
): string {
  const headers = [
    'ID',
    'Device_ID',
    'Timestamp',
    'Voltage_V',
    'Current_A',
    'Power_W',
    'Latitude',
    'Longitude',
    'Satellites',
    'GPS_Status',
    'INA219_Status',
    'System_Status',
    'Data_Mode',
  ];

  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      [
        row.id,
        row.device_id,
        formatTimestamp(row.timestamp),
        row.generator.voltage === null ? 'N/A' : row.generator.voltage.toFixed(2),
        row.generator.current === null ? 'N/A' : row.generator.current.toFixed(3),
        row.generator.power === null ? 'N/A' : row.generator.power.toFixed(3),
        row.gps.latitude === null ? 'N/A' : row.gps.latitude.toFixed(6),
        row.gps.longitude === null ? 'N/A' : row.gps.longitude.toFixed(6),
        row.gps.satellites === null ? 'N/A' : row.gps.satellites,
        row.gps.status,
        row.sensors.ina219,
        row.system_status,
        mode === 'HARDWARE' ? 'REAL_DEVICE_ESP32C3' : 'DEMO_SIMULATION',
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  const csvContent = csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const stamp = formatTimestamp(new Date().toISOString(), 'yyyyMMdd-HHmmss');
  const modeTag = mode === 'HARDWARE' ? 'hardware' : 'demo';
  const filename = `${filenamePrefix}-${modeTag}-${stamp}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return filename;
}
