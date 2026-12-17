import * as React from 'react';
import { Activity, AlertTriangle, Gauge, Zap } from 'lucide-react';
import type { Esp32ConnectionStatus, TelemetryRecord } from '@/types/telemetry';
import { useLanguage } from '@/hooks/useLanguage';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatCurrent, formatPower, formatVoltage } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface SummaryKpiGridProps {
  latest: TelemetryRecord | null;
  esp32Status: Esp32ConnectionStatus;
}

export const SummaryKpiGrid: React.FC<SummaryKpiGridProps> = ({ latest, esp32Status }) => {
  const { t } = useLanguage();

  const ina219Status = latest?.sensors.ina219 ?? 'UNKNOWN';
  const isInaError = ina219Status === 'ERROR';
  const isOffline = esp32Status === 'OFFLINE';

  const cards = [
    {
      id: 'voltage',
      testId: 'kpi-voltage',
      label: t.overview.voltageLabel,
      subtitle: t.overview.voltageSub,
      value: isInaError ? '—' : formatVoltage(latest?.generator.voltage ?? null),
      unit: 'V',
      hasValue: !isInaError && latest?.generator.voltage !== null && latest?.generator.voltage !== undefined,
      icon: Zap,
      accent: 'text-scada-bright',
      warningNote: null as string | null,
    },
    {
      id: 'current',
      testId: 'kpi-current',
      label: t.overview.currentLabel,
      subtitle: t.overview.currentSub,
      value: isInaError ? '—' : formatCurrent(latest?.generator.current ?? null),
      unit: 'A',
      hasValue: !isInaError && latest?.generator.current !== null && latest?.generator.current !== undefined,
      icon: Activity,
      accent: 'text-scada-primary',
      warningNote: null as string | null,
    },
    {
      id: 'power',
      testId: 'kpi-power',
      label: t.overview.powerLabel,
      subtitle: t.overview.powerSub,
      value: isInaError ? '—' : formatPower(latest?.generator.power ?? null),
      unit: 'W',
      hasValue: !isInaError && latest?.generator.power !== null && latest?.generator.power !== undefined,
      icon: Gauge,
      accent: 'text-scada-bright',
      warningNote: latest?.generator.power_consistency_warning ? t.overview.powerWarningHint : null,
    },
  ];

  return (
    <section aria-label="Generator KPIs" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card
            key={card.id}
            data-testid={card.testId}
            className={cn(
              'scada-panel-hover relative overflow-hidden p-3.5 sm:p-5 flex flex-col justify-between gap-3',
              isInaError && 'border-scada-danger/45 bg-scada-danger/5',
              !isInaError && isOffline && 'border-scada-warning/35'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="scada-micro-label text-scada-muted truncate">{card.label}</div>
                <div className="text-[11px] text-scada-subtle truncate mt-0.5">{card.subtitle}</div>
              </div>
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors',
                  isInaError
                    ? 'border-scada-danger/40 bg-scada-danger/15 text-scada-danger'
                    : 'border-scada-primary/25 bg-scada-secondary/80',
                  !isInaError && card.accent
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span
                data-testid={`${card.testId}-value`}
                className={cn(
                  'font-hero text-2xl sm:text-[32px] font-bold tracking-tight tabular-nums leading-none',
                  isInaError
                    ? 'text-scada-danger'
                    : card.hasValue
                      ? 'text-scada-text'
                      : 'text-scada-muted'
                )}
              >
                {card.value}
              </span>
              {card.hasValue && (
                <span className="font-telemetry text-sm font-semibold text-scada-muted">{card.unit}</span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-scada-border/60 pt-2.5">
              {isInaError ? (
                <span className="inline-flex items-center gap-1 font-telemetry text-[11px] font-semibold text-scada-danger">
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                  {t.overview.sensorErrorValue}
                </span>
              ) : !card.hasValue ? (
                <span className="font-telemetry text-[11px] text-scada-muted">{t.overview.unavailableValue}</span>
              ) : card.warningNote ? (
                <span className="font-telemetry text-[11px] text-scada-warning truncate">{card.warningNote}</span>
              ) : (
                <span className="font-telemetry text-[11px] text-scada-muted">
                  INA219: {t.status[ina219Status]}
                </span>
              )}

              {isOffline && latest ? (
                <StatusBadge status="LAST_DATA" className="px-1.5 py-0 text-[10px]" />
              ) : (
                <StatusBadge status={ina219Status} className="px-1.5 py-0 text-[10px]" />
              )}
            </div>
          </Card>
        );
      })}
    </section>
  );
};
