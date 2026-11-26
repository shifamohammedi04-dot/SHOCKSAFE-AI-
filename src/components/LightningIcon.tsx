import { SafetyStatus } from '../types/sensor';

interface LightningIconProps {
  size?: 'sm' | 'md' | 'lg';
  status?: SafetyStatus;
  animated?: boolean;
}

export function LightningIcon({
  size = 'md',
  status = 'NORMAL',
  animated = true,
}: LightningIconProps) {
  const dimensions =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';

  const ringColor =
    status === 'HAZARD'
      ? 'border-red-500/40 bg-red-500/10'
      : status === 'WARNING'
        ? 'border-amber-500/40 bg-amber-500/10'
        : 'border-cyan-400/35 bg-cyan-500/10';

  const boltGradientId = `bolt-grad-${size}-${status}`;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl border ${dimensions} ${ringColor} transition-colors duration-200`}
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        className={`${size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6'} ${
          animated ? 'animate-lightning' : ''
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={boltGradientId} x1="6" y1="3" x2="30" y2="33" gradientUnits="userSpaceOnUse">
            {status === 'HAZARD' ? (
              <>
                <stop offset="0%" stopColor="#FCA5A5" />
                <stop offset="50%" stopColor="#EF4444" />
                <stop offset="100%" stopColor="#F97316" />
              </>
            ) : status === 'WARNING' ? (
              <>
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#EA580C" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#67E8F9" />
                <stop offset="50%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#818CF8" />
              </>
            )}
          </linearGradient>
        </defs>
        <path
          d="M20.5 3.5L8.5 19.5H17.5L15.5 32.5L27.5 16.5H18.5L20.5 3.5Z"
          fill={`url(#${boltGradientId})`}
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
