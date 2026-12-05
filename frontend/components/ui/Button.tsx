import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isPill?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-primary hover:bg-primary-hover text-on-primary font-label font-bold rounded-full',
  secondary:
    'bg-dark-surface hover:bg-dark-surface-elevated text-on-dark-surface font-label font-bold rounded-full',
  outline:
    'border border-outline-strong text-on-surface bg-surface-elevated hover:border-on-surface hover:bg-surface-secondary font-label font-bold rounded-full',
  ghost:
    'text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary font-label font-bold rounded-full',
  danger:
    'bg-error hover:bg-[#961515] text-on-error font-label font-bold rounded-full',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-1.5 text-label-md gap-1.5',
  md: 'px-5 py-2.5 text-label-lg gap-2',
  lg: 'px-7 py-3.5 text-label-lg gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      isPill = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'group inline-flex items-center justify-center transition-colors duration-state-change focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer select-none',
          variantStyles[variant],
          sizeStyles[size],
          isPill && '!rounded-full',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-current" />
        ) : leftIcon ? (
          <span className="shrink-0">{leftIcon}</span>
        ) : null}
        {children}
        {!isLoading && rightIcon && (
          <span className="shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
