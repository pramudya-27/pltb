import * as React from 'react';
import { Activity, AlertTriangle, Gauge, Zap } from 'lucide-react';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useLanguage } from '@/hooks/useLanguage';
import { StatusBadge } from '@/components/ui/status-badge';
import { SummaryKpiGrid } from '@/components/dashboard/SummaryKpiGrid';
import { GeneratorMetricChart } from '@/components/charts/GeneratorMetricChart';
import type { TimeRange } from '@/types/telemetry';
import { cn } from '@/utils/cn';

const TIME_RANGES: TimeRange[] = ['15m', '1h', '6h', '24h'];

export const EnergyMonitoring: React.FC = () => {
  const { mode, esp32Status, latest, getHistoryForRange } = useTelemetry();
  const { t } = useLanguage();
  const [timeRange, setTimeRange] = React.useState<TimeRange>('1h');

  const rangedRecords = React.useMemo(
    () => getHistoryForRange(timeRange),
    [getHistoryForRange, timeRange]
  );

  const ina219Status = latest?.sensors.ina219 ?? 'UNKNOWN';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header + Mobile-friendly Time Range Selector */}
      <div className="flex flex-col gap-3 rounded-lg border border-scada-border/90 bg-scada-panel/90 px-3.5 py-3 sm:px-4 sm:py-3.5 md:flex-row md:items-center md:justify-between backdrop-blur-sm">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h2 className="font-hero text-base sm:text-lg font-bold tracking-tight text-scada-text">
              {t.energy.heading}
            </h2>
            <StatusBadge status={esp32Status} pulse={esp32Status === 'ONLINE'} />
            {esp32Status === 'OFFLINE' && latest && <StatusBadge status="LAST_DATA" />}
          </div>
          <p className="text-xs text-scada-muted">{t.energy.subtitle}</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="hidden lg:inline scada-micro-label text-scada-muted">
            {t.energy.timeRangeLabel}:
          </span>
          <div
            role="group"
            aria-label={t.energy.timeRangeLabel}
            className="grid grid-cols-4 sm:inline-flex items-center rounded-md border border-scada-border bg-scada-bg/90 p-0.5"
          >
            {TIME_RANGES.map((range) => (
              <button
                key={range}
                type="button"
                data-range-btn={range}
                onClick={() => setTimeRange(range)}
                className={cn(
                  'rounded px-2 sm:px-2.5 py-1.5 text-center font-telemetry text-[11px] font-semibold transition-all whitespace-nowrap',
                  timeRange === range
                    ? 'bg-scada-primary/25 text-scada-bright border border-scada-primary/45'
                    : 'text-scada-muted hover:text-scada-text border border-transparent'
                )}
              >
                {t.energy.ranges[range]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* INA219 Failure Alert */}
      {ina219Status === 'ERROR' && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-scada-danger/50 bg-scada-danger/10 px-3.5 py-2.5 text-xs"
        >
          <AlertTriangle className="h-4 w-4 text-scada-danger shrink-0" />
          <p className="text-scada-text">{t.overview.ina219FailureBanner}</p>
        </div>
      )}

      {/* 3 Primary Generator KPIs (V, A, W) */}
      <SummaryKpiGrid latest={latest} esp32Status={esp32Status} />

      {/* 3 Dedicated Generator Charts */}
      <div className="space-y-4">
        <GeneratorMetricChart
          testId="chart-voltage"
          title={t.energy.chartVoltageTitle}
          subtitle={t.energy.chartVoltageSub}
          unit="V"
          decimals={2}
          color="#34D399"
          gradientId="gradGenVoltage"
          records={rangedRecords}
          timeRange={timeRange}
          valueSelector={(r) => r.generator.voltage}
          mode={mode}
          icon={<Zap className="h-4 w-4 text-scada-bright shrink-0" />}
        />

        <GeneratorMetricChart
          testId="chart-current"
          title={t.energy.chartCurrentTitle}
          subtitle={t.energy.chartCurrentSub}
          unit="A"
          decimals={3}
          color="#10B981"
          gradientId="gradGenCurrent"
          records={rangedRecords}
          timeRange={timeRange}
          valueSelector={(r) => r.generator.current}
          mode={mode}
          icon={<Activity className="h-4 w-4 text-scada-primary shrink-0" />}
        />

        <GeneratorMetricChart
          testId="chart-power"
          title={t.energy.chartPowerTitle}
          subtitle={t.energy.chartPowerSub}
          unit="W"
          decimals={3}
          color="#6EE7B7"
          gradientId="gradGenPower"
          records={rangedRecords}
          timeRange={timeRange}
          valueSelector={(r) => r.generator.power}
          mode={mode}
          icon={<Gauge className="h-4 w-4 text-scada-bright shrink-0" />}
        />
      </div>
    </div>
  );
};
