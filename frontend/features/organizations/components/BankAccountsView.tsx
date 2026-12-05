'use client';

import React, { useState } from 'react';
import { Landmark, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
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

  if (!orgQuery.isLoading && !orgQuery.data) {
    return (
      <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-6">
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
      setForm({ bankName: '', branchName: '', accountTitle: '', accountNumber: '', routingNumber: '', isDefault: false });
      invalidateAll();
    } catch {
      toast.error('Failed to add corporate bank account.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-medium text-[#141413]">Corporate Bank Accounts</h1>
        <p className="text-xs text-[#63615B] mt-1">Register settlement accounts for EFT/RTGS supplier payouts and corporate refunds.</p>
      </div>
      <OrgSettingsNav />

      <form onSubmit={handleAdd} className="rounded-2xl border border-[#141413]/8 bg-white p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Bank Name" value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} required placeholder="BRAC Bank PLC" />
          <Input label="Branch Name" value={form.branchName} onChange={(e) => setForm({ ...form, branchName: e.target.value })} required placeholder="Gulshan Corporate Branch" />
          <Input label="Account Title" value={form.accountTitle} onChange={(e) => setForm({ ...form, accountTitle: e.target.value })} required />
          <Input label="Account Number" value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} required />
          <Input label="Routing Number" value={form.routingNumber} onChange={(e) => setForm({ ...form, routingNumber: e.target.value })} required />
        </div>
        <Button type="submit" isLoading={saving}>Add Bank Account</Button>
      </form>

      <div className="space-y-3">
        {(bankQuery.data || []).map((acc) => (
          <div key={acc.id} className="rounded-2xl border border-[#141413]/8 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Landmark className="w-5 h-5 text-[#1B3B32] mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#141413]">{acc.bankName} · {acc.branchName}</p>
                <p className="text-xs text-[#63615B] tabular-figures">{acc.accountTitle} · #{acc.accountNumber} · Routing {acc.routingNumber}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {acc.isDefault && <Badge variant="primary">Default</Badge>}
              <Badge variant={acc.isVerified ? 'success' : 'warning'} withDot>
                {acc.isVerified ? 'Verified' : 'Pending Audit'}
              </Badge>
              {!acc.isDefault && (
                <>
                  <Button variant="outline" size="sm" onClick={() => organizationsApi.setDefaultBankAccount(acc.id).then(invalidateAll)}>Set Default</Button>
                  <button type="button" onClick={() => organizationsApi.deleteBankAccount(acc.id).then(invalidateAll)} className="p-2 text-[#63615B] hover:text-[#A63428] cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
