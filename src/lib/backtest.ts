// Backtesting Engine

import { OHLCData, calculateRSI, calculateMACD, calculateEMA, calculateBollingerBands } from './indicators';

// Strategy types
export type StrategyType = 'rsi' | 'macd' | 'ema_cross' | 'bollinger';

export interface StrategyConfig {
  type: StrategyType;
  params: Record<string, number>;
}

export interface Trade {
  entryTime: number;
  entryPrice: number;
  exitTime: number;
  exitPrice: number;
  side: 'long' | 'short';
  quantity: number;
  pnl: number;
  pnlPercent: number;
  fee: number;
}

export interface BacktestConfig {
  symbol: string;
  strategy: StrategyConfig;
  initialCapital: number;
  positionSize: number; // Percentage of capital per trade (0-100)
  stopLoss: number; // Percentage (0-100)
  takeProfit: number; // Percentage (0-100)
  tradingFee: number; // Percentage per trade (e.g., 0.1 for 0.1%)
  allowShort: boolean;
}

export interface BacktestResult {
  config: BacktestConfig;
  trades: Trade[];
  metrics: BacktestMetrics;
  equityCurve: { time: number; equity: number }[];
  drawdownCurve: { time: number; drawdown: number }[];
}

export interface BacktestMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalPnL: number;
  totalPnLPercent: number;
  averagePnL: number;
  averageWin: number;
  averageLoss: number;
  largestWin: number;
  largestLoss: number;
  profitFactor: number;
  sharpeRatio: number;
  maxDrawdown: number;
  maxDrawdownPercent: number;
  totalFees: number;
  finalEquity: number;
}

// Strategy signal generators
interface Signal {
  action: 'buy' | 'sell' | 'hold';
  strength: number; // 0-1
}

function generateRSISignal(
  data: OHLCData[],
  index: number,
  params: Record<string, number>
): Signal {
  const period = params.period || 14;
  const oversold = params.oversold || 30;
  const overbought = params.overbought || 70;

  if (index < period + 1) return { action: 'hold', strength: 0 };

  const rsiData = calculateRSI(data.slice(0, index + 1), period);
  if (rsiData.length === 0) return { action: 'hold', strength: 0 };

  const rsi = rsiData[rsiData.length - 1].value;
  const prevRsi = rsiData.length > 1 ? rsiData[rsiData.length - 2].value : rsi;

  // Buy when RSI crosses above oversold
  if (prevRsi <= oversold && rsi > oversold) {
    return { action: 'buy', strength: (oversold - prevRsi + 10) / 40 };
  }

  // Sell when RSI crosses below overbought
  if (prevRsi >= overbought && rsi < overbought) {
    return { action: 'sell', strength: (prevRsi - overbought + 10) / 40 };
  }

  return { action: 'hold', strength: 0 };
}

function generateMACDSignal(
  data: OHLCData[],
  index: number,
  params: Record<string, number>
): Signal {
  const fastPeriod = params.fastPeriod || 12;
  const slowPeriod = params.slowPeriod || 26;
  const signalPeriod = params.signalPeriod || 9;

  if (index < slowPeriod + signalPeriod + 1) return { action: 'hold', strength: 0 };

  const macdData = calculateMACD(data.slice(0, index + 1), fastPeriod, slowPeriod, signalPeriod);
  if (macdData.length < 2) return { action: 'hold', strength: 0 };

  const current = macdData[macdData.length - 1];
  const prev = macdData[macdData.length - 2];

  // Bullish crossover: MACD crosses above signal line
  if (prev.macd <= prev.signal && current.macd > current.signal) {
    return { action: 'buy', strength: Math.min(1, Math.abs(current.histogram) / 100) };
  }

  // Bearish crossover: MACD crosses below signal line
  if (prev.macd >= prev.signal && current.macd < current.signal) {
    return { action: 'sell', strength: Math.min(1, Math.abs(current.histogram) / 100) };
  }

  return { action: 'hold', strength: 0 };
}

function generateEMACrossSignal(
  data: OHLCData[],
  index: number,
  params: Record<string, number>
): Signal {
  const fastPeriod = params.fastPeriod || 9;
  const slowPeriod = params.slowPeriod || 21;

  if (index < slowPeriod + 1) return { action: 'hold', strength: 0 };

  const fastEMA = calculateEMA(data.slice(0, index + 1), fastPeriod);
  const slowEMA = calculateEMA(data.slice(0, index + 1), slowPeriod);

  if (fastEMA.length < 2 || slowEMA.length < 2) return { action: 'hold', strength: 0 };

  const fastCurrent = fastEMA[fastEMA.length - 1].value;
  const fastPrev = fastEMA[fastEMA.length - 2].value;
  const slowCurrent = slowEMA[slowEMA.length - 1].value;
  const slowPrev = slowEMA[slowEMA.length - 2].value;

  // Golden cross: Fast EMA crosses above slow EMA
  if (fastPrev <= slowPrev && fastCurrent > slowCurrent) {
    return { action: 'buy', strength: Math.min(1, (fastCurrent - slowCurrent) / slowCurrent * 100) };
  }

  // Death cross: Fast EMA crosses below slow EMA
  if (fastPrev >= slowPrev && fastCurrent < slowCurrent) {
    return { action: 'sell', strength: Math.min(1, (slowCurrent - fastCurrent) / slowCurrent * 100) };
  }

  return { action: 'hold', strength: 0 };
}

function generateBollingerSignal(
  data: OHLCData[],
  index: number,
  params: Record<string, number>
): Signal {
  const period = params.period || 20;
  const stdDev = params.stdDev || 2;

  if (index < period + 1) return { action: 'hold', strength: 0 };

  const bbData = calculateBollingerBands(data.slice(0, index + 1), period, stdDev);
  if (bbData.length < 2) return { action: 'hold', strength: 0 };

  const current = bbData[bbData.length - 1];
  const prev = bbData[bbData.length - 2];
  const currentPrice = data[index].close;
  const prevPrice = data[index - 1].close;

  // Buy when price crosses above lower band
  if (prevPrice <= prev.lower && currentPrice > current.lower) {
    return { action: 'buy', strength: 0.7 };
  }

  // Sell when price crosses below upper band
  if (prevPrice >= prev.upper && currentPrice < current.upper) {
    return { action: 'sell', strength: 0.7 };
  }

  return { action: 'hold', strength: 0 };
}

function getSignal(
  strategy: StrategyConfig,
  data: OHLCData[],
  index: number
): Signal {
  switch (strategy.type) {
    case 'rsi':
      return generateRSISignal(data, index, strategy.params);
    case 'macd':
      return generateMACDSignal(data, index, strategy.params);
    case 'ema_cross':
      return generateEMACrossSignal(data, index, strategy.params);
    case 'bollinger':
      return generateBollingerSignal(data, index, strategy.params);
    default:
      return { action: 'hold', strength: 0 };
  }
}

// Main backtest function
export function runBacktest(data: OHLCData[], config: BacktestConfig): BacktestResult {
  const trades: Trade[] = [];
  const equityCurve: { time: number; equity: number }[] = [];
  const drawdownCurve: { time: number; drawdown: number }[] = [];

  let equity = config.initialCapital;
  let peakEquity = equity;
  let position: {
    side: 'long' | 'short';
    entryTime: number;
    entryPrice: number;
    quantity: number;
  } | null = null;

  // Start from enough data for indicators
  const startIndex = Math.max(50, Math.floor(data.length * 0.1));

  for (let i = startIndex; i < data.length; i++) {
    const candle = data[i];
    const signal = getSignal(config.strategy, data, i);

    // Check stop loss / take profit if in position
    if (position) {
      const currentPnLPercent =
        position.side === 'long'
          ? ((candle.close - position.entryPrice) / position.entryPrice) * 100
          : ((position.entryPrice - candle.close) / position.entryPrice) * 100;

      const shouldStopLoss = currentPnLPercent <= -config.stopLoss;
      const shouldTakeProfit = currentPnLPercent >= config.takeProfit;

      // Check for exit conditions
      const shouldExit =
        shouldStopLoss ||
        shouldTakeProfit ||
        (position.side === 'long' && signal.action === 'sell') ||
        (position.side === 'short' && signal.action === 'buy');

      if (shouldExit) {
        const exitPrice = candle.close;
        const pnl =
          position.side === 'long'
            ? (exitPrice - position.entryPrice) * position.quantity
            : (position.entryPrice - exitPrice) * position.quantity;
        const fee = (position.entryPrice * position.quantity + exitPrice * position.quantity) * (config.tradingFee / 100);
        const netPnl = pnl - fee;

        trades.push({
          entryTime: position.entryTime,
          entryPrice: position.entryPrice,
          exitTime: candle.time,
          exitPrice,
          side: position.side,
          quantity: position.quantity,
          pnl: netPnl,
          pnlPercent: (netPnl / (position.entryPrice * position.quantity)) * 100,
          fee,
        });

        equity += netPnl;
        position = null;
      }
    }

    // Enter new position
    if (!position && signal.action !== 'hold') {
      const positionValue = (equity * config.positionSize) / 100;
      const quantity = positionValue / candle.close;

      if (signal.action === 'buy') {
        position = {
          side: 'long',
          entryTime: candle.time,
          entryPrice: candle.close,
          quantity,
        };
      } else if (signal.action === 'sell' && config.allowShort) {
        position = {
          side: 'short',
          entryTime: candle.time,
          entryPrice: candle.close,
          quantity,
        };
      }
    }

    // Update equity curve
    let currentEquity = equity;
    if (position) {
      const unrealizedPnl =
        position.side === 'long'
          ? (candle.close - position.entryPrice) * position.quantity
          : (position.entryPrice - candle.close) * position.quantity;
      currentEquity += unrealizedPnl;
    }

    equityCurve.push({ time: candle.time, equity: currentEquity });

    // Update peak and drawdown
    if (currentEquity > peakEquity) {
      peakEquity = currentEquity;
    }
    const drawdown = ((peakEquity - currentEquity) / peakEquity) * 100;
    drawdownCurve.push({ time: candle.time, drawdown });
  }

  // Close any open position at the end
  if (position) {
    const lastCandle = data[data.length - 1];
    const exitPrice = lastCandle.close;
    const pnl =
      position.side === 'long'
        ? (exitPrice - position.entryPrice) * position.quantity
        : (position.entryPrice - exitPrice) * position.quantity;
    const fee = (position.entryPrice * position.quantity + exitPrice * position.quantity) * (config.tradingFee / 100);
    const netPnl = pnl - fee;

    trades.push({
      entryTime: position.entryTime,
      entryPrice: position.entryPrice,
      exitTime: lastCandle.time,
      exitPrice,
      side: position.side,
      quantity: position.quantity,
      pnl: netPnl,
      pnlPercent: (netPnl / (position.entryPrice * position.quantity)) * 100,
      fee,
    });

    equity += netPnl;
  }

  // Calculate metrics
  const metrics = calculateMetrics(trades, config.initialCapital, equity, drawdownCurve);

  return {
    config,
    trades,
    metrics,
    equityCurve,
    drawdownCurve,
  };
}

function calculateMetrics(
  trades: Trade[],
  initialCapital: number,
  finalEquity: number,
  drawdownCurve: { time: number; drawdown: number }[]
): BacktestMetrics {
  const winningTrades = trades.filter((t) => t.pnl > 0);
  const losingTrades = trades.filter((t) => t.pnl <= 0);

  const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
  const totalFees = trades.reduce((sum, t) => sum + t.fee, 0);

  const grossProfit = winningTrades.reduce((sum, t) => sum + t.pnl, 0);
  const grossLoss = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0));

  const maxDrawdown = Math.max(...drawdownCurve.map((d) => d.drawdown));

  // Calculate Sharpe Ratio (simplified - using trade returns)
  const returns = trades.map((t) => t.pnlPercent);
  const avgReturn = returns.length > 0 ? returns.reduce((a, b) => a + b, 0) / returns.length : 0;
  const stdDev = returns.length > 1
    ? Math.sqrt(returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length - 1))
    : 0;
  const sharpeRatio = stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0; // Annualized

  return {
    totalTrades: trades.length,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    winRate: trades.length > 0 ? (winningTrades.length / trades.length) * 100 : 0,
    totalPnL,
    totalPnLPercent: (totalPnL / initialCapital) * 100,
    averagePnL: trades.length > 0 ? totalPnL / trades.length : 0,
    averageWin: winningTrades.length > 0
      ? winningTrades.reduce((sum, t) => sum + t.pnl, 0) / winningTrades.length
      : 0,
    averageLoss: losingTrades.length > 0
      ? losingTrades.reduce((sum, t) => sum + t.pnl, 0) / losingTrades.length
      : 0,
    largestWin: winningTrades.length > 0 ? Math.max(...winningTrades.map((t) => t.pnl)) : 0,
    largestLoss: losingTrades.length > 0 ? Math.min(...losingTrades.map((t) => t.pnl)) : 0,
    profitFactor: grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0,
    sharpeRatio,
    maxDrawdown: maxDrawdown * initialCapital / 100,
    maxDrawdownPercent: maxDrawdown,
    totalFees,
    finalEquity,
  };
}

// Default strategy configurations
export const defaultStrategies: Record<StrategyType, StrategyConfig> = {
  rsi: {
    type: 'rsi',
    params: { period: 14, oversold: 30, overbought: 70 },
  },
  macd: {
    type: 'macd',
    params: { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 },
  },
  ema_cross: {
    type: 'ema_cross',
    params: { fastPeriod: 9, slowPeriod: 21 },
  },
  bollinger: {
    type: 'bollinger',
    params: { period: 20, stdDev: 2 },
  },
};

export const strategyDescriptions: Record<StrategyType, { name: string; description: string }> = {
  rsi: {
    name: 'RSI Strategy',
    description: 'Buy when RSI crosses above oversold level, sell when RSI crosses below overbought level.',
  },
  macd: {
    name: 'MACD Crossover',
    description: 'Buy on bullish MACD crossover, sell on bearish crossover.',
  },
  ema_cross: {
    name: 'EMA Crossover',
    description: 'Buy when fast EMA crosses above slow EMA (golden cross), sell on death cross.',
  },
  bollinger: {
    name: 'Bollinger Bands',
    description: 'Buy when price bounces off lower band, sell when price rejects upper band.',
  },
};

// Strategy presets with optimized parameters
export interface StrategyPreset {
  id: string;
  name: string;
  description: string;
  strategy: StrategyConfig;
  riskProfile: 'conservative' | 'moderate' | 'aggressive';
  positionSize: number;
  stopLoss: number;
  takeProfit: number;
}

export const strategyPresets: StrategyPreset[] = [
  {
    id: 'rsi_conservative',
    name: 'RSI Conservative',
    description: 'Low-risk RSI strategy with tight stops',
    strategy: { type: 'rsi', params: { period: 14, oversold: 25, overbought: 75 } },
    riskProfile: 'conservative',
    positionSize: 25,
    stopLoss: 3,
    takeProfit: 6,
  },
  {
    id: 'rsi_aggressive',
    name: 'RSI Aggressive',
    description: 'Higher risk RSI with wider thresholds',
    strategy: { type: 'rsi', params: { period: 7, oversold: 30, overbought: 70 } },
    riskProfile: 'aggressive',
    positionSize: 75,
    stopLoss: 8,
    takeProfit: 15,
  },
  {
    id: 'macd_standard',
    name: 'MACD Standard',
    description: 'Classic MACD crossover strategy',
    strategy: { type: 'macd', params: { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 } },
    riskProfile: 'moderate',
    positionSize: 50,
    stopLoss: 5,
    takeProfit: 10,
  },
  {
    id: 'macd_fast',
    name: 'MACD Fast',
    description: 'Faster MACD for shorter timeframes',
    strategy: { type: 'macd', params: { fastPeriod: 8, slowPeriod: 17, signalPeriod: 9 } },
    riskProfile: 'aggressive',
    positionSize: 60,
    stopLoss: 4,
    takeProfit: 8,
  },
  {
    id: 'ema_golden_cross',
    name: 'Golden Cross',
    description: 'Classic 50/200 EMA crossover',
    strategy: { type: 'ema_cross', params: { fastPeriod: 50, slowPeriod: 200 } },
    riskProfile: 'conservative',
    positionSize: 30,
    stopLoss: 5,
    takeProfit: 15,
  },
  {
    id: 'ema_scalping',
    name: 'EMA Scalping',
    description: 'Fast EMA crossover for scalping',
    strategy: { type: 'ema_cross', params: { fastPeriod: 5, slowPeriod: 13 } },
    riskProfile: 'aggressive',
    positionSize: 80,
    stopLoss: 2,
    takeProfit: 4,
  },
  {
    id: 'bollinger_mean_reversion',
    name: 'BB Mean Reversion',
    description: 'Bollinger band bounce strategy',
    strategy: { type: 'bollinger', params: { period: 20, stdDev: 2 } },
    riskProfile: 'moderate',
    positionSize: 50,
    stopLoss: 4,
    takeProfit: 8,
  },
  {
    id: 'bollinger_squeeze',
    name: 'BB Squeeze',
    description: 'Tighter bands for squeeze breakouts',
    strategy: { type: 'bollinger', params: { period: 20, stdDev: 1.5 } },
    riskProfile: 'aggressive',
    positionSize: 70,
    stopLoss: 3,
    takeProfit: 6,
  },
];

// Monte Carlo Simulation
export interface MonteCarloResult {
  percentile5: number;
  percentile25: number;
  percentile50: number;
  percentile75: number;
  percentile95: number;
  probabilityOfProfit: number;
  expectedReturn: number;
  worstCase: number;
  bestCase: number;
  simulations: number[];
}

export function runMonteCarloSimulation(
  trades: Trade[],
  initialCapital: number,
  numSimulations: number = 1000
): MonteCarloResult {
  if (trades.length === 0) {
    return {
      percentile5: initialCapital,
      percentile25: initialCapital,
      percentile50: initialCapital,
      percentile75: initialCapital,
      percentile95: initialCapital,
      probabilityOfProfit: 0,
      expectedReturn: 0,
      worstCase: initialCapital,
      bestCase: initialCapital,
      simulations: [],
    };
  }

  const returns = trades.map((t) => t.pnlPercent / 100);
  const simulations: number[] = [];

  for (let i = 0; i < numSimulations; i++) {
    let equity = initialCapital;

    // Randomly shuffle and apply trades
    const shuffledReturns = [...returns].sort(() => Math.random() - 0.5);

    for (const ret of shuffledReturns) {
      equity = equity * (1 + ret);
    }

    simulations.push(equity);
  }

  simulations.sort((a, b) => a - b);

  const getPercentile = (arr: number[], p: number) => {
    const index = Math.floor((p / 100) * arr.length);
    return arr[Math.min(index, arr.length - 1)];
  };

  const profitableCount = simulations.filter((s) => s > initialCapital).length;

  return {
    percentile5: getPercentile(simulations, 5),
    percentile25: getPercentile(simulations, 25),
    percentile50: getPercentile(simulations, 50),
    percentile75: getPercentile(simulations, 75),
    percentile95: getPercentile(simulations, 95),
    probabilityOfProfit: (profitableCount / numSimulations) * 100,
    expectedReturn: simulations.reduce((a, b) => a + b, 0) / numSimulations,
    worstCase: simulations[0],
    bestCase: simulations[simulations.length - 1],
    simulations: simulations.filter((_, i) => i % 10 === 0), // Sample every 10th for visualization
  };
}

// Monthly Returns Analysis
export interface MonthlyReturn {
  year: number;
  month: number;
  return: number;
  trades: number;
}

export function calculateMonthlyReturns(trades: Trade[], initialCapital: number): MonthlyReturn[] {
  if (trades.length === 0) return [];

  const monthlyData: Map<string, { pnl: number; trades: number }> = new Map();

  for (const trade of trades) {
    const date = new Date(trade.exitTime);
    const key = `${date.getFullYear()}-${date.getMonth()}`;

    const existing = monthlyData.get(key) || { pnl: 0, trades: 0 };
    monthlyData.set(key, {
      pnl: existing.pnl + trade.pnl,
      trades: existing.trades + 1,
    });
  }

  const results: MonthlyReturn[] = [];

  monthlyData.forEach((data, key) => {
    const [year, month] = key.split('-').map(Number);
    results.push({
      year,
      month,
      return: (data.pnl / initialCapital) * 100,
      trades: data.trades,
    });
  });

  return results.sort((a, b) => a.year - b.year || a.month - b.month);
}

// Trade Distribution Analysis
export interface TradeDistribution {
  winStreak: number;
  lossStreak: number;
  currentStreak: { type: 'win' | 'loss'; count: number };
  profitDistribution: { range: string; count: number }[];
  holdingTimeDistribution: { range: string; count: number; avgPnl: number }[];
  dayOfWeekPerformance: { day: string; trades: number; winRate: number; avgPnl: number }[];
}

export function analyzeTradeDistribution(trades: Trade[]): TradeDistribution {
  if (trades.length === 0) {
    return {
      winStreak: 0,
      lossStreak: 0,
      currentStreak: { type: 'win', count: 0 },
      profitDistribution: [],
      holdingTimeDistribution: [],
      dayOfWeekPerformance: [],
    };
  }

  // Calculate streaks
  let winStreak = 0;
  let lossStreak = 0;
  let currentWinStreak = 0;
  let currentLossStreak = 0;

  for (const trade of trades) {
    if (trade.pnl > 0) {
      currentWinStreak++;
      currentLossStreak = 0;
      winStreak = Math.max(winStreak, currentWinStreak);
    } else {
      currentLossStreak++;
      currentWinStreak = 0;
      lossStreak = Math.max(lossStreak, currentLossStreak);
    }
  }

  // Profit distribution
  const profitRanges = [
    { min: -Infinity, max: -10, label: '< -10%' },
    { min: -10, max: -5, label: '-10% to -5%' },
    { min: -5, max: -2, label: '-5% to -2%' },
    { min: -2, max: 0, label: '-2% to 0%' },
    { min: 0, max: 2, label: '0% to 2%' },
    { min: 2, max: 5, label: '2% to 5%' },
    { min: 5, max: 10, label: '5% to 10%' },
    { min: 10, max: Infinity, label: '> 10%' },
  ];

  const profitDistribution = profitRanges.map((range) => ({
    range: range.label,
    count: trades.filter((t) => t.pnlPercent > range.min && t.pnlPercent <= range.max).length,
  }));

  // Holding time distribution
  const holdingRanges = [
    { min: 0, max: 3600000, label: '< 1h' },
    { min: 3600000, max: 86400000, label: '1h - 1d' },
    { min: 86400000, max: 604800000, label: '1d - 1w' },
    { min: 604800000, max: Infinity, label: '> 1w' },
  ];

  const holdingTimeDistribution = holdingRanges.map((range) => {
    const tradesInRange = trades.filter((t) => {
      const holdTime = t.exitTime - t.entryTime;
      return holdTime > range.min && holdTime <= range.max;
    });
    return {
      range: range.label,
      count: tradesInRange.length,
      avgPnl: tradesInRange.length > 0
        ? tradesInRange.reduce((sum, t) => sum + t.pnl, 0) / tradesInRange.length
        : 0,
    };
  });

  // Day of week performance
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayOfWeekPerformance = days.map((day, index) => {
    const dayTrades = trades.filter((t) => new Date(t.entryTime).getDay() === index);
    const wins = dayTrades.filter((t) => t.pnl > 0).length;
    return {
      day,
      trades: dayTrades.length,
      winRate: dayTrades.length > 0 ? (wins / dayTrades.length) * 100 : 0,
      avgPnl: dayTrades.length > 0
        ? dayTrades.reduce((sum, t) => sum + t.pnl, 0) / dayTrades.length
        : 0,
    };
  });

  const lastTrade = trades[trades.length - 1];
  const currentStreak = {
    type: lastTrade.pnl > 0 ? 'win' : 'loss' as 'win' | 'loss',
    count: lastTrade.pnl > 0 ? currentWinStreak : currentLossStreak,
  };

  return {
    winStreak,
    lossStreak,
    currentStreak,
    profitDistribution,
    holdingTimeDistribution,
    dayOfWeekPerformance,
  };
}

// Export results to CSV
export function exportToCSV(result: BacktestResult): string {
  const headers = ['Entry Time', 'Exit Time', 'Side', 'Entry Price', 'Exit Price', 'Quantity', 'P&L', 'P&L %', 'Fee'];
  const rows = result.trades.map((t) => [
    new Date(t.entryTime).toISOString(),
    new Date(t.exitTime).toISOString(),
    t.side,
    t.entryPrice.toFixed(2),
    t.exitPrice.toFixed(2),
    t.quantity.toFixed(6),
    t.pnl.toFixed(2),
    t.pnlPercent.toFixed(2),
    t.fee.toFixed(2),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

// Generate summary report
export function generateReport(result: BacktestResult, monteCarlo: MonteCarloResult): string {
  const m = result.metrics;
  return `
BACKTEST REPORT
===============
Symbol: ${result.config.symbol}
Strategy: ${result.config.strategy.type}
Period: ${new Date(result.equityCurve[0]?.time || 0).toLocaleDateString()} - ${new Date(result.equityCurve[result.equityCurve.length - 1]?.time || 0).toLocaleDateString()}

PERFORMANCE SUMMARY
-------------------
Initial Capital: $${result.config.initialCapital.toFixed(2)}
Final Equity: $${m.finalEquity.toFixed(2)}
Total P&L: $${m.totalPnL.toFixed(2)} (${m.totalPnLPercent.toFixed(2)}%)

TRADE STATISTICS
----------------
Total Trades: ${m.totalTrades}
Winning Trades: ${m.winningTrades}
Losing Trades: ${m.losingTrades}
Win Rate: ${m.winRate.toFixed(2)}%

RISK METRICS
------------
Sharpe Ratio: ${m.sharpeRatio.toFixed(2)}
Profit Factor: ${m.profitFactor === Infinity ? '∞' : m.profitFactor.toFixed(2)}
Max Drawdown: ${m.maxDrawdownPercent.toFixed(2)}%

MONTE CARLO ANALYSIS (${monteCarlo.simulations.length * 10} simulations)
-------------------
Probability of Profit: ${monteCarlo.probabilityOfProfit.toFixed(1)}%
Expected Return: $${monteCarlo.expectedReturn.toFixed(2)}
5th Percentile: $${monteCarlo.percentile5.toFixed(2)}
95th Percentile: $${monteCarlo.percentile95.toFixed(2)}
`.trim();
}
