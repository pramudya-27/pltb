import * as React from 'react';
import { AlertCircle, AlertTriangle, Bell, CheckCheck, CheckCircle2, Info } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useLanguage } from '@/hooks/useLanguage';
import { formatShortTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import type { SystemEvent } from '@/types/telemetry';
import { StatusBadge } from '@/components/ui/status-badge';

function getEventIcon(event: SystemEvent) {
  if (event.severity === 'ERROR') {
    return <AlertCircle className="h-3.5 w-3.5 text-scada-danger shrink-0 mt-0.5" />;
  }
  if (event.severity === 'WARNING') {
    return <AlertTriangle className="h-3.5 w-3.5 text-scada-warning shrink-0 mt-0.5" />;
  }
  if (event.severity === 'NORMAL') {
    return <CheckCircle2 className="h-3.5 w-3.5 text-scada-success shrink-0 mt-0.5" />;
  }
  return <Info className="h-3.5 w-3.5 text-scada-primary shrink-0 mt-0.5" />;
}

export const NotificationMenu: React.FC = () => {
  const { events, unreadNotificationCount, markAllNotificationsRead, markNotificationRead } = useTelemetry();
  const { language, t } = useLanguage();
  const [filterMode, setFilterMode] = React.useState<'all' | 'alerts'>('all');

  const filteredEvents = React.useMemo(() => {
    if (filterMode === 'alerts') {
      return events.filter((e) => e.severity === 'WARNING' || e.severity === 'ERROR');
    }
    return events.slice(0, 15);
  }, [events, filterMode]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open PLTB notifications"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-scada-border bg-scada-panel/90 text-scada-text transition-colors hover:border-scada-primary/60 hover:bg-scada-panel-elevated"
        >
          <Bell className="h-4 w-4" />
          {unreadNotificationCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-scada-danger px-1 font-telemetry text-[10px] font-bold text-white">
              {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-[310px] sm:w-[370px] p-0">
        <div className="flex items-center justify-between border-b border-scada-border px-3.5 py-2.5">
          <div>
            <div className="text-xs font-semibold text-scada-text">{t.notifications.title}</div>
            <div className="font-telemetry text-[10px] text-scada-muted">
              {t.notifications.unreadCount(unreadNotificationCount)}
            </div>
          </div>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={unreadNotificationCount === 0}
            className="inline-flex items-center gap-1 rounded border border-scada-border bg-scada-secondary px-2 py-1 text-[11px] font-medium text-scada-primary transition-colors hover:bg-scada-panel-elevated disabled:opacity-40"
          >
            <CheckCheck className="h-3 w-3" />
            {t.notifications.markAllRead}
          </button>
        </div>

        <div className="flex items-center gap-1.5 border-b border-scada-border bg-scada-secondary/60 px-3 py-1.5">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={cn(
              'rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
              filterMode === 'all'
                ? 'bg-scada-panel text-scada-bright border border-scada-border'
                : 'text-scada-muted hover:text-scada-text'
            )}
          >
            {t.notifications.allEvents(events.length)}
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('alerts')}
            className={cn(
              'rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
              filterMode === 'alerts'
                ? 'bg-scada-panel text-scada-warning border border-scada-border'
                : 'text-scada-muted hover:text-scada-text'
            )}
          >
            {t.notifications.alarmsOnly}
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-scada-border/60">
          {filteredEvents.length === 0 ? (
            <div className="p-6 text-center text-xs text-scada-muted">{t.notifications.noAlarms}</div>
          ) : (
            filteredEvents.map((evt) => (
              <button
                key={evt.id}
                type="button"
                onClick={() => markNotificationRead(evt.id)}
                className={cn(
                  'flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-scada-panel-elevated',
                  !evt.read && 'bg-scada-primary/5'
                )}
              >
                {getEventIcon(evt)}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-scada-text">{evt.title[language]}</span>
                    {!evt.read && <span className="h-1.5 w-1.5 rounded-full bg-scada-bright shrink-0" />}
                  </div>
                  <p className="text-[11px] leading-relaxed text-scada-muted">{evt.description[language]}</p>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="font-telemetry text-[10px] text-scada-muted">
                      {evt.source} · {formatShortTime(evt.timestamp)}
                    </span>
                    <StatusBadge status={evt.severity} className="px-1.5 py-0 text-[9px]" />
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
