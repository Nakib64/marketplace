'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { organizationsApi } from '../api/organizationsApi';
import { useOrganizationWorkspace } from '../hooks/useOrganizationWorkspace';
import { CreateOrganizationPrompt } from './CreateOrganizationPrompt';
import { OrgSettingsNav } from './OrgSettingsNav';

export function BankAccountsView() {
  const { orgQuery, bankQuery, invalidateAll } = useOrganizationWorkspace();
  const [form, setForm] = useState({
    bankName: '',
    branchName: '',
    accountTitle: '',
    accountNumber: '',
    routingNumber: '',
    isDefault: false,
  });
  const [saving, setSaving] = useState(false);

  if (orgQuery.isLoading || bankQuery.isLoading) {
    return (
      <div className="max-w-[1040px] mx-auto flex flex-col gap-6 py-4">
        <div className="h-11 w-full rounded-md bg-surface-secondary animate-pulse" />
        <div className="h-9 w-64 rounded bg-surface-secondary animate-pulse" />
        <div className="h-56 rounded-md bg-surface-secondary border border-outline animate-pulse" />
      </div>
    );
  }

  if (!orgQuery.data) {
    return (
      <div className="max-w-[1040px] mx-auto flex flex-col gap-6">
        <OrgSettingsNav />
        <CreateOrganizationPrompt />
      </div>
    );
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await organizationsApi.addBankAccount(form);
      toast.success('Corporate bank account added.');
      setForm({
        bankName: '',
        branchName: '',
        accountTitle: '',
        accountNumber: '',
        routingNumber: '',
        isDefault: false,
      });
      invalidateAll();
    } catch {
      toast.error('Failed to add corporate bank account.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto flex flex-col gap-8">
      <OrgSettingsNav />

      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
          Corporate Bank Accounts
        </h1>
        <p className="font-body text-body-md text-on-surface-muted">
          Register settlement accounts for Corporate ACH &amp; SWIFT Wire supplier payouts and refunds.
        </p>
      </div>

      {/* Add Account Form */}
      <form
        onSubmit={handleAdd}
        className="p-6 rounded-md bg-surface-elevated border border-outline grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bk-name" className="font-label text-label-md text-on-surface">Bank Name *</label>
          <input
            id="bk-name"
            type="text"
            required
            value={form.bankName}
            onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            placeholder="Column N.A. / JPMorgan Chase"
            className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bk-branch" className="font-label text-label-md text-on-surface">Branch Name *</label>
          <input
            id="bk-branch"
            type="text"
            required
            value={form.branchName}
            onChange={(e) => setForm({ ...form, branchName: e.target.value })}
            placeholder="San Francisco Commercial"
            className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bk-title" className="font-label text-label-md text-on-surface">Account Title *</label>
          <input
            id="bk-title"
            type="text"
            required
            value={form.accountTitle}
            onChange={(e) => setForm({ ...form, accountTitle: e.target.value })}
            placeholder="Meridian Industrial Supply Inc."
            className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bk-num" className="font-label text-label-md text-on-surface">Account Number *</label>
          <input
            id="bk-num"
            type="text"
            required
            value={form.accountNumber}
            onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
            placeholder="400981204451"
            className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bk-route" className="font-label text-label-md text-on-surface">Routing Number *</label>
          <input
            id="bk-route"
            type="text"
            required
            value={form.routingNumber}
            onChange={(e) => setForm({ ...form, routingNumber: e.target.value })}
            placeholder="121145349"
            className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
          />
        </div>
        <Button type="submit" isLoading={saving} className="h-11">
          Add Bank Account
        </Button>
      </form>

      {/* Saved Bank Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(bankQuery.data || []).map((acc) => (
          <div
            key={acc.id}
            className={cn(
              'p-6 rounded-md bg-surface-elevated flex flex-col justify-between gap-4',
              acc.isDefault ? 'border-2 border-primary' : 'border border-outline'
            )}
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                {acc.isDefault ? (
                  <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-surface-secondary text-primary">
                    Default
                  </span>
                ) : (
                  <span className="font-label text-label-md text-on-surface-muted">Secondary</span>
                )}
                <span
                  className={cn(
                    'font-label text-label-md',
                    acc.isVerified ? 'text-jade-text' : 'text-saffron-text'
                  )}
                >
                  {acc.isVerified ? 'Verified' : 'Pending Audit'}
                </span>
              </div>
              <h2 className="font-title text-title-lg text-on-surface">
                {acc.bankName} — {acc.branchName}
              </h2>
              <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                {acc.accountTitle} · A/C: {acc.accountNumber} · Routing: {acc.routingNumber}
              </p>
            </div>

            {!acc.isDefault && (
              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => organizationsApi.setDefaultBankAccount(acc.id).then(invalidateAll)}
                  className="px-4 py-2 rounded-full border border-outline text-on-surface font-label text-label-md hover:border-outline-strong transition-colors duration-state-change cursor-pointer"
                >
                  Set Default
                </button>
                <button
                  type="button"
                  onClick={() => organizationsApi.deleteBankAccount(acc.id).then(invalidateAll)}
                  aria-label="Delete bank account"
                  className="p-2 rounded-sm text-on-surface-muted hover:text-coral-text cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
