import React from 'react';
import { LucideIcon, Inbox } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-12 text-center rounded-sm border border-outline bg-surface-elevated ${
        className || ''
      }`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-secondary border border-outline text-primary mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="font-headline text-headline-sm text-on-surface">{title}</h4>
      <p className="mt-1.5 max-w-sm font-body text-body-sm text-on-surface-muted">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-6">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
