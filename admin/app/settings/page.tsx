import type { Metadata } from 'next';
import { EnterpriseSettingsSubNav } from '@/components/settings/EnterpriseSettingsSubNav';
import { CircuitBreakersControl } from '@/components/settings/CircuitBreakersControl';
import { PlatformFeeSetting } from '@/components/settings/PlatformFeeSetting';
import { Sliders, Activity, Database, Server, Cpu } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Platform Controls & Circuit Breakers | Meridian Admin',
  description: 'Emergency circuit breakers, platform maintenance, and commission configuration.',
};

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-outline-variant pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold tracking-tight text-on-surface">Platform Controls & Circuit Breakers</h1>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Toggle mission-critical emergency kill switches, maintenance mode, and calibrate platform commission parameters.
          </p>
        </div>
      </div>

      <EnterpriseSettingsSubNav />

      {/* Operational Infrastructure Health Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-elevated p-4 rounded-md border border-outline flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-jade-tint text-jade-text flex items-center justify-center font-bold">
              <Database className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-xs font-bold text-on-surface block">Neon PostgreSQL</span>
              <span className="text-[10px] text-on-surface-muted block">Managed Primary DB</span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-jade-tint text-jade-text">
            ONLINE
          </span>
        </div>

        <div className="bg-surface-elevated p-4 rounded-md border border-outline flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-coral-tint text-coral-text flex items-center justify-center font-bold">
              <Server className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-xs font-bold text-on-surface block">Upstash Redis</span>
              <span className="text-[10px] text-on-surface-muted block">Circuit Breaker & Queues</span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-jade-tint text-jade-text">
            ACTIVE
          </span>
        </div>

        <div className="bg-surface-elevated p-4 rounded-md border border-outline flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-primary-tint text-primary flex items-center justify-center font-bold">
              <Cpu className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-xs font-bold text-on-surface block">NestJS Core API</span>
              <span className="text-[10px] text-on-surface-muted block">Port 4000 Daemon</span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-jade-tint text-jade-text">
            HEALTHY
          </span>
        </div>

        <div className="bg-surface-elevated p-4 rounded-md border border-outline flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-saffron-tint text-saffron-text flex items-center justify-center font-bold">
              <Activity className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="text-xs font-bold text-on-surface block">Stripe USD / ACH</span>
              <span className="text-[10px] text-on-surface-muted block">Payment Gateway Rails</span>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-jade-tint text-jade-text">
            READY
          </span>
        </div>
      </div>

      <CircuitBreakersControl />
      <PlatformFeeSetting />
    </div>
  );
}
