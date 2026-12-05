'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/useAuthStore';
import { organizationsApi } from '../api/organizationsApi';

export function useOrganizationWorkspace() {
  const qc = useQueryClient();
  const setActiveOrgId = useAuthStore((s) => s.setActiveOrgId);

  const orgQuery = useQuery({
    queryKey: ['organization', 'me'],
    queryFn: organizationsApi.getCurrent,
    retry: false,
  });

  const membersQuery = useQuery({
    queryKey: ['organization', 'members'],
    queryFn: organizationsApi.listMembers,
    enabled: orgQuery.isSuccess,
  });

  const kybQuery = useQuery({
    queryKey: ['organization', 'kyb'],
    queryFn: organizationsApi.listKybDocuments,
    enabled: orgQuery.isSuccess,
  });

  const bankQuery = useQuery({
    queryKey: ['organization', 'bank-accounts'],
    queryFn: organizationsApi.listBankAccounts,
    enabled: orgQuery.isSuccess,
  });

  const invalidateAll = () => qc.invalidateQueries({ queryKey: ['organization'] });

  const createOrgMutation = useMutation({
    mutationFn: organizationsApi.create,
    onSuccess: (org) => {
      setActiveOrgId(org.id);
      toast.success('Organization workspace created.');
      invalidateAll();
    },
    onError: () => toast.error('Could not create organization.'),
  });

  const updateOrgMutation = useMutation({
    mutationFn: organizationsApi.update,
    onSuccess: () => {
      toast.success('Organization details saved.');
      invalidateAll();
    },
    onError: () => toast.error('Failed to update organization profile.'),
  });

  return {
    orgQuery,
    membersQuery,
    kybQuery,
    bankQuery,
    invalidateAll,
    createOrgMutation,
    updateOrgMutation,
  };
}
