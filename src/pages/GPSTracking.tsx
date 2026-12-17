import * as React from 'react';
import {
  AlertTriangle,
  Clock,
  Compass,
  MapPin,
  Radio,
  Satellite,
} from 'lucide-react';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { TurbineLocationMap } from '@/components/maps/TurbineLocationMap';
import {
  formatCoordinate,
  formatDecimalCoordinate,
  formatRelativeTime,
  formatTimestamp,
} from '@/utils/formatters';

// Default reference map center when device has not yet sent its first GPS FIX
const DEFAULT_REFERENCE_LAT = -6.2;
const DEFAULT_REFERENCE_LNG = 106.816666;

export const GPSTracking: React.FC = () => {
  const { mode, deviceId, esp32Status, latest, lastValidGps } = useTelemetry();
  const { language, t } = useLanguage();

  const gpsStatus = latest?.gps.status ?? 'UNKNOWN';
  const gpsSensorStatus = latest?.sensors.gps ?? 'UNKNOWN';
  const satellites = latest?.gps.satellites ?? null;

  const hasLiveFix =
    gpsStatus === 'FIX' && latest?.gps.latitude !== null && latest?.gps.longitude !== null;

  const hasLastKnown = !hasLiveFix && lastValidGps !== null;
  const usingDefaultPosition = !hasLiveFix && !hasLastKnown;

  // Always keep Leaflet OpenStreetMap mounted with the wind turbine icon:
  // - Live FIX -> actual ESP32 coordinates
  // - NO FIX with history -> last valid historical coordinates (explicitly labeled)
  // - No device detected yet -> default reference center with GRAY STOPPED turbine
  const mapLat = hasLiveFix
    ? latest!.gps.latitude!
    : hasLastKnown
      ? lastValidGps!.latitude
      : DEFAULT_REFERENCE_LAT;
  const mapLng = hasLiveFix
    ? latest!.gps.longitude!
    : hasLastKnown
      ? lastValidGps!.longitude
      : DEFAULT_REFERENCE_LNG;
  const mapUpdatedAt = hasLiveFix
    ? latest!.timestamp
    : hasLastKnown
      ? lastValidGps!.timestamp
      : latest?.timestamp ?? null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-2.5 rounded-lg border border-scada-border/90 bg-scada-panel/90 px-3.5 py-3 sm:px-4 sm:py-3.5 sm:flex-row sm:items-center sm:justify-between backdrop-blur-sm">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h2 className="font-hero text-base sm:text-lg font-bold tracking-tight text-scada-text">
              {t.gps.heading}
            </h2>
            <StatusBadge status={gpsStatus} pulse={hasLiveFix && esp32Status === 'ONLINE'} />
            <StatusBadge status={esp32Status} pulse={esp32Status === 'ONLINE'} />
          </div>
          <p className="text-xs text-scada-muted">{t.gps.subtitle}</p>
        </div>

        <div className="font-telemetry text-[11px] sm:text-xs text-scada-muted shrink-0">
          {t.gps.lastUpdate}:{' '}
          <strong className="text-scada-text">
            {latest ? formatTimestamp(latest.timestamp, 'dd/MM HH:mm:ss', language) : '—'}
          </strong>
        </div>
      </div>

      {/* Explicit Status Banners when NO FIX, ERROR, or OFFLINE */}
      {gpsStatus === 'NO FIX' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-scada-warning/45 bg-scada-warning/10 px-4 py-3 text-xs"
        >
          <AlertTriangle className="h-4 w-4 text-scada-warning shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-heading font-semibold text-scada-warning">{t.gps.noFixBannerTitle}</div>
            <p className="text-scada-text">{t.gps.noFixBannerDesc}</p>
          </div>
        </div>
      )}

      {gpsStatus === 'ERROR' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-scada-danger/50 bg-scada-danger/10 px-4 py-3 text-xs"
        >
          <AlertTriangle className="h-4 w-4 text-scada-danger shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-heading font-semibold text-scada-danger">{t.gps.errorBannerTitle}</div>
            <p className="text-scada-text">{t.gps.errorBannerDesc}</p>
          </div>
        </div>
      )}

      {esp32Status === 'OFFLINE' && latest && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-scada-danger/45 bg-scada-danger/10 px-4 py-3 text-xs"
        >
          <AlertTriangle className="h-4 w-4 text-scada-danger shrink-0 mt-0.5" />
          <p className="text-scada-text">{t.overview.lastDataRetainedBanner}</p>
        </div>
      )}

      {/* GPS KPI Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-scada-muted">
            <span className="scada-micro-label">{t.gps.latitude}</span>
            <Compass className="h-3.5 w-3.5 text-scada-bright" />
          </div>
          <div
            data-testid="gps-lat-value"
            className="font-hero text-2xl font-bold tabular-nums text-scada-text"
          >
            {hasLiveFix ? formatDecimalCoordinate(latest!.gps.latitude) : '—'}
          </div>
          <div className="font-telemetry text-[11px] text-scada-muted">
            {hasLiveFix
              ? formatCoordinate(latest!.gps.latitude, 'lat', language)
              : lastValidGps
                ? `${t.gps.lastKnownBadge}: ${formatDecimalCoordinate(lastValidGps.latitude)}`
                : t.status[gpsStatus]}
          </div>
        </Card>

        <Card className="p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-scada-muted">
            <span className="scada-micro-label">{t.gps.longitude}</span>
            <Compass className="h-3.5 w-3.5 text-scada-bright" />
          </div>
          <div
            data-testid="gps-lng-value"
            className="font-hero text-2xl font-bold tabular-nums text-scada-text"
          >
            {hasLiveFix ? formatDecimalCoordinate(latest!.gps.longitude) : '—'}
          </div>
          <div className="font-telemetry text-[11px] text-scada-muted">
            {hasLiveFix
              ? formatCoordinate(latest!.gps.longitude, 'lng', language)
              : lastValidGps
                ? `${t.gps.lastKnownBadge}: ${formatDecimalCoordinate(lastValidGps.longitude)}`
                : t.status[gpsStatus]}
          </div>
        </Card>

        <Card className="p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-scada-muted">
            <span className="scada-micro-label">{t.gps.satellites}</span>
            <Satellite className="h-3.5 w-3.5 text-scada-bright" />
          </div>
          <div
            data-testid="gps-satellites-value"
            className="font-hero text-2xl font-bold tabular-nums text-scada-text"
          >
            {satellites !== null ? satellites : '—'}
          </div>
          <div className="flex items-center justify-between text-[11px] text-scada-muted">
            <span>{t.gps.gpsStatus}</span>
            <StatusBadge status={gpsStatus} className="px-1.5 py-0 text-[10px]" />
          </div>
        </Card>

        <Card className="p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-scada-muted">
            <span className="scada-micro-label">{t.gps.lastUpdate}</span>
            <Clock className="h-3.5 w-3.5 text-scada-bright" />
          </div>
          <div className="font-telemetry text-sm font-bold text-scada-text pt-1">
            {mapUpdatedAt ? formatTimestamp(mapUpdatedAt, 'yyyy-MM-dd HH:mm:ss', language) : '—'}
          </div>
          <div className="flex items-center justify-between text-[11px] text-scada-muted pt-1">
            <span className="inline-flex items-center gap-1">
              <Radio className="h-3 w-3 text-scada-primary" />
              {t.gps.gpsModuleStatus}
            </span>
            <StatusBadge status={gpsSensorStatus} className="px-1.5 py-0 text-[10px]" />
          </div>
          {mapUpdatedAt && (
            <div className="font-telemetry text-[10px] text-scada-subtle">
              {formatRelativeTime(mapUpdatedAt, language)}
            </div>
          )}
        </Card>
      </div>

      {/* Interactive Map Card — Always Rendered with Green (ON) / Gray (OFF or Undetected) Wind Turbine */}
      <Card>
        <CardHeader className="flex flex-col gap-2 border-b border-scada-border/75 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4 text-scada-bright" />
              <span>{t.gps.mapTitle}</span>
            </CardTitle>
            <CardDescription>
              {mode === 'HARDWARE' ? t.gps.mapHardwareDesc : t.gps.mapDemoDesc}
            </CardDescription>
          </div>
          <StatusBadge
            status={usingDefaultPosition ? 'UNKNOWN' : hasLastKnown ? 'LAST_DATA' : gpsStatus}
            label={
              usingDefaultPosition
                ? t.gps.defaultPositionBadge
                : hasLastKnown
                  ? t.gps.lastKnownBadge
                  : t.gps.liveFixBadge
            }
          />
        </CardHeader>

        <CardContent className="pt-4">
          <TurbineLocationMap
            latitude={mapLat}
            longitude={mapLng}
            satellites={hasLiveFix ? satellites : lastValidGps?.satellites ?? satellites}
            gpsStatus={gpsStatus}
            esp32Status={esp32Status}
            usingLastKnown={hasLastKnown}
            usingDefaultPosition={usingDefaultPosition}
            updatedAt={mapUpdatedAt}
            deviceId={deviceId}
            mode={mode}
            voltage={latest?.generator.voltage ?? null}
            power={latest?.generator.power ?? null}
          />
        </CardContent>
      </Card>
    </div>
  );
};
