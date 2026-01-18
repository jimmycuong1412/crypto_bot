import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  BotConfig,
  BotState,
  BotStatus,
  BotType,
  BotLog,
  Position,
  generateBotId,
  defaultBotConfigs,
} from '@/lib/botEngine';

// Helper to create typed log
function createLog(type: BotLog['type'], message: string, data?: Record<string, unknown>): BotLog {
  return { timestamp: Date.now(), type, message, data };
}

interface BotStore {
  bots: Record<string, BotState>;
  activeBotId: string | null;

  // Bot CRUD
  createBot: (name: string, type: BotType, symbol: string, isTestnet: boolean) => string;
  deleteBot: (id: string) => void;
  updateBotConfig: (id: string, params: Record<string, number | string | boolean>) => void;

  // Bot Control
  startBot: (id: string) => void;
  pauseBot: (id: string) => void;
  resumeBot: (id: string) => void;
  stopBot: (id: string) => void;

  // Bot State
  setActiveBotId: (id: string | null) => void;
  addBotLog: (id: string, log: BotLog) => void;
  updateBotPosition: (id: string, position: Position | null) => void;
  updateBotPnL: (id: string, pnl: number) => void;
  incrementTrades: (id: string) => void;
  setBotError: (id: string, error: string | null) => void;

  // Getters
  getBot: (id: string) => BotState | undefined;
  getRunningBots: () => BotState[];
  getBotsBySymbol: (symbol: string) => BotState[];
}

export const useBotStore = create<BotStore>()(
  persist(
    (set, get) => ({
      bots: {},
      activeBotId: null,

      createBot: (name, type, symbol, isTestnet) => {
        const id = generateBotId();
        const config: BotConfig = {
          id,
          name,
          type,
          symbol,
          isTestnet,
          createdAt: Date.now(),
          params: { ...defaultBotConfigs[type] },
        };

        const botState: BotState = {
          config,
          status: 'idle',
          startedAt: null,
          totalTrades: 0,
          totalPnL: 0,
          currentPosition: null,
          logs: [createLog('info', `Bot "${name}" created`)],
          lastError: null,
        };

        set((state) => ({
          bots: { ...state.bots, [id]: botState },
        }));

        return id;
      },

      deleteBot: (id) => {
        set((state) => {
          const { [id]: _deleted, ...rest } = state.bots;
          return {
            bots: rest,
            activeBotId: state.activeBotId === id ? null : state.activeBotId,
          };
        });
      },

      updateBotConfig: (id, params) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot) return state;

          const newLog = createLog('info', 'Configuration updated');
          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                config: {
                  ...bot.config,
                  params: { ...bot.config.params, ...params },
                },
                logs: [newLog, ...bot.logs].slice(0, 100),
              },
            },
          };
        });
      },

      startBot: (id) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot || bot.status === 'running') return state;

          const newLog = createLog('info', `Bot "${bot.config.name}" started`);
          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                status: 'running' as BotStatus,
                startedAt: Date.now(),
                lastError: null,
                logs: [newLog, ...bot.logs].slice(0, 100),
              },
            },
          };
        });
      },

      pauseBot: (id) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot || bot.status !== 'running') return state;

          const newLog = createLog('info', `Bot "${bot.config.name}" paused`);
          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                status: 'paused' as BotStatus,
                logs: [newLog, ...bot.logs].slice(0, 100),
              },
            },
          };
        });
      },

      resumeBot: (id) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot || bot.status !== 'paused') return state;

          const newLog = createLog('info', `Bot "${bot.config.name}" resumed`);
          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                status: 'running' as BotStatus,
                logs: [newLog, ...bot.logs].slice(0, 100),
              },
            },
          };
        });
      },

      stopBot: (id) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot || bot.status === 'stopped' || bot.status === 'idle') return state;

          const newLog = createLog('info', `Bot "${bot.config.name}" stopped`);
          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                status: 'stopped' as BotStatus,
                logs: [newLog, ...bot.logs].slice(0, 100),
              },
            },
          };
        });
      },

      setActiveBotId: (id) => {
        set({ activeBotId: id });
      },

      addBotLog: (id, log) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot) return state;

          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                logs: [log, ...bot.logs].slice(0, 100),
              },
            },
          };
        });
      },

      updateBotPosition: (id, position) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot) return state;

          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                currentPosition: position,
              },
            },
          };
        });
      },

      updateBotPnL: (id, pnl) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot) return state;

          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                totalPnL: bot.totalPnL + pnl,
              },
            },
          };
        });
      },

      incrementTrades: (id) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot) return state;

          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                totalTrades: bot.totalTrades + 1,
              },
            },
          };
        });
      },

      setBotError: (id, error) => {
        set((state) => {
          const bot = state.bots[id];
          if (!bot) return state;

          const newLogs = error
            ? [createLog('error', error), ...bot.logs].slice(0, 100)
            : bot.logs;

          return {
            bots: {
              ...state.bots,
              [id]: {
                ...bot,
                status: error ? ('error' as BotStatus) : bot.status,
                lastError: error,
                logs: newLogs,
              },
            },
          };
        });
      },

      getBot: (id) => get().bots[id],

      getRunningBots: () =>
        Object.values(get().bots).filter((bot) => bot.status === 'running'),

      getBotsBySymbol: (symbol) =>
        Object.values(get().bots).filter((bot) => bot.config.symbol === symbol),
    }),
    {
      name: 'crypto-bot-store',
      partialize: (state) => ({
        bots: state.bots,
        activeBotId: state.activeBotId,
      }),
    }
  )
);
