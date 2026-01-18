'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TradingMode = 'demo' | 'testnet';

interface TestnetCredentials {
  apiKey: string;
  apiSecret: string;
}

interface TestnetState {
  // Trading mode
  mode: TradingMode;
  setMode: (mode: TradingMode) => void;

  // API credentials
  credentials: TestnetCredentials | null;
  setCredentials: (credentials: TestnetCredentials | null) => void;
  clearCredentials: () => void;

  // Connection status
  isConnected: boolean;
  setConnected: (connected: boolean) => void;

  // Validation
  lastValidated: number | null;
  hasValidCredentials: () => boolean;
}

export const useTestnetStore = create<TestnetState>()(
  persist(
    (set, get) => ({
      // Trading mode
      mode: 'demo',
      setMode: (mode) => {
        if (mode === 'testnet' && !get().credentials) {
          console.warn('Cannot switch to testnet mode without credentials');
          return;
        }
        set({ mode });
      },

      // API credentials
      credentials: null,
      setCredentials: (credentials) => {
        set({
          credentials,
          lastValidated: credentials ? Date.now() : null,
        });
      },
      clearCredentials: () => {
        set({
          credentials: null,
          mode: 'demo',
          isConnected: false,
          lastValidated: null,
        });
      },

      // Connection status
      isConnected: false,
      setConnected: (isConnected) => set({ isConnected }),

      // Validation
      lastValidated: null,
      hasValidCredentials: () => {
        const { credentials } = get();
        return !!(credentials?.apiKey && credentials?.apiSecret);
      },
    }),
    {
      name: 'testnet-storage',
      partialize: (state) => ({
        mode: state.mode,
        credentials: state.credentials,
        lastValidated: state.lastValidated,
      }),
    }
  )
);
