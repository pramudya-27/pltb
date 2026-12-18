import * as React from 'react';
import { Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export const ForcePasswordChangeModal: React.FC = () => {
  const { profile, isAuthenticated, changePassword } = useAuth();
  const { t } = useLanguage();

  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPass, setShowPass] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const open = Boolean(isAuthenticated && profile?.must_change_password);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg(t.auth.passwordMinLengthError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(t.auth.passwordMismatchError);
      return;
    }

    setSubmitting(true);
    const res = await changePassword(newPassword);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.message || t.auth.changePasswordFailed);
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <Dialog open={open}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        className="border-scada-warning/50"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-scada-warning">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{t.auth.forcePasswordTitle}</span>
          </DialogTitle>
          <DialogDescription>{t.auth.forcePasswordDesc}</DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
          {errorMsg && (
            <div className="rounded-md border border-scada-danger/50 bg-scada-danger/10 px-3 py-2 text-xs text-scada-danger">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1">
            <label className="scada-micro-label block text-scada-muted">{t.auth.newPasswordLabel}</label>
            <div className="relative">
              <Input
                type={showPass ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                required
                minLength={8}
                className="pr-9"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={t.auth.togglePasswordVisibility}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-scada-muted hover:text-scada-text"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="scada-micro-label block text-scada-muted">{t.auth.confirmPasswordLabel}</label>
            <Input
              type={showPass ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t.auth.confirmPasswordPlaceholder}
              required
              minLength={8}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="submit" disabled={submitting} className="w-full gap-2">
              <KeyRound className="h-4 w-4" />
              <span>{submitting ? t.auth.savingPassword : t.auth.saveNewPassword}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
