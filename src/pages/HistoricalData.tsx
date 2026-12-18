import * as React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  Gauge,
  MapPin,
  RefreshCw,
  RotateCcw,
  Satellite,
  Search,
  Zap,
} from 'lucide-react';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useLanguage } from '@/hooks/useLanguage';
import { GeneratorMetricChart } from '@/components/charts/GeneratorMetricChart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  fetchSupabaseHistoryPage,
  fetchSupabaseHistorySeries,
  type HistorySortField,
  type HistoryTimeRange,
} from '@/services/historicalDataService';
import { exportTelemetryToCsv } from '@/utils/csvExport';
import {
  formatCurrent,
  formatDecimalCoordinate,
  formatPower,
  formatTimestamp,
  formatVoltage,
} from '@/utils/formatters';
import type { TelemetryRecord } from '@/types/telemetry';
import { cn } from '@/utils/cn';

const RANGE_OPTIONS: HistoryTimeRange[] = ['15m', '1h', '6h', '24h', '7d', 'all'];

export const HistoricalData: React.FC = () => {
  const { mode, history: demoOrLiveHistory } = useTelemetry();
  const { language, t } = useLanguage();

  const [timeRange, setTimeRange] = React.useState<HistoryTimeRange>('24h');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [sortField, setSortField] = React.useState<HistorySortField>('measured_at');
  const [sortDir, setSortDir] = React.useState<'asc' | 'desc'>('desc');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const [dbRows, setDbRows] = React.useState<TelemetryRecord[]>([]);
  const [dbTotalCount, setDbTotalCount] = React.useState(0);
  const [dbSeries, setDbSeries] = React.useState<TelemetryRecord[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [dbError, setDbError] = React.useState<string | null>(null);

  const loadSupabaseHistory = React.useCallback(async () => {
    if (mode !== 'HARDWARE') return;
    setLoading(true);
    setDbError(null);
    try {
      const [pageRes, seriesRes] = await Promise.all([
        fetchSupabaseHistoryPage({
          range: timeRange,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
          search: searchQuery || undefined,
          sortField,
          sortDir,
          page,
          pageSize,
        }),
        fetchSupabaseHistorySeries(timeRange, dateFrom || undefined, dateTo || undefined),
      ]);
      setDbRows(pageRes.records);
      setDbTotalCount(pageRes.totalCount);
      setDbSeries(seriesRes);
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Unable to load historical data');
    } finally {
      setLoading(false);
    }
  }, [mode, timeRange, dateFrom, dateTo, searchQuery, sortField, sortDir, page, pageSize]);

  React.useEffect(() => {
    void loadSupabaseHistory();
  }, [loadSupabaseHistory]);

  React.useEffect(() => {
    setPage(1);
  }, [timeRange, dateFrom, dateTo, searchQuery, pageSize, mode]);

  // Demo mode isolated series/table fallback
  const demoFiltered = React.useMemo(() => {
    if (mode !== 'DEMO') return [];
    const q = searchQuery.trim().toLowerCase();
    const fromMs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
    const toMs = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

    return demoOrLiveHistory.filter((r) => {
      const ms = new Date(r.timestamp).getTime();
      if (fromMs !== null && ms < fromMs) return false;
      if (toMs !== null && ms > toMs) return false;
      if (q) {
        const hay = `${r.device_id} ${r.timestamp} ${r.system_status} ${r.gps.status}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mode, demoOrLiveHistory, searchQuery, dateFrom, dateTo]);

  const tableRows = React.useMemo(() => {
    if (mode === 'HARDWARE') return dbRows;
    const start = (page - 1) * pageSize;
    return [...demoFiltered].reverse().slice(start, start + pageSize);
  }, [mode, dbRows, demoFiltered, page, pageSize]);

  const totalCount = mode === 'HARDWARE' ? dbTotalCount : demoFiltered.length;
  const chartSeries = mode === 'HARDWARE' ? dbSeries : demoFiltered;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);

  // Latest valid historical GPS fix in current series
  const latestHistoricalGps = React.useMemo(() => {
    for (let i = chartSeries.length - 1; i >= 0; i -= 1) {
      const row = chartSeries[i];
      if (row.gps.latitude !== null && row.gps.longitude !== null) {
        return row;
      }
    }
    return null;
  }, [chartSeries]);

  const handleSort = (field: HistorySortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleReset = () => {
    setTimeRange('24h');
    setDateFrom('');
    setDateTo('');
    setSearchQuery('');
    setSortField('measured_at');
    setSortDir('desc');
    setPage(1);
  };

  const rangeLabel = (r: HistoryTimeRange) => {
    if (r === 'all') return t.history.rangeAll;
    if (r === '7d') return t.history.range7d;
    return t.energy.ranges[r];
  };

  const renderSortIcon = (field: HistorySortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 opacity-45" />;
    return <span className="text-scada-bright font-bold">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  const chartRange = timeRange === '7d' || timeRange === 'all' ? '24h' : timeRange;

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 rounded-lg border border-scada-border/90 bg-scada-panel/90 px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between backdrop-blur-sm">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-hero text-base sm:text-lg font-bold tracking-tight text-scada-text">
              {t.history.title}
            </h2>
            <StatusBadge status="ADMIN" />
            <StatusBadge
              status={mode === 'HARDWARE' ? 'HARDWARE' : 'DEMO'}
              label={t.history.recordsCount(totalCount)}
            />
          </div>
          <p className="text-xs text-scada-muted">
            {mode === 'HARDWARE' ? t.history.subtitleHardware : t.history.subtitleDemo}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap items-center rounded-md border border-scada-border bg-scada-bg/85 p-0.5">
            {RANGE_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setTimeRange(r)}
                className={cn(
                  'rounded px-2 py-1 font-telemetry text-[11px] font-semibold transition-all whitespace-nowrap',
                  timeRange === r
                    ? 'bg-scada-primary/25 text-scada-bright border border-scada-primary/40'
                    : 'text-scada-muted hover:text-scada-text border border-transparent'
                )}
              >
                {rangeLabel(r)}
              </button>
            ))}
          </div>

          {mode === 'HARDWARE' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadSupabaseHistory()}
              disabled={loading}
              className="gap-1.5 h-8"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin text-scada-bright')} />
              <span>{t.history.refreshHistory}</span>
            </Button>
          )}

          <Button
            variant="default"
            size="sm"
            onClick={() => exportTelemetryToCsv(tableRows, mode)}
            disabled={tableRows.length === 0}
            className="gap-1.5 h-8"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.history.exportCsv}</span>
          </Button>
        </div>
      </div>

      {/* Supabase Unavailable Notice (never disrupts realtime MQTT!) */}
      {dbError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-scada-warning/45 bg-scada-warning/10 px-4 py-3 text-xs"
        >
          <AlertTriangle className="h-4 w-4 text-scada-warning shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-heading font-semibold text-scada-warning">
              {t.history.supabaseUnavailableTitle}
            </div>
            <p className="text-scada-text">{t.history.supabaseUnavailableDesc}</p>
            <p className="font-telemetry text-[11px] text-scada-muted">{dbError}</p>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <Card>
        <CardContent className="pt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-scada-muted" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.history.searchPlaceholder}
              aria-label={t.history.searchPlaceholder}
              className="pl-9 h-9 text-xs"
            />
          </div>

          <div className="lg:col-span-3">
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label={t.history.dateFromAria}
              className="h-9 text-xs font-telemetry"
            />
          </div>

          <div className="lg:col-span-3">
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label={t.history.dateToAria}
              className="h-9 text-xs font-telemetry"
            />
          </div>

          <div className="lg:col-span-1 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              title={t.history.resetFilters}
              aria-label={t.history.resetFilters}
              className="h-9 w-full lg:w-9 px-2"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Latest Historical GPS Summary Card */}
      <Card>
        <CardHeader className="pb-2.5">
          <CardTitle className="flex items-center gap-2 text-sm">
            <MapPin className="h-4 w-4 text-scada-bright" />
            <span>{t.history.gpsSummaryTitle}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 font-telemetry text-xs">
          <div className="rounded-md border border-scada-border/80 bg-scada-bg/50 px-3 py-2">
            <div className="scada-micro-label text-scada-muted">{t.history.colLatitude}</div>
            <div className="mt-1 text-sm font-bold text-scada-text">
              {latestHistoricalGps ? formatDecimalCoordinate(latestHistoricalGps.gps.latitude) : '—'}
            </div>
          </div>
          <div className="rounded-md border border-scada-border/80 bg-scada-bg/50 px-3 py-2">
            <div className="scada-micro-label text-scada-muted">{t.history.colLongitude}</div>
            <div className="mt-1 text-sm font-bold text-scada-text">
              {latestHistoricalGps ? formatDecimalCoordinate(latestHistoricalGps.gps.longitude) : '—'}
            </div>
          </div>
          <div className="rounded-md border border-scada-border/80 bg-scada-bg/50 px-3 py-2">
            <div className="scada-micro-label text-scada-muted flex items-center gap-1">
              <Satellite className="h-3 w-3 text-scada-bright" />
              <span>{t.history.colSatellites}</span>
            </div>
            <div className="mt-1 text-sm font-bold text-scada-text">
              {latestHistoricalGps?.gps.satellites ?? '—'}
            </div>
          </div>
          <div className="rounded-md border border-scada-border/80 bg-scada-bg/50 px-3 py-2">
            <div className="scada-micro-label text-scada-muted">{t.history.colTime}</div>
            <div className="mt-1 text-sm font-bold text-scada-bright">
              {latestHistoricalGps
                ? formatTimestamp(latestHistoricalGps.timestamp, 'yyyy-MM-dd HH:mm:ss', language)
                : '—'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3 Historical Charts (Voltage, Current, Power) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <GeneratorMetricChart
          testId="history-chart-voltage"
          title={t.energy.chartVoltageTitle}
          subtitle={t.energy.chartVoltageSub}
          unit="V"
          decimals={2}
          color="#34D399"
          gradientId="gradHistV"
          records={chartSeries}
          timeRange={chartRange}
          valueSelector={(r) => r.generator.voltage}
          mode={mode}
          icon={<Zap className="h-4 w-4 text-scada-bright shrink-0" />}
        />

        <GeneratorMetricChart
          testId="history-chart-current"
          title={t.energy.chartCurrentTitle}
          subtitle={t.energy.chartCurrentSub}
          unit="A"
          decimals={3}
          color="#10B981"
          gradientId="gradHistI"
          records={chartSeries}
          timeRange={chartRange}
          valueSelector={(r) => r.generator.current}
          mode={mode}
          icon={<Activity className="h-4 w-4 text-scada-primary shrink-0" />}
        />

        <GeneratorMetricChart
          testId="history-chart-power"
          title={t.energy.chartPowerTitle}
          subtitle={t.energy.chartPowerSub}
          unit="W"
          decimals={3}
          color="#6EE7B7"
          gradientId="gradHistP"
          records={chartSeries}
          timeRange={chartRange}
          valueSelector={(r) => r.generator.power}
          mode={mode}
          icon={<Gauge className="h-4 w-4 text-scada-bright shrink-0" />}
        />
      </div>

      {/* Historical Data Table */}
      <Card data-testid="admin-historical-table">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Database className="h-4 w-4 text-scada-bright" />
            <span>{t.history.title}</span>
          </CardTitle>
          <CardDescription>
            {t.history.recordsCount(totalCount)}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4 space-y-4">
          {tableRows.length === 0 ? (
            <div className="rounded-lg border border-dashed border-scada-border bg-scada-bg/50 px-4 py-10 text-center space-y-1.5">
              <div className="font-heading text-sm font-semibold text-scada-text">
                {searchQuery || dateFrom || dateTo ? t.history.noMatchingTitle : t.history.emptyHardwareTitle}
              </div>
              <p className="text-xs text-scada-muted max-w-lg mx-auto">
                {searchQuery || dateFrom || dateTo ? t.history.noMatchingDesc : t.history.emptyHardwareDesc}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-scada-border/90">
              <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-scada-border bg-scada-bg/90 text-[11px] font-semibold uppercase tracking-wider text-scada-muted">
                    <th className="px-3.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleSort('measured_at')}
                        className="inline-flex items-center gap-1.5 hover:text-scada-text"
                      >
                        <span>{t.history.colTime}</span>
                        {renderSortIcon('measured_at')}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('voltage')}
                        className="inline-flex items-center gap-1.5 hover:text-scada-text"
                      >
                        <span>{t.history.colVoltage}</span>
                        {renderSortIcon('voltage')}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('current')}
                        className="inline-flex items-center gap-1.5 hover:text-scada-text"
                      >
                        <span>{t.history.colCurrent}</span>
                        {renderSortIcon('current')}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('power')}
                        className="inline-flex items-center gap-1.5 hover:text-scada-text"
                      >
                        <span>{t.history.colPower}</span>
                        {renderSortIcon('power')}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleSort('latitude')}
                        className="inline-flex items-center gap-1.5 hover:text-scada-text"
                      >
                        <span>{t.history.colLatitude}</span>
                        {renderSortIcon('latitude')}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5">
                      <button
                        type="button"
                        onClick={() => handleSort('longitude')}
                        className="inline-flex items-center gap-1.5 hover:text-scada-text"
                      >
                        <span>{t.history.colLongitude}</span>
                        {renderSortIcon('longitude')}
                      </button>
                    </th>
                    <th className="px-3.5 py-2.5 text-right">{t.history.colSatellites}</th>
                    <th className="px-3.5 py-2.5">{t.history.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-scada-border/60 font-telemetry">
                  {tableRows.map((row) => {
                    const inaError = row.sensors.ina219 === 'ERROR';
                    const hasCoord = row.gps.latitude !== null && row.gps.longitude !== null;
                    return (
                      <tr
                        key={`${row.device_id}-${row.id}-${row.timestamp}`}
                        className="transition-colors hover:bg-scada-panel-elevated/60"
                      >
                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                          <div className="font-semibold text-scada-text">
                            {formatTimestamp(row.timestamp, 'yyyy-MM-dd HH:mm:ss', language)}
                          </div>
                          <div className="text-[10px] text-scada-subtle">{row.device_id}</div>
                        </td>
                        <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                          {inaError || row.generator.voltage === null ? (
                            <span className="text-scada-danger">N/A</span>
                          ) : (
                            <span className="text-scada-text font-medium">{formatVoltage(row.generator.voltage)} V</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                          {inaError || row.generator.current === null ? (
                            <span className="text-scada-danger">N/A</span>
                          ) : (
                            <span className="text-scada-text font-medium">{formatCurrent(row.generator.current)} A</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                          {inaError || row.generator.power === null ? (
                            <span className="text-scada-danger">N/A</span>
                          ) : (
                            <span className="text-scada-bright font-semibold">{formatPower(row.generator.power)} W</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                          {hasCoord ? (
                            formatDecimalCoordinate(row.gps.latitude)
                          ) : (
                            <span className="text-scada-warning">{row.gps.status}</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                          {hasCoord ? (
                            formatDecimalCoordinate(row.gps.longitude)
                          ) : (
                            <span className="text-scada-warning">{row.gps.status}</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                          {row.gps.satellites !== null ? row.gps.satellites : '—'}
                        </td>
                        <td className="px-3.5 py-2.5 whitespace-nowrap">
                          <StatusBadge status={row.system_status} className="px-1.5 py-0 text-[10px]" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-scada-muted">
              <div className="flex items-center gap-2.5">
                <span className="font-telemetry">
                  {t.history.showingRange(
                    (safePage - 1) * pageSize + 1,
                    Math.min(safePage * pageSize, totalCount),
                    totalCount
                  )}
                </span>
                <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
                  <SelectTrigger className="h-8 w-[96px] text-xs font-telemetry">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">{t.history.perPage(10)}</SelectItem>
                    <SelectItem value="25">{t.history.perPage(25)}</SelectItem>
                    <SelectItem value="50">{t.history.perPage(50)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  aria-label={t.history.prevPage}
                  className="h-8 px-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="px-2 font-telemetry text-scada-text">
                  {t.history.pageOf(safePage, totalPages)}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  aria-label={t.history.nextPage}
                  className="h-8 px-2"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
