# HAYANAKA AEROTECH — PLTB Monitoring System (React + Supabase + MQTT)

Dashboard monitoring Pembangkit Listrik Tenaga Bayu (PLTB) skala kecil berbasis **React + Vite + TypeScript**, menggunakan **MQTT** (`wss://broker.mqtty.com:8884/mqtt`) untuk komunikasi realtime dari **ESP32-C3 SuperMini** (sensor INA219 + UART GPS) dan **Supabase** (Auth, PostgreSQL, Row Level Security, dan Edge Functions) untuk autentikasi, manajemen peran Admin/User, dan arsip Historical Data.

---

## 1. Arsitektur Sistem

```text
ESP32-C3 SuperMini (INA219 + UART GPS)
        │  MQTT over TLS (broker.mqtty.com:8883)
        ▼
MQTT Broker (broker.mqtty.com)
        ├── WebSocket TLS (wss://broker.mqtty.com:8884/mqtt) ──▶ React Dashboard (Realtime Overview, Energi, GPS)
        └── Server Bridge (server/supabaseIngest.mjs / Edge Function ingest-telemetry) ──▶ Supabase PostgreSQL
```

- **Monitoring Realtime (`Overview`, `Monitoring Energi`, `Pelacakan GPS`)**: Mengonsumsi MQTT secara langsung sehingga tetap berjalan meskipun koneksi database sedang terputus.
- **Autentikasi & Hak Akses**:
  - **User**: Akses `Overview`, `Monitoring Energi` (realtime), dan `Pelacakan GPS` (realtime). Tidak dapat mengakses `Historical Data` atau `User Management` (terlindung di route guard dan PostgreSQL RLS).
  - **Admin**: Akses penuh termasuk `Data Historis` (`/history`) dan `Manajemen Pengguna` (`/users`).

---

## 2. Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env` (file `.env` terabaikan oleh `.gitignore`):

```env
VITE_SUPABASE_URL=https://ojfvvprkdesmxwsiptmm.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_uAfIFJXfeuLa-4TUNJbKlw_gRu1sj2v
VITE_MQTT_BROKER_URL=wss://broker.mqtty.com:8884/mqtt
VITE_MQTT_TOPIC=hayanaka/pltb/ESP32-HA-PLTB-01/telemetry
```

> **Keamanan**: Jangan pernah meletakkan `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PROVISION_SECRET`, `DEVICE_INGEST_SECRET`, atau password default di `.env` dengan prefix `VITE_`.

---

## 3. Setup Supabase Database & Edge Functions

1. Jalankan SQL migration [20261218000001_pltb_auth_roles_history.sql](file:///f:/laragon/www/pltb/supabase/migrations/20261218000001_pltb_auth_roles_history.sql) di **Supabase Dashboard → SQL Editor**.
2. Deploy 3 Edge Functions dari folder `supabase/functions/`:
   - `provision-default-admin`
   - `admin-manage-users`
   - `ingest-telemetry`
3. Set server-side secrets pada Supabase Edge Functions (`ADMIN_PROVISION_SECRET`, `DEFAULT_ADMIN_EMAIL`, `DEFAULT_ADMIN_PASSWORD`, `DEVICE_INGEST_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`).

---

## 4. Menjalankan Proyek Secara Lokal

```bash
# Instal dependensi
npm install

# Jalankan frontend Vite (MQTT realtime & Supabase Auth/DB)
npm run dev

# (Opsional) Jalankan server bridge MQTT -> Supabase PostgreSQL
npm run dev:server

# Pemeriksaan TypeScript & production build
npm run typecheck
npm run build
```
