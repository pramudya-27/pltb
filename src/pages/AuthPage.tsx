import * as React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, LogIn, Mail, User, UserPlus } from 'lucide-react';
import { WindLogo } from '@/assets/WindLogo';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const AuthPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading, authError, login, register } = useAuth();
  const { t } = useLanguage();

  const initialTab = location.pathname === '/register' ? 'register' : 'login';
  const [activeTab, setActiveTab] = React.useState<'login' | 'register'>(initialTab);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = React.useState('');
  const [loginPassword, setLoginPassword] = React.useState('');
  const [showLoginPass, setShowLoginPass] = React.useState(false);
  const [loginBusy, setLoginBusy] = React.useState(false);
  const [loginError, setLoginError] = React.useState<string | null>(null);

  // Register Form State
  const [regFullName, setRegFullName] = React.useState('');
  const [regUsername, setRegUsername] = React.useState('');
  const [regEmail, setRegEmail] = React.useState('');
  const [regPassword, setRegPassword] = React.useState('');
  const [regConfirmPassword, setRegConfirmPassword] = React.useState('');
  const [showRegPass, setShowRegPass] = React.useState(false);
  const [showRegConfirm, setShowRegConfirm] = React.useState(false);
  const [regBusy, setRegBusy] = React.useState(false);
  const [regError, setRegError] = React.useState<string | null>(null);
  const [regSuccess, setRegSuccess] = React.useState<string | null>(null);

  React.useEffect(() => {
    setActiveTab(location.pathname === '/register' ? 'register' : 'login');
  }, [location.pathname]);

  // Jika pengguna sudah login dan membuka website kembali, langsung arahkan ke dashboard
  if (!authLoading && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginIdentifier.trim() || !loginPassword) {
      setLoginError(t.auth.fillLoginFieldsError);
      return;
    }

    setLoginBusy(true);
    const res = await login({
      identifier: loginIdentifier,
      password: loginPassword,
    });
    setLoginBusy(false);

    if (!res.ok) {
      setLoginError(res.error || t.auth.loginFailed);
      return;
    }

    navigate('/', { replace: true });
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);

    if (!regFullName.trim() || !regUsername.trim() || !regEmail.trim() || !regPassword) {
      setRegError(t.auth.fillRegisterFieldsError);
      return;
    }
    if (regPassword.length < 8) {
      setRegError(t.auth.passwordMinLengthError);
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError(t.auth.passwordMismatchError);
      return;
    }

    setRegBusy(true);
    const res = await register({
      fullName: regFullName,
      username: regUsername,
      email: regEmail,
      password: regPassword,
    });
    setRegBusy(false);

    if (!res.ok) {
      setRegError(res.message || t.auth.registerFailed);
      return;
    }

    setRegSuccess(
      res.needsEmailConfirmation ? t.auth.registerSuccessVerifyEmail : t.auth.registerSuccessReady
    );
    setRegFullName('');
    setRegUsername('');
    setRegEmail('');
    setRegPassword('');
    setRegConfirmPassword('');
  };

  return (
    <div className="relative flex min-h-screen min-h-[100dvh] w-full flex-col items-center justify-center overflow-y-auto overflow-x-hidden bg-scada-bg px-4 py-8 text-scada-text">
      {/* Subtle Dark Futuristic Green Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-scada-primary/10 blur-[110px]" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-scada-brand-dark/20 blur-[120px]" />
      </div>

      {/* Top Language Bar */}
      <div className="fixed right-4 top-4 z-20">
        <LanguageSwitcher />
      </div>

      <div className="relative z-10 w-full max-w-[440px] space-y-5">
        {/* Brand Header — HAYANAKA AEROTECH only */}
        <div className="flex flex-col items-center gap-3 text-center">
          <WindLogo spinning className="h-14 w-14" />
          <h1 className="font-hero text-xl sm:text-2xl font-bold tracking-[0.08em] text-scada-text">
            {t.brandTitle}
          </h1>
        </div>

        <Card className="border-scada-border/90 bg-scada-panel/95 shadow-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="font-hero text-base sm:text-lg text-center">
              {activeTab === 'login' ? t.auth.loginHeading : t.auth.registerHeading}
            </CardTitle>
            <CardDescription className="text-center">
              {activeTab === 'login' ? t.auth.loginSubheading : t.auth.registerSubheading}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs
              value={activeTab}
              onValueChange={(v) => {
                const next = v as 'login' | 'register';
                setActiveTab(next);
                setLoginError(null);
                setRegError(null);
                setRegSuccess(null);
              }}
            >
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="login" data-testid="tab-login" className="gap-1.5">
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{t.auth.loginTab}</span>
                </TabsTrigger>
                <TabsTrigger value="register" data-testid="tab-register" className="gap-1.5">
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{t.auth.registerTab}</span>
                </TabsTrigger>
              </TabsList>

              {/* LOGIN FORM */}
              <TabsContent value="login">
                <form onSubmit={(e) => void handleLoginSubmit(e)} className="space-y-3.5" noValidate>
                  {(loginError || authError) && (
                    <div
                      role="alert"
                      data-testid="login-error-alert"
                      className="rounded-md border border-scada-danger/50 bg-scada-danger/10 px-3 py-2 text-xs text-scada-danger"
                    >
                      {loginError || authError}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="login-identifier" className="scada-micro-label block text-scada-muted">
                      {t.auth.identifierLabel}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-scada-muted" />
                      <Input
                        id="login-identifier"
                        type="text"
                        autoComplete="username"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder={t.auth.identifierPlaceholder}
                        className="pl-9 h-10"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="login-password" className="scada-micro-label block text-scada-muted">
                      {t.auth.passwordLabel}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-scada-muted" />
                      <Input
                        id="login-password"
                        type={showLoginPass ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder={t.auth.passwordPlaceholder}
                        className="pl-9 pr-10 h-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPass((v) => !v)}
                        aria-label={t.auth.togglePasswordVisibility}
                        data-testid="toggle-login-password"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-scada-muted hover:text-scada-text transition-colors"
                      >
                        {showLoginPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loginBusy}
                    data-testid="login-submit-btn"
                    className="w-full h-10 mt-1"
                  >
                    {loginBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{t.auth.loggingIn}</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="h-4 w-4" />
                        <span>{t.auth.loginButton}</span>
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>

              {/* REGISTER FORM (Role User otomatis ditetapkan di database, tanpa pilihan Admin) */}
              <TabsContent value="register">
                <form onSubmit={(e) => void handleRegisterSubmit(e)} className="space-y-3" noValidate>
                  {regError && (
                    <div
                      role="alert"
                      data-testid="register-error-alert"
                      className="rounded-md border border-scada-danger/50 bg-scada-danger/10 px-3 py-2 text-xs text-scada-danger"
                    >
                      {regError}
                    </div>
                  )}

                  {regSuccess && (
                    <div
                      role="status"
                      data-testid="register-success-alert"
                      className="flex items-start gap-2 rounded-md border border-scada-success/50 bg-scada-success/10 px-3 py-2 text-xs text-scada-bright"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{regSuccess}</span>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label htmlFor="reg-fullname" className="scada-micro-label block text-scada-muted">
                      {t.auth.fullNameLabel}
                    </label>
                    <Input
                      id="reg-fullname"
                      type="text"
                      autoComplete="name"
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder={t.auth.fullNamePlaceholder}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-username" className="scada-micro-label block text-scada-muted">
                      {t.auth.usernameLabel}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-scada-muted" />
                      <Input
                        id="reg-username"
                        type="text"
                        autoComplete="username"
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder={t.auth.usernamePlaceholder}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-email" className="scada-micro-label block text-scada-muted">
                      {t.auth.emailLabel}
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-scada-muted" />
                      <Input
                        id="reg-email"
                        type="email"
                        autoComplete="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder={t.auth.emailPlaceholder}
                        className="pl-9"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-password" className="scada-micro-label block text-scada-muted">
                      {t.auth.passwordLabel}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-scada-muted" />
                      <Input
                        id="reg-password"
                        type={showRegPass ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder={t.auth.passwordPlaceholder}
                        className="pl-9 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPass((v) => !v)}
                        aria-label={t.auth.togglePasswordVisibility}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-scada-muted hover:text-scada-text"
                      >
                        {showRegPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-confirm-password" className="scada-micro-label block text-scada-muted">
                      {t.auth.confirmPasswordLabel}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-scada-muted" />
                      <Input
                        id="reg-confirm-password"
                        type={showRegConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder={t.auth.confirmPasswordPlaceholder}
                        className="pl-9 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegConfirm((v) => !v)}
                        aria-label={t.auth.togglePasswordVisibility}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-scada-muted hover:text-scada-text"
                      >
                        {showRegConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={regBusy}
                    data-testid="register-submit-btn"
                    className="w-full h-10 mt-1"
                  >
                    {regBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{t.auth.registering}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>{t.auth.registerButton}</span>
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
