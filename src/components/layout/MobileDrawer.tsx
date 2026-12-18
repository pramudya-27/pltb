import * as React from 'react';
import { NavLink } from 'react-router-dom';
import { Cpu, FlaskConical, LogOut, Radio, User, X } from 'lucide-react';
import { WindLogo } from '@/assets/WindLogo';
import { SidebarVisualLayer } from '@/components/layout/SidebarVisualLayer';
import { NAV_ROUTES } from '@/routes/routes';
import { cn } from '@/utils/cn';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { StatusBadge } from '@/components/ui/status-badge';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { DemoScenario } from '@/types/telemetry';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ open, onClose }) => {
  const { mode, setMode, deviceId, esp32Status, demoScenario, setDemoScenario } = useTelemetry();
  const { profile, role, logout } = useAuth();
  const { t } = useLanguage();
  const isOnline = esp32Status === 'ONLINE';

  const visibleRoutes = React.useMemo(
    () => NAV_ROUTES.filter((item) => (role ? item.roles.includes(role) : false)),
    [role]
  );

  React.useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="sidebar-futuristic fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-scada-border shadow-2xl overflow-hidden">
        <SidebarVisualLayer />

        {/* Brand Header — HAYANAKA AEROTECH only */}
        <div className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-scada-border/75 px-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <WindLogo spinning={isOnline} className="h-9 w-9" />
            <span className="font-hero truncate text-[13px] font-bold tracking-[0.06em] text-scada-text">
              {t.brandTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.nav.closeMenu}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-scada-border bg-scada-panel/80 text-scada-muted hover:border-scada-primary/60 hover:text-scada-text transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="relative z-10 flex-1 space-y-1.5 p-3 overflow-y-auto">
          <div className="px-2 pb-1.5">
            <span className="scada-micro-label text-scada-subtle">{t.nav.hmiModules}</span>
          </div>
          {visibleRoutes.map((item) => {
            const Icon = item.icon;
            const routeKey = item.path as keyof typeof t.nav.routes;
            const label = t.nav.routes[routeKey]?.label ?? item.label;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'font-heading group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-all duration-200',
                    isActive
                      ? 'bg-scada-primary/15 text-scada-text border border-scada-primary/35 shadow-[0_0_16px_rgba(16,185,129,0.14)]'
                      : 'text-scada-muted border border-transparent hover:bg-scada-panel/70 hover:text-scada-text'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-scada-bright shadow-emerald-glow-sm"
                      />
                    )}
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        isActive ? 'text-scada-bright' : 'text-scada-primary/75 group-hover:text-scada-bright'
                      )}
                    />
                    <div className="flex flex-1 items-center justify-between min-w-0">
                      <span className="truncate">{label}</span>
                      <span className="font-telemetry text-[10px] text-scada-subtle">{item.sectionCode}</span>
                    </div>
                  </>
                )}
              </NavLink>
            );
          })}

          {/* Mobile Mode & Language Quick Controls */}
          <div className="mt-3 rounded-lg border border-scada-border/75 bg-scada-bg/75 p-3 space-y-3 backdrop-blur-md">
            <div className="space-y-1.5">
              <span className="scada-micro-label block text-scada-text/90">{t.topbar.dataSourceLabel}</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode('HARDWARE')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 font-hero text-[11px] font-semibold transition-all',
                    mode === 'HARDWARE'
                      ? 'border-scada-bright/50 bg-scada-primary/25 text-scada-bright'
                      : 'border-scada-border bg-scada-panel/70 text-scada-muted'
                  )}
                >
                  <Cpu className="h-3.5 w-3.5" />
                  {t.topbar.modeHardware}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('DEMO')}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 font-hero text-[11px] font-semibold transition-all',
                    mode === 'DEMO'
                      ? 'border-scada-warning/50 bg-scada-warning/20 text-scada-warning'
                      : 'border-scada-border bg-scada-panel/70 text-scada-muted'
                  )}
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  {t.topbar.modeDemo}
                </button>
              </div>
            </div>

            {mode === 'DEMO' && (
              <div className="space-y-1">
                <span className="scada-micro-label block text-scada-text/90">{t.topbar.scenarioPrefix}</span>
                <Select value={demoScenario} onValueChange={(v) => setDemoScenario(v as DemoScenario)}>
                  <SelectTrigger className="h-9 w-full bg-scada-panel/85 font-telemetry text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NORMAL">{t.scenarios.NORMAL}</SelectItem>
                    <SelectItem value="INA219_ERROR">{t.scenarios.INA219_ERROR}</SelectItem>
                    <SelectItem value="GPS_NO_FIX">{t.scenarios.GPS_NO_FIX}</SelectItem>
                    <SelectItem value="OFFLINE">{t.scenarios.OFFLINE}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-scada-border/60">
              <span className="scada-micro-label text-scada-text/90">{t.topbar.switchLanguage}</span>
              <LanguageSwitcher />
            </div>
          </div>
        </nav>

        <div className="relative z-10 border-t border-scada-border/75 p-3 space-y-2">
          <div className="rounded-lg border border-scada-border/80 bg-scada-panel/80 p-3 space-y-2 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Radio className="h-3.5 w-3.5 text-scada-bright shrink-0" />
                <span className="font-telemetry truncate text-xs font-semibold text-scada-text">{deviceId}</span>
              </div>
              <StatusBadge status={esp32Status} pulse={isOnline} />
            </div>
          </div>

          {profile && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-scada-border/80 bg-scada-panel/85 px-3 py-2 backdrop-blur-md">
              <div className="flex items-center gap-2 min-w-0">
                <User className="h-3.5 w-3.5 text-scada-bright shrink-0" />
                <div className="min-w-0">
                  <div className="truncate font-heading text-xs font-semibold text-scada-text">
                    {profile.full_name}
                  </div>
                  <div className="truncate font-telemetry text-[10px] text-scada-muted">
                    @{profile.username} · {profile.role.toUpperCase()}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  void logout();
                }}
                aria-label={t.auth.logout}
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-scada-border text-scada-danger hover:bg-scada-danger/10"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
