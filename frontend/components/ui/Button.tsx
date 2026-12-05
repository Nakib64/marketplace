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
    'bg-[#141413] hover:bg-[#2A2927] text-[#FAF9F6] font-medium shadow-xs rounded-full',
  secondary:
    'bg-[#1B3B32] hover:bg-[#142C25] text-[#FAF9F6] font-medium shadow-xs rounded-full',
  outline:
    'border border-[#141413]/20 text-[#141413] bg-transparent hover:bg-[#EAE7E0]/60 hover:border-[#141413] font-medium rounded-full',
  ghost:
    'text-[#141413] hover:bg-[#EAE7E0]/50 font-medium rounded-full',
  danger:
    'bg-[#A63428] hover:bg-[#8C2B20] text-[#FAF9F6] font-medium shadow-xs rounded-full',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-1.5 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-7 py-3.5 text-sm tracking-wide gap-2.5',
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
          'group inline-flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985] focus:outline-none focus:ring-2 focus:ring-[#141413]/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer select-none',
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
          <span className="shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
