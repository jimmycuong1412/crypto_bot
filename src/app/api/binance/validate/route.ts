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

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Binance validation endpoint is ready',
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey, apiSecret } = body;

    if (!apiKey || !apiSecret) {
      return NextResponse.json(
        { error: 'API key and secret are required' },
        { status: 400 }
      );
    }

    // Get Binance server time to avoid clock sync issues
    const timeResponse = await fetch(`${BINANCE_TESTNET_REST_URL}/v3/time`);
    const timeData = await timeResponse.json();
    const serverTime = timeData.serverTime;

    // Prepare signature
    const recvWindow = 60000;
    const queryString = `timestamp=${serverTime}&recvWindow=${recvWindow}`;
    const signature = await generateSignature(queryString, apiSecret);

    const url = `${BINANCE_TESTNET_REST_URL}/v3/account?${queryString}&signature=${signature}`;

    // Call Binance API
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-MBX-APIKEY': apiKey,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    const responseText = await response.text();
    let data;
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch {
      return NextResponse.json(
        { error: 'Binance returned invalid format' },
        { status: 502 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: data.msg || 'Binance authentication failed', code: data.code },
        { status: response.status }
      );
    }

    return NextResponse.json({
      valid: true,
      accountType: data.accountType,
      canTrade: data.canTrade,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Internal server error', details: errorMessage },
      { status: 500 }
    );
  }
}
