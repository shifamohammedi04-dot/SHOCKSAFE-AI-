import { useEffect, useRef } from 'react';
import { SafetyStatus } from '../types/sensor';

interface ElectricBackgroundProps {
  isDark: boolean;
  status: SafetyStatus;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  hue: 'cyan' | 'purple' | 'blue';
}

export function ElectricBackground({ isDark, status }: ElectricBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particleCount = Math.min(48, Math.max(22, Math.floor(width / 32)));
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28 - 0.08,
      radius: Math.random() * 1.6 + 0.7,
      alpha: Math.random() * 0.45 + 0.15,
      hue: i % 3 === 0 ? 'purple' : i % 2 === 0 ? 'cyan' : 'blue',
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    let phase = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      phase += prefersReducedMotion ? 0 : 0.015;

      // Subtle animated electric waves
      const waveConfigs = [
        { amp: 24, freq: 0.0045, speed: 1, yOffset: height * 0.72, alpha: isDark ? 0.12 : 0.07 },
        { amp: 16, freq: 0.0065, speed: -1.4, yOffset: height * 0.78, alpha: isDark ? 0.09 : 0.05 },
      ];

      waveConfigs.forEach((w, idx) => {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 12) {
          const y =
            w.yOffset +
            Math.sin(x * w.freq + phase * w.speed) * w.amp +
            Math.cos(x * w.freq * 0.5 - phase * 0.7) * (w.amp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        if (status === 'HAZARD') {
          ctx.strokeStyle = `rgba(239, 68, 68, ${w.alpha * 1.4})`;
        } else if (idx === 0) {
          ctx.strokeStyle = isDark
            ? `rgba(34, 211, 238, ${w.alpha})`
            : `rgba(14, 116, 144, ${w.alpha})`;
        } else {
          ctx.strokeStyle = isDark
            ? `rgba(139, 92, 246, ${w.alpha})`
            : `rgba(99, 102, 241, ${w.alpha})`;
        }
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      // Tiny floating particles
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        if (status === 'HAZARD' && p.hue === 'purple') {
          ctx.fillStyle = `rgba(248, 113, 113, ${p.alpha})`;
        } else if (p.hue === 'cyan') {
          ctx.fillStyle = isDark
            ? `rgba(34, 211, 238, ${p.alpha})`
            : `rgba(8, 145, 178, ${p.alpha * 0.7})`;
        } else if (p.hue === 'purple') {
          ctx.fillStyle = isDark
            ? `rgba(167, 139, 250, ${p.alpha})`
            : `rgba(124, 58, 237, ${p.alpha * 0.6})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(59, 130, 246, ${p.alpha})`
            : `rgba(37, 99, 235, ${p.alpha * 0.6})`;
        }
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, [isDark, status]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Base midnight navy-black gradient in dark mode / crisp cool canvas in light mode */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? 'bg-gradient-to-br from-[#020510] via-[#060D21] to-[#030712]'
            : 'bg-gradient-to-br from-[#F4F7FB] via-[#EEF4FA] to-[#F8FAFC]'
        }`}
      />

      {/* Subtle electric-blue and purple radial glows */}
      <div
        className={`absolute -top-36 -left-24 h-[460px] w-[460px] rounded-full blur-3xl transition-opacity duration-500 ${
          isDark ? 'bg-blue-600/16' : 'bg-blue-400/12'
        }`}
      />
      <div
        className={`absolute top-1/3 -right-28 h-[420px] w-[420px] rounded-full blur-3xl transition-opacity duration-500 ${
          status === 'HAZARD'
            ? isDark
              ? 'bg-red-600/18'
              : 'bg-red-400/15'
            : isDark
              ? 'bg-violet-600/14'
              : 'bg-indigo-400/10'
        }`}
      />
      <div
        className={`absolute -bottom-32 left-1/3 h-[380px] w-[380px] rounded-full blur-3xl ${
          isDark ? 'bg-cyan-500/10' : 'bg-cyan-400/10'
        }`}
      />

      {/* Fine telemetry coordinate grid */}
      <div
        className={`absolute inset-0 ${
          isDark ? 'opacity-[0.04]' : 'opacity-[0.035]'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Animated waves and floating particles canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
