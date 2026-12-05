import React from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'outline' | 'info' | 'primary';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  withDot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-surface-secondary text-on-surface border-outline',
  success: 'bg-jade-tint text-jade-text border-jade/25',
  warning: 'bg-saffron-tint text-saffron-text border-saffron/25',
  danger: 'bg-coral-tint text-coral-text border-coral/25',
  info: 'bg-surface-secondary text-primary border-primary/20',
  outline: 'bg-surface-elevated text-on-surface-muted border-outline-strong',
  primary: 'bg-primary text-on-primary border-primary',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-on-surface',
  success: 'bg-jade',
  warning: 'bg-saffron',
  danger: 'bg-coral',
  info: 'bg-primary',
  outline: 'bg-on-surface-muted',
  primary: 'bg-on-primary',
};

export function Badge({
  className,
  variant = 'default',
  icon,
  withDot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-label-md font-label border select-none',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {withDot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant])}
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
