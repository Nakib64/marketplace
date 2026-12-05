'use client';

import React from 'react';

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
    <section className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-headline-sm text-on-surface">4. Technical Specifications</h2>
          <p className="font-body text-body-sm text-on-surface-muted">
            Key-value attributes shown in the buyer SKU spec table.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange([...specs, { key: '', value: '' }])}
          className="inline-flex items-center gap-1 rounded-full border border-outline bg-surface-elevated px-3.5 py-1.5 font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer shrink-0"
        >
          + Add Spec
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {specs.map((row, idx) => (
          <div key={idx} className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Board Grade"
              value={row.key}
              onChange={(e) =>
                onChange(specs.map((item, i) => (i === idx ? { ...item, key: e.target.value } : item)))
              }
              className="flex-1 h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
            <input
              type="text"
              placeholder="BC Double Wall 5-Ply"
              value={row.value}
              onChange={(e) =>
                onChange(specs.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)))
              }
              className="flex-1 h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
            {specs.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(specs.filter((_, i) => i !== idx))}
                className="p-2 text-on-surface-muted hover:text-coral-text cursor-pointer"
                aria-label="Remove specification"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
