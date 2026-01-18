import { NextRequest, NextResponse } from 'next/server';

const BINANCE_TESTNET_REST_URL = 'https://testnet.binance.vision/api';

// HMAC-SHA256 signature using Web Crypto API
async function generateSignature(message: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const messageData = encoder.encode(message);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageData);

  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function buildQueryString(params: Record<string, string | number | boolean>): string {
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { endpoint, method = 'GET', params = {}, apiKey, apiSecret } = body;

    if (!endpoint || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: 'Missing required fields: endpoint, apiKey, or apiSecret' },
        { status: 400 }
      );
    }

    // Get Binance server time to avoid clock sync issues
    const timeResponse = await fetch(`${BINANCE_TESTNET_REST_URL}/v3/time`);
    const timeData = await timeResponse.json();
    const timestamp = timeData.serverTime;
    const recvWindow = 60000;
    const finalParams = { ...params, timestamp, recvWindow };

    // Build query string and sign
    const queryString = buildQueryString(finalParams);
    const signature = await generateSignature(queryString, apiSecret);
    const signedQuery = `${queryString}&signature=${signature}`;

    const url = `${BINANCE_TESTNET_REST_URL}${endpoint}?${signedQuery}`;

    const response = await fetch(url, {
      method,
      headers: {
        'X-MBX-APIKEY': apiKey,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    const responseText = await response.text();
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      data = { msg: responseText };
    }

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Proxy error', details: errorMessage },
      { status: 500 }
    );
  }
}
