'use client';

import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useOrganizationWorkspace } from '../hooks/useOrganizationWorkspace';
import { CreateOrganizationPrompt } from './CreateOrganizationPrompt';
import { KybDocumentsPanel } from './KybDocumentsPanel';
import { OrgSettingsNav } from './OrgSettingsNav';

export function OrganizationSettingsView() {
  const { orgQuery, kybQuery, updateOrgMutation, invalidateAll } = useOrganizationWorkspace();
  const org = orgQuery.data;
  const [form, setForm] = useState({
    legalName: '',
    tradeName: '',
    tradeLicenseNo: '',
    tinNumber: '',
    binVatNumber: '',
    city: '',
    factoryAddress: '',
    annualCapacity: '',
  });

  useEffect(() => {
    if (!org) return;
    setForm({
      legalName: org.legalName || '',
      tradeName: org.tradeName || '',
      tradeLicenseNo: org.tradeLicenseNo || '',
      tinNumber: org.tinNumber || '',
      binVatNumber: org.binVatNumber || '',
      city: org.city || '',
      factoryAddress: org.factoryAddress || '',
      annualCapacity: org.annualCapacity || '',
    });
  }, [org]);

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
          updateOrgMutation.mutate(form);
        }}
        className="rounded-2xl border border-[#141413]/8 bg-white p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Legal Name" value={form.legalName} onChange={(e) => setForm({ ...form, legalName: e.target.value })} required />
          <Input label="Trade / Showroom Name" value={form.tradeName} onChange={(e) => setForm({ ...form, tradeName: e.target.value })} />
          <Input label="Trade License Number" value={form.tradeLicenseNo} onChange={(e) => setForm({ ...form, tradeLicenseNo: e.target.value })} />
          <Input label="e-TIN Number" value={form.tinNumber} onChange={(e) => setForm({ ...form, tinNumber: e.target.value })} />
          <Input label="VAT / BIN Number" value={form.binVatNumber} onChange={(e) => setForm({ ...form, binVatNumber: e.target.value })} />
          <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Input label="Factory / Office Address" value={form.factoryAddress} onChange={(e) => setForm({ ...form, factoryAddress: e.target.value })} />
          <Input label="Annual Production Capacity" value={form.annualCapacity} onChange={(e) => setForm({ ...form, annualCapacity: e.target.value })} placeholder="e.g. 250,000 units/month" />
        </div>
        <Button type="submit" isLoading={updateOrgMutation.isPending}>Save Corporate Profile</Button>
      </form>

      <KybDocumentsPanel
        documents={kybQuery.data?.documents || []}
        onChanged={invalidateAll}
      />
    </div>
  );
}
