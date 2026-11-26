import { AlertTriangle, CheckCircle2, PowerOff, ShieldAlert, ShieldCheck } from 'lucide-react';
import { HazardAssessment, SensorReading, SimulationScenario } from '../../types/sensor';

interface HazardDetectionProps {
  reading: SensorReading;
  assessment: HazardAssessment;
  onSelectScenario: (scenario: SimulationScenario) => void;
}

export function HazardDetection({
  reading,
  assessment,
  onSelectScenario,
}: HazardDetectionProps) {
  const zoneCards = [
    {
      status: 'NORMAL' as const,
      title: 'Safe Zone',
      code: 'NORMAL',
      criteria: 'Voltage 205–240 V · Current ≤ 10.5 A · Proximity > 100 cm',
      action: 'Continuous passive monitoring. Relay closed. No acoustic alarm.',
      colorClass: 'border-emerald-500/35 text-emerald-700 dark:text-emerald-300',
      activeBg: 'bg-emerald-500/10',
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-hidden="true" />,
      scenarioTrigger: 'normal' as SimulationScenario,
      buttonLabel: 'Simulate Safe Zone',
    },
    {
      status: 'WARNING' as const,
      title: 'Caution Zone',
      code: 'WARNING',
      criteria: 'Voltage 185–204 / 241–252 V · Current 10.6–15 A · Proximity 45–100 cm',
      action: 'Orange visual advisory and caution tone alert. Operator proximity flagged.',
      colorClass: 'border-amber-500/40 text-amber-700 dark:text-amber-300',
      activeBg: 'bg-amber-500/10',
      icon: <AlertTriangle className="h-5 w-5 text-amber-500" aria-hidden="true" />,
      scenarioTrigger: 'caution_approach' as SimulationScenario,
      buttonLabel: 'Simulate Caution Zone',
    },
    {
      status: 'HAZARD' as const,
      title: 'Danger Zone',
      code: 'HAZARD',
      criteria: 'Voltage <185 or >252 V · Current >15 A · Proximity <45 cm',
      action: 'Red emergency banner, automatic voice alert, buzzer burst, and simulated relay trip.',
      colorClass: 'border-red-500/45 text-red-700 dark:text-red-300',
      activeBg: 'bg-red-500/10',
      icon: <ShieldAlert className="h-5 w-5 text-red-500" aria-hidden="true" />,
      scenarioTrigger: 'hazard_surge' as SimulationScenario,
      buttonLabel: 'Simulate Danger Zone',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Predefined Rule-Based Classification Engine · Simulated Inputs
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              Hazard Detection & Safety Zones
            </h1>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
            {assessment.relayTripped ? (
              <PowerOff className="h-4 w-4 text-red-500" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" />
            )}
            <div className="text-xs">
              <div className="font-semibold text-slate-900 dark:text-white">
                {assessment.relayTripped
                  ? 'Simulated Relay Cutoff: TRIPPED'
                  : 'Simulated Relay Cutoff: ARMED'}
              </div>
              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Current Leakage Est: {reading.leakageMa} mA
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Safety Zone Definitions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {zoneCards.map((zone) => {
          const isCurrent = assessment.overallStatus === zone.status;
          return (
            <div
              key={zone.status}
              className={`flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition-all ${
                isCurrent
                  ? `${zone.colorClass} ${zone.activeBg}`
                  : 'border-slate-200/80 bg-white/80 dark:border-cyan-500/15 dark:bg-slate-900/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {zone.icon}
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {zone.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-semibold">
                    {isCurrent ? `ACTIVE · ${zone.code}` : zone.code}
                  </span>
                </div>

                <p className="mt-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                  {zone.criteria}
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {zone.action}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectScenario(zone.scenarioTrigger)}
                className="mt-5 w-full whitespace-nowrap rounded-xl border border-slate-300 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {zone.buttonLabel}
              </button>
            </div>
          );
        })}
      </div>

      {/* Live Channel Rule Evaluation Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Live Channel Rule Evaluation
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Real-time threshold checks evaluated every telemetry cycle
        </p>

        <div className="mt-5 divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {assessment.channels.map((ch) => {
            const statusText =
              ch.status === 'HAZARD'
                ? 'text-red-600 dark:text-red-400'
                : ch.status === 'WARNING'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400';

            return (
              <div
                key={ch.channel}
                className="grid grid-cols-1 gap-3 py-4 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-4">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {ch.label}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {ch.ruleSummary}
                  </div>
                </div>

                <div className="font-mono text-lg font-bold text-slate-900 dark:text-white md:col-span-2">
                  {ch.valueText}
                </div>

                <div className={`font-mono text-xs font-bold md:col-span-2 ${statusText}`}>
                  {ch.status === 'HAZARD'
                    ? 'HAZARD (Red)'
                    : ch.status === 'WARNING'
                      ? 'WARNING (Orange)'
                      : 'NORMAL (Green)'}
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 md:col-span-4">
                  {ch.reason}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
