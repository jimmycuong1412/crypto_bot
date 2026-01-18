'use client';

import { useState } from 'react';
import {
  Key,
  Globe,
  Shield,
  ExternalLink,
  Check,
  AlertTriangle,
  Loader2,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/useTranslation';
import { useTestnetStore } from '@/store/useTestnetStore';

export default function SettingsPage() {
  const { t, language, changeLanguage, languages } = useTranslation();
  const { credentials, setCredentials, clearCredentials, hasValidCredentials, mode, setMode } =
    useTestnetStore();

  const [apiKey, setApiKey] = useState(credentials?.apiKey || '');
  const [apiSecret, setApiSecret] = useState(credentials?.apiSecret || '');
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationSuccess, setValidationSuccess] = useState(false);

  const handleTestAndSave = async () => {
    if (!apiKey.trim() || !apiSecret.trim()) {
      setValidationError('Please enter both API key and secret');
      return;
    }

    setIsValidating(true);
    setValidationError(null);
    setValidationSuccess(false);

    try {
      const response = await fetch('/api/binance/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          apiSecret: apiSecret.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to validate credentials');
      }

      setCredentials({
        apiKey: apiKey.trim(),
        apiSecret: apiSecret.trim(),
      });

      setValidationSuccess(true);
      setTimeout(() => setValidationSuccess(false), 3000);
    } catch (error) {
      setValidationError(
        error instanceof Error ? error.message : 'Failed to validate credentials'
      );
    } finally {
      setIsValidating(false);
    }
  };

  const handleClear = () => {
    clearCredentials();
    setApiKey('');
    setApiSecret('');
    setValidationError(null);
    setValidationSuccess(false);
  };

  const isConfigured = hasValidCredentials();

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t.settings.title}</h1>
        <p className="text-[#8b949e] mt-1">
          Configure your trading platform settings
        </p>
      </div>

      {/* API Keys Section */}
      <Card className="bg-[#161b22] border-[#30363d]">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-[#58a6ff]" />
            <CardTitle className="text-white">Binance Testnet API</CardTitle>
          </div>
          <CardDescription className="text-[#8b949e]">
            Connect to Binance Testnet for paper trading with real market data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Warning Banner */}
          <div className="p-4 bg-[#f0883e]/10 border border-[#f0883e]/30 rounded-lg">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-[#f0883e] mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-[#f0883e]">Testnet Only</p>
                <p className="text-sm text-[#8b949e] mt-1">
                  This feature uses the Binance Testnet for paper trading with virtual funds.
                  No real funds are at risk. Never use your production API keys here.
                </p>
              </div>
            </div>
          </div>

          {/* Get API Keys Link */}
          <div className="flex items-center justify-between p-3 bg-[#21262d] rounded-lg">
            <div>
              <p className="font-medium text-white">Get Testnet API Keys</p>
              <p className="text-sm text-[#8b949e]">Create free API keys on Binance Testnet</p>
            </div>
            <a
              href="https://testnet.binance.vision/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 bg-[#58a6ff]/10 text-[#58a6ff] rounded-lg hover:bg-[#58a6ff]/20 transition-colors"
            >
              <span className="text-sm font-medium">Open Testnet</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          {/* Status Indicator */}
          {isConfigured && (
            <div className="flex items-center gap-2 p-3 bg-[#3fb950]/10 border border-[#3fb950]/30 rounded-lg">
              <Check className="h-4 w-4 text-[#3fb950]" />
              <span className="text-sm text-[#3fb950]">API credentials configured</span>
            </div>
          )}

          {/* API Key Inputs */}
          <div className="space-y-4">
            <div>
              <Label className="text-[#8b949e]">{t.settings.apiKey}</Label>
              <Input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your testnet API key"
                className="mt-1 bg-[#21262d] border-[#30363d] text-white"
              />
            </div>

            <div>
              <Label className="text-[#8b949e]">{t.settings.apiSecret}</Label>
              <Input
                type="password"
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
                placeholder="Enter your testnet API secret"
                className="mt-1 bg-[#21262d] border-[#30363d] text-white"
              />
            </div>
          </div>

          {/* Error Message */}
          {validationError && (
            <div className="flex items-start gap-2 p-3 bg-[#f85149]/10 border border-[#f85149]/30 rounded-lg">
              <AlertTriangle className="h-4 w-4 text-[#f85149] flex-shrink-0 mt-0.5" />
              <p className="text-sm text-[#f85149]">{validationError}</p>
            </div>
          )}

          {/* Success Message */}
          {validationSuccess && (
            <div className="flex items-start gap-2 p-3 bg-[#3fb950]/10 border border-[#3fb950]/30 rounded-lg">
              <Check className="h-4 w-4 text-[#3fb950] flex-shrink-0 mt-0.5" />
              <p className="text-sm text-[#3fb950]">
                Credentials validated and saved successfully!
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleTestAndSave}
              disabled={isValidating || !apiKey.trim() || !apiSecret.trim()}
              className="flex-1 bg-[#58a6ff] hover:bg-[#58a6ff]/90"
            >
              {isValidating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  {t.settings.testConnection}
                </>
              )}
            </Button>

            {isConfigured && (
              <Button
                variant="outline"
                onClick={handleClear}
                className="bg-[#21262d] border-[#30363d] text-[#f85149] hover:bg-[#f85149]/10"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {t.settings.clearCredentials}
              </Button>
            )}
          </div>

          {/* Instructions */}
          <div className="pt-3 border-t border-[#30363d]">
            <p className="text-xs text-[#8b949e]">
              <strong>Instructions:</strong> Visit testnet.binance.vision, log in with your GitHub
              account, and generate API keys. The testnet provides free test funds for paper
              trading.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Trading Mode Section */}
      <Card className="bg-[#161b22] border-[#30363d]">
        <CardHeader>
          <CardTitle className="text-white">{t.settings.testnetMode}</CardTitle>
          <CardDescription className="text-[#8b949e]">
            {t.settings.testnetDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge
                variant="outline"
                className={
                  mode === 'testnet'
                    ? 'bg-[#f0883e]/10 text-[#f0883e] border-[#f0883e]/30'
                    : 'bg-[#a371f7]/10 text-[#a371f7] border-[#a371f7]/30'
                }
              >
                {mode === 'testnet' ? 'Testnet Mode' : 'Demo Mode'}
              </Badge>
              <span className="text-sm text-[#8b949e]">
                {mode === 'testnet'
                  ? 'Trading on Binance Testnet with API'
                  : 'Local demo trading simulation'}
              </span>
            </div>

            <div className="flex gap-2">
              <Button
                variant={mode === 'demo' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMode('demo')}
                className={
                  mode === 'demo'
                    ? 'bg-[#a371f7] hover:bg-[#a371f7]/90'
                    : 'bg-[#21262d] border-[#30363d]'
                }
              >
                Demo
              </Button>
              <Button
                variant={mode === 'testnet' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMode('testnet')}
                disabled={!isConfigured}
                className={
                  mode === 'testnet'
                    ? 'bg-[#f0883e] hover:bg-[#f0883e]/90'
                    : 'bg-[#21262d] border-[#30363d]'
                }
              >
                Testnet
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Display Settings */}
      <Card className="bg-[#161b22] border-[#30363d]">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#58a6ff]" />
            <CardTitle className="text-white">{t.settings.display}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-white">{t.settings.language}</p>
              <p className="text-sm text-[#8b949e]">Choose your preferred language</p>
            </div>
            <Select value={language} onValueChange={(v) => changeLanguage(v as typeof language)}>
              <SelectTrigger className="w-[120px] bg-[#21262d] border-[#30363d]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang} value={lang}>
                    {lang === 'en' ? 'English' : 'Tiếng Việt'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Risk Disclaimer */}
      <Card className="bg-[#f85149]/5 border-[#f85149]/20">
        <CardContent className="py-4">
          <p className="text-sm text-[#f85149]/80 text-center">{t.disclaimer.message}</p>
        </CardContent>
      </Card>
    </div>
  );
}
