import * as React from 'react';

interface ParticleSpec {
  id: number;
  left: string;
  top: string;
  sizePx: number;
  duration: string;
  delay: string;
  desktopOnly?: boolean;
}

const ENERGY_PARTICLES: ParticleSpec[] = [
  { id: 1, left: '22%', top: '62%', sizePx: 3, duration: '4.1s', delay: '0.15s' },
  { id: 2, left: '76%', top: '58%', sizePx: 2.5, duration: '4.6s', delay: '0.45s' },
  { id: 3, left: '34%', top: '32%', sizePx: 2, duration: '3.9s', delay: '0.75s' },
  { id: 4, left: '66%', top: '34%', sizePx: 3, duration: '4.4s', delay: '0.30s' },
  { id: 5, left: '44%', top: '72%', sizePx: 2.5, duration: '4.8s', delay: '0.60s' },
  { id: 6, left: '57%', top: '26%', sizePx: 2, duration: '4.2s', delay: '0.90s' },
  // Additional desktop-only ambient particles (hidden on mobile for optimal performance)
  { id: 7, left: '14%', top: '44%', sizePx: 2.5, duration: '5.1s', delay: '0.35s', desktopOnly: true },
  { id: 8, left: '84%', top: '42%', sizePx: 3, duration: '4.7s', delay: '0.80s', desktopOnly: true },
  { id: 9, left: '28%', top: '78%', sizePx: 2, duration: '4.5s', delay: '1.10s', desktopOnly: true },
  { id: 10, left: '72%', top: '75%', sizePx: 2.5, duration: '5.0s', delay: '0.25s', desktopOnly: true },
  { id: 11, left: '19%', top: '24%', sizePx: 2, duration: '4.3s', delay: '0.95s', desktopOnly: true },
  { id: 12, left: '81%', top: '25%', sizePx: 2, duration: '4.9s', delay: '0.55s', desktopOnly: true },
];

/**
 * Sequence 1 Background Visuals:
 * Deep forest green canvas (#050D09 -> #07130F -> #0B1913), soft emerald radial glow,
 * abstract futuristic micro-grid, thin concentric orbital energy rings, floating emerald
 * particles (lighter count on mobile), and cinematic edge vignette.
 */
export const BackgroundEffects: React.FC = () => {
  return (
    <div aria-hidden="true" className="splash-animate-bg pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base Deep Forest Gradient Layer */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, #0B1913 0%, #07130F 48%, #050D09 100%)',
        }}
      />

      {/* Slowly Drifting Ambient Emerald Light Field */}
      <div
        className="splash-animate-ambient absolute -inset-16"
        style={{
          background:
            'radial-gradient(42% 36% at 50% 45%, rgba(16, 185, 129, 0.16) 0%, rgba(4, 120, 87, 0.06) 48%, transparent 76%)',
        }}
      />

      {/* Abstract Futuristic Perspective Grid (radially masked around center) */}
      <div
        className="absolute inset-0 opacity-35 sm:opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(rgba(52, 211, 153, 0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(52, 211, 153, 0.055) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          backgroundPosition: 'center center',
          maskImage: 'radial-gradient(circle at 50% 47%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.28) 46%, transparent 74%)',
          WebkitMaskImage:
            'radial-gradient(circle at 50% 47%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.28) 46%, transparent 74%)',
        }}
      />

      {/* Concentric Thin Circular Energy Rings Centered Behind Logo */}
      <div className="splash-animate-aura absolute inset-0 flex items-center justify-center">
        <div className="relative flex items-center justify-center w-[280px] h-[280px] sm:w-[440px] sm:h-[440px] lg:w-[540px] lg:h-[540px] -translate-y-6 sm:-translate-y-7">
          {/* Outer Clockwise Segmented Orbital Ring */}
          <svg
            viewBox="0 0 400 400"
            fill="none"
            className="splash-ring-cw absolute inset-0 h-full w-full opacity-45"
          >
            <circle
              cx="200"
              cy="200"
              r="192"
              stroke="rgba(37, 66, 52, 0.65)"
              strokeWidth="0.8"
            />
            <circle
              cx="200"
              cy="200"
              r="192"
              stroke="url(#splash-ring-grad-a)"
              strokeWidth="1.2"
              strokeDasharray="84 196 36 220"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="splash-ring-grad-a" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#34D399" stopOpacity="0.65" />
                <stop offset="50%" stopColor="#10B981" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#047857" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          {/* Mid Counter-Clockwise Fine Dashed Energy Ring */}
          <svg
            viewBox="0 0 400 400"
            fill="none"
            className="splash-ring-ccw absolute h-[74%] w-[74%] opacity-40"
          >
            <circle
              cx="200"
              cy="200"
              r="186"
              stroke="rgba(16, 185, 129, 0.28)"
              strokeWidth="1"
              strokeDasharray="3 11"
            />
            <circle
              cx="200"
              cy="200"
              r="150"
              stroke="rgba(52, 211, 153, 0.16)"
              strokeWidth="0.9"
            />
          </svg>
        </div>
      </div>

      {/* Floating Emerald Energy Particles */}
      <div className="absolute inset-0">
        {ENERGY_PARTICLES.map((p) => (
          <span
            key={p.id}
            className={`splash-particle absolute rounded-full bg-[#34D399] ${p.desktopOnly ? 'hidden sm:block' : 'block'}`}
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.sizePx}px`,
                height: `${p.sizePx}px`,
                boxShadow: '0 0 10px rgba(52, 211, 153, 0.75)',
                '--dur': p.duration,
                '--delay': p.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Cinematic Outer Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 45%, rgba(5, 13, 9, 0.78) 100%)',
        }}
      />
    </div>
  );
};
