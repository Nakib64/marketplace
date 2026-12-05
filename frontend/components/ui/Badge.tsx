import React from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'outline' | 'info' | 'primary';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  withDot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-[#F4F3EF] text-[#141413] border-[#E8E4DB]',
  success: 'bg-[#E9EFEA] text-[#1B3B32] border-[#C9DBD0]',
  warning: 'bg-[#F3EDE4] text-[#8B6B43] border-[#E3D5C1]',
  danger: 'bg-[#FBECEA] text-[#A63428] border-[#F0CBC6]',
  info: 'bg-[#F4F3EF] text-[#1B3B32] border-[#E8E4DB]',
  outline: 'bg-white text-[#63615B] border-[#141413]/12',
  primary: 'bg-[#141413] text-[#FAF9F6] border-[#141413]',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-[#141413]',
  success: 'bg-[#1B3B32]',
  warning: 'bg-[#8B6B43]',
  danger: 'bg-[#A63428]',
  info: 'bg-[#1B3B32]',
  outline: 'bg-[#63615B]',
  primary: 'bg-[#FAF9F6]',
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
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide border select-none',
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
