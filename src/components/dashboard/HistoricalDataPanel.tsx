import * as React from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useLanguage } from '@/hooks/useLanguage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  formatCurrent,
  formatDecimalCoordinate,
  formatPower,
  formatTimestamp,
  formatVoltage,
} from '@/utils/formatters';
import { exportTelemetryToCsv } from '@/utils/csvExport';
import type { SystemHealthStatus, TelemetryRecord, TimeRange } from '@/types/telemetry';
import { cn } from '@/utils/cn';

type SortField = 'timestamp' | 'voltage' | 'current' | 'power' | 'latitude' | 'longitude' | 'status';
type SortDirection = 'asc' | 'desc';
type HistoryRangeFilter = TimeRange | 'all';

const RANGE_OPTIONS: HistoryRangeFilter[] = ['15m', '1h', '6h', '24h', 'all'];

export const HistoricalDataPanel: React.FC = () => {
  const { mode, history, getHistoryForRange } = useTelemetry();
  const { language, t } = useLanguage();

  const [timeRange, setTimeRange] = React.useState<HistoryRangeFilter>('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | SystemHealthStatus>('ALL');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [sortField, setSortField] = React.useState<SortField>('timestamp');
  const [sortDir, setSortDir] = React.useState<SortDirection>('desc');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const rangeRows = React.useMemo(() => getHistoryForRange(timeRange), [getHistoryForRange, timeRange]);

  const filteredData = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const fromMs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
    const toMs = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

    const filtered = rangeRows.filter((row) => {
      if (statusFilter !== 'ALL' && row.system_status !== statusFilter) return false;

      const tsMs = new Date(row.timestamp).getTime();
      if (fromMs !== null && tsMs < fromMs) return false;
      if (toMs !== null && tsMs > toMs) return false;

      if (q) {
        const hay = [
          String(row.id),
          row.device_id,
          formatTimestamp(row.timestamp, 'yyyy-MM-dd HH:mm:ss', language),
          row.generator.voltage !== null ? row.generator.voltage.toFixed(2) : 'n/a',
          row.generator.current !== null ? row.generator.current.toFixed(3) : 'n/a',
          row.generator.power !== null ? row.generator.power.toFixed(3) : 'n/a',
          row.gps.latitude !== null ? row.gps.latitude.toFixed(6) : 'no fix',
          row.gps.longitude !== null ? row.gps.longitude.toFixed(6) : 'no fix',
          row.gps.status,
          row.sensors.ina219,
          row.system_status,
          t.status[row.system_status],
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const compareNum = (a: number | null, b: number | null) => {
      if (a === null && b === null) return 0;
      if (a === null) return -1;
      if (b === null) return 1;
      return a - b;
    };

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'timestamp') {
        cmp = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      } else if (sortField === 'voltage') {
        cmp = compareNum(a.generator.voltage, b.generator.voltage);
      } else if (sortField === 'current') {
        cmp = compareNum(a.generator.current, b.generator.current);
      } else if (sortField === 'power') {
        cmp = compareNum(a.generator.power, b.generator.power);
      } else if (sortField === 'latitude') {
        cmp = compareNum(a.gps.latitude, b.gps.latitude);
      } else if (sortField === 'longitude') {
        cmp = compareNum(a.gps.longitude, b.gps.longitude);
      } else {
        cmp = a.system_status.localeCompare(b.system_status);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rangeRows, searchQuery, statusFilter, dateFrom, dateTo, sortField, sortDir, language, t.status]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);

  React.useEffect(() => {
    setPage(1);
  }, [timeRange, searchQuery, statusFilter, dateFrom, dateTo, pageSize, mode]);

  const paginatedRows: TelemetryRecord[] = React.useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleResetFilters = () => {
    setTimeRange('all');
    setSearchQuery('');
    setStatusFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setSortField('timestamp');
    setSortDir('desc');
  };

  const handleExportCsv = () => {
    exportTelemetryToCsv(filteredData, mode);
  };

  const rangeLabel = (r: HistoryRangeFilter) => {
    if (r === 'all') return t.history.rangeAll;
    return t.energy.ranges[r];
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 opacity-45" />;
    return <span className="text-scada-bright font-bold">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <Card className="min-w-0" data-testid="historical-data-panel">
      <CardHeader className="flex flex-col gap-3 border-b border-scada-border/80 pb-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="h-4 w-4 text-scada-bright shrink-0" />
            <span>{t.history.title}</span>
          </CardTitle>
          <CardDescription>
            {mode === 'HARDWARE' ? t.history.subtitleHardware : t.history.subtitleDemo}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Time Range Quick Selector — wraps cleanly on 360px mobile */}
          <div className="inline-flex flex-wrap items-center rounded-md border border-scada-border bg-scada-bg/85 p-0.5 max-w-full">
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

          <div className="flex items-center gap-2 ml-auto sm:ml-0">
            <StatusBadge
              status={mode === 'HARDWARE' ? 'HARDWARE' : 'DEMO'}
              label={t.history.recordsCount(filteredData.length)}
            />

            <Button
              variant="default"
              size="sm"
              onClick={handleExportCsv}
              disabled={filteredData.length === 0}
              className="gap-1.5 h-8"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.history.exportCsv}</span>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Filter Toolbar */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-12">
          <div className="relative xl:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-scada-muted" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.history.searchPlaceholder}
              aria-label={t.history.searchPlaceholder}
              className="pl-9 h-9 text-xs"
            />
          </div>

          <div className="xl:col-span-2">
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as 'ALL' | SystemHealthStatus)}
            >
              <SelectTrigger className="h-9 text-xs font-telemetry">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">{t.history.statusAll}</SelectItem>
                <SelectItem value="NORMAL">{t.status.NORMAL}</SelectItem>
                <SelectItem value="WARNING">{t.status.WARNING}</SelectItem>
                <SelectItem value="ERROR">{t.status.ERROR}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="xl:col-span-2">
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label={t.history.dateFromAria}
              className="h-9 text-xs font-telemetry"
            />
          </div>

          <div className="xl:col-span-2">
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label={t.history.dateToAria}
              className="h-9 text-xs font-telemetry"
            />
          </div>

          <div className="xl:col-span-1 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetFilters}
              title={t.history.resetFilters}
              aria-label={t.history.resetFilters}
              className="h-9 w-full xl:w-9 px-2"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Data Table — Exact 7 Columns */}
        {history.length === 0 ? (
          <div className="rounded-lg border border-dashed border-scada-border bg-scada-bg/50 px-4 py-10 text-center space-y-1.5">
            <div className="font-heading text-sm font-semibold text-scada-text">{t.history.emptyHardwareTitle}</div>
            <p className="text-xs text-scada-muted max-w-lg mx-auto">{t.history.emptyHardwareDesc}</p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="rounded-lg border border-dashed border-scada-border bg-scada-bg/50 px-4 py-10 text-center space-y-2">
            <div className="font-heading text-sm font-semibold text-scada-text">{t.history.noMatchingTitle}</div>
            <p className="text-xs text-scada-muted">{t.history.noMatchingDesc}</p>
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              {t.history.resetFilters}
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-scada-border/90">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-scada-border bg-scada-bg/90 text-[11px] font-semibold uppercase tracking-wider text-scada-muted">
                  <th className="px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSort('timestamp')}
                      className="inline-flex items-center gap-1.5 hover:text-scada-text"
                    >
                      <span>{t.history.colTime}</span>
                      {renderSortIcon('timestamp')}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('voltage')}
                      className="inline-flex items-center justify-end gap-1.5 hover:text-scada-text"
                    >
                      <span>{t.history.colVoltage}</span>
                      {renderSortIcon('voltage')}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('current')}
                      className="inline-flex items-center justify-end gap-1.5 hover:text-scada-text"
                    >
                      <span>{t.history.colCurrent}</span>
                      {renderSortIcon('current')}
                    </button>
                  </th>
                  <th className="px-3.5 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('power')}
                      className="inline-flex items-center justify-end gap-1.5 hover:text-scada-text"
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
                  <th className="px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleSort('status')}
                      className="inline-flex items-center gap-1.5 hover:text-scada-text"
                    >
                      <span>{t.history.colStatus}</span>
                      {renderSortIcon('status')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-scada-border/60 font-telemetry">
                {paginatedRows.map((row) => {
                  const inaError = row.sensors.ina219 === 'ERROR';
                  const gpsHasCoord = row.gps.latitude !== null && row.gps.longitude !== null;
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
                          <span className="text-scada-danger font-medium">N/A</span>
                        ) : (
                          <span className="text-scada-text font-medium">{formatVoltage(row.generator.voltage)} V</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        {inaError || row.generator.current === null ? (
                          <span className="text-scada-danger font-medium">N/A</span>
                        ) : (
                          <span className="text-scada-text font-medium">{formatCurrent(row.generator.current)} A</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        {inaError || row.generator.power === null ? (
                          <span className="text-scada-danger font-medium">N/A</span>
                        ) : (
                          <span className="text-scada-bright font-semibold">{formatPower(row.generator.power)} W</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        {gpsHasCoord ? (
                          <span className="text-scada-text">{formatDecimalCoordinate(row.gps.latitude)}</span>
                        ) : (
                          <span className="text-scada-warning">{row.gps.status}</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        {gpsHasCoord ? (
                          <span className="text-scada-text">{formatDecimalCoordinate(row.gps.longitude)}</span>
                        ) : (
                          <span className="text-scada-warning">{row.gps.status}</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={row.system_status} className="px-1.5 py-0 text-[10px]" />
                          {inaError && (
                            <span className="text-[10px] text-scada-danger">INA219</span>
                          )}
                          {row.gps.status !== 'FIX' && (
                            <span className="text-[10px] text-scada-warning">GPS {row.gps.status}</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {filteredData.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-scada-muted">
            <div className="flex items-center gap-2.5">
              <span className="font-telemetry">
                {t.history.showingRange(
                  (safePage - 1) * pageSize + 1,
                  Math.min(safePage * pageSize, filteredData.length),
                  filteredData.length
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
  );
};
