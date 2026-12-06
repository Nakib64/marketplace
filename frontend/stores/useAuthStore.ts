import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { resolveAccountTypeFromSession } from '@/lib/auth/decodeTokenClaims';
import { resolveAccountType, type AccountType, type OrgMembershipSummary, type User } from '@/types/user';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  activeOrgId: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken?: string, refreshToken?: string) => void;
  syncSessionUser: (user: User, tokens?: { accessToken?: string; refreshToken?: string }) => void;
  setAccessToken: (accessToken: string) => void;
  setActiveOrgId: (orgId: string | null) => void;
  updateUser: (partial: Partial<User>) => void;
  getAccountType: () => AccountType;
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
        const nextAccess = accessToken ?? get().accessToken ?? null;
        const nextRefresh = refreshToken ?? get().refreshToken ?? null;
        const accountType = resolveAccountTypeFromSession({
          accessToken: nextAccess,
          refreshToken: nextRefresh,
          user,
        });
        const normalizedUser: User = {
          ...user,
          accountType,
        };
        set({
          user: normalizedUser,
          accessToken: nextAccess,
          refreshToken: nextRefresh,
          activeOrgId:
            user.activeOrganizationId || user.memberships?.[0]?.organizationId || null,
          isAuthenticated: true,
        });
      },

      syncSessionUser: (user, tokens) =>
        set((state) => {
          const nextAccess = tokens?.accessToken ?? state.accessToken ?? null;
          const nextRefresh = tokens?.refreshToken ?? state.refreshToken ?? null;
          const mergedUser: User = {
            ...(state.user || ({} as User)),
            ...user,
          };
          mergedUser.accountType = resolveAccountTypeFromSession({
            accessToken: nextAccess,
            refreshToken: nextRefresh,
            user: mergedUser,
          });
          return {
            user: mergedUser,
            accessToken: nextAccess,
            refreshToken: nextRefresh,
            activeOrgId:
              mergedUser.activeOrganizationId ||
              state.activeOrgId ||
              mergedUser.memberships?.[0]?.organizationId ||
              null,
            isAuthenticated: true,
          };
        }),

      setAccessToken: (accessToken) => set({ accessToken }),
      setActiveOrgId: (activeOrgId) => set({ activeOrgId }),

      updateUser: (partial) =>
        set((state) => {
          if (!state.user) {
            if (!partial.id || !partial.email) return { user: null };
            const hydrated = partial as User;
            return {
              user: {
                ...hydrated,
                accountType: resolveAccountTypeFromSession({
                  accessToken: state.accessToken,
                  refreshToken: state.refreshToken,
                  user: hydrated,
                }),
              },
              activeOrgId:
                hydrated.activeOrganizationId ||
                hydrated.memberships?.[0]?.organizationId ||
                null,
              isAuthenticated: true,
            };
          }
          const nextUser = { ...state.user, ...partial };
          nextUser.accountType = resolveAccountType(nextUser);
          return {
            user: nextUser,
            activeOrgId:
              nextUser.activeOrganizationId ||
              state.activeOrgId ||
              nextUser.memberships?.[0]?.organizationId ||
              null,
          };
        }),

      getAccountType: () => {
        const { accessToken, refreshToken, user } = get();
        return resolveAccountTypeFromSession({ accessToken, refreshToken, user });
      },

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
