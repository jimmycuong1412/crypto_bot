// Binance WebSocket and REST API client

const BINANCE_WS_URL = 'wss://stream.binance.com:9443/ws';
const BINANCE_REST_URL = 'https://api.binance.com/api';
const BINANCE_TESTNET_WS_URL = 'wss://testnet.binance.vision/ws';
const BINANCE_TESTNET_REST_URL = 'https://testnet.binance.vision/api';

// Types
export interface BinanceTicker {
  symbol: string;
  price: string;
  priceChange: string;
  priceChangePercent: string;
  high: string;
  low: string;
  volume: string;
  quoteVolume: string;
}

export interface BinanceKline {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface BinanceOrderBook {
  bids: [string, string][];
  asks: [string, string][];
}

// Stream names
export const streams = {
  ticker: (symbol: string) => `${symbol.toLowerCase()}@ticker`,
  trade: (symbol: string) => `${symbol.toLowerCase()}@trade`,
  kline: (symbol: string, interval: string) => `${symbol.toLowerCase()}@kline_${interval}`,
  depth: (symbol: string) => `${symbol.toLowerCase()}@depth20@100ms`,
};

// WebSocket manager
class BinanceWebSocket {
  private ws: WebSocket | null = null;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private isTestnet: boolean;

  constructor(isTestnet: boolean = false) {
    this.isTestnet = isTestnet;
  }

  connect(streams: string[]): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.disconnect();
    }

    const baseUrl = this.isTestnet ? BINANCE_TESTNET_WS_URL : BINANCE_WS_URL;
    const url = `${baseUrl}/${streams.join('/')}`;

    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const stream = data.stream || this.getStreamFromData(data);

        if (stream && this.listeners.has(stream)) {
          this.listeners.get(stream)?.forEach((callback) => callback(data.data || data));
        }
      } catch (error) {
        console.error('WebSocket message parse error:', error);
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.scheduleReconnect(streams);
    };
  }

  private getStreamFromData(data: any): string | null {
    if (data.e === '24hrTicker') return `${data.s.toLowerCase()}@ticker`;
    if (data.e === 'trade') return `${data.s.toLowerCase()}@trade`;
    if (data.e === 'kline') return `${data.s.toLowerCase()}@kline_${data.k.i}`;
    return null;
  }

  private scheduleReconnect(streams: string[]): void {
    if (this.reconnectTimer) return;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect(streams);
    }, 5000);
  }

  onMessage(stream: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(stream)) {
      this.listeners.set(stream, new Set());
    }
    this.listeners.get(stream)?.add(callback);

    return () => {
      this.listeners.get(stream)?.delete(callback);
    };
  }

  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.listeners.clear();
  }
}

// Singleton instances
let wsInstance: BinanceWebSocket | null = null;
let testnetWsInstance: BinanceWebSocket | null = null;

export function getBinanceWebSocket(isTestnet: boolean = false): BinanceWebSocket {
  if (isTestnet) {
    if (!testnetWsInstance) {
      testnetWsInstance = new BinanceWebSocket(true);
    }
    return testnetWsInstance;
  }

  if (!wsInstance) {
    wsInstance = new BinanceWebSocket(false);
  }
  return wsInstance;
}

// REST API functions
export async function fetchTicker(symbol: string): Promise<BinanceTicker> {
  const response = await fetch(`${BINANCE_REST_URL}/v3/ticker/24hr?symbol=${symbol}`);
  const data = await response.json();

  return {
    symbol: data.symbol,
    price: data.lastPrice,
    priceChange: data.priceChange,
    priceChangePercent: data.priceChangePercent,
    high: data.highPrice,
    low: data.lowPrice,
    volume: data.volume,
    quoteVolume: data.quoteVolume,
  };
}

export async function fetchKlines(
  symbol: string,
  interval: string = '1h',
  limit: number = 100
): Promise<BinanceKline[]> {
  const response = await fetch(
    `${BINANCE_REST_URL}/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`
  );
  const data = await response.json();

  return data.map((k: any[]) => ({
    time: k[0],
    open: parseFloat(k[1]),
    high: parseFloat(k[2]),
    low: parseFloat(k[3]),
    close: parseFloat(k[4]),
    volume: parseFloat(k[5]),
  }));
}

export async function fetchOrderBook(symbol: string, limit: number = 20): Promise<BinanceOrderBook> {
  const response = await fetch(`${BINANCE_REST_URL}/v3/depth?symbol=${symbol}&limit=${limit}`);
  return response.json();
}

export async function fetchAllTickers(): Promise<BinanceTicker[]> {
  const response = await fetch(`${BINANCE_REST_URL}/v3/ticker/24hr`);
  const data = await response.json();

  return data.map((item: any) => ({
    symbol: item.symbol,
    price: item.lastPrice,
    priceChange: item.priceChange,
    priceChangePercent: item.priceChangePercent,
    high: item.highPrice,
    low: item.lowPrice,
    volume: item.volume,
    quoteVolume: item.quoteVolume,
  }));
}
