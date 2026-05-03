import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Progress } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      clearAuth: () => set({ user: null, token: null }),
    }),
    {
      name: 'voteiq-auth',
    }
  )
);

interface ProgressState {
  items: Progress[];
  setProgress: (items: Progress[]) => void;
}

export const useProgressStore = create<ProgressState>((set) => ({
  items: [],
  setProgress: (items) => set({ items }),
}));

interface UIState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));
