# HAYANAKA AEROTECH — PLTB Real-Time Monitoring System (ESP32-C3 SuperMini)

Real-time IoT monitoring platform for a small-scale wind turbine (*Pembangkit Listrik Tenaga Bayu* / PLTB) built for **ESP32-C3 SuperMini** with **INA219** (generator voltage, current, power) and **UART GPS** (latitude, longitude, satellites, FIX status).

---

## 1. System Architecture

```text
ESP32-C3 SuperMini (INA219 + UART GPS)
        │  Wi-Fi HTTP POST /api/telemetry (JSON every 3–5 s)
        ▼
Express REST API + SSE Server (server/index.mjs, port 3001)
        ├── Strict payload validation (server/validation.mjs)
        ├── SQLite3 persistent storage (server/data/telemetry.sqlite)
        └── Server-Sent Events (/api/telemetry/stream) + Offline Watchdog
        ▼
HAYANAKA AEROTECH Frontend (React + Vite + TypeScript)
        ├── Ringkasan (/)           — ESP32/INA219/GPS status, 3 Generator KPIs, Historical Data table + CSV
        ├── Monitoring Energi (/energy) — 3 real-time Generator charts (V, A, W) + Latest/Avg/Min/Max stats
        └── Pelacakan GPS (/gps)    — Live coordinates, satellites, FIX status & Leaflet OpenStreetMap
```

---

## 2. REST API & Real-Time Stream Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health check, SQLite record count, and ESP32 online/offline state |
| `POST` | `/api/telemetry` | Receives and validates ESP32-C3 JSON payload, persists to SQLite (deduped by `device_id + timestamp`), broadcasts SSE |
| `GET` | `/api/telemetry/latest` | Returns latest hardware record, ESP32 connection status (`ONLINE`/`OFFLINE`/`UNKNOWN`), system status, and last valid GPS fix |
| `GET` | `/api/telemetry/history` | Returns persisted records (`?range=15m\|1h\|6h\|24h\|all&from=&to=&device_id=&limit=`) |
| `GET` | `/api/telemetry/stream` | Real-time SSE stream (`snapshot`, `telemetry`, `status` watchdog events) |

### Telemetry JSON Contract (`POST /api/telemetry`)

```json
{
  "device_id": "ESP32-HA-PLTB-01",
  "timestamp": "2026-12-17T11:01:53+07:00",
  "generator": {
    "voltage": 12.45,
    "current": 0.350,
    "power": 4.358
  },
  "gps": {
    "latitude": -6.200000,
    "longitude": 106.816666,
    "satellites": 8,
    "status": "FIX"
  },
  "sensors": {
    "ina219": "ACTIVE",
    "gps": "ACTIVE"
  }
}
```

> Unavailable/error readings MUST be sent as `null` (never `0`) so the backend and frontend honestly mark them `N/A` / `ERROR`.

---

## 3. SQLite Database Schema (`server/data/telemetry.sqlite`)

Table `telemetry`:
- `id` (`INTEGER PRIMARY KEY AUTOINCREMENT`)
- `device_id` (`TEXT NOT NULL`)
- `timestamp` (`TEXT NOT NULL`) & `timestamp_ms` (`INTEGER NOT NULL`)
- `received_at` (`TEXT NOT NULL`) & `received_at_ms` (`INTEGER NOT NULL`)
- `generator_voltage`, `generator_current`, `generator_power` (`REAL`, nullable)
- `power_consistency_warning` (`INTEGER NOT NULL DEFAULT 0`)
- `gps_latitude`, `gps_longitude` (`REAL`, nullable)
- `gps_satellites` (`INTEGER`, nullable)
- `gps_status` (`TEXT NOT NULL`: `FIX` | `NO FIX` | `ERROR` | `UNKNOWN`)
- `ina219_status`, `gps_sensor_status` (`TEXT NOT NULL`: `ACTIVE` | `ERROR` | `UNKNOWN`)
- `device_connection_status` (`TEXT NOT NULL`: `ONLINE` | `OFFLINE` | `UNKNOWN`)
- `system_status` (`TEXT NOT NULL`: `NORMAL` | `WARNING` | `ERROR` | `OFFLINE` | `UNKNOWN`)
- Constraint: `UNIQUE(device_id, timestamp)` to prevent duplicate rows on HTTP retries
- Indexes: `idx_telemetry_timestamp`, `idx_telemetry_device_time`

---

## 4. ESP32-C3 SuperMini Firmware

Firmware sketch: `firmware/esp32c3_pltb_telemetry/esp32c3_pltb_telemetry.ino`

Before flashing in Arduino IDE, update the configuration block at the top of the sketch:
- `WIFI_SSID` and `WIFI_PASSWORD`
- `SERVER_TELEMETRY_URL` (e.g. `http://<IP_LAN_SERVER>:3001/api/telemetry`)
- `I2C_SDA_PIN`, `I2C_SCL_PIN` (INA219 I2C pins matching your ESP32-C3 wiring)
- `GPS_RX_PIN`, `GPS_TX_PIN`, `GPS_BAUD` (UART GPS pins matching your wiring)

Required Arduino libraries: `Adafruit INA219`, `TinyGPSPlus`, `WiFi`, `HTTPClient`.

---

## 5. Running Locally

Install dependencies:
```bash
npm install
```

Terminal 1 — Start Backend API + SQLite + SSE server (port `3001`):
```bash
npm run dev:server
```
Optional environment variables:
- `PORT=3001`
- `OFFLINE_TIMEOUT_MS=15000` (time without new ESP32 packets before status switches to `OFFLINE`)

Terminal 2 — Start Frontend Vite dev server (proxies `/api/*` to `http://localhost:3001`):
```bash
npm run dev
```

Typecheck & production build:
```bash
npm run typecheck
npm run build
```

---

## 6. Mode Isolation & Scope Honesty

- **MODE HARDWARE** (default): Reads strictly from the Express + SQLite backend. Never falls back to simulated numbers when ESP32 is offline — displays `OFFLINE` + `DATA TERAKHIR`.
- **MODE DEMO**: Strictly isolated in-memory simulator for UI testing, labeled `MODE DEMO`, never written to or mixed with the hardware SQLite database.
- **Measured Scope**: Only the 8 actual ESP32-C3 parameters (Generator V, A, W; GPS Lat, Lng, Satellites, Status; INA219 Status) are reported as hardware telemetry. Battery bank SOC/voltage/temperature and cumulative kWh are not fabricated.
