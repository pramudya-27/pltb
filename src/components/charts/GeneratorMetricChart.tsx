import * as React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/hooks/useLanguage';
import { computeMetricStats, formatAxisTime, formatTimestamp } from '@/utils/formatters';
import type { TelemetryRecord, TimeRange } from '@/types/telemetry';
import { cn } from '@/utils/cn';

interface GeneratorMetricChartProps {
  title: string;
  subtitle: string;
  unit: 'V' | 'A' | 'W';
  decimals: number;
  color: string;
  gradientId: string;
  records: TelemetryRecord[];
  timeRange: TimeRange;
  valueSelector: (r: TelemetryRecord) => number | null;
  mode: 'HARDWARE' | 'DEMO';
  icon: React.ReactNode;
  testId: string;
}

export const GeneratorMetricChart: React.FC<GeneratorMetricChartProps> = ({
  title,
  subtitle,
  unit,
  decimals,
  color,
  gradientId,
  records,
  timeRange,
  valueSelector,
  mode,
  icon,
  testId,
}) => {
  const { language, t } = useLanguage();

  const stats = React.useMemo(
    () => computeMetricStats(records, valueSelector),
    [records, valueSelector]
  );

  const chartData = React.useMemo(
    () =>
      records.map((r) => ({
        timestamp: r.timestamp,
        label: formatAxisTime(r.timestamp, timeRange === '24h'),
        value: valueSelector(r),
      })),
    [records, timeRange, valueSelector]
  );

  const fmt = (val: number | null) =>
    val === null || !Number.isFinite(val) ? '—' : `${val.toFixed(decimals)} ${unit}`;

  return (
    <Card data-testid={testId} className="min-w-0">
      <CardHeader className="flex flex-col gap-3 border-b border-scada-border/75 pb-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
            {icon}
            <span className="truncate">{title}</span>
          </CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>

        <span className="font-telemetry text-[11px] text-scada-muted shrink-0">
          {t.energy.samplesCount(stats.validCount)}
        </span>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* 4 Computed Historical Statistics (Latest, Average, Minimum, Maximum) */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { key: 'latest', label: t.energy.statLatest, value: fmt(stats.latest), highlight: true },
            { key: 'avg', label: t.energy.statAvg, value: fmt(stats.avg), highlight: false },
            { key: 'min', label: t.energy.statMin, value: fmt(stats.min), highlight: false },
            { key: 'max', label: t.energy.statMax, value: fmt(stats.max), highlight: false },
          ].map((item) => (
            <div
              key={item.key}
              data-testid={`${testId}-stat-${item.key}`}
              className="rounded-md border border-scada-border/80 bg-scada-bg/55 px-3 py-2"
            >
              <div className="scada-micro-label text-scada-muted">{item.label}</div>
              <div
                className={cn(
                  'mt-1 font-telemetry text-sm font-bold tabular-nums',
                  item.highlight ? 'text-scada-bright' : 'text-scada-text'
                )}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* Time-series Area Chart */}
        {stats.validCount === 0 ? (
          <div className="flex h-[240px] flex-col items-center justify-center rounded-lg border border-dashed border-scada-border bg-scada-bg/40 px-4 text-center">
            <p className="font-heading text-sm font-semibold text-scada-text">{t.energy.noDataInRange}</p>
            <p className="mt-1 max-w-md text-xs text-scada-muted">
              {mode === 'HARDWARE' ? t.energy.noDataHintHardware : t.energy.noDataHintDemo}
            </p>
          </div>
        ) : (
          <div className="h-[250px] sm:h-[275px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(37, 66, 52, 0.55)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#A7B8AC', fontSize: 11, fontFamily: 'Inter, monospace' }}
                  axisLine={{ stroke: '#254234' }}
                  tickLine={false}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fill: '#A7B8AC', fontSize: 11, fontFamily: 'Inter, monospace' }}
                  axisLine={{ stroke: '#254234' }}
                  tickLine={false}
                  width={56}
                  domain={['auto', 'auto']}
                  tickFormatter={(v: number) => `${v.toFixed(decimals === 3 ? 2 : 1)}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1B15',
                    borderColor: '#254234',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#ECFDF5',
                  }}
                  labelFormatter={(_label, payload) => {
                    const iso = payload?.[0]?.payload?.timestamp as string | undefined;
                    return iso ? formatTimestamp(iso, 'yyyy-MM-dd HH:mm:ss', language) : '';
                  }}
                  formatter={(value: unknown) => {
                    if (typeof value !== 'number' || !Number.isFinite(value)) {
                      return ['N/A (Error)', title];
                    }
                    return [`${value.toFixed(decimals)} ${unit}`, title];
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={2.2}
                  fill={`url(#${gradientId})`}
                  connectNulls={false}
                  isAnimationActive={false}
                  dot={{ r: chartData.length <= 24 ? 3 : 0, fill: color, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#ECFDF5', stroke: color, strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
