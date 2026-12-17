import * as React from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

export const IndonesiaFlagIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 16"
    className={cn('h-3.5 w-5 rounded-[2px] border border-black/20 shrink-0', className)}
    aria-hidden="true"
  >
    <rect width="24" height="8" y="0" fill="#CE1126" />
    <rect width="24" height="8" y="8" fill="#FFFFFF" />
  </svg>
);

export const UsaFlagIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 16"
    className={cn('h-3.5 w-5 rounded-[2px] border border-black/20 shrink-0', className)}
    aria-hidden="true"
  >
    <rect width="24" height="16" fill="#FFFFFF" />
    <rect width="24" height="1.23" y="0" fill="#B22234" />
    <rect width="24" height="1.23" y="2.46" fill="#B22234" />
    <rect width="24" height="1.23" y="4.92" fill="#B22234" />
    <rect width="24" height="1.23" y="7.38" fill="#B22234" />
    <rect width="24" height="1.23" y="9.84" fill="#B22234" />
    <rect width="24" height="1.23" y="12.3" fill="#B22234" />
    <rect width="24" height="1.24" y="14.76" fill="#B22234" />
    <rect width="10.2" height="8.6" x="0" y="0" fill="#3C3B6E" />
    {/* Subtle star dots */}
    <circle cx="2" cy="1.8" r="0.55" fill="#FFFFFF" />
    <circle cx="4.4" cy="1.8" r="0.55" fill="#FFFFFF" />
    <circle cx="6.8" cy="1.8" r="0.55" fill="#FFFFFF" />
    <circle cx="8.8" cy="1.8" r="0.55" fill="#FFFFFF" />
    <circle cx="3.2" cy="3.6" r="0.55" fill="#FFFFFF" />
    <circle cx="5.6" cy="3.6" r="0.55" fill="#FFFFFF" />
    <circle cx="8.0" cy="3.6" r="0.55" fill="#FFFFFF" />
    <circle cx="2" cy="5.4" r="0.55" fill="#FFFFFF" />
    <circle cx="4.4" cy="5.4" r="0.55" fill="#FFFFFF" />
    <circle cx="6.8" cy="5.4" r="0.55" fill="#FFFFFF" />
    <circle cx="8.8" cy="5.4" r="0.55" fill="#FFFFFF" />
    <circle cx="3.2" cy="7.1" r="0.55" fill="#FFFFFF" />
    <circle cx="5.6" cy="7.1" r="0.55" fill="#FFFFFF" />
    <circle cx="8.0" cy="7.1" r="0.55" fill="#FFFFFF" />
  </svg>
);

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = false, className }) => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.topbar.languageLabel}
      className={cn(
        'inline-flex h-9 items-center rounded border border-scada-border bg-scada-panel p-0.5',
        className
      )}
    >
      <button
        type="button"
        onClick={() => setLanguage('id')}
        aria-pressed={language === 'id'}
        title="Bahasa Indonesia (ID)"
        className={cn(
          'inline-flex h-full items-center gap-1.5 rounded-sm px-2 text-[11px] font-semibold font-telemetry transition-colors',
          language === 'id'
            ? 'bg-scada-primary/20 text-scada-primary border border-scada-primary/40'
            : 'text-scada-muted border border-transparent hover:text-scada-text'
        )}
      >
        <IndonesiaFlagIcon />
        {!compact && <span>ID</span>}
      </button>

      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        title="English (US)"
        className={cn(
          'inline-flex h-full items-center gap-1.5 rounded-sm px-2 text-[11px] font-semibold font-telemetry transition-colors',
          language === 'en'
            ? 'bg-scada-primary/20 text-scada-primary border border-scada-primary/40'
            : 'text-scada-muted border border-transparent hover:text-scada-text'
        )}
      >
        <UsaFlagIcon />
        {!compact && <span>EN</span>}
      </button>
    </div>
  );
};
