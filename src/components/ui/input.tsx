import * as React from 'react';
import { cn } from '@/utils/cn';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        'flex h-9 w-full rounded border border-scada-border bg-scada-secondary px-3 py-1.5 text-sm text-scada-text placeholder:text-scada-muted/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-scada-primary focus-visible:border-scada-primary disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
