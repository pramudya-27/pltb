export type Language = 'id' | 'en';

export interface Translations {
  appTitle: string;
  documentTitle: string;
  brandTitle: string;
  status: {
    ONLINE: string;
    OFFLINE: string;
    UNKNOWN: string;
    ACTIVE: string;
    ERROR: string;
    FIX: string;
    'NO FIX': string;
    NORMAL: string;
    WARNING: string;
    HARDWARE: string;
    DEMO: string;
    LAST_DATA: string;
    INFO: string;
  };
  scenarios: {
    NORMAL: string;
    INA219_ERROR: string;
    GPS_NO_FIX: string;
    OFFLINE: string;
  };
  nav: {
    hmiModules: string;
    collapseSidebar: string;
    expandSidebar: string;
    openMenu: string;
    closeMenu: string;
    source: string;
    hardwareSource: string;
    demoSource: string;
    statusLabel: string;
    telemetryFeed: string;
    shortOn: string;
    shortOff: string;
    shortUnk: string;
    routes: {
      '/': { label: string; shortLabel: string; description: string };
      '/energy': { label: string; shortLabel: string; description: string };
      '/gps': { label: string; shortLabel: string; description: string };
    };
  };
  topbar: {
    modeHardware: string;
    modeDemo: string;
    hardwareRibbonError: string;
    demoRibbon: string;
    scenarioPrefix: string;
    live: string;
    paused: string;
    pauseTooltip: string;
    resumeTooltip: string;
    refreshTooltip: string;
    toggleThemeTooltip: (nextTheme: 'light' | 'dark') => string;
    operatorTitle: string;
    backendOk: string;
    backendDown: string;
    switchLanguage: string;
    languageLabel: string;
    dataSourceLabel: string;
  };
  notifications: {
    title: string;
    unreadCount: (count: number) => string;
    markAllRead: string;
    allEvents: (count: number) => string;
    alarmsOnly: string;
    noAlarms: string;
  };
  overview: {
    heading: string;
    lastDataReceived: string;
    neverReceived: string;
    refreshData: string;
    lastDataRetainedBanner: string;
    waitingHardwareTitle: string;
    waitingHardwareDesc: string;
    ina219FailureBanner: string;
    voltageLabel: string;
    voltageSub: string;
    currentLabel: string;
    currentSub: string;
    powerLabel: string;
    powerSub: string;
    powerWarningHint: string;
    sensorErrorValue: string;
    unavailableValue: string;
    systemPanelTitle: string;
    esp32Connection: string;
    systemStatus: string;
    ina219Status: string;
    gpsStatus: string;
    satellitesLabel: string;
    satellitesUnit: string;
    lastLocationLabel: string;
    lastLocationNoFix: string;
    lastLocationNone: string;
    lastUpdatedLabel: string;
    storedRecordsLabel: string;
  };
  energy: {
    heading: string;
    subtitle: string;
    timeRangeLabel: string;
    ranges: {
      '15m': string;
      '1h': string;
      '6h': string;
      '24h': string;
    };
    kpiVoltage: string;
    kpiCurrent: string;
    kpiPower: string;
    chartVoltageTitle: string;
    chartVoltageSub: string;
    chartCurrentTitle: string;
    chartCurrentSub: string;
    chartPowerTitle: string;
    chartPowerSub: string;
    statLatest: string;
    statAvg: string;
    statMin: string;
    statMax: string;
    samplesCount: (n: number) => string;
    noDataInRange: string;
    noDataHintHardware: string;
    noDataHintDemo: string;
    axisTime: string;
  };
  gps: {
    heading: string;
    subtitle: string;
    statusTitle: string;
    latitude: string;
    longitude: string;
    satellites: string;
    gpsStatus: string;
    gpsModuleStatus: string;
    lastUpdate: string;
    lastFixTime: string;
    recenter: string;
    mapTitle: string;
    mapHardwareDesc: string;
    mapDemoDesc: string;
    noFixBannerTitle: string;
    noFixBannerDesc: string;
    errorBannerTitle: string;
    errorBannerDesc: string;
    lastKnownBadge: string;
    liveFixBadge: string;
    defaultPositionBadge: string;
    turbineMarkerOn: string;
    turbineMarkerOff: string;
    turbineMarkerUnknown: string;
    popupDevice: string;
    popupDeviceStatus: string;
    popupModeHardware: string;
    popupModeDemo: string;
    popupGpsStatus: string;
    popupSatellites: string;
    popupGeneratorPower: string;
    popupUpdated: string;
    popupLastKnownNote: string;
    popupDefaultPosNote: string;
  };
  history: {
    title: string;
    subtitleHardware: string;
    subtitleDemo: string;
    exportCsv: string;
    recordsCount: (n: number) => string;
    searchPlaceholder: string;
    statusAll: string;
    rangeAll: string;
    dateFromAria: string;
    dateToAria: string;
    resetFilters: string;
    colTime: string;
    colVoltage: string;
    colCurrent: string;
    colPower: string;
    colLatitude: string;
    colLongitude: string;
    colStatus: string;
    noMatchingTitle: string;
    noMatchingDesc: string;
    emptyHardwareTitle: string;
    emptyHardwareDesc: string;
    showingRange: (start: number, end: number, total: number) => string;
    perPage: (n: number) => string;
    pageOf: (page: number, totalPages: number) => string;
    prevPage: string;
    nextPage: string;
    sensorMissing: string;
    gpsNoFixCell: string;
  };
}

export const translations: Record<Language, Translations> = {
  id: {
    appTitle: 'HAYANAKA AEROTECH — Monitoring PLTB',
    documentTitle: 'HAYANAKA AEROTECH — Monitoring PLTB',
    brandTitle: 'HAYANAKA AEROTECH',
    status: {
      ONLINE: 'ONLINE',
      OFFLINE: 'OFFLINE',
      UNKNOWN: 'TIDAK TERDETEKSI',
      ACTIVE: 'AKTIF',
      ERROR: 'ERROR',
      FIX: 'FIX',
      'NO FIX': 'NO FIX',
      NORMAL: 'NORMAL',
      WARNING: 'PERINGATAN',
      HARDWARE: 'PERANGKAT',
      DEMO: 'DEMO',
      LAST_DATA: 'DATA TERAKHIR',
      INFO: 'INFO',
    },
    scenarios: {
      NORMAL: 'Normal',
      INA219_ERROR: 'INA219 Error',
      GPS_NO_FIX: 'GPS No Fix',
      OFFLINE: 'Offline',
    },
    nav: {
      hmiModules: 'MENU',
      collapseSidebar: 'Perkecil sidebar',
      expandSidebar: 'Perluas sidebar',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
      source: 'Sumber',
      hardwareSource: 'ESP32-C3',
      demoSource: 'Simulasi Demo',
      statusLabel: 'Status ESP32',
      telemetryFeed: 'Sumber Data',
      shortOn: 'ON',
      shortOff: 'OFF',
      shortUnk: 'N/A',
      routes: {
        '/': {
          label: 'Ringkasan',
          shortLabel: 'Ringkasan',
          description: 'Status perangkat, generator, GPS, dan riwayat pengukuran',
        },
        '/energy': {
          label: 'Monitoring Energi',
          shortLabel: 'Energi',
          description: 'Grafik tegangan, arus, dan daya generator',
        },
        '/gps': {
          label: 'Pelacakan GPS',
          shortLabel: 'GPS',
          description: 'Koordinat lokasi, satelit, dan status turbin',
        },
      },
    },
    topbar: {
      modeHardware: 'Perangkat',
      modeDemo: 'Demo',
      hardwareRibbonError: 'Koneksi ke server API terputus.',
      demoRibbon: 'Mode Demo aktif (data simulasi).',
      scenarioPrefix: 'Skenario',
      live: 'LIVE',
      paused: 'JEDA',
      pauseTooltip: 'Jeda simulasi',
      resumeTooltip: 'Lanjutkan simulasi',
      refreshTooltip: 'Muat ulang data',
      toggleThemeTooltip: (next) => (next === 'light' ? 'Tema terang' : 'Tema gelap'),
      operatorTitle: 'ESP32-C3',
      backendOk: 'API Aktif',
      backendDown: 'API Terputus',
      switchLanguage: 'Bahasa',
      languageLabel: 'Pilih bahasa',
      dataSourceLabel: 'Sumber Data',
    },
    notifications: {
      title: 'Aktivitas Perangkat',
      unreadCount: (count) => `${count} belum dibaca`,
      markAllRead: 'Tandai dibaca',
      allEvents: (count) => `Semua (${count})`,
      alarmsOnly: 'Peringatan',
      noAlarms: 'Belum ada aktivitas.',
    },
    overview: {
      heading: 'Ringkasan PLTB',
      lastDataReceived: 'Pembaruan terakhir',
      neverReceived: 'Belum ada data',
      refreshData: 'Sinkronkan',
      lastDataRetainedBanner: 'Perangkat ESP32-C3 offline. Menampilkan data terakhir yang diterima.',
      waitingHardwareTitle: 'Menunggu data dari ESP32-C3',
      waitingHardwareDesc: 'Perangkat belum mengirimkan data pengukuran.',
      ina219FailureBanner: 'Sensor INA219 gagal terbaca. Nilai tegangan, arus, dan daya tidak tersedia.',
      voltageLabel: 'Tegangan Generator',
      voltageSub: 'INA219 · Volt (V)',
      currentLabel: 'Arus Generator',
      currentSub: 'INA219 · Ampere (A)',
      powerLabel: 'Daya Generator',
      powerSub: 'Output · Watt (W)',
      powerWarningHint: 'Selisih daya terhadap V×I',
      sensorErrorValue: 'Sensor Error',
      unavailableValue: 'Tidak tersedia',
      systemPanelTitle: 'Status Perangkat & Lokasi',
      esp32Connection: 'Koneksi ESP32-C3',
      systemStatus: 'Status Sistem',
      ina219Status: 'Sensor INA219',
      gpsStatus: 'Status GPS',
      satellitesLabel: 'Satelit GPS',
      satellitesUnit: 'satelit',
      lastLocationLabel: 'Lokasi Terakhir',
      lastLocationNoFix: 'Koordinat terakhir (GPS belum FIX)',
      lastLocationNone: 'Belum ada koordinat',
      lastUpdatedLabel: 'Waktu Terakhir',
      storedRecordsLabel: 'Total Rekaman',
    },
    energy: {
      heading: 'Monitoring Energi',
      subtitle: 'Grafik pengukuran tegangan, arus, dan daya generator.',
      timeRangeLabel: 'Periode',
      ranges: {
        '15m': '15 Menit',
        '1h': '1 Jam',
        '6h': '6 Jam',
        '24h': '24 Jam',
      },
      kpiVoltage: 'Tegangan Generator',
      kpiCurrent: 'Arus Generator',
      kpiPower: 'Daya Generator',
      chartVoltageTitle: 'Tegangan Generator (V)',
      chartVoltageSub: 'Perubahan tegangan berdasarkan waktu',
      chartCurrentTitle: 'Arus Generator (A)',
      chartCurrentSub: 'Perubahan arus berdasarkan waktu',
      chartPowerTitle: 'Daya Generator (W)',
      chartPowerSub: 'Perubahan daya berdasarkan waktu',
      statLatest: 'Terbaru',
      statAvg: 'Rata-rata',
      statMin: 'Minimum',
      statMax: 'Maksimum',
      samplesCount: (n) => `${n} data`,
      noDataInRange: 'Belum ada data pada periode ini.',
      noDataHintHardware: 'Grafik akan terisi otomatis saat data masuk dari ESP32-C3.',
      noDataHintDemo: 'Pilih periode lain atau lanjutkan simulasi.',
      axisTime: 'Waktu',
    },
    gps: {
      heading: 'Pelacakan GPS',
      subtitle: 'Koordinat, jumlah satelit, dan posisi perangkat PLTB.',
      statusTitle: 'Data GPS',
      latitude: 'Latitude',
      longitude: 'Longitude',
      satellites: 'Satelit',
      gpsStatus: 'Status GPS',
      gpsModuleStatus: 'Modul GPS',
      lastUpdate: 'Pembaruan Terakhir',
      lastFixTime: 'FIX Terakhir',
      recenter: 'Pusatkan',
      mapTitle: 'Peta Lokasi PLTB',
      mapHardwareDesc: 'Posisi perangkat PLTB berdasarkan koordinat GPS.',
      mapDemoDesc: 'Posisi referensi pada mode demo.',
      noFixBannerTitle: 'GPS Belum FIX',
      noFixBannerDesc: 'Menampilkan koordinat terakhir yang pernah diterima.',
      errorBannerTitle: 'Modul GPS Error',
      errorBannerDesc: 'Komunikasi UART GPS bermasalah.',
      lastKnownBadge: 'LOKASI TERAKHIR',
      liveFixBadge: 'GPS FIX',
      defaultPositionBadge: 'MENUNGGU GPS',
      turbineMarkerOn: 'ON',
      turbineMarkerOff: 'OFF',
      turbineMarkerUnknown: 'OFF',
      popupDevice: 'Perangkat',
      popupDeviceStatus: 'Status Alat',
      popupModeHardware: 'PERANGKAT',
      popupModeDemo: 'DEMO',
      popupGpsStatus: 'Status GPS',
      popupSatellites: 'Satelit',
      popupGeneratorPower: 'Daya Generator',
      popupUpdated: 'Pembaruan',
      popupLastKnownNote: 'Lokasi terakhir yang diterima (GPS belum FIX).',
      popupDefaultPosNote: 'Perangkat belum terdeteksi.',
    },
    history: {
      title: 'Data Historis',
      subtitleHardware: 'Riwayat pengukuran tegangan, arus, daya, dan lokasi GPS.',
      subtitleDemo: 'Riwayat pengukuran mode demo.',
      exportCsv: 'Ekspor CSV',
      recordsCount: (n) => `${n} data`,
      searchPlaceholder: 'Cari waktu, tegangan, arus, daya, koordinat...',
      statusAll: 'Semua Status',
      rangeAll: 'Semua',
      dateFromAria: 'Dari tanggal',
      dateToAria: 'Sampai tanggal',
      resetFilters: 'Reset',
      colTime: 'Waktu',
      colVoltage: 'Tegangan (V)',
      colCurrent: 'Arus (A)',
      colPower: 'Daya (W)',
      colLatitude: 'Latitude',
      colLongitude: 'Longitude',
      colStatus: 'Status',
      noMatchingTitle: 'Data tidak ditemukan',
      noMatchingDesc: 'Ubah kata kunci pencarian atau filter periode.',
      emptyHardwareTitle: 'Belum ada data historis',
      emptyHardwareDesc: 'Data pengukuran dari ESP32-C3 akan tercatat otomatis di sini.',
      showingRange: (start, end, total) => `${start}–${end} dari ${total}`,
      perPage: (n) => `${n} / hal`,
      pageOf: (page, totalPages) => `${page} / ${totalPages}`,
      prevPage: 'Sebelumnya',
      nextPage: 'Berikutnya',
      sensorMissing: 'N/A',
      gpsNoFixCell: 'NO FIX',
    },
  },

  en: {
    appTitle: 'HAYANAKA AEROTECH — PLTB Monitoring',
    documentTitle: 'HAYANAKA AEROTECH — PLTB Monitoring',
    brandTitle: 'HAYANAKA AEROTECH',
    status: {
      ONLINE: 'ONLINE',
      OFFLINE: 'OFFLINE',
      UNKNOWN: 'NOT DETECTED',
      ACTIVE: 'ACTIVE',
      ERROR: 'ERROR',
      FIX: 'FIX',
      'NO FIX': 'NO FIX',
      NORMAL: 'NORMAL',
      WARNING: 'WARNING',
      HARDWARE: 'DEVICE',
      DEMO: 'DEMO',
      LAST_DATA: 'LAST DATA',
      INFO: 'INFO',
    },
    scenarios: {
      NORMAL: 'Normal',
      INA219_ERROR: 'INA219 Error',
      GPS_NO_FIX: 'GPS No Fix',
      OFFLINE: 'Offline',
    },
    nav: {
      hmiModules: 'MENU',
      collapseSidebar: 'Collapse sidebar',
      expandSidebar: 'Expand sidebar',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      source: 'Source',
      hardwareSource: 'ESP32-C3',
      demoSource: 'Demo Mode',
      statusLabel: 'ESP32 Status',
      telemetryFeed: 'Data Source',
      shortOn: 'ON',
      shortOff: 'OFF',
      shortUnk: 'N/A',
      routes: {
        '/': {
          label: 'Overview',
          shortLabel: 'Overview',
          description: 'Device status, generator readings, GPS, and history',
        },
        '/energy': {
          label: 'Energy Monitoring',
          shortLabel: 'Energy',
          description: 'Generator voltage, current, and power charts',
        },
        '/gps': {
          label: 'GPS Tracking',
          shortLabel: 'GPS',
          description: 'Coordinates, satellites, and turbine position',
        },
      },
    },
    topbar: {
      modeHardware: 'Device',
      modeDemo: 'Demo',
      hardwareRibbonError: 'API server connection lost.',
      demoRibbon: 'Demo mode active (simulated data).',
      scenarioPrefix: 'Scenario',
      live: 'LIVE',
      paused: 'PAUSED',
      pauseTooltip: 'Pause simulation',
      resumeTooltip: 'Resume simulation',
      refreshTooltip: 'Refresh data',
      toggleThemeTooltip: (next) => (next === 'light' ? 'Light theme' : 'Dark theme'),
      operatorTitle: 'ESP32-C3',
      backendOk: 'API Connected',
      backendDown: 'API Disconnected',
      switchLanguage: 'Language',
      languageLabel: 'Select language',
      dataSourceLabel: 'Data Source',
    },
    notifications: {
      title: 'Device Activity',
      unreadCount: (count) => `${count} unread`,
      markAllRead: 'Mark all read',
      allEvents: (count) => `All (${count})`,
      alarmsOnly: 'Alerts',
      noAlarms: 'No activity recorded.',
    },
    overview: {
      heading: 'PLTB Overview',
      lastDataReceived: 'Last update',
      neverReceived: 'No data yet',
      refreshData: 'Sync',
      lastDataRetainedBanner: 'ESP32-C3 is offline. Showing the last received readings.',
      waitingHardwareTitle: 'Waiting for ESP32-C3 data',
      waitingHardwareDesc: 'No measurements received from the device yet.',
      ina219FailureBanner: 'INA219 sensor error. Voltage, current, and power readings unavailable.',
      voltageLabel: 'Generator Voltage',
      voltageSub: 'INA219 · Volts (V)',
      currentLabel: 'Generator Current',
      currentSub: 'INA219 · Amperes (A)',
      powerLabel: 'Generator Power',
      powerSub: 'Output · Watts (W)',
      powerWarningHint: 'V×I mismatch detected',
      sensorErrorValue: 'Sensor Error',
      unavailableValue: 'Unavailable',
      systemPanelTitle: 'Device & Location Status',
      esp32Connection: 'ESP32-C3 Connection',
      systemStatus: 'System Status',
      ina219Status: 'INA219 Sensor',
      gpsStatus: 'GPS Status',
      satellitesLabel: 'GPS Satellites',
      satellitesUnit: 'satellites',
      lastLocationLabel: 'Last Location',
      lastLocationNoFix: 'Last known (GPS no fix)',
      lastLocationNone: 'No coordinates yet',
      lastUpdatedLabel: 'Last Update',
      storedRecordsLabel: 'Total Records',
    },
    energy: {
      heading: 'Energy Monitoring',
      subtitle: 'Generator voltage, current, and power over time.',
      timeRangeLabel: 'Range',
      ranges: {
        '15m': '15 Min',
        '1h': '1 Hour',
        '6h': '6 Hours',
        '24h': '24 Hours',
      },
      kpiVoltage: 'Generator Voltage',
      kpiCurrent: 'Generator Current',
      kpiPower: 'Generator Power',
      chartVoltageTitle: 'Generator Voltage (V)',
      chartVoltageSub: 'Voltage output over time',
      chartCurrentTitle: 'Generator Current (A)',
      chartCurrentSub: 'Current output over time',
      chartPowerTitle: 'Generator Power (W)',
      chartPowerSub: 'Power output over time',
      statLatest: 'Latest',
      statAvg: 'Average',
      statMin: 'Minimum',
      statMax: 'Maximum',
      samplesCount: (n) => `${n} samples`,
      noDataInRange: 'No data in this range.',
      noDataHintHardware: 'Charts update automatically when ESP32-C3 sends readings.',
      noDataHintDemo: 'Select another range or resume simulation.',
      axisTime: 'Time',
    },
    gps: {
      heading: 'GPS Tracking',
      subtitle: 'Coordinates, satellites, and PLTB device location.',
      statusTitle: 'GPS Data',
      latitude: 'Latitude',
      longitude: 'Longitude',
      satellites: 'Satellites',
      gpsStatus: 'GPS Status',
      gpsModuleStatus: 'GPS Module',
      lastUpdate: 'Last Update',
      lastFixTime: 'Last FIX',
      recenter: 'Recenter',
      mapTitle: 'PLTB Location Map',
      mapHardwareDesc: 'Device position from GPS coordinates.',
      mapDemoDesc: 'Reference position in demo mode.',
      noFixBannerTitle: 'GPS No Fix',
      noFixBannerDesc: 'Showing the last received valid coordinates.',
      errorBannerTitle: 'GPS Module Error',
      errorBannerDesc: 'UART GPS communication error.',
      lastKnownBadge: 'LAST LOCATION',
      liveFixBadge: 'GPS FIX',
      defaultPositionBadge: 'WAITING GPS',
      turbineMarkerOn: 'ON',
      turbineMarkerOff: 'OFF',
      turbineMarkerUnknown: 'OFF',
      popupDevice: 'Device',
      popupDeviceStatus: 'Device Status',
      popupModeHardware: 'DEVICE',
      popupModeDemo: 'DEMO',
      popupGpsStatus: 'GPS Status',
      popupSatellites: 'Satellites',
      popupGeneratorPower: 'Generator Power',
      popupUpdated: 'Updated',
      popupLastKnownNote: 'Last received location (GPS currently no fix).',
      popupDefaultPosNote: 'Device not detected.',
    },
    history: {
      title: 'Historical Data',
      subtitleHardware: 'Recorded voltage, current, power, and GPS measurements.',
      subtitleDemo: 'Demo mode measurement log.',
      exportCsv: 'Export CSV',
      recordsCount: (n) => `${n} rows`,
      searchPlaceholder: 'Search time, voltage, current, power, coordinates...',
      statusAll: 'All Status',
      rangeAll: 'All',
      dateFromAria: 'From date',
      dateToAria: 'To date',
      resetFilters: 'Reset',
      colTime: 'Time',
      colVoltage: 'Voltage (V)',
      colCurrent: 'Current (A)',
      colPower: 'Power (W)',
      colLatitude: 'Latitude',
      colLongitude: 'Longitude',
      colStatus: 'Status',
      noMatchingTitle: 'No matching records',
      noMatchingDesc: 'Adjust your search query or filters.',
      emptyHardwareTitle: 'No historical records yet',
      emptyHardwareDesc: 'Measurements from ESP32-C3 will appear here automatically.',
      showingRange: (start, end, total) => `${start}–${end} of ${total}`,
      perPage: (n) => `${n} / page`,
      pageOf: (page, totalPages) => `${page} / ${totalPages}`,
      prevPage: 'Previous',
      nextPage: 'Next',
      sensorMissing: 'N/A',
      gpsNoFixCell: 'NO FIX',
    },
  },
};

export const TRANSLATIONS = translations;
