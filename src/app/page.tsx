'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Activity,
  Target,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Gauge,
  Flame,
  Snowflake,
  Globe,
  Clock,
  Zap,
  RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from '@/hooks/useTranslation';
import {
  getWhaleStats,
  severityColors,
  impactColors,
  WhaleAlert,
} from '@/lib/whaleTracker';
import {
  generateMockNews,
  sentimentColors,
  categoryColors,
  categoryLabels,
  NewsItem,
} from '@/lib/newsAggregator';

// Mock data for dashboard
const portfolioStats = {
  totalValue: 12547.83,
  todayPnL: 234.56,
  todayPnLPercent: 1.9,
  totalPnL: 2547.83,
  totalPnLPercent: 25.47,
  winRate: 68.5,
  openPositions: 3,
  activeOrders: 2,
};

const recentTrades = [
  { symbol: 'BTCUSDT', side: 'BUY', price: 43250.0, amount: 0.1, time: '10:23:45' },
  { symbol: 'ETHUSDT', side: 'SELL', price: 2650.0, amount: 1.5, time: '09:45:12' },
  { symbol: 'SOLUSDT', side: 'BUY', price: 98.5, amount: 10, time: '09:12:33' },
  { symbol: 'BNBUSDT', side: 'BUY', price: 315.2, amount: 2, time: '08:56:21' },
];

const marketOverview = [
  { symbol: 'BTC', name: 'Bitcoin', price: 43250.0, change: 2.34 },
  { symbol: 'ETH', name: 'Ethereum', price: 2650.0, change: -1.23 },
  { symbol: 'SOL', name: 'Solana', price: 98.5, change: 5.67 },
  { symbol: 'BNB', name: 'Binance Coin', price: 315.2, change: 0.89 },
  { symbol: 'XRP', name: 'Ripple', price: 0.62, change: -0.45 },
  { symbol: 'DOGE', name: 'Dogecoin', price: 0.082, change: 3.21 },
];

// Fear & Greed Index data
interface FearGreedData {
  value: number;
  classification: 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed';
  timestamp: number;
  previousClose: number;
  weekAgo: number;
  monthAgo: number;
}

// Simulated Fear & Greed data (in production, fetch from alternative.me API)
const mockFearGreedData: FearGreedData = {
  value: 72,
  classification: 'Greed',
  timestamp: Date.now(),
  previousClose: 68,
  weekAgo: 55,
  monthAgo: 42,
};

// Market stats
interface MarketStats {
  totalMarketCap: number;
  totalVolume24h: number;
  btcDominance: number;
  ethDominance: number;
  activeCoins: number;
  exchanges: number;
}

const mockMarketStats: MarketStats = {
  totalMarketCap: 1720000000000,
  totalVolume24h: 78500000000,
  btcDominance: 52.4,
  ethDominance: 17.8,
  activeCoins: 10234,
  exchanges: 732,
};

// Trending coins
const trendingCoins = [
  { symbol: 'PEPE', name: 'Pepe', change: 45.2, volume: '2.1B' },
  { symbol: 'WIF', name: 'dogwifhat', change: 28.7, volume: '890M' },
  { symbol: 'BONK', name: 'Bonk', change: 18.3, volume: '456M' },
  { symbol: 'JUP', name: 'Jupiter', change: 12.1, volume: '320M' },
];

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

function formatLargeNumber(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  return formatCurrency(value);
}

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getFearGreedColor(value: number): string {
  if (value <= 20) return '#f85149'; // Extreme Fear - Red
  if (value <= 40) return '#f0883e'; // Fear - Orange
  if (value <= 60) return '#d29922'; // Neutral - Yellow
  if (value <= 80) return '#3fb950'; // Greed - Green
  return '#238636'; // Extreme Greed - Dark Green
}

function getFearGreedIcon(value: number) {
  if (value <= 40) return Snowflake;
  if (value >= 60) return Flame;
  return Gauge;
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const [fearGreedData, setFearGreedData] = useState<FearGreedData>(mockFearGreedData);
  const [marketStats, setMarketStats] = useState<MarketStats>(mockMarketStats);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [whaleAlerts, setWhaleAlerts] = useState<WhaleAlert[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);

  // Load whale alerts and news on mount
  useEffect(() => {
    const stats = getWhaleStats();
    setWhaleAlerts(stats.alerts);
    setNewsItems(generateMockNews());
  }, []);

  // Simulate data refresh
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate slight changes in Fear & Greed
      setFearGreedData(prev => ({
        ...prev,
        value: Math.max(0, Math.min(100, prev.value + (Math.random() - 0.5) * 2)),
        timestamp: Date.now(),
      }));
      setLastUpdate(new Date());

      // Refresh whale alerts
      const stats = getWhaleStats();
      setWhaleAlerts(stats.alerts);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const FearGreedIcon = getFearGreedIcon(fearGreedData.value);

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t.dashboard.title}</h1>
        <p className="text-[#8b949e] mt-1">
          Welcome back! Here&apos;s your trading overview.
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Value */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[#8b949e]">
              {t.dashboard.totalValue}
            </CardTitle>
            <Wallet className="h-4 w-4 text-[#58a6ff]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {formatCurrency(portfolioStats.totalValue)}
            </div>
            <p className="text-xs text-[#3fb950] flex items-center mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              {formatPercent(portfolioStats.totalPnLPercent)} all time
            </p>
          </CardContent>
        </Card>

        {/* Today's P&L */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[#8b949e]">
              {t.dashboard.todayPnL}
            </CardTitle>
            <Activity className="h-4 w-4 text-[#3fb950]" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                portfolioStats.todayPnL >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
              }`}
            >
              {portfolioStats.todayPnL >= 0 ? '+' : ''}
              {formatCurrency(portfolioStats.todayPnL)}
            </div>
            <p
              className={`text-xs flex items-center mt-1 ${
                portfolioStats.todayPnLPercent >= 0
                  ? 'text-[#3fb950]'
                  : 'text-[#f85149]'
              }`}
            >
              {portfolioStats.todayPnLPercent >= 0 ? (
                <TrendingUp className="h-3 w-3 mr-1" />
              ) : (
                <TrendingDown className="h-3 w-3 mr-1" />
              )}
              {formatPercent(portfolioStats.todayPnLPercent)} today
            </p>
          </CardContent>
        </Card>

        {/* Win Rate */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[#8b949e]">
              {t.dashboard.winRate}
            </CardTitle>
            <Target className="h-4 w-4 text-[#a371f7]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {portfolioStats.winRate}%
            </div>
            <p className="text-xs text-[#8b949e] mt-1">
              Last 30 days performance
            </p>
          </CardContent>
        </Card>

        {/* Open Positions */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-[#8b949e]">
              {t.dashboard.openPositions}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-[#f0883e]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {portfolioStats.openPositions}
            </div>
            <p className="text-xs text-[#8b949e] mt-1">
              {portfolioStats.activeOrders} active orders
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Fear & Greed Index + Market Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Fear & Greed Index - Featured */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <Gauge className="h-5 w-5" />
                Fear & Greed Index
              </CardTitle>
              <button
                onClick={() => setLastUpdate(new Date())}
                className="p-1.5 hover:bg-[#30363d] rounded transition-colors"
              >
                <RefreshCw className="h-4 w-4 text-[#8b949e]" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Gauge Visualization */}
            <div className="relative flex flex-col items-center py-4">
              {/* Semi-circular gauge */}
              <div className="relative w-48 h-24 overflow-hidden">
                <div
                  className="absolute inset-0 rounded-t-full"
                  style={{
                    background: 'conic-gradient(from 180deg, #f85149 0deg, #f0883e 45deg, #d29922 90deg, #3fb950 135deg, #238636 180deg)',
                    clipPath: 'polygon(0 100%, 100% 100%, 100% 0, 0 0)',
                  }}
                />
                <div className="absolute inset-2 bg-[#161b22] rounded-t-full" />
                {/* Needle */}
                <div
                  className="absolute bottom-0 left-1/2 w-1 h-20 bg-white origin-bottom transition-transform duration-500"
                  style={{
                    transform: `translateX(-50%) rotate(${(fearGreedData.value / 100) * 180 - 90}deg)`,
                  }}
                />
                <div className="absolute bottom-0 left-1/2 w-4 h-4 bg-white rounded-full -translate-x-1/2 translate-y-1/2" />
              </div>

              {/* Value Display */}
              <div className="mt-4 text-center">
                <div
                  className="text-4xl font-bold"
                  style={{ color: getFearGreedColor(fearGreedData.value) }}
                >
                  {Math.round(fearGreedData.value)}
                </div>
                <div
                  className="text-lg font-medium mt-1 flex items-center justify-center gap-2"
                  style={{ color: getFearGreedColor(fearGreedData.value) }}
                >
                  <FearGreedIcon className="h-5 w-5" />
                  {fearGreedData.classification}
                </div>
              </div>

              {/* Historical comparison */}
              <div className="w-full mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#21262d] rounded-lg p-2">
                  <p className="text-xs text-[#8b949e]">Yesterday</p>
                  <p className="text-sm font-medium text-white">{fearGreedData.previousClose}</p>
                </div>
                <div className="bg-[#21262d] rounded-lg p-2">
                  <p className="text-xs text-[#8b949e]">Week Ago</p>
                  <p className="text-sm font-medium text-white">{fearGreedData.weekAgo}</p>
                </div>
                <div className="bg-[#21262d] rounded-lg p-2">
                  <p className="text-xs text-[#8b949e]">Month Ago</p>
                  <p className="text-sm font-medium text-white">{fearGreedData.monthAgo}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1 text-xs text-[#8b949e] mt-2">
              <Clock className="h-3 w-3" />
              Updated {lastUpdate.toLocaleTimeString()}
            </div>
          </CardContent>
        </Card>

        {/* Global Market Stats */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader className="pb-2">
            <CardTitle className="text-white flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Global Market
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-[#21262d] rounded-lg">
              <span className="text-[#8b949e]">Total Market Cap</span>
              <span className="font-medium text-white">{formatLargeNumber(marketStats.totalMarketCap)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-[#21262d] rounded-lg">
              <span className="text-[#8b949e]">24h Volume</span>
              <span className="font-medium text-white">{formatLargeNumber(marketStats.totalVolume24h)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-[#21262d] rounded-lg">
              <span className="text-[#8b949e]">BTC Dominance</span>
              <span className="font-medium text-[#f7931a]">{marketStats.btcDominance}%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-[#21262d] rounded-lg">
              <span className="text-[#8b949e]">ETH Dominance</span>
              <span className="font-medium text-[#627eea]">{marketStats.ethDominance}%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-[#21262d] rounded-lg">
              <span className="text-[#8b949e]">Active Cryptocurrencies</span>
              <span className="font-medium text-white">{marketStats.activeCoins.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        {/* Trending Coins */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader className="pb-2">
            <CardTitle className="text-white flex items-center gap-2">
              <Zap className="h-5 w-5 text-[#f0883e]" />
              Trending Now
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {trendingCoins.map((coin, index) => (
              <div
                key={coin.symbol}
                className="flex items-center justify-between p-3 bg-[#21262d] rounded-lg hover:bg-[#30363d] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-[#f0883e]">#{index + 1}</span>
                  <div>
                    <p className="font-medium text-white">{coin.symbol}</p>
                    <p className="text-xs text-[#8b949e]">{coin.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[#3fb950] font-medium">+{coin.change}%</p>
                  <p className="text-xs text-[#8b949e]">Vol: {coin.volume}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Market Overview - 2 columns */}
        <Card className="lg:col-span-2 bg-[#161b22] border-[#30363d]">
          <CardHeader>
            <CardTitle className="text-white">{t.dashboard.marketOverview}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {marketOverview.map((coin) => (
                <div
                  key={coin.symbol}
                  className="flex items-center justify-between p-3 bg-[#21262d] rounded-lg hover:bg-[#30363d] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#30363d] flex items-center justify-center">
                      <span className="text-sm font-bold text-white">
                        {coin.symbol.slice(0, 2)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-white">{coin.symbol}</p>
                      <p className="text-sm text-[#8b949e]">{coin.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-white">
                      {formatCurrency(coin.price)}
                    </p>
                    <p
                      className={`text-sm flex items-center justify-end ${
                        coin.change >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
                      }`}
                    >
                      {coin.change >= 0 ? (
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3 mr-1" />
                      )}
                      {formatPercent(coin.change)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Trades - 1 column */}
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardHeader>
            <CardTitle className="text-white">{t.dashboard.recentTrades}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentTrades.map((trade, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-[#21262d] rounded-lg"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${
                          trade.side === 'BUY'
                            ? 'bg-[#3fb950]/10 text-[#3fb950]'
                            : 'bg-[#f85149]/10 text-[#f85149]'
                        }`}
                      >
                        {trade.side}
                      </span>
                      <span className="font-medium text-white">{trade.symbol}</span>
                    </div>
                    <p className="text-sm text-[#8b949e] mt-1">{trade.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-white">
                      {formatCurrency(trade.price)}
                    </p>
                    <p className="text-sm text-[#8b949e]">{trade.amount}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Whale Alerts Section */}
      <Card className="bg-[#161b22] border-[#30363d]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#a371f7]" />
              Whale Alerts
            </CardTitle>
            <span className="text-xs text-[#8b949e] bg-[#21262d] px-2 py-1 rounded">
              Live On-Chain Data
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {whaleAlerts.length === 0 ? (
            <p className="text-center text-[#8b949e] py-8">No recent whale alerts</p>
          ) : (
            <div className="space-y-3">
              {whaleAlerts.slice(0, 5).map((alert) => (
                <div
                  key={alert.id}
                  className="p-4 bg-[#21262d] rounded-lg border-l-4 hover:bg-[#30363d] transition-colors"
                  style={{ borderLeftColor: severityColors[alert.severity] }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: `${severityColors[alert.severity]}20`,
                            color: severityColors[alert.severity],
                          }}
                        >
                          {alert.severity.toUpperCase()}
                        </span>
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded flex items-center gap-1"
                          style={{
                            backgroundColor: `${impactColors[alert.impact]}20`,
                            color: impactColors[alert.impact],
                          }}
                        >
                          {alert.impact === 'bullish' && <TrendingUp className="h-3 w-3" />}
                          {alert.impact === 'bearish' && <TrendingDown className="h-3 w-3" />}
                          {alert.impact.charAt(0).toUpperCase() + alert.impact.slice(1)}
                        </span>
                      </div>
                      <h4 className="font-medium text-white">{alert.title}</h4>
                      <p className="text-sm text-[#8b949e] mt-1">{alert.description}</p>
                    </div>
                    <div className="text-right text-xs text-[#8b949e] whitespace-nowrap">
                      {formatTimeAgo(alert.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Latest News Section */}
      <Card className="bg-[#161b22] border-[#30363d]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#58a6ff]" />
              Latest Crypto News
            </CardTitle>
            <div className="flex gap-2">
              {(['market', 'regulation', 'technology', 'defi'] as const).map((cat) => (
                <span
                  key={cat}
                  className="text-xs px-2 py-1 rounded cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ backgroundColor: `${categoryColors[cat]}20`, color: categoryColors[cat] }}
                >
                  {categoryLabels[cat]}
                </span>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {newsItems.slice(0, 6).map((news) => (
              <div
                key={news.id}
                className="p-4 bg-[#21262d] rounded-lg hover:bg-[#30363d] transition-colors cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: `${categoryColors[news.category]}20`,
                          color: categoryColors[news.category],
                        }}
                      >
                        {categoryLabels[news.category]}
                      </span>
                      {news.importance === 'high' && (
                        <span className="text-xs px-2 py-0.5 rounded bg-[#f85149]/20 text-[#f85149]">
                          Important
                        </span>
                      )}
                      <span
                        className="text-xs px-2 py-0.5 rounded flex items-center gap-1"
                        style={{
                          backgroundColor: `${sentimentColors[news.sentiment]}20`,
                          color: sentimentColors[news.sentiment],
                        }}
                      >
                        {news.sentiment === 'positive' && <TrendingUp className="h-3 w-3" />}
                        {news.sentiment === 'negative' && <TrendingDown className="h-3 w-3" />}
                        {news.sentiment.charAt(0).toUpperCase() + news.sentiment.slice(1)}
                      </span>
                    </div>
                    <h4 className="font-medium text-white group-hover:text-[#58a6ff] transition-colors">
                      {news.title}
                    </h4>
                    <p className="text-sm text-[#8b949e] mt-1 line-clamp-2">{news.summary}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-[#8b949e]">{news.source}</span>
                      <span className="text-xs text-[#8b949e]">{formatTimeAgo(news.publishedAt)}</span>
                      {news.coins.length > 0 && (
                        <div className="flex gap-1">
                          {news.coins.slice(0, 3).map((coin) => (
                            <span
                              key={coin}
                              className="text-xs px-1.5 py-0.5 rounded bg-[#30363d] text-[#8b949e]"
                            >
                              {coin}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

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
