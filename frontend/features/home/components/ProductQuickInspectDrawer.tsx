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
    return <SlideOverDrawer open={false} onClose={onClose} title=""><div /></SlideOverDrawer>;
  }

  const qty = qtySelection?.id === product.id ? qtySelection.qty : product.moq;

  return (
    <SlideOverDrawer
      open={Boolean(product)}
      onClose={onClose}
      title={product.title}
      subtitle={`${product.sku} · ${product.incoterms}`}
    >
      <div className="space-y-6">
        <StudioImageFrame
          src={product.imageUrl}
          alt={product.title}
          aspectClass="aspect-[16/10]"
          sizes="(max-width: 768px) 100vw, 480px"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#141413]/8">
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-[#141413]">{product.supplierName}</p>
            <p className="text-[11px] text-[#63615B]">{product.supplierLocation}</p>
          </div>
          <Badge variant="success" withDot>
            KYB Verified · {product.onTimeRate}% On-Time
          </Badge>
        </div>

        <MoqTierCalculator
          product={product}
          qty={qty}
          onChangeQty={(nextQty) => setQtySelection({ id: product.id, qty: nextQty })}
        />

        <div className="space-y-2.5">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#63615B] font-semibold">
            Technical Specification
          </p>
          <div className="divide-y divide-[#141413]/8 border-y border-[#141413]/8">
            {product.specs.map((spec) => (
              <div key={spec.label} className="py-2.5 flex justify-between gap-4 text-xs">
                <span className="text-[#63615B]">{spec.label}</span>
                <span className="text-[#141413] font-medium text-right">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#63615B]">
          <Truck className="w-3.5 h-3.5 text-[#8B6B43]" />
          <span>Dispatch within {product.leadTimeDays} business days · </span>
          <ShieldCheck className="w-3.5 h-3.5 text-[#1B3B32]" />
          <span>Escrow Protected</span>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Link
            href={`/buyer/rfqs/new?sku=${encodeURIComponent(product.sku)}&qty=${qty}`}
            onClick={onClose}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] py-3 px-5 text-xs font-medium tracking-wide hover:bg-[#262523] transition-colors"
          >
            Request Quote (RFQ) <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href={`/products/${product.slug}`}
            onClick={onClose}
            className="rounded-full border border-[#141413]/20 text-[#141413] py-3 px-5 text-xs font-medium hover:bg-[#EAE7E0] transition-colors"
          >
            Full Spec
          </Link>
        </div>
      </div>
    </SlideOverDrawer>
  );
}
