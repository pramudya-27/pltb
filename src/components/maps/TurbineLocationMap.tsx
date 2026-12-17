import * as React from 'react';
import L from 'leaflet';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Crosshair } from 'lucide-react';
import type { DataSourceMode, Esp32ConnectionStatus, GpsStatus } from '@/types/telemetry';
import { useLanguage } from '@/hooks/useLanguage';
import { formatDecimalCoordinate, formatPower, formatTimestamp, formatVoltage } from '@/utils/formatters';

interface TurbineLocationMapProps {
  latitude: number;
  longitude: number;
  satellites: number | null;
  gpsStatus: GpsStatus;
  esp32Status: Esp32ConnectionStatus;
  usingLastKnown: boolean;
  usingDefaultPosition: boolean;
  updatedAt: string | null;
  deviceId: string;
  mode: DataSourceMode;
  voltage: number | null;
  power: number | null;
}

/**
 * Wind Turbine SVG Marker Icon:
 * - Device ONLINE (nyala): GREEN (#10B981 / #34D399) + smooth continuous spinning 3-blade rotor.
 * - Device OFFLINE (mati) or UNKNOWN (tidak terdeteksi): GRAY (#9CA3AF / #6B7280) + completely STOPPED rotor.
 */
function createPltbTurbineMarkerIcon(
  esp32Status: Esp32ConnectionStatus,
  badgeLabel: string
): L.DivIcon {
  const isDeviceOn = esp32Status === 'ONLINE';

  const rotorColor = isDeviceOn ? '#10B981' : '#9CA3AF';
  const towerColor = isDeviceOn ? '#34D399' : '#6B7280';
  const ringStroke = isDeviceOn ? '#10B981' : '#6B7280';
  const badgeBg = isDeviceOn ? '#14532D' : '#1F2937';
  const badgeBorder = isDeviceOn ? '#10B981' : '#6B7280';
  const badgeText = isDeviceOn ? '#ECFDF5' : '#D1D5DB';
  const dotColor = isDeviceOn ? '#34D399' : '#9CA3AF';
  const rotorAnimationClass = isDeviceOn ? 'turbine-rotor-running' : 'turbine-rotor-stopped';
  const markerState = isDeviceOn ? 'ON' : esp32Status === 'OFFLINE' ? 'OFF' : 'UNKNOWN';

  return L.divIcon({
    className: 'pltb-turbine-marker',
    html: `
      <div
        data-turbine-status="${markerState}"
        data-device-status="${esp32Status}"
        style="width:84px;display:flex;flex-direction:column;align-items:center;pointer-events:auto;user-select:none;"
      >
        <div
          class="turbine-part-transition"
          style="width:52px;height:54px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 4px 10px rgba(0,0,0,0.65));"
        >
          <svg viewBox="0 0 48 52" width="48" height="52" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <!-- High-contrast dark backdrop disc for map readability -->
            <circle cx="24" cy="21" r="19" fill="#0B1512" fill-opacity="0.9" stroke="${ringStroke}" stroke-width="1.6" class="turbine-part-transition" />

            <!-- Stationary Turbine Tower / Mast -->
            <path d="M24 22.5L21.3 47H26.7L24 22.5Z" fill="${towerColor}" class="turbine-part-transition" />
            <rect x="16" y="46.5" width="16" height="2.6" rx="1.3" fill="${towerColor}" class="turbine-part-transition" />

            <!-- Rotating 3-Blade Rotor Group (spins ONLY when ONLINE, stops completely when OFFLINE/UNKNOWN) -->
            <g class="turbine-rotor-group ${rotorAnimationClass}">
              <path d="M24 21L22.3 5.2C23.2 4.3 24.8 4.3 25.7 5.2L24 21Z" fill="${rotorColor}" class="turbine-part-transition" />
              <path d="M24 21L38.3 27.6C38.6 28.9 37.9 30.2 36.6 30.6L24 21Z" fill="${rotorColor}" class="turbine-part-transition" />
              <path d="M24 21L9.7 27.6C9.4 28.9 10.1 30.2 11.4 30.6L24 21Z" fill="${rotorColor}" class="turbine-part-transition" />
            </g>

            <!-- Fixed Nacelle Hub -->
            <circle cx="24" cy="21" r="3.1" fill="${isDeviceOn ? '#ECFDF5' : '#D1D5DB'}" stroke="#0B1512" stroke-width="1.4" />
          </svg>
        </div>

        <!-- Explicit Device/Turbine Status Pill -->
        <div
          class="turbine-part-transition"
          style="margin-top:2px;display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:4px;background:${badgeBg};border:1px solid ${badgeBorder};color:${badgeText};font-family:'Inter',monospace;font-size:10px;font-weight:700;letter-spacing:0.06em;line-height:1.2;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.45);"
        >
          <span style="width:6px;height:6px;border-radius:9999px;background:${dotColor};display:inline-block;"></span>
          <span>${badgeLabel}</span>
        </div>
      </div>
    `,
    iconSize: [84, 76],
    iconAnchor: [42, 49],
    popupAnchor: [0, -48],
  });
}

/**
 * Smoothly pans the map ONLY when actual incoming coordinates change.
 * Never introduces random drift or fake movement.
 */
const MapAutoPan: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const map = useMap();
  const prevCoordRef = React.useRef<string>(`${lat},${lng}`);

  React.useEffect(() => {
    const key = `${lat},${lng}`;
    if (prevCoordRef.current !== key) {
      prevCoordRef.current = key;
      map.panTo([lat, lng], { animate: true, duration: 0.65 });
    }
  }, [lat, lng, map]);

  return null;
};

const RecenterButton: React.FC<{ lat: number; lng: number; label: string }> = ({ lat, lng, label }) => {
  const map = useMap();
  return (
    <button
      type="button"
      onClick={() => map.flyTo([lat, lng], 15, { duration: 0.7 })}
      aria-label={label}
      className="absolute right-3 top-3 z-[400] inline-flex items-center gap-1.5 rounded-md border border-scada-border bg-scada-panel/95 px-2.5 py-1.5 text-xs font-medium text-scada-text shadow-md transition-colors hover:border-scada-primary hover:text-scada-bright"
    >
      <Crosshair className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
};

export const TurbineLocationMap: React.FC<TurbineLocationMapProps> = ({
  latitude,
  longitude,
  satellites,
  gpsStatus,
  esp32Status,
  usingLastKnown,
  usingDefaultPosition,
  updatedAt,
  deviceId,
  mode,
  voltage,
  power,
}) => {
  const { language, t } = useLanguage();

  const isDeviceOn = esp32Status === 'ONLINE';
  const badgeLabel = isDeviceOn
    ? t.gps.turbineMarkerOn
    : esp32Status === 'OFFLINE'
      ? t.gps.turbineMarkerOff
      : t.gps.turbineMarkerUnknown;

  const icon = React.useMemo(
    () => createPltbTurbineMarkerIcon(esp32Status, badgeLabel),
    [esp32Status, badgeLabel]
  );

  const ringColor = isDeviceOn ? '#10B981' : '#6B7280';

  return (
    <div
      data-testid="gps-map-container"
      data-marker-lat={latitude.toFixed(6)}
      data-marker-lng={longitude.toFixed(6)}
      data-turbine-active={isDeviceOn ? 'true' : 'false'}
      className="relative h-[360px] sm:h-[460px] lg:h-[520px] w-full overflow-hidden rounded-lg border border-scada-border"
    >
      <MapContainer
        center={[latitude, longitude]}
        zoom={15}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapAutoPan lat={latitude} lng={longitude} />
        <RecenterButton lat={latitude} lng={longitude} label={t.gps.recenter} />

        <Circle
          center={[latitude, longitude]}
          radius={42}
          pathOptions={{
            color: ringColor,
            fillColor: ringColor,
            fillOpacity: isDeviceOn ? 0.16 : 0.08,
            weight: 1.5,
            dashArray: usingLastKnown || usingDefaultPosition ? '5 5' : undefined,
          }}
        />

        <Marker position={[latitude, longitude]} icon={icon}>
          <Popup>
            <div className="min-w-[235px] space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-scada-border pb-1.5">
                <span className="font-telemetry font-bold text-scada-bright">{deviceId}</span>
                <span
                  className={
                    mode === 'HARDWARE'
                      ? 'rounded bg-scada-primary/20 px-1.5 py-0.5 font-telemetry text-[9px] font-semibold text-scada-bright'
                      : 'rounded bg-scada-warning/20 px-1.5 py-0.5 font-telemetry text-[9px] font-semibold text-scada-warning'
                  }
                >
                  {mode === 'HARDWARE' ? t.gps.popupModeHardware : t.gps.popupModeDemo}
                </span>
              </div>

              <div className="font-semibold text-scada-text">{t.brandTitle}</div>

              {usingDefaultPosition && (
                <div className="rounded bg-zinc-700/35 border border-zinc-500/40 px-2 py-1 text-[10px] text-zinc-300">
                  {t.gps.popupDefaultPosNote}
                </div>
              )}

              {!usingDefaultPosition && usingLastKnown && (
                <div className="rounded bg-scada-warning/15 border border-scada-warning/35 px-2 py-1 text-[10px] text-scada-warning">
                  {t.gps.popupLastKnownNote}
                </div>
              )}

              <div className="space-y-1 pt-1 font-telemetry text-[11px] text-scada-muted border-t border-scada-border/60">
                <div className="flex justify-between gap-2">
                  <span>{t.gps.popupDeviceStatus}:</span>
                  <span className={isDeviceOn ? 'font-bold text-scada-bright' : 'font-bold text-zinc-400'}>
                    {t.status[esp32Status]}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{t.gps.popupGpsStatus}:</span>
                  <span className="font-semibold text-scada-text">{t.status[gpsStatus]}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{t.gps.latitude}:</span>
                  <span className="text-scada-text">
                    {usingDefaultPosition ? '—' : formatDecimalCoordinate(latitude)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{t.gps.longitude}:</span>
                  <span className="text-scada-text">
                    {usingDefaultPosition ? '—' : formatDecimalCoordinate(longitude)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{t.gps.popupSatellites}:</span>
                  <span className="text-scada-text">{satellites !== null ? satellites : '—'}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{t.gps.popupGeneratorPower}:</span>
                  <span className="text-scada-text">
                    {power !== null && voltage !== null
                      ? `${formatPower(power)} W (${formatVoltage(voltage)} V)`
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>{t.gps.popupUpdated}:</span>
                  <span className="text-scada-text">
                    {updatedAt ? formatTimestamp(updatedAt, 'yyyy-MM-dd HH:mm:ss', language) : '—'}
                  </span>
                </div>
              </div>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};
