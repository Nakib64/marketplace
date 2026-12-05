'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { authApi } from '../api/authApi';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';
import { STUDIO_MEDIA } from '@/features/home/data/b2bShowcaseData';
import { cn } from '@/lib/utils';

export function ForgotPasswordView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const urlEmail = searchParams.get('email');
    const urlCode = searchParams.get('code');
    if (urlEmail) setEmail(urlEmail);
    if (urlCode) {
      setCode(urlCode.toUpperCase());
      setStep(2);
    }
  }, [searchParams]);

  const currentStage = isDone ? 3 : step;

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      return toast.error('Please enter a valid email address');
    }

    setIsLoading(true);
    try {
      const res = await authApi.forgotPassword({ email });
      toast.success(res.message || 'Password reset code sent. Check your inbox.');
      setStep(2);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to request reset code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || code.length < 6) {
      return toast.error('Enter valid 6-character reset code');
    }
    if (!newPassword || newPassword.length < 8) {
      return toast.error('Password must be at least 8 characters long');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setIsLoading(true);
    try {
      const res = await authApi.resetPassword({
        email,
        code: code.toUpperCase().trim(),
        newPassword,
      });
      toast.success(res.message || 'Password reset successfully!');
      setIsDone(true);
      setTimeout(() => {
        router.push('/login');
      }, 1800);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to reset password. Check your code.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-screen bg-surface">
      {/* Left (5 cols): Live 3-Stage Recovery Timeline */}
      <section className="hidden lg:flex lg:col-span-5 bg-dark-surface text-on-dark-surface relative overflow-hidden flex-col justify-between p-12">
        <Image
          src={STUDIO_MEDIA.alloyFactory}
          alt="Precision Industrial Facility"
          fill
          priority
          sizes="42vw"
          className="object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/85 to-dark-surface/75" />

        <div className="relative z-10 flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-3">
            <BrandThemeLogo className="w-[30px] h-[30px]" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-dark-surface">
              {BRAND.name}
            </span>
          </Link>
        </div>

        <div className="relative z-10 flex flex-col gap-8 my-auto py-10">
          <div className="flex flex-col gap-2">
            <p className="font-label text-label-sm uppercase text-coral">CREDENTIAL RECOVERY</p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-dark-surface text-balance">
              Three-stage verified password reset.
            </h2>
          </div>

          <div className="border-y border-dark-outline divide-y divide-dark-outline">
            {[
              {
                num: '01',
                title: 'Request Reset Code',
                desc: 'Dispatch a 6-character token to your corporate inbox.',
              },
              {
                num: '02',
                title: 'Verify Token & Set Password',
                desc: 'Confirm code X8K2N9 and choose an 8+ character key.',
              },
              {
                num: '03',
                title: 'Access Restored',
                desc: 'Return to your procurement desk immediately.',
              },
            ].map((stage, idx) => {
              const active = currentStage === idx + 1;
              return (
                <div
                  key={stage.num}
                  className={cn(
                    'py-4 pl-4 border-l-2 flex items-start gap-4 transition-colors duration-state-change',
                    active ? 'border-coral' : 'border-transparent'
                  )}
                >
                  <span
                    className={cn(
                      'font-label text-label-md tabular-nums pt-0.5',
                      active ? 'text-coral' : 'text-on-dark-muted'
                    )}
                  >
                    {stage.num}
                  </span>
                  <div>
                    <p
                      className={cn(
                        'font-title text-title-md',
                        active ? 'text-on-dark-surface' : 'text-on-dark-muted'
                      )}
                    >
                      {stage.title}
                    </p>
                    <p className="font-body text-body-sm text-on-dark-muted">{stage.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 font-body text-body-sm text-on-dark-muted">
          Active escrow POs remain locked and unaffected during reset.
        </p>
      </section>

      {/* Right (7 cols): Multi-Step Recovery Canvas */}
      <section className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-12 lg:p-16 bg-surface">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 lg:hidden">
            <BrandThemeLogo className="w-7 h-7" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-surface">
              {BRAND.name}
            </span>
          </Link>
          <Link
            href="/login"
            className="font-label text-label-md text-on-surface-muted hover:text-on-surface ml-auto"
          >
            ← Back to Sign In
          </Link>
        </header>

        <div className="w-full max-w-md mx-auto py-12 flex flex-col gap-8">
          <div className="flex flex-wrap items-center gap-3 border-b border-outline pb-4">
            <button
              type="button"
              onClick={() => !isDone && setStep(1)}
              className={cn(
                'font-label text-label-md tabular-nums cursor-pointer',
                currentStage === 1 ? 'text-primary' : 'text-on-surface-muted'
              )}
            >
              01 Email
            </button>
            <span className="text-outline-strong">/</span>
            <button
              type="button"
              onClick={() => !isDone && email && setStep(2)}
              className={cn(
                'font-label text-label-md tabular-nums cursor-pointer',
                currentStage === 2 ? 'text-primary' : 'text-on-surface-muted'
              )}
            >
              02 Code &amp; Password
            </button>
            <span className="text-outline-strong">/</span>
            <span
              className={cn(
                'font-label text-label-md tabular-nums',
                currentStage === 3 ? 'text-primary' : 'text-on-surface-muted'
              )}
            >
              03 Confirmed
            </span>
          </div>

          {isDone ? (
            <section className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <span className="w-12 h-12 rounded-full bg-jade-tint border border-jade/25 text-jade-text inline-flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                  Password Changed Successfully
                </h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  Your corporate credentials have been updated. You can now sign in with your new
                  password.
                </p>
              </div>
              <Link
                href="/login"
                className="w-full text-center rounded-full bg-primary text-on-primary py-3.5 px-6 hover:bg-primary-hover transition-colors duration-state-change"
              >
                <span className="font-label text-label-lg">Return to Sign In →</span>
              </Link>
            </section>
          ) : step === 1 ? (
            <form onSubmit={handleRequestCode} className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <p className="font-label text-label-sm uppercase text-coral-text">
                  STEP 01 · EMAIL REQUEST
                </p>
                <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                  Reset your password
                </h1>
                <p className="font-body text-body-md text-on-surface-muted">
                  Enter your registered corporate email to receive a 6-character reset code.
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="fp-email" className="font-label text-label-md text-on-surface">
                  Work Email
                </label>
                <input
                  id="fp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="procurement@savoyknit.com.bd"
                  required
                  autoFocus
                  className="w-full rounded-sm border border-outline-strong bg-surface-elevated px-4 py-3 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !email}
                className="w-full rounded-full bg-primary text-on-primary py-3.5 px-6 hover:bg-primary-hover transition-colors duration-state-change inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="font-label text-label-lg">Sending Code...</span>
                  </>
                ) : (
                  <span className="font-label text-label-lg">Send Reset Code →</span>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <p className="font-label text-label-sm uppercase text-coral-text">
                  STEP 02 · VERIFY &amp; UPDATE
                </p>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                  Enter reset code
                </h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  Enter the 6-character code and set your new password.
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="fp-code" className="font-label text-label-md text-on-surface">
                    Reset Code
                  </label>
                  <input
                    id="fp-code"
                    type="text"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. X8K2N9"
                    autoFocus
                    required
                    className="w-full rounded-sm border border-outline-strong bg-surface-elevated px-4 py-3 text-title-md font-title uppercase tracking-widest text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="fp-pw" className="font-label text-label-md text-on-surface">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="fp-pw"
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      required
                      className="w-full rounded-sm border border-outline-strong bg-surface-elevated px-4 py-3 pr-11 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="fp-pw-confirm"
                    className="font-label text-label-md text-on-surface"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="fp-pw-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    required
                    className="w-full rounded-sm border border-outline-strong bg-surface-elevated px-4 py-3 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading || code.length < 6 || newPassword.length < 8}
                className="w-full rounded-full bg-primary text-on-primary py-3.5 px-6 hover:bg-primary-hover transition-colors duration-state-change inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="font-label text-label-lg">Updating...</span>
                  </>
                ) : (
                  <span className="font-label text-label-lg">Update Password →</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="font-label text-label-md text-on-surface-muted hover:text-on-surface text-center cursor-pointer"
              >
                Request another code
              </button>
            </form>
          )}
        </div>

        <footer className="flex items-center justify-between font-body text-body-sm text-on-surface-muted">
          <span>© {new Date().getFullYear()} {BRAND.legalName}</span>
          <Link href="/register" className="hover:text-on-surface">
            Create Account
          </Link>
        </footer>
      </section>
    </div>
  );
}
