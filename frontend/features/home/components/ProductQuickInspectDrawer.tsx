'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowUpRight, Truck } from 'lucide-react';
import { StudioImageFrame } from '@/components/motion/MotionPrimitives';
import { SlideOverDrawer } from '@/components/motion/SlideOverDrawer';
import { Badge } from '@/components/ui/Badge';
import type { ShowcaseProduct } from '@/features/home/data/b2bShowcaseData';
import { MoqTierCalculator } from './MoqTierCalculator';

interface ProductQuickInspectDrawerProps {
  product: ShowcaseProduct | null;
  onClose: () => void;
}

export function ProductQuickInspectDrawer({ product, onClose }: ProductQuickInspectDrawerProps) {
  const [qtySelection, setQtySelection] = useState<{ id: string; qty: number } | null>(null);

  if (!product) {
    return (
      <SlideOverDrawer open={false} onClose={onClose} title="">
        <div />
      </SlideOverDrawer>
    );
  }

  const qty = qtySelection?.id === product.id ? qtySelection.qty : product.moq;

  return (
    <SlideOverDrawer
      open={Boolean(product)}
      onClose={onClose}
      title={product.title}
      subtitle={`QUICK-INSPECT SPEC & MOQ · ${product.sku}`}
      footer={
        <div className="flex items-center gap-3">
          <Link
            href={`/dashboard/rfqs/new?sku=${encodeURIComponent(product.sku)}&qty=${qty}`}
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary py-3 px-5 font-label text-label-md sm:text-label-lg whitespace-nowrap hover:bg-primary-hover transition-colors duration-state-change"
          >
            Request Quote <ArrowUpRight className="w-4 h-4 shrink-0" />
          </Link>
          <Link
            href={`/dashboard/catalog/${product.slug}`}
            onClick={onClose}
            className="shrink-0 inline-flex items-center justify-center rounded-full border border-outline-strong text-on-surface py-3 px-5 font-label text-label-md sm:text-label-lg whitespace-nowrap hover:border-on-surface transition-colors duration-state-change"
          >
            Full Spec
          </Link>
        </div>
      }
    >
      <div className="space-y-5">
        <StudioImageFrame
          src={product.imageUrl}
          alt={product.title}
          aspectClass="aspect-[16/10]"
          sizes="(max-width: 768px) 100vw, 500px"
          className="rounded-sm border border-outline"
        />

        <div className="flex items-center justify-between gap-3 pb-4 border-b border-outline">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-title text-title-md text-on-surface truncate">
              {product.supplierName}
            </p>
            <p className="font-body text-body-sm text-on-surface-muted truncate">
              {product.supplierLocation}
            </p>
          </div>
          <Badge variant="success" withDot className="shrink-0">
            KYB · {product.onTimeRate}% On-Time
          </Badge>
        </div>

        <MoqTierCalculator
          product={product}
          qty={qty}
          onChangeQty={(nextQty) => setQtySelection({ id: product.id, qty: nextQty })}
        />

        <div className="space-y-2.5">
          <p className="font-label text-label-sm uppercase text-on-surface-muted">
            Technical Specification
          </p>
          <div className="divide-y divide-outline border-y border-outline">
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="py-2.5 flex items-baseline justify-between gap-4 font-body text-body-sm"
              >
                <span className="text-on-surface-muted shrink-0">{spec.label}</span>
                <span className="text-on-surface font-medium text-right">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-sm bg-surface-secondary border border-outline px-4 py-3">
          <div className="flex items-center gap-2 font-body text-body-sm text-on-surface">
            <Truck className="w-4 h-4 text-coral shrink-0" />
            <span className="truncate">
              {product.leadTimeDays}d Dispatch ({product.incoterms})
            </span>
          </div>
          <div className="flex items-center gap-2 font-body text-body-sm text-on-surface pl-3 border-l border-outline">
            <ShieldCheck className="w-4 h-4 text-jade shrink-0" />
            <span className="truncate">USD Escrow Protected</span>
          </div>
        </div>
      </div>
    </SlideOverDrawer>
  );
}
