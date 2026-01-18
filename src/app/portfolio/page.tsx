'use client';

import { useState, useEffect } from 'react';
import {
  Briefcase,
  TrendingUp,
  TrendingDown,
  PieChart,
  Calculator,
  Shield,
  RefreshCw,
  DollarSign,
  Percent,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/useTranslation';
import { fetchAllTickers } from '@/lib/binance';

// Mock portfolio data
const mockHoldings = [
  { asset: 'BTC', quantity: 0.5, avgPrice: 42000 },
  { asset: 'ETH', quantity: 5, avgPrice: 2200 },
  { asset: 'SOL', quantity: 50, avgPrice: 95 },
  { asset: 'BNB', quantity: 10, avgPrice: 310 },
  { asset: 'USDT', quantity: 5000, avgPrice: 1 },
];

interface HoldingWithPrice {
  asset: string;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPercent: number;
  allocation: number;
}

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

// Portfolio allocation colors
const allocationColors = [
  '#58a6ff',
  '#3fb950',
  '#f85149',
  '#a371f7',
  '#f0883e',
  '#8b949e',
];

export default function PortfolioPage() {
  const { t } = useTranslation();

  const [holdings, setHoldings] = useState<HoldingWithPrice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalValue, setTotalValue] = useState(0);
  const [totalPnL, setTotalPnL] = useState(0);

  // Position Sizing Calculator state
  const [accountSize, setAccountSize] = useState('10000');
  const [riskPercent, setRiskPercent] = useState('2');
  const [entryPrice, setEntryPrice] = useState('');
  const [stopLossPrice, setStopLossPrice] = useState('');
  const [positionResult, setPositionResult] = useState<{
    positionSize: number;
    riskAmount: number;
    units: number;
  } | null>(null);

  // Load current prices
  useEffect(() => {
    const loadPrices = async () => {
      setIsLoading(true);
      try {
        const tickers = await fetchAllTickers();
        const priceMap = new Map(
          tickers.map((t) => [t.symbol.replace('USDT', ''), parseFloat(t.price)])
        );

        // Always add USDT price
        priceMap.set('USDT', 1);

        let total = 0;
        let totalCost = 0;

        const enrichedHoldings = mockHoldings.map((h) => {
          const currentPrice = priceMap.get(h.asset) || h.avgPrice;
          const value = h.quantity * currentPrice;
          const cost = h.quantity * h.avgPrice;
          const pnl = value - cost;
          const pnlPercent = ((currentPrice - h.avgPrice) / h.avgPrice) * 100;

          total += value;
          totalCost += cost;

          return {
            ...h,
            currentPrice,
            value,
            pnl,
            pnlPercent,
            allocation: 0, // Will calculate after we have total
          };
        });

        // Calculate allocations
        const holdingsWithAllocation = enrichedHoldings.map((h) => ({
          ...h,
          allocation: (h.value / total) * 100,
        }));

        setHoldings(holdingsWithAllocation);
        setTotalValue(total);
        setTotalPnL(total - totalCost);
      } catch (error) {
        console.error('Failed to load prices:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPrices();
  }, []);

  // Position size calculator
  const calculatePositionSize = () => {
    const account = parseFloat(accountSize);
    const risk = parseFloat(riskPercent) / 100;
    const entry = parseFloat(entryPrice);
    const stopLoss = parseFloat(stopLossPrice);

    if (!account || !risk || !entry || !stopLoss) return;

    const riskAmount = account * risk;
    const priceDiff = Math.abs(entry - stopLoss);
    const units = riskAmount / priceDiff;
    const positionSize = units * entry;

    setPositionResult({
      positionSize,
      riskAmount,
      units,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.portfolio.title}</h1>
          <p className="text-[#8b949e] mt-1">Track your holdings and manage risk</p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => window.location.reload()}
          className="bg-[#21262d] border-[#30363d] text-[#8b949e] hover:bg-[#30363d]"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-5 w-5 text-[#58a6ff]" />
              <span className="text-[#8b949e]">Total Value</span>
            </div>
            <p className="text-3xl font-bold text-white">{formatCurrency(totalValue)}</p>
          </CardContent>
        </Card>

        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              {totalPnL >= 0 ? (
                <TrendingUp className="h-5 w-5 text-[#3fb950]" />
              ) : (
                <TrendingDown className="h-5 w-5 text-[#f85149]" />
              )}
              <span className="text-[#8b949e]">Total P&L</span>
            </div>
            <p
              className={`text-3xl font-bold ${
                totalPnL >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
              }`}
            >
              {formatCurrency(totalPnL)}
            </p>
            <p
              className={`text-sm ${totalPnL >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}`}
            >
              {formatPercent((totalPnL / (totalValue - totalPnL)) * 100)}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="h-5 w-5 text-[#a371f7]" />
              <span className="text-[#8b949e]">Assets</span>
            </div>
            <p className="text-3xl font-bold text-white">{holdings.length}</p>
            <p className="text-sm text-[#8b949e]">Tracked positions</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="holdings" className="space-y-4">
        <TabsList className="bg-[#21262d]">
          <TabsTrigger value="holdings">Holdings</TabsTrigger>
          <TabsTrigger value="allocation">Allocation</TabsTrigger>
          <TabsTrigger value="calculator">Position Calculator</TabsTrigger>
          <TabsTrigger value="risk">Risk Metrics</TabsTrigger>
        </TabsList>

        {/* Holdings Tab */}
        <TabsContent value="holdings">
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-[#58a6ff]" />
                {t.portfolio.holdings}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-10">
                  <RefreshCw className="h-8 w-8 text-[#58a6ff] animate-spin" />
                </div>
              ) : (
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[#8b949e] border-b border-[#30363d]">
                        <th className="text-left py-3 px-2">Asset</th>
                        <th className="text-right py-3 px-2">Quantity</th>
                        <th className="text-right py-3 px-2">Avg Price</th>
                        <th className="text-right py-3 px-2">Current Price</th>
                        <th className="text-right py-3 px-2">Value</th>
                        <th className="text-right py-3 px-2">P&L</th>
                        <th className="text-right py-3 px-2">Allocation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {holdings.map((holding, index) => (
                        <tr key={holding.asset} className="border-b border-[#21262d]">
                          <td className="py-3 px-2">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{
                                  backgroundColor: allocationColors[index % allocationColors.length],
                                }}
                              />
                              <span className="text-white font-medium">{holding.asset}</span>
                            </div>
                          </td>
                          <td className="py-3 px-2 text-right text-white font-mono">
                            {holding.quantity.toLocaleString()}
                          </td>
                          <td className="py-3 px-2 text-right text-[#8b949e] font-mono">
                            {formatCurrency(holding.avgPrice)}
                          </td>
                          <td className="py-3 px-2 text-right text-white font-mono">
                            {formatCurrency(holding.currentPrice)}
                          </td>
                          <td className="py-3 px-2 text-right text-white font-mono">
                            {formatCurrency(holding.value)}
                          </td>
                          <td
                            className={`py-3 px-2 text-right font-mono ${
                              holding.pnl >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
                            }`}
                          >
                            {formatCurrency(holding.pnl)}
                            <span className="text-xs ml-1">
                              ({formatPercent(holding.pnlPercent)})
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right text-[#8b949e]">
                            {holding.allocation.toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Allocation Tab */}
        <TabsContent value="allocation">
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <PieChart className="h-5 w-5 text-[#a371f7]" />
                {t.portfolio.allocation}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-8">
                {/* Visual pie chart */}
                <div className="flex-1 flex items-center justify-center">
                  <div className="relative w-64 h-64">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      {holdings.reduce(
                        (acc, holding, index) => {
                          const startAngle = acc.angle;
                          const sliceAngle = (holding.allocation / 100) * 360;
                          const endAngle = startAngle + sliceAngle;

                          const startRad = (startAngle * Math.PI) / 180;
                          const endRad = (endAngle * Math.PI) / 180;

                          const x1 = 50 + 40 * Math.cos(startRad);
                          const y1 = 50 + 40 * Math.sin(startRad);
                          const x2 = 50 + 40 * Math.cos(endRad);
                          const y2 = 50 + 40 * Math.sin(endRad);

                          const largeArc = sliceAngle > 180 ? 1 : 0;

                          const path = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`;

                          acc.paths.push(
                            <path
                              key={holding.asset}
                              d={path}
                              fill={allocationColors[index % allocationColors.length]}
                              stroke="#161b22"
                              strokeWidth="1"
                              className="hover:opacity-80 transition-opacity cursor-pointer"
                            />
                          );

                          acc.angle = endAngle;
                          return acc;
                        },
                        { paths: [] as React.ReactElement[], angle: 0 }
                      ).paths}
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-white">
                          {formatCurrency(totalValue)}
                        </p>
                        <p className="text-xs text-[#8b949e]">Total Value</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex-1 space-y-3">
                  {holdings.map((holding, index) => (
                    <div
                      key={holding.asset}
                      className="flex items-center justify-between p-3 bg-[#21262d] rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded"
                          style={{
                            backgroundColor: allocationColors[index % allocationColors.length],
                          }}
                        />
                        <span className="text-white font-medium">{holding.asset}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-white">{holding.allocation.toFixed(1)}%</p>
                        <p className="text-xs text-[#8b949e]">{formatCurrency(holding.value)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Position Calculator Tab */}
        <TabsContent value="calculator">
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Calculator className="h-5 w-5 text-[#58a6ff]" />
                Position Size Calculator
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-[#8b949e]">Account Size ($)</Label>
                    <Input
                      type="number"
                      value={accountSize}
                      onChange={(e) => setAccountSize(e.target.value)}
                      className="bg-[#21262d] border-[#30363d] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[#8b949e]">Risk Per Trade (%)</Label>
                    <Input
                      type="number"
                      value={riskPercent}
                      onChange={(e) => setRiskPercent(e.target.value)}
                      className="bg-[#21262d] border-[#30363d] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[#8b949e]">Entry Price ($)</Label>
                    <Input
                      type="number"
                      value={entryPrice}
                      onChange={(e) => setEntryPrice(e.target.value)}
                      placeholder="e.g., 45000"
                      className="bg-[#21262d] border-[#30363d] text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[#8b949e]">Stop Loss Price ($)</Label>
                    <Input
                      type="number"
                      value={stopLossPrice}
                      onChange={(e) => setStopLossPrice(e.target.value)}
                      placeholder="e.g., 43000"
                      className="bg-[#21262d] border-[#30363d] text-white mt-1"
                    />
                  </div>

                  <Button
                    onClick={calculatePositionSize}
                    className="w-full bg-[#238636] hover:bg-[#238636]/90"
                  >
                    Calculate Position Size
                  </Button>
                </div>

                <div className="space-y-4">
                  {positionResult ? (
                    <>
                      <div className="p-4 bg-[#21262d] rounded-lg">
                        <p className="text-sm text-[#8b949e] mb-1">Position Size</p>
                        <p className="text-2xl font-bold text-white">
                          {formatCurrency(positionResult.positionSize)}
                        </p>
                      </div>

                      <div className="p-4 bg-[#21262d] rounded-lg">
                        <p className="text-sm text-[#8b949e] mb-1">Units to Buy</p>
                        <p className="text-2xl font-bold text-white">
                          {positionResult.units.toFixed(6)}
                        </p>
                      </div>

                      <div className="p-4 bg-[#f85149]/10 rounded-lg border border-[#f85149]/20">
                        <p className="text-sm text-[#8b949e] mb-1">Risk Amount</p>
                        <p className="text-2xl font-bold text-[#f85149]">
                          {formatCurrency(positionResult.riskAmount)}
                        </p>
                        <p className="text-xs text-[#8b949e] mt-1">
                          {riskPercent}% of account if stop loss is hit
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center text-[#8b949e]">
                        <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Enter values to calculate position size</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Risk Metrics Tab */}
        <TabsContent value="risk">
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Shield className="h-5 w-5 text-[#f0883e]" />
                Risk Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-[#21262d] rounded-lg">
                  <p className="text-sm text-[#8b949e] mb-2">Portfolio Beta</p>
                  <p className="text-2xl font-bold text-white">1.25</p>
                  <p className="text-xs text-[#8b949e] mt-1">
                    Higher volatility than market average
                  </p>
                </div>

                <div className="p-4 bg-[#21262d] rounded-lg">
                  <p className="text-sm text-[#8b949e] mb-2">Value at Risk (95%)</p>
                  <p className="text-2xl font-bold text-[#f85149]">
                    {formatCurrency(totalValue * 0.08)}
                  </p>
                  <p className="text-xs text-[#8b949e] mt-1">Max daily loss (95% confidence)</p>
                </div>

                <div className="p-4 bg-[#21262d] rounded-lg">
                  <p className="text-sm text-[#8b949e] mb-2">Concentration Risk</p>
                  <p className="text-2xl font-bold text-[#f0883e]">Medium</p>
                  <p className="text-xs text-[#8b949e] mt-1">
                    Top 2 assets: {(holdings.slice(0, 2).reduce((a, h) => a + h.allocation, 0)).toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-[#f0883e]/10 rounded-lg border border-[#f0883e]/20">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-[#f0883e] mt-0.5" />
                  <div>
                    <p className="text-white font-medium">Risk Assessment</p>
                    <p className="text-sm text-[#8b949e] mt-1">
                      Your portfolio has moderate concentration in top assets. Consider diversifying
                      to reduce single-asset risk. Crypto assets are highly volatile - never invest
                      more than you can afford to lose.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <h4 className="text-white font-medium">Correlation Matrix</h4>
                <div className="overflow-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr>
                        <th className="p-2"></th>
                        {holdings.slice(0, 5).map((h) => (
                          <th key={h.asset} className="p-2 text-[#8b949e]">
                            {h.asset}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {holdings.slice(0, 5).map((h1, i) => (
                        <tr key={h1.asset}>
                          <td className="p-2 text-[#8b949e] font-medium">{h1.asset}</td>
                          {holdings.slice(0, 5).map((h2, j) => {
                            // Mock correlation values
                            const corr =
                              i === j ? 1 : 0.4 + Math.random() * 0.5;
                            const color =
                              corr > 0.7
                                ? 'bg-[#f85149]/30'
                                : corr > 0.4
                                ? 'bg-[#f0883e]/30'
                                : 'bg-[#3fb950]/30';
                            return (
                              <td key={h2.asset} className={`p-2 text-center ${color} text-white`}>
                                {corr.toFixed(2)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-[#8b949e]">
                  High correlation (red) means assets move together - less diversification benefit
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Risk Disclaimer */}
      <Card className="bg-[#f85149]/5 border-[#f85149]/20">
        <CardContent className="py-4">
          <p className="text-sm text-[#f85149]/80 text-center">{t.disclaimer.message}</p>
        </CardContent>
      </Card>
    </div>
  );
}
