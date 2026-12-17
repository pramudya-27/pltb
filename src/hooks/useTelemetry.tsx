import * as React from 'react';
import type {
  BackendDeviceState,
  DataSourceMode,
  DemoScenario,
  Esp32ConnectionStatus,
  LastValidGps,
  SystemEvent,
  SystemHealthStatus,
  TelemetryRecord,
  TimeRange,
} from '@/types/telemetry';
import {
  fetchHardwareHistory,
  fetchLatestHardwareState,
  subscribeHardwareStream,
} from '@/services/hardwareTelemetryService';
import {
  extractLastValidGps,
  filterRecordsByTimeRange,
  generateInitialDemoHistory,
  generateNextDemoRecord,
} from '@/services/demoTelemetryService';

interface TelemetryContextValue {
  mode: DataSourceMode;
  setMode: (mode: DataSourceMode) => void;

  // Active mode unified readouts (strictly isolated per mode)
  deviceId: string;
  esp32Status: Esp32ConnectionStatus;
  systemStatus: SystemHealthStatus;
  latest: TelemetryRecord | null;
  lastValidGps: LastValidGps | null;
  history: TelemetryRecord[];
  totalRecords: number;
  offlineTimeoutMs: number;
  getHistoryForRange: (range: TimeRange | 'all') => TelemetryRecord[];

  // Backend connectivity (Hardware mode)
  backendConnected: boolean;
  backendError: string | null;
  isLoadingHardware: boolean;
  refreshHardware: () => Promise<void>;

  // Isolated DEMO controls (never mutate hardware state or DB)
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

const MAX_CLIENT_HISTORY = 2500;
const MAX_EVENTS = 40;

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

function appendUniqueRecord(prev: TelemetryRecord[], incoming: TelemetryRecord): TelemetryRecord[] {
  const exists = prev.some(
    (row) => row.id === incoming.id || (row.device_id === incoming.device_id && row.timestamp === incoming.timestamp)
  );
  if (exists) return prev;
  const next = [...prev, incoming];
  if (next.length > MAX_CLIENT_HISTORY) {
    return next.slice(next.length - MAX_CLIENT_HISTORY);
  }
  return next;
}

export const TelemetryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default strictly to HARDWARE mode (actual ESP32-C3 backend data)
  const [mode, setModeState] = React.useState<DataSourceMode>('HARDWARE');

  // --- STRICTLY ISOLATED HARDWARE STATE ---
  const [hardwareState, setHardwareState] = React.useState<BackendDeviceState | null>(null);
  const [hardwareHistory, setHardwareHistory] = React.useState<TelemetryRecord[]>([]);
  const [hardwareEvents, setHardwareEvents] = React.useState<SystemEvent[]>([]);
  const [backendConnected, setBackendConnected] = React.useState<boolean>(false);
  const [backendError, setBackendError] = React.useState<string | null>(null);
  const [isLoadingHardware, setIsLoadingHardware] = React.useState<boolean>(true);
  const prevHardwareEsp32StatusRef = React.useRef<Esp32ConnectionStatus>('UNKNOWN');

  // --- STRICTLY ISOLATED DEMO STATE ---
  const [demoHistory, setDemoHistory] = React.useState<TelemetryRecord[]>(() => generateInitialDemoHistory());
  const [demoScenario, setDemoScenarioState] = React.useState<DemoScenario>('NORMAL');
  const [isDemoStreaming, setIsDemoStreaming] = React.useState<boolean>(true);
  const [demoEvents, setDemoEvents] = React.useState<SystemEvent[]>(() => [
    makeEvent(
      'INFO',
      'DEMO-SIM',
      'Isolated DEMO simulator initialized',
      'Simulator DEMO terisolasi diinisialisasi',
      'Simulated generator & GPS stream ready for frontend testing without touching the hardware database.',
      'Stream simulasi generator & GPS siap untuk pengujian tampilan tanpa menyentuh database hardware.'
    ),
  ]);

  const pushHardwareEvent = React.useCallback((evt: SystemEvent) => {
    setHardwareEvents((prev) => [evt, ...prev].slice(0, MAX_EVENTS));
  }, []);

  const pushDemoEvent = React.useCallback((evt: SystemEvent) => {
    setDemoEvents((prev) => [evt, ...prev].slice(0, MAX_EVENTS));
  }, []);

  const applyHardwareStateTransition = React.useCallback(
    (nextState: BackendDeviceState) => {
      const prevStatus = prevHardwareEsp32StatusRef.current;
      const nextStatus = nextState.esp32_status;
      if (prevStatus !== nextStatus) {
        prevHardwareEsp32StatusRef.current = nextStatus;
        if (nextStatus === 'ONLINE') {
          pushHardwareEvent(
            makeEvent(
              'NORMAL',
              nextState.latest?.device_id ?? 'ESP32-C3',
              'ESP32-C3 device ONLINE',
              'Perangkat ESP32-C3 ONLINE',
              'Real-time hardware telemetry link is active and delivering valid packets.',
              'Koneksi telemetri perangkat keras aktif dan mengirim paket data valid.'
            )
          );
        } else if (nextStatus === 'OFFLINE') {
          pushHardwareEvent(
            makeEvent(
              'ERROR',
              nextState.latest?.device_id ?? 'ESP32-C3',
              'ESP32-C3 device OFFLINE',
              'Perangkat ESP32-C3 OFFLINE',
              'No telemetry packets received past timeout threshold. Retaining last recorded values.',
              'Tidak ada paket telemetri melewati batas timeout. Mempertahankan data terakhir.'
            )
          );
        }
      }
      setHardwareState(nextState);
    },
    [pushHardwareEvent]
  );

  // Initial & manual REST fetch from Express + SQLite backend
  const refreshHardware = React.useCallback(async () => {
    setIsLoadingHardware(true);
    try {
      const [latestRes, historyRes] = await Promise.all([
        fetchLatestHardwareState(),
        fetchHardwareHistory('all', MAX_CLIENT_HISTORY),
      ]);
      applyHardwareStateTransition(latestRes);
      setHardwareHistory(historyRes.records);
      setBackendConnected(true);
      setBackendError(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach telemetry backend API';
      setBackendConnected(false);
      setBackendError(msg);
    } finally {
      setIsLoadingHardware(false);
    }
  }, [applyHardwareStateTransition]);

  // Mount: Load persisted SQLite history and subscribe to real-time SSE stream
  React.useEffect(() => {
    void refreshHardware();

    const unsubscribe = subscribeHardwareStream({
      onOpen: () => {
        setBackendConnected(true);
        setBackendError(null);
      },
      onSnapshot: (state) => {
        setBackendConnected(true);
        setBackendError(null);
        applyHardwareStateTransition(state);
      },
      onTelemetry: ({ record, state }) => {
        setBackendConnected(true);
        setBackendError(null);
        applyHardwareStateTransition(state);
        setHardwareHistory((prev) => appendUniqueRecord(prev, record));

        if (record.sensors.ina219 === 'ERROR') {
          pushHardwareEvent(
            makeEvent(
              'ERROR',
              record.device_id,
              'INA219 sensor failure detected',
              'Gangguan sensor INA219 terdeteksi',
              'ESP32-C3 reported INA219 ERROR. Generator measurements marked unavailable.',
              'ESP32-C3 melaporkan status INA219 ERROR. Nilai generator ditandai tidak tersedia.',
              record.timestamp
            )
          );
        } else if (record.gps.status === 'ERROR') {
          pushHardwareEvent(
            makeEvent(
              'ERROR',
              record.device_id,
              'GPS UART module error',
              'Gangguan modul UART GPS',
              'ESP32-C3 reported GPS ERROR status.',
              'ESP32-C3 melaporkan status GPS ERROR.',
              record.timestamp
            )
          );
        } else if (record.gps.status === 'NO FIX') {
          pushHardwareEvent(
            makeEvent(
              'WARNING',
              record.device_id,
              'GPS has NO FIX',
              'GPS belum memperoleh FIX',
              `GPS active with ${record.gps.satellites ?? 0} satellites; coordinates unavailable.`,
              `GPS aktif dengan ${record.gps.satellites ?? 0} satelit; koordinat terkini belum tersedia.`,
              record.timestamp
            )
          );
        }
      },
      onStatus: (state) => {
        applyHardwareStateTransition(state);
      },
      onError: () => {
        setBackendConnected(false);
        setBackendError('SSE stream interrupted — attempting automatic reconnect');
      },
    });

    return () => {
      unsubscribe();
    };
  }, [refreshHardware, applyHardwareStateTransition, pushHardwareEvent]);

  // Isolated DEMO interval (ONLY runs when in DEMO mode and scenario !== OFFLINE)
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
          'Applies strictly to isolated DEMO view without touching hardware SQLite records.',
          'Hanya berlaku pada tampilan MODE DEMO tanpa memengaruhi database hardware SQLite.'
        )
      );
    },
    [pushDemoEvent]
  );

  // Derived active-mode view values (100% isolated — HARDWARE never falls back to DEMO!)
  const isHardware = mode === 'HARDWARE';

  const activeLatest: TelemetryRecord | null = isHardware
    ? hardwareState?.latest ?? (hardwareHistory.length > 0 ? hardwareHistory[hardwareHistory.length - 1] : null)
    : demoHistory.length > 0
      ? demoHistory[demoHistory.length - 1]
      : null;

  const activeHistory: TelemetryRecord[] = isHardware ? hardwareHistory : demoHistory;

  const activeEsp32Status: Esp32ConnectionStatus = isHardware
    ? hardwareState?.esp32_status ?? 'UNKNOWN'
    : demoScenario === 'OFFLINE'
      ? 'OFFLINE'
      : 'ONLINE';

  const activeSystemStatus: SystemHealthStatus = isHardware
    ? hardwareState?.system_status ?? 'UNKNOWN'
    : demoScenario === 'OFFLINE'
      ? 'OFFLINE'
      : activeLatest?.system_status ?? 'UNKNOWN';

  const activeLastValidGps: LastValidGps | null = isHardware
    ? hardwareState?.last_valid_gps ?? extractLastValidGps(hardwareHistory)
    : extractLastValidGps(demoHistory);

  const activeDeviceId = activeLatest?.device_id ?? (isHardware ? 'ESP32-HA-PLTB-01' : 'ESP32-HA-PLTB-01 (DEMO)');
  const activeTotalRecords = isHardware ? hardwareState?.total_records ?? hardwareHistory.length : demoHistory.length;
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
      deviceId: activeDeviceId,
      esp32Status: activeEsp32Status,
      systemStatus: activeSystemStatus,
      latest: activeLatest,
      lastValidGps: activeLastValidGps,
      history: activeHistory,
      totalRecords: activeTotalRecords,
      offlineTimeoutMs: hardwareState?.offline_timeout_ms ?? 15000,
      getHistoryForRange,
      backendConnected,
      backendError,
      isLoadingHardware,
      refreshHardware,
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
      activeDeviceId,
      activeEsp32Status,
      activeSystemStatus,
      activeLatest,
      activeLastValidGps,
      activeHistory,
      activeTotalRecords,
      hardwareState?.offline_timeout_ms,
      getHistoryForRange,
      backendConnected,
      backendError,
      isLoadingHardware,
      refreshHardware,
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
