'use client';

import { useState, useEffect } from 'react';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  Building2,
  Clock,
  RefreshCw,
  Filter,
  ExternalLink,
  AlertTriangle,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  generateMockTransactions,
  generateAlerts,
  calculateExchangeFlows,
  getWhaleStats,
  severityColors,
  impactColors,
  transactionTypeLabels,
  WhaleTransaction,
  WhaleAlert,
  ExchangeFlow,
} from '@/lib/whaleTracker';

function formatAmount(amount: number, token: string): string {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(2)}M ${token}`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(2)}K ${token}`;
  return `${amount.toFixed(2)} ${token}`;
}

function formatUsd(amount: number): string {
  if (amount >= 1000000000) return `$${(amount / 1000000000).toFixed(2)}B`;
  if (amount >= 1000000) return `$${(amount / 1000000).toFixed(2)}M`;
  if (amount >= 1000) return `$${(amount / 1000).toFixed(2)}K`;
  return `$${amount.toLocaleString()}`;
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

function shortenAddress(address: string): string {
  if (address.length <= 13) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

const blockchainColors: Record<string, string> = {
  ethereum: '#627eea',
  bitcoin: '#f7931a',
  solana: '#9945ff',
  bsc: '#f0b90b',
};

export default function WhaleTrackingPage() {
  const [transactions, setTransactions] = useState<WhaleTransaction[]>([]);
  const [alerts, setAlerts] = useState<WhaleAlert[]>([]);
  const [exchangeFlows, setExchangeFlows] = useState<ExchangeFlow[]>([]);
  const [stats, setStats] = useState({
    totalVolume24h: 0,
    exchangeNetFlow: 0,
    activeWhales: 0,
  });
  const [filter, setFilter] = useState<'all' | 'inflow' | 'outflow' | 'transfer'>('all');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const loadData = () => {
    const txs = generateMockTransactions(30);
    setTransactions(txs);
    setAlerts(generateAlerts(txs));
    setExchangeFlows(calculateExchangeFlows());
    const whaleStats = getWhaleStats();
    setStats({
      totalVolume24h: whaleStats.totalVolume24h,
      exchangeNetFlow: whaleStats.exchangeNetFlow,
      activeWhales: whaleStats.activeWhales,
    });
    setLastUpdate(new Date());
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  const filteredTransactions = transactions.filter((tx) => {
    if (filter === 'all') return true;
    if (filter === 'inflow') return tx.type === 'exchange_inflow';
    if (filter === 'outflow') return tx.type === 'exchange_outflow';
    if (filter === 'transfer') return tx.type === 'transfer';
    return true;
  });

  const totalNetFlow = exchangeFlows.reduce((sum, flow) => sum + flow.netFlow, 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Activity className="h-7 w-7 text-[#a371f7]" />
            Whale Tracking
          </h1>
          <p className="text-[#8b949e] mt-1">
            Monitor large transactions and exchange flows in real-time
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-2 px-4 py-2 bg-[#21262d] hover:bg-[#30363d] rounded-lg transition-colors text-white"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#8b949e]">24h Whale Volume</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {formatUsd(stats.totalVolume24h)}
                </p>
              </div>
              <div className="p-3 bg-[#a371f7]/20 rounded-lg">
                <Activity className="h-6 w-6 text-[#a371f7]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#8b949e]">Exchange Net Flow</p>
                <p className={`text-2xl font-bold mt-1 ${totalNetFlow < 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
                  {totalNetFlow < 0 ? '' : '+'}{formatUsd(totalNetFlow)}
                </p>
                <p className="text-xs text-[#8b949e] mt-1">
                  {totalNetFlow < 0 ? 'Net outflow (bullish)' : 'Net inflow (bearish)'}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${totalNetFlow < 0 ? 'bg-[#3fb950]/20' : 'bg-[#f85149]/20'}`}>
                {totalNetFlow < 0 ? (
                  <TrendingUp className="h-6 w-6 text-[#3fb950]" />
                ) : (
                  <TrendingDown className="h-6 w-6 text-[#f85149]" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#8b949e]">Active Whales</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.activeWhales}</p>
                <p className="text-xs text-[#8b949e] mt-1">Last 24 hours</p>
              </div>
              <div className="p-3 bg-[#58a6ff]/20 rounded-lg">
                <Wallet className="h-6 w-6 text-[#58a6ff]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#161b22] border-[#30363d]">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#8b949e]">Active Alerts</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {alerts.filter(a => a.severity === 'high' || a.severity === 'critical').length}
                </p>
                <p className="text-xs text-[#f0883e] mt-1">High priority</p>
              </div>
              <div className="p-3 bg-[#f0883e]/20 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-[#f0883e]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Transactions Feed - 2 columns */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter Bar */}
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardContent className="py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-[#8b949e]" />
                  <span className="text-sm text-[#8b949e]">Filter:</span>
                  {(['all', 'inflow', 'outflow', 'transfer'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                        filter === f
                          ? 'bg-[#58a6ff] text-white'
                          : 'bg-[#21262d] text-[#8b949e] hover:bg-[#30363d]'
                      }`}
                    >
                      {f === 'all' ? 'All' : f === 'inflow' ? 'Exchange Inflow' : f === 'outflow' ? 'Exchange Outflow' : 'Transfers'}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1 text-xs text-[#8b949e]">
                  <Clock className="h-3 w-3" />
                  Updated {lastUpdate.toLocaleTimeString()}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transactions List */}
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5" />
                Recent Whale Transactions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {filteredTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-4 bg-[#21262d] rounded-lg hover:bg-[#30363d] transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-lg ${
                            tx.type === 'exchange_inflow'
                              ? 'bg-[#f85149]/20'
                              : tx.type === 'exchange_outflow'
                              ? 'bg-[#3fb950]/20'
                              : 'bg-[#8b949e]/20'
                          }`}
                        >
                          {tx.type === 'exchange_inflow' ? (
                            <ArrowDownToLine className={`h-5 w-5 text-[#f85149]`} />
                          ) : tx.type === 'exchange_outflow' ? (
                            <ArrowUpFromLine className={`h-5 w-5 text-[#3fb950]`} />
                          ) : (
                            <ArrowRightLeft className={`h-5 w-5 text-[#8b949e]`} />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-white">
                              {formatAmount(tx.amount, tx.token)}
                            </span>
                            <span
                              className="text-xs px-2 py-0.5 rounded"
                              style={{
                                backgroundColor: `${blockchainColors[tx.blockchain]}20`,
                                color: blockchainColors[tx.blockchain],
                              }}
                            >
                              {tx.blockchain.charAt(0).toUpperCase() + tx.blockchain.slice(1)}
                            </span>
                          </div>
                          <p className="text-lg font-bold text-white mt-1">
                            {formatUsd(tx.amountUsd)}
                          </p>
                          <div className="flex items-center gap-2 mt-2 text-sm">
                            <span className="text-[#8b949e]">From:</span>
                            <span className="text-white font-mono text-xs">
                              {tx.fromLabel || shortenAddress(tx.from)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-[#8b949e]">To:</span>
                            <span className="text-white font-mono text-xs">
                              {tx.toLabel || shortenAddress(tx.to)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            tx.type === 'exchange_inflow'
                              ? 'bg-[#f85149]/20 text-[#f85149]'
                              : tx.type === 'exchange_outflow'
                              ? 'bg-[#3fb950]/20 text-[#3fb950]'
                              : 'bg-[#8b949e]/20 text-[#8b949e]'
                          }`}
                        >
                          {transactionTypeLabels[tx.type]}
                        </span>
                        <p className="text-xs text-[#8b949e] mt-2">{formatTimeAgo(tx.timestamp)}</p>
                        <a
                          href="#"
                          className="flex items-center gap-1 text-xs text-[#58a6ff] hover:underline mt-1 justify-end"
                        >
                          View TX <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - 1 column */}
        <div className="space-y-4">
          {/* Exchange Flows */}
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Exchange Flows (24h)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {exchangeFlows.map((flow) => (
                  <div key={flow.exchange} className="p-3 bg-[#21262d] rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-white">{flow.exchange}</span>
                      <span
                        className={`text-sm font-medium ${
                          flow.netFlow < 0 ? 'text-[#3fb950]' : 'text-[#f85149]'
                        }`}
                      >
                        {flow.netFlow < 0 ? '' : '+'}{formatUsd(flow.netFlow)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <ArrowDownToLine className="h-3 w-3 text-[#f85149]" />
                        <span className="text-[#8b949e]">In:</span>
                        <span className="text-white">{formatUsd(flow.inflow24h)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ArrowUpFromLine className="h-3 w-3 text-[#3fb950]" />
                        <span className="text-[#8b949e]">Out:</span>
                        <span className="text-white">{formatUsd(flow.outflow24h)}</span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 bg-[#30363d] rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          flow.netFlow < 0 ? 'bg-[#3fb950]' : 'bg-[#f85149]'
                        }`}
                        style={{
                          width: `${Math.min(100, Math.abs(flow.changePercent) * 20)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card className="bg-[#161b22] border-[#30363d]">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-[#f0883e]" />
                Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {alerts.slice(0, 8).map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 bg-[#21262d] rounded-lg border-l-4"
                    style={{ borderLeftColor: severityColors[alert.severity] }}
                  >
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
                        className="text-xs px-2 py-0.5 rounded flex items-center gap-1"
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
                    <h4 className="text-sm font-medium text-white">{alert.title}</h4>
                    <p className="text-xs text-[#8b949e] mt-1 line-clamp-2">{alert.description}</p>
                    <p className="text-xs text-[#8b949e] mt-2">{formatTimeAgo(alert.timestamp)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Risk Disclaimer */}
      <Card className="bg-[#f85149]/5 border-[#f85149]/20">
        <CardContent className="py-4">
          <p className="text-sm text-[#f85149]/80 text-center">
            Whale tracking data is for informational purposes only. Large transactions do not guarantee price movements. Always do your own research before making trading decisions.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
