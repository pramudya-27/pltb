import { Activity, Database, LayoutDashboard, MapPin, Users, type LucideIcon } from 'lucide-react';
import type { UserRole } from '@/types/auth';

export interface NavRouteItem {
  path: '/' | '/energy' | '/gps' | '/history' | '/users';
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  sectionCode: string;
  roles: UserRole[];
}

/**
 * Primary navigation menu:
 * - Overview, Energy Monitoring, GPS Tracking -> accessible by Admin & User
 * - Historical Data & User Management -> strictly Admin-only (enforced by route guards + RLS)
 */
export const NAV_ROUTES: NavRouteItem[] = [
  {
    path: '/',
    label: 'Overview',
    shortLabel: 'Overview',
    description: 'Device status, generator readings, and latest position',
    icon: LayoutDashboard,
    sectionCode: 'HA-01',
    roles: ['admin', 'user'],
  },
  {
    path: '/energy',
    label: 'Energy Monitoring',
    shortLabel: 'Energy',
    description: 'Real-time generator voltage, current, and power charts',
    icon: Activity,
    sectionCode: 'HA-02',
    roles: ['admin', 'user'],
  },
  {
    path: '/gps',
    label: 'GPS Tracking',
    shortLabel: 'GPS',
    description: 'Coordinates, satellites, and turbine position',
    icon: MapPin,
    sectionCode: 'HA-03',
    roles: ['admin', 'user'],
  },
  {
    path: '/history',
    label: 'Historical Data',
    shortLabel: 'History',
    description: 'Archived measurements & GPS from Supabase (Admin only)',
    icon: Database,
    sectionCode: 'HA-04',
    roles: ['admin'],
  },
  {
    path: '/users',
    label: 'User Management',
    shortLabel: 'Users',
    description: 'Manage accounts, active status, and Admin/User roles',
    icon: Users,
    sectionCode: 'HA-05',
    roles: ['admin'],
  },
];
