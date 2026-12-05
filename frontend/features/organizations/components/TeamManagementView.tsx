'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { OrgRole } from '@/types/user';
import { organizationsApi } from '../api/organizationsApi';
import { useOrganizationWorkspace } from '../hooks/useOrganizationWorkspace';
import { CreateOrganizationPrompt } from './CreateOrganizationPrompt';
import { OrgSettingsNav } from './OrgSettingsNav';

const ROLES: OrgRole[] = ['ORG_OWNER', 'PROCUREMENT_OFFICER', 'FINANCE_APPROVER', 'SALES_MANAGER'];

export function TeamManagementView() {
  const { orgQuery, membersQuery, invalidateAll } = useOrganizationWorkspace();
  const [email, setEmail] = useState('');
  const [orgRole, setOrgRole] = useState<OrgRole>('PROCUREMENT_OFFICER');
  const [approvalLimit, setApprovalLimit] = useState('');
  const [saving, setSaving] = useState(false);

  if (orgQuery.isLoading || membersQuery.isLoading) {
    return (
      <div className="max-w-[1040px] mx-auto flex flex-col gap-6 py-4">
        <div className="h-11 w-full rounded-md bg-surface-secondary animate-pulse" />
        <div className="h-9 w-64 rounded bg-surface-secondary animate-pulse" />
        <div className="h-56 rounded-md bg-surface-secondary border border-outline animate-pulse" />
      </div>
    );
  }

  if (!orgQuery.data) {
    return (
      <div className="max-w-[1040px] mx-auto flex flex-col gap-6">
        <OrgSettingsNav />
        <CreateOrganizationPrompt />
      </div>
    );
  }

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await organizationsApi.inviteMember({
        email: email.trim(),
        orgRole,
        approvalLimit: approvalLimit ? Number(approvalLimit) : undefined,
      });
      toast.success('Team member added to organization.');
      setEmail('');
      setApprovalLimit('');
      invalidateAll();
    } catch {
      toast.error('Invite failed. Ensure the user already has a registered account.');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (memberId: string, nextRole: OrgRole) => {
    try {
      await organizationsApi.updateMember(memberId, { orgRole: nextRole });
      toast.success('Member role updated.');
      invalidateAll();
    } catch {
      toast.error('Cannot change role for sole organization owner.');
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto flex flex-col gap-8">
      <OrgSettingsNav />

      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
          Team &amp; Approval Limits
        </h1>
        <p className="font-body text-body-md text-on-surface-muted">
          Assign procurement officers, finance approvers, and per-PO spending ceilings.
        </p>
      </div>

      {/* Add Colleague Form */}
      <form
        onSubmit={handleInvite}
        className="p-6 rounded-md bg-surface-elevated border border-outline grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="mem-email" className="font-label text-label-md text-on-surface">User Email *</label>
          <input
            id="mem-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="officer@apexapparel.com.bd"
            className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="mem-role" className="font-label text-label-md text-on-surface">Org Role</label>
          <select
            id="mem-role"
            value={orgRole}
            onChange={(e) => setOrgRole(e.target.value as OrgRole)}
            className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="mem-limit" className="font-label text-label-md text-on-surface">
            PO Limit ($ USD, blank = unlimited)
          </label>
          <input
            id="mem-limit"
            type="number"
            value={approvalLimit}
            onChange={(e) => setApprovalLimit(e.target.value)}
            placeholder="25,000"
            className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
          />
        </div>
        <Button type="submit" isLoading={saving} className="h-11">
          Add Member
        </Button>
      </form>

      {/* Member Table */}
      <div className="rounded-md bg-surface-elevated border border-outline overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-outline bg-surface-secondary text-on-surface-muted">
              <th className="p-4"><span className="font-label text-label-sm uppercase">Member</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">Org Role</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">PO Limit</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">Status</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline tabular-nums">
            {(membersQuery.data || []).map((m) => (
              <tr key={m.id}>
                <td className="p-4">
                  <span className="font-title text-title-md text-on-surface">{m.user.email}</span>
                </td>
                <td className="p-4">
                  <select
                    value={m.orgRole}
                    onChange={(e) => handleRoleChange(m.id, e.target.value as OrgRole)}
                    className="rounded-full border border-outline px-3 py-1.5 font-label text-label-md bg-surface-secondary text-on-surface focus:border-primary focus:outline-none cursor-pointer"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </td>
                <td className="p-4 font-title text-title-md text-on-surface">
                  {m.approvalLimit != null ? `$${Number(m.approvalLimit).toLocaleString()}` : 'Unlimited'}
                </td>
                <td className="p-4">
                  <span
                    className={cn(
                      'font-label text-label-md px-2.5 py-0.5 rounded-full',
                      m.isActive ? 'bg-jade-tint text-jade-text' : 'bg-coral-tint text-coral-text'
                    )}
                  >
                    {m.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
