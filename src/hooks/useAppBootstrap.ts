import * as React from 'react';
import { useAuth } from '@/hooks/useAuth';

export interface AppBootstrapState {
  isReady: boolean;
  error: string | null;
  prefersReducedMotion: boolean;
  retry: () => void;
}

/**
 * Coordinates Splash Screen readiness with Auth session verification
 * and web font loading (bounded timeout so the app never freezes).
 */
export function useAppBootstrap(): AppBootstrapState {
  const { isLoading: authLoading } = useAuth();
  const [fontsReady, setFontsReady] = React.useState(false);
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

    async function waitFonts() {
      try {
        if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
          await Promise.race([
            document.fonts.ready,
            new Promise<void>((resolve) => window.setTimeout(resolve, 850)),
          ]);
        }
        if (!cancelled) {
          setFontsReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to initialize UI fonts.');
        }
      }
    }

    void waitFonts();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = React.useCallback(() => {
    setError(null);
    setFontsReady(false);
    setAttempt((prev) => prev + 1);
  }, []);

  return {
    isReady: fontsReady && !authLoading,
    error,
    prefersReducedMotion,
    retry,
  };
}
