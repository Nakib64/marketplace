'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export interface SpecPair {
  key: string;
  value: string;
}

interface SpecificationsEditorProps {
  specs: SpecPair[];
  onChange: (next: SpecPair[]) => void;
}

export function SpecificationsEditor({ specs, onChange }: SpecificationsEditorProps) {
  return (
    <div className="space-y-3 rounded-2xl bg-white border border-[#141413]/10 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl font-medium text-[#141413]">Technical Specifications</h2>
          <p className="text-xs text-[#63615B]">Key-value technical attributes displayed in the buyer spec table.</p>
        </div>
        <button
          type="button"
          onClick={() => onChange([...specs, { key: '', value: '' }])}
          className="inline-flex items-center gap-1 rounded-full border border-[#141413]/20 px-3 py-1.5 text-xs font-medium text-[#141413] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Spec
        </button>
      </div>

      <div className="space-y-2">
        {specs.map((row, idx) => (
          <div key={idx} className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="e.g. Board Weight"
              value={row.key}
              onChange={(e) =>
                onChange(specs.map((item, i) => (i === idx ? { ...item, key: e.target.value } : item)))
              }
              className="flex-1 rounded-xl border border-[#141413]/14 bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="e.g. 5-Ply BC Flute 180 GSM"
              value={row.value}
              onChange={(e) =>
                onChange(specs.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)))
              }
              className="flex-1 rounded-xl border border-[#141413]/14 bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            {specs.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(specs.filter((_, i) => i !== idx))}
                className="p-2 text-[#A63428] cursor-pointer"
                aria-label="Remove specification"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
