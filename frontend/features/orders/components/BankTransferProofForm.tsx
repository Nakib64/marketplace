'use client';

import React, { useEffect, useState } from 'react';
import { UploadCloud, CreditCard, Landmark } from 'lucide-react';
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
    bankName: string; branch: string; accountName: string; accountNumber: string; routingNumber: string;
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
      toast.success('Bank EFT/RTGS slip uploaded.');
    } catch {
      toast.error('Failed to upload slip (PDF or image <= 15MB).');
    }
  };

  const handleSslCommerz = async () => {
    try {
      setSubmitting(true);
      const res = await ordersApi.initiateSslCommerz(poId);
      if (res.gatewayUrl) {
        window.location.href = res.gatewayUrl;
      }
    } catch {
      toast.error('Gateway payment unavailable for this order value — upload Bank EFT/RTGS slip below.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipUrl) return toast.error('Upload the Bank EFT/RTGS remittance slip first.');
    try {
      setSubmitting(true);
      await ordersApi.submitDepositProof(poId, {
        bankName,
        transactionRef,
        transferDate: new Date(`${transferDate}T12:00:00Z`).toISOString(),
        amount: escrowAmount,
        slipUrl,
      });
      toast.success('Bank EFT deposit proof submitted for treasury reconciliation.');
      onUpdated();
    } catch {
      toast.error('Failed to submit deposit proof.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#F4F3EF] border border-[#141413]/10 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/10 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B6B43]">Escrow Funding Required</p>
          <p className="font-serif text-2xl font-medium text-[#141413] tabular-figures">৳{escrowAmount.toLocaleString()}</p>
        </div>
        <Button type="button" onClick={handleSslCommerz} isLoading={submitting} leftIcon={<CreditCard className="w-4 h-4" />}>
          Pay via SSLCommerz
        </Button>
      </div>

      {bankInfo && (
        <div className="rounded-xl bg-white border border-[#141413]/10 p-3.5 text-xs text-[#141413] flex items-start gap-3">
          <Landmark className="w-4 h-4 text-[#8B6B43] mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <p className="font-semibold">Escrow Trust Remittance Account ({bankInfo.bankName})</p>
            <p className="text-[#63615B]">
              A/C Title: <strong>{bankInfo.accountName}</strong> · A/C No: <strong>{bankInfo.accountNumber}</strong> · Routing: {bankInfo.routingNumber} · {bankInfo.branch}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleProofSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Input label="Remitting Bank Name" required value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="BRAC Bank PLC / City Bank" />
        <Input label="BEFTN / RTGS Reference No." required value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)} placeholder="RTGS-2026-88421" />
        <Input label="Transfer Date" type="date" required value={transferDate} onChange={(e) => setTransferDate(e.target.value)} />
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#141413]">Bank Transfer Receipt (PDF/Image)</label>
          <label className="flex items-center gap-2 rounded-xl border border-dashed border-[#141413]/25 bg-white px-3.5 py-2 text-xs text-[#63615B] cursor-pointer">
            <UploadCloud className="w-4 h-4 text-[#8B6B43]" />
            <span>{slipUrl ? 'Slip Attached ✓' : 'Attach Deposit Slip'}</span>
            <input type="file" accept="application/pdf,image/*" onChange={handleUploadSlip} className="hidden" />
          </label>
        </div>
        <div className="md:col-span-2">
          <Button type="submit" variant="outline" isLoading={submitting}>Submit Bank EFT Proof</Button>
        </div>
      </form>
    </div>
  );
}
