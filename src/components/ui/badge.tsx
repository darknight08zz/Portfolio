import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-text)]',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-[var(--accent-primary)] text-[var(--accent-contrast-text)]',
        secondary:
          'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-highlight)]',
        outline:
          'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]',
        mono:
          'font-mono text-[11px] uppercase tracking-wider border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)]',
        tag:
          'font-mono text-[11px] px-2.5 py-1 border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--border-hover)]',
        active:
          'font-body text-xs font-medium border-[var(--grayscale-accent-border)] bg-[var(--bg-secondary)] text-[var(--text-highlight)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
