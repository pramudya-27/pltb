import * as React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/hooks/useTheme';
import { LanguageProvider } from '@/hooks/useLanguage';
import { AuthProvider } from '@/hooks/useAuth';
import { TelemetryProvider } from '@/hooks/useTelemetry';
import { useAppBootstrap } from '@/hooks/useAppBootstrap';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppShell } from '@/components/layout/AppShell';
import { SplashScreen } from '@/components/splash/SplashScreen';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ForcePasswordChangeModal } from '@/components/auth/ForcePasswordChangeModal';
import { AuthPage } from '@/pages/AuthPage';
import { Overview } from '@/pages/Overview';
import { EnergyMonitoring } from '@/pages/EnergyMonitoring';
import { GPSTracking } from '@/pages/GPSTracking';
import { HistoricalData } from '@/pages/HistoricalData';
import { UserManagement } from '@/pages/UserManagement';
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
        <ForcePasswordChangeModal />

        <BrowserRouter>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />

            {/* Protected Dashboard Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Overview />} />
              <Route path="/energy" element={<EnergyMonitoring />} />
              <Route path="/gps" element={<GPSTracking />} />

              {/* Strict Admin-Only Routes */}
              <Route
                path="/history"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <HistoricalData />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />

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
        <AuthProvider>
          <TelemetryProvider>
            <TooltipProvider delayDuration={150}>
              <AppWorkspace />
            </TooltipProvider>
          </TelemetryProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
