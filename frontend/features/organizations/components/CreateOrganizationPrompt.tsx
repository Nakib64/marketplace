'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { useOrganizationWorkspace } from '../hooks/useOrganizationWorkspace';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { OrgType } from '@/types/user';

export function CreateOrganizationPrompt() {
  const { createOrgMutation } = useOrganizationWorkspace();
  const [legalName, setLegalName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [city, setCity] = useState('');
  const [type, setType] = useState<OrgType>('BOTH');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalName.trim()) {
      toast.error('Please enter your company legal name.');
      return;
    }
    createOrgMutation.mutate({ legalName, tradeName: tradeName || legalName, city, type });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl rounded-2xl border border-[#141413]/10 bg-white p-7 space-y-5"
    >
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B6B43]">
          Company Setup
        </p>
        <h2 className="font-serif text-2xl font-medium text-[#141413]">
          Create your Organization Workspace
        </h2>
        <p className="text-xs text-[#63615B]">
          Register your company entity to invite procurement officers, verify KYB documents, and settle corporate payouts.
        </p>
      </div>

      <Input label="Legal Registered Name" value={legalName} onChange={(e) => setLegalName(e.target.value)} required />
      <Input label="Trading / Storefront Name" value={tradeName} onChange={(e) => setTradeName(e.target.value)} />
      <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Dhaka, Gazipur, Chattogram..." />

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#141413]">Organization Role</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as OrgType)}
          className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2.5 text-sm text-[#141413]"
        >
          <option value="BUYER">Buyer (Corporate Procurement)</option>
          <option value="SUPPLIER">Supplier (Manufacturer / Exporter)</option>
          <option value="BOTH">Both Buyer & Supplier</option>
        </select>
      </div>

      <Button type="submit" isLoading={createOrgMutation.isPending}>
        Initialize Organization
      </Button>
    </form>
  );
}
