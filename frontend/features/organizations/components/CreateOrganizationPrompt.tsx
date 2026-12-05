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
      className="max-w-xl rounded-md border border-outline bg-surface-elevated p-7 flex flex-col gap-5"
    >
      <div className="flex flex-col gap-1.5">
        <p className="font-label text-label-sm uppercase text-coral-text">COMPANY SETUP</p>
        <h2 className="font-headline text-headline-md text-on-surface">
          Create your Organization Workspace
        </h2>
        <p className="font-body text-body-sm text-on-surface-muted">
          Register your company entity to invite procurement officers, verify KYB documents, and settle corporate payouts.
        </p>
      </div>

      <Input label="Legal Registered Name *" value={legalName} onChange={(e) => setLegalName(e.target.value)} required />
      <Input label="Trading / Storefront Name" value={tradeName} onChange={(e) => setTradeName(e.target.value)} />
      <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Dhaka, Gazipur, Chattogram..." />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="org-type" className="font-label text-label-md text-on-surface">Organization Role</label>
        <select
          id="org-type"
          value={type}
          onChange={(e) => setType(e.target.value as OrgType)}
          className="h-11 px-3.5 rounded-sm border border-outline bg-surface text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
        >
          <option value="BUYER">Buyer (Corporate Procurement)</option>
          <option value="SUPPLIER">Supplier (Manufacturer / Exporter)</option>
          <option value="BOTH">Both Buyer &amp; Supplier</option>
        </select>
      </div>

      <Button type="submit" isLoading={createOrgMutation.isPending}>
        Initialize Organization
      </Button>
    </form>
  );
}
