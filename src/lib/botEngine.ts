// Bot Trading Engine

import { OHLCData } from './indicators';

// Bot Types
export type BotType = 'dca' | 'grid' | 'rsi' | 'macd' | 'custom';
export type BotStatus = 'idle' | 'running' | 'paused' | 'stopped' | 'error';

// ============================================
// VISUAL STRATEGY BUILDER TYPES
// ============================================

export type IndicatorType = 'RSI' | 'MACD' | 'EMA' | 'SMA' | 'BOLLINGER' | 'PRICE' | 'VOLUME';
export type ComparisonOperator = '>' | '<' | '>=' | '<=' | '==' | 'crosses_above' | 'crosses_below';
export type LogicalOperator = 'AND' | 'OR';

export interface ConditionNode {
  id: string;
  type: 'condition' | 'group';
  indicator?: IndicatorType;
  indicatorParams?: Record<string, number>;
  operator?: ComparisonOperator;
  compareValue?: number | 'indicator';
  compareIndicator?: IndicatorType;
  compareIndicatorParams?: Record<string, number>;
  logicalOperator?: LogicalOperator;
  children?: ConditionNode[];
}

export interface StrategyRule {
  id: string;
  name: string;
  action: 'buy' | 'sell' | 'close_long' | 'close_short';
  conditions: ConditionNode;
  positionSizePercent: number;
  enabled: boolean;
}

export interface CustomStrategy {
  id: string;
  name: string;
  description: string;
  entryRules: StrategyRule[];
  exitRules: StrategyRule[];
  riskManagement: RiskManagement;
  timeframes: string[];
  symbols: string[];
}

// ============================================
// RISK MANAGEMENT
// ============================================

export interface RiskManagement {
  // Position sizing
  maxPositionSize: number; // Percentage of portfolio
  maxOpenPositions: number;
  positionSizing: 'fixed' | 'kelly' | 'volatility_adjusted';

  // Stop losses
  stopLossEnabled: boolean;
  stopLossPercent: number;
  trailingStopEnabled: boolean;
  trailingStopPercent: number;
  trailingStopActivation: number; // Profit % to activate trailing stop

  // Take profits
  takeProfitEnabled: boolean;
  takeProfitPercent: number;
  partialTakeProfits: PartialTakeProfit[];

  // Daily limits
  maxDailyLoss: number; // Percentage
  maxDailyTrades: number;
  maxDailyDrawdown: number;

  // Cooldowns
  cooldownAfterLoss: number; // Minutes
  cooldownAfterWin: number; // Minutes

  // Correlation limits
  maxCorrelatedPositions: number;
  correlationThreshold: number;
}

export interface PartialTakeProfit {
  targetPercent: number;
  closePercent: number; // Percentage of position to close
}

// ============================================
// BOT TEMPLATES
// ============================================

export interface BotTemplate {
  id: string;
  name: string;
  description: string;
  category: 'beginner' | 'intermediate' | 'advanced' | 'aggressive';
  type: BotType;
  defaultParams: Record<string, number | string | boolean>;
  riskManagement: RiskManagement;
  recommendedSymbols: string[];
  expectedWinRate: number;
  backtestSharpe?: number;
  tags: string[];
}

// ============================================
// PERFORMANCE TRACKING
// ============================================

export interface BotPerformanceMetrics {
  // Trade statistics
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  largestWin: number;
  largestLoss: number;

  // Profit metrics
  totalPnL: number;
  realizedPnL: number;
  unrealizedPnL: number;
  grossProfit: number;
  grossLoss: number;
  profitFactor: number;

  // Risk metrics
  maxDrawdown: number;
  maxDrawdownPercent: number;
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;

  // Time metrics
  avgTradeDuration: number; // Minutes
  avgHoldingPeriod: number;
  profitableDays: number;
  losingDays: number;

  // Streak metrics
  currentStreak: number;
  maxWinStreak: number;
  maxLoseStreak: number;

  // Equity curve
  equityCurve: EquityPoint[];
  dailyReturns: DailyReturn[];
}

export interface EquityPoint {
  timestamp: number;
  equity: number;
  drawdown: number;
  trades: number;
}

export interface DailyReturn {
  date: string;
  return: number;
  trades: number;
  pnl: number;
}

export interface TradeRecord {
  id: string;
  botId: string;
  symbol: string;
  side: 'buy' | 'sell';
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  entryTime: number;
  exitTime?: number;
  pnl?: number;
  pnlPercent?: number;
  fees: number;
  status: 'open' | 'closed' | 'cancelled';
  exitReason?: 'take_profit' | 'stop_loss' | 'trailing_stop' | 'signal' | 'manual';
}

// ============================================
// NOTIFICATION TYPES
// ============================================

export type NotificationType = 'trade' | 'error' | 'warning' | 'info' | 'milestone';

export interface BotNotification {
  id: string;
  botId: string;
  botName: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  data?: Record<string, unknown>;
}

export interface BotConfig {
  id: string;
  name: string;
  type: BotType;
  symbol: string;
  isTestnet: boolean;
  createdAt: number;
  params: Record<string, number | string | boolean>;
}

export interface BotState {
  config: BotConfig;
  status: BotStatus;
  startedAt: number | null;
  totalTrades: number;
  totalPnL: number;
  currentPosition: Position | null;
  logs: BotLog[];
  lastError: string | null;
}

export interface Position {
  side: 'long' | 'short';
  entryPrice: number;
  quantity: number;
  entryTime: number;
}

export interface BotLog {
  timestamp: number;
  type: 'info' | 'trade' | 'warning' | 'error';
  message: string;
  data?: Record<string, unknown>;
}

export interface TradeSignal {
  action: 'buy' | 'sell' | 'hold';
  quantity?: number;
  price?: number;
  reason: string;
}

// DCA Strategy Configuration
export interface DCAConfig {
  investmentAmount: number; // Amount per purchase
  frequency: 'hourly' | 'daily' | 'weekly' | 'monthly';
  maxInvestment: number; // Total max investment
  buyOnDip: boolean; // Buy extra on dips
  dipThreshold: number; // Percentage drop to trigger extra buy
}

// Grid Trading Configuration
export interface GridConfig {
  upperPrice: number;
  lowerPrice: number;
  gridLevels: number;
  amountPerGrid: number;
  takeProfit: number; // Percentage
  stopLoss: number; // Percentage
}

// RSI Strategy Configuration
export interface RSIBotConfig {
  period: number;
  oversold: number;
  overbought: number;
  positionSize: number; // Percentage of balance
}

// MACD Strategy Configuration
export interface MACDBotConfig {
  fastPeriod: number;
  slowPeriod: number;
  signalPeriod: number;
  positionSize: number;
}

// Default configurations
export const defaultBotConfigs: Record<BotType, Record<string, number | string | boolean>> = {
  dca: {
    investmentAmount: 100,
    frequency: 'daily',
    maxInvestment: 10000,
    buyOnDip: true,
    dipThreshold: 5,
  },
  grid: {
    upperPrice: 0,
    lowerPrice: 0,
    gridLevels: 10,
    amountPerGrid: 100,
    takeProfit: 1,
    stopLoss: 5,
  },
  rsi: {
    period: 14,
    oversold: 30,
    overbought: 70,
    positionSize: 50,
  },
  macd: {
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9,
    positionSize: 50,
  },
  custom: {
    positionSize: 50,
    useCustomStrategy: true,
  },
};

export const botDescriptions: Record<BotType, { name: string; description: string; risk: 'low' | 'medium' | 'high' }> = {
  dca: {
    name: 'DCA Bot',
    description: 'Dollar Cost Averaging - Automatically buy fixed amounts at regular intervals to reduce impact of volatility.',
    risk: 'low',
  },
  grid: {
    name: 'Grid Trading Bot',
    description: 'Place buy and sell orders at preset intervals within a price range to profit from market oscillations.',
    risk: 'medium',
  },
  rsi: {
    name: 'RSI Bot',
    description: 'Trade based on RSI indicator - buy when oversold, sell when overbought.',
    risk: 'medium',
  },
  macd: {
    name: 'MACD Bot',
    description: 'Trade based on MACD crossovers - buy on bullish crossover, sell on bearish crossover.',
    risk: 'high',
  },
  custom: {
    name: 'Custom Strategy Bot',
    description: 'Build your own strategy using the visual strategy builder with custom indicators and rules.',
    risk: 'medium',
  },
};

// Bot Engine Class
export class BotEngine {
  private state: BotState;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(config: BotConfig) {
    this.state = {
      config,
      status: 'idle',
      startedAt: null,
      totalTrades: 0,
      totalPnL: 0,
      currentPosition: null,
      logs: [],
      lastError: null,
    };
  }

  getState(): BotState {
    return { ...this.state };
  }

  private log(type: BotLog['type'], message: string, data?: Record<string, unknown>) {
    this.state.logs.unshift({
      timestamp: Date.now(),
      type,
      message,
      data,
    });

    // Keep only last 100 logs
    if (this.state.logs.length > 100) {
      this.state.logs = this.state.logs.slice(0, 100);
    }
  }

  start(): boolean {
    if (this.state.status === 'running') {
      return false;
    }

    this.state.status = 'running';
    this.state.startedAt = Date.now();
    this.state.lastError = null;
    this.log('info', `Bot "${this.state.config.name}" started`);

    // Start the execution loop based on bot type
    this.startExecutionLoop();

    return true;
  }

  pause(): boolean {
    if (this.state.status !== 'running') {
      return false;
    }

    this.state.status = 'paused';
    this.log('info', `Bot "${this.state.config.name}" paused`);
    this.stopExecutionLoop();

    return true;
  }

  resume(): boolean {
    if (this.state.status !== 'paused') {
      return false;
    }

    this.state.status = 'running';
    this.log('info', `Bot "${this.state.config.name}" resumed`);
    this.startExecutionLoop();

    return true;
  }

  stop(): boolean {
    if (this.state.status === 'stopped' || this.state.status === 'idle') {
      return false;
    }

    this.state.status = 'stopped';
    this.log('info', `Bot "${this.state.config.name}" stopped`);
    this.stopExecutionLoop();

    return true;
  }

  private startExecutionLoop() {
    // Different intervals based on bot type
    const intervals: Record<BotType, number> = {
      dca: 60000, // Check every minute (actual execution based on frequency setting)
      grid: 5000, // Check every 5 seconds
      rsi: 60000, // Check every minute
      macd: 60000, // Check every minute
      custom: 30000, // Check every 30 seconds for custom strategies
    };

    const interval = intervals[this.state.config.type];

    this.intervalId = setInterval(() => {
      this.execute();
    }, interval);

    // Execute immediately
    this.execute();
  }

  private stopExecutionLoop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private async execute() {
    if (this.state.status !== 'running') {
      return;
    }

    try {
      switch (this.state.config.type) {
        case 'dca':
          await this.executeDCA();
          break;
        case 'grid':
          await this.executeGrid();
          break;
        case 'rsi':
          await this.executeRSI();
          break;
        case 'macd':
          await this.executeMACD();
          break;
      }
    } catch (error) {
      this.state.lastError = error instanceof Error ? error.message : 'Unknown error';
      this.state.status = 'error';
      this.log('error', `Bot error: ${this.state.lastError}`);
    }
  }

  private async executeDCA() {
    const params = this.state.config.params as unknown as DCAConfig;
    const now = Date.now();

    // Check if it's time to buy based on frequency
    const lastBuyLog = this.state.logs.find(
      (log) => log.type === 'trade' && log.data?.action === 'buy'
    );

    const intervals: Record<string, number> = {
      hourly: 3600000,
      daily: 86400000,
      weekly: 604800000,
      monthly: 2592000000,
    };

    const interval = intervals[params.frequency] || intervals.daily;
    const shouldBuy = !lastBuyLog || now - lastBuyLog.timestamp >= interval;

    if (shouldBuy) {
      // In demo mode, simulate the buy
      this.log('trade', `DCA Buy: $${params.investmentAmount} of ${this.state.config.symbol}`, {
        action: 'buy',
        amount: params.investmentAmount,
        symbol: this.state.config.symbol,
      });
      this.state.totalTrades++;
    }
  }

  private async executeGrid() {
    const params = this.state.config.params as unknown as GridConfig;

    // Calculate grid levels
    const priceRange = params.upperPrice - params.lowerPrice;
    const gridSize = priceRange / params.gridLevels;

    // In demo mode, just log the grid setup
    this.log('info', `Grid active: ${params.gridLevels} levels from $${params.lowerPrice} to $${params.upperPrice}`);
  }

  private async executeRSI() {
    // RSI-based trading would fetch current RSI and make decisions
    // In demo mode, we simulate this
    this.log('info', `RSI check for ${this.state.config.symbol}`);
  }

  private async executeMACD() {
    // MACD-based trading would fetch current MACD and make decisions
    // In demo mode, we simulate this
    this.log('info', `MACD check for ${this.state.config.symbol}`);
  }

  // Simulate a trade (for demo purposes)
  simulateTrade(action: 'buy' | 'sell', price: number, quantity: number) {
    if (action === 'buy') {
      this.state.currentPosition = {
        side: 'long',
        entryPrice: price,
        quantity,
        entryTime: Date.now(),
      };
      this.log('trade', `Bought ${quantity} ${this.state.config.symbol} at $${price}`, {
        action: 'buy',
        price,
        quantity,
      });
    } else if (action === 'sell' && this.state.currentPosition) {
      const pnl = (price - this.state.currentPosition.entryPrice) * this.state.currentPosition.quantity;
      this.state.totalPnL += pnl;
      this.log('trade', `Sold ${this.state.currentPosition.quantity} ${this.state.config.symbol} at $${price} (PnL: $${pnl.toFixed(2)})`, {
        action: 'sell',
        price,
        quantity: this.state.currentPosition.quantity,
        pnl,
      });
      this.state.currentPosition = null;
    }
    this.state.totalTrades++;
  }

  updateConfig(params: Record<string, number | string | boolean>) {
    this.state.config.params = { ...this.state.config.params, ...params };
    this.log('info', 'Bot configuration updated');
  }
}

// Generate unique bot ID
export function generateBotId(): string {
  return `bot_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Format bot runtime
export function formatRuntime(startedAt: number | null): string {
  if (!startedAt) return '—';

  const diff = Date.now() - startedAt;
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

// ============================================
// DEFAULT RISK MANAGEMENT
// ============================================

export const defaultRiskManagement: RiskManagement = {
  maxPositionSize: 25,
  maxOpenPositions: 3,
  positionSizing: 'fixed',
  stopLossEnabled: true,
  stopLossPercent: 3,
  trailingStopEnabled: false,
  trailingStopPercent: 2,
  trailingStopActivation: 5,
  takeProfitEnabled: true,
  takeProfitPercent: 6,
  partialTakeProfits: [
    { targetPercent: 3, closePercent: 33 },
    { targetPercent: 5, closePercent: 33 },
  ],
  maxDailyLoss: 5,
  maxDailyTrades: 10,
  maxDailyDrawdown: 8,
  cooldownAfterLoss: 15,
  cooldownAfterWin: 0,
  maxCorrelatedPositions: 2,
  correlationThreshold: 0.7,
};

// ============================================
// BOT TEMPLATES LIBRARY
// ============================================

export const botTemplates: BotTemplate[] = [
  {
    id: 'conservative-dca',
    name: 'Conservative DCA',
    description: 'Safe dollar-cost averaging with small regular purchases. Ideal for beginners building long-term positions.',
    category: 'beginner',
    type: 'dca',
    defaultParams: {
      investmentAmount: 50,
      frequency: 'weekly',
      maxInvestment: 5000,
      buyOnDip: false,
      dipThreshold: 10,
    },
    riskManagement: {
      ...defaultRiskManagement,
      maxPositionSize: 100, // DCA can use full allocation
      stopLossEnabled: false, // DCA doesn't use stop loss
      takeProfitEnabled: false,
    },
    recommendedSymbols: ['BTCUSDT', 'ETHUSDT'],
    expectedWinRate: 65,
    backtestSharpe: 0.8,
    tags: ['beginner', 'low-risk', 'long-term', 'passive'],
  },
  {
    id: 'smart-dca',
    name: 'Smart DCA with Dip Buying',
    description: 'Enhanced DCA that buys extra during market dips. Slightly higher risk for better average entry.',
    category: 'intermediate',
    type: 'dca',
    defaultParams: {
      investmentAmount: 100,
      frequency: 'daily',
      maxInvestment: 10000,
      buyOnDip: true,
      dipThreshold: 5,
    },
    riskManagement: {
      ...defaultRiskManagement,
      maxPositionSize: 100,
      stopLossEnabled: false,
      takeProfitEnabled: false,
      maxDailyTrades: 5,
    },
    recommendedSymbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'],
    expectedWinRate: 70,
    backtestSharpe: 1.1,
    tags: ['intermediate', 'medium-risk', 'dip-buying'],
  },
  {
    id: 'grid-range',
    name: 'Range Grid Trading',
    description: 'Profit from price oscillations within a range. Set upper/lower bounds and let the bot trade the levels.',
    category: 'intermediate',
    type: 'grid',
    defaultParams: {
      upperPrice: 0, // User must set
      lowerPrice: 0, // User must set
      gridLevels: 10,
      amountPerGrid: 100,
      takeProfit: 1.5,
      stopLoss: 5,
    },
    riskManagement: {
      ...defaultRiskManagement,
      maxPositionSize: 50,
      stopLossEnabled: true,
      stopLossPercent: 5,
      trailingStopEnabled: false,
      maxDailyTrades: 50,
    },
    recommendedSymbols: ['BTCUSDT', 'ETHUSDT'],
    expectedWinRate: 75,
    backtestSharpe: 1.3,
    tags: ['intermediate', 'range-trading', 'high-frequency'],
  },
  {
    id: 'aggressive-grid',
    name: 'Aggressive Grid Bot',
    description: 'Tighter grids for volatile markets. Higher frequency trading with smaller profit targets.',
    category: 'aggressive',
    type: 'grid',
    defaultParams: {
      upperPrice: 0,
      lowerPrice: 0,
      gridLevels: 20,
      amountPerGrid: 50,
      takeProfit: 0.5,
      stopLoss: 3,
    },
    riskManagement: {
      ...defaultRiskManagement,
      maxPositionSize: 30,
      stopLossEnabled: true,
      stopLossPercent: 3,
      maxDailyTrades: 100,
      maxDailyLoss: 8,
    },
    recommendedSymbols: ['SOLUSDT', 'DOGEUSDT', 'XRPUSDT'],
    expectedWinRate: 80,
    backtestSharpe: 1.0,
    tags: ['aggressive', 'high-frequency', 'volatile-markets'],
  },
  {
    id: 'rsi-reversal',
    name: 'RSI Mean Reversion',
    description: 'Buy oversold conditions, sell overbought. Classic mean reversion strategy using RSI.',
    category: 'intermediate',
    type: 'rsi',
    defaultParams: {
      period: 14,
      oversold: 30,
      overbought: 70,
      positionSize: 50,
    },
    riskManagement: {
      ...defaultRiskManagement,
      maxPositionSize: 50,
      stopLossEnabled: true,
      stopLossPercent: 4,
      takeProfitEnabled: true,
      takeProfitPercent: 8,
    },
    recommendedSymbols: ['BTCUSDT', 'ETHUSDT', 'BNBUSDT'],
    expectedWinRate: 55,
    backtestSharpe: 0.9,
    tags: ['intermediate', 'mean-reversion', 'momentum'],
  },
  {
    id: 'rsi-extreme',
    name: 'RSI Extreme Scalper',
    description: 'Catch extreme oversold/overbought levels for quick scalps. Higher win rate, smaller gains.',
    category: 'advanced',
    type: 'rsi',
    defaultParams: {
      period: 7,
      oversold: 20,
      overbought: 80,
      positionSize: 30,
    },
    riskManagement: {
      ...defaultRiskManagement,
      maxPositionSize: 30,
      stopLossEnabled: true,
      stopLossPercent: 2,
      takeProfitEnabled: true,
      takeProfitPercent: 3,
      trailingStopEnabled: true,
      trailingStopPercent: 1,
      trailingStopActivation: 2,
    },
    recommendedSymbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'],
    expectedWinRate: 65,
    backtestSharpe: 1.2,
    tags: ['advanced', 'scalping', 'high-frequency'],
  },
  {
    id: 'macd-trend',
    name: 'MACD Trend Follower',
    description: 'Follow trends using MACD crossovers. Good for catching sustained moves.',
    category: 'intermediate',
    type: 'macd',
    defaultParams: {
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
      positionSize: 50,
    },
    riskManagement: {
      ...defaultRiskManagement,
      maxPositionSize: 50,
      stopLossEnabled: true,
      stopLossPercent: 5,
      trailingStopEnabled: true,
      trailingStopPercent: 3,
      trailingStopActivation: 8,
    },
    recommendedSymbols: ['BTCUSDT', 'ETHUSDT'],
    expectedWinRate: 45,
    backtestSharpe: 1.0,
    tags: ['intermediate', 'trend-following', 'momentum'],
  },
  {
    id: 'macd-momentum',
    name: 'MACD Momentum Scalper',
    description: 'Quick entries on MACD momentum shifts. Faster parameters for shorter-term trades.',
    category: 'advanced',
    type: 'macd',
    defaultParams: {
      fastPeriod: 8,
      slowPeriod: 17,
      signalPeriod: 9,
      positionSize: 40,
    },
    riskManagement: {
      ...defaultRiskManagement,
      maxPositionSize: 40,
      stopLossEnabled: true,
      stopLossPercent: 2,
      takeProfitEnabled: true,
      takeProfitPercent: 4,
      maxDailyTrades: 15,
    },
    recommendedSymbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT'],
    expectedWinRate: 50,
    backtestSharpe: 1.1,
    tags: ['advanced', 'scalping', 'momentum'],
  },
];

// ============================================
// PERFORMANCE CALCULATIONS
// ============================================

export function calculatePerformanceMetrics(
  trades: TradeRecord[],
  initialCapital: number
): BotPerformanceMetrics {
  const closedTrades = trades.filter((t) => t.status === 'closed');

  if (closedTrades.length === 0) {
    return createEmptyMetrics();
  }

  // Basic trade stats
  const winningTrades = closedTrades.filter((t) => (t.pnl || 0) > 0);
  const losingTrades = closedTrades.filter((t) => (t.pnl || 0) < 0);

  const grossProfit = winningTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);
  const grossLoss = Math.abs(losingTrades.reduce((sum, t) => sum + (t.pnl || 0), 0));
  const totalPnL = grossProfit - grossLoss;

  const avgWin = winningTrades.length > 0 ? grossProfit / winningTrades.length : 0;
  const avgLoss = losingTrades.length > 0 ? grossLoss / losingTrades.length : 0;

  const largestWin = Math.max(0, ...winningTrades.map((t) => t.pnl || 0));
  const largestLoss = Math.abs(Math.min(0, ...losingTrades.map((t) => t.pnl || 0)));

  // Streaks
  const { currentStreak, maxWinStreak, maxLoseStreak } = calculateStreaks(closedTrades);

  // Equity curve
  const equityCurve = calculateEquityCurve(closedTrades, initialCapital);

  // Max drawdown
  const { maxDrawdown, maxDrawdownPercent } = calculateMaxDrawdown(equityCurve);

  // Daily returns
  const dailyReturns = calculateDailyReturns(closedTrades);

  // Sharpe & Sortino
  const { sharpeRatio, sortinoRatio } = calculateRatios(dailyReturns);

  // Avg trade duration
  const durations = closedTrades
    .filter((t) => t.exitTime && t.entryTime)
    .map((t) => (t.exitTime! - t.entryTime) / 60000); // Minutes
  const avgTradeDuration = durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;

  // Profitable days
  const profitableDays = dailyReturns.filter((d) => d.pnl > 0).length;
  const losingDays = dailyReturns.filter((d) => d.pnl < 0).length;

  return {
    totalTrades: closedTrades.length,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    winRate: (winningTrades.length / closedTrades.length) * 100,
    avgWin,
    avgLoss,
    largestWin,
    largestLoss,
    totalPnL,
    realizedPnL: totalPnL,
    unrealizedPnL: 0, // Would need open positions
    grossProfit,
    grossLoss,
    profitFactor: grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0,
    maxDrawdown,
    maxDrawdownPercent,
    sharpeRatio,
    sortinoRatio,
    calmarRatio: maxDrawdownPercent > 0 ? (totalPnL / initialCapital * 100) / maxDrawdownPercent : 0,
    avgTradeDuration,
    avgHoldingPeriod: avgTradeDuration / 60, // Hours
    profitableDays,
    losingDays,
    currentStreak,
    maxWinStreak,
    maxLoseStreak,
    equityCurve,
    dailyReturns,
  };
}

function createEmptyMetrics(): BotPerformanceMetrics {
  return {
    totalTrades: 0,
    winningTrades: 0,
    losingTrades: 0,
    winRate: 0,
    avgWin: 0,
    avgLoss: 0,
    largestWin: 0,
    largestLoss: 0,
    totalPnL: 0,
    realizedPnL: 0,
    unrealizedPnL: 0,
    grossProfit: 0,
    grossLoss: 0,
    profitFactor: 0,
    maxDrawdown: 0,
    maxDrawdownPercent: 0,
    sharpeRatio: 0,
    sortinoRatio: 0,
    calmarRatio: 0,
    avgTradeDuration: 0,
    avgHoldingPeriod: 0,
    profitableDays: 0,
    losingDays: 0,
    currentStreak: 0,
    maxWinStreak: 0,
    maxLoseStreak: 0,
    equityCurve: [],
    dailyReturns: [],
  };
}

function calculateStreaks(trades: TradeRecord[]): {
  currentStreak: number;
  maxWinStreak: number;
  maxLoseStreak: number;
} {
  let currentStreak = 0;
  let maxWinStreak = 0;
  let maxLoseStreak = 0;
  let winStreak = 0;
  let loseStreak = 0;

  for (const trade of trades) {
    if ((trade.pnl || 0) > 0) {
      winStreak++;
      loseStreak = 0;
      maxWinStreak = Math.max(maxWinStreak, winStreak);
      currentStreak = winStreak;
    } else if ((trade.pnl || 0) < 0) {
      loseStreak++;
      winStreak = 0;
      maxLoseStreak = Math.max(maxLoseStreak, loseStreak);
      currentStreak = -loseStreak;
    }
  }

  return { currentStreak, maxWinStreak, maxLoseStreak };
}

function calculateEquityCurve(trades: TradeRecord[], initialCapital: number): EquityPoint[] {
  const curve: EquityPoint[] = [{ timestamp: trades[0]?.entryTime || Date.now(), equity: initialCapital, drawdown: 0, trades: 0 }];

  let equity = initialCapital;
  let peak = initialCapital;

  for (let i = 0; i < trades.length; i++) {
    equity += trades[i].pnl || 0;
    peak = Math.max(peak, equity);
    const drawdown = ((peak - equity) / peak) * 100;

    curve.push({
      timestamp: trades[i].exitTime || trades[i].entryTime,
      equity,
      drawdown,
      trades: i + 1,
    });
  }

  return curve;
}

function calculateMaxDrawdown(equityCurve: EquityPoint[]): { maxDrawdown: number; maxDrawdownPercent: number } {
  let maxDrawdown = 0;
  let maxDrawdownPercent = 0;
  let peak = equityCurve[0]?.equity || 0;

  for (const point of equityCurve) {
    peak = Math.max(peak, point.equity);
    const drawdown = peak - point.equity;
    const drawdownPercent = peak > 0 ? (drawdown / peak) * 100 : 0;

    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
      maxDrawdownPercent = drawdownPercent;
    }
  }

  return { maxDrawdown, maxDrawdownPercent };
}

function calculateDailyReturns(trades: TradeRecord[]): DailyReturn[] {
  const dailyMap = new Map<string, { pnl: number; trades: number }>();

  for (const trade of trades) {
    const date = new Date(trade.exitTime || trade.entryTime).toISOString().split('T')[0];
    const existing = dailyMap.get(date) || { pnl: 0, trades: 0 };
    dailyMap.set(date, {
      pnl: existing.pnl + (trade.pnl || 0),
      trades: existing.trades + 1,
    });
  }

  return Array.from(dailyMap.entries())
    .map(([date, data]) => ({
      date,
      return: data.pnl,
      trades: data.trades,
      pnl: data.pnl,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function calculateRatios(dailyReturns: DailyReturn[]): { sharpeRatio: number; sortinoRatio: number } {
  if (dailyReturns.length < 2) return { sharpeRatio: 0, sortinoRatio: 0 };

  const returns = dailyReturns.map((d) => d.return);
  const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;

  // Standard deviation
  const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
  const stdDev = Math.sqrt(variance);

  // Downside deviation (for Sortino)
  const negativeReturns = returns.filter((r) => r < 0);
  const downsideVariance = negativeReturns.length > 0
    ? negativeReturns.reduce((sum, r) => sum + Math.pow(r, 2), 0) / negativeReturns.length
    : 0;
  const downsideDev = Math.sqrt(downsideVariance);

  // Annualized (assuming 252 trading days)
  const sharpeRatio = stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0;
  const sortinoRatio = downsideDev > 0 ? (avgReturn / downsideDev) * Math.sqrt(252) : 0;

  return { sharpeRatio, sortinoRatio };
}

// ============================================
// NOTIFICATION HELPERS
// ============================================

export function createNotification(
  botId: string,
  botName: string,
  type: NotificationType,
  title: string,
  message: string,
  data?: Record<string, unknown>
): BotNotification {
  return {
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    botId,
    botName,
    type,
    title,
    message,
    timestamp: Date.now(),
    read: false,
    data,
  };
}

export function generateTradeNotification(
  bot: BotState,
  action: 'buy' | 'sell',
  price: number,
  quantity: number,
  pnl?: number
): BotNotification {
  const title = action === 'buy' ? '🟢 Buy Order Executed' : '🔴 Sell Order Executed';
  const message = action === 'buy'
    ? `Bought ${quantity} ${bot.config.symbol} at $${price.toFixed(2)}`
    : `Sold ${quantity} ${bot.config.symbol} at $${price.toFixed(2)}${pnl !== undefined ? ` (P&L: $${pnl.toFixed(2)})` : ''}`;

  return createNotification(bot.config.id, bot.config.name, 'trade', title, message, {
    action,
    price,
    quantity,
    pnl,
    symbol: bot.config.symbol,
  });
}

// ============================================
// STRATEGY BUILDER HELPERS
// ============================================

export function createConditionNode(
  indicator: IndicatorType,
  operator: ComparisonOperator,
  value: number,
  params?: Record<string, number>
): ConditionNode {
  return {
    id: `cond_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    type: 'condition',
    indicator,
    indicatorParams: params || getDefaultIndicatorParams(indicator),
    operator,
    compareValue: value,
  };
}

export function createConditionGroup(
  logicalOperator: LogicalOperator,
  children: ConditionNode[]
): ConditionNode {
  return {
    id: `group_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    type: 'group',
    logicalOperator,
    children,
  };
}

export function getDefaultIndicatorParams(indicator: IndicatorType): Record<string, number> {
  switch (indicator) {
    case 'RSI':
      return { period: 14 };
    case 'MACD':
      return { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 };
    case 'EMA':
    case 'SMA':
      return { period: 20 };
    case 'BOLLINGER':
      return { period: 20, stdDev: 2 };
    case 'PRICE':
      return {};
    case 'VOLUME':
      return { period: 20 };
    default:
      return {};
  }
}

export const indicatorDescriptions: Record<IndicatorType, { name: string; description: string }> = {
  RSI: { name: 'RSI', description: 'Relative Strength Index (0-100)' },
  MACD: { name: 'MACD', description: 'Moving Average Convergence Divergence' },
  EMA: { name: 'EMA', description: 'Exponential Moving Average' },
  SMA: { name: 'SMA', description: 'Simple Moving Average' },
  BOLLINGER: { name: 'Bollinger Bands', description: 'Volatility bands around SMA' },
  PRICE: { name: 'Price', description: 'Current market price' },
  VOLUME: { name: 'Volume', description: 'Trading volume' },
};
