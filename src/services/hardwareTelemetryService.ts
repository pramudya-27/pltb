import type { BackendDeviceState, TelemetryRecord, TimeRange } from '@/types/telemetry';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export interface HistoryResponse {
  ok: boolean;
  range: string;
  count: number;
  esp32_status: BackendDeviceState['esp32_status'];
  system_status: BackendDeviceState['system_status'];
  records: TelemetryRecord[];
}

export async function fetchLatestHardwareState(): Promise<BackendDeviceState> {
  const res = await fetch(apiUrl('/api/telemetry/latest'), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Backend HTTP ${res.status}`);
  }
  return (await res.json()) as BackendDeviceState;
}

export async function fetchHardwareHistory(range: TimeRange | 'all' = 'all', limit = 2000): Promise<HistoryResponse> {
  const params = new URLSearchParams({ range, limit: String(limit) });
  const res = await fetch(apiUrl(`/api/telemetry/history?${params.toString()}`), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Backend HTTP ${res.status}`);
  }
  return (await res.json()) as HistoryResponse;
}

export interface TelemetryStreamCallbacks {
  onSnapshot: (state: BackendDeviceState) => void;
  onTelemetry: (payload: { record: TelemetryRecord; state: BackendDeviceState }) => void;
  onStatus: (state: BackendDeviceState) => void;
  onOpen: () => void;
  onError: () => void;
}

/**
 * Opens a real-time Server-Sent Events (SSE) subscription to the backend API.
 * Browser EventSource handles clean automatic reconnection if the server restarts.
 */
export function subscribeHardwareStream(callbacks: TelemetryStreamCallbacks): () => void {
  const es = new EventSource(apiUrl('/api/telemetry/stream'));

  es.onopen = () => {
    callbacks.onOpen();
  };

  es.addEventListener('snapshot', (event: MessageEvent<string>) => {
    try {
      const parsed = JSON.parse(event.data) as BackendDeviceState;
      callbacks.onSnapshot(parsed);
    } catch {
      // Ignore malformed frame
    }
  });

  es.addEventListener('telemetry', (event: MessageEvent<string>) => {
    try {
      const parsed = JSON.parse(event.data) as { record: TelemetryRecord; state: BackendDeviceState };
      callbacks.onTelemetry(parsed);
    } catch {
      // Ignore malformed frame
    }
  });

  es.addEventListener('status', (event: MessageEvent<string>) => {
    try {
      const parsed = JSON.parse(event.data) as BackendDeviceState;
      callbacks.onStatus(parsed);
    } catch {
      // Ignore malformed frame
    }
  });

  es.onerror = () => {
    callbacks.onError();
  };

  return () => {
    es.close();
  };
}
