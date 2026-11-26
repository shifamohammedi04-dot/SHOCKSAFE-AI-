import { SafetyStatus } from '../types/sensor';

interface ProximityRadarProps {
  distanceCm: number;
  status: SafetyStatus;
  proximityLabel: string;
}

export function ProximityRadar({
  distanceCm,
  status,
  proximityLabel,
}: ProximityRadarProps) {
  // Normalize 0..200cm to radar radius 12..94
  const clamped = Math.max(5, Math.min(200, distanceCm));
  const dotRadius = 10 + (clamped / 200) * 82;

  const ringAccent =
    status === 'HAZARD'
      ? 'text-red-500 dark:text-red-400'
      : status === 'WARNING'
        ? 'text-amber-500 dark:text-amber-400'
        : 'text-emerald-600 dark:text-emerald-400';

  const targetColor =
    status === 'HAZARD'
      ? '#EF4444'
      : status === 'WARNING'
        ? '#F59E0B'
        : '#10B981';

  return (
    <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
      <div className="relative flex h-52 w-52 shrink-0 items-center justify-center">
        <svg viewBox="0 0 220 220" className="h-full w-full" aria-label="Proximity perimeter radar">
          {/* Safe Outer Perimeter (>100cm) */}
          <circle
            cx="110"
            cy="110"
            r="96"
            className="fill-emerald-500/5 stroke-emerald-500/30"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          {/* Caution Ring (45-100cm -> r=55) */}
          <circle
            cx="110"
            cy="110"
            r="56"
            className="fill-amber-500/6 stroke-amber-500/45"
            strokeWidth="1.25"
            strokeDasharray="3 3"
          />
          {/* Danger Zone Core (<45cm -> r=30) */}
          <circle
            cx="110"
            cy="110"
            r="30"
            className="fill-red-500/12 stroke-red-500/60"
            strokeWidth="1.5"
          />

          {/* Crosshair axes */}
          <line
            x1="14"
            y1="110"
            x2="206"
            y2="110"
            className="stroke-slate-300 dark:stroke-slate-700/70"
            strokeWidth="1"
          />
          <line
            x1="110"
            y1="14"
            x2="110"
            y2="206"
            className="stroke-slate-300 dark:stroke-slate-700/70"
            strokeWidth="1"
          />

          {/* Energized equipment core */}
          <rect
            x="103"
            y="103"
            width="14"
            height="14"
            rx="3"
            className="fill-cyan-500 stroke-white dark:stroke-slate-950"
            strokeWidth="1.5"
          />

          {/* Approaching Person / Object Marker along 45-degree vector */}
          <line
            x1="110"
            y1="110"
            x2={110 + dotRadius * 0.72}
            y2={110 - dotRadius * 0.68}
            stroke={targetColor}
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          <circle
            cx={110 + dotRadius * 0.72}
            cy={110 - dotRadius * 0.68}
            r="11"
            fill={targetColor}
            fillOpacity="0.18"
          />
          <circle
            cx={110 + dotRadius * 0.72}
            cy={110 - dotRadius * 0.68}
            r="5.5"
            fill={targetColor}
            className="stroke-white dark:stroke-slate-950"
            strokeWidth="1.5"
          />

          <text
            x="110"
            y="214"
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[9px] dark:fill-slate-400"
          >
            200 CM PERIMETER RADIUS
          </text>
        </svg>
      </div>

      <div className="flex-1 space-y-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Simulated Ultrasonic Target
          </p>
          <p className={`mt-1 text-lg font-semibold ${ringAccent}`}>
            {proximityLabel}
          </p>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold text-slate-900 dark:text-white">
            {distanceCm}
          </span>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            cm from energized node
          </span>
        </div>

        <div className="space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-600 dark:border-slate-800/80 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <span>Safe Zone</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">&gt; 100 cm</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Caution Zone</span>
            <span className="font-mono text-amber-600 dark:text-amber-400">45 – 100 cm</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Danger Zone</span>
            <span className="font-mono text-red-600 dark:text-red-400">&lt; 45 cm</span>
          </div>
        </div>
      </div>
    </div>
  );
}
