'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';
import { useOrganizationWorkspace } from '../hooks/useOrganizationWorkspace';
import { CreateOrganizationPrompt } from './CreateOrganizationPrompt';
import { KybDocumentsPanel } from './KybDocumentsPanel';
import { OrgSettingsNav } from './OrgSettingsNav';
import { OrgSubscriptionPanel } from './OrgSubscriptionPanel';

export function OrganizationSettingsView() {
  const { orgQuery, kybQuery, updateOrgMutation, invalidateAll } = useOrganizationWorkspace();
  const org = orgQuery.data;
  const [draft, setDraft] = useState<
    Partial<
      Record<
        'legalName' | 'tradeName' | 'tradeLicenseNo' | 'tinNumber' | 'binVatNumber' | 'city' | 'factoryAddress' | 'annualCapacity',
        string
      >
    >
  >({});

  if (orgQuery.isLoading) {
    return (
      <div className="max-w-[1040px] mx-auto flex flex-col gap-8 py-4">
        <div className="h-11 w-full rounded-md bg-surface-secondary animate-pulse" />
        <div className="space-y-2">
          <div className="h-9 w-64 rounded bg-surface-secondary animate-pulse" />
          <div className="h-4 w-96 rounded bg-surface-secondary animate-pulse" />
        </div>
        <div className="h-96 rounded-md bg-surface-secondary border border-outline animate-pulse" />
      </div>
    );
  }

  if (!org) {
    return (
      <div className="max-w-[1040px] mx-auto flex flex-col gap-6">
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
    <div className="max-w-[1040px] mx-auto flex flex-col gap-8">
      <OrgSettingsNav />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Organization Settings
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Manage corporate entity credentials, factory footprint, and KYB verification status.
          </p>
        </div>
        <span
          className={cn(
            'font-label text-label-md px-3 py-1 rounded-full inline-flex items-center gap-1.5 w-fit shrink-0',
            org.kybStatus === 'VERIFIED'
              ? 'bg-jade-tint text-jade-text'
              : org.kybStatus === 'REJECTED'
                ? 'bg-coral-tint text-coral-text'
                : 'bg-saffron-tint text-saffron-text'
          )}
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {org.kybStatus === 'VERIFIED' ? 'verified' : 'schedule'}
          </span>
          KYB {org.kybStatus}
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateOrgMutation.mutate(form, { onSuccess: () => setDraft({}) });
        }}
        className="p-6 rounded-md border border-outline bg-surface-elevated flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input label="Legal Entity Name *" value={form.legalName} onChange={(e) => setField('legalName', e.target.value)} required />
          <Input label="Trade / Showroom Name" value={form.tradeName} onChange={(e) => setField('tradeName', e.target.value)} />
          <Input label="Trade License Number" value={form.tradeLicenseNo} onChange={(e) => setField('tradeLicenseNo', e.target.value)} />
          <Input label="e-TIN Certificate No." value={form.tinNumber} onChange={(e) => setField('tinNumber', e.target.value)} />
          <Input label="VAT / BIN Registration" value={form.binVatNumber} onChange={(e) => setField('binVatNumber', e.target.value)} />
          <Input label="City / Hub" value={form.city} onChange={(e) => setField('city', e.target.value)} />
          <Input label="Registered Factory / Office Address" value={form.factoryAddress} onChange={(e) => setField('factoryAddress', e.target.value)} />
          <Input label="Annual Production Capacity" value={form.annualCapacity} onChange={(e) => setField('annualCapacity', e.target.value)} placeholder="e.g. 250,000 units/month" />
        </div>
        <div className="flex justify-end">
          <Button type="submit" isLoading={updateOrgMutation.isPending}>
            Save Corporate Profile
          </Button>
        </div>
      </form>

      <KybDocumentsPanel documents={kybQuery.data?.documents || []} onChanged={invalidateAll} />

      <OrgSubscriptionPanel />
    </div>
  );
}
