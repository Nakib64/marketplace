'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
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

  if (!orgQuery.isLoading && !orgQuery.data) {
    return (
      <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-6">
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
    <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-medium text-[#141413]">Team & Approval Limits</h1>
        <p className="text-xs text-[#63615B] mt-1">Assign procurement officers, finance approvers, and per-PO spending ceilings.</p>
      </div>
      <OrgSettingsNav />

      <form onSubmit={handleInvite} className="rounded-2xl border border-[#141413]/8 bg-white p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <Input label="User Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="colleague@company.com" />
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#141413]">Role</label>
          <select value={orgRole} onChange={(e) => setOrgRole(e.target.value as OrgRole)} className="w-full rounded-xl border border-[#141413]/14 bg-white px-3 py-2.5 text-sm">
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <Input label="PO Limit (৳, blank = unlimited)" type="number" value={approvalLimit} onChange={(e) => setApprovalLimit(e.target.value)} placeholder="e.g. 200000" />
        <Button type="submit" isLoading={saving}>Add Member</Button>
      </form>

      <div className="rounded-2xl border border-[#141413]/8 bg-white divide-y divide-[#141413]/8">
        {(membersQuery.data || []).map((m) => (
          <div key={m.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#141413]">{m.user.email}</p>
              <p className="text-xs text-[#63615B] tabular-figures">
                Limit: {m.approvalLimit != null ? `৳${Number(m.approvalLimit).toLocaleString()}` : 'Unlimited'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={m.isActive ? 'success' : 'danger'}>{m.isActive ? 'ACTIVE' : 'INACTIVE'}</Badge>
              <select
                value={m.orgRole}
                onChange={(e) => handleRoleChange(m.id, e.target.value as OrgRole)}
                className="rounded-full border border-[#141413]/14 px-3 py-1.5 text-xs bg-[#FAF9F6]"
              >
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
