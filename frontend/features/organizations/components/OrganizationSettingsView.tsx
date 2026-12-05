'use client';

import React, { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useOrganizationWorkspace } from '../hooks/useOrganizationWorkspace';
import { CreateOrganizationPrompt } from './CreateOrganizationPrompt';
import { KybDocumentsPanel } from './KybDocumentsPanel';
import { OrgSettingsNav } from './OrgSettingsNav';
import { OrgSubscriptionPanel } from './OrgSubscriptionPanel';

export function OrganizationSettingsView() {
  const { orgQuery, kybQuery, updateOrgMutation, invalidateAll } = useOrganizationWorkspace();
  const org = orgQuery.data;
  const [draft, setDraft] = useState<Partial<Record<
    'legalName' | 'tradeName' | 'tradeLicenseNo' | 'tinNumber' | 'binVatNumber' | 'city' | 'factoryAddress' | 'annualCapacity',
    string
  >>>({});

  if (orgQuery.isLoading) {
    return <div className="p-8 text-sm text-[#63615B]">Loading organization workspace...</div>;
  }

  if (!org) {
    return (
      <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-6">
        <OrgSettingsNav />
        <CreateOrganizationPrompt />
      </div>
    );
  }

  const form = {
    legalName: draft.legalName ?? org.legalName ?? '',
    tradeName: draft.tradeName ?? org.tradeName ?? '',
    tradeLicenseNo: draft.tradeLicenseNo ?? org.tradeLicenseNo ?? '',
    tinNumber: draft.tinNumber ?? org.tinNumber ?? '',
    binVatNumber: draft.binVatNumber ?? org.binVatNumber ?? '',
    city: draft.city ?? org.city ?? '',
    factoryAddress: draft.factoryAddress ?? org.factoryAddress ?? '',
    annualCapacity: draft.annualCapacity ?? org.annualCapacity ?? '',
  };

  const setField = (key: keyof typeof form, value: string) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium text-[#141413]">Organization Settings</h1>
          <p className="text-xs text-[#63615B] mt-1">Manage corporate identity, factory footprint, and KYB verification.</p>
        </div>
        <Badge
          variant={org.kybStatus === 'VERIFIED' ? 'success' : org.kybStatus === 'REJECTED' ? 'danger' : 'warning'}
          withDot
        >
          KYB: {org.kybStatus}
        </Badge>
      </div>

      <OrgSettingsNav />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateOrgMutation.mutate(form, { onSuccess: () => setDraft({}) });
        }}
        className="rounded-2xl border border-[#141413]/8 bg-white p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Legal Name" value={form.legalName} onChange={(e) => setField('legalName', e.target.value)} required />
          <Input label="Trade / Showroom Name" value={form.tradeName} onChange={(e) => setField('tradeName', e.target.value)} />
          <Input label="Trade License Number" value={form.tradeLicenseNo} onChange={(e) => setField('tradeLicenseNo', e.target.value)} />
          <Input label="e-TIN Number" value={form.tinNumber} onChange={(e) => setField('tinNumber', e.target.value)} />
          <Input label="VAT / BIN Number" value={form.binVatNumber} onChange={(e) => setField('binVatNumber', e.target.value)} />
          <Input label="City" value={form.city} onChange={(e) => setField('city', e.target.value)} />
          <Input label="Factory / Office Address" value={form.factoryAddress} onChange={(e) => setField('factoryAddress', e.target.value)} />
          <Input label="Annual Production Capacity" value={form.annualCapacity} onChange={(e) => setField('annualCapacity', e.target.value)} placeholder="e.g. 250,000 units/month" />
        </div>
        <Button type="submit" isLoading={updateOrgMutation.isPending}>Save Corporate Profile</Button>
      </form>

      <KybDocumentsPanel
        documents={kybQuery.data?.documents || []}
        onChanged={invalidateAll}
      />

      <OrgSubscriptionPanel />
    </div>
  );
}
