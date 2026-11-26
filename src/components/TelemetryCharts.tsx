import { useState } from 'react';
import { TelemetryPoint } from '../types/sensor';

interface TelemetryChartsProps {
  data: TelemetryPoint[];
  height?: number;
  defaultChannel?: 'voltage' | 'current' | 'proximity' | 'power';
  showChannelSwitcher?: boolean;
}

type ChannelKey = 'voltage' | 'current' | 'proximity' | 'power';

const CHANNEL_META: Record<
  ChannelKey,
  {
    label: string;
    unit: string;
    color: string;
    fillId: string;
    min: number;
    max: number;
    warnLine?: number;
    hazardLine?: number;
  }
> = {
  voltage: {
    label: 'Line Voltage',
    unit: 'V',
    color: '#22D3EE',
    fillId: 'grad-voltage',
    min: 160,
    max: 280,
    warnLine: 240,
    hazardLine: 252,
  },
  current: {
    label: 'Load Current',
    unit: 'A',
    color: '#818CF8',
    fillId: 'grad-current',
    min: 0,
    max: 24,
    warnLine: 10.5,
    hazardLine: 15,
  },
  proximity: {
    label: 'Proximity Distance',
    unit: 'cm',
    color: '#34D399',
    fillId: 'grad-proximity',
    min: 0,
    max: 200,
    warnLine: 100,
    hazardLine: 45,
  },
  power: {
    label: 'Apparent Power',
    unit: 'W',
    color: '#38BDF8',
    fillId: 'grad-power',
    min: 0,
    max: 6000,
  },
};

export function TelemetryCharts({
  data,
  height = 240,
  defaultChannel = 'voltage',
  showChannelSwitcher = true,
}: TelemetryChartsProps) {
  const [channel, setChannel] = useState<ChannelKey>(defaultChannel);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const meta = CHANNEL_META[channel];
  const width = 720;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 28;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const safeData = data.length > 0 ? data : [];

  const getValue = (point: TelemetryPoint): number => {
    switch (channel) {
      case 'current':
        return point.current;
      case 'proximity':
        return point.proximity;
      case 'power':
        return point.power;
      case 'voltage':
      default:
        return point.voltage;
    }
  };

  const toX = (idx: number) => {
    if (safeData.length <= 1) return padLeft + innerW;
    return padLeft + (idx / (safeData.length - 1)) * innerW;
  };

  const toY = (val: number) => {
    const clamped = Math.max(meta.min, Math.min(meta.max, val));
    const ratio = (clamped - meta.min) / (meta.max - meta.min);
    return padTop + innerH - ratio * innerH;
  };

  const linePath = safeData
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(getValue(pt)).toFixed(1)}`)
    .join(' ');

  const areaPath =
    safeData.length > 1
      ? `${linePath} L ${toX(safeData.length - 1).toFixed(1)} ${(padTop + innerH).toFixed(
          1
        )} L ${toX(0).toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const val = meta.min + t * (meta.max - meta.min);
    return { val: Math.round(val), y: toY(val) };
  });

  const activePoint =
    hoverIdx !== null && safeData[hoverIdx]
      ? safeData[hoverIdx]
      : safeData[safeData.length - 1];
  const activeIdx =
    hoverIdx !== null && safeData[hoverIdx] ? hoverIdx : safeData.length - 1;

  return (
    <div className="w-full">
      {showChannelSwitcher && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/70">
            {(Object.keys(CHANNEL_META) as ChannelKey[]).map((key) => {
              const active = channel === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChannel(key)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-cyan-500/20 dark:text-cyan-200'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {CHANNEL_META[key].label}
                </button>
              );
            })}
          </div>

          {activePoint && (
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span>{activePoint.timeLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {getValue(activePoint)} {meta.unit}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`${meta.label} time-series chart`}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={meta.fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={meta.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={meta.color} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y Labels */}
          {yTicks.map((tick) => (
            <g key={tick.val}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                className="stroke-slate-200 dark:stroke-slate-800/80"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 3.5}
                textAnchor="end"
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                {tick.val}
              </text>
            </g>
          ))}

          {/* Warning & Hazard threshold reference lines */}
          {meta.warnLine !== undefined && (
            <line
              x1={padLeft}
              y1={toY(meta.warnLine)}
              x2={width - padRight}
              y2={toY(meta.warnLine)}
              stroke="#F59E0B"
              strokeOpacity="0.5"
              strokeDasharray="5 4"
              strokeWidth="1"
            />
          )}
          {meta.hazardLine !== undefined && (
            <line
              x1={padLeft}
              y1={toY(meta.hazardLine)}
              x2={width - padRight}
              y2={toY(meta.hazardLine)}
              stroke="#EF4444"
              strokeOpacity="0.55"
              strokeDasharray="4 3"
              strokeWidth="1.2"
            />
          )}

          {/* Area & Stroke */}
          {areaPath && <path d={areaPath} fill={`url(#${meta.fillId})`} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={meta.color}
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {/* Active Point Crosshair */}
          {activePoint && activeIdx >= 0 && (
            <g>
              <line
                x1={toX(activeIdx)}
                y1={padTop}
                x2={toX(activeIdx)}
                y2={padTop + innerH}
                className="stroke-cyan-500/40"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={toX(activeIdx)}
                cy={toY(getValue(activePoint))}
                r="4.5"
                fill={meta.color}
                className="stroke-white dark:stroke-slate-950"
                strokeWidth="2"
              />
            </g>
          )}

          {/* X-axis sparse labels */}
          {safeData.length > 1 &&
            [0, Math.floor(safeData.length / 2), safeData.length - 1].map((idx) => (
              <text
                key={idx}
                x={toX(idx)}
                y={height - 6}
                textAnchor={idx === 0 ? 'start' : idx === safeData.length - 1 ? 'end' : 'middle'}
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                {safeData[idx]?.timeLabel}
              </text>
            ))}

          {/* Invisible hit-target columns for smooth hover */}
          {safeData.map((_, i) => {
            const colW = innerW / Math.max(1, safeData.length);
            return (
              <rect
                key={i}
                x={toX(i) - colW / 2}
                y={padTop}
                width={colW}
                height={innerH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(i)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
