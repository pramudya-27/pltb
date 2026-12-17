import * as React from 'react';
import sidebarBg from '@/assets/sidebar-bg.jpg';

/**
 * Sidebar visual background using the uploaded HAYANAKA AEROTECH
 * green wind-turbine & solar landscape image, paired with a balanced
 * dark emerald gradient overlay so menu items remain crisp and readable
 * while the turbine & solar artwork shines cleanly through the lower sidebar.
 */
export const SidebarVisualLayer: React.FC = () => {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[1]">
      {/* Uploaded Renewable Energy Photo */}
      <img
        src={sidebarBg}
        alt=""
        className="h-full w-full object-cover object-center opacity-95 dark:opacity-90 select-none"
      />

      {/* Tuned Vertical Readability Scrim: deeper behind top navigation, clearer over lower turbines */}
      <div
        className="absolute inset-0 dark:block hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(7, 19, 15, 0.78) 0%, rgba(11, 25, 19, 0.64) 38%, rgba(7, 19, 15, 0.28) 64%, rgba(7, 19, 15, 0.22) 82%, rgba(7, 19, 15, 0.70) 100%)',
        }}
      />

      {/* Light-mode gentle sage scrim so light theme also keeps menu legible */}
      <div
        className="absolute inset-0 block dark:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(239, 247, 243, 0.90) 0%, rgba(239, 247, 243, 0.80) 42%, rgba(239, 247, 243, 0.35) 70%, rgba(239, 247, 243, 0.72) 100%)',
        }}
      />

      {/* Subtle emerald edge aura */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 35% at 0% 0%, rgba(16, 185, 129, 0.18) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};
