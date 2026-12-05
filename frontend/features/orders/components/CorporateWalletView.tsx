'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/useAuthStore';
import { ordersApi } from '../api/ordersApi';
import { useOrganizationWallet } from '../hooks/useOrders';
import type { WithdrawalMethod } from '../types/order.types';

export function CorporateWalletView() {
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: ledger, isLoading } = useOrganizationWallet(Boolean(activeOrgId));
  const [amount, setAmount] = useState('500');
  const [method, setMethod] = useState<WithdrawalMethod>('ACH');
  const [bankAccountId, setBankAccountId] = useState('');
  const [mobile, setMobile] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const lockedInEscrow = useMemo(
    () =>
      (ledger?.recentOrders || []).reduce(
        (sum, o) => sum + Math.max(0, Number(o.escrowAmount) - Number(o.releasedAmount)),
        0
      ),
    [ledger]
  );

  if (!activeOrgId) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <CreateOrganizationPrompt />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-[1200px] mx-auto flex flex-col gap-8 py-4">
        <div className="space-y-2 pb-6 border-b border-outline">
          <div className="h-4 w-36 rounded bg-surface-secondary animate-pulse" />
          <div className="h-10 w-72 rounded bg-surface-secondary animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 h-80 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          <div className="lg:col-span-7 h-80 rounded-md bg-surface-secondary border border-outline animate-pulse" />
        </div>
      </div>
    );
  }

  const isBankRail = method === 'ACH' || method === 'WIRE_TRANSFER' || method === 'CORPORATE_CHEQUE';
  const defaultBankId =
    bankAccountId || ledger?.bankAccounts.find((b) => b.isVerified)?.id || ledger?.bankAccounts[0]?.id || '';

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
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-outline">
        <div className="flex flex-col gap-2">
          <p className="font-label text-label-sm uppercase text-coral-text">CORPORATE SETTLEMENT VAULT</p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Organization Treasury &amp; Payouts
          </h1>
        </div>
        <Link
          href="/dashboard/settings/bank-accounts"
          className="inline-flex items-center gap-2 rounded-full border border-outline bg-surface-elevated px-5 py-2.5 font-label text-label-md text-on-surface hover:border-outline-strong transition-colors duration-state-change w-fit"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">account_balance</span>
          Manage Corporate Banks ↗
        </Link>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-md bg-dark-surface text-on-dark-surface flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase text-on-dark-muted">
            AVAILABLE ESCROW / WALLET BALANCE
          </span>
          <span className="font-display text-display-lg-mobile lg:text-display-lg tabular-nums">
            ${(ledger?.walletBalance ?? 0).toLocaleString()}
          </span>
          <span className="font-body text-body-sm text-on-dark-muted">
            {ledger?.organization.tradeName || ledger?.organization.legalName} · Cleared for disbursement
          </span>
        </div>

        <div className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            PENDING / LOCKED IN ACTIVE ESCROW
          </span>
          <span className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface tabular-nums">
            ${lockedInEscrow.toLocaleString()}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
            Held across {ledger?.recentOrders.length ?? 0} recent Purchase Orders
          </span>
        </div>
      </div>

      {/* Disbursement Form + Recent Withdrawals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleWithdraw}
          className="lg:col-span-6 p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-5"
        >
          <h2 className="font-headline text-headline-sm text-on-surface">Request Settlement Disbursement</h2>

          <Input
            label="Payout Amount (USD $) *"
            type="number"
            min={25}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="payout-rail" className="font-label text-label-md text-on-surface">
              Settlement Rail
            </label>
            <select
              id="payout-rail"
              value={method}
              onChange={(e) => setMethod(e.target.value as WithdrawalMethod)}
              className="h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            >
              <option value="ACH">Corporate ACH Transfer</option>
              <option value="WIRE_TRANSFER">SWIFT / FedWire (High Value)</option>
              <option value="CORPORATE_CHEQUE">Corporate Cheque</option>
              <option value="STRIPE_CONNECT">Stripe Connect Express</option>
            </select>
          </div>

          {isBankRail ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="payout-dest" className="font-label text-label-md text-on-surface">
                Verified Organization Bank
              </label>
              <select
                id="payout-dest"
                value={defaultBankId}
                onChange={(e) => setBankAccountId(e.target.value)}
                className="h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              >
                {(ledger?.bankAccounts || []).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bankName} · {b.accountNumber} ({b.isVerified ? 'Verified' : 'Pending'})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <Input
              label="Stripe Connect Account ID or Payout Email"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="acct_1Q... or finance@supplier.com"
            />
          )}

          <Button type="submit" isLoading={submitting} className="w-full mt-2">
            Request Settlement Disbursement
          </Button>
        </form>

        <section className="lg:col-span-6 p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-on-surface">Recent Settlement Withdrawals</h2>
          {(ledger?.withdrawals || []).length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-muted">No payout requests yet.</p>
          ) : (
            <div className="flex flex-col divide-y divide-outline">
              {ledger?.withdrawals.map((w) => (
                <div key={w.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface">
                      {w.method} · {w.accountNumber}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                      {new Date(w.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex flex-col text-right gap-1">
                    <span className="font-title text-title-md text-on-surface tabular-nums">
                      ${Number(w.amount).toLocaleString()}
                    </span>
                    <span
                      className={cn(
                        'font-label text-label-md px-2.5 py-0.5 rounded-full self-end',
                        w.status === 'COMPLETED' || w.status === 'SETTLED'
                          ? 'bg-jade-tint text-jade-text'
                          : 'bg-surface-secondary text-on-surface-muted'
                      )}
                    >
                      {w.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
