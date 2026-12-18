import * as React from 'react';
import { Outlet } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useLanguage } from '@/hooks/useLanguage';
import { StatusBadge } from '@/components/ui/status-badge';

export const AppShell: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { mode, mqttStatus } = useTelemetry();
  const { t } = useLanguage();

  const showDemoBanner = mode === 'DEMO';
  const showMqttErrorBanner =
    mode === 'HARDWARE' && (mqttStatus === 'ERROR' || mqttStatus === 'DISCONNECTED');

  return (
    <div className="flex h-screen h-[100dvh] w-full overflow-hidden bg-scada-bg text-scada-text">
      {/* Desktop Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      {/* Mobile Navigation Drawer */}
      <MobileDrawer open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main Column */}
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} sidebarCollapsed={sidebarCollapsed} />

        {(showDemoBanner || showMqttErrorBanner) && (
          <div
            className={
              showMqttErrorBanner
                ? 'shrink-0 border-b border-scada-danger/35 bg-scada-danger/10 px-3 py-1.5 sm:px-5 lg:px-6 flex items-center justify-between gap-2 text-[11px]'
                : 'shrink-0 border-b border-scada-warning/30 bg-scada-warning/10 px-3 py-1.5 sm:px-5 lg:px-6 flex items-center justify-between gap-2 text-[11px]'
            }
          >
            <div className="flex items-center gap-2 min-w-0">
              {showMqttErrorBanner ? (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-scada-danger shrink-0" />
                  <span className="text-scada-danger font-medium truncate">
                    {t.topbar.hardwareRibbonError}
                  </span>
                </>
              ) : (
                <>
                  <StatusBadge status="DEMO" />
                  <span className="text-scada-muted truncate">{t.topbar.demoRibbon}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Scrollable Content Workspace */}
        <main className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden px-3 py-3.5 sm:px-5 sm:py-5 lg:px-6">
          <div className="mx-auto w-full max-w-[1680px] min-w-0 pb-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
