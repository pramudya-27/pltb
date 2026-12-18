import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  Cpu,
  Database,
  Info,
  MapPin,
  RefreshCw,
  Satellite,
  ShieldCheck,
} from 'lucide-react';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useAuth } from '@/hooks/useAuth';
import { useClock } from '@/hooks/useClock';
import { useLanguage } from '@/hooks/useLanguage';
import { StatusBadge } from '@/components/ui/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SummaryKpiGrid } from '@/components/dashboard/SummaryKpiGrid';
import {
  formatClockDate,
  formatDecimalCoordinate,
  formatRelativeTime,
  formatTimestamp,
} from '@/utils/formatters';

export const Overview: React.FC = () => {
  const {
    mode,
    mqttStatus,
    deviceId,
    esp32Status,
    systemStatus,
    latest,
    lastValidGps,
    totalRecords,
    reconnectMqtt,
  } = useTelemetry();
  const { isAdmin } = useAuth();
  const now = useClock();
  const { language, t } = useLanguage();

  const ina219Status = latest?.sensors.ina219 ?? 'UNKNOWN';
  const gpsStatus = latest?.gps.status ?? 'UNKNOWN';
  const satellites = latest?.gps.satellites ?? null;

  const isLiveFix = gpsStatus === 'FIX' && latest?.gps.latitude !== null && latest?.gps.longitude !== null;
  const displayLat = isLiveFix ? latest!.gps.latitude : lastValidGps?.latitude ?? null;
  const displayLng = isLiveFix ? latest!.gps.longitude : lastValidGps?.longitude ?? null;
  const displayLocationTime = isLiveFix ? latest!.timestamp : lastValidGps?.timestamp ?? null;

  const showSeparateSystemBadge =
    systemStatus !== 'OFFLINE' && systemStatus !== 'UNKNOWN' && systemStatus !== (esp32Status as string);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 rounded-lg border border-scada-border/90 bg-scada-panel/90 px-3.5 py-3 sm:px-4 sm:py-3.5 sm:flex-row sm:items-center sm:justify-between backdrop-blur-sm">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h2 className="font-hero text-base sm:text-lg font-bold tracking-tight text-scada-text">
              {t.overview.heading}
            </h2>
            <StatusBadge status={esp32Status} pulse={esp32Status === 'ONLINE'} />
            {mode === 'HARDWARE' && (
              <StatusBadge status={mqttStatus === 'CONNECTED' ? 'CONNECTED' : 'DISCONNECTED'} />
            )}
            {showSeparateSystemBadge && <StatusBadge status={systemStatus} />}
            {esp32Status === 'OFFLINE' && latest && <StatusBadge status="LAST_DATA" />}
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 text-[11px] sm:text-xs text-scada-muted font-telemetry">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-scada-bright shrink-0" />
              <span className="truncate">{formatClockDate(now, language)}</span>
            </span>
            <span className="truncate">
              {t.overview.lastDataReceived}:{' '}
              <strong className="text-scada-text">
                {latest
                  ? `${formatTimestamp(latest.timestamp, 'dd/MM HH:mm:ss', language)} (${formatRelativeTime(latest.received_at, language)})`
                  : t.overview.neverReceived}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
          {isAdmin && (
            <Button asChild variant="default" size="sm" className="gap-1.5 justify-center">
              <Link to="/history">
                <Database className="h-3.5 w-3.5" />
                <span>{t.overview.openHistory}</span>
              </Link>
            </Button>
          )}
          {mode === 'HARDWARE' && (
            <Button
              variant="outline"
              size="sm"
              onClick={reconnectMqtt}
              className="gap-1.5 justify-center"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t.overview.refreshData}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Concise Status Alerts */}
      {mode === 'HARDWARE' && !latest && (
        <div className="flex items-start gap-2.5 rounded-lg border border-scada-primary/35 bg-scada-primary/10 px-3.5 py-2.5 text-xs">
          <Info className="h-4 w-4 text-scada-bright shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-heading font-semibold text-scada-text">{t.overview.waitingHardwareTitle}</div>
            <p className="text-scada-muted">{t.overview.waitingHardwareDesc}</p>
          </div>
        </div>
      )}

      {esp32Status === 'OFFLINE' && latest && (
        <div
          role="alert"
          data-testid="offline-last-data-banner"
          className="flex items-center gap-2.5 rounded-lg border border-scada-danger/45 bg-scada-danger/10 px-3.5 py-2.5 text-xs"
        >
          <AlertTriangle className="h-4 w-4 text-scada-danger shrink-0" />
          <p className="text-scada-text">{t.overview.lastDataRetainedBanner}</p>
        </div>
      )}

      {ina219Status === 'ERROR' && (
        <div
          role="alert"
          data-testid="ina219-error-banner"
          className="flex items-center gap-2.5 rounded-lg border border-scada-danger/50 bg-scada-danger/10 px-3.5 py-2.5 text-xs"
        >
          <AlertTriangle className="h-4 w-4 text-scada-danger shrink-0" />
          <p className="text-scada-text">{t.overview.ina219FailureBanner}</p>
        </div>
      )}

      {/* 3 Generator KPIs (V, A, W) */}
      <SummaryKpiGrid latest={latest} esp32Status={esp32Status} />

      {/* Device, Sensor, Satellites & Location Grid */}
      <Card>
        <CardHeader className="pb-3 border-b border-scada-border/70">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Cpu className="h-4 w-4 text-scada-bright" />
            <span>{t.overview.systemPanelTitle}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {/* ESP32 & System Status */}
            <div className="rounded-lg border border-scada-border/80 bg-scada-bg/55 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="scada-micro-label text-scada-muted">{t.overview.esp32Connection}</span>
                <Cpu className="h-3.5 w-3.5 text-scada-bright shrink-0" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-telemetry text-xs font-semibold text-scada-text truncate">{deviceId}</span>
                <StatusBadge status={esp32Status} pulse={esp32Status === 'ONLINE'} />
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-scada-border/60 pt-2 text-[11px]">
                <span className="text-scada-muted">{t.overview.systemStatus}</span>
                <StatusBadge status={systemStatus} className="px-1.5 py-0 text-[10px]" />
              </div>
            </div>

            {/* INA219 & GPS Sensor Status */}
            <div className="rounded-lg border border-scada-border/80 bg-scada-bg/55 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="scada-micro-label text-scada-muted">{t.overview.ina219Status}</span>
                <ShieldCheck className="h-3.5 w-3.5 text-scada-bright shrink-0" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-telemetry text-xs font-semibold text-scada-text">INA219</span>
                <StatusBadge status={ina219Status} data-testid="badge-ina219-status" />
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-scada-border/60 pt-2 text-[11px]">
                <span className="text-scada-muted">{t.overview.gpsStatus}</span>
                <StatusBadge status={gpsStatus} className="px-1.5 py-0 text-[10px]" />
              </div>
            </div>

            {/* Satellites & Session Sample Count */}
            <div className="rounded-lg border border-scada-border/80 bg-scada-bg/55 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="scada-micro-label text-scada-muted">{t.overview.satellitesLabel}</span>
                <Satellite className="h-3.5 w-3.5 text-scada-bright shrink-0" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span
                  data-testid="overview-satellites-value"
                  className="font-hero text-2xl font-bold text-scada-text tabular-nums leading-none"
                >
                  {satellites !== null ? satellites : '—'}
                </span>
                <span className="font-telemetry text-xs text-scada-muted">{t.overview.satellitesUnit}</span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-scada-border/60 pt-2 text-[11px]">
                <span className="text-scada-muted inline-flex items-center gap-1">
                  <Database className="h-3 w-3" />
                  {t.overview.storedRecordsLabel}
                </span>
                <span className="font-telemetry font-semibold text-scada-bright">{totalRecords}</span>
              </div>
            </div>

            {/* Last Location */}
            <div className="rounded-lg border border-scada-border/80 bg-scada-bg/55 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="scada-micro-label text-scada-muted">{t.overview.lastLocationLabel}</span>
                <MapPin className="h-3.5 w-3.5 text-scada-bright shrink-0" />
              </div>
              {displayLat !== null && displayLng !== null ? (
                <div className="space-y-1 font-telemetry text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-scada-muted">Lat:</span>
                    <span className="font-semibold text-scada-text" data-testid="overview-lat-value">
                      {formatDecimalCoordinate(displayLat)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-scada-muted">Lng:</span>
                    <span className="font-semibold text-scada-text" data-testid="overview-lng-value">
                      {formatDecimalCoordinate(displayLng)}
                    </span>
                  </div>
                  <div className="border-t border-scada-border/60 pt-1.5 text-[10px] text-scada-muted truncate">
                    {!isLiveFix ? (
                      <span className="text-scada-warning">{t.overview.lastLocationNoFix}</span>
                    ) : (
                      <span>{formatTimestamp(displayLocationTime, 'HH:mm:ss', language)}</span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-scada-muted pt-1">{t.overview.lastLocationNone}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
