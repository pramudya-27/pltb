import * as React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/hooks/useTheme';
import { LanguageProvider } from '@/hooks/useLanguage';
import { TelemetryProvider } from '@/hooks/useTelemetry';
import { useAppBootstrap } from '@/hooks/useAppBootstrap';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppShell } from '@/components/layout/AppShell';
import { SplashScreen } from '@/components/splash/SplashScreen';
import { Overview } from '@/pages/Overview';
import { EnergyMonitoring } from '@/pages/EnergyMonitoring';
import { GPSTracking } from '@/pages/GPSTracking';
import { cn } from '@/utils/cn';

const AppWorkspace: React.FC = () => {
  const { isReady, error, prefersReducedMotion, retry } = useAppBootstrap();
  const [showSplash, setShowSplash] = React.useState(true);

  const handleSplashFinish = React.useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <>
      {showSplash && (
        <SplashScreen
          isReady={isReady}
          error={error}
          prefersReducedMotion={prefersReducedMotion}
          onRetry={retry}
          onFinish={handleSplashFinish}
        />
      )}

      <div
        aria-hidden={showSplash || undefined}
        className={cn(
          'h-full w-full transition-opacity ease-out',
          prefersReducedMotion ? 'duration-150' : 'duration-700',
          showSplash ? 'opacity-90' : 'opacity-100'
        )}
      >
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<Overview />} />
              <Route path="/energy" element={<EnergyMonitoring />} />
              <Route path="/gps" element={<GPSTracking />} />
              {/* Redirect removed/legacy paths cleanly back to Ringkasan */}
              <Route path="/battery" element={<Navigate to="/" replace />} />
              <Route path="/settings" element={<Navigate to="/" replace />} />
              <Route path="/history" element={<Navigate to="/" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </div>
    </>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <TelemetryProvider>
          <TooltipProvider delayDuration={150}>
            <AppWorkspace />
          </TooltipProvider>
        </TelemetryProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
