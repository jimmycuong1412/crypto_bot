'use client';

import { useState, useEffect } from 'react';
import {
  FlaskConical,
  Play,
  Settings,
  TrendingUp,
  TrendingDown,
  Target,
  DollarSign,
  BarChart3,
  Clock,
  RefreshCw,
  Download,
  Zap,
  Calendar,
  Layers,
  Activity,
  PieChart,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/useTranslation';
import { useStore } from '@/store/useStore';
import { fetchKlines } from '@/lib/binance';
import { OHLCData } from '@/lib/indicators';
import {
  runBacktest,
  BacktestConfig,
  BacktestResult,
  StrategyType,
  defaultStrategies,
  strategyDescriptions,
  strategyPresets,
  StrategyPreset,
  runMonteCarloSimulation,
  MonteCarloResult,
  calculateMonthlyReturns,
  MonthlyReturn,
  analyzeTradeDistribution,
  TradeDistribution,
  exportToCSV,
  generateReport,
} from '@/lib/backtest';

const symbols = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'];
const timeframes = [
  { value: '15m', label: '15m', klines: 500 },
  { value: '1h', label: '1H', klines: 500 },
  { value: '4h', label: '4H', klines: 500 },
  { value: '1d', label: '1D', klines: 365 },
];

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

function MetricCard({
  title,
  value,
  subValue,
  icon: Icon,
  color = 'text-[#58a6ff]',
}: {
  title: string;
  value: string;
  subValue?: string;
  icon: React.ElementType;
  color?: string;
}) {
  return (
    <div className="p-4 bg-[#21262d] rounded-lg">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`h-4 w-4 ${color}`} />
        <span className="text-sm text-[#8b949e]">{title}</span>
      </div>
      <p className="text-xl font-bold text-white">{value}</p>
      {subValue && <p className="text-xs text-[#8b949e] mt-1">{subValue}</p>}
    </div>
  );
}

function getRiskColor(risk: string): string {
  switch (risk) {
    case 'conservative':
      return 'text-[#3fb950] bg-[#3fb950]/20';
    case 'moderate':
      return 'text-[#d29922] bg-[#d29922]/20';
    case 'aggressive':
      return 'text-[#f85149] bg-[#f85149]/20';
    default:
      return 'text-[#8b949e] bg-[#8b949e]/20';
  }
}

export default function BacktestPage() {
  const { t } = useTranslation();
  const { activeSymbol, setActiveSymbol } = useStore();

  // Config state
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyType>('rsi');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1h');
  const [initialCapital, setInitialCapital] = useState('10000');
  const [positionSize, setPositionSize] = useState('50');
  const [stopLoss, setStopLoss] = useState('5');
  const [takeProfit, setTakeProfit] = useState('10');
  const [tradingFee, setTradingFee] = useState('0.1');
  const [allowShort, setAllowShort] = useState(false);
  const [configTab, setConfigTab] = useState<'custom' | 'presets'>('presets');

  // Strategy params
  const [strategyParams, setStrategyParams] = useState<Record<string, number>>(
    defaultStrategies[selectedStrategy].params
  );

  // Results state
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [monteCarlo, setMonteCarlo] = useState<MonteCarloResult | null>(null);
  const [monthlyReturns, setMonthlyReturns] = useState<MonthlyReturn[]>([]);
  const [tradeDistribution, setTradeDistribution] = useState<TradeDistribution | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Comparison mode
  const [comparisonResults, setComparisonResults] = useState<BacktestResult[]>([]);
  const [isComparing, setIsComparing] = useState(false);

  // Update strategy params when strategy changes
  useEffect(() => {
    setStrategyParams(defaultStrategies[selectedStrategy].params);
  }, [selectedStrategy]);

  const applyPreset = (preset: StrategyPreset) => {
    setSelectedStrategy(preset.strategy.type);
    setStrategyParams(preset.strategy.params);
    setPositionSize(preset.positionSize.toString());
    setStopLoss(preset.stopLoss.toString());
    setTakeProfit(preset.takeProfit.toString());
  };

  const runBacktestHandler = async () => {
    setIsRunning(true);
    setError(null);
    setResult(null);
    setMonteCarlo(null);
    setMonthlyReturns([]);
    setTradeDistribution(null);

    try {
      const tf = timeframes.find((t) => t.value === selectedTimeframe);
      const klines = await fetchKlines(activeSymbol, selectedTimeframe, tf?.klines || 500);

      const ohlcData: OHLCData[] = klines.map((k) => ({
        time: k.time,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
        volume: k.volume,
      }));

      const config: BacktestConfig = {
        symbol: activeSymbol,
        strategy: {
          type: selectedStrategy,
          params: strategyParams,
        },
        initialCapital: parseFloat(initialCapital),
        positionSize: parseFloat(positionSize),
        stopLoss: parseFloat(stopLoss),
        takeProfit: parseFloat(takeProfit),
        tradingFee: parseFloat(tradingFee),
        allowShort,
      };

      const backtestResult = runBacktest(ohlcData, config);
      setResult(backtestResult);

      // Run additional analysis
      const mc = runMonteCarloSimulation(backtestResult.trades, config.initialCapital);
      setMonteCarlo(mc);

      const monthly = calculateMonthlyReturns(backtestResult.trades, config.initialCapital);
      setMonthlyReturns(monthly);

      const distribution = analyzeTradeDistribution(backtestResult.trades);
      setTradeDistribution(distribution);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Backtest failed');
    } finally {
      setIsRunning(false);
    }
  };

  const runComparisonHandler = async () => {
    setIsComparing(true);
    setComparisonResults([]);
    setError(null);

    try {
      const tf = timeframes.find((t) => t.value === selectedTimeframe);
      const klines = await fetchKlines(activeSymbol, selectedTimeframe, tf?.klines || 500);

      const ohlcData: OHLCData[] = klines.map((k) => ({
        time: k.time,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
        volume: k.volume,
      }));

      const results: BacktestResult[] = [];

      for (const strategyType of Object.keys(defaultStrategies) as StrategyType[]) {
        const config: BacktestConfig = {
          symbol: activeSymbol,
          strategy: {
            type: strategyType,
            params: defaultStrategies[strategyType].params,
          },
          initialCapital: parseFloat(initialCapital),
          positionSize: parseFloat(positionSize),
          stopLoss: parseFloat(stopLoss),
          takeProfit: parseFloat(takeProfit),
          tradingFee: parseFloat(tradingFee),
          allowShort,
        };

        const backtestResult = runBacktest(ohlcData, config);
        results.push(backtestResult);
      }

      setComparisonResults(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Comparison failed');
    } finally {
      setIsComparing(false);
    }
  };

  const exportResults = () => {
    if (!result) return;
    const csv = exportToCSV(result);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backtest_${result.config.symbol}_${result.config.strategy.type}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportReport = () => {
    if (!result || !monteCarlo) return;
    const report = generateReport(result, monteCarlo);
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backtest_report_${result.config.symbol}_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const updateParam = (key: string, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      setStrategyParams((prev) => ({ ...prev, [key]: numValue }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.nav.backtest}</h1>
          <p className="text-[#8b949e] mt-1">Test your strategies against historical data</p>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={runComparisonHandler}
            disabled={isRunning || isComparing}
            variant="outline"
            className="bg-[#21262d] border-[#30363d] text-white hover:bg-[#30363d]"
          >
            {isComparing ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Layers className="h-4 w-4 mr-2" />
            )}
            Compare All
          </Button>
          <Button
            onClick={runBacktestHandler}
            disabled={isRunning || isComparing}
            className="bg-[#238636] hover:bg-[#238636]/90"
          >
            {isRunning ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Play className="h-4 w-4 mr-2" />
            )}
            {isRunning ? 'Running...' : 'Run Backtest'}
          </Button>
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
              key={tf.value}
              variant={selectedTimeframe === tf.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedTimeframe(tf.value)}
              className={
                selectedTimeframe === tf.value
                  ? 'bg-[#238636] text-white'
                  : 'bg-[#21262d] text-[#8b949e] border-[#30363d] hover:bg-[#30363d]'
              }
            >
              {tf.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Strategy Comparison Results */}
      {comparisonResults.length > 0 && (
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#a371f7]" />
              Strategy Comparison
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[#8b949e] border-b border-[#30363d]">
                    <th className="text-left py-3 px-2">Strategy</th>
                    <th className="text-right py-3 px-2">Total P&L</th>
                    <th className="text-right py-3 px-2">Win Rate</th>
                    <th className="text-right py-3 px-2">Trades</th>
                    <th className="text-right py-3 px-2">Sharpe</th>
                    <th className="text-right py-3 px-2">Max DD</th>
                    <th className="text-right py-3 px-2">Profit Factor</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonResults
                    .sort((a, b) => b.metrics.totalPnL - a.metrics.totalPnL)
                    .map((r, i) => (
                      <tr
                        key={r.config.strategy.type}
                        className={`border-b border-[#21262d] ${i === 0 ? 'bg-[#3fb950]/10' : ''}`}
                      >
                        <td className="py-3 px-2">
                          <div className="flex items-center gap-2">
                            {i === 0 && <Badge className="bg-[#3fb950] text-black">Best</Badge>}
                            <span className="text-white font-medium">
                              {strategyDescriptions[r.config.strategy.type].name}
                            </span>
                          </div>
                        </td>
                        <td
                          className={`py-3 px-2 text-right font-mono ${
                            r.metrics.totalPnL >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
                          }`}
                        >
                          {formatCurrency(r.metrics.totalPnL)}
                        </td>
                        <td className="py-3 px-2 text-right text-white">
                          {r.metrics.winRate.toFixed(1)}%
                        </td>
                        <td className="py-3 px-2 text-right text-[#8b949e]">
                          {r.metrics.totalTrades}
                        </td>
                        <td className="py-3 px-2 text-right text-white">
                          {r.metrics.sharpeRatio.toFixed(2)}
                        </td>
                        <td className="py-3 px-2 text-right text-[#f85149]">
                          {r.metrics.maxDrawdownPercent.toFixed(1)}%
                        </td>
                        <td className="py-3 px-2 text-right text-white">
                          {r.metrics.profitFactor === Infinity
                            ? '∞'
                            : r.metrics.profitFactor.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Settings className="h-5 w-5 text-[#a371f7]" />
              Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Config Type Tabs */}
            <div className="flex gap-2">
              <button
                onClick={() => setConfigTab('presets')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  configTab === 'presets'
                    ? 'bg-[#58a6ff] text-white'
                    : 'bg-[#21262d] text-[#8b949e] hover:bg-[#30363d]'
                }`}
              >
                <Zap className="h-4 w-4 inline mr-1" />
                Presets
              </button>
              <button
                onClick={() => setConfigTab('custom')}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  configTab === 'custom'
                    ? 'bg-[#58a6ff] text-white'
                    : 'bg-[#21262d] text-[#8b949e] hover:bg-[#30363d]'
                }`}
              >
                <Settings className="h-4 w-4 inline mr-1" />
                Custom
              </button>
            </div>

            {configTab === 'presets' ? (
              /* Strategy Presets */
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {strategyPresets.map((preset) => (
                  <div
                    key={preset.id}
                    onClick={() => applyPreset(preset)}
                    className={`p-3 rounded-lg cursor-pointer transition-colors border ${
                      selectedStrategy === preset.strategy.type &&
                      JSON.stringify(strategyParams) === JSON.stringify(preset.strategy.params)
                        ? 'bg-[#58a6ff]/20 border-[#58a6ff]'
                        : 'bg-[#21262d] border-transparent hover:border-[#30363d]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-medium">{preset.name}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded capitalize ${getRiskColor(
                          preset.riskProfile
                        )}`}
                      >
                        {preset.riskProfile}
                      </span>
                    </div>
                    <p className="text-xs text-[#8b949e]">{preset.description}</p>
                    <div className="flex gap-2 mt-2 text-xs text-[#8b949e]">
                      <span>SL: {preset.stopLoss}%</span>
                      <span>TP: {preset.takeProfit}%</span>
                      <span>Size: {preset.positionSize}%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Custom Strategy Configuration */
              <>
                {/* Strategy Selection */}
                <div className="space-y-3">
                  <Label className="text-[#8b949e]">Strategy</Label>
                  {(Object.keys(strategyDescriptions) as StrategyType[]).map((strategy) => (
                    <div
                      key={strategy}
                      onClick={() => setSelectedStrategy(strategy)}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedStrategy === strategy
                          ? 'bg-[#58a6ff]/20 border border-[#58a6ff]'
                          : 'bg-[#21262d] border border-transparent hover:border-[#30363d]'
                      }`}
                    >
                      <p className="text-white font-medium">{strategyDescriptions[strategy].name}</p>
                      <p className="text-xs text-[#8b949e] mt-1">
                        {strategyDescriptions[strategy].description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Strategy Parameters */}
                <div className="space-y-3">
                  <Label className="text-[#8b949e]">Strategy Parameters</Label>
                  {Object.entries(strategyParams).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2">
                      <Label className="text-[#8b949e] text-sm flex-1 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </Label>
                      <Input
                        type="number"
                        value={value}
                        onChange={(e) => updateParam(key, e.target.value)}
                        className="w-24 bg-[#21262d] border-[#30363d] text-white"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Risk Management - Always visible */}
            <div className="space-y-3 pt-4 border-t border-[#30363d]">
              <Label className="text-[#8b949e]">Risk Management</Label>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-[#8b949e]">Initial Capital</Label>
                  <Input
                    type="number"
                    value={initialCapital}
                    onChange={(e) => setInitialCapital(e.target.value)}
                    className="bg-[#21262d] border-[#30363d] text-white"
                  />
                </div>
                <div>
                  <Label className="text-xs text-[#8b949e]">Position Size %</Label>
                  <Input
                    type="number"
                    value={positionSize}
                    onChange={(e) => setPositionSize(e.target.value)}
                    className="bg-[#21262d] border-[#30363d] text-white"
                  />
                </div>
                <div>
                  <Label className="text-xs text-[#8b949e]">Stop Loss %</Label>
                  <Input
                    type="number"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                    className="bg-[#21262d] border-[#30363d] text-white"
                  />
                </div>
                <div>
                  <Label className="text-xs text-[#8b949e]">Take Profit %</Label>
                  <Input
                    type="number"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(e.target.value)}
                    className="bg-[#21262d] border-[#30363d] text-white"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs text-[#8b949e]">Trading Fee %</Label>
                <Input
                  type="number"
                  value={tradingFee}
                  onChange={(e) => setTradingFee(e.target.value)}
                  className="bg-[#21262d] border-[#30363d] text-white"
                />
              </div>

              <div
                onClick={() => setAllowShort(!allowShort)}
                className={`p-3 rounded-lg cursor-pointer flex items-center justify-between ${
                  allowShort ? 'bg-[#f85149]/20' : 'bg-[#21262d]'
                }`}
              >
                <span className="text-sm text-white">Allow Short Selling</span>
                <div
                  className={`w-10 h-5 rounded-full transition-colors ${
                    allowShort ? 'bg-[#f85149]' : 'bg-[#30363d]'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full transform transition-transform mt-0.5 ${
                      allowShort ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'
                    }`}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Error */}
          {error && (
            <Card className="bg-[#f85149]/10 border-[#f85149]/30">
              <CardContent className="py-4">
                <p className="text-[#f85149]">{error}</p>
              </CardContent>
            </Card>
          )}

          {/* Loading/Empty State */}
          {!result && !isRunning && (
            <Card className="bg-[#161b22] border-[#30363d]">
              <CardContent className="py-20">
                <div className="text-center">
                  <FlaskConical className="h-16 w-16 text-[#30363d] mx-auto mb-4" />
                  <p className="text-[#8b949e] mb-2">Configure your strategy and run a backtest</p>
                  <p className="text-sm text-[#6e7681]">
                    Results will appear here with performance metrics
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {isRunning && (
            <Card className="bg-[#161b22] border-[#30363d]">
              <CardContent className="py-20">
                <div className="text-center">
                  <RefreshCw className="h-16 w-16 text-[#58a6ff] mx-auto mb-4 animate-spin" />
                  <p className="text-white">Running backtest...</p>
                  <p className="text-sm text-[#8b949e] mt-2">Analyzing historical data</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Results */}
          {result && (
            <>
              {/* Summary Metrics */}
              <Card className="bg-[#161b22] border-[#30363d]">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-[#58a6ff]" />
                      Backtest Results
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={exportResults}
                        className="bg-[#21262d] border-[#30363d] text-[#8b949e] hover:text-white"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        CSV
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={exportReport}
                        className="bg-[#21262d] border-[#30363d] text-[#8b949e] hover:text-white"
                      >
                        <FileText className="h-4 w-4 mr-1" />
                        Report
                      </Button>
                      <Badge
                        variant="outline"
                        className={
                          result.metrics.totalPnL >= 0
                            ? 'bg-[#3fb950]/20 text-[#3fb950] border-[#3fb950]/30'
                            : 'bg-[#f85149]/20 text-[#f85149] border-[#f85149]/30'
                        }
                      >
                        {result.metrics.totalPnL >= 0 ? 'Profitable' : 'Loss'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <MetricCard
                      title="Final Equity"
                      value={formatCurrency(result.metrics.finalEquity)}
                      subValue={formatPercent(result.metrics.totalPnLPercent)}
                      icon={DollarSign}
                      color={result.metrics.totalPnL >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}
                    />
                    <MetricCard
                      title="Total P&L"
                      value={formatCurrency(result.metrics.totalPnL)}
                      subValue={`After ${formatCurrency(result.metrics.totalFees)} fees`}
                      icon={result.metrics.totalPnL >= 0 ? TrendingUp : TrendingDown}
                      color={result.metrics.totalPnL >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}
                    />
                    <MetricCard
                      title="Win Rate"
                      value={`${result.metrics.winRate.toFixed(1)}%`}
                      subValue={`${result.metrics.winningTrades}W / ${result.metrics.losingTrades}L`}
                      icon={Target}
                    />
                    <MetricCard
                      title="Total Trades"
                      value={result.metrics.totalTrades.toString()}
                      subValue={`Avg P&L: ${formatCurrency(result.metrics.averagePnL)}`}
                      icon={Clock}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Analysis Tabs */}
              <Tabs defaultValue="performance" className="space-y-4">
                <TabsList className="bg-[#21262d] flex-wrap">
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                  <TabsTrigger value="montecarlo">Monte Carlo</TabsTrigger>
                  <TabsTrigger value="distribution">Distribution</TabsTrigger>
                  <TabsTrigger value="monthly">Monthly</TabsTrigger>
                  <TabsTrigger value="trades">Trades ({result.trades.length})</TabsTrigger>
                  <TabsTrigger value="equity">Equity</TabsTrigger>
                </TabsList>

                <TabsContent value="performance">
                  <Card className="bg-[#161b22] border-[#30363d]">
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-[#21262d] rounded-lg">
                          <p className="text-sm text-[#8b949e]">Profit Factor</p>
                          <p className="text-2xl font-bold text-white">
                            {result.metrics.profitFactor === Infinity
                              ? '∞'
                              : result.metrics.profitFactor.toFixed(2)}
                          </p>
                        </div>
                        <div className="p-4 bg-[#21262d] rounded-lg">
                          <p className="text-sm text-[#8b949e]">Sharpe Ratio</p>
                          <p className="text-2xl font-bold text-white">
                            {result.metrics.sharpeRatio.toFixed(2)}
                          </p>
                        </div>
                        <div className="p-4 bg-[#21262d] rounded-lg">
                          <p className="text-sm text-[#8b949e]">Max Drawdown</p>
                          <p className="text-2xl font-bold text-[#f85149]">
                            {result.metrics.maxDrawdownPercent.toFixed(2)}%
                          </p>
                        </div>
                        <div className="p-4 bg-[#21262d] rounded-lg">
                          <p className="text-sm text-[#8b949e]">Average Win</p>
                          <p className="text-xl font-bold text-[#3fb950]">
                            {formatCurrency(result.metrics.averageWin)}
                          </p>
                        </div>
                        <div className="p-4 bg-[#21262d] rounded-lg">
                          <p className="text-sm text-[#8b949e]">Average Loss</p>
                          <p className="text-xl font-bold text-[#f85149]">
                            {formatCurrency(result.metrics.averageLoss)}
                          </p>
                        </div>
                        <div className="p-4 bg-[#21262d] rounded-lg">
                          <p className="text-sm text-[#8b949e]">Largest Win</p>
                          <p className="text-xl font-bold text-[#3fb950]">
                            {formatCurrency(result.metrics.largestWin)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="montecarlo">
                  {monteCarlo && (
                    <Card className="bg-[#161b22] border-[#30363d]">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                          <Activity className="h-5 w-5 text-[#a371f7]" />
                          Monte Carlo Simulation (1000 runs)
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-4 bg-[#21262d] rounded-lg text-center">
                            <p className="text-sm text-[#8b949e]">Probability of Profit</p>
                            <p
                              className={`text-2xl font-bold ${
                                monteCarlo.probabilityOfProfit >= 50
                                  ? 'text-[#3fb950]'
                                  : 'text-[#f85149]'
                              }`}
                            >
                              {monteCarlo.probabilityOfProfit.toFixed(1)}%
                            </p>
                          </div>
                          <div className="p-4 bg-[#21262d] rounded-lg text-center">
                            <p className="text-sm text-[#8b949e]">Expected Return</p>
                            <p className="text-2xl font-bold text-white">
                              {formatCurrency(monteCarlo.expectedReturn)}
                            </p>
                          </div>
                          <div className="p-4 bg-[#21262d] rounded-lg text-center">
                            <p className="text-sm text-[#8b949e]">5th Percentile (Worst)</p>
                            <p className="text-2xl font-bold text-[#f85149]">
                              {formatCurrency(monteCarlo.percentile5)}
                            </p>
                          </div>
                          <div className="p-4 bg-[#21262d] rounded-lg text-center">
                            <p className="text-sm text-[#8b949e]">95th Percentile (Best)</p>
                            <p className="text-2xl font-bold text-[#3fb950]">
                              {formatCurrency(monteCarlo.percentile95)}
                            </p>
                          </div>
                        </div>

                        {/* Distribution visualization */}
                        <div>
                          <p className="text-sm text-[#8b949e] mb-2">Return Distribution</p>
                          <div className="h-32 flex items-end gap-0.5">
                            {monteCarlo.simulations.map((value, i) => {
                              const min = monteCarlo.worstCase;
                              const max = monteCarlo.bestCase;
                              const range = max - min || 1;
                              const height = ((value - min) / range) * 100;
                              const isProfit = value > parseFloat(initialCapital);

                              return (
                                <div
                                  key={i}
                                  className={`flex-1 min-w-[2px] rounded-t transition-colors ${
                                    isProfit ? 'bg-[#3fb950]/60' : 'bg-[#f85149]/60'
                                  }`}
                                  style={{ height: `${Math.max(5, height)}%` }}
                                />
                              );
                            })}
                          </div>
                          <div className="flex justify-between text-xs text-[#8b949e] mt-2">
                            <span>Worst: {formatCurrency(monteCarlo.worstCase)}</span>
                            <span>Median: {formatCurrency(monteCarlo.percentile50)}</span>
                            <span>Best: {formatCurrency(monteCarlo.bestCase)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="distribution">
                  {tradeDistribution && (
                    <Card className="bg-[#161b22] border-[#30363d]">
                      <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                          <PieChart className="h-5 w-5 text-[#f0883e]" />
                          Trade Distribution Analysis
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Streaks */}
                        <div className="grid grid-cols-3 gap-4">
                          <div className="p-4 bg-[#21262d] rounded-lg text-center">
                            <p className="text-sm text-[#8b949e]">Best Win Streak</p>
                            <p className="text-2xl font-bold text-[#3fb950]">
                              {tradeDistribution.winStreak}
                            </p>
                          </div>
                          <div className="p-4 bg-[#21262d] rounded-lg text-center">
                            <p className="text-sm text-[#8b949e]">Worst Loss Streak</p>
                            <p className="text-2xl font-bold text-[#f85149]">
                              {tradeDistribution.lossStreak}
                            </p>
                          </div>
                          <div className="p-4 bg-[#21262d] rounded-lg text-center">
                            <p className="text-sm text-[#8b949e]">Current Streak</p>
                            <p
                              className={`text-2xl font-bold ${
                                tradeDistribution.currentStreak.type === 'win'
                                  ? 'text-[#3fb950]'
                                  : 'text-[#f85149]'
                              }`}
                            >
                              {tradeDistribution.currentStreak.count}{' '}
                              {tradeDistribution.currentStreak.type === 'win' ? 'W' : 'L'}
                            </p>
                          </div>
                        </div>

                        {/* P&L Distribution */}
                        <div>
                          <p className="text-sm text-[#8b949e] mb-2">P&L Distribution</p>
                          <div className="space-y-2">
                            {tradeDistribution.profitDistribution.map((d) => {
                              const maxCount = Math.max(
                                ...tradeDistribution.profitDistribution.map((x) => x.count)
                              );
                              const width = maxCount > 0 ? (d.count / maxCount) * 100 : 0;
                              const isNegative = d.range.includes('-');

                              return (
                                <div key={d.range} className="flex items-center gap-2">
                                  <span className="text-xs text-[#8b949e] w-24">{d.range}</span>
                                  <div className="flex-1 h-6 bg-[#21262d] rounded overflow-hidden">
                                    <div
                                      className={`h-full rounded ${
                                        isNegative ? 'bg-[#f85149]' : 'bg-[#3fb950]'
                                      }`}
                                      style={{ width: `${width}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-white w-8 text-right">{d.count}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Day of Week Performance */}
                        <div>
                          <p className="text-sm text-[#8b949e] mb-2">Day of Week Performance</p>
                          <div className="grid grid-cols-7 gap-2">
                            {tradeDistribution.dayOfWeekPerformance.map((d) => (
                              <div key={d.day} className="p-2 bg-[#21262d] rounded text-center">
                                <p className="text-xs text-[#8b949e]">{d.day}</p>
                                <p className="text-sm font-bold text-white">{d.trades}</p>
                                <p
                                  className={`text-xs ${
                                    d.winRate >= 50 ? 'text-[#3fb950]' : 'text-[#f85149]'
                                  }`}
                                >
                                  {d.winRate.toFixed(0)}%
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="monthly">
                  <Card className="bg-[#161b22] border-[#30363d]">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-2">
                        <Calendar className="h-5 w-5 text-[#58a6ff]" />
                        Monthly Returns Heatmap
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {monthlyReturns.length === 0 ? (
                        <p className="text-center text-[#8b949e] py-8">
                          Not enough data for monthly analysis
                        </p>
                      ) : (
                        <div className="space-y-4">
                          <div className="grid grid-cols-13 gap-1 text-xs">
                            <div className="text-[#8b949e]">Year</div>
                            {monthNames.map((m) => (
                              <div key={m} className="text-[#8b949e] text-center">
                                {m}
                              </div>
                            ))}
                          </div>
                          {Array.from(new Set(monthlyReturns.map((r) => r.year))).map((year) => (
                            <div key={year} className="grid grid-cols-13 gap-1">
                              <div className="text-[#8b949e] text-xs">{year}</div>
                              {Array.from({ length: 12 }, (_, i) => {
                                const monthData = monthlyReturns.find(
                                  (r) => r.year === year && r.month === i
                                );
                                const ret = monthData?.return || 0;
                                const intensity = Math.min(Math.abs(ret) / 10, 1);

                                return (
                                  <div
                                    key={i}
                                    className="h-8 rounded flex items-center justify-center text-xs font-medium"
                                    style={{
                                      backgroundColor: monthData
                                        ? ret >= 0
                                          ? `rgba(63, 185, 80, ${0.2 + intensity * 0.6})`
                                          : `rgba(248, 81, 73, ${0.2 + intensity * 0.6})`
                                        : '#21262d',
                                      color: monthData ? 'white' : '#6e7681',
                                    }}
                                    title={
                                      monthData
                                        ? `${monthNames[i]} ${year}: ${ret.toFixed(2)}% (${
                                            monthData.trades
                                          } trades)`
                                        : 'No data'
                                    }
                                  >
                                    {monthData ? `${ret.toFixed(1)}%` : '-'}
                                  </div>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="trades">
                  <Card className="bg-[#161b22] border-[#30363d]">
                    <CardContent className="pt-6">
                      <div className="max-h-[400px] overflow-auto">
                        <table className="w-full text-sm">
                          <thead className="sticky top-0 bg-[#161b22]">
                            <tr className="text-[#8b949e] border-b border-[#30363d]">
                              <th className="text-left py-2 px-2">Entry</th>
                              <th className="text-left py-2 px-2">Exit</th>
                              <th className="text-left py-2 px-2">Side</th>
                              <th className="text-right py-2 px-2">Entry Price</th>
                              <th className="text-right py-2 px-2">Exit Price</th>
                              <th className="text-right py-2 px-2">P&L</th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.trades.map((trade, index) => (
                              <tr key={index} className="border-b border-[#21262d]">
                                <td className="py-2 px-2 text-[#8b949e]">
                                  {new Date(trade.entryTime).toLocaleDateString()}
                                </td>
                                <td className="py-2 px-2 text-[#8b949e]">
                                  {new Date(trade.exitTime).toLocaleDateString()}
                                </td>
                                <td className="py-2 px-2">
                                  <Badge
                                    variant="outline"
                                    className={
                                      trade.side === 'long'
                                        ? 'bg-[#3fb950]/20 text-[#3fb950] border-[#3fb950]/30'
                                        : 'bg-[#f85149]/20 text-[#f85149] border-[#f85149]/30'
                                    }
                                  >
                                    {trade.side.toUpperCase()}
                                  </Badge>
                                </td>
                                <td className="py-2 px-2 text-right text-white font-mono">
                                  {formatCurrency(trade.entryPrice)}
                                </td>
                                <td className="py-2 px-2 text-right text-white font-mono">
                                  {formatCurrency(trade.exitPrice)}
                                </td>
                                <td
                                  className={`py-2 px-2 text-right font-mono ${
                                    trade.pnl >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
                                  }`}
                                >
                                  {formatCurrency(trade.pnl)}
                                  <span className="text-xs ml-1">
                                    ({formatPercent(trade.pnlPercent)})
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {result.trades.length === 0 && (
                          <p className="text-center text-[#8b949e] py-8">No trades executed</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="equity">
                  <Card className="bg-[#161b22] border-[#30363d]">
                    <CardHeader>
                      <CardTitle className="text-white">Equity Curve & Drawdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {/* Equity Curve */}
                      <div className="mb-6">
                        <p className="text-sm text-[#8b949e] mb-2">Equity</p>
                        <div className="h-[200px] flex items-end gap-0.5">
                          {result.equityCurve
                            .filter((_, i) => i % Math.ceil(result.equityCurve.length / 100) === 0)
                            .map((point, index, arr) => {
                              const min = Math.min(...arr.map((p) => p.equity));
                              const max = Math.max(...arr.map((p) => p.equity));
                              const range = max - min || 1;
                              const height = ((point.equity - min) / range) * 100;
                              const isProfit = point.equity >= parseFloat(initialCapital);

                              return (
                                <div
                                  key={index}
                                  className={`flex-1 min-w-[2px] rounded-t ${
                                    isProfit ? 'bg-[#3fb950]' : 'bg-[#f85149]'
                                  }`}
                                  style={{ height: `${Math.max(5, height)}%` }}
                                  title={`${new Date(point.time).toLocaleDateString()}: ${formatCurrency(
                                    point.equity
                                  )}`}
                                />
                              );
                            })}
                        </div>
                      </div>

                      {/* Drawdown */}
                      <div>
                        <p className="text-sm text-[#8b949e] mb-2">Drawdown</p>
                        <div className="h-[100px] flex items-start gap-0.5">
                          {result.drawdownCurve
                            .filter((_, i) => i % Math.ceil(result.drawdownCurve.length / 100) === 0)
                            .map((point, index, arr) => {
                              const max = Math.max(...arr.map((p) => p.drawdown));
                              const height = max > 0 ? (point.drawdown / max) * 100 : 0;

                              return (
                                <div
                                  key={index}
                                  className="flex-1 min-w-[2px] rounded-b bg-[#f85149]/60"
                                  style={{ height: `${Math.max(2, height)}%` }}
                                  title={`${new Date(point.time).toLocaleDateString()}: -${point.drawdown.toFixed(
                                    2
                                  )}%`}
                                />
                              );
                            })}
                        </div>
                      </div>

                      <div className="flex justify-between text-xs text-[#8b949e] mt-4">
                        <span>Start: {formatCurrency(parseFloat(initialCapital))}</span>
                        <span>Max DD: -{result.metrics.maxDrawdownPercent.toFixed(2)}%</span>
                        <span>End: {formatCurrency(result.metrics.finalEquity)}</span>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </div>

      {/* Risk Disclaimer */}
      <Card className="bg-[#f85149]/5 border-[#f85149]/20">
        <CardContent className="py-4">
          <p className="text-sm text-[#f85149]/80 text-center">
            Past performance does not guarantee future results. Backtesting uses historical data and
            may not accurately predict live trading performance. {t.disclaimer.message}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
