'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { EASE_LUXURY } from './MotionPrimitives';

interface SlideOverDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function SlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: SlideOverDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-dark-surface/65 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: EASE_LUXURY }}
            className="relative z-10 w-full max-w-[540px] h-full bg-surface-elevated border-l border-outline flex flex-col shadow-2xl"
          >
            <div className="shrink-0 flex items-start justify-between gap-4 px-6 py-5 border-b border-outline">
              <div className="min-w-0 flex-1">
                {subtitle && (
                  <p className="font-label text-label-sm uppercase text-coral-text truncate">
                    {subtitle}
                  </p>
                )}
                <h2 className="font-headline text-headline-sm text-on-surface mt-1 line-clamp-2">
                  {title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="shrink-0 w-9 h-9 rounded-full border border-outline flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary transition-colors duration-state-change cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6">{children}</div>

            {footer && (
              <div className="shrink-0 border-t border-outline bg-surface-elevated px-6 py-4">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
