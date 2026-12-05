'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Building2, UserCheck, Zap } from 'lucide-react';
import { loginSchema, LoginFormData } from '../schemas/authSchema';
import { useAuthActions } from '../hooks/useAuthActions';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';
import { STUDIO_MEDIA } from '@/features/home/data/b2bShowcaseData';
import { cn } from '@/lib/utils';

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [deskType, setDeskType] = useState<'buyer' | 'supplier'>('buyer');
  const { login, isLoggingIn } = useAuthActions();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  });

  const remember = watch('remember');

  const onSubmit = (data: LoginFormData) => {
    login({
      email: data.email,
      password: data.password,
    });
  };

  const handleDemoLogin = (demoEmail: string, demoPassword: string, roleDesk: 'buyer' | 'supplier') => {
    setDeskType(roleDesk);
    setValue('email', demoEmail, { shouldValidate: true });
    setValue('password', demoPassword, { shouldValidate: true });
    login({
      email: demoEmail,
      password: demoPassword,
    });
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-screen bg-surface">
      {/* Left (6 cols): Full-Bleed Architectural Photography & Live Escrow Ledger */}
      <section className="hidden lg:flex lg:col-span-6 bg-dark-surface text-on-dark-surface relative overflow-hidden flex-col justify-between p-12">
        <Image
          src={STUDIO_MEDIA.kraftCartons}
          alt="MERIDIAN Export Packaging Warehouse"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/75 to-dark-surface/60" />

        {/* Top Brand Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <BrandThemeLogo className="w-[30px] h-[30px]" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-dark-surface">
              {BRAND.name}
            </span>
          </Link>
          <span className="font-label text-label-sm uppercase px-3 py-1 rounded-full border border-dark-outline text-on-dark-muted">
            USD ($) ESCROW DESK
          </span>
        </div>

        {/* Center Editorial Statement */}
        <div className="relative z-10 flex flex-col gap-6 max-w-lg my-auto py-12">
          <p className="font-label text-label-sm uppercase text-on-dark-muted">
            INSTITUTIONAL B2B PROCUREMENT
          </p>
          <h2 className="font-display text-display-lg text-on-dark-surface text-balance">
            Source at scale. Settle on inspection.
          </h2>
          <p className="font-body text-body-lg text-on-dark-muted">
            Access sealed BOQ tenders, KYB-audited partner factories, and ring-fenced USD escrow
            Purchase Orders from one unified trade desk.
          </p>
        </div>

        {/* Bottom Telemetry Strip */}
        <div className="relative z-10 grid grid-cols-3 gap-6 pt-8 border-t border-dark-outline">
          <div>
            <span className="font-headline text-headline-md text-on-dark-surface tabular-nums block">
              $14.2M+
            </span>
            <span className="font-body text-body-sm text-on-dark-muted">Settled via Escrow</span>
          </div>
          <div>
            <span className="font-headline text-headline-md text-on-dark-surface tabular-nums block">
              42 Mills
            </span>
            <span className="font-body text-body-sm text-on-dark-muted">KYB &amp; BIN Audited</span>
          </div>
          <div>
            <span className="font-headline text-headline-md text-on-dark-surface tabular-nums block">
              98.7%
            </span>
            <span className="font-body text-body-sm text-on-dark-muted">On-Time GRN Pass</span>
          </div>
        </div>
      </section>

      {/* Right (6 cols): Structured Sign In Canvas */}
      <section className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-12 lg:p-16 bg-surface">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 lg:hidden">
            <BrandThemeLogo className="w-7 h-7" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-surface">
              {BRAND.name}
            </span>
          </Link>
          <Link
            href="/"
            className="font-label text-label-md text-on-surface-muted hover:text-on-surface transition-colors duration-state-change"
          >
            ← Storefront
          </Link>
          <Link
            href="/register"
            className="font-label text-label-md text-primary hover:text-primary-hover"
          >
            Create Account →
          </Link>
        </header>

        <div className="w-full max-w-md mx-auto py-8 flex flex-col gap-7">
          <div className="flex flex-col gap-2">
            <p className="font-label text-label-sm uppercase text-coral-text">CORPORATE ACCESS</p>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Sign in to your desk
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Authenticate into your buyer procurement desk or verified supplier showroom.
            </p>
          </div>

          {/* Desk Switcher Preview */}
          <div
            className="grid grid-cols-2 p-1 rounded-full bg-surface-secondary border border-outline"
            role="tablist"
            aria-label="Workspace type"
          >
            <button
              type="button"
              role="tab"
              aria-selected={deskType === 'buyer'}
              onClick={() => setDeskType('buyer')}
              className={cn(
                'rounded-full py-2 px-4 transition-colors duration-state-change cursor-pointer',
                deskType === 'buyer'
                  ? 'bg-surface-elevated text-on-surface border border-outline'
                  : 'bg-transparent text-on-surface-muted hover:text-on-surface'
              )}
            >
              <span className="font-label text-label-md">Buyer Desk</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={deskType === 'supplier'}
              onClick={() => setDeskType('supplier')}
              className={cn(
                'rounded-full py-2 px-4 transition-colors duration-state-change cursor-pointer',
                deskType === 'supplier'
                  ? 'bg-surface-elevated text-on-surface border border-outline'
                  : 'bg-transparent text-on-surface-muted hover:text-on-surface'
              )}
            >
              <span className="font-label text-label-md">Supplier Mill</span>
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="font-label text-label-md text-on-surface">
                Work Email or Username
              </label>
              <input
                id="login-email"
                type="text"
                placeholder={
                  deskType === 'buyer'
                    ? 'procurement@savoyknit.com.bd'
                    : 'exports@bengalcorrugated.com.bd'
                }
                className="w-full rounded-sm border border-outline-strong bg-surface-elevated px-4 py-3 text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
                {...register('email')}
              />
              {errors.email && (
                <p className="font-body text-body-sm text-error font-medium">{errors.email.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="font-label text-label-md text-on-surface">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="font-label text-label-md text-primary hover:text-primary-hover"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="w-full rounded-sm border border-outline-strong bg-surface-elevated px-4 py-3 pr-11 text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {errors.password && (
                <p className="font-body text-body-sm text-error font-medium">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(remember)}
                  onClick={() => setValue('remember', !remember)}
                  className={cn(
                    'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-state-change cursor-pointer',
                    remember ? 'bg-primary' : 'bg-outline-strong'
                  )}
                >
                  <span
                    className={cn(
                      'inline-block h-4 w-4 rounded-full bg-surface-elevated transition-transform duration-state-change',
                      remember ? 'translate-x-4' : 'translate-x-0'
                    )}
                  />
                </button>
                <span className="font-body text-body-sm text-on-surface-muted">Keep me signed in</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full rounded-full bg-primary text-on-primary py-3.5 px-6 hover:bg-primary-hover transition-colors duration-state-change inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-current" />
                  <span className="font-label text-label-lg">Signing in...</span>
                </>
              ) : (
                <span className="font-label text-label-lg">Sign In to {BRAND.name} →</span>
              )}
            </button>
          </form>

          {/* 1-Click Demo Credentials (Preserved for instant sandbox login) */}
          <div className="pt-5 border-t border-outline space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-on-surface-muted inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-saffron" /> Demo Desk Access
              </span>
              <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-jade-tint text-jade-text">
                1-Click Sign In
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isLoggingIn}
                onClick={() => handleDemoLogin('nafiz2282@gmail.com', 'Password@123', 'buyer')}
                className="flex flex-col items-start p-3 rounded-sm border border-outline bg-surface-secondary hover:border-primary transition-colors text-left cursor-pointer disabled:opacity-50"
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface">
                    <Building2 className="w-3.5 h-3.5 text-primary" /> Buyer Desk
                  </span>
                  <span className="font-label text-label-md text-primary">Sign In →</span>
                </div>
                <p className="font-body text-body-sm text-on-surface-muted truncate w-full">
                  nafiz2282@gmail.com
                </p>
              </button>

              <button
                type="button"
                disabled={isLoggingIn}
                onClick={() => handleDemoLogin('nafizuddowla01@gmail.com', 'Password@123', 'supplier')}
                className="flex flex-col items-start p-3 rounded-sm border border-outline bg-surface-secondary hover:border-primary transition-colors text-left cursor-pointer disabled:opacity-50"
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface">
                    <UserCheck className="w-3.5 h-3.5 text-jade" /> Supplier / Talent
                  </span>
                  <span className="font-label text-label-md text-primary">Sign In →</span>
                </div>
                <p className="font-body text-body-sm text-on-surface-muted truncate w-full">
                  nafizuddowla01@gmail.com
                </p>
              </button>
            </div>
          </div>

          {/* Settlement Rails Footer Note */}
          <div className="pt-5 border-t border-outline flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">
              SUPPORTED SETTLEMENT RAILS
            </span>
            <div className="flex flex-wrap items-center gap-3 font-body text-body-sm text-on-surface">
              <span>Corporate ACH / Wire</span>
              <span className="text-outline-strong">·</span>
              <span>Stripe USD Escrow</span>
              <span className="text-outline-strong">·</span>
              <span>Commercial VAT Invoice</span>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between font-body text-body-sm text-on-surface-muted">
          <span>© {new Date().getFullYear()} {BRAND.legalName}</span>
          <Link href="/verify-email" className="hover:text-on-surface">
            Verify Email
          </Link>
        </footer>
      </section>
    </div>
  );
}
