'use client';

import React, { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { registerSchema, RegisterFormData } from '../schemas/authSchema';
import { useAuthActions } from '../hooks/useAuthActions';
import { UserRole } from '@/types/user';
import { cn } from '@/lib/utils';

interface RegisterFormProps {
  selectedRole: UserRole | 'BUYER' | 'SUPPLIER';
  submitLabel?: string;
  emailPlaceholder?: string;
}

export function RegisterForm({
  selectedRole,
  submitLabel,
  emailPlaceholder = 'sourcing@company.com.bd',
}: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const { register: submitRegister, isRegistering } = useAuthActions();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: selectedRole,
      email: '',
      password: '',
      terms: false,
    },
  });

  useEffect(() => {
    setValue('role', selectedRole);
  }, [selectedRole, setValue]);

  const passwordValue = useWatch({ control, name: 'password' }) || '';

  const getStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = getStrength(passwordValue);

  const onSubmit = (data: RegisterFormData) => {
    submitRegister({
      email: data.email,
      password: data.password,
      role: selectedRole,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 w-full">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="reg-email" className="font-label text-label-md text-on-surface">
          Work Email
        </label>
        <input
          id="reg-email"
          type="email"
          placeholder={emailPlaceholder}
          className="w-full rounded-sm border border-outline-strong bg-surface-elevated px-4 py-3 text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
          {...register('email')}
        />
        {errors.email && (
          <p className="font-body text-body-sm text-error font-medium">{errors.email.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="reg-password" className="font-label text-label-md text-on-surface">
            Password
          </label>
          <span className="font-body text-body-sm text-on-surface-muted">Min. 8 characters</span>
        </div>
        <div className="relative">
          <input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Minimum 8 characters"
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
          <p className="font-body text-body-sm text-error font-medium">{errors.password.message}</p>
        )}

        <div className="grid grid-cols-4 gap-1.5 mt-1">
          {[1, 2, 3, 4].map((bar) => (
            <div
              key={bar}
              className={cn(
                'h-1 rounded-full transition-colors duration-state-change',
                strength >= bar ? 'bg-primary' : 'bg-outline'
              )}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            className="mt-0.5 rounded border-outline-strong text-primary accent-primary"
            {...register('terms')}
          />
          <span className="font-body text-body-sm text-on-surface-muted">
            I agree to MERIDIAN&apos;s Escrow Terms and KYB Compliance Charter.
          </span>
        </label>
        {errors.terms && (
          <p className="font-body text-body-sm text-error font-medium mt-1">{errors.terms.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isRegistering}
        className="w-full rounded-full bg-primary text-on-primary py-3.5 px-6 hover:bg-primary-hover transition-colors duration-state-change inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
      >
        {isRegistering ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-current" />
            <span className="font-label text-label-lg">Creating Account...</span>
          </>
        ) : (
          <span className="font-label text-label-lg">{submitLabel || 'Create Account'} →</span>
        )}
      </button>
    </form>
  );
}
