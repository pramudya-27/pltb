import * as React from 'react';
import { BackgroundEffects } from '@/components/splash/BackgroundEffects';
import { LogoReveal } from '@/components/splash/LogoReveal';
import { BrandTitle } from '@/components/splash/BrandTitle';
import { LoadingIndicator } from '@/components/splash/LoadingIndicator';
import { cn } from '@/utils/cn';

export interface SplashScreenProps {
  isReady: boolean;
  error: string | null;
  prefersReducedMotion: boolean;
  onRetry: () => void;
  onFinish: () => void;
}

/**
 * Orchestrates the 5-stage cinematic Dark Futuristic Green opening sequence
 * and unmounts cleanly once the application is ready and fade-out completes.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({
  isReady,
  error,
  prefersReducedMotion,
  onRetry,
  onFinish,
}) => {
  const [isExiting, setIsExiting] = React.useState(false);
  const [minSequenceElapsed, setMinSequenceElapsed] = React.useState(false);

  // Allow the clean opening visual choreography to complete without artificial long waits
  React.useEffect(() => {
    const revealDurationMs = prefersReducedMotion ? 320 : 1680;
    const timer = window.setTimeout(() => {
      setMinSequenceElapsed(true);
    }, revealDurationMs);

    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  // Sequence 5: Smooth fade-out transition into dashboard once both ready & revealed
  React.useEffect(() => {
    if (!isReady || error || !minSequenceElapsed) {
      return undefined;
    }

    setIsExiting(true);
    const exitDurationMs = prefersReducedMotion ? 180 : 640;
    const exitTimer = window.setTimeout(() => {
      onFinish();
    }, exitDurationMs);

    return () => window.clearTimeout(exitTimer);
  }, [isReady, error, minSequenceElapsed, prefersReducedMotion, onFinish]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="HAYANAKA AEROTECH System Initialization"
      data-splash-state={isExiting ? 'exiting' : 'active'}
      className={cn(
        'fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050D09] px-6 select-none transition-opacity ease-out',
        prefersReducedMotion ? 'duration-200' : 'duration-700',
        isExiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      )}
    >
      <BackgroundEffects />

      {/* Center Stage: Perfectly Centered Vertically & Horizontally */}
      <div
        className={cn(
          'relative z-10 flex w-full max-w-md flex-col items-center justify-center transition-all ease-out',
          prefersReducedMotion ? 'duration-200' : 'duration-500',
          isExiting ? 'scale-[1.03] opacity-0' : 'scale-100 opacity-100'
        )}
      >
        <LogoReveal />
        <BrandTitle />
        <LoadingIndicator error={error} onRetry={onRetry} />
      </div>
    </div>
  );
};
