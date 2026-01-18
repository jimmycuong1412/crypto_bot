'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart3,
  Target,
  Gauge,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/useTranslation';
import { useStore } from '@/store/useStore';
import { fetchKlines, fetchTicker } from '@/lib/binance';
import {
  OHLCData,
  calculateRSI,
  calculateMACD,
  calculateEMA,
  calculateBollingerBands,
  calculateStochastic,
  calculateATR,
  detectSupportResistance,
  getRSISignal,
  getMACDSignal,
  getStochasticSignal,
  Signal,
  SRLevel,
} from '@/lib/indicators';

const symbols = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'];
const timeframes = ['15m', '1h', '4h', '1d'];

interface AnalysisData {
  rsi: number;
  macd: { macd: number; signal: number; histogram: number };
  prevMacd: { macd: number; signal: number };
  stochastic: { k: number; d: number };
  ema20: number;
  ema50: number;
  ema200: number;
  bollinger: { upper: number; middle: number; lower: number };
  atr: number;
  srLevels: SRLevel[];
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
}

function formatPrice(value: number, decimals: number = 2): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function SignalBadge({ signal }: { signal: Signal }) {
  const colors = {
    buy: 'bg-[#3fb950]/20 text-[#3fb950] border-[#3fb950]/30',
    sell: 'bg-[#f85149]/20 text-[#f85149] border-[#f85149]/30',
    neutral: 'bg-[#8b949e]/20 text-[#8b949e] border-[#8b949e]/30',
  };

  const icons = {
    buy: <ArrowUpRight className="h-3 w-3" />,
    sell: <ArrowDownRight className="h-3 w-3" />,
    neutral: <Minus className="h-3 w-3" />,
  };

  return (
    <Badge variant="outline" className={`${colors[signal.signal]} flex items-center gap-1`}>
      {icons[signal.signal]}
      {signal.signal.toUpperCase()}
    </Badge>
  );
}

function IndicatorCard({
  title,
  value,
  signal,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  signal: Signal;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <Card className="bg-[#161b22] border-[#30363d]">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#21262d] rounded-lg">
              <Icon className="h-5 w-5 text-[#58a6ff]" />
            </div>
            <span className="text-[#8b949e] font-medium">{title}</span>
          </div>
          <SignalBadge signal={signal} />
        </div>
        <p className="text-2xl font-bold text-white mb-2">{value}</p>
        <p className="text-sm text-[#8b949e]">{description}</p>
      </CardContent>
    </Card>
  );
}

export default function AnalysisPage() {
  const { t } = useTranslation();
  const { activeSymbol, setActiveSymbol } = useStore();

  const [selectedTimeframe, setSelectedTimeframe] = useState('1h');
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const loadAnalysis = async () => {
    setIsLoading(true);
    try {
      // Fetch klines data (need enough for all indicators)
      const klines = await fetchKlines(activeSymbol, selectedTimeframe, 250);
      const ticker = await fetchTicker(activeSymbol);

      const ohlcData: OHLCData[] = klines.map((k) => ({
        time: k.time,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
        volume: k.volume,
      }));

      // Calculate indicators
      const rsiData = calculateRSI(ohlcData, 14);
      const macdData = calculateMACD(ohlcData, 12, 26, 9);
      const stochData = calculateStochastic(ohlcData, 14, 3);
      const ema20Data = calculateEMA(ohlcData, 20);
      const ema50Data = calculateEMA(ohlcData, 50);
      const ema200Data = calculateEMA(ohlcData, 200);
      const bollingerData = calculateBollingerBands(ohlcData, 20, 2);
      const atrData = calculateATR(ohlcData, 14);
      const srLevels = detectSupportResistance(ohlcData, 10);

      // Get latest values
      const latestRSI = rsiData[rsiData.length - 1]?.value || 50;
      const latestMACD = macdData[macdData.length - 1] || { macd: 0, signal: 0, histogram: 0 };
      const prevMACD = macdData[macdData.length - 2] || { macd: 0, signal: 0, histogram: 0 };
      const latestStoch = stochData[stochData.length - 1] || { k: 50, d: 50 };
      const latestEMA20 = ema20Data[ema20Data.length - 1]?.value || 0;
      const latestEMA50 = ema50Data[ema50Data.length - 1]?.value || 0;
      const latestEMA200 = ema200Data.length > 0 ? ema200Data[ema200Data.length - 1]?.value : 0;
      const latestBollinger = bollingerData[bollingerData.length - 1] || { upper: 0, middle: 0, lower: 0 };
      const latestATR = atrData[atrData.length - 1]?.value || 0;

      setAnalysisData({
        rsi: latestRSI,
        macd: latestMACD,
        prevMacd: { macd: prevMACD.macd, signal: prevMACD.signal },
        stochastic: latestStoch,
        ema20: latestEMA20,
        ema50: latestEMA50,
        ema200: latestEMA200,
        bollinger: latestBollinger,
        atr: latestATR,
        srLevels,
        currentPrice: parseFloat(ticker.price),
        priceChange: parseFloat(ticker.priceChange),
        priceChangePercent: parseFloat(ticker.priceChangePercent),
      });

      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to load analysis:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAnalysis();
  }, [activeSymbol, selectedTimeframe]);

  // Generate signals
  const signals: Signal[] = analysisData
    ? [
        getRSISignal(analysisData.rsi),
        getMACDSignal(
          analysisData.macd.macd,
          analysisData.macd.signal,
          analysisData.prevMacd.macd,
          analysisData.prevMacd.signal
        ),
        getStochasticSignal(analysisData.stochastic.k, analysisData.stochastic.d),
      ]
    : [];

  // Calculate overall sentiment
  const buySignals = signals.filter((s) => s.signal === 'buy').length;
  const sellSignals = signals.filter((s) => s.signal === 'sell').length;
  const overallSentiment = buySignals > sellSignals ? 'Bullish' : sellSignals > buySignals ? 'Bearish' : 'Neutral';
  const sentimentColor =
    overallSentiment === 'Bullish'
      ? 'text-[#3fb950]'
      : overallSentiment === 'Bearish'
      ? 'text-[#f85149]'
      : 'text-[#8b949e]';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.analysis.title}</h1>
          <p className="text-[#8b949e] mt-1">Technical analysis and market signals</p>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={loadAnalysis}
            disabled={isLoading}
            className="bg-[#21262d] border-[#30363d] text-[#8b949e] hover:bg-[#30363d]"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {lastUpdate && (
            <span className="text-xs text-[#8b949e]">
              Updated: {lastUpdate.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* Symbol & Timeframe Selector */}
      <div className="flex flex-wrap gap-4">
        <div className="flex flex-wrap gap-2">
          {symbols.map((symbol) => (
            <Button
              key={symbol}
              variant={activeSymbol === symbol ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveSymbol(symbol)}
              className={
                activeSymbol === symbol
                  ? 'bg-[#58a6ff] text-white'
                  : 'bg-[#21262d] text-[#8b949e] border-[#30363d] hover:bg-[#30363d]'
              }
            >
              {symbol.replace('USDT', '')}
            </Button>
          ))}
        </div>

        <div className="flex gap-2">
          {timeframes.map((tf) => (
            <Button
              key={tf}
              variant={selectedTimeframe === tf ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedTimeframe(tf)}
              className={
                selectedTimeframe === tf
                  ? 'bg-[#238636] text-white'
                  : 'bg-[#21262d] text-[#8b949e] border-[#30363d] hover:bg-[#30363d]'
              }
            >
              {tf}
            </Button>
          ))}
        </div>
      </div>

      {/* Price Overview */}
      {analysisData && (
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="py-6">
            <div className="flex flex-wrap items-center gap-8">
              <div>
                <p className="text-sm text-[#8b949e] mb-1">{activeSymbol}</p>
                <p className="text-3xl font-bold text-white">
                  ${formatPrice(analysisData.currentPrice, analysisData.currentPrice < 1 ? 6 : 2)}
                </p>
                <p
                  className={`flex items-center text-sm mt-1 ${
                    analysisData.priceChangePercent >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
                  }`}
                >
                  {analysisData.priceChangePercent >= 0 ? (
                    <TrendingUp className="h-4 w-4 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 mr-1" />
                  )}
                  {analysisData.priceChangePercent >= 0 ? '+' : ''}
                  {analysisData.priceChangePercent.toFixed(2)}%
                </p>
              </div>

              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-sm text-[#8b949e] mb-2">Overall Sentiment</p>
                  <p className={`text-2xl font-bold ${sentimentColor}`}>{overallSentiment}</p>
                  <p className="text-xs text-[#8b949e] mt-1">
                    {buySignals} buy / {sellSignals} sell / {signals.length - buySignals - sellSignals} neutral
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 text-sm">
                <div>
                  <p className="text-[#8b949e]">EMA 20</p>
                  <p className="text-white font-mono">${formatPrice(analysisData.ema20)}</p>
                </div>
                <div>
                  <p className="text-[#8b949e]">EMA 50</p>
                  <p className="text-white font-mono">${formatPrice(analysisData.ema50)}</p>
                </div>
                <div>
                  <p className="text-[#8b949e]">EMA 200</p>
                  <p className="text-white font-mono">
                    {analysisData.ema200 > 0 ? `$${formatPrice(analysisData.ema200)}` : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Indicators Grid */}
      {analysisData && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <IndicatorCard
            title="RSI (14)"
            value={analysisData.rsi.toFixed(2)}
            signal={getRSISignal(analysisData.rsi)}
            description={
              analysisData.rsi <= 30
                ? 'Oversold - potential buying opportunity'
                : analysisData.rsi >= 70
                ? 'Overbought - potential selling opportunity'
                : 'Neutral momentum'
            }
            icon={Gauge}
          />

          <IndicatorCard
            title="MACD"
            value={analysisData.macd.macd.toFixed(4)}
            signal={getMACDSignal(
              analysisData.macd.macd,
              analysisData.macd.signal,
              analysisData.prevMacd.macd,
              analysisData.prevMacd.signal
            )}
            description={`Signal: ${analysisData.macd.signal.toFixed(4)} | Histogram: ${analysisData.macd.histogram.toFixed(4)}`}
            icon={Activity}
          />

          <IndicatorCard
            title="Stochastic"
            value={`K: ${analysisData.stochastic.k.toFixed(2)} / D: ${analysisData.stochastic.d.toFixed(2)}`}
            signal={getStochasticSignal(analysisData.stochastic.k, analysisData.stochastic.d)}
            description={
              analysisData.stochastic.k <= 20
                ? 'Oversold zone'
                : analysisData.stochastic.k >= 80
                ? 'Overbought zone'
                : 'Neutral zone'
            }
            icon={BarChart3}
          />
        </div>
      )}

      {/* Detailed Analysis Tabs */}
      {analysisData && (
        <Tabs defaultValue="bollinger" className="space-y-4">
          <TabsList className="bg-[#21262d]">
            <TabsTrigger value="bollinger">Bollinger Bands</TabsTrigger>
            <TabsTrigger value="sr">Support/Resistance</TabsTrigger>
            <TabsTrigger value="volatility">Volatility</TabsTrigger>
          </TabsList>

          <TabsContent value="bollinger">
            <Card className="bg-[#161b22] border-[#30363d]">
              <CardHeader>
                <CardTitle className="text-white">Bollinger Bands (20, 2)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-[#21262d] rounded-lg">
                      <p className="text-sm text-[#8b949e] mb-1">Upper Band</p>
                      <p className="text-xl font-mono text-[#f85149]">
                        ${formatPrice(analysisData.bollinger.upper)}
                      </p>
                    </div>
                    <div className="p-4 bg-[#21262d] rounded-lg">
                      <p className="text-sm text-[#8b949e] mb-1">Middle Band (SMA)</p>
                      <p className="text-xl font-mono text-[#58a6ff]">
                        ${formatPrice(analysisData.bollinger.middle)}
                      </p>
                    </div>
                    <div className="p-4 bg-[#21262d] rounded-lg">
                      <p className="text-sm text-[#8b949e] mb-1">Lower Band</p>
                      <p className="text-xl font-mono text-[#3fb950]">
                        ${formatPrice(analysisData.bollinger.lower)}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-[#21262d] rounded-lg">
                    <p className="text-sm text-[#8b949e] mb-2">Price Position</p>
                    <div className="relative h-8 bg-[#0d1117] rounded-full overflow-hidden">
                      <div
                        className="absolute h-full bg-gradient-to-r from-[#3fb950] via-[#58a6ff] to-[#f85149]"
                        style={{ width: '100%', opacity: 0.3 }}
                      />
                      <div
                        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg"
                        style={{
                          left: `${Math.min(
                            100,
                            Math.max(
                              0,
                              ((analysisData.currentPrice - analysisData.bollinger.lower) /
                                (analysisData.bollinger.upper - analysisData.bollinger.lower)) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-[#8b949e] mt-2">
                      <span>Lower</span>
                      <span>Middle</span>
                      <span>Upper</span>
                    </div>
                  </div>

                  <p className="text-sm text-[#8b949e]">
                    {analysisData.currentPrice > analysisData.bollinger.upper
                      ? 'Price is above upper band - potentially overbought, may see pullback'
                      : analysisData.currentPrice < analysisData.bollinger.lower
                      ? 'Price is below lower band - potentially oversold, may see bounce'
                      : 'Price is within normal trading range'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sr">
            <Card className="bg-[#161b22] border-[#30363d]">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Target className="h-5 w-5 text-[#58a6ff]" />
                  Key Support & Resistance Levels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysisData.srLevels.length > 0 ? (
                    analysisData.srLevels.map((level, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-[#21262d] rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Badge
                            variant="outline"
                            className={
                              level.type === 'support'
                                ? 'bg-[#3fb950]/20 text-[#3fb950] border-[#3fb950]/30'
                                : 'bg-[#f85149]/20 text-[#f85149] border-[#f85149]/30'
                            }
                          >
                            {level.type.toUpperCase()}
                          </Badge>
                          <span className="text-white font-mono">
                            ${formatPrice(level.price)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-[#8b949e]">
                            Strength: {level.strength} touches
                          </span>
                          <div className="flex gap-0.5">
                            {Array.from({ length: Math.min(level.strength, 5) }).map((_, i) => (
                              <div
                                key={i}
                                className={`w-2 h-2 rounded-full ${
                                  level.type === 'support' ? 'bg-[#3fb950]' : 'bg-[#f85149]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-[#8b949e] py-8">
                      No significant support/resistance levels detected
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="volatility">
            <Card className="bg-[#161b22] border-[#30363d]">
              <CardHeader>
                <CardTitle className="text-white">Volatility Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#21262d] rounded-lg">
                    <p className="text-sm text-[#8b949e] mb-2">Average True Range (14)</p>
                    <p className="text-2xl font-mono text-white">
                      ${formatPrice(analysisData.atr, 4)}
                    </p>
                    <p className="text-sm text-[#8b949e] mt-2">
                      {((analysisData.atr / analysisData.currentPrice) * 100).toFixed(2)}% of price
                    </p>
                  </div>

                  <div className="p-4 bg-[#21262d] rounded-lg">
                    <p className="text-sm text-[#8b949e] mb-2">Bollinger Band Width</p>
                    <p className="text-2xl font-mono text-white">
                      {(
                        ((analysisData.bollinger.upper - analysisData.bollinger.lower) /
                          analysisData.bollinger.middle) *
                        100
                      ).toFixed(2)}
                      %
                    </p>
                    <p className="text-sm text-[#8b949e] mt-2">
                      {((analysisData.bollinger.upper - analysisData.bollinger.lower) /
                        analysisData.bollinger.middle) *
                        100 <
                      5
                        ? 'Low volatility - squeeze forming'
                        : 'Normal volatility range'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-[#21262d] rounded-lg">
                  <p className="text-sm text-[#8b949e] mb-2">Suggested Stop Loss Levels</p>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <p className="text-xs text-[#8b949e]">Conservative (1.5x ATR)</p>
                      <p className="text-white font-mono">
                        ${formatPrice(analysisData.currentPrice - analysisData.atr * 1.5)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#8b949e]">Aggressive (1x ATR)</p>
                      <p className="text-white font-mono">
                        ${formatPrice(analysisData.currentPrice - analysisData.atr)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Loading state */}
      {isLoading && !analysisData && (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="h-8 w-8 text-[#58a6ff] animate-spin" />
        </div>
      )}
    </div>
  );
}
