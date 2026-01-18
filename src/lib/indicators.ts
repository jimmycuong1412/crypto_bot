// Technical Analysis Indicators Library

export interface OHLCData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndicatorResult {
  time: number;
  value: number;
}

export interface MACDResult {
  time: number;
  macd: number;
  signal: number;
  histogram: number;
}

export interface BollingerResult {
  time: number;
  upper: number;
  middle: number;
  lower: number;
}

export interface StochResult {
  time: number;
  k: number;
  d: number;
}

// Simple Moving Average (SMA)
export function calculateSMA(data: OHLCData[], period: number): IndicatorResult[] {
  const result: IndicatorResult[] = [];

  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += data[i - j].close;
    }
    result.push({
      time: data[i].time,
      value: sum / period,
    });
  }

  return result;
}

// Exponential Moving Average (EMA)
export function calculateEMA(data: OHLCData[], period: number): IndicatorResult[] {
  const result: IndicatorResult[] = [];
  const multiplier = 2 / (period + 1);

  // Start with SMA for first value
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += data[i].close;
  }
  let ema = sum / period;

  result.push({
    time: data[period - 1].time,
    value: ema,
  });

  // Calculate EMA for remaining values
  for (let i = period; i < data.length; i++) {
    ema = (data[i].close - ema) * multiplier + ema;
    result.push({
      time: data[i].time,
      value: ema,
    });
  }

  return result;
}

// Relative Strength Index (RSI)
export function calculateRSI(data: OHLCData[], period: number = 14): IndicatorResult[] {
  const result: IndicatorResult[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  // Calculate price changes
  for (let i = 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  // Calculate initial average gain/loss
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  // First RSI value
  let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  let rsi = 100 - (100 / (1 + rs));

  result.push({
    time: data[period].time,
    value: rsi,
  });

  // Calculate subsequent RSI values using smoothed averages
  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;

    rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi = 100 - (100 / (1 + rs));

    result.push({
      time: data[i + 1].time,
      value: rsi,
    });
  }

  return result;
}

// MACD (Moving Average Convergence Divergence)
export function calculateMACD(
  data: OHLCData[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDResult[] {
  const result: MACDResult[] = [];

  const fastEMA = calculateEMA(data, fastPeriod);
  const slowEMA = calculateEMA(data, slowPeriod);

  // Align the EMAs by time
  const macdLine: IndicatorResult[] = [];
  const slowStart = slowPeriod - fastPeriod;

  for (let i = 0; i < slowEMA.length; i++) {
    macdLine.push({
      time: slowEMA[i].time,
      value: fastEMA[i + slowStart].value - slowEMA[i].value,
    });
  }

  // Calculate signal line (EMA of MACD)
  const signalMultiplier = 2 / (signalPeriod + 1);
  let signalSum = 0;

  for (let i = 0; i < signalPeriod; i++) {
    signalSum += macdLine[i].value;
  }
  let signal = signalSum / signalPeriod;

  result.push({
    time: macdLine[signalPeriod - 1].time,
    macd: macdLine[signalPeriod - 1].value,
    signal: signal,
    histogram: macdLine[signalPeriod - 1].value - signal,
  });

  for (let i = signalPeriod; i < macdLine.length; i++) {
    signal = (macdLine[i].value - signal) * signalMultiplier + signal;
    result.push({
      time: macdLine[i].time,
      macd: macdLine[i].value,
      signal: signal,
      histogram: macdLine[i].value - signal,
    });
  }

  return result;
}

// Bollinger Bands
export function calculateBollingerBands(
  data: OHLCData[],
  period: number = 20,
  stdDev: number = 2
): BollingerResult[] {
  const result: BollingerResult[] = [];
  const sma = calculateSMA(data, period);

  for (let i = period - 1; i < data.length; i++) {
    const smaIndex = i - (period - 1);
    const middle = sma[smaIndex].value;

    // Calculate standard deviation
    let sumSquares = 0;
    for (let j = 0; j < period; j++) {
      sumSquares += Math.pow(data[i - j].close - middle, 2);
    }
    const std = Math.sqrt(sumSquares / period);

    result.push({
      time: data[i].time,
      upper: middle + stdDev * std,
      middle: middle,
      lower: middle - stdDev * std,
    });
  }

  return result;
}

// Stochastic Oscillator
export function calculateStochastic(
  data: OHLCData[],
  kPeriod: number = 14,
  dPeriod: number = 3
): StochResult[] {
  const result: StochResult[] = [];
  const kValues: IndicatorResult[] = [];

  // Calculate %K
  for (let i = kPeriod - 1; i < data.length; i++) {
    let highestHigh = -Infinity;
    let lowestLow = Infinity;

    for (let j = 0; j < kPeriod; j++) {
      highestHigh = Math.max(highestHigh, data[i - j].high);
      lowestLow = Math.min(lowestLow, data[i - j].low);
    }

    const k = highestHigh === lowestLow
      ? 50
      : ((data[i].close - lowestLow) / (highestHigh - lowestLow)) * 100;

    kValues.push({
      time: data[i].time,
      value: k,
    });
  }

  // Calculate %D (SMA of %K)
  for (let i = dPeriod - 1; i < kValues.length; i++) {
    let sum = 0;
    for (let j = 0; j < dPeriod; j++) {
      sum += kValues[i - j].value;
    }

    result.push({
      time: kValues[i].time,
      k: kValues[i].value,
      d: sum / dPeriod,
    });
  }

  return result;
}

// Average True Range (ATR)
export function calculateATR(data: OHLCData[], period: number = 14): IndicatorResult[] {
  const result: IndicatorResult[] = [];
  const trueRanges: number[] = [];

  // Calculate True Range
  for (let i = 1; i < data.length; i++) {
    const highLow = data[i].high - data[i].low;
    const highClose = Math.abs(data[i].high - data[i - 1].close);
    const lowClose = Math.abs(data[i].low - data[i - 1].close);
    trueRanges.push(Math.max(highLow, highClose, lowClose));
  }

  // First ATR is simple average
  let atr = trueRanges.slice(0, period).reduce((a, b) => a + b, 0) / period;

  result.push({
    time: data[period].time,
    value: atr,
  });

  // Smoothed ATR
  for (let i = period; i < trueRanges.length; i++) {
    atr = (atr * (period - 1) + trueRanges[i]) / period;
    result.push({
      time: data[i + 1].time,
      value: atr,
    });
  }

  return result;
}

// Volume Weighted Average Price (VWAP) - intraday
export function calculateVWAP(data: OHLCData[]): IndicatorResult[] {
  const result: IndicatorResult[] = [];
  let cumulativeTPV = 0;
  let cumulativeVolume = 0;

  for (let i = 0; i < data.length; i++) {
    const typicalPrice = (data[i].high + data[i].low + data[i].close) / 3;
    cumulativeTPV += typicalPrice * data[i].volume;
    cumulativeVolume += data[i].volume;

    result.push({
      time: data[i].time,
      value: cumulativeVolume === 0 ? typicalPrice : cumulativeTPV / cumulativeVolume,
    });
  }

  return result;
}

// Support and Resistance levels detection
export interface SRLevel {
  price: number;
  strength: number;
  type: 'support' | 'resistance';
}

export function detectSupportResistance(data: OHLCData[], lookback: number = 20): SRLevel[] {
  const levels: SRLevel[] = [];
  const priceClusters: Map<number, number> = new Map();
  const tolerance = 0.005; // 0.5% tolerance for clustering

  // Find local highs and lows
  for (let i = lookback; i < data.length - lookback; i++) {
    let isLocalHigh = true;
    let isLocalLow = true;

    for (let j = 1; j <= lookback; j++) {
      if (data[i].high <= data[i - j].high || data[i].high <= data[i + j].high) {
        isLocalHigh = false;
      }
      if (data[i].low >= data[i - j].low || data[i].low >= data[i + j].low) {
        isLocalLow = false;
      }
    }

    if (isLocalHigh) {
      const roundedPrice = Math.round(data[i].high / (data[i].high * tolerance)) * (data[i].high * tolerance);
      priceClusters.set(roundedPrice, (priceClusters.get(roundedPrice) || 0) + 1);
    }

    if (isLocalLow) {
      const roundedPrice = Math.round(data[i].low / (data[i].low * tolerance)) * (data[i].low * tolerance);
      priceClusters.set(roundedPrice, (priceClusters.get(roundedPrice) || 0) + 1);
    }
  }

  // Get current price for determining support vs resistance
  const currentPrice = data[data.length - 1].close;

  // Convert clusters to levels
  priceClusters.forEach((strength, price) => {
    if (strength >= 2) { // Minimum 2 touches
      levels.push({
        price,
        strength,
        type: price < currentPrice ? 'support' : 'resistance',
      });
    }
  });

  // Sort by strength
  levels.sort((a, b) => b.strength - a.strength);

  return levels.slice(0, 10); // Return top 10 levels
}

// Signal generation helpers
export type SignalType = 'buy' | 'sell' | 'neutral';

export interface Signal {
  indicator: string;
  signal: SignalType;
  value: number;
  description: string;
}

export function getRSISignal(rsiValue: number): Signal {
  let signal: SignalType = 'neutral';
  let description = 'RSI is in neutral zone';

  if (rsiValue <= 30) {
    signal = 'buy';
    description = 'RSI indicates oversold conditions';
  } else if (rsiValue >= 70) {
    signal = 'sell';
    description = 'RSI indicates overbought conditions';
  }

  return { indicator: 'RSI', signal, value: rsiValue, description };
}

export function getMACDSignal(macd: number, signal: number, prevMacd: number, prevSignal: number): Signal {
  let signalType: SignalType = 'neutral';
  let description = 'MACD shows no clear signal';

  // Bullish crossover
  if (prevMacd <= prevSignal && macd > signal) {
    signalType = 'buy';
    description = 'MACD bullish crossover detected';
  }
  // Bearish crossover
  else if (prevMacd >= prevSignal && macd < signal) {
    signalType = 'sell';
    description = 'MACD bearish crossover detected';
  }
  // Above zero line
  else if (macd > 0 && signal > 0) {
    signalType = 'buy';
    description = 'MACD above zero line (bullish momentum)';
  }
  // Below zero line
  else if (macd < 0 && signal < 0) {
    signalType = 'sell';
    description = 'MACD below zero line (bearish momentum)';
  }

  return { indicator: 'MACD', signal: signalType, value: macd, description };
}

export function getStochasticSignal(k: number, d: number): Signal {
  let signal: SignalType = 'neutral';
  let description = 'Stochastic is in neutral zone';

  if (k <= 20 && d <= 20) {
    signal = 'buy';
    description = 'Stochastic indicates oversold conditions';
  } else if (k >= 80 && d >= 80) {
    signal = 'sell';
    description = 'Stochastic indicates overbought conditions';
  }

  return { indicator: 'Stochastic', signal, value: k, description };
}
