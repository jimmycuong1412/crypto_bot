// Whale Tracking Module - On-chain Intelligence

export interface WhaleTransaction {
  id: string;
  timestamp: number;
  type: 'transfer' | 'exchange_inflow' | 'exchange_outflow';
  token: string;
  amount: number;
  amountUsd: number;
  from: string;
  to: string;
  fromLabel?: string;
  toLabel?: string;
  txHash: string;
  blockchain: 'ethereum' | 'bitcoin' | 'solana' | 'bsc';
}

export interface WhaleAlert {
  id: string;
  timestamp: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  transaction?: WhaleTransaction;
  impact: 'bullish' | 'bearish' | 'neutral';
}

export interface ExchangeFlow {
  exchange: string;
  inflow24h: number;
  outflow24h: number;
  netFlow: number;
  changePercent: number;
}

export interface WhaleStats {
  totalVolume24h: number;
  largestTransaction: WhaleTransaction | null;
  exchangeNetFlow: number;
  activeWhales: number;
  alerts: WhaleAlert[];
}

// Known wallet labels (simulated)
const knownWallets: Record<string, string> = {
  '0x1234...abcd': 'Binance Hot Wallet',
  '0x5678...efgh': 'Coinbase Custody',
  '0x9abc...ijkl': 'Kraken Cold Wallet',
  '0xdef0...mnop': 'Unknown Whale #1',
  '0x1111...2222': 'Jump Trading',
  '0x3333...4444': 'Alameda Research',
  '0x5555...6666': 'Wintermute',
  '0x7777...8888': 'FTX Recovery Wallet',
};

// Generate mock whale transactions
export function generateMockTransactions(count: number = 10): WhaleTransaction[] {
  const tokens = ['BTC', 'ETH', 'USDT', 'USDC', 'SOL'];
  const blockchains: WhaleTransaction['blockchain'][] = ['ethereum', 'bitcoin', 'solana', 'bsc'];
  const types: WhaleTransaction['type'][] = ['transfer', 'exchange_inflow', 'exchange_outflow'];
  const walletAddresses = Object.keys(knownWallets);

  const transactions: WhaleTransaction[] = [];
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const token = tokens[Math.floor(Math.random() * tokens.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const from = walletAddresses[Math.floor(Math.random() * walletAddresses.length)];
    const to = walletAddresses[Math.floor(Math.random() * walletAddresses.length)];

    let amount: number;
    let price: number;

    switch (token) {
      case 'BTC':
        amount = 100 + Math.random() * 2000;
        price = 43000;
        break;
      case 'ETH':
        amount = 1000 + Math.random() * 50000;
        price = 2600;
        break;
      case 'SOL':
        amount = 10000 + Math.random() * 500000;
        price = 100;
        break;
      default:
        amount = 1000000 + Math.random() * 100000000;
        price = 1;
    }

    transactions.push({
      id: `tx_${i}_${Date.now()}`,
      timestamp: now - Math.random() * 24 * 60 * 60 * 1000, // Last 24h
      type,
      token,
      amount: Math.round(amount * 100) / 100,
      amountUsd: Math.round(amount * price),
      from,
      to,
      fromLabel: knownWallets[from],
      toLabel: knownWallets[to],
      txHash: `0x${Math.random().toString(16).slice(2)}`,
      blockchain: blockchains[Math.floor(Math.random() * blockchains.length)],
    });
  }

  return transactions.sort((a, b) => b.timestamp - a.timestamp);
}

// Generate whale alerts based on transactions
export function generateAlerts(transactions: WhaleTransaction[]): WhaleAlert[] {
  const alerts: WhaleAlert[] = [];
  const now = Date.now();

  // Filter significant transactions
  const significantTxs = transactions.filter(tx => tx.amountUsd > 10000000); // > $10M

  for (const tx of significantTxs) {
    let severity: WhaleAlert['severity'] = 'low';
    let impact: WhaleAlert['impact'] = 'neutral';
    let title = '';
    let description = '';

    if (tx.amountUsd > 100000000) {
      severity = 'critical';
    } else if (tx.amountUsd > 50000000) {
      severity = 'high';
    } else if (tx.amountUsd > 20000000) {
      severity = 'medium';
    }

    switch (tx.type) {
      case 'exchange_inflow':
        impact = 'bearish';
        title = `Large ${tx.token} deposit to exchange`;
        description = `${formatAmount(tx.amount)} ${tx.token} ($${formatUsd(tx.amountUsd)}) moved to ${tx.toLabel || 'exchange'}. Potential sell pressure incoming.`;
        break;
      case 'exchange_outflow':
        impact = 'bullish';
        title = `Large ${tx.token} withdrawal from exchange`;
        description = `${formatAmount(tx.amount)} ${tx.token} ($${formatUsd(tx.amountUsd)}) withdrawn from ${tx.fromLabel || 'exchange'}. Accumulation signal.`;
        break;
      case 'transfer':
        impact = 'neutral';
        title = `Whale ${tx.token} movement detected`;
        description = `${formatAmount(tx.amount)} ${tx.token} ($${formatUsd(tx.amountUsd)}) transferred between wallets.`;
        break;
    }

    alerts.push({
      id: `alert_${tx.id}`,
      timestamp: tx.timestamp,
      severity,
      title,
      description,
      transaction: tx,
      impact,
    });
  }

  // Add some general market alerts
  alerts.push({
    id: `alert_market_${now}`,
    timestamp: now - 30 * 60 * 1000,
    severity: 'medium',
    title: 'Exchange reserves declining',
    description: 'BTC exchange reserves have dropped 2.3% in the last 24 hours. Historically bullish signal.',
    impact: 'bullish',
  });

  alerts.push({
    id: `alert_whale_${now}`,
    timestamp: now - 2 * 60 * 60 * 1000,
    severity: 'high',
    title: 'Dormant whale wallet activated',
    description: 'A wallet inactive for 5 years just moved 1,200 BTC. Monitor for potential selling.',
    impact: 'bearish',
  });

  return alerts.sort((a, b) => b.timestamp - a.timestamp);
}

// Calculate exchange flows
export function calculateExchangeFlows(): ExchangeFlow[] {
  return [
    { exchange: 'Binance', inflow24h: 45000000, outflow24h: 52000000, netFlow: -7000000, changePercent: -2.3 },
    { exchange: 'Coinbase', inflow24h: 28000000, outflow24h: 31000000, netFlow: -3000000, changePercent: -1.8 },
    { exchange: 'Kraken', inflow24h: 12000000, outflow24h: 10500000, netFlow: 1500000, changePercent: 0.9 },
    { exchange: 'OKX', inflow24h: 18000000, outflow24h: 15000000, netFlow: 3000000, changePercent: 1.2 },
    { exchange: 'Bybit', inflow24h: 8000000, outflow24h: 9500000, netFlow: -1500000, changePercent: -0.7 },
  ];
}

// Get whale stats
export function getWhaleStats(): WhaleStats {
  const transactions = generateMockTransactions(20);
  const alerts = generateAlerts(transactions);
  const exchangeFlows = calculateExchangeFlows();

  const totalVolume24h = transactions.reduce((sum, tx) => sum + tx.amountUsd, 0);
  const largestTransaction = transactions.reduce((max, tx) =>
    tx.amountUsd > (max?.amountUsd || 0) ? tx : max,
    transactions[0] || null
  );
  const exchangeNetFlow = exchangeFlows.reduce((sum, flow) => sum + flow.netFlow, 0);

  return {
    totalVolume24h,
    largestTransaction,
    exchangeNetFlow,
    activeWhales: Math.floor(Math.random() * 50) + 30,
    alerts: alerts.slice(0, 5),
  };
}

// Helper functions
function formatAmount(amount: number): string {
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(2)}M`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(2)}K`;
  return amount.toFixed(2);
}

function formatUsd(amount: number): string {
  if (amount >= 1000000000) return `${(amount / 1000000000).toFixed(2)}B`;
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(2)}M`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(2)}K`;
  return amount.toString();
}

// Alert severity colors
export const severityColors: Record<WhaleAlert['severity'], string> = {
  low: '#8b949e',
  medium: '#d29922',
  high: '#f0883e',
  critical: '#f85149',
};

// Impact colors
export const impactColors: Record<WhaleAlert['impact'], string> = {
  bullish: '#3fb950',
  bearish: '#f85149',
  neutral: '#8b949e',
};

// Transaction type labels
export const transactionTypeLabels: Record<WhaleTransaction['type'], string> = {
  transfer: 'Transfer',
  exchange_inflow: 'Exchange Deposit',
  exchange_outflow: 'Exchange Withdrawal',
};
