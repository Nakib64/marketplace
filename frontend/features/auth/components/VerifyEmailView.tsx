'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useAuthActions } from '../hooks/useAuthActions';
import { useAuthStore } from '@/stores/useAuthStore';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';
import { STUDIO_MEDIA } from '@/features/home/data/b2bShowcaseData';

export function VerifyEmailView() {
  const searchParams = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { verifyEmail, isVerifying, resendVerification, isResending } = useAuthActions();

  const isVerified = user?.isEmailVerified;

  const urlEmail = searchParams?.get('email') || '';
  const urlCode = searchParams?.get('code') || '';

  const [email, setEmail] = useState<string>(urlEmail || user?.email || '');
  const [digits, setDigits] = useState<string[]>(() => {
    const clean = urlCode.toUpperCase().slice(0, 6);
    return Array.from({ length: 6 }, (_, i) => clean[i] || '');
  });
  const [cooldown, setCooldown] = useState<number>(0);
  const boxRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (urlEmail && !email) setEmail(urlEmail);
    else if (user?.email && !email) setEmail(user.email);
  }, [urlEmail, user?.email, email]);

  useEffect(() => {
    if (urlCode) {
      const clean = urlCode.toUpperCase().slice(0, 6);
      setDigits(Array.from({ length: 6 }, (_, i) => clean[i] || ''));
    }
  }, [urlCode]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const code = digits.join('');

  const handleBoxChange = (idx: number, val: string) => {
    const clean = val.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length > 1) {
      const next = Array.from({ length: 6 }, (_, i) => clean[i] || digits[i] || '');
      setDigits(next);
      const focusIdx = Math.min(5, clean.length);
      boxRefs.current[focusIdx]?.focus();
      return;
    }
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      boxRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      boxRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return;

    verifyEmail({
      email: email.trim().toLowerCase() || undefined,
      code: cleanCode,
    });
  };

  const handleResend = () => {
    if (cooldown > 0 || isResending) return;
    const targetEmail = email.trim().toLowerCase() || user?.email;
    resendVerification(targetEmail ? { email: targetEmail } : undefined);
    setCooldown(60);
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-screen bg-surface">
      {/* Left (5 cols): Architectural Security Dispatch Panel */}
      <section className="hidden lg:flex lg:col-span-5 bg-dark-surface text-on-dark-surface relative overflow-hidden flex-col justify-between p-12">
        <Image
          src={STUDIO_MEDIA.warehouseInspection}
          alt="MERIDIAN Quality & Security Protocol"
          fill
          priority
          sizes="42vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/80 to-dark-surface/65" />

        <div className="relative z-10 flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-3">
            <BrandThemeLogo className="w-[30px] h-[30px]" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-dark-surface">
              {BRAND.name}
            </span>
          </Link>
        </div>

        <div className="relative z-10 flex flex-col gap-6 my-auto py-10">
          <p className="font-label text-label-sm uppercase text-coral">DOMAIN AUTHENTICATION</p>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-dark-surface text-balance">
            Every escrow desk starts with a verified corporate domain.
          </h2>
          <p className="font-body text-body-md text-on-dark-muted">
            One-time alphanumeric verification prevents unauthorized RFQ bidding and binds your
            organization’s KYB dossier.
          </p>

          <div className="border border-dark-outline bg-dark-surface-elevated p-5 flex items-center justify-between gap-4">
            <div>
              <span className="font-label text-label-sm uppercase text-on-dark-muted block">
                TOKEN FORMAT
              </span>
              <span className="font-title text-title-md text-on-dark-surface tabular-nums">
                6-Char Alphanumeric · 15m TTL
              </span>
            </div>
            <span className="material-symbols-outlined text-[24px] text-coral" aria-hidden="true">
              verified_user
            </span>
          </div>
        </div>

        <p className="relative z-10 font-body text-body-sm text-on-dark-muted">
          Encrypted TLS 1.3 · Audit-logged verification
        </p>
      </section>

      {/* Right (7 cols): Segmented OTP Verification Canvas */}
      <section className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-12 lg:p-16 bg-surface">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 lg:hidden">
            <BrandThemeLogo className="w-7 h-7" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-surface">
              {BRAND.name}
            </span>
          </Link>
          <Link
            href="/register"
            className="font-label text-label-md text-on-surface-muted hover:text-on-surface"
          >
            ← Registration
          </Link>
          <Link
            href="/login"
            className="font-label text-label-md text-primary hover:text-primary-hover"
          >
            Sign In →
          </Link>
        </header>

        <div className="w-full max-w-md mx-auto py-12 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <p className="font-label text-label-sm uppercase text-coral-text">EMAIL VERIFICATION</p>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              {isVerified ? 'Corporate email verified' : 'Verify your account'}
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              {isVerified
                ? 'Your account is fully verified for BOQ tenders, Purchase Orders, and Stripe & ACH payouts.'
                : 'Enter the 6-character alphanumeric verification code dispatched to your corporate inbox.'}
            </p>
          </div>

          {isVerified ? (
            <div className="space-y-6">
              <div className="p-5 rounded-sm bg-jade-tint border border-jade/25 flex items-center gap-4">
                <CheckCircle2 className="w-6 h-6 text-jade-text shrink-0" />
                <div>
                  <div className="font-title text-title-md text-jade-text">Account Verified</div>
                  <div className="font-body text-body-sm text-on-surface">
                    Escrow protection, RFQ bidding, and corporate settlements are active.
                  </div>
                </div>
              </div>
              <Link
                href="/dashboard"
                className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary py-3.5 px-6 font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change"
              >
                Open Procurement Desk →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleVerify} className="flex flex-col gap-6">
              {!isAuthenticated && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="verify-email" className="font-label text-label-md text-on-surface">
                    Corporate Email
                  </label>
                  <input
                    id="verify-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="procurement@savoyknit.com.bd"
                    required
                    className="w-full rounded-sm border border-outline-strong bg-surface-elevated px-4 py-3 text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
                  />
                </div>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="otp-0" className="font-label text-label-md text-on-surface">
                    6-Character Verification Code
                  </label>
                  <span className="font-body text-body-sm text-on-surface-muted inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Max 5 attempts
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2.5">
                  {digits.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-${idx}`}
                      ref={(el) => {
                        boxRefs.current[idx] = el;
                      }}
                      type="text"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleBoxChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      aria-label={`Character ${idx + 1}`}
                      className="h-14 rounded-sm border border-outline-strong bg-surface-elevated text-center font-headline text-headline-md uppercase text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="submit"
                  disabled={code.trim().length < 4 || isVerifying}
                  className="flex-1 rounded-full bg-primary text-on-primary py-3.5 px-6 hover:bg-primary-hover transition-colors duration-state-change inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="font-label text-label-lg">Verifying...</span>
                    </>
                  ) : (
                    <span className="font-label text-label-lg">Verify Account →</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || isResending}
                  className="rounded-full border border-outline-strong bg-transparent text-on-surface py-3.5 px-6 hover:border-on-surface transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
                >
                  <span className="font-label text-label-lg">
                    {cooldown > 0 ? `Resend (${cooldown}s)` : isResending ? 'Sending...' : 'Resend Code'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>

        <footer className="flex items-center justify-between font-body text-body-sm text-on-surface-muted">
          <span>© {new Date().getFullYear()} {BRAND.legalName}</span>
          <Link href="/forgot-password" className="hover:text-on-surface">
            Reset Password
          </Link>
        </footer>
      </section>
    </div>
  );
}
