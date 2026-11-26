import { Download } from 'lucide-react';
import { TelemetryPoint } from '../../types/sensor';
import { TelemetryCharts } from '../TelemetryCharts';

interface SensorAnalyticsProps {
  history: TelemetryPoint[];
}

export function SensorAnalytics({ history }: SensorAnalyticsProps) {
  const count = history.length || 1;
  const voltages = history.map((h) => h.voltage);
  const currents = history.map((h) => h.current);
  const proximities = history.map((h) => h.proximity);
  const powers = history.map((h) => h.power);

  const stats = [
    {
      label: 'Peak Voltage',
      value: `${(voltages.length ? Math.max(...voltages) : 0).toFixed(1)} V`,
      sub: `Avg ${(voltages.reduce((a, b) => a + b, 0) / count).toFixed(1)} V`,
    },
    {
      label: 'Peak Current',
      value: `${(currents.length ? Math.max(...currents) : 0).toFixed(2)} A`,
      sub: `Avg ${(currents.reduce((a, b) => a + b, 0) / count).toFixed(2)} A`,
    },
    {
      label: 'Closest Proximity',
      value: `${proximities.length ? Math.min(...proximities) : 0} cm`,
      sub: `Max ${proximities.length ? Math.max(...proximities) : 0} cm`,
    },
    {
      label: 'Peak Apparent Power',
      value: `${powers.length ? Math.max(...powers) : 0} W`,
      sub: `Samples: ${history.length}`,
    },
  ];

  const handleExportCsv = () => {
    const header = 'timestamp,time,voltage_V,current_A,proximity_cm,power_W,status\n';
    const rows = history
      .map(
        (h) =>
          `${h.timestamp},${h.timeLabel},${h.voltage},${h.current},${h.proximity},${h.power},${h.status}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `shocksafe-simulated-telemetry-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Simulated Buffer Analytics · Rolling {history.length} Samples
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            Sensor Analytics & Telemetry Trends
          </h1>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Download className="h-3.5 w-3.5 text-cyan-500" aria-hidden="true" />
          Download Telemetry CSV
        </button>
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.label}
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white">
              {item.value}
            </div>
            <div className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
              {item.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Dual Chart Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Voltage & Current Profile (Simulated)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch channels to inspect line surges or overcurrent spikes
            </p>
          </div>
          <TelemetryCharts data={history} height={240} defaultChannel="voltage" />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Proximity & Power Profile (Simulated)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track ultrasonic approach events alongside apparent circuit load
            </p>
          </div>
          <TelemetryCharts data={history} height={240} defaultChannel="proximity" />
        </div>
      </div>
    </div>
  );
}
