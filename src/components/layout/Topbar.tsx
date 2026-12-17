import * as React from 'react';
import { useLocation } from 'react-router-dom';
import {
  Cpu,
  FlaskConical,
  Menu,
  Moon,
  Pause,
  Play,
  RefreshCw,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { WindLogo } from '@/assets/WindLogo';
import { NAV_ROUTES } from '@/routes/routes';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { NotificationMenu } from '@/components/layout/NotificationMenu';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { DemoScenario } from '@/types/telemetry';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/utils/cn';

interface TopbarProps {
  onOpenMobileMenu: () => void;
  sidebarCollapsed?: boolean;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu, sidebarCollapsed = false }) => {
  const location = useLocation();
  const {
    mode,
    setMode,
    esp32Status,
    backendConnected,
    isLoadingHardware,
    refreshHardware,
    demoScenario,
    setDemoScenario,
    isDemoStreaming,
    setIsDemoStreaming,
  } = useTelemetry();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();

  const currentRoute = NAV_ROUTES.find((r) => r.path === location.pathname) ?? NAV_ROUTES[0];
  const routeKey = currentRoute.path as keyof typeof t.nav.routes;
  const routeCopy = t.nav.routes[routeKey] ?? t.nav.routes['/'];
  const isOnline = esp32Status === 'ONLINE';

  return (
    <header className="z-30 flex h-14 sm:h-16 shrink-0 items-center justify-between gap-2 border-b border-scada-border/90 bg-scada-secondary/85 px-2.5 sm:px-5 lg:px-6 backdrop-blur-md">
      {/* Left: Mobile Menu + Brand + Page Title */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t.nav.openMenu}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-scada-border bg-scada-panel/90 text-scada-text transition-colors hover:border-scada-primary/60 hover:text-scada-bright lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Mobile-only logo */}
        <div className="flex items-center gap-2 shrink-0 lg:hidden">
          <WindLogo spinning={isOnline} className="h-7 w-7" />
          <span className="font-hero hidden md:inline text-xs font-bold tracking-[0.06em] text-scada-text">
            {t.brandTitle}
          </span>
          <span className="hidden md:inline text-scada-border/90" aria-hidden="true">
            /
          </span>
        </div>

        {/* Desktop collapsed-sidebar brand text */}
        {sidebarCollapsed && (
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <span className="font-hero text-xs font-bold tracking-[0.06em] text-scada-text">{t.brandTitle}</span>
            <span className="text-scada-border/90" aria-hidden="true">
              /
            </span>
          </div>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden md:inline-block rounded border border-scada-primary/30 bg-scada-primary/10 px-1.5 py-0.5 font-telemetry text-[10px] font-semibold text-scada-bright shrink-0">
              {currentRoute.sectionCode}
            </span>
            <h1 className="font-heading truncate text-sm sm:text-[15px] font-bold tracking-tight text-scada-text">
              {routeCopy.label}
            </h1>
          </div>
          <p className="hidden xl:block truncate text-[11px] text-scada-muted">{routeCopy.description}</p>
        </div>
      </div>

      {/* Right Controls — Mobile-friendly & never clipped on 360px..1920px */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Mode Switcher (Hidden on tiny <sm mobile since it's cleanly in MobileDrawer; visible sm+) */}
        <div
          role="group"
          aria-label={t.topbar.dataSourceLabel}
          className="hidden sm:inline-flex h-9 items-center rounded-md border border-scada-border bg-scada-bg/90 p-0.5"
        >
          <button
            type="button"
            data-mode-btn="HARDWARE"
            onClick={() => setMode('HARDWARE')}
            className={cn(
              'inline-flex h-full items-center gap-1.5 rounded px-2 font-hero text-[11px] font-semibold tracking-wide transition-all duration-200',
              mode === 'HARDWARE'
                ? 'bg-scada-primary/25 text-scada-bright border border-scada-bright/45'
                : 'text-scada-muted hover:text-scada-text border border-transparent'
            )}
          >
            <Cpu className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline">{t.topbar.modeHardware}</span>
          </button>
          <button
            type="button"
            data-mode-btn="DEMO"
            onClick={() => setMode('DEMO')}
            className={cn(
              'inline-flex h-full items-center gap-1.5 rounded px-2 font-hero text-[11px] font-semibold tracking-wide transition-all duration-200',
              mode === 'DEMO'
                ? 'bg-scada-warning/20 text-scada-warning border border-scada-warning/45'
                : 'text-scada-muted hover:text-scada-text border border-transparent'
            )}
          >
            <FlaskConical className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline">{t.topbar.modeDemo}</span>
          </button>
        </div>

        {/* Flag Language Switcher */}
        <LanguageSwitcher compact className="md:hidden" />
        <LanguageSwitcher className="hidden md:inline-flex" />

        {/* Mode-specific secondary controls */}
        {mode === 'HARDWARE' ? (
          <>
            <div
              className={cn(
                'hidden 2xl:inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 font-telemetry text-[11px]',
                backendConnected
                  ? 'border-scada-primary/35 bg-scada-primary/10 text-scada-bright'
                  : 'border-scada-danger/40 bg-scada-danger/10 text-scada-danger'
              )}
            >
              {backendConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              <span>{backendConnected ? t.topbar.backendOk : t.topbar.backendDown}</span>
            </div>

            <Tooltip delayDuration={150}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => void refreshHardware()}
                  aria-label={t.topbar.refreshTooltip}
                  className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-md border border-scada-border bg-scada-panel/90 text-scada-text transition-all duration-200 hover:border-scada-primary/60 hover:bg-scada-panel-elevated hover:text-scada-bright"
                >
                  <RefreshCw className={cn('h-4 w-4', isLoadingHardware && 'animate-spin text-scada-bright')} />
                </button>
              </TooltipTrigger>
              <TooltipContent>{t.topbar.refreshTooltip}</TooltipContent>
            </Tooltip>
          </>
        ) : (
          <>
            <div className="hidden lg:flex items-center">
              <Select value={demoScenario} onValueChange={(v) => setDemoScenario(v as DemoScenario)}>
                <SelectTrigger
                  aria-label="Select DEMO scenario"
                  className="h-9 w-[140px] bg-scada-panel/90 font-telemetry text-[11px] hover:border-scada-warning/50 transition-colors"
                >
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

            <Tooltip delayDuration={150}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setIsDemoStreaming(!isDemoStreaming)}
                  aria-label={isDemoStreaming ? t.topbar.pauseTooltip : t.topbar.resumeTooltip}
                  className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-md border border-scada-border bg-scada-panel/90 px-2 text-xs font-medium text-scada-text transition-all duration-200 hover:border-scada-warning/60 hover:bg-scada-panel-elevated"
                >
                  {isDemoStreaming ? (
                    <>
                      <Pause className="h-3.5 w-3.5 text-scada-warning" />
                      <span className="hidden xl:inline font-hero text-[11px] font-semibold tracking-wide text-scada-warning">
                        {t.topbar.live}
                      </span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 text-scada-muted" />
                      <span className="hidden xl:inline font-hero text-[11px] font-semibold tracking-wide text-scada-muted">
                        {t.topbar.paused}
                      </span>
                    </>
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>{isDemoStreaming ? t.topbar.pauseTooltip : t.topbar.resumeTooltip}</TooltipContent>
            </Tooltip>
          </>
        )}

        <Tooltip delayDuration={150}>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.topbar.toggleThemeTooltip(theme === 'dark' ? 'light' : 'dark')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-scada-border bg-scada-panel/90 text-scada-text transition-all duration-200 hover:border-scada-primary/60 hover:bg-scada-panel-elevated"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-scada-warning" />
              ) : (
                <Moon className="h-4 w-4 text-scada-primary" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>{t.topbar.toggleThemeTooltip(theme === 'dark' ? 'light' : 'dark')}</TooltipContent>
        </Tooltip>

        <NotificationMenu />
      </div>
    </header>
  );
};
