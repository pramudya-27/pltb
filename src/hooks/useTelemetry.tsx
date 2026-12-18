import * as React from 'react';
import type {
  DataSourceMode,
  DemoScenario,
  Esp32ConnectionStatus,
  LastValidGps,
  MqttConnectionStatus,
  SystemEvent,
  SystemHealthStatus,
  TelemetryRecord,
  TimeRange,
} from '@/types/telemetry';
import {
  DEFAULT_MQTT_BROKER_URL,
  DEFAULT_MQTT_TOPIC,
  subscribeMqttTelemetry,
} from '@/services/mqttTelemetryService';
import {
  extractLastValidGps,
  filterRecordsByTimeRange,
  generateInitialDemoHistory,
  generateNextDemoRecord,
} from '@/services/demoTelemetryService';

interface TelemetryContextValue {
  mode: DataSourceMode;
  setMode: (mode: DataSourceMode) => void;

  // Real-time MQTT connection metadata
  mqttStatus: MqttConnectionStatus;
  mqttError: string | null;
  mqttBrokerUrl: string;
  mqttTopic: string;
  reconnectMqtt: () => void;

  // Active mode unified readouts (isolated per mode)
  deviceId: string;
  esp32Status: Esp32ConnectionStatus;
  systemStatus: SystemHealthStatus;
  latest: TelemetryRecord | null;
  lastValidGps: LastValidGps | null;
  history: TelemetryRecord[];
  totalRecords: number;
  offlineTimeoutMs: number;
  getHistoryForRange: (range: TimeRange | 'all') => TelemetryRecord[];

  // Isolated DEMO controls
  demoScenario: DemoScenario;
  setDemoScenario: (scenario: DemoScenario) => void;
  isDemoStreaming: boolean;
  setIsDemoStreaming: (streaming: boolean) => void;

  // Activity / Notification log (isolated per mode)
  events: SystemEvent[];
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
}

const TelemetryContext = React.createContext<TelemetryContextValue | undefined>(undefined);

const MAX_REALTIME_BUFFER = 600;
const MAX_EVENTS = 40;
const OFFLINE_TIMEOUT_MS = 15000;

function makeEvent(
  severity: SystemEvent['severity'],
  source: string,
  enTitle: string,
  idTitle: string,
  enDesc: string,
  idDesc: string,
  timestamp = new Date().toISOString()
): SystemEvent {
  return {
    id: `EVT-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
    severity,
    source,
    title: { en: enTitle, id: idTitle },
    description: { en: enDesc, id: idDesc },
    read: false,
  };
}

export const TelemetryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = React.useState<DataSourceMode>('HARDWARE');

  // --- REAL-TIME MQTT HARDWARE STATE (independent of Supabase availability) ---
  const [mqttStatus, setMqttStatus] = React.useState<MqttConnectionStatus>('CONNECTING');
  const [mqttError, setMqttError] = React.useState<string | null>(null);
  const [mqttReconnectNonce, setMqttReconnectNonce] = React.useState(0);

  const [hardwareRecords, setHardwareRecords] = React.useState<TelemetryRecord[]>([]);
  const [hardwareLatest, setHardwareLatest] = React.useState<TelemetryRecord | null>(null);
  const [lastValidHardwareGps, setLastValidHardwareGps] = React.useState<LastValidGps | null>(null);
  const [lastPacketReceivedAtMs, setLastPacketReceivedAtMs] = React.useState<number | null>(null);
  const [hardwareEsp32Status, setHardwareEsp32Status] =
    React.useState<Esp32ConnectionStatus>('UNKNOWN');
  const [hardwareEvents, setHardwareEvents] = React.useState<SystemEvent[]>([]);
  const prevEsp32StatusRef = React.useRef<Esp32ConnectionStatus>('UNKNOWN');

  // --- ISOLATED DEMO STATE ---
  const [demoHistory, setDemoHistory] = React.useState<TelemetryRecord[]>(() =>
    generateInitialDemoHistory()
  );
  const [demoScenario, setDemoScenarioState] = React.useState<DemoScenario>('NORMAL');
  const [isDemoStreaming, setIsDemoStreaming] = React.useState<boolean>(true);
  const [demoEvents, setDemoEvents] = React.useState<SystemEvent[]>(() => [
    makeEvent(
      'INFO',
      'DEMO-SIM',
      'Isolated DEMO simulator initialized',
      'Simulator DEMO terisolasi diinisialisasi',
      'Simulated generator & GPS stream ready without affecting live MQTT or Supabase history.',
      'Simulasi generator & GPS siap digunakan tanpa memengaruhi data MQTT atau database.'
    ),
  ]);

  const pushHardwareEvent = React.useCallback((evt: SystemEvent) => {
    setHardwareEvents((prev) => [evt, ...prev].slice(0, MAX_EVENTS));
  }, []);

  const pushDemoEvent = React.useCallback((evt: SystemEvent) => {
    setDemoEvents((prev) => [evt, ...prev].slice(0, MAX_EVENTS));
  }, []);

  // Subscribe to primary WebSocket TLS MQTT broker (wss://broker.mqtty.com:8884/mqtt)
  React.useEffect(() => {
    const unsubscribe = subscribeMqttTelemetry({
      onStatusChange: (status, errMsg) => {
        setMqttStatus(status);
        setMqttError(errMsg ?? null);
      },
      onMessage: (record) => {
        setHardwareLatest(record);
        setLastPacketReceivedAtMs(Date.now());
        setHardwareEsp32Status('ONLINE');

        setHardwareRecords((prev) => {
          const dup = prev.some(
            (r) => r.device_id === record.device_id && r.timestamp === record.timestamp
          );
          if (dup) return prev;
          const next = [...prev, record];
          return next.length > MAX_REALTIME_BUFFER
            ? next.slice(next.length - MAX_REALTIME_BUFFER)
            : next;
        });

        if (record.gps.status === 'FIX' && record.gps.latitude !== null && record.gps.longitude !== null) {
          setLastValidHardwareGps({
            latitude: record.gps.latitude,
            longitude: record.gps.longitude,
            satellites: record.gps.satellites,
            timestamp: record.timestamp,
            received_at: record.received_at,
          });
        }

        if (prevEsp32StatusRef.current !== 'ONLINE') {
          prevEsp32StatusRef.current = 'ONLINE';
          pushHardwareEvent(
            makeEvent(
              'NORMAL',
              record.device_id,
              'ESP32-C3 MQTT stream ONLINE',
              'Stream MQTT ESP32-C3 ONLINE',
              `Receiving real-time telemetry from ${DEFAULT_MQTT_TOPIC}.`,
              `Menerima data telemetri real-time dari ${DEFAULT_MQTT_TOPIC}.`,
              record.timestamp
            )
          );
        }

        if (record.sensors.ina219 === 'ERROR') {
          pushHardwareEvent(
            makeEvent(
              'ERROR',
              record.device_id,
              'INA219 sensor error reported',
              'Gangguan sensor INA219 terdeteksi',
              'Generator voltage/current/power marked unavailable.',
              'Tegangan, arus, dan daya generator ditandai tidak tersedia.',
              record.timestamp
            )
          );
        } else if (record.gps.status === 'ERROR') {
          pushHardwareEvent(
            makeEvent(
              'ERROR',
              record.device_id,
              'GPS UART error reported',
              'Gangguan modul UART GPS',
              'ESP32-C3 reported GPS ERROR via MQTT.',
              'ESP32-C3 melaporkan status GPS ERROR melalui MQTT.',
              record.timestamp
            )
          );
        } else if (record.gps.status === 'NO FIX') {
          pushHardwareEvent(
            makeEvent(
              'WARNING',
              record.device_id,
              'GPS has NO FIX',
              'GPS belum FIX',
              `GPS module active with ${record.gps.satellites ?? 0} satellites.`,
              `Modul GPS aktif dengan ${record.gps.satellites ?? 0} satelit.`,
              record.timestamp
            )
          );
        }
      },
    });

    return () => {
      unsubscribe();
    };
  }, [mqttReconnectNonce, pushHardwareEvent]);

  // Offline Watchdog for real-time MQTT stream (retains DATA TERAKHIR without synthetic ticks)
  React.useEffect(() => {
    if (lastPacketReceivedAtMs === null) return undefined;

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - lastPacketReceivedAtMs;
      if (elapsed > OFFLINE_TIMEOUT_MS && prevEsp32StatusRef.current === 'ONLINE') {
        prevEsp32StatusRef.current = 'OFFLINE';
        setHardwareEsp32Status('OFFLINE');
        pushHardwareEvent(
          makeEvent(
            'ERROR',
            hardwareLatest?.device_id ?? 'ESP32-HA-PLTB-01',
            'ESP32-C3 MQTT stream OFFLINE',
            'Stream MQTT ESP32-C3 OFFLINE',
            'No new MQTT telemetry received past timeout. Retaining last received values.',
            'Tidak ada paket MQTT baru melewati batas timeout. Mempertahankan data terakhir.'
          )
        );
      }
    }, 2000);

    return () => window.clearInterval(timer);
  }, [lastPacketReceivedAtMs, hardwareLatest?.device_id, pushHardwareEvent]);

  // Isolated DEMO interval
  React.useEffect(() => {
    if (mode !== 'DEMO' || !isDemoStreaming || demoScenario === 'OFFLINE') {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setDemoHistory((prev) => {
        const last = prev.length > 0 ? prev[prev.length - 1] : null;
        const nextRow = generateNextDemoRecord(last, demoScenario);
        return [...prev, nextRow].slice(-240);
      });
    }, 3000);

    return () => window.clearInterval(timer);
  }, [mode, isDemoStreaming, demoScenario]);

  const reconnectMqtt = React.useCallback(() => {
    setMqttReconnectNonce((n) => n + 1);
  }, []);

  const setMode = React.useCallback((nextMode: DataSourceMode) => {
    setModeState(nextMode);
  }, []);

  const setDemoScenario = React.useCallback(
    (scenario: DemoScenario) => {
      setDemoScenarioState(scenario);
      if (scenario !== 'OFFLINE') {
        setDemoHistory((prev) => {
          const last = prev.length > 0 ? prev[prev.length - 1] : null;
          const immediate = generateNextDemoRecord(last, scenario);
          return [...prev, immediate].slice(-240);
        });
      }
      pushDemoEvent(
        makeEvent(
          scenario === 'NORMAL' ? 'NORMAL' : scenario === 'GPS_NO_FIX' ? 'WARNING' : 'ERROR',
          'DEMO-SIM',
          `DEMO scenario switched to ${scenario}`,
          `Skenario DEMO diubah ke ${scenario}`,
          'Applies strictly to isolated DEMO view.',
          'Hanya berlaku pada tampilan MODE DEMO.'
        )
      );
    },
    [pushDemoEvent]
  );

  const isHardware = mode === 'HARDWARE';

  const activeLatest: TelemetryRecord | null = isHardware
    ? hardwareLatest
    : demoHistory.length > 0
      ? demoHistory[demoHistory.length - 1]
      : null;

  const activeHistory: TelemetryRecord[] = isHardware ? hardwareRecords : demoHistory;

  const activeEsp32Status: Esp32ConnectionStatus = isHardware
    ? hardwareEsp32Status
    : demoScenario === 'OFFLINE'
      ? 'OFFLINE'
      : 'ONLINE';

  const activeSystemStatus: SystemHealthStatus = isHardware
    ? hardwareLatest
      ? hardwareEsp32Status === 'OFFLINE'
        ? 'OFFLINE'
        : hardwareLatest.system_status
      : 'UNKNOWN'
    : demoScenario === 'OFFLINE'
      ? 'OFFLINE'
      : activeLatest?.system_status ?? 'UNKNOWN';

  const activeLastValidGps: LastValidGps | null = isHardware
    ? lastValidHardwareGps
    : extractLastValidGps(demoHistory);

  const activeDeviceId =
    activeLatest?.device_id ?? (isHardware ? 'ESP32-HA-PLTB-01' : 'ESP32-HA-PLTB-01 (DEMO)');

  const activeEvents = isHardware ? hardwareEvents : demoEvents;

  const getHistoryForRange = React.useCallback(
    (range: TimeRange | 'all') => filterRecordsByTimeRange(activeHistory, range),
    [activeHistory]
  );

  const unreadNotificationCount = React.useMemo(
    () => activeEvents.filter((e) => !e.read).length,
    [activeEvents]
  );

  const markAllNotificationsRead = React.useCallback(() => {
    if (mode === 'HARDWARE') {
      setHardwareEvents((prev) => prev.map((e) => ({ ...e, read: true })));
    } else {
      setDemoEvents((prev) => prev.map((e) => ({ ...e, read: true })));
    }
  }, [mode]);

  const markNotificationRead = React.useCallback(
    (id: string) => {
      if (mode === 'HARDWARE') {
        setHardwareEvents((prev) => prev.map((e) => (e.id === id ? { ...e, read: true } : e)));
      } else {
        setDemoEvents((prev) => prev.map((e) => (e.id === id ? { ...e, read: true } : e)));
      }
    },
    [mode]
  );

  const value = React.useMemo<TelemetryContextValue>(
    () => ({
      mode,
      setMode,
      mqttStatus,
      mqttError,
      mqttBrokerUrl: DEFAULT_MQTT_BROKER_URL,
      mqttTopic: DEFAULT_MQTT_TOPIC,
      reconnectMqtt,
      deviceId: activeDeviceId,
      esp32Status: activeEsp32Status,
      systemStatus: activeSystemStatus,
      latest: activeLatest,
      lastValidGps: activeLastValidGps,
      history: activeHistory,
      totalRecords: activeHistory.length,
      offlineTimeoutMs: OFFLINE_TIMEOUT_MS,
      getHistoryForRange,
      demoScenario,
      setDemoScenario,
      isDemoStreaming,
      setIsDemoStreaming,
      events: activeEvents,
      unreadNotificationCount,
      markAllNotificationsRead,
      markNotificationRead,
    }),
    [
      mode,
      setMode,
      mqttStatus,
      mqttError,
      reconnectMqtt,
      activeDeviceId,
      activeEsp32Status,
      activeSystemStatus,
      activeLatest,
      activeLastValidGps,
      activeHistory,
      getHistoryForRange,
      demoScenario,
      setDemoScenario,
      isDemoStreaming,
      activeEvents,
      unreadNotificationCount,
      markAllNotificationsRead,
      markNotificationRead,
    ]
  );

  return <TelemetryContext.Provider value={value}>{children}</TelemetryContext.Provider>;
};

export function useTelemetry(): TelemetryContextValue {
  const ctx = React.useContext(TelemetryContext);
  if (!ctx) {
    throw new Error('useTelemetry must be used within a TelemetryProvider');
  }
  return ctx;
}
