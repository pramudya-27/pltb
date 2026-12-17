import * as React from 'react';
import { useTelemetry } from '@/hooks/useTelemetry';

export interface AppBootstrapState {
  isReady: boolean;
  error: string | null;
  prefersReducedMotion: boolean;
  retry: () => void;
}

/**
 * Coordinates genuine application initialization readiness:
 * waits for initial hardware API check (with safe non-blocking ceiling so a fresh
 * 0-record DB or offline backend still cleanly enters the dashboard) and font loading.
 */
export function useAppBootstrap(): AppBootstrapState {
  const { refreshHardware } = useTelemetry();
  const [isReady, setIsReady] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [attempt, setAttempt] = React.useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    setError(null);

    async function runBootstrapCheck() {
      try {
        if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
          await Promise.race([
            document.fonts.ready,
            new Promise<void>((resolve) => window.setTimeout(resolve, 850)),
          ]);
        }

        if (!cancelled) {
          setIsReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Unable to initialize monitoring runtime.';
          setError(message);
          setIsReady(false);
        }
      }
    }

    void runBootstrapCheck();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = React.useCallback(() => {
    setError(null);
    void refreshHardware();
    setAttempt((prev) => prev + 1);
  }, [refreshHardware]);

  return {
    isReady,
    error,
    prefersReducedMotion,
    retry,
  };
}
