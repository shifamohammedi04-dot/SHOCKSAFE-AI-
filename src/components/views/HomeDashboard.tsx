import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Radar,
  ShieldAlert,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  AlertEvent,
  AppSection,
  HazardAssessment,
  SensorReading,
  SimulationScenario,
  TelemetryPoint,
} from '../../types/sensor';
import { LightningIcon } from '../LightningIcon';
import { ProximityRadar } from '../ProximityRadar';
import { TelemetryCharts } from '../TelemetryCharts';

interface HomeDashboardProps {
  reading: SensorReading;
  assessment: HazardAssessment;
  history: TelemetryPoint[];
  alerts: AlertEvent[];
  scenario: SimulationScenario;
  isManualOverride: boolean;
  isStreaming: boolean;
  isSpeaking: boolean;
  isBuzzing: boolean;
  onSelectScenario: (scenario: SimulationScenario) => void;
  onTriggerVoiceAlert: () => void;
  onTriggerBuzzer: () => void;
  onNavigate: (section: AppSection) => void;
}

const SCENARIO_BUTTONS: {
  id: SimulationScenario;
  label: string;
  summary: string;
  tone: 'emerald' | 'amber' | 'red';
}[] = [
  {
    id: 'normal',
    label: 'Normal Grid',
    summary: '230 V · 4.6 A · 148 cm',
    tone: 'emerald',
  },
  {
    id: 'caution_overload',
    label: 'Overload Caution',
    summary: '245 V · 12.6 A · 118 cm',
    tone: 'amber',
  },
  {
    id: 'caution_approach',
    label: 'Approach Caution',
    summary: '231 V · 6.2 A · 72 cm',
    tone: 'amber',
  },
  {
    id: 'hazard_surge',
    label: 'Surge & Overcurrent',
    summary: '264 V · 18.9 A · 84 cm',
    tone: 'red',
  },
  {
    id: 'hazard_breach',
    label: 'Danger Zone Breach',
    summary: '233 V · 11.4 A · 26 cm',
    tone: 'red',
  },
];

export function HomeDashboard({
  reading,
  assessment,
  history,
  alerts,
  scenario,
  isManualOverride,
  isStreaming,
  isSpeaking,
  isBuzzing,
  onSelectScenario,
  onTriggerVoiceAlert,
  onTriggerBuzzer,
  onNavigate,
}: HomeDashboardProps) {
  const statusStyles =
    assessment.overallStatus === 'HAZARD'
      ? {
          text: 'text-red-600 dark:text-red-400',
          border: 'border-red-500/40 dark:border-red-500/45',
          glow: 'shadow-lg shadow-red-500/10',
          icon: <ShieldAlert className="h-5 w-5 text-red-500" aria-hidden="true" />,
        }
      : assessment.overallStatus === 'WARNING'
        ? {
            text: 'text-amber-600 dark:text-amber-400',
            border: 'border-amber-500/40 dark:border-amber-500/40',
            glow: 'shadow-lg shadow-amber-500/10',
            icon: <AlertTriangle className="h-5 w-5 text-amber-500" aria-hidden="true" />,
          }
        : {
            text: 'text-emerald-600 dark:text-emerald-400',
            border: 'border-emerald-500/35 dark:border-emerald-500/30',
            glow: 'shadow-lg shadow-cyan-500/5',
            icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-hidden="true" />,
          };

  return (
    <div className="space-y-6">
      {/* Executive Welcome & Control Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl transition-colors dark:border-cyan-500/20 dark:bg-slate-900/65 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span>Simulated Sensor Telemetry</span>
              <span aria-hidden="true">·</span>
              <span>ESP32 Hardware Not Connected</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-cyan-700 dark:text-cyan-300">
                {isStreaming && (
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                )}
                {isStreaming ? 'Live Stream 1 Hz' : 'Stream Paused'}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <LightningIcon size="lg" status={assessment.overallStatus} />
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  SHOCKSAFE AI Control Room
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Intelligent electrical hazard classification, ultrasonic perimeter tracking, and automated voice warnings for low-voltage safety demonstrations.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onTriggerVoiceAlert}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/20 transition-all duration-150 hover:from-cyan-400 hover:to-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              {isSpeaking ? 'Speaking Alert...' : 'Test Voice Alert'}
            </button>

            <button
              type="button"
              onClick={onTriggerBuzzer}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white/80 px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Zap className="h-4 w-4 text-amber-500" aria-hidden="true" />
              {isBuzzing ? 'Buzzer Active' : 'Simulate Buzzer'}
            </button>
          </div>
        </div>

        {/* Scenario Preset Switcher */}
        <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400">
              Interactive Simulation Scenarios
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isManualOverride
                ? 'Manual Slider Override Active'
                : 'Select a condition to test detection & voice alerts'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {SCENARIO_BUTTONS.map((btn) => {
              const isSelected = !isManualOverride && scenario === btn.id;
              const activeRing =
                btn.tone === 'red'
                  ? 'border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-300'
                  : btn.tone === 'amber'
                    ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';

              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => onSelectScenario(btn.id)}
                  className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 ${
                    isSelected
                      ? activeRing
                      : 'border-slate-200/80 bg-slate-50/70 text-slate-700 hover:border-cyan-400/50 hover:bg-white dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-300 dark:hover:border-cyan-500/40 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className="text-xs font-semibold whitespace-nowrap">{btn.label}</span>
                  <span className="mt-1 font-mono text-[11px] opacity-80 whitespace-nowrap">
                    {btn.summary}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Primary 4-Column Telemetry KPI Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Simulated Voltage</span>
            <Zap className="h-4 w-4 text-cyan-500" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
              {reading.voltage.toFixed(1)}
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">V AC</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            Nominal 205–240 V · {reading.frequency.toFixed(2)} Hz
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Simulated Current</span>
            <Activity className="h-4 w-4 text-indigo-500" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
              {reading.current.toFixed(2)}
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">A</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            Load {reading.power} W · Leakage {reading.leakageMa} mA
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Proximity Sensor</span>
            <Radar className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
              {reading.proximity}
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">cm</span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            {assessment.proximityLabel}
          </p>
        </div>

        <div
          className={`rounded-2xl border bg-white/80 p-5 backdrop-blur-xl transition-all dark:bg-slate-900/60 ${statusStyles.border} ${statusStyles.glow}`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Safety Zone Status</span>
            {statusStyles.icon}
          </div>
          <div className="mt-3">
            <span className={`font-display text-2xl font-bold ${statusStyles.text}`}>
              {assessment.zoneLabel}
            </span>
          </div>
          <p className="mt-2 truncate text-xs text-slate-600 dark:text-slate-400" title={assessment.primaryTrigger}>
            {assessment.overallStatus} · {assessment.relayTripped ? 'Simulated Relay Tripped' : 'Circuit Closed'}
          </p>
        </div>
      </section>

      {/* Main Analytics + Proximity Split */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Sensor Activity Waveform
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time simulated channel history with threshold reference lines
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 whitespace-nowrap shrink-0"
            >
              Full Analytics
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <TelemetryCharts data={history} height={235} />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Proximity Perimeter Detection
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulated ultrasonic tracking around energized panel
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('live')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 whitespace-nowrap shrink-0"
            >
              Adjust Sensors
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <ProximityRadar
            distanceCm={reading.proximity}
            status={assessment.overallStatus}
            proximityLabel={assessment.proximityLabel}
          />
        </div>
      </section>

      {/* Recent Hazard Events Snapshot */}
      <section className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Hazard & Warning Events
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest simulated triggers logged by the detection engine
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-600 hover:text-cyan-500 dark:text-cyan-400 whitespace-nowrap shrink-0"
          >
            View All History
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {alerts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            No simulated hazard events logged yet. Trigger a Caution or Hazard scenario above to record events.
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {alerts.slice(0, 4).map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-2 py-3 text-sm sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`font-mono text-xs font-semibold whitespace-nowrap ${
                      ev.status === 'HAZARD'
                        ? 'text-red-600 dark:text-red-400'
                        : ev.status === 'WARNING'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {ev.zoneLabel}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="truncate text-slate-800 dark:text-slate-200">
                    {ev.trigger}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                  <span>{ev.voltage.toFixed(1)} V</span>
                  <span>{ev.current.toFixed(2)} A</span>
                  <span>{ev.proximity} cm</span>
                  <span>{ev.timeLabel}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
