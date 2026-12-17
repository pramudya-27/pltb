import * as React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface LoadingIndicatorProps {
  error?: string | null;
  onRetry?: () => void;
}

/**
 * Sequence 4 Minimalist Loading Indicator:
 * - "INITIALIZING SYSTEM" in Manrope
 * - Smooth indeterminate emerald energy line (no fake percentage bar)
 * - "RENEWABLE ENERGY MONITORING" in Inter muted green
 * - Graceful error + retry mechanism if initialization fails
 */
export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ error, onRetry }) => {
  if (error) {
    return (
      <div
        role="alert"
        className="splash-animate-loader mt-7 flex max-w-sm flex-col items-center gap-3 rounded-xl border border-[#EF4444]/40 bg-[#12241B]/90 px-5 py-4 text-center backdrop-blur-md shadow-lg"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#EF4444] font-heading">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>INITIALIZATION FAILED</span>
        </div>
        <p className="text-xs leading-relaxed text-[#A7B8AC] font-sans">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="font-hero mt-1 inline-flex items-center gap-2 rounded-md border border-[#10B981]/50 bg-[#047857]/80 px-4 py-1.5 text-xs font-semibold tracking-wider text-[#ECFDF5] transition-all duration-200 hover:border-[#34D399] hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            RETRY
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="splash-animate-loader mt-6 sm:mt-7 flex flex-col items-center gap-3 text-center">
      {/* Loading Status Label (Manrope) */}
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-[#34D399] shadow-[0_0_8px_rgba(52,211,153,0.85)] animate-pulse-subtle"
        />
        <span className="font-heading text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A7B8AC]">
          INITIALIZING SYSTEM
        </span>
      </div>

      {/* Minimalist Indeterminate Emerald Energy Line (No Fake Progress Percentage) */}
      <div
        aria-hidden="true"
        className="relative h-[2px] w-44 sm:w-56 overflow-hidden rounded-full bg-[#12241B] ring-1 ring-[#254234]/80"
      >
        <div
          className="splash-animate-beam h-full w-1/2 rounded-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, #047857 22%, #10B981 55%, #6EE7B7 78%, transparent 100%)',
            boxShadow: '0 0 12px rgba(16, 185, 129, 0.65)',
          }}
        />
      </div>

      {/* Domain Tagline (Inter, Muted Green) */}
      <p className="font-sans text-[9.5px] sm:text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#718579]">
        RENEWABLE ENERGY MONITORING
      </p>
    </div>
  );
};
