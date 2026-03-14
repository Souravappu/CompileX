import { create } from 'zustand';
import { authService, AuthResponse } from '../services/authService';

interface AuthState {
  user: AuthResponse['user'] | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
  updateUser: (user: AuthResponse['user']) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,

  login: async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    set({ user: response.user, isAuthenticated: true });
  },

  signup: async (name: string, email: string, password: string) => {
    const response = await authService.signup({ name, email, password });
    set({ user: response.user, isAuthenticated: true });
  },

  logout: () => {
    authService.logout();
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: () => {
    const token = authService.getToken();
    set({ isAuthenticated: !!token });
    // TODO: Verify token with backend and get user info
  },

  updateUser: (user: AuthResponse['user']) => {
    set({ user });
  },
}));

