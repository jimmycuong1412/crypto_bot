// News Aggregation Module

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  sourceIcon?: string;
  url: string;
  publishedAt: number;
  category: 'market' | 'regulation' | 'technology' | 'defi' | 'nft' | 'exchange';
  sentiment: 'positive' | 'negative' | 'neutral';
  coins: string[];
  importance: 'low' | 'medium' | 'high';
}

export interface NewsSource {
  id: string;
  name: string;
  icon: string;
  reliability: 'high' | 'medium' | 'low';
}

// News sources
export const newsSources: NewsSource[] = [
  { id: 'coindesk', name: 'CoinDesk', icon: 'CD', reliability: 'high' },
  { id: 'cointelegraph', name: 'CoinTelegraph', icon: 'CT', reliability: 'high' },
  { id: 'theblock', name: 'The Block', icon: 'TB', reliability: 'high' },
  { id: 'decrypt', name: 'Decrypt', icon: 'DC', reliability: 'medium' },
  { id: 'bitcoinist', name: 'Bitcoinist', icon: 'BI', reliability: 'medium' },
];

// Mock news data (in production, fetch from news APIs)
export function generateMockNews(): NewsItem[] {
  const now = Date.now();

  return [
    {
      id: 'news_1',
      title: 'Bitcoin ETF Sees Record $1.2B Inflows as Institutional Interest Surges',
      summary: 'Spot Bitcoin ETFs recorded their largest single-day inflow since launch, signaling growing institutional adoption.',
      source: 'CoinDesk',
      url: '#',
      publishedAt: now - 30 * 60 * 1000,
      category: 'market',
      sentiment: 'positive',
      coins: ['BTC'],
      importance: 'high',
    },
    {
      id: 'news_2',
      title: 'Ethereum Developers Confirm Pectra Upgrade Timeline',
      summary: 'The next major Ethereum upgrade is scheduled for Q1 2025, bringing improved staking and account abstraction.',
      source: 'The Block',
      url: '#',
      publishedAt: now - 2 * 60 * 60 * 1000,
      category: 'technology',
      sentiment: 'positive',
      coins: ['ETH'],
      importance: 'high',
    },
    {
      id: 'news_3',
      title: 'SEC Commissioner Signals Shift in Crypto Regulatory Approach',
      summary: 'In a recent speech, an SEC commissioner suggested the agency may adopt clearer guidelines for digital assets.',
      source: 'CoinTelegraph',
      url: '#',
      publishedAt: now - 4 * 60 * 60 * 1000,
      category: 'regulation',
      sentiment: 'positive',
      coins: [],
      importance: 'high',
    },
    {
      id: 'news_4',
      title: 'Solana DEX Volume Hits All-Time High Amid Memecoin Frenzy',
      summary: 'Decentralized exchange trading on Solana surpassed $3B in 24 hours, driven by speculative memecoin trading.',
      source: 'Decrypt',
      url: '#',
      publishedAt: now - 5 * 60 * 60 * 1000,
      category: 'defi',
      sentiment: 'neutral',
      coins: ['SOL'],
      importance: 'medium',
    },
    {
      id: 'news_5',
      title: 'Major Bank Announces Crypto Custody Service Launch',
      summary: 'One of the largest US banks will begin offering crypto custody services to institutional clients.',
      source: 'The Block',
      url: '#',
      publishedAt: now - 6 * 60 * 60 * 1000,
      category: 'market',
      sentiment: 'positive',
      coins: ['BTC', 'ETH'],
      importance: 'high',
    },
    {
      id: 'news_6',
      title: 'Layer 2 Networks Process More Transactions Than Ethereum Mainnet',
      summary: 'Combined L2 transaction count exceeded mainnet for the first time, showcasing scaling progress.',
      source: 'CoinDesk',
      url: '#',
      publishedAt: now - 8 * 60 * 60 * 1000,
      category: 'technology',
      sentiment: 'positive',
      coins: ['ETH', 'ARB', 'OP'],
      importance: 'medium',
    },
    {
      id: 'news_7',
      title: 'Binance Announces New Staking Rewards Program',
      summary: 'The exchange unveiled enhanced staking rewards for select cryptocurrencies, offering up to 15% APY.',
      source: 'Bitcoinist',
      url: '#',
      publishedAt: now - 10 * 60 * 60 * 1000,
      category: 'exchange',
      sentiment: 'neutral',
      coins: ['BNB'],
      importance: 'low',
    },
    {
      id: 'news_8',
      title: 'DeFi Protocol Suffers $25M Exploit, Team Responds',
      summary: 'A vulnerability in a smart contract led to significant losses. The team has paused operations and is investigating.',
      source: 'The Block',
      url: '#',
      publishedAt: now - 12 * 60 * 60 * 1000,
      category: 'defi',
      sentiment: 'negative',
      coins: [],
      importance: 'high',
    },
    {
      id: 'news_9',
      title: 'NFT Marketplace Sees Revival as Blue Chip Collections Rally',
      summary: 'Trading volume on major NFT platforms increased 40% as established collections attracted new interest.',
      source: 'Decrypt',
      url: '#',
      publishedAt: now - 14 * 60 * 60 * 1000,
      category: 'nft',
      sentiment: 'positive',
      coins: ['ETH', 'SOL'],
      importance: 'medium',
    },
    {
      id: 'news_10',
      title: 'Central Bank Digital Currency Pilots Expand Globally',
      summary: 'Several major economies announced new CBDC pilot programs, with varying approaches to digital currency.',
      source: 'CoinTelegraph',
      url: '#',
      publishedAt: now - 18 * 60 * 60 * 1000,
      category: 'regulation',
      sentiment: 'neutral',
      coins: [],
      importance: 'medium',
    },
  ];
}

// Get news filtered by category
export function getNewsByCategory(category?: NewsItem['category']): NewsItem[] {
  const news = generateMockNews();
  if (!category) return news;
  return news.filter(item => item.category === category);
}

// Get news filtered by coin
export function getNewsByCoin(coin: string): NewsItem[] {
  const news = generateMockNews();
  return news.filter(item => item.coins.includes(coin.toUpperCase()));
}

// Get important news only
export function getImportantNews(): NewsItem[] {
  const news = generateMockNews();
  return news.filter(item => item.importance === 'high');
}

// Sentiment colors
export const sentimentColors: Record<NewsItem['sentiment'], string> = {
  positive: '#3fb950',
  negative: '#f85149',
  neutral: '#8b949e',
};

// Category colors
export const categoryColors: Record<NewsItem['category'], string> = {
  market: '#58a6ff',
  regulation: '#a371f7',
  technology: '#3fb950',
  defi: '#f0883e',
  nft: '#f778ba',
  exchange: '#d29922',
};

// Category labels
export const categoryLabels: Record<NewsItem['category'], string> = {
  market: 'Market',
  regulation: 'Regulation',
  technology: 'Technology',
  defi: 'DeFi',
  nft: 'NFT',
  exchange: 'Exchange',
};
