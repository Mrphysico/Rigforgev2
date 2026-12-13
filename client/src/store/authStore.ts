import { create } from 'zustand';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../api/auth.ts';
import type { LoginInput, RegisterInput, User } from '../types/auth.ts';

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (payload: LoginInput) => Promise<User>;
  register: (payload: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  login: async (payload) => {
    const user = await loginUser(payload);
    set({ user, loading: false });
    return user;
  },

  register: async (payload) => {
    const user = await registerUser(payload);
    set({ user, loading: false });
    return user;
  },

  logout: async () => {
    try {
      await logoutUser();
    } finally {
      set({ user: null });
    }
  },

  checkSession: async () => {
    set({ loading: true });
    try {
      const user = await fetchCurrentUser();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
}));
