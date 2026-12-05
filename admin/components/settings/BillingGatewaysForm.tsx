'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminSettingsApi } from '@/lib/api/adminApi';
import { EnterpriseSettings } from '@/types/adminTypes';
import {
  WalletCards,
  Percent,
  Clock,
  Coins,
  CreditCard,
  Building,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export function BillingGatewaysForm() {
  const queryClient = useQueryClient();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: initialData, isLoading } = useQuery<EnterpriseSettings>({
    queryKey: ['admin-enterprise-settings'],
    queryFn: () => adminSettingsApi.getEnterpriseSettings(),
  });

  const [form, setForm] = useState<Partial<EnterpriseSettings>>({
    standardCommissionRate: 5.0,
    highVolumeCommissionRate: 3.5,
    enterpriseCommissionRate: 2.0,
    escrowClearingPeriodDays: 7,
    instantReleaseTopRated: true,
    minWithdrawalAmount: 25,
    maxDailyWithdrawalPerUser: 25000,
    stripeEnabled: true,
    stripePublishableKey: 'pk_test_meridian_usd_escrow_2026',
    stripeSandbox: true,
    stripeConnectEnabled: true,
    achWireEnabled: true,
    disputeArbitrationFee: 45,
  });

  useEffect(() => {
    if (initialData) {
      setForm((prev) => ({ ...prev, ...initialData }));
    }
  }, [initialData]);

  const mutation = useMutation({
    mutationFn: (payload: Partial<EnterpriseSettings>) =>
      adminSettingsApi.updateEnterpriseSettings(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['admin-enterprise-settings'], updated);
      setSuccessMsg('Escrow and payment gateway configurations saved successfully.');
      setTimeout(() => setSuccessMsg(null), 4000);
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.message || 'Failed to save billing settings.');
      setTimeout(() => setErrorMsg(null), 4000);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 bg-white rounded-2xl border border-outline-variant">
        <Loader2 className="h-8 w-8 text-primary animate-spin mb-3" />
        <span className="text-xs text-outline font-medium">Loading billing and gateway configurations...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Feedback Messages */}
      {successMsg && (
        <div className="p-4 rounded-md bg-jade-tint border border-jade/25 text-jade-text text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-jade-text" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. Multi-Tier Commission Calibrator */}
      <div className="bg-white p-6 rounded-2xl border border-outline-variant shadow-xs space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Percent className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-sm font-bold text-on-surface">Platform Commission Tiering (Take-Rate)</h2>
            <p className="text-xs text-on-surface-variant">
              Incentivize high-value client contracts with graduated platform fee discounts.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-surface-container border border-outline-variant space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface">Standard Tier</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                Up to $10,000
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={form.standardCommissionRate ?? 10}
                onChange={(e) => setForm({ ...form, standardCommissionRate: Number(e.target.value) })}
                className="w-24 bg-white border border-outline-variant rounded-lg px-3 py-1.5 text-sm font-black text-on-surface focus:outline-none focus:border-primary"
              />
              <span className="text-xs font-bold text-on-surface-variant">% commission</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container border border-outline-variant space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface">High-Volume Tier</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600">
                $10k - $100k
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={form.highVolumeCommissionRate ?? 7}
                onChange={(e) => setForm({ ...form, highVolumeCommissionRate: Number(e.target.value) })}
                className="w-24 bg-white border border-outline-variant rounded-lg px-3 py-1.5 text-sm font-black text-on-surface focus:outline-none focus:border-primary"
              />
              <span className="text-xs font-bold text-on-surface-variant">% commission</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container border border-outline-variant space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface">Enterprise Tier</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600">
                Above $100,000
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={form.enterpriseCommissionRate ?? 5}
                onChange={(e) => setForm({ ...form, enterpriseCommissionRate: Number(e.target.value) })}
                className="w-24 bg-white border border-outline-variant rounded-lg px-3 py-1.5 text-sm font-black text-on-surface focus:outline-none focus:border-primary"
              />
              <span className="text-xs font-bold text-on-surface-variant">% commission</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Escrow Solvency & Clearing Periods */}
      <div className="bg-white p-6 rounded-2xl border border-outline-variant shadow-xs space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Clock className="h-5 w-5 text-indigo-600" />
          <h2 className="text-sm font-bold text-on-surface">Escrow Clearing & Release Dynamics</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">Milestone Clearance Hold Period</label>
            <select
              value={form.escrowClearingPeriodDays ?? 7}
              onChange={(e) => setForm({ ...form, escrowClearingPeriodDays: Number(e.target.value) })}
              className="w-full bg-surface-container border border-outline-variant rounded-xl px-3.5 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
            >
              <option value={0}>0 Days (Instant milestone release upon approval)</option>
              <option value={3}>3 Days (Fast-track clearing)</option>
              <option value={7}>7 Days (Standard Upwork / Escrow clearance)</option>
              <option value={14}>14 Days (Conservative enterprise holding)</option>
            </select>
            <span className="text-[10px] text-outline mt-1 block">Security window for dispute filings before funds hit talent balance.</span>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container border border-outline-variant">
            <div className="pr-3">
              <div className="flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-amber-500" />
                <span className="text-xs font-bold text-on-surface">Top-Rated Instant Payouts</span>
              </div>
              <span className="text-[11px] text-on-surface-variant block mt-0.5">
                Bypass the 7-day clearing window for talent with 100% Job Success Score.
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={form.instantReleaseTopRated ?? true}
                onChange={(e) => setForm({ ...form, instantReleaseTopRated: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        </div>
      </div>

      {/* 3. Withdrawal Boundaries & Velocity Limits */}
      <div className="bg-white p-6 rounded-2xl border border-outline-variant shadow-xs space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Coins className="h-5 w-5 text-jade-text" />
          <h2 className="text-sm font-bold text-on-surface">Withdrawal Limits & Velocity Controls</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">Minimum Withdrawal Bound ($ USD)</label>
            <input
              type="number"
              step="5"
              value={form.minWithdrawalAmount ?? 25}
              onChange={(e) => setForm({ ...form, minWithdrawalAmount: Number(e.target.value) })}
              className="w-full bg-surface-container border border-outline-variant rounded-xl px-3.5 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
            />
            <span className="text-[10px] text-outline mt-1 block">Minimum balance required for a Stripe Connect / ACH payout request.</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface mb-1">Max Daily Payout Velocity Cap ($ USD)</label>
            <input
              type="number"
              step="1000"
              value={form.maxDailyWithdrawalPerUser ?? 25000}
              onChange={(e) => setForm({ ...form, maxDailyWithdrawalPerUser: Number(e.target.value) })}
              className="w-full bg-surface-container border border-outline-variant rounded-xl px-3.5 py-2 text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
            />
            <span className="text-[10px] text-outline mt-1 block">Daily limit per account. Higher payouts trigger manual treasury review.</span>
          </div>
        </div>
      </div>

      {/* 4. Payment Gateways (Stripe Checkout USD, Stripe Connect, Corporate ACH / Wire) */}
      <div className="bg-white p-6 rounded-2xl border border-outline-variant shadow-xs space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <CreditCard className="h-5 w-5 text-blue-600" />
          <div>
            <h2 className="text-sm font-bold text-on-surface">Stripe USD &amp; Corporate Clearing Rails</h2>
            <p className="text-xs text-on-surface-variant">Configure Stripe USD Checkout, Express payouts, and Corporate ACH / SWIFT Wire settlement.</p>
          </div>
        </div>

        {/* Stripe Checkout */}
        <div className="p-4 rounded-xl border border-outline-variant space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xs">
                STR
              </div>
              <div>
                <span className="text-xs font-bold text-on-surface">Stripe Checkout Gateway (USD)</span>
                <span className="text-[11px] text-outline block">Corporate Cards, Apple Pay, Google Pay &amp; Stripe Link</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${form.stripeSandbox ? 'bg-saffron-tint text-saffron-text' : 'bg-jade-tint text-jade-text'}`}>
                {form.stripeSandbox ? 'TEST / SANDBOX' : 'PRODUCTION LIVE'}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.stripeEnabled ?? true}
                  onChange={(e) => setForm({ ...form, stripeEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-outline-variant/60">
            <div>
              <label className="block text-[11px] font-bold text-outline mb-1">Stripe Publishable Key</label>
              <input
                type="text"
                value={form.stripePublishableKey ?? ''}
                onChange={(e) => setForm({ ...form, stripePublishableKey: e.target.value })}
                className="w-full bg-surface-container border border-outline-variant rounded-lg px-3 py-1.5 text-xs font-semibold text-on-surface"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-on-surface">
                <input
                  type="checkbox"
                  checked={form.stripeSandbox ?? true}
                  onChange={(e) => setForm({ ...form, stripeSandbox: e.target.checked })}
                  className="rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span>Enable Stripe Test / Simulator Mode</span>
              </label>
            </div>
          </div>
        </div>

        {/* Stripe Connect & ACH Wire */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-outline-variant space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">SC</span>
                <span className="text-xs font-bold text-on-surface">Stripe Connect Express Payouts</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.stripeConnectEnabled ?? true}
                  onChange={(e) => setForm({ ...form, stripeConnectEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <span className="text-[11px] text-outline block">Automated T+1 USD settlement to verified supplier Stripe Connect accounts.</span>
          </div>

          <div className="p-4 rounded-xl border border-outline-variant space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-emerald-700 text-white flex items-center justify-center text-[10px] font-bold">ACH</span>
                <span className="text-xs font-bold text-on-surface">Corporate ACH &amp; SWIFT Wire</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.achWireEnabled ?? true}
                  onChange={(e) => setForm({ ...form, achWireEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            <span className="text-[11px] text-outline block">High-value institutional bank settlement &amp; FedWire transfers above card caps.</span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-xs shadow-xs cursor-pointer transition-all disabled:opacity-50"
        >
          {mutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Save Billing Configurations</span>
        </button>
      </div>
    </form>
  );
}
