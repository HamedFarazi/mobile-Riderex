import { create } from 'zustand';
import { authApi } from '@/api/auth.api';
import { registerSessionExpiredHandler } from '@/api/client';
import { AuthResponse, AuthUser } from '@/types/api.types';
import { tokenStorage } from '@/utils/storage';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoggingOut: boolean;
  hydrate: () => Promise<void>;
  setSession: (auth: AuthResponse) => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  registerSessionExpiredHandler(() => {
    set({ user: null, isAuthenticated: false });
  });

  return {
    user: null,
    isAuthenticated: false,
    isHydrated: false,
    isLoggingOut: false,

    hydrate: async () => {
      try {
        const [accessToken, refreshToken] = await Promise.all([
          tokenStorage.getAccessToken(),
          tokenStorage.getRefreshToken(),
        ]);

        if (!accessToken && !refreshToken) {
          set({ user: null, isAuthenticated: false, isHydrated: true });
          return;
        }

        const user = await authApi.getMe();
        set({ user, isAuthenticated: true, isHydrated: true });
      } catch {
        await tokenStorage.clearTokens();
        set({ user: null, isAuthenticated: false, isHydrated: true });
      }
    },

    setSession: async (auth: AuthResponse) => {
      await tokenStorage.setTokens(auth.accessToken, auth.refreshToken);
      let user = auth.user ?? null;

      if (!user) {
        try {
          user = await authApi.getMe();
        } catch {
          user = null;
        }
      }

      set({ user, isAuthenticated: true, isHydrated: true });
    },

    refreshUser: async () => {
      const user = await authApi.getMe();
      set({ user, isAuthenticated: true });
    },

    logout: async () => {
      set({ isLoggingOut: true });
      try {
        const refreshToken = await tokenStorage.getRefreshToken();
        await authApi.logout(refreshToken);
      } catch {
        // Proceed with local logout even if network request fails
      } finally {
        await tokenStorage.clearTokens();
        set({ user: null, isAuthenticated: false, isLoggingOut: false });
      }
    },

    clearSession: () => {
      set({ user: null, isAuthenticated: false });
    },
  };
});
