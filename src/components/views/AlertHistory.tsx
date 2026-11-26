import { useState } from 'react';
import { RotateCcw, Search, Trash2 } from 'lucide-react';
import { AlertEvent, SafetyStatus } from '../../types/sensor';

interface AlertHistoryProps {
  alerts: AlertEvent[];
  onClearHistory: () => void;
  onRestoreDemoHistory: () => void;
}

export function AlertHistory({
  alerts,
  onClearHistory,
  onRestoreDemoHistory,
}: AlertHistoryProps) {
  const [filterStatus, setFilterStatus] = useState<'ALL' | SafetyStatus>('ALL');
  const [search, setSearch] = useState('');

  const filtered = alerts.filter((ev) => {
    const matchesStatus = filterStatus === 'ALL' || ev.status === filterStatus;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      ev.trigger.toLowerCase().includes(q) ||
      ev.zoneLabel.toLowerCase().includes(q) ||
      ev.source.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Simulated Event Ledger · {alerts.length} Total Entries
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            Hazard & Alert Event History
          </h1>
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          disabled={alerts.length === 0}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-45 dark:text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Clear History
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950/60">
            {(
              [
                { id: 'ALL', label: 'All Events' },
                { id: 'HAZARD', label: 'Danger Zone' },
                { id: 'WARNING', label: 'Caution Zone' },
                { id: 'NORMAL', label: 'Safe / Test' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  filterStatus === tab.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500/20 dark:text-cyan-200'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trigger reason or source..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        {/* Event List / Table */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center dark:border-slate-800">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {alerts.length === 0
                ? 'Alert history is empty'
                : 'No events match your current filter'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {alerts.length === 0
                ? 'Trigger a simulated hazard scenario or voice alert test to log new entries.'
                : 'Try clearing the search query or selecting All Events.'}
            </p>
            {alerts.length === 0 && (
              <button
                type="button"
                onClick={onRestoreDemoHistory}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Load Sample Events
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3 pr-4 font-semibold">Timestamp</th>
                  <th className="py-3 pr-4 font-semibold">Safety Status</th>
                  <th className="py-3 pr-4 font-semibold">Detection Event</th>
                  <th className="py-3 pr-4 font-semibold">Source</th>
                  <th className="py-3 pr-4 text-right font-semibold">Voltage</th>
                  <th className="py-3 pr-4 text-right font-semibold">Current</th>
                  <th className="py-3 text-right font-semibold">Proximity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {filtered.map((ev) => {
                  const statusColor =
                    ev.status === 'HAZARD'
                      ? 'text-red-600 dark:text-red-400'
                      : ev.status === 'WARNING'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400';

                  return (
                    <tr
                      key={ev.id}
                      className="transition-colors hover:bg-slate-100/60 dark:hover:bg-slate-800/35"
                    >
                      <td className="py-3 pr-4 font-mono whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {ev.timeLabel}
                      </td>
                      <td className={`py-3 pr-4 font-semibold whitespace-nowrap ${statusColor}`}>
                        {ev.zoneLabel}
                      </td>
                      <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                        {ev.trigger}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-slate-500 dark:text-slate-400">
                        {ev.source}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono whitespace-nowrap text-slate-900 dark:text-slate-100">
                        {ev.voltage.toFixed(1)} V
                      </td>
                      <td className="py-3 pr-4 text-right font-mono whitespace-nowrap text-slate-900 dark:text-slate-100">
                        {ev.current.toFixed(2)} A
                      </td>
                      <td className="py-3 text-right font-mono whitespace-nowrap text-slate-900 dark:text-slate-100">
                        {ev.proximity} cm
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
