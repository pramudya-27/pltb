import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider transition-colors whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'border-scada-primary/40 bg-scada-primary/15 text-scada-primary',
        secondary: 'border-scada-border bg-scada-secondary text-scada-muted',
        success: 'border-scada-success/40 bg-scada-success/15 text-scada-success',
        warning: 'border-scada-warning/40 bg-scada-warning/15 text-scada-warning',
        danger: 'border-scada-danger/40 bg-scada-danger/15 text-scada-danger',
        outline: 'border-scada-border bg-transparent text-scada-text',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
