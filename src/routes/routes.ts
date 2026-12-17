import { Activity, LayoutDashboard, MapPin, type LucideIcon } from 'lucide-react';

export interface NavRouteItem {
  path: '/' | '/energy' | '/gps';
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  sectionCode: string;
}

/**
 * Primary navigation menu (strictly 3 menus per ESP32-C3 hardware integration scope):
 * 1. Ringkasan (Overview + Historical Data)
 * 2. Monitoring Energi (Generator V / I / P Charts & Stats)
 * 3. Pelacakan GPS (Actual GPS Telemetry & Map)
 */
export const NAV_ROUTES: NavRouteItem[] = [
  {
    path: '/',
    label: 'Overview',
    shortLabel: 'Overview',
    description: 'ESP32-C3 status, generator INA219 telemetry, GPS position, and historical archive',
    icon: LayoutDashboard,
    sectionCode: 'HA-01',
  },
  {
    path: '/energy',
    label: 'Energy Monitoring',
    shortLabel: 'Energy',
    description: 'Generator voltage, current, and power real-time charts from INA219',
    icon: Activity,
    sectionCode: 'HA-02',
  },
  {
    path: '/gps',
    label: 'GPS Tracking',
    shortLabel: 'GPS',
    description: 'Actual coordinates, satellite count, GPS FIX status, and map marker',
    icon: MapPin,
    sectionCode: 'HA-03',
  },
];
