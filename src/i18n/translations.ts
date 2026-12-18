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
    ADMIN: string;
    USER: string;
    INACTIVE: string;
    CONNECTED: string;
    DISCONNECTED: string;
  };
  scenarios: {
    NORMAL: string;
    INA219_ERROR: string;
    GPS_NO_FIX: string;
    OFFLINE: string;
  };
  auth: {
    loginHeading: string;
    loginSubheading: string;
    registerHeading: string;
    registerSubheading: string;
    loginTab: string;
    registerTab: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    loginButton: string;
    loggingIn: string;
    registerButton: string;
    registering: string;
    togglePasswordVisibility: string;
    fillLoginFieldsError: string;
    fillRegisterFieldsError: string;
    passwordMinLengthError: string;
    passwordMismatchError: string;
    loginFailed: string;
    registerFailed: string;
    registerSuccessReady: string;
    registerSuccessVerifyEmail: string;
    logout: string;
    roleAdmin: string;
    roleUser: string;
    forcePasswordTitle: string;
    forcePasswordDesc: string;
    newPasswordLabel: string;
    saveNewPassword: string;
    savingPassword: string;
    changePasswordFailed: string;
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
      '/history': { label: string; shortLabel: string; description: string };
      '/users': { label: string; shortLabel: string; description: string };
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
    mqttConnected: string;
    mqttConnecting: string;
    mqttDisconnected: string;
    reconnectMqttTooltip: string;
    logoutTooltip: string;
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
    openHistory: string;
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
    refreshHistory: string;
    recordsCount: (n: number) => string;
    searchPlaceholder: string;
    statusAll: string;
    rangeAll: string;
    range7d: string;
    dateFromAria: string;
    dateToAria: string;
    resetFilters: string;
    colTime: string;
    colVoltage: string;
    colCurrent: string;
    colPower: string;
    colLatitude: string;
    colLongitude: string;
    colSatellites: string;
    colStatus: string;
    noMatchingTitle: string;
    noMatchingDesc: string;
    emptyHardwareTitle: string;
    emptyHardwareDesc: string;
    supabaseUnavailableTitle: string;
    supabaseUnavailableDesc: string;
    gpsSummaryTitle: string;
    showingRange: (start: number, end: number, total: number) => string;
    perPage: (n: number) => string;
    pageOf: (page: number, totalPages: number) => string;
    prevPage: string;
    nextPage: string;
    sensorMissing: string;
    gpsNoFixCell: string;
  };
  users: {
    heading: string;
    subtitle: string;
    refresh: string;
    searchPlaceholder: string;
    roleFilterAll: string;
    totalCount: (n: number) => string;
    colNo: string;
    colFullName: string;
    colUsername: string;
    colEmail: string;
    colRole: string;
    colStatus: string;
    colRegisteredAt: string;
    colAction: string;
    makeAdmin: string;
    makeUser: string;
    activate: string;
    deactivate: string;
    deleteUser: string;
    selfTag: string;
    lastAdminNotice: string;
    confirmTitleRole: string;
    confirmDescRole: (username: string, nextRole: string) => string;
    confirmTitleStatus: string;
    confirmDescStatus: (username: string, active: boolean) => string;
    confirmTitleDelete: string;
    confirmDescDelete: (username: string) => string;
    confirmCancel: string;
    confirmProceed: string;
    processing: string;
    emptyTitle: string;
    emptyDesc: string;
    loadErrorTitle: string;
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
      ADMIN: 'ADMIN',
      USER: 'USER',
      INACTIVE: 'NONAKTIF',
      CONNECTED: 'MQTT AKTIF',
      DISCONNECTED: 'MQTT PUTUS',
    },
    scenarios: {
      NORMAL: 'Normal',
      INA219_ERROR: 'INA219 Error',
      GPS_NO_FIX: 'GPS No Fix',
      OFFLINE: 'Offline',
    },
    auth: {
      loginHeading: 'Masuk ke Sistem Monitoring',
      loginSubheading: 'Gunakan username atau email akun Anda',
      registerHeading: 'Daftar Akun Pengguna',
      registerSubheading: 'Akun baru otomatis terdaftar sebagai User',
      loginTab: 'Masuk',
      registerTab: 'Daftar',
      identifierLabel: 'Username atau Email',
      identifierPlaceholder: 'contoh: admin atau user@domain.com',
      passwordLabel: 'Kata Sandi',
      passwordPlaceholder: 'Minimal 8 karakter',
      confirmPasswordLabel: 'Konfirmasi Kata Sandi',
      confirmPasswordPlaceholder: 'Ulangi kata sandi',
      fullNameLabel: 'Nama Lengkap',
      fullNamePlaceholder: 'Nama lengkap pengguna',
      usernameLabel: 'Username',
      usernamePlaceholder: 'huruf kecil/angka, tanpa spasi',
      emailLabel: 'Email',
      emailPlaceholder: 'nama@email.com',
      loginButton: 'Masuk',
      loggingIn: 'Memverifikasi...',
      registerButton: 'Daftar Akun',
      registering: 'Mendaftarkan...',
      togglePasswordVisibility: 'Tampilkan atau sembunyikan kata sandi',
      fillLoginFieldsError: 'Username/Email dan kata sandi wajib diisi.',
      fillRegisterFieldsError: 'Seluruh kolom pendaftaran wajib diisi.',
      passwordMinLengthError: 'Kata sandi minimal 8 karakter.',
      passwordMismatchError: 'Konfirmasi kata sandi tidak cocok.',
      loginFailed: 'Gagal masuk. Periksa kembali kredensial Anda.',
      registerFailed: 'Pendaftaran gagal.',
      registerSuccessReady: 'Pendaftaran berhasil! Silakan masuk melalui tab Masuk.',
      registerSuccessVerifyEmail: 'Pendaftaran berhasil! Periksa email Anda untuk verifikasi sebelum masuk.',
      logout: 'Keluar',
      roleAdmin: 'ADMIN',
      roleUser: 'USER',
      forcePasswordTitle: 'Ganti Kata Sandi Awal Admin',
      forcePasswordDesc:
        'Demi keamanan, akun Admin default wajib mengganti kata sandi setelah login pertama.',
      newPasswordLabel: 'Kata Sandi Baru',
      saveNewPassword: 'Simpan Kata Sandi Baru',
      savingPassword: 'Menyimpan...',
      changePasswordFailed: 'Gagal memperbarui kata sandi.',
    },
    nav: {
      hmiModules: 'MENU',
      collapseSidebar: 'Perkecil sidebar',
      expandSidebar: 'Perluas sidebar',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
      source: 'Sumber',
      hardwareSource: 'MQTT Broker',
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
          description: 'Status perangkat, generator, dan koordinat terkini',
        },
        '/energy': {
          label: 'Monitoring Energi',
          shortLabel: 'Energi',
          description: 'Grafik realtime tegangan, arus, dan daya generator',
        },
        '/gps': {
          label: 'Pelacakan GPS',
          shortLabel: 'GPS',
          description: 'Koordinat lokasi, satelit, dan status turbin',
        },
        '/history': {
          label: 'Data Historis',
          shortLabel: 'Historis',
          description: 'Arsip pengukuran & GPS dari Supabase (khusus Admin)',
        },
        '/users': {
          label: 'Manajemen Pengguna',
          shortLabel: 'Pengguna',
          description: 'Kelola akun, status aktif, dan role Admin/User',
        },
      },
    },
    topbar: {
      modeHardware: 'Perangkat',
      modeDemo: 'Demo',
      hardwareRibbonError: 'Koneksi broker MQTT terputus. Mencoba menyambung ulang...',
      demoRibbon: 'Mode Demo aktif (data simulasi).',
      scenarioPrefix: 'Skenario',
      live: 'LIVE',
      paused: 'JEDA',
      pauseTooltip: 'Jeda simulasi',
      resumeTooltip: 'Lanjutkan simulasi',
      refreshTooltip: 'Sambungkan ulang MQTT',
      toggleThemeTooltip: (next) => (next === 'light' ? 'Tema terang' : 'Tema gelap'),
      operatorTitle: 'ESP32-C3',
      mqttConnected: 'MQTT Terhubung',
      mqttConnecting: 'Menghubungkan MQTT...',
      mqttDisconnected: 'MQTT Terputus',
      reconnectMqttTooltip: 'Sambungkan ulang ke broker MQTT',
      logoutTooltip: 'Keluar dari sesi',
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
      refreshData: 'Sambung MQTT',
      openHistory: 'Buka Data Historis',
      lastDataRetainedBanner: 'Perangkat ESP32-C3 offline. Menampilkan data terakhir yang diterima.',
      waitingHardwareTitle: 'Menunggu data MQTT dari ESP32-C3',
      waitingHardwareDesc: 'Terhubung ke broker MQTT — belum ada paket masuk dari perangkat.',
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
      storedRecordsLabel: 'Sampel Sesi',
    },
    energy: {
      heading: 'Monitoring Energi',
      subtitle: 'Grafik realtime tegangan, arus, dan daya generator dari MQTT.',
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
      noDataHintHardware: 'Grafik terisi otomatis saat data masuk melalui MQTT.',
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
      mapHardwareDesc: 'Posisi perangkat PLTB berdasarkan koordinat GPS MQTT.',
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
      title: 'Data Historis (Khusus Admin)',
      subtitleHardware: 'Riwayat tegangan, arus, daya, dan GPS dari Supabase PostgreSQL.',
      subtitleDemo: 'Riwayat pengukuran mode demo.',
      exportCsv: 'Ekspor CSV',
      refreshHistory: 'Muat Ulang',
      recordsCount: (n) => `${n} data`,
      searchPlaceholder: 'Cari perangkat, status, waktu...',
      statusAll: 'Semua Status',
      rangeAll: 'Semua',
      range7d: '7 Hari',
      dateFromAria: 'Dari tanggal',
      dateToAria: 'Sampai tanggal',
      resetFilters: 'Reset',
      colTime: 'Waktu',
      colVoltage: 'Tegangan (V)',
      colCurrent: 'Arus (A)',
      colPower: 'Daya (W)',
      colLatitude: 'Latitude',
      colLongitude: 'Longitude',
      colSatellites: 'Satelit',
      colStatus: 'Status',
      noMatchingTitle: 'Data tidak ditemukan',
      noMatchingDesc: 'Ubah kata kunci pencarian atau filter periode.',
      emptyHardwareTitle: 'Belum ada data historis di Supabase',
      emptyHardwareDesc: 'Data akan muncul setelah bridge MQTT menyimpan telemetri ke tabel monitoring_data.',
      supabaseUnavailableTitle: 'Koneksi Supabase Historical Data belum siap',
      supabaseUnavailableDesc: 'Pastikan SQL migration telah dijalankan. Tampilan realtime MQTT tetap berjalan normal.',
      gpsSummaryTitle: 'Ringkasan Lokasi GPS Historis Terakhir',
      showingRange: (start, end, total) => `${start}–${end} dari ${total}`,
      perPage: (n) => `${n} / hal`,
      pageOf: (page, totalPages) => `${page} / ${totalPages}`,
      prevPage: 'Sebelumnya',
      nextPage: 'Berikutnya',
      sensorMissing: 'N/A',
      gpsNoFixCell: 'NO FIX',
    },
    users: {
      heading: 'Manajemen Pengguna',
      subtitle: 'Kelola akun Admin dan User, aktivasi akses, serta penghapusan akun.',
      refresh: 'Muat Ulang',
      searchPlaceholder: 'Cari nama, username, atau email...',
      roleFilterAll: 'Semua Role',
      totalCount: (n) => `${n} akun`,
      colNo: 'No',
      colFullName: 'Nama Lengkap',
      colUsername: 'Username',
      colEmail: 'Email',
      colRole: 'Role',
      colStatus: 'Status Akun',
      colRegisteredAt: 'Tanggal Registrasi',
      colAction: 'Aksi',
      makeAdmin: 'Jadikan Admin',
      makeUser: 'Jadikan User',
      activate: 'Aktifkan',
      deactivate: 'Nonaktifkan',
      deleteUser: 'Hapus',
      selfTag: 'Anda',
      lastAdminNotice: 'Admin aktif terakhir dilindungi dan tidak dapat dihapus, dinonaktifkan, atau diturunkan.',
      confirmTitleRole: 'Konfirmasi Perubahan Role',
      confirmDescRole: (username, nextRole) =>
        `Ubah role akun "${username}" menjadi ${nextRole.toUpperCase()}?`,
      confirmTitleStatus: 'Konfirmasi Status Akun',
      confirmDescStatus: (username, active) =>
        active
          ? `Aktifkan kembali akun "${username}" agar dapat login?`
          : `Nonaktifkan akun "${username}"? Pengguna tidak akan bisa masuk ke sistem.`,
      confirmTitleDelete: 'Konfirmasi Hapus Akun',
      confirmDescDelete: (username) =>
        `Hapus permanen akun "${username}" dari sistem autentikasi dan database? Tindakan ini tidak dapat dibatalkan.`,
      confirmCancel: 'Batal',
      confirmProceed: 'Ya, Lanjutkan',
      processing: 'Memproses...',
      emptyTitle: 'Tidak ada akun ditemukan',
      emptyDesc: 'Belum ada pengguna yang cocok dengan filter pencarian.',
      loadErrorTitle: 'Gagal memuat daftar akun',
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
      ADMIN: 'ADMIN',
      USER: 'USER',
      INACTIVE: 'INACTIVE',
      CONNECTED: 'MQTT LIVE',
      DISCONNECTED: 'MQTT DOWN',
    },
    scenarios: {
      NORMAL: 'Normal',
      INA219_ERROR: 'INA219 Error',
      GPS_NO_FIX: 'GPS No Fix',
      OFFLINE: 'Offline',
    },
    auth: {
      loginHeading: 'Sign In to Monitoring',
      loginSubheading: 'Enter your account username or email',
      registerHeading: 'Create User Account',
      registerSubheading: 'Public registration creates a standard User account',
      loginTab: 'Sign In',
      registerTab: 'Register',
      identifierLabel: 'Username or Email',
      identifierPlaceholder: 'e.g. admin or user@domain.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Minimum 8 characters',
      confirmPasswordLabel: 'Confirm Password',
      confirmPasswordPlaceholder: 'Repeat password',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Your full name',
      usernameLabel: 'Username',
      usernamePlaceholder: 'lowercase letters/numbers, no spaces',
      emailLabel: 'Email',
      emailPlaceholder: 'name@email.com',
      loginButton: 'Sign In',
      loggingIn: 'Verifying...',
      registerButton: 'Register',
      registering: 'Creating account...',
      togglePasswordVisibility: 'Toggle password visibility',
      fillLoginFieldsError: 'Username/Email and password are required.',
      fillRegisterFieldsError: 'All registration fields are required.',
      passwordMinLengthError: 'Password must be at least 8 characters.',
      passwordMismatchError: 'Passwords do not match.',
      loginFailed: 'Sign in failed. Please verify your credentials.',
      registerFailed: 'Registration failed.',
      registerSuccessReady: 'Registration succeeded! Please sign in via the Sign In tab.',
      registerSuccessVerifyEmail: 'Registration succeeded! Please verify your email before signing in.',
      logout: 'Logout',
      roleAdmin: 'ADMIN',
      roleUser: 'USER',
      forcePasswordTitle: 'Update Initial Admin Password',
      forcePasswordDesc:
        'For security, the default Admin account must change its initial password after first login.',
      newPasswordLabel: 'New Password',
      saveNewPassword: 'Save New Password',
      savingPassword: 'Saving...',
      changePasswordFailed: 'Failed to update password.',
    },
    nav: {
      hmiModules: 'MENU',
      collapseSidebar: 'Collapse sidebar',
      expandSidebar: 'Expand sidebar',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      source: 'Source',
      hardwareSource: 'MQTT Broker',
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
          description: 'Device status, generator readings, and latest position',
        },
        '/energy': {
          label: 'Energy Monitoring',
          shortLabel: 'Energy',
          description: 'Real-time generator voltage, current, and power charts',
        },
        '/gps': {
          label: 'GPS Tracking',
          shortLabel: 'GPS',
          description: 'Coordinates, satellites, and turbine position',
        },
        '/history': {
          label: 'Historical Data',
          shortLabel: 'History',
          description: 'Archived measurements & GPS from Supabase (Admin only)',
        },
        '/users': {
          label: 'User Management',
          shortLabel: 'Users',
          description: 'Manage accounts, active status, and Admin/User roles',
        },
      },
    },
    topbar: {
      modeHardware: 'Device',
      modeDemo: 'Demo',
      hardwareRibbonError: 'MQTT broker disconnected. Reconnecting...',
      demoRibbon: 'Demo mode active (simulated data).',
      scenarioPrefix: 'Scenario',
      live: 'LIVE',
      paused: 'PAUSED',
      pauseTooltip: 'Pause simulation',
      resumeTooltip: 'Resume simulation',
      refreshTooltip: 'Reconnect MQTT',
      toggleThemeTooltip: (next) => (next === 'light' ? 'Light theme' : 'Dark theme'),
      operatorTitle: 'ESP32-C3',
      mqttConnected: 'MQTT Connected',
      mqttConnecting: 'Connecting MQTT...',
      mqttDisconnected: 'MQTT Disconnected',
      reconnectMqttTooltip: 'Reconnect to MQTT broker',
      logoutTooltip: 'Sign out of session',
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
      refreshData: 'Reconnect MQTT',
      openHistory: 'Open Historical Data',
      lastDataRetainedBanner: 'ESP32-C3 is offline. Showing the last received readings.',
      waitingHardwareTitle: 'Waiting for ESP32-C3 MQTT data',
      waitingHardwareDesc: 'Connected to MQTT broker — awaiting device telemetry.',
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
      storedRecordsLabel: 'Session Samples',
    },
    energy: {
      heading: 'Energy Monitoring',
      subtitle: 'Real-time generator voltage, current, and power via MQTT.',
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
      noDataHintHardware: 'Charts populate automatically as MQTT telemetry arrives.',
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
      mapHardwareDesc: 'Device position from live MQTT GPS coordinates.',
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
      title: 'Historical Data (Admin Only)',
      subtitleHardware: 'Voltage, current, power, and GPS archive stored in Supabase PostgreSQL.',
      subtitleDemo: 'Demo mode measurement log.',
      exportCsv: 'Export CSV',
      refreshHistory: 'Refresh',
      recordsCount: (n) => `${n} rows`,
      searchPlaceholder: 'Search device, status, timestamp...',
      statusAll: 'All Status',
      rangeAll: 'All',
      range7d: '7 Days',
      dateFromAria: 'From date',
      dateToAria: 'To date',
      resetFilters: 'Reset',
      colTime: 'Timestamp',
      colVoltage: 'Voltage (V)',
      colCurrent: 'Current (A)',
      colPower: 'Power (W)',
      colLatitude: 'Latitude',
      colLongitude: 'Longitude',
      colSatellites: 'Satellites',
      colStatus: 'Status',
      noMatchingTitle: 'No matching records',
      noMatchingDesc: 'Adjust your search query or filters.',
      emptyHardwareTitle: 'No historical records in Supabase yet',
      emptyHardwareDesc: 'Rows will appear once the MQTT bridge persists telemetry to monitoring_data.',
      supabaseUnavailableTitle: 'Supabase Historical Data unavailable',
      supabaseUnavailableDesc: 'Ensure the SQL migration has been applied. Real-time MQTT monitoring continues normally.',
      gpsSummaryTitle: 'Latest Historical GPS Location',
      showingRange: (start, end, total) => `${start}–${end} of ${total}`,
      perPage: (n) => `${n} / page`,
      pageOf: (page, totalPages) => `${page} / ${totalPages}`,
      prevPage: 'Previous',
      nextPage: 'Next',
      sensorMissing: 'N/A',
      gpsNoFixCell: 'NO FIX',
    },
    users: {
      heading: 'User Management',
      subtitle: 'Manage Admin and User accounts, active access, and account deletion.',
      refresh: 'Refresh',
      searchPlaceholder: 'Search full name, username, or email...',
      roleFilterAll: 'All Roles',
      totalCount: (n) => `${n} accounts`,
      colNo: 'No',
      colFullName: 'Full Name',
      colUsername: 'Username',
      colEmail: 'Email',
      colRole: 'Role',
      colStatus: 'Account Status',
      colRegisteredAt: 'Registered At',
      colAction: 'Action',
      makeAdmin: 'Make Admin',
      makeUser: 'Make User',
      activate: 'Activate',
      deactivate: 'Deactivate',
      deleteUser: 'Delete',
      selfTag: 'You',
      lastAdminNotice: 'The last active Admin is protected and cannot be deleted, deactivated, or demoted.',
      confirmTitleRole: 'Confirm Role Change',
      confirmDescRole: (username, nextRole) =>
        `Change role of "${username}" to ${nextRole.toUpperCase()}?`,
      confirmTitleStatus: 'Confirm Account Status',
      confirmDescStatus: (username, active) =>
        active
          ? `Re-activate "${username}" so they can sign in?`
          : `Deactivate "${username}"? They will no longer be able to sign in.`,
      confirmTitleDelete: 'Confirm Account Deletion',
      confirmDescDelete: (username) =>
        `Permanently delete "${username}" from Auth and database? This action cannot be undone.`,
      confirmCancel: 'Cancel',
      confirmProceed: 'Confirm',
      processing: 'Processing...',
      emptyTitle: 'No accounts found',
      emptyDesc: 'No users match the current search filter.',
      loadErrorTitle: 'Failed to load accounts',
    },
  },
};

export const TRANSLATIONS = translations;
