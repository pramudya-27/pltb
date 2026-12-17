import * as React from 'react';

/**
 * Sequence 3 Brand Reveal:
 * Displays ONLY "HAYANAKA AEROTECH" in Space Grotesk with refined wide letter
 * spacing, greenish-white tone (#ECFDF5), and smooth fade + upward entrance.
 */
export const BrandTitle: React.FC = () => {
  return (
    <div className="splash-animate-brand mt-7 sm:mt-8 text-center">
      <h1 className="font-hero text-lg sm:text-2xl lg:text-[28px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.26em] text-[#ECFDF5] drop-shadow-[0_2px_14px_rgba(16,185,129,0.20)]">
        HAYANAKA AEROTECH
      </h1>
    </div>
  );
};
