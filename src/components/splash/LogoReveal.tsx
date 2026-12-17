import * as React from 'react';
import { WindLogo } from '@/assets/WindLogo';

/**
 * Sequence 2 Logo Reveal:
 * Displays the authentic HAYANAKA AEROTECH green helical wind turbine logo
 * dead-center with soft emerald outer glow, subtle inner glass rim sheen,
 * diagonal light reflection pass, and gentle breathing motion.
 */
export const LogoReveal: React.FC = () => {
  return (
    <div className="splash-animate-logo-in relative flex items-center justify-center">
      {/* Expanding Soft Emerald Outer Glow */}
      <div
        aria-hidden="true"
        className="splash-animate-aura pointer-events-none absolute -inset-8 sm:-inset-11 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.34) 0%, rgba(4, 120, 87, 0.14) 52%, transparent 76%)',
        }}
      />

      {/* Gentle Breathing Emblem Pedestal with Subtle 3D Depth & Inner Glow */}
      <div className="splash-animate-breathe relative flex h-28 w-28 sm:h-32 sm:w-32 lg:h-36 lg:w-36 items-center justify-center overflow-hidden rounded-[28px] border border-[#34D399]/25 bg-[#0B1913]/80 backdrop-blur-md shadow-[0_22px_54px_rgba(2,10,7,0.88),0_0_36px_rgba(16,185,129,0.20),inset_0_1px_1px_rgba(167,243,208,0.22),inset_0_-10px_24px_rgba(4,120,87,0.18)]">
        {/* Soft Inner Core Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-2xl"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(52, 211, 153, 0.16) 0%, transparent 72%)',
          }}
        />

        {/* Diagonal Specular Light Reflection Sweep */}
        <div
          aria-hidden="true"
          className="splash-animate-sheen pointer-events-none absolute inset-y-0 w-12 bg-gradient-to-r from-transparent via-[#ECFDF5]/20 to-transparent"
        />

        {/* Authentic HAYANAKA AEROTECH Helical Green Wind Turbine SVG */}
        <WindLogo
          spinning={true}
          className="relative z-10 h-20 w-20 sm:h-24 sm:w-24 lg:h-[104px] lg:w-[104px] drop-shadow-[0_0_16px_rgba(16,185,129,0.48)]"
        />
      </div>
    </div>
  );
};
