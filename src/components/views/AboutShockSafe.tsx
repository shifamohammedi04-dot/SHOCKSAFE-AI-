import { AlertCircle, Cpu, Radar, ShieldAlert, Volume2, Zap } from 'lucide-react';
import { LightningIcon } from '../LightningIcon';

export function AboutShockSafe() {
  const modules = [
    {
      title: 'Voltage & Current Sensing (Simulated)',
      description:
        'Models AC potential via ZMPT101B and load current via ACS712 Hall-effect channels to catch overvoltage swells, brownouts, and short-circuit overloads.',
      icon: <Zap className="h-5 w-5 text-cyan-500" aria-hidden="true" />,
    },
    {
      title: 'Ultrasonic Proximity Perimeter (Simulated)',
      description:
        'Models HC-SR04 distance telemetry around energized enclosures to identify approaching operators before physical contact occurs.',
      icon: <Radar className="h-5 w-5 text-emerald-500" aria-hidden="true" />,
    },
    {
      title: 'Deterministic Hazard Classification',
      description:
        'Evaluates multi-channel rules into Safe Zone (Green), Caution Zone (Orange), and Danger Zone (Red) with simulated relay isolation.',
      icon: <Cpu className="h-5 w-5 text-indigo-500" aria-hidden="true" />,
    },
    {
      title: 'Instant Voice & Acoustic Alarm',
      description:
        'Combines browser Web Speech Synthesis and Web Audio piezo buzzer synthesis to deliver immediate verbal warnings without external cloud latency.',
      icon: <Volume2 className="h-5 w-5 text-amber-500" aria-hidden="true" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <LightningIcon size="lg" status="NORMAL" />
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              System Architecture & Educational Overview
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              About SHOCKSAFE AI
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              SHOCKSAFE AI is an intelligent electrical hazard detection and voice alert dashboard designed to demonstrate how IoT telemetry, proximity awareness, and multi-sensory warnings can help prevent electrocution and overload incidents in labs, workshops, and smart grids.
            </p>
          </div>
        </div>
      </div>

      {/* Architecture Modules */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {modules.map((mod) => (
          <div
            key={mod.title}
            className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60"
          >
            <div className="flex items-center gap-3">
              {mod.icon}
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {mod.title}
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {mod.description}
            </p>
          </div>
        ))}
      </div>

      {/* Hardware Connectivity Transparency */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-cyan-500/15 dark:bg-slate-900/60">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-cyan-500" aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Hardware & Simulation Status
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              No physical ESP32 microcontroller or live electrical sensor bridge is currently connected to this browser session. All voltage, current, proximity, leakage, and relay cutoff values displayed in the interface are software-simulated waveforms generated locally for interactive demonstration and threshold testing.
            </p>
          </div>
        </div>
      </div>

      {/* Mandatory Safety Disclaimer */}
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-6 backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-amber-900 dark:text-amber-200">
              Educational Safety Disclaimer
            </h2>
            <p className="text-sm leading-relaxed text-amber-900/90 dark:text-amber-100/90">
              SHOCKSAFE AI is a low-voltage educational demonstration and software simulation prototype. It is NOT a certified real-world electrical safety device, circuit breaker, GFCI/RCD, or industrial protection system. Never rely on this software to protect against live mains voltage or high-energy electrical equipment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
