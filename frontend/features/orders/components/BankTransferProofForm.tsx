'use client';

import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { productsApi } from '@/features/products/api/productsApi';
import { ordersApi } from '../api/ordersApi';

interface BankTransferProofFormProps {
  poId: string;
  escrowAmount: number;
  onUpdated: () => void;
}

const todayIso = () => new Date().toISOString().slice(0, 10);

export function BankTransferProofForm({ poId, escrowAmount, onUpdated }: BankTransferProofFormProps) {
  const [bankName, setBankName] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [transferDate, setTransferDate] = useState(todayIso);
  const [slipUrl, setSlipUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bankInfo, setBankInfo] = useState<{
    bankName: string;
    branch: string;
    accountName: string;
    accountNumber: string;
    routingNumber: string;
  } | null>(null);

  useEffect(() => {
    ordersApi.getEscrowBank().then(setBankInfo).catch(() => null);
  }, []);

  const handleUploadSlip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await productsApi.uploadSpecSheet(file);
      setSlipUrl(uploaded.url);
      toast.success('ACH / SWIFT Wire remittance slip uploaded.');
    } catch {
      toast.error('Failed to upload slip (PDF or image <= 15MB).');
    }
  };

  const handleStripeCheckout = async () => {
    try {
      setSubmitting(true);
      const res = await ordersApi.initiateStripe(poId);
      if (res.gatewayUrl) {
        window.location.href = res.gatewayUrl;
      }
    } catch {
      toast.error('Stripe online checkout unavailable for this order value — upload Corporate ACH / Wire slip below.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipUrl) return toast.error('Upload the Corporate ACH / SWIFT Wire remittance slip first.');
    try {
      setSubmitting(true);
      await ordersApi.submitDepositProof(poId, {
        bankName,
        transactionRef,
        transferDate: new Date(`${transferDate}T12:00:00Z`).toISOString(),
        amount: escrowAmount,
        slipUrl,
      });
      toast.success('ACH / Wire deposit proof submitted for treasury reconciliation.');
      onUpdated();
    } catch {
      toast.error('Failed to submit deposit proof.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-md bg-surface-secondary border border-outline p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-sm uppercase text-saffron-text">ESCROW FUNDING REQUIRED (USD)</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">
            ${escrowAmount.toLocaleString()}
          </span>
        </div>
        <Button
          type="button"
          onClick={handleStripeCheckout}
          isLoading={submitting}
          leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">credit_card</span>}
        >
          Pay Online via Stripe
        </Button>
      </div>

      {bankInfo && (
        <div className="rounded-sm bg-surface-elevated border border-outline p-4 flex items-start gap-3">
          <span className="material-symbols-outlined text-[20px] text-primary mt-0.5 shrink-0" aria-hidden="true">
            account_balance
          </span>
          <div className="flex flex-col gap-0.5">
            <span className="font-title text-title-md text-on-surface">
              USD Escrow Trust Remittance Account ({bankInfo.bankName})
            </span>
            <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
              A/C Title: <strong className="text-on-surface">{bankInfo.accountName}</strong> · A/C No:{' '}
              <strong className="text-on-surface">{bankInfo.accountNumber}</strong> · Routing / SWIFT: {bankInfo.routingNumber} ·{' '}
              {bankInfo.branch}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleProofSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Remitting Bank Name *"
          required
          value={bankName}
          onChange={(e) => setBankName(e.target.value)}
          placeholder="JPMorgan Chase / Mercury / Citibank"
        />
        <Input
          label="ACH / FedWire / SWIFT Reference No. *"
          required
          value={transactionRef}
          onChange={(e) => setTransactionRef(e.target.value)}
          placeholder="WIRE-2026-88421"
        />
        <Input
          label="Transfer Date *"
          type="date"
          required
          value={transferDate}
          onChange={(e) => setTransferDate(e.target.value)}
        />
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">ACH / Wire Transfer Receipt (PDF/Image)</span>
          <label className="h-[46px] flex items-center gap-2 rounded-sm border border-dashed border-outline-strong bg-surface-elevated px-4 font-label text-label-md text-on-surface-muted hover:text-on-surface cursor-pointer transition-colors duration-state-change">
            <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">upload_file</span>
            <span>{slipUrl ? 'Remittance Slip Attached ✓' : 'Attach Remittance Slip'}</span>
            <input type="file" accept="application/pdf,image/*" onChange={handleUploadSlip} className="hidden" />
          </label>
        </div>
        <div className="md:col-span-2 flex justify-end pt-1">
          <Button type="submit" variant="secondary" isLoading={submitting}>
            Submit Wire / ACH Proof
          </Button>
        </div>
      </form>
    </section>
  );
}
