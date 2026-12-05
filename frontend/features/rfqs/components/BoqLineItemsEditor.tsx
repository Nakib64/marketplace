'use client';

import React, { useMemo, useState } from 'react';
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

  const targetTotal = useMemo(
    () => items.reduce((sum, row) => sum + (Number(row.quantity) || 0) * (Number(row.targetUnitPrice) || 0), 0),
    [items]
  );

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
    <section className="p-6 lg:p-8 rounded-md bg-surface-elevated border border-outline flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline pb-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-sm text-on-surface">2. Bill of Quantities (BOQ) Line Items</h2>
          <p className="font-body text-body-sm text-on-surface-muted">
            Add individual line items or bulk import from an ERP CSV sheet.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-outline bg-surface-elevated text-on-surface hover:border-outline-strong shrink-0 cursor-pointer transition-colors duration-state-change">
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">upload_file</span>
          <span className="font-label text-label-md">{importing ? 'Importing CSV...' : 'Import CSV BOQ'}</span>
          <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="hidden" />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-outline text-on-surface-muted">
              <th className="py-3 pr-3"><span className="font-label text-label-sm uppercase">Item Name *</span></th>
              <th className="py-3 px-3 whitespace-nowrap"><span className="font-label text-label-sm uppercase">SKU / Part No</span></th>
              <th className="py-3 px-3 whitespace-nowrap"><span className="font-label text-label-sm uppercase">Quantity *</span></th>
              <th className="py-3 px-3 whitespace-nowrap"><span className="font-label text-label-sm uppercase">UOM *</span></th>
              <th className="py-3 px-3"><span className="font-label text-label-sm uppercase">Technical Specs</span></th>
              <th className="py-3 px-3 whitespace-nowrap"><span className="font-label text-label-sm uppercase">Target Unit ($ USD)</span></th>
              <th className="py-3 pl-3 text-right"><span className="font-label text-label-sm uppercase">Remove</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {items.map((row, idx) => (
              <tr key={idx}>
                <td className="py-3 pr-3">
                  <input
                    type="text"
                    required
                    value={row.itemName}
                    onChange={(e) => updateRow(idx, { itemName: e.target.value })}
                    placeholder="5-Ply Export Kraft Master Carton"
                    className="w-full h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
                  />
                </td>
                <td className="py-3 px-3">
                  <input
                    type="text"
                    value={row.skuOrPartNo || ''}
                    onChange={(e) => updateRow(idx, { skuOrPartNo: e.target.value })}
                    placeholder="KRF-604040"
                    className="w-28 h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
                  />
                </td>
                <td className="py-3 px-3">
                  <input
                    type="number"
                    min={1}
                    required
                    value={row.quantity}
                    onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) || 1 })}
                    className="w-24 h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
                  />
                </td>
                <td className="py-3 px-3">
                  <input
                    type="text"
                    required
                    value={row.unitOfMeasure}
                    onChange={(e) => updateRow(idx, { unitOfMeasure: e.target.value })}
                    placeholder="PCS"
                    className="w-20 h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
                  />
                </td>
                <td className="py-3 px-3">
                  <input
                    type="text"
                    value={row.specifications || ''}
                    onChange={(e) => updateRow(idx, { specifications: e.target.value })}
                    placeholder="150 GSM Kraftliner, ECT 44 lb/in"
                    className="w-full h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
                  />
                </td>
                <td className="py-3 px-3">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={row.targetUnitPrice ?? ''}
                    onChange={(e) =>
                      updateRow(idx, { targetUnitPrice: e.target.value ? Number(e.target.value) : undefined })
                    }
                    placeholder="0.00"
                    className="w-24 h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
                  />
                </td>
                <td className="py-3 pl-3 text-right">
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onChange(items.filter((_, i) => i !== idx))}
                      aria-label="Remove line item"
                      className="w-9 h-9 rounded-sm border border-outline text-on-surface-muted hover:text-coral-text hover:border-coral inline-flex items-center justify-center transition-colors duration-state-change cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-outline">
        <button
          type="button"
          onClick={() => onChange([...items, { itemName: '', quantity: 100, unitOfMeasure: 'pcs' }])}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-outline text-on-surface hover:border-outline-strong transition-colors duration-state-change cursor-pointer"
        >
          <span className="font-label text-label-md">+ Add Line Item</span>
        </button>
        <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
          Target Total:{' '}
          <strong className="font-title text-title-md text-on-surface">
            ${targetTotal.toLocaleString()}
          </strong>
        </span>
      </div>
    </section>
  );
}
