'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Factory, MapPin, ShieldCheck } from 'lucide-react';
import { StudioImageFrame } from '@/components/motion/MotionPrimitives';
import { Badge } from '@/components/ui/Badge';
import { useSupplierStorefront } from '../hooks/useSuppliers';

const FALLBACK_BANNER =
  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=85';

export function SupplierStorefrontView({ slug }: { slug: string }) {
  const { data: supplier, isLoading } = useSupplierStorefront(slug);

  if (isLoading) {
    return <div className="max-w-6xl mx-auto p-10 text-sm text-[#63615B]">Loading supplier showroom...</div>;
  }

  if (!supplier) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#141413]">Supplier Showroom Not Found</h1>
        <Link href="/suppliers" className="text-xs font-medium underline underline-offset-4">
          Back to Verified Suppliers
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-6 md:px-10 space-y-10">
        <StudioImageFrame
          src={supplier.bannerUrl || FALLBACK_BANNER}
          alt={supplier.tradeName || supplier.legalName}
          aspectClass="aspect-[21/9]"
          sizes="100vw"
          priority
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#141413]/8">
          <div className="space-y-3">
            <Badge variant={supplier.kybStatus === 'VERIFIED' ? 'success' : 'warning'} withDot>
              {supplier.kybStatus === 'VERIFIED' ? 'KYB Verified Manufacturer' : supplier.kybStatus}
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-medium text-[#141413]">
              {supplier.tradeName || supplier.legalName}
            </h1>
            <div className="flex flex-wrap gap-5 text-xs text-[#63615B]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#8B6B43]" />
                {supplier.factoryAddress || supplier.city || 'Bangladesh'}
              </span>
              {supplier.annualCapacity && (
                <span className="inline-flex items-center gap-1.5">
                  <Factory className="w-3.5 h-3.5 text-[#8B6B43]" />
                  Capacity: {supplier.annualCapacity}
                </span>
              )}
            </div>
          </div>

          <Link
            href={`/client/jobs/new?supplier=${encodeURIComponent(supplier.slug)}`}
            className="w-fit inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-6 py-3 text-xs font-medium hover:bg-[#262523] transition-colors"
          >
            Request Quote (RFQ) <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-white border border-[#141413]/8 p-6 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#63615B]">On-Time Dispatch</p>
            <p className="font-serif text-3xl tabular-figures text-[#141413]">{supplier.onTimeDeliveryRate.toFixed(1)}%</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#141413]/8 p-6 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#63615B]">Completed Orders</p>
            <p className="font-serif text-3xl tabular-figures text-[#141413]">{supplier.totalOrders}</p>
          </div>
          <div className="rounded-2xl bg-white border border-[#141413]/8 p-6 space-y-1">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#63615B]">Verified Credentials</p>
            <p className="font-serif text-3xl tabular-figures text-[#141413]">{supplier.kybDocuments.length}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#141413]/8 p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#141413]">Verified Compliance Documents</h2>
          {supplier.kybDocuments.length === 0 ? (
            <p className="text-xs text-[#63615B]">No verified compliance certificates published yet.</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {supplier.kybDocuments.map((doc) => (
                <div key={doc.id} className="inline-flex items-center gap-2 rounded-full bg-[#E9EFEA] text-[#1B3B32] px-4 py-2 text-xs font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{doc.title} ({doc.docType})</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
