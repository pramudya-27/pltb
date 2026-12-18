import * as React from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen, Radio, User } from 'lucide-react';
import { WindLogo } from '@/assets/WindLogo';
import { SidebarVisualLayer } from '@/components/layout/SidebarVisualLayer';
import { NAV_ROUTES } from '@/routes/routes';
import { cn } from '@/utils/cn';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { StatusBadge } from '@/components/ui/status-badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggleCollapse }) => {
  const { mode, deviceId, esp32Status } = useTelemetry();
  const { profile, role, logout } = useAuth();
  const { t } = useLanguage();
  const isOnline = esp32Status === 'ONLINE';
  const isOffline = esp32Status === 'OFFLINE';

  const visibleRoutes = React.useMemo(
    () => NAV_ROUTES.filter((item) => (role ? item.roles.includes(role) : false)),
    [role]
  );

  return (
    <aside
      aria-label="Primary PLTB Navigation"
      className={cn(
        'sidebar-futuristic hidden lg:flex h-full flex-col shrink-0 border-r border-scada-border/90 transition-[width] duration-200 select-none overflow-hidden',
        collapsed ? 'w-[84px]' : 'w-[272px]'
      )}
    >
      <SidebarVisualLayer />

      {/* Brand Header — HAYANAKA AEROTECH only */}
      <div
        className={cn(
          'relative z-10 flex h-16 shrink-0 items-center border-b border-scada-border/75 backdrop-blur-[2px]',
          collapsed ? 'justify-center px-2' : 'justify-between gap-2.5 px-4'
        )}
      >
        <div className={cn('flex items-center min-w-0', collapsed ? 'justify-center' : 'gap-2.5')}>
          <WindLogo spinning={isOnline} className="h-9 w-9" />
          {!collapsed && (
            <span className="font-hero truncate text-[13px] font-bold tracking-[0.06em] text-scada-text">
              {t.brandTitle}
            </span>
          )}
        </div>

        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={t.nav.collapseSidebar}
            title={t.nav.collapseSidebar}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-scada-border/80 bg-scada-panel/80 text-scada-muted backdrop-blur-sm transition-all duration-200 hover:border-scada-primary/60 hover:bg-scada-panel-elevated hover:text-scada-bright"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Expand Button Row when Collapsed */}
      {collapsed ? (
        <div className="relative z-10 flex justify-center border-b border-scada-border/55 px-3 py-2.5">
          <Tooltip delayDuration={120}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={t.nav.expandSidebar}
                className="inline-flex h-10 w-11 items-center justify-center rounded-lg border border-scada-border/85 bg-scada-panel/80 text-scada-muted backdrop-blur-sm transition-all duration-200 hover:border-scada-primary/60 hover:bg-scada-panel-elevated hover:text-scada-bright"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="font-heading font-semibold">
              {t.nav.expandSidebar}
            </TooltipContent>
          </Tooltip>
        </div>
      ) : (
        <div className="relative z-10 px-4 pt-4 pb-1.5">
          <span className="scada-micro-label text-scada-subtle">{t.nav.hmiModules}</span>
        </div>
      )}

      {/* Role-Filtered Navigation Links */}
      <nav
        className={cn(
          'relative z-10 flex-1 overflow-y-auto',
          collapsed ? 'space-y-2 px-3 py-3' : 'space-y-1.5 p-3'
        )}
      >
        {visibleRoutes.map((item) => {
          const Icon = item.icon;
          const routeKey = item.path as keyof typeof t.nav.routes;
          const label = t.nav.routes[routeKey]?.label ?? item.label;

          const linkEl = (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'font-heading group relative flex items-center rounded-lg text-[13.5px] font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-scada-primary/70',
                  collapsed ? 'mx-auto h-11 w-11 justify-center p-0' : 'gap-3 px-3 py-2.5',
                  isActive
                    ? 'bg-scada-primary/15 text-scada-text border border-scada-primary/35 shadow-[0_0_18px_rgba(16,185,129,0.14)] backdrop-blur-sm'
                    : 'text-scada-muted border border-transparent hover:bg-scada-panel/65 hover:border-scada-border/60 hover:text-scada-text'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-scada-bright shadow-emerald-glow-sm"
                    />
                  )}
                  <Icon
                    className={cn(
                      'shrink-0 transition-colors duration-200',
                      collapsed ? 'h-[18px] w-[18px]' : 'h-4 w-4',
                      isActive ? 'text-scada-bright' : 'text-scada-primary/75 group-hover:text-scada-bright'
                    )}
                  />
                  {!collapsed && (
                    <div className="flex flex-1 items-center justify-between min-w-0">
                      <span className="truncate">{label}</span>
                      <span
                        className={cn(
                          'font-telemetry text-[10px] font-medium transition-colors',
                          isActive ? 'text-scada-bright/90' : 'text-scada-subtle group-hover:text-scada-muted'
                        )}
                      >
                        {item.sectionCode}
                      </span>
                    </div>
                  )}
                </>
              )}
            </NavLink>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.path} delayDuration={120}>
                <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                <TooltipContent side="right" className="flex items-center gap-2 font-heading">
                  <span className="font-semibold">{label}</span>
                  <span className="font-telemetry text-[10px] text-scada-muted">{item.sectionCode}</span>
                </TooltipContent>
              </Tooltip>
            );
          }

          return linkEl;
        })}
      </nav>

      {/* Node + Authenticated User Footer */}
      <div className="relative z-10 shrink-0 border-t border-scada-border/75 p-3 space-y-2 backdrop-blur-[2px]">
        {collapsed ? (
          <Tooltip delayDuration={120}>
            <TooltipTrigger asChild>
              <div className="mx-auto flex w-12 flex-col items-center gap-1 rounded-lg border border-scada-border/80 bg-scada-panel/80 py-2 backdrop-blur-md">
                <span
                  className={cn(
                    'h-2.5 w-2.5 rounded-full',
                    isOnline
                      ? 'bg-scada-success shadow-emerald-glow-sm animate-pulse-subtle'
                      : isOffline
                        ? 'bg-scada-danger'
                        : 'bg-zinc-400'
                  )}
                />
                <span className="font-telemetry text-[9px] font-semibold uppercase text-scada-muted">
                  {isOnline ? t.nav.shortOn : isOffline ? t.nav.shortOff : t.nav.shortUnk}
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">
              <div className="space-y-1">
                <div className="font-heading font-semibold">{deviceId}</div>
                <div className="text-scada-muted">
                  {t.nav.statusLabel}: {t.status[esp32Status]}
                </div>
                {profile && (
                  <div className="text-scada-bright font-telemetry text-[11px]">
                    {profile.username} ({profile.role.toUpperCase()})
                  </div>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        ) : (
          <>
            <div className="rounded-lg border border-scada-border/80 bg-scada-panel/85 p-2.5 space-y-2 backdrop-blur-md">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Radio className="h-3.5 w-3.5 text-scada-bright shrink-0" />
                  <span className="font-telemetry text-[11px] font-semibold text-scada-text truncate">
                    {deviceId}
                  </span>
                </div>
                <StatusBadge status={esp32Status} pulse={isOnline} className="px-1.5 py-0 text-[10px]" />
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-scada-muted">
                <span>{t.nav.source}</span>
                <span
                  className={cn(
                    'font-telemetry font-medium truncate',
                    mode === 'HARDWARE' ? 'text-scada-bright' : 'text-scada-warning'
                  )}
                >
                  {mode === 'HARDWARE' ? t.nav.hardwareSource : t.nav.demoSource}
                </span>
              </div>
            </div>

            {profile && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-scada-border/80 bg-scada-panel/85 px-2.5 py-2 backdrop-blur-md">
                <div className="flex items-center gap-2 min-w-0">
                  <User className="h-3.5 w-3.5 text-scada-bright shrink-0" />
                  <div className="min-w-0">
                    <div className="truncate font-heading text-xs font-semibold text-scada-text">
                      {profile.full_name}
                    </div>
                    <div className="truncate font-telemetry text-[10px] text-scada-muted">
                      @{profile.username}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <StatusBadge
                    status={profile.role === 'admin' ? 'ADMIN' : 'USER'}
                    className="px-1.5 py-0 text-[9px]"
                  />
                  <button
                    type="button"
                    onClick={() => void logout()}
                    title={t.auth.logout}
                    aria-label={t.auth.logout}
                    data-testid="sidebar-logout-btn"
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-scada-border/80 text-scada-muted transition-colors hover:border-scada-danger/60 hover:bg-scada-danger/10 hover:text-scada-danger"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
