'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Landmark, ArrowUpRight } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { useAuthStore } from '@/stores/useAuthStore';
import { ordersApi } from '../api/ordersApi';
import { useOrganizationWallet } from '../hooks/useOrders';
import type { WithdrawalMethod } from '../types/order.types';

export function CorporateWalletView() {
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: ledger, isLoading } = useOrganizationWallet(Boolean(activeOrgId));
  const [amount, setAmount] = useState('5000');
  const [method, setMethod] = useState<WithdrawalMethod>('BANK_EFT');
  const [bankAccountId, setBankAccountId] = useState('');
  const [mobile, setMobile] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!activeOrgId) return <div className="max-w-4xl mx-auto py-8"><CreateOrganizationPrompt /></div>;
  if (isLoading) return <div className="max-w-6xl mx-auto p-10 text-sm text-[#63615B]">Loading treasury ledger...</div>;

  const isBankRail = method === 'BANK_EFT' || method === 'RTGS' || method === 'CORPORATE_CHEQUE';
  const defaultBankId = bankAccountId || ledger?.bankAccounts.find((b) => b.isVerified)?.id || ledger?.bankAccounts[0]?.id || '';

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await ordersApi.requestOrgPayout({
        amount: Number(amount),
        method,
        bankAccountId: isBankRail ? defaultBankId : undefined,
        accountNumber: !isBankRail ? mobile : undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['wallet', 'organization'] });
      toast.success('Corporate payout request queued.');
    } catch {
      toast.error('Ensure bank account is KYB-verified and sufficient balance is available.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 md:px-8 space-y-8">
      <div className="rounded-3xl bg-[#141413] text-[#FAF9F6] p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C8A87E]">Organization Escrow Settlement Balance</p>
          <p className="font-serif text-4xl md:text-5xl font-medium tabular-figures">৳{(ledger?.walletBalance ?? 0).toLocaleString()}</p>
          <p className="text-xs text-[#B8B3A8]">{ledger?.organization.tradeName || ledger?.organization.legalName}</p>
        </div>
        <Link href="/settings/bank-accounts" className="w-fit inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F6] text-[#141413] px-5 py-2.5 text-xs font-medium">
          <Landmark className="w-3.5 h-3.5" /> Manage Corporate Banks <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <form onSubmit={handleWithdraw} className="rounded-2xl bg-white border border-[#141413]/10 p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <Input label="Payout Amount (৳)" type="number" min={500} required value={amount} onChange={(e) => setAmount(e.target.value)} />
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#141413]">Disbursement Rail</label>
          <select value={method} onChange={(e) => setMethod(e.target.value as WithdrawalMethod)} className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2.5 text-sm">
            <option value="BANK_EFT">Bank BEFTN / EFT</option>
            <option value="RTGS">Bank RTGS (High Value)</option>
            <option value="CORPORATE_CHEQUE">Corporate Cheque</option>
            <option value="BKASH">bKash Merchant</option>
            <option value="NAGAD">Nagad Merchant</option>
          </select>
        </div>
        {isBankRail ? (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#141413]">Verified Organization Bank</label>
            <select value={defaultBankId} onChange={(e) => setBankAccountId(e.target.value)} className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2.5 text-sm">
              {(ledger?.bankAccounts || []).map((b) => <option key={b.id} value={b.id}>{b.bankName} · {b.accountNumber} ({b.isVerified ? 'Verified' : 'Pending'})</option>)}
            </select>
          </div>
        ) : (
          <Input label="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="017XXXXXXXX" />
        )}
        <div className="md:col-span-3"><Button type="submit" isLoading={submitting}>Request Settlement Disbursement</Button></div>
      </form>

      <div className="rounded-2xl bg-white border border-[#141413]/10 p-6 space-y-3">
        <h2 className="font-serif text-xl font-medium text-[#141413]">Recent Settlement Withdrawals</h2>
        {(ledger?.withdrawals || []).length === 0 ? <p className="text-xs text-[#63615B]">No payout requests yet.</p> : (
          <div className="divide-y divide-[#141413]/8">
            {ledger?.withdrawals.map((w) => (
              <div key={w.id} className="py-3 flex items-center justify-between text-xs tabular-figures">
                <span>{w.method} · {w.accountNumber}</span>
                <div className="flex items-center gap-3"><span className="font-semibold">৳{Number(w.amount).toLocaleString()}</span><Badge variant="outline">{w.status}</Badge></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
