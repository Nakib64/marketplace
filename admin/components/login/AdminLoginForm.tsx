'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { adminAuthApi } from '@/lib/api/adminApi';
import { useAdminAuthStore } from '@/stores/useAdminAuthStore';
import { Eye, EyeOff, Loader2, ArrowLeft, KeyRound, ShieldCheck, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';

export function AdminLoginForm() {
  const router = useRouter();
  const { setAdminAuth, setPreAuthToken, preAuthToken } = useAdminAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [totpCode, setTotpCode] = useState('');
  const [is2FAStep, setIs2FAStep] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleInitialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Email and password required');

    setIsLoading(true);
    try {
      const res = await adminAuthApi.login({ email, password });
      if (res.requires2FA && res.preAuthToken) {
        setPreAuthToken(res.preAuthToken);
        setIs2FAStep(true);
        toast.info('Two-Factor Authentication code required');
      } else if (res.admin) {
        setAdminAuth(res.admin, res.accessToken);
        toast.success(`Welcome back, ${res.admin.name}`);
        router.push('/dashboard');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Authentication failed. Check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOneClickAdminLogin = async (
    demoEmail = 'admin@marketplace.com',
    demoPassword = 'Admin@12345678!'
  ) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setIsLoading(true);
    try {
      const res = await adminAuthApi.login({ email: demoEmail, password: demoPassword });
      if (res.requires2FA && res.preAuthToken) {
        setPreAuthToken(res.preAuthToken);
        setIs2FAStep(true);
        toast.info('Two-Factor Authentication code required');
      } else if (res.admin) {
        setAdminAuth(res.admin, res.accessToken);
        toast.success(`Welcome back, ${res.admin.name}`);
        router.push('/dashboard');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Authentication failed. Check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpCode || totpCode.length < 6) return toast.error('Enter valid 6-digit code');
    if (!preAuthToken) return toast.error('Session expired. Please log in again.');

    setIsLoading(true);
    try {
      const res = await adminAuthApi.verify2FA({ preAuthToken, token: totpCode });
      setAdminAuth(res.admin, (res as any).accessToken);
      toast.success(`2FA Verified. Welcome back, ${res.admin.name}`);
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid 2FA authentication code');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 text-on-dark-surface">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <BrandThemeLogo className="w-[30px] h-[30px]" />
          <span className="font-headline text-headline-sm tracking-widest uppercase text-on-dark-surface">
            MERIDIAN OPS
          </span>
        </div>
        <h1 className="font-headline text-headline-md pt-2">
          {is2FAStep ? 'Two-Factor Authentication' : 'Staff Governance Gateway'}
        </h1>
        <p className="font-body text-body-sm text-on-dark-muted">
          {is2FAStep
            ? 'Enter the 6-digit TOTP authenticator token to unlock operations.'
            : 'Restricted to MERIDIAN Risk, KYB, and Treasury Officers. Hardware TOTP MFA supported.'}
        </p>
      </div>

      {!is2FAStep ? (
        <form onSubmit={handleInitialLogin} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-email" className="font-label text-label-md text-on-dark-muted">
              Staff Email
            </label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@marketplace.com"
              required
              className="h-11 px-3.5 rounded-sm bg-dark-surface border border-dark-outline text-body-md text-on-dark-surface placeholder:text-on-dark-muted/60 focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="admin-password" className="font-label text-label-md text-on-dark-muted">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full h-11 pl-3.5 pr-10 rounded-sm bg-dark-surface border border-dark-outline text-body-md text-on-dark-surface placeholder:text-on-dark-muted/60 focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-dark-muted hover:text-on-dark-surface p-1 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
            <button
              type="button"
              role="switch"
              aria-checked={rememberMe}
              onClick={() => setRememberMe(!rememberMe)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ${
                rememberMe ? 'bg-primary' : 'bg-dark-outline'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-on-primary transition-transform duration-150 ${
                  rememberMe ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
            <span className="font-body text-body-sm text-on-dark-muted">Keep staff session active</span>
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-1 h-12 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Authenticate &amp; Enter Console</span>
            )}
          </button>

          {/* Quick Demo Logins */}
          <div className="pt-4 border-t border-dark-outline">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label text-label-sm uppercase text-on-dark-muted flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-saffron fill-saffron" />
                1-Click Demo Credentials
              </span>
              <span className="font-label text-label-md text-jade bg-dark-surface px-2.5 py-0.5 rounded-full border border-dark-outline">
                Super Admin
              </span>
            </div>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleOneClickAdminLogin('admin@marketplace.com', 'Admin@12345678!')}
              className="w-full p-3 rounded-sm border border-dark-outline bg-dark-surface hover:border-primary transition-colors text-left cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-dark-surface">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                  Super Admin Console
                </span>
                <span className="font-label text-label-md text-primary">1-Click →</span>
              </div>
              <p className="font-body text-body-sm text-on-dark-muted truncate">
                admin@marketplace.com · Pass: Admin@12345678!
              </p>
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerify2FA} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="staff-totp" className="font-label text-label-md text-on-dark-muted">
              6-Digit TOTP MFA Code
            </label>
            <input
              id="staff-totp"
              type="text"
              maxLength={6}
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              autoFocus
              required
              className="h-12 px-3.5 rounded-sm bg-dark-surface border border-dark-outline text-title-lg tracking-[0.35em] text-center text-on-dark-surface tabular-nums focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || totpCode.length < 6}
            className="h-12 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Verify &amp; Login</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIs2FAStep(false)}
            className="w-full flex items-center justify-center gap-1.5 font-label text-label-md text-on-dark-muted hover:text-on-dark-surface transition-colors pt-1 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Credentials</span>
          </button>
        </form>
      )}

      <div className="pt-4 border-t border-dark-outline text-center font-body text-body-sm text-on-dark-muted">
        Protected System ·{' '}
        <Link href={process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'} className="text-primary hover:underline font-semibold">
          Marketplace
        </Link>
      </div>
    </div>
  );
}
