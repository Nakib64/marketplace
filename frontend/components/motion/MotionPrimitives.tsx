'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

interface FadeRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function FadeReveal({ children, className, delay = 0 }: FadeRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: EASE_LUXURY }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StudioImageFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function StudioImageFrame({
  src,
  alt,
  aspectClass = 'aspect-[4/5]',
  sizes = '(max-width: 768px) 100vw, 33vw',
  priority = false,
  className,
  children,
}: StudioImageFrameProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl bg-[#F4F3EF] border border-[#141413]/8',
        aspectClass,
        className
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
      />
      {children}
    </div>
  );
}
