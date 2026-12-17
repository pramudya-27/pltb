import * as React from 'react';
import { cn } from '@/utils/cn';

interface WindLogoProps {
  className?: string;
  /** Enables a subtle emerald aura glow when the turbine is actively running */
  spinning?: boolean;
}

/**
 * Faithful vector SVG recreation of the HAYANAKA AEROTECH green helical
 * vertical-axis wind turbine logo (central shaft, Savonius hourglass core,
 * and glossy helical Darrieus ribbons).
 */
export const WindLogo: React.FC<WindLogoProps> = ({ className, spinning = true }) => {
  const uid = React.useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        'h-9 w-9 shrink-0 transition-[filter] duration-300',
        spinning
          ? 'drop-shadow-[0_0_9px_rgba(16,185,129,0.42)]'
          : 'drop-shadow-[0_0_4px_rgba(16,185,129,0.18)]',
        className
      )}
      aria-label="HAYANAKA AEROTECH Logo"
    >
      <defs>
        <linearGradient id={`ha-shaft-${uid}`} x1="29" y1="6" x2="35" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="35%" stopColor="#10B981" />
          <stop offset="70%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>

        <linearGradient id={`ha-core-${uid}`} x1="22" y1="16" x2="43" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="45%" stopColor="#34D399" />
          <stop offset="75%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>

        <linearGradient id={`ha-back-ribbon-${uid}`} x1="48" y1="10" x2="14" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="45%" stopColor="#059669" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>

        <linearGradient id={`ha-outer-right-${uid}`} x1="40" y1="9" x2="50" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="40%" stopColor="#10B981" />
          <stop offset="85%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>

        <linearGradient id={`ha-front-ribbon-${uid}`} x1="14" y1="10" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="28%" stopColor="#6EE7B7" />
          <stop offset="56%" stopColor="#34D399" />
          <stop offset="82%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>

        <linearGradient id={`ha-strut-${uid}`} x1="14" y1="0" x2="50" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="50%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>

      {/* Top & Bottom Horizontal Turbine Frame Struts */}
      <rect x="14.5" y="9.5" width="35" height="2" rx="1" fill={`url(#ha-strut-${uid})`} />
      <rect x="14.5" y="50.5" width="35" height="2.2" rx="1.1" fill={`url(#ha-strut-${uid})`} />

      {/* Central Vertical Cylindrical Shaft */}
      <rect x="30.2" y="7.5" width="3.6" height="49.5" rx="1.8" fill={`url(#ha-shaft-${uid})`} />
      <circle cx="32" cy="8.5" r="2.1" fill="#6EE7B7" />

      {/* Back Sweeping Helical Ribbon (Top-Right to Bottom-Left) */}
      <path
        d="M44.5 10.5 C36 16.5, 21 31, 14.5 49.5 C12.5 42.5, 13.5 34.5, 22 25.5 C30 17, 37 12.5, 44.5 10.5 Z"
        fill={`url(#ha-back-ribbon-${uid})`}
        opacity="0.95"
      />

      {/* Inner Savonius Hourglass Twisted Rotor Core */}
      <path
        d="M23 18.2 C23 17.5, 23.6 17, 24.4 17 H39.6 C40.4 17, 41 17.5, 41 18.2 C40.5 24, 37 28.5, 34 31.2 C37.2 34.2, 40.5 39, 41.2 44.8 C41.2 45.4, 40.6 46, 39.8 46 H24.2 C23.4 46, 22.8 45.4, 22.8 44.8 C23.8 39.2, 26.8 34.4, 29.8 31.2 C26.6 28.4, 23.5 23.8, 23 18.2 Z"
        fill={`url(#ha-core-${uid})`}
      />
      {/* Specular Ridge on Inner Savonius Core */}
      <path
        d="M33.2 17.4 H38.4 C37.6 23.2, 34.4 27.8, 30.8 31.2 C29.2 32.8, 28.1 34, 27.6 34.8 C30.4 29.4, 32.8 24, 33.2 17.4 Z"
        fill="#D1FAE5"
        opacity="0.55"
      />

      {/* Right Outer Sweeping Arc Blade */}
      <path
        d="M44 10.2 C51.2 16.4, 52.8 31, 48.2 46.8 C47.3 49.2, 46.5 51, 45.5 51.8 C49 41.2, 48.4 26.8, 39.6 13.4 C40.8 11.4, 42.3 10.4, 44 10.2 Z"
        fill={`url(#ha-outer-right-${uid})`}
      />

      {/* Front Bold Diagonal Helical Ribbon (Top-Left to Bottom-Right) */}
      <path
        d="M15.8 9.2 C13.5 18.5, 16.5 27.8, 25.8 37.8 C32.2 44.8, 38.6 49.6, 44.8 52.2 L49.4 51.6 C44.2 44.5, 36.4 36.2, 28.6 28.6 C20.8 20.8, 17.2 15.2, 15.8 9.2 Z"
        fill={`url(#ha-front-ribbon-${uid})`}
      />

      {/* Crisp Specular Highlight along Front Ribbon Edge */}
      <path
        d="M15.8 11.2 C15.2 18.8, 18.4 26.8, 26.4 35.4 C31.8 41.2, 37.4 46, 42.6 49.4"
        stroke="#ECFDF5"
        strokeWidth="1.05"
        strokeLinecap="round"
        opacity="0.62"
      />
    </svg>
  );
};
