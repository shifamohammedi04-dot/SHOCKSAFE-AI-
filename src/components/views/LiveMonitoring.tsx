import { Pause, Play, RotateCcw, Sliders, WifiOff } from 'lucide-react';
import {
  HazardAssessment,
  SensorReading,
  TelemetryPoint,
} from '../../types/sensor';
import { ProximityRadar } from '../ProximityRadar';
import { TelemetryCharts } from '../TelemetryCharts';

interface LiveMonitoringProps {
  reading: SensorReading;
  assessment: HazardAssessment;
  history: TelemetryPoint[];
  isStreaming: boolean;
  isManualOverride: boolean;
  manualValues: { voltage: number; current: number; proximity: number };
  onToggleStream: () => void;
  onToggleManualOverride: (enabled: boolean) => void;
  onManualChange: (field: 'voltage' | 'current' | 'proximity', value: number) => void;
  onResetToNormal: () => void;
}

function ArcMeter({
  label,
  value,
  unit,
  min,
  max,
  status,
  sublabel,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  status: 'NORMAL' | 'WARNING' | 'HAZARD';
  sublabel: string;
}) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const radius = 52;
  const circumference = Math.PI * radius; // semicircle
  const dashOffset = circumference * (1 - pct);

  const strokeColor =
    status === 'HAZARD'
      ? '#EF4444'
      : status === 'WARNING'
        ? '#F59E0B'
        : '#22D3EE';

  const statusTextClass =
    status === 'HAZARD'
      ? 'text-red-600 dark:text-red-400'
      : status === 'WARNING'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-emerald-600 dark:text-emerald-400';

  return (
    <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
      <div className="flex w-full items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
        <span>{label}</span>
        <span className={`font-semibold ${statusTextClass}`}>{status}</span>
      </div>

      <div className="relative mt-4 flex h-32 w-44 items-center justify-center">
        <svg viewBox="0 0 140 85" className="h-full w-full overflow-visible">
          <path
            d="M 18 72 A 52 52 0 0 1 122 72"
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 18 72 A 52 52 0 0 1 122 72"
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 220ms ease, stroke 200ms ease' }}
          />
        </svg>
        <div className="absolute bottom-2 text-center">
          <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </div>
          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {unit}
          </div>
        </div>
      </div>

      <p className="mt-2 text-center text-xs text-slate-600 dark:text-slate-400">
        {sublabel}
      </p>
    </div>
  );
}

export function LiveMonitoring({
  reading,
  assessment,
  history,
  isStreaming,
  isManualOverride,
  manualValues,
  onToggleStream,
  onToggleManualOverride,
  onManualChange,
  onResetToNormal,
}: LiveMonitoringProps) {
  const voltageStatus =
    assessment.channels.find((c) => c.channel === 'voltage')?.status ?? 'NORMAL';
  const currentStatus =
    assessment.channels.find((c) => c.channel === 'current')?.status ?? 'NORMAL';
  const proxStatus =
    assessment.channels.find((c) => c.channel === 'proximity')?.status ?? 'NORMAL';

  return (
    <div className="space-y-6">
      {/* Header & Stream Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-300">
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              Simulated Demo Mode
            </span>
            <span aria-hidden="true">·</span>
            <span>ESP32 Hardware Not Connected</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            Live IoT Sensor Monitoring
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleStream}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {isStreaming ? (
              <>
                <Pause className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                Pause Stream
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                Resume Stream
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetToNormal}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-500"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Safe State
          </button>
        </div>
      </div>

      {/* Animated Instrument Gauges */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <ArcMeter
          label="Voltage Sensor (Sim)"
          value={Number(reading.voltage.toFixed(1))}
          unit="Volts (V)"
          min={150}
          max={280}
          status={voltageStatus}
          sublabel="ZMPT101B AC Voltage Simulation"
        />
        <ArcMeter
          label="Current Sensor (Sim)"
          value={Number(reading.current.toFixed(2))}
          unit="Amperes (A)"
          min={0}
          max={25}
          status={currentStatus}
          sublabel="ACS712 Hall-Effect Current Simulation"
        />
        <ArcMeter
          label="Proximity Sensor (Sim)"
          value={reading.proximity}
          unit="Centimeters (cm)"
          min={5}
          max={200}
          status={proxStatus}
          sublabel="HC-SR04 Ultrasonic Distance Simulation"
        />
      </div>

      {/* Interactive Manual Sensor Override + Radar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 lg:col-span-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sliders className="h-4 w-4 text-cyan-500" aria-hidden="true" />
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Interactive Sensor Simulator Controls
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Drag sliders to inject voltage surges, overcurrent, or human proximity
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleManualOverride(!isManualOverride)}
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                isManualOverride
                  ? 'bg-cyan-500 text-slate-950'
                  : 'border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {isManualOverride ? 'Manual Override: ON' : 'Enable Manual Sliders'}
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="sim-voltage" className="font-medium text-slate-700 dark:text-slate-300">
                  Simulated Line Voltage (V)
                </label>
                <span className="font-mono font-semibold text-cyan-700 dark:text-cyan-300">
                  {(isManualOverride ? manualValues.voltage : reading.voltage).toFixed(1)} V
                </span>
              </div>
              <input
                id="sim-voltage"
                type="range"
                min={160}
                max={280}
                step={0.5}
                value={isManualOverride ? manualValues.voltage : reading.voltage}
                onChange={(e) => onManualChange('voltage', Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-cyan-500"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                <span>160 V (Sag)</span>
                <span>230 V (Nominal)</span>
                <span>280 V (Surge)</span>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="sim-current" className="font-medium text-slate-700 dark:text-slate-300">
                  Simulated Load Current (A)
                </label>
                <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                  {(isManualOverride ? manualValues.current : reading.current).toFixed(2)} A
                </span>
              </div>
              <input
                id="sim-current"
                type="range"
                min={0.5}
                max={24}
                step={0.1}
                value={isManualOverride ? manualValues.current : reading.current}
                onChange={(e) => onManualChange('current', Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-indigo-500"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                <span>0.5 A</span>
                <span>10.5 A (Caution)</span>
                <span>15.0+ A (Hazard)</span>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label htmlFor="sim-proximity" className="font-medium text-slate-700 dark:text-slate-300">
                  Simulated Human Proximity Distance (cm)
                </label>
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                  {Math.round(isManualOverride ? manualValues.proximity : reading.proximity)} cm
                </span>
              </div>
              <input
                id="sim-proximity"
                type="range"
                min={5}
                max={200}
                step={1}
                value={isManualOverride ? manualValues.proximity : reading.proximity}
                onChange={(e) => onManualChange('proximity', Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-emerald-500"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                <span>5 cm (Breach)</span>
                <span>45–100 cm (Caution)</span>
                <span>200 cm (Safe)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 lg:col-span-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Live Proximity & Zone Radar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Visualizes approaching personnel relative to energized demonstration bus
            </p>
          </div>
          <ProximityRadar
            distanceCm={reading.proximity}
            status={assessment.overallStatus}
            proximityLabel={assessment.proximityLabel}
          />
        </div>
      </div>

      {/* Live Multi-Channel Graph */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Live Sensor Activity Graph
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Rolling 30-sample buffer of simulated voltage, current, proximity, and apparent power
          </p>
        </div>
        <TelemetryCharts data={history} height={240} />
      </div>
    </div>
  );
}
