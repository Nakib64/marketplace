'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

const maxWidthMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
};

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'md',
}: ModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div
        className="fixed inset-0 bg-dark-surface/60 transition-opacity duration-state-change"
        onClick={onClose}
      />

      <div
        className={cn(
          'relative w-full rounded-md bg-surface-elevated p-6 sm:p-8 border border-outline-strong text-on-surface z-10',
          maxWidthMap[maxWidth]
        )}
      >
        <div className="flex items-start justify-between pb-4 border-b border-outline">
          <div>
            {title && <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>}
            {description && <p className="font-body text-body-sm text-on-surface-muted mt-1">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full border border-outline flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary transition-colors duration-state-change cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="py-4">{children}</div>

        {footer && <div className="mt-4 flex items-center justify-end gap-3 pt-4 border-t border-outline">{footer}</div>}
      </div>
    </div>
  );
}
