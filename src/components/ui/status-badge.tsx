import * as React from 'react';
import { cn } from '@/utils/cn';
import { useLanguage } from '@/hooks/useLanguage';
import type {
  Esp32ConnectionStatus,
  GpsStatus,
  SensorStatus,
  SystemHealthStatus,
} from '@/types/telemetry';

export type StatusBadgeValue =
  | Esp32ConnectionStatus
  | SensorStatus
  | GpsStatus
  | SystemHealthStatus
  | 'HARDWARE'
  | 'DEMO'
  | 'LAST_DATA'
  | 'INFO'
  | 'ADMIN'
  | 'USER'
  | 'INACTIVE'
  | 'CONNECTED'
  | 'DISCONNECTED';

interface StatusBadgeProps {
  status: StatusBadgeValue;
  label?: string;
  pulse?: boolean;
  className?: string;
}

const STATUS_STYLE_MAP: Record<StatusBadgeValue, { container: string; dot: string }> = {
  ONLINE: {
    container:
      'border-scada-bright/50 bg-scada-success/15 text-scada-bright shadow-[0_0_10px_rgba(16,185,129,0.22)]',
    dot: 'bg-scada-bright',
  },
  CONNECTED: {
    container: 'border-scada-bright/45 bg-scada-success/15 text-scada-bright',
    dot: 'bg-scada-bright',
  },
  ACTIVE: {
    container: 'border-scada-success/45 bg-scada-success/15 text-scada-bright',
    dot: 'bg-scada-success',
  },
  FIX: {
    container: 'border-scada-success/45 bg-scada-success/15 text-scada-bright',
    dot: 'bg-scada-success',
  },
  NORMAL: {
    container: 'border-scada-success/40 bg-scada-success/15 text-scada-bright',
    dot: 'bg-scada-success',
  },
  HARDWARE: {
    container:
      'border-scada-bright/50 bg-scada-primary/20 text-scada-bright shadow-[0_0_10px_rgba(16,185,129,0.2)]',
    dot: 'bg-scada-bright',
  },
  ADMIN: {
    container:
      'border-scada-bright/55 bg-scada-primary/20 text-scada-bright shadow-[0_0_10px_rgba(16,185,129,0.2)]',
    dot: 'bg-scada-bright',
  },
  USER: {
    container: 'border-scada-border bg-scada-secondary text-scada-text',
    dot: 'bg-scada-muted',
  },
  WARNING: {
    container: 'border-scada-warning/45 bg-scada-warning/15 text-scada-warning',
    dot: 'bg-scada-warning',
  },
  'NO FIX': {
    container: 'border-scada-warning/45 bg-scada-warning/15 text-scada-warning',
    dot: 'bg-scada-warning',
  },
  DEMO: {
    container: 'border-scada-warning/45 bg-scada-warning/15 text-scada-warning',
    dot: 'bg-scada-warning',
  },
  LAST_DATA: {
    container: 'border-scada-warning/50 bg-scada-warning/15 text-scada-warning',
    dot: 'bg-scada-warning',
  },
  OFFLINE: {
    container: 'border-scada-danger/50 bg-scada-danger/15 text-scada-danger',
    dot: 'bg-scada-danger',
  },
  DISCONNECTED: {
    container: 'border-scada-danger/45 bg-scada-danger/15 text-scada-danger',
    dot: 'bg-scada-danger',
  },
  ERROR: {
    container: 'border-scada-danger/50 bg-scada-danger/15 text-scada-danger',
    dot: 'bg-scada-danger',
  },
  INACTIVE: {
    container: 'border-scada-danger/40 bg-scada-danger/10 text-scada-danger',
    dot: 'bg-scada-danger',
  },
  UNKNOWN: {
    container: 'border-zinc-500/40 bg-zinc-500/15 text-zinc-300',
    dot: 'bg-zinc-400',
  },
  INFO: {
    container: 'border-scada-primary/40 bg-scada-primary/15 text-scada-bright',
    dot: 'bg-scada-primary',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label, pulse = false, className }) => {
  const { t } = useLanguage();
  const style = STATUS_STYLE_MAP[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap font-telemetry transition-all duration-200',
        style.container,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn('h-1.5 w-1.5 rounded-full shrink-0', style.dot, pulse && 'animate-pulse-subtle')}
      />
      <span>{label ?? t.status[status]}</span>
    </span>
  );
};
