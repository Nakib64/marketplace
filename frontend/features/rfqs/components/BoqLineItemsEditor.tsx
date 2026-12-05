'use client';

import React, { useState } from 'react';
import { Plus, Trash2, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import { rfqsApi } from '../api/rfqsApi';
import type { RfqLineItemPayload } from '../types/rfq.types';

interface BoqLineItemsEditorProps {
  items: Array<Omit<RfqLineItemPayload, 'id'>>;
  onChange: (next: Array<Omit<RfqLineItemPayload, 'id'>>) => void;
}

export function BoqLineItemsEditor({ items, onChange }: BoqLineItemsEditorProps) {
  const [importing, setImporting] = useState(false);

  const updateRow = (idx: number, patch: Partial<Omit<RfqLineItemPayload, 'id'>>) =>
    onChange(items.map((row, i) => (i === idx ? { ...row, ...patch } : row)));

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImporting(true);
      const res = await rfqsApi.parseCsvBoq(file);
      if (res.lineItems.length) {
        onChange([...items.filter((r) => r.itemName.trim()), ...res.lineItems]);
        toast.success(`Imported ${res.lineItems.length} BOQ line items from CSV.`);
      }
    } catch {
      toast.error('CSV must include itemName and quantity columns.');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4 rounded-2xl bg-white border border-[#141413]/10 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-medium text-[#141413]">Bill of Quantities (BOQ)</h2>
          <p className="text-xs text-[#63615B]">List SKUs, quantities, specs, and optional target rates.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-full border border-[#141413]/20 px-3.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#F4F3EF] cursor-pointer">
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#8B6B43]" />
            {importing ? 'Importing...' : 'Import CSV'}
            <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => onChange([...items, { itemName: '', quantity: 100, unitOfMeasure: 'pcs' }])}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] text-[#FAF9F6] px-3.5 py-1.5 text-xs font-medium cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Line
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((row, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2.5 items-end bg-[#FAF9F6] p-3.5 rounded-xl border border-[#141413]/8">
            <div className="col-span-12 md:col-span-4 space-y-1">
              <label className="text-[11px] font-medium text-[#63615B]">Item / Material Name *</label>
              <input required value={row.itemName} onChange={(e) => updateRow(idx, { itemName: e.target.value })} placeholder="5-Ply Export Kraft Carton" className="w-full rounded-lg border border-[#141413]/14 bg-white px-3 py-2 text-xs" />
            </div>
            <div className="col-span-6 md:col-span-2 space-y-1">
              <label className="text-[11px] font-medium text-[#63615B]">SKU / Part No.</label>
              <input value={row.skuOrPartNo || ''} onChange={(e) => updateRow(idx, { skuOrPartNo: e.target.value })} placeholder="Optional" className="w-full rounded-lg border border-[#141413]/14 bg-white px-3 py-2 text-xs" />
            </div>
            <div className="col-span-6 md:col-span-2 space-y-1">
              <label className="text-[11px] font-medium text-[#63615B]">Quantity *</label>
              <input type="number" min={1} required value={row.quantity} onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) || 1 })} className="w-full rounded-lg border border-[#141413]/14 bg-white px-3 py-2 text-xs tabular-figures" />
            </div>
            <div className="col-span-5 md:col-span-2 space-y-1">
              <label className="text-[11px] font-medium text-[#63615B]">Unit *</label>
              <input required value={row.unitOfMeasure} onChange={(e) => updateRow(idx, { unitOfMeasure: e.target.value })} placeholder="pcs / kg" className="w-full rounded-lg border border-[#141413]/14 bg-white px-3 py-2 text-xs" />
            </div>
            <div className="col-span-5 md:col-span-1 space-y-1">
              <label className="text-[11px] font-medium text-[#63615B]">Target ৳</label>
              <input type="number" min={0} step="0.01" value={row.targetUnitPrice ?? ''} onChange={(e) => updateRow(idx, { targetUnitPrice: e.target.value ? Number(e.target.value) : undefined })} className="w-full rounded-lg border border-[#141413]/14 bg-white px-2 py-2 text-xs tabular-figures" />
            </div>
            <div className="col-span-2 md:col-span-1 flex justify-end pb-1">
              {items.length > 1 && (
                <button type="button" onClick={() => onChange(items.filter((_, i) => i !== idx))} aria-label="Remove line item" className="p-2 text-[#A63428] cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="col-span-12 space-y-1">
              <input value={row.specifications || ''} onChange={(e) => updateRow(idx, { specifications: e.target.value })} placeholder="Technical specifications, tolerance, dimensions, packaging standard..." className="w-full rounded-lg border border-[#141413]/10 bg-white px-3 py-1.5 text-xs text-[#63615B]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
