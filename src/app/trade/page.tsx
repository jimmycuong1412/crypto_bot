'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { TradingChart } from '@/components/charts/TradingChart';
import { useTranslation } from '@/hooks/useTranslation';
import { useStore } from '@/store/useStore';
import { getBinanceWebSocket, streams, fetchTicker } from '@/lib/binance';

const symbols = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT'];

// Mock wallet for demo mode
const demoWallet = {
  USDT: 10000,
  BTC: 0,
  ETH: 0,
  SOL: 0,
  BNB: 0,
};

function formatCurrency(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export default function TradePage() {
  const { t } = useTranslation();
  const { activeSymbol, setActiveSymbol } = useStore();

  // Price state
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);
  const [priceChangePercent, setPriceChangePercent] = useState(0);
  const [high24h, setHigh24h] = useState(0);
  const [low24h, setLow24h] = useState(0);
  const [volume24h, setVolume24h] = useState(0);

  // Order form state
  const [orderSide, setOrderSide] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState('');

  // Load initial price
  useEffect(() => {
    const loadTicker = async () => {
      try {
        const ticker = await fetchTicker(activeSymbol);
        setCurrentPrice(parseFloat(ticker.price));
        setPriceChange(parseFloat(ticker.priceChange));
        setPriceChangePercent(parseFloat(ticker.priceChangePercent));
        setHigh24h(parseFloat(ticker.high));
        setLow24h(parseFloat(ticker.low));
        setVolume24h(parseFloat(ticker.volume));
        setPrice(parseFloat(ticker.price).toFixed(2));
      } catch (error) {
        console.error('Failed to load ticker:', error);
      }
    };

    loadTicker();
  }, [activeSymbol]);

  // WebSocket for real-time price updates
  useEffect(() => {
    const ws = getBinanceWebSocket();
    ws.connect([streams.ticker(activeSymbol)]);

    const unsubscribe = ws.onMessage(streams.ticker(activeSymbol), (data) => {
      setCurrentPrice(parseFloat(data.c));
      setPriceChange(parseFloat(data.p));
      setPriceChangePercent(parseFloat(data.P));
      setHigh24h(parseFloat(data.h));
      setLow24h(parseFloat(data.l));
      setVolume24h(parseFloat(data.v));
    });

    return () => {
      unsubscribe();
      ws.disconnect();
    };
  }, [activeSymbol]);

  const baseAsset = activeSymbol.replace('USDT', '');
  const total = parseFloat(price || '0') * parseFloat(amount || '0');

  const handlePlaceOrder = () => {
    // Demo order placement
    alert(`Demo Order: ${orderSide.toUpperCase()} ${amount} ${baseAsset} @ ${orderType === 'market' ? 'Market' : formatCurrency(parseFloat(price))}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t.trade.title}</h1>
          <p className="text-[#8b949e] mt-1">
            Real-time trading with live market data
          </p>
        </div>

        {/* Symbol selector */}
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
                  : 'bg-[#21262d] text-[#8b949e] border-[#30363d] hover:bg-[#30363d] hover:text-white'
              }
            >
              {symbol.replace('USDT', '/USDT')}
            </Button>
          ))}
        </div>
      </div>

      {/* Price info bar */}
      <Card className="bg-[#161b22] border-[#30363d]">
        <CardContent className="py-4">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-3xl font-bold text-white">
                {formatCurrency(currentPrice, currentPrice < 1 ? 6 : 2)}
              </p>
              <p
                className={`flex items-center text-sm ${
                  priceChangePercent >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
                }`}
              >
                {priceChangePercent >= 0 ? (
                  <ArrowUpRight className="h-4 w-4 mr-1" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 mr-1" />
                )}
                {formatCurrency(Math.abs(priceChange))} ({formatPercent(priceChangePercent)})
              </p>
            </div>

            <div className="flex gap-6 text-sm">
              <div>
                <p className="text-[#8b949e]">24h High</p>
                <p className="text-white font-medium">{formatCurrency(high24h)}</p>
              </div>
              <div>
                <p className="text-[#8b949e]">24h Low</p>
                <p className="text-white font-medium">{formatCurrency(low24h)}</p>
              </div>
              <div>
                <p className="text-[#8b949e]">24h Volume</p>
                <p className="text-white font-medium">
                  {volume24h.toLocaleString()} {baseAsset}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main content */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Chart - 3 columns */}
        <div className="xl:col-span-3">
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">{activeSymbol}</CardTitle>
                <div className="flex gap-2">
                  {['1m', '5m', '15m', '1h', '4h', '1d'].map((tf) => (
                    <Badge
                      key={tf}
                      variant="outline"
                      className="cursor-pointer bg-[#21262d] border-[#30363d] text-[#8b949e] hover:bg-[#30363d]"
                    >
                      {tf}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <TradingChart symbol={activeSymbol} height={450} />
            </CardContent>
          </Card>
        </div>

        {/* Order form - 1 column */}
        <div className="space-y-4">
          {/* Wallet */}
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader className="pb-2">
              <CardTitle className="text-white flex items-center gap-2">
                <Wallet className="h-5 w-5 text-[#58a6ff]" />
                Demo Wallet
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#8b949e]">USDT</span>
                  <span className="text-white font-mono">
                    {demoWallet.USDT.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8b949e]">{baseAsset}</span>
                  <span className="text-white font-mono">0.00</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order form */}
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardContent className="pt-6">
              {/* Buy/Sell tabs */}
              <div className="flex rounded-lg overflow-hidden mb-4">
                <button
                  onClick={() => setOrderSide('buy')}
                  className={`flex-1 py-3 font-semibold transition-colors ${
                    orderSide === 'buy'
                      ? 'bg-[#3fb950] text-white'
                      : 'bg-[#21262d] text-[#8b949e] hover:text-white'
                  }`}
                >
                  {t.trade.buy}
                </button>
                <button
                  onClick={() => setOrderSide('sell')}
                  className={`flex-1 py-3 font-semibold transition-colors ${
                    orderSide === 'sell'
                      ? 'bg-[#f85149] text-white'
                      : 'bg-[#21262d] text-[#8b949e] hover:text-white'
                  }`}
                >
                  {t.trade.sell}
                </button>
              </div>

              {/* Order type */}
              <Tabs value={orderType} onValueChange={(v) => setOrderType(v as 'market' | 'limit')}>
                <TabsList className="w-full bg-[#21262d]">
                  <TabsTrigger value="market" className="flex-1">
                    {t.trade.market}
                  </TabsTrigger>
                  <TabsTrigger value="limit" className="flex-1">
                    {t.trade.limit}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="market" className="space-y-4 mt-4">
                  <div>
                    <Label className="text-[#8b949e]">{t.trade.amount}</Label>
                    <div className="relative mt-1">
                      <Input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="bg-[#21262d] border-[#30363d] text-white pr-16"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b949e]">
                        {baseAsset}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {[25, 50, 75, 100].map((pct) => (
                      <Button
                        key={pct}
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-[#21262d] border-[#30363d] text-[#8b949e] hover:bg-[#30363d]"
                        onClick={() => {
                          const maxAmount = orderSide === 'buy'
                            ? (demoWallet.USDT * pct / 100) / currentPrice
                            : 0;
                          setAmount(maxAmount.toFixed(6));
                        }}
                      >
                        {pct}%
                      </Button>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#30363d]">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-[#8b949e]">{t.trade.total}</span>
                      <span className="text-white">
                        {formatCurrency(parseFloat(amount || '0') * currentPrice)}
                      </span>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="limit" className="space-y-4 mt-4">
                  <div>
                    <Label className="text-[#8b949e]">{t.trade.price}</Label>
                    <div className="relative mt-1">
                      <Input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="0.00"
                        className="bg-[#21262d] border-[#30363d] text-white pr-16"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b949e]">
                        USDT
                      </span>
                    </div>
                  </div>

                  <div>
                    <Label className="text-[#8b949e]">{t.trade.amount}</Label>
                    <div className="relative mt-1">
                      <Input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="bg-[#21262d] border-[#30363d] text-white pr-16"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b949e]">
                        {baseAsset}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {[25, 50, 75, 100].map((pct) => (
                      <Button
                        key={pct}
                        variant="outline"
                        size="sm"
                        className="flex-1 bg-[#21262d] border-[#30363d] text-[#8b949e] hover:bg-[#30363d]"
                      >
                        {pct}%
                      </Button>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#30363d]">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-[#8b949e]">{t.trade.total}</span>
                      <span className="text-white">{formatCurrency(total)}</span>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Place order button */}
              <Button
                onClick={handlePlaceOrder}
                className={`w-full mt-4 ${
                  orderSide === 'buy'
                    ? 'bg-[#3fb950] hover:bg-[#3fb950]/90'
                    : 'bg-[#f85149] hover:bg-[#f85149]/90'
                }`}
              >
                {orderSide === 'buy' ? t.trade.buy : t.trade.sell} {baseAsset}
              </Button>

              <p className="text-xs text-center text-[#8b949e] mt-2">
                {t.trade.available}: {formatCurrency(demoWallet.USDT)} USDT
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Risk Disclaimer */}
      <Card className="bg-[#f85149]/5 border-[#f85149]/20">
        <CardContent className="py-4">
          <p className="text-sm text-[#f85149]/80 text-center">
            {t.disclaimer.message}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
