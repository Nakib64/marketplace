import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { resolveAccountType, type OrgMembershipSummary, type User } from '@/types/user';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  activeOrgId: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken?: string, refreshToken?: string) => void;
  setAccessToken: (accessToken: string) => void;
  setActiveOrgId: (orgId: string | null) => void;
  updateUser: (partial: Partial<User>) => void;
  getActiveMembership: () => OrgMembershipSummary | null;
  isKybVerified: () => boolean;
  canApproveOrder: (amount: number) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      activeOrgId: null,
      isAuthenticated: false,

      setAuth: (user, accessToken, refreshToken) => {
        const normalizedUser: User = {
          ...user,
          accountType: resolveAccountType(user),
        };
        set({
          user: normalizedUser,
          accessToken: accessToken || null,
          refreshToken: refreshToken || null,
          activeOrgId:
            user.activeOrganizationId || user.memberships?.[0]?.organizationId || null,
          isAuthenticated: true,
        });
      },

      setAccessToken: (accessToken) => set({ accessToken }),
      setActiveOrgId: (activeOrgId) => set({ activeOrgId }),

      updateUser: (partial) =>
        set((state) => {
          if (!state.user) return { user: null };
          const nextUser = { ...state.user, ...partial };
          nextUser.accountType = resolveAccountType(nextUser);
          return { user: nextUser };
        }),

      getActiveMembership: () => {
        const { user, activeOrgId } = get();
        const memberships = user?.memberships || [];
        return (
          memberships.find((m) => m.organizationId === activeOrgId) ||
          memberships[0] ||
          null
        );
      },

      isKybVerified: () => get().getActiveMembership()?.kybStatus === 'VERIFIED',

      canApproveOrder: (amount: number) => {
        const active = get().getActiveMembership();
        if (!active) return true;
        if (active.orgRole === 'ORG_OWNER' || active.orgRole === 'FINANCE_APPROVER') {
          return true;
        }
        if (active.approvalLimit === null) return true;
        return amount <= active.approvalLimit;
      },

      logout: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          activeOrgId: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'marketplace-auth-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        activeOrgId: state.activeOrgId,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
