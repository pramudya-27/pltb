/*
 * ============================================================================
 * HAYANAKA AEROTECH — MONITORING SISTEM PLTB (ESP32-C3 SUPERMINI - MQTT TLS)
 * ============================================================================
 * Mengirim data INA219 + UART GPS ke broker MQTT over TLS (broker.mqtty.com:8883)
 * agar tampil realtime di React Dashboard (wss://broker.mqtty.com:8884/mqtt)
 * dan dapat disimpan historinya oleh server bridge ke Supabase PostgreSQL.
 *
 * Library Arduino yang dibutuhkan:
 *  1. Adafruit INA219 (by Adafruit)
 *  2. TinyGPSPlus (by Mikal Hart)
 *  3. PubSubClient (by Nick O'Leary)
 *  4. Built-in ESP32 Core: Wire.h, WiFi.h, WiFiClientSecure.h, time.h
 * ============================================================================
 */

#include <Wire.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <time.h>
#include <Adafruit_INA219.h>
#include <TinyGPSPlus.h>

// ============================================================================
// KONFIGURASI WI-FI, BROKER MQTT & PIN (SESUAIKAN)
// ============================================================================
const char* WIFI_SSID     = "ISI_NAMA_WIFI_ANDA";
const char* WIFI_PASSWORD = "ISI_PASSWORD_WIFI_ANDA";

const char* MQTT_HOST     = "broker.mqtty.com";
const uint16_t MQTT_PORT  = 8883; // MQTT over TLS
const char* MQTT_USER     = "";   // Isi jika broker mewajibkan username
const char* MQTT_PASS     = "";   // Isi jika broker mewajibkan password
const char* MQTT_TOPIC    = "hayanaka/pltb/ESP32-HA-PLTB-01/telemetry";
const char* DEVICE_ID     = "ESP32-HA-PLTB-01";

constexpr int I2C_SDA_PIN = 8;
constexpr int I2C_SCL_PIN = 9;
constexpr int GPS_RX_PIN  = 20;
constexpr int GPS_TX_PIN  = 21;
constexpr uint32_t GPS_BAUD = 9600;

constexpr unsigned long SEND_INTERVAL_MS    = 4000;
constexpr unsigned long GPS_NO_DATA_TIMEOUT = 10000;

const char* NTP_SERVER = "pool.ntp.org";
constexpr long GMT_OFFSET_SEC = 7 * 3600;

Adafruit_INA219 ina219;
TinyGPSPlus gps;
HardwareSerial gpsSerial(1);
WiFiClientSecure secureClient;
PubSubClient mqttClient(secureClient);

bool ina219Detected = false;
unsigned long lastSendMs = 0;
unsigned long lastGpsByteMs = 0;
unsigned long lastMqttAttemptMs = 0;

String getIsoTimestamp() {
  struct tm timeinfo;
  if (getLocalTime(&timeinfo, 100)) {
    char buf[32];
    strftime(buf, sizeof(buf), "%Y-%m-%dT%H:%M:%S+07:00", &timeinfo);
    return String(buf);
  }
  return "";
}

void feedGpsStream() {
  while (gpsSerial.available() > 0) {
    gps.encode(static_cast<char>(gpsSerial.read()));
    lastGpsByteMs = millis();
  }
}

void ensureMqttConnected() {
  if (WiFi.status() != WL_CONNECTED || mqttClient.connected()) return;
  unsigned long now = millis();
  if (now - lastMqttAttemptMs < 4000) return;
  lastMqttAttemptMs = now;

  String clientId = String(DEVICE_ID) + "-" + String(static_cast<uint32_t>(ESP.getEfuseMac()), HEX);
  if (strlen(MQTT_USER) > 0) {
    mqttClient.connect(clientId.c_str(), MQTT_USER, MQTT_PASS);
  } else {
    mqttClient.connect(clientId.c_str());
  }
}

void setup() {
  Serial.begin(115200);
  delay(800);

  Wire.begin(I2C_SDA_PIN, I2C_SCL_PIN);
  ina219Detected = ina219.begin();
  gpsSerial.begin(GPS_BAUD, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
  lastGpsByteMs = millis();

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  configTime(GMT_OFFSET_SEC, 0, NTP_SERVER);

  // Gunakan setCACert(...) untuk produksi dengan root CA terpercaya bila tersedia
  secureClient.setInsecure();
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setBufferSize(512);
}

void loop() {
  feedGpsStream();
  ensureMqttConnected();
  mqttClient.loop();

  unsigned long now = millis();
  if (now - lastSendMs < SEND_INTERVAL_MS) {
    delay(10);
    return;
  }
  lastSendMs = now;

  if (!ina219Detected) {
    ina219Detected = ina219.begin();
  }

  bool inaValid = false;
  float voltageV = 0.0f;
  float currentA = 0.0f;
  float powerW = 0.0f;

  if (ina219Detected) {
    Wire.beginTransmission(0x40);
    if (Wire.endTransmission() == 0) {
      float v = ina219.getBusVoltage_V();
      float i = ina219.getCurrent_mA() / 1000.0f;
      float p = ina219.getPower_mW() / 1000.0f;
      if (!isnan(v) && !isnan(i) && !isnan(p)) {
        voltageV = v;
        currentA = i;
        powerW = p;
        inaValid = true;
      }
    } else {
      ina219Detected = false;
    }
  }

  bool gpsUartActive = (gps.charsProcessed() > 0) && (now - lastGpsByteMs < GPS_NO_DATA_TIMEOUT);
  bool gpsHasFix = gpsUartActive && gps.location.isValid() && (gps.location.age() < 5000);
  bool gpsHasSat = gpsUartActive && gps.satellites.isValid();

  String gpsStatus = !gpsUartActive ? "ERROR" : (gpsHasFix ? "FIX" : "NO FIX");
  String gpsSensor = gpsUartActive ? "ACTIVE" : "ERROR";
  String inaStatus = inaValid ? "ACTIVE" : "ERROR";

  String isoTs = getIsoTimestamp();
  String json = "{";
  json += "\"device_id\":\"" + String(DEVICE_ID) + "\",";
  if (isoTs.length() > 0) {
    json += "\"timestamp\":\"" + isoTs + "\",";
  }
  json += "\"generator\":";
  if (inaValid) {
    json += "{\"voltage\":" + String(voltageV, 2) + ",\"current\":" + String(currentA, 3) + ",\"power\":" + String(powerW, 3) + "},";
  } else {
    json += "{\"voltage\":null,\"current\":null,\"power\":null},";
  }
  json += "\"gps\":{";
  json += gpsHasFix
    ? ("\"latitude\":" + String(gps.location.lat(), 6) + ",\"longitude\":" + String(gps.location.lng(), 6) + ",")
    : "\"latitude\":null,\"longitude\":null,";
  json += gpsHasSat ? ("\"satellites\":" + String(gps.satellites.value()) + ",") : "\"satellites\":null,";
  json += "\"status\":\"" + gpsStatus + "\"},";
  json += "\"sensors\":{\"ina219\":\"" + inaStatus + "\",\"gps\":\"" + gpsSensor + "\"}}";

  bool published = mqttClient.connected() && mqttClient.publish(MQTT_TOPIC, json.c_str());
  Serial.println(published ? "[MQTT] TERKIRIM" : "[MQTT] GAGAL TERKIRIM");
}
