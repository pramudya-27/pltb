/*
 * ============================================================================
 * HAYANAKA AEROTECH — MONITORING SISTEM PLTB (ESP32-C3 SUPERMINI)
 * ============================================================================
 * Fitur:
 *  - Pembacaan INA219 (Tegangan V, Arus A, Daya W) + deteksi status sensor
 *  - Pembacaan UART GPS (Latitude, Longitude, Satelit, Status FIX / NO FIX)
 *  - Output Serial Monitor terstruktur sesuai format eksisting + [4] KONEKSI SERVER
 *  - Pengiriman payload JSON via Wi-Fi HTTP POST ke Backend REST API
 *  - Auto-reconnect Wi-Fi, HTTP timeout, validasi respons server, dan retry aman
 *  - Tidak pernah mengirim angka 0 palsu saat sensor error / GPS belum FIX (mengirim null)
 *
 * Library Arduino yang dibutuhkan:
 *  1. Adafruit INA219 (by Adafruit)
 *  2. TinyGPSPlus (by Mikal Hart)
 *  3. Built-in ESP32 Arduino Core: Wire.h, WiFi.h, HTTPClient.h, time.h
 * ============================================================================
 */

#include <Wire.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <time.h>
#include <Adafruit_INA219.h>
#include <TinyGPSPlus.h>

// ============================================================================
// KONFIGURASI YANG WAJIB DISESUAIKAN DENGAN PERANGKAT & JARINGAN ANDA
// ============================================================================
const char* WIFI_SSID     = "ISI_NAMA_WIFI_ANDA";         // TODO: Ganti SSID Wi-Fi
const char* WIFI_PASSWORD = "ISI_PASSWORD_WIFI_ANDA";     // TODO: Ganti Password Wi-Fi

// Ganti IP dengan IP lokal komputer/server yang menjalankan Backend API (port 3001)
// Cek di Windows via PowerShell: ipconfig (lihat IPv4 Address Wi-Fi/LAN)
const char* SERVER_URL    = "http://192.168.1.100:3001/api/telemetry"; // TODO: Ganti IP server
const char* DEVICE_ID     = "ESP32-HA-PLTB-01";

// Pin ESP32-C3 SuperMini — SESUAIKAN dengan wiring fisik Anda jika berbeda
constexpr int I2C_SDA_PIN = 8;
constexpr int I2C_SCL_PIN = 9;
constexpr int GPS_RX_PIN  = 20;   // Terhubung ke TX modul GPS
constexpr int GPS_TX_PIN  = 21;   // Terhubung ke RX modul GPS
constexpr uint32_t GPS_BAUD = 9600;

// Interval pengiriman & parameter komunikasi
constexpr unsigned long SEND_INTERVAL_MS    = 4000;  // 3000 - 5000 ms (default 4 detik)
constexpr uint16_t HTTP_TIMEOUT_MS          = 5000;
constexpr uint8_t MAX_HTTP_RETRIES          = 2;
constexpr unsigned long RETRY_DELAY_MS      = 1200;
constexpr unsigned long WIFI_RETRY_MS       = 10000;
constexpr unsigned long GPS_NO_DATA_TIMEOUT = 10000; // 10 detik tanpa byte UART -> GPS ERROR

// NTP untuk timestamp ISO-8601 WIB (+07:00)
const char* NTP_SERVER = "pool.ntp.org";
constexpr long GMT_OFFSET_SEC = 7 * 3600;
constexpr int DAYLIGHT_OFFSET_SEC = 0;

// ============================================================================
// OBJEK SENSOR & STATE GLOBAL
// ============================================================================
Adafruit_INA219 ina219;
TinyGPSPlus gps;
HardwareSerial gpsSerial(1);

bool ina219Detected = false;
unsigned long lastSendAttemptMs = 0;
unsigned long lastWifiReconnectMs = 0;
unsigned long lastGpsByteMs = 0;
bool ntpSynced = false;

// ============================================================================
// UTILITAS WAKTU ISO-8601
// ============================================================================
String getIsoTimestamp() {
  struct tm timeinfo;
  if (getLocalTime(&timeinfo, 100)) {
    ntpSynced = true;
    char buf[32];
    strftime(buf, sizeof(buf), "%Y-%m-%dT%H:%M:%S+07:00", &timeinfo);
    return String(buf);
  }
  // Jika NTP belum sinkron, kirim string kosong agar server mengisi waktu penerimaan yang akurat
  return "";
}

// ============================================================================
// KONEKSI & PEMULIHAN WI-FI
// ============================================================================
void connectWiFiInitial() {
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.print("Menghubungkan WiFi");
  unsigned long startAttempt = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startAttempt < 10000) {
    delay(300);
    Serial.print(".");
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("[OK] WIFI TERHUBUNG — IP: ");
    Serial.println(WiFi.localIP());
    configTime(GMT_OFFSET_SEC, DAYLIGHT_OFFSET_SEC, NTP_SERVER);
  } else {
    Serial.println("[WARN] WIFI BELUM TERHUBUNG (akan dicoba ulang otomatis)");
  }
}

void ensureWiFiConnected() {
  if (WiFi.status() == WL_CONNECTED) {
    if (!ntpSynced) {
      configTime(GMT_OFFSET_SEC, DAYLIGHT_OFFSET_SEC, NTP_SERVER);
    }
    return;
  }
  unsigned long now = millis();
  if (now - lastWifiReconnectMs >= WIFI_RETRY_MS) {
    lastWifiReconnectMs = now;
    WiFi.disconnect();
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  }
}

// ============================================================================
// PEMBACAAN UART GPS SECARA KONTINU
// ============================================================================
void feedGpsStream() {
  while (gpsSerial.available() > 0) {
    char c = static_cast<char>(gpsSerial.read());
    gps.encode(c);
    lastGpsByteMs = millis();
  }
}

// ============================================================================
// PENGIRIMAN HTTP POST DENGAN TIMEOUT, VALIDASI RESPONS, & RETRY
// ============================================================================
bool sendTelemetryToServer(const String& payload, int& outHttpCode) {
  outHttpCode = -1;
  if (WiFi.status() != WL_CONNECTED) {
    return false;
  }

  for (uint8_t attempt = 0; attempt <= MAX_HTTP_RETRIES; attempt++) {
    HTTPClient http;
    http.setTimeout(HTTP_TIMEOUT_MS);
    http.setConnectTimeout(HTTP_TIMEOUT_MS);

    if (!http.begin(SERVER_URL)) {
      outHttpCode = -2;
    } else {
      http.addHeader("Content-Type", "application/json");
      int code = http.POST(payload);
      outHttpCode = code;

      if (code == 200 || code == 201) {
        String responseBody = http.getString();
        http.end();
        // Validasi respons JSON dari backend benar-benar menyatakan "ok":true
        if (responseBody.indexOf("\"ok\":true") >= 0) {
          return true;
        }
        return false;
      }
      http.end();
    }

    if (attempt < MAX_HTTP_RETRIES) {
      unsigned long waitStart = millis();
      while (millis() - waitStart < RETRY_DELAY_MS) {
        feedGpsStream();
        delay(20);
      }
    }
  }

  return false;
}

// ============================================================================
// SETUP
// ============================================================================
void setup() {
  Serial.begin(115200);
  delay(800);

  Serial.println("==================================");
  Serial.println("MONITORING SISTEM PLTB");
  Serial.println("ESP32-C3 SUPERMINI");
  Serial.println("==================================");

  Serial.println("Memeriksa INA219...");
  Wire.begin(I2C_SDA_PIN, I2C_SCL_PIN);
  if (ina219.begin()) {
    ina219Detected = true;
    Serial.println("[OK] INA219 TERDETEKSI");
  } else {
    ina219Detected = false;
    Serial.println("[ERROR] INA219 TIDAK TERDETEKSI");
  }

  gpsSerial.begin(GPS_BAUD, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
  lastGpsByteMs = millis();
  Serial.println("[OK] UART GPS DIINISIALISASI");

  connectWiFiInitial();

  Serial.println("==================================");
  Serial.println("Monitoring dimulai...");
  Serial.println();
}

// ============================================================================
// LOOP UTAMA
// ============================================================================
void loop() {
  feedGpsStream();
  ensureWiFiConnected();

  unsigned long now = millis();
  if (now - lastSendAttemptMs < SEND_INTERVAL_MS) {
    delay(10);
    return;
  }
  lastSendAttemptMs = now;

  // --- [1] Pembacaan INA219 ---
  bool inaValid = false;
  float voltageV = 0.0f;
  float currentA = 0.0f;
  float powerW = 0.0f;

  // Cek ulang deteksi I2C bila sebelumnya gagal
  if (!ina219Detected) {
    ina219Detected = ina219.begin();
  }

  if (ina219Detected) {
    // Verifikasi perangkat I2C masih merespons di alamat 0x40
    Wire.beginTransmission(0x40);
    bool i2cAck = (Wire.endTransmission() == 0);
    if (i2cAck) {
      float busV = ina219.getBusVoltage_V();
      float currentmA = ina219.getCurrent_mA();
      float powermW = ina219.getPower_mW();

      if (!isnan(busV) && !isnan(currentmA) && !isnan(powermW)) {
        voltageV = busV;
        currentA = currentmA / 1000.0f;
        powerW   = powermW / 1000.0f;
        inaValid = true;
      }
    } else {
      ina219Detected = false;
    }
  }

  // --- [2] Pembacaan GPS ---
  bool gpsUartActive = (gps.charsProcessed() > 0) && (now - lastGpsByteMs < GPS_NO_DATA_TIMEOUT);
  bool gpsHasFix     = gpsUartActive && gps.location.isValid() && (gps.location.age() < 5000);
  bool gpsHasSat     = gpsUartActive && gps.satellites.isValid();

  String gpsStatusStr = "NO FIX";
  String gpsSensorStr = "ACTIVE";
  if (!gpsUartActive) {
    gpsStatusStr = "ERROR";
    gpsSensorStr = "ERROR";
  } else if (gpsHasFix) {
    gpsStatusStr = "FIX";
    gpsSensorStr = "ACTIVE";
  }

  String inaStatusStr = inaValid ? "ACTIVE" : "ERROR";

  // --- [3] Bentuk Payload JSON (Gunakan null jika sensor gagal / belum FIX) ---
  String isoTs = getIsoTimestamp();
  String json = "{";
  json += "\"device_id\":\"" + String(DEVICE_ID) + "\",";
  if (isoTs.length() > 0) {
    json += "\"timestamp\":\"" + isoTs + "\",";
  }

  json += "\"generator\":{";
  if (inaValid) {
    json += "\"voltage\":" + String(voltageV, 2) + ",";
    json += "\"current\":" + String(currentA, 3) + ",";
    json += "\"power\":" + String(powerW, 3);
  } else {
    json += "\"voltage\":null,\"current\":null,\"power\":null";
  }
  json += "},";

  json += "\"gps\":{";
  if (gpsHasFix) {
    json += "\"latitude\":" + String(gps.location.lat(), 6) + ",";
    json += "\"longitude\":" + String(gps.location.lng(), 6) + ",";
  } else {
    json += "\"latitude\":null,\"longitude\":null,";
  }
  if (gpsHasSat) {
    json += "\"satellites\":" + String(gps.satellites.value()) + ",";
  } else {
    json += "\"satellites\":null,";
  }
  json += "\"status\":\"" + gpsStatusStr + "\"";
  json += "},";

  json += "\"sensors\":{";
  json += "\"ina219\":\"" + inaStatusStr + "\",";
  json += "\"gps\":\"" + gpsSensorStr + "\"";
  json += "}}";

  // --- [4] Kirim ke Backend API ---
  int httpCode = -1;
  bool wifiConnected = (WiFi.status() == WL_CONNECTED);
  bool serverSent = sendTelemetryToServer(json, httpCode);

  // --- [5] Output Serial Monitor Terstruktur ---
  Serial.println("========== MONITORING PLTB ==========");
  Serial.println();
  Serial.println("[1] DATA GENERATOR");
  if (inaValid) {
    Serial.printf("Tegangan : %.2f V\n", voltageV);
    Serial.printf("Arus     : %.3f A\n", currentA);
    Serial.printf("Daya     : %.3f W\n", powerW);
  } else {
    Serial.println("Tegangan : ERROR (INA219 gagal dibaca)");
    Serial.println("Arus     : ERROR");
    Serial.println("Daya     : ERROR");
  }

  Serial.println();
  Serial.println("[2] DATA GPS");
  if (gpsHasFix) {
    Serial.printf("Latitude   : %.6f\n", gps.location.lat());
    Serial.printf("Longitude  : %.6f\n", gps.location.lng());
  } else {
    Serial.println("Latitude   : TIDAK TERSEDIA");
    Serial.println("Longitude  : TIDAK TERSEDIA");
  }
  if (gpsHasSat) {
    Serial.printf("Satelit    : %lu\n", static_cast<unsigned long>(gps.satellites.value()));
  } else {
    Serial.println("Satelit    : 0");
  }
  Serial.println("Status GPS : " + gpsStatusStr);

  Serial.println();
  Serial.println("[3] STATUS SISTEM");
  Serial.println(String("INA219 : ") + (inaValid ? "AKTIF" : "ERROR"));
  Serial.println(String("GPS    : ") + (gpsUartActive ? "AKTIF" : "ERROR"));

  Serial.println();
  Serial.println("[4] KONEKSI SERVER");
  Serial.println(String("WiFi   : ") + (wifiConnected ? "TERHUBUNG" : "TERPUTUS"));
  if (serverSent) {
    Serial.println("Server : TERKIRIM");
  } else if (!wifiConnected) {
    Serial.println("Server : GAGAL (WiFi terputus)");
  } else {
    Serial.printf("Server : GAGAL (HTTP %d)\n", httpCode);
  }

  Serial.println();
  Serial.println("=====================================");
  Serial.println();
}
