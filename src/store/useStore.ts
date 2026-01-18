'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from '@/i18n';

interface StoreState {
  // Language
  language: Language;
  setLanguage: (lang: Language) => void;

  // Active symbol
  activeSymbol: string;
  setActiveSymbol: (symbol: string) => void;

  // Sidebar state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      // Language
      language: 'en',
      setLanguage: (language) => set({ language }),

      // Active symbol
      activeSymbol: 'BTCUSDT',
      setActiveSymbol: (activeSymbol) => set({ activeSymbol }),

      // Sidebar state
      sidebarOpen: true,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    }),
    {
      name: 'crypto-bot-store',
      partialize: (state) => ({
        language: state.language,
        activeSymbol: state.activeSymbol,
      }),
    }
  )
);
